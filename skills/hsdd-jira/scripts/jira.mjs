#!/usr/bin/env node
// Shell: the CLI of hsdd-jira. Parses arguments, dispatches a command, returns an exit code.
import { createInterface } from "node:readline";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { askToken } from "./lib/dialog.mjs";
import { createClient, JiraError } from "./lib/client.mjs";
import {
  CONFIG_PATH, credentialsPath, normalizeBaseUrl, readConfig, readCredentials, writeConfig, writeCredentials,
} from "./lib/store.mjs";

export const USAGE = `usage: jira.mjs <command> [flags]

commands:
  login   store the JIRA connection; the token comes from --dialog, a hidden prompt or JIRA_API_TOKEN
  plan    show what apply would do (dry run)
  apply   create and update the tickets

flags:
  --base-url URL  --project KEY  --email ADDRESS  --dialog  --json
  --epic KEY  --title TEXT  --only PHASE  --no-attachments`;

const VALUE_FLAGS = new Set(["base-url", "project", "email", "epic", "title", "only"]);
const BOOLEAN_FLAGS = new Set(["dialog", "json", "no-attachments"]);

export function parseArgs(argv) {
  const opts = {};
  let cmd = null;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith("--")) {
      if (cmd !== null) return { cmd, opts, error: `unexpected argument "${arg}"` };
      cmd = arg;
      continue;
    }
    const name = arg.slice(2);
    if (name === "token") return { cmd, opts, error: "the token is never a flag: use --dialog, the hidden prompt or JIRA_API_TOKEN" };
    if (BOOLEAN_FLAGS.has(name)) opts[name] = true;
    else if (VALUE_FLAGS.has(name)) {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("--")) return { cmd, opts, error: `--${name} needs a value` };
      opts[name] = value;
      i++;
    } else return { cmd, opts, error: `unknown flag --${name}` };
  }
  return { cmd, opts };
}

// One line from the terminal. Hidden input is echoed nowhere.
function defaultPrompt(question, { hidden = false } = {}) {
  return new Promise((resolveLine) => {
    let muted = false;
    const output = { write: (s) => { if (!muted) process.stderr.write(s); } };
    const rl = createInterface({ input: process.stdin, output, terminal: true });
    rl.question(`${question}: `, (answer) => {
      rl.close();
      if (hidden) process.stderr.write("\n");
      resolveLine(answer);
    });
    muted = hidden;
  });
}

const TERMINAL_ROUTE = "run `node hsdd/scripts/jira/jira.mjs login` in your own terminal instead";
const DIALOG_FAILURES = {
  cancelled: () => "the token dialog was cancelled, so nothing was written",
  empty: () => "the token dialog was left empty, so nothing was written",
  unavailable: (why) => `could not open the token dialog (${why}); ${TERMINAL_ROUTE}`,
};
const TICKET_KEY = /-/;
const ticketKeyMessage = (p) => `"${p}" is a ticket key. --project takes the project key, without a dash.`;

async function cmdLogin(opts, deps) {
  const { root, env, out, dialog, prompt, isTTY } = deps;
  const json = opts.json === true;
  const fail = (code, message, exit = 1) => {
    out.error(`error[${code}]: ${message}`);
    if (json) out.log(JSON.stringify({ command: "login", ok: false, error: code, message }));
    return exit;
  };

  if (opts.project !== undefined && TICKET_KEY.test(opts.project)) {
    return fail("usage", ticketKeyMessage(opts.project), 2);
  }
  const loaded = readConfig(root);
  if (loaded.error) return fail(loaded.error.code, loaded.error.message);
  const { config } = loaded;
  const stored = readCredentials(env);

  const ask = async (flag, question, known) => {
    const flagged = opts[flag];
    if (flagged !== undefined && flagged.trim() !== "") return flagged.trim();
    if (known) return known;
    if (opts.dialog || !isTTY) return null;
    const answer = (await prompt(question, { hidden: false })).trim();
    return answer === "" ? null : answer;
  };
  const missing = (flag) => fail("missing-value", `--${flag} is required`);

  const rawBase = await ask("base-url", "JIRA base URL", config.baseUrl?.trim() || stored?.baseUrl?.trim() || null);
  if (rawBase === null) return missing("base-url");
  const baseUrl = normalizeBaseUrl(rawBase);
  if (baseUrl === null) {
    return fail("base-url-invalid", `The base URL "${rawBase}" is not allowed. Use https, or http only for localhost, 127.0.0.1 or [::1].`);
  }
  const project = await ask("project", "JIRA project key", config.project?.trim() || null);
  if (project === null) return missing("project");
  if (TICKET_KEY.test(project)) return fail("usage", ticketKeyMessage(project));

  const storedBase = stored?.baseUrl ? normalizeBaseUrl(stored.baseUrl) : null;
  const sameHost = storedBase !== null && new URL(storedBase).host === new URL(baseUrl).host;
  const email = await ask("email", "JIRA account email", sameHost ? stored.email?.trim() || null : null);
  if (email === null) return missing("email");

  let rawToken;
  if (opts.dialog) {
    const answer = dialog();
    if (answer.token === undefined) return fail("token", DIALOG_FAILURES[answer.reason](answer.why));
    rawToken = answer.token;
  } else if (isTTY) {
    rawToken = await prompt("JIRA API token", { hidden: true });
  } else {
    rawToken = env.JIRA_API_TOKEN ?? "";
    if (rawToken.trim() === "") {
      return fail("token", `no token is available without a terminal or a dialog; set JIRA_API_TOKEN, or ${TERMINAL_ROUTE}`);
    }
  }
  const token = String(rawToken).trim();
  if (token === "") return fail("token", DIALOG_FAILURES.empty());

  let account;
  try {
    const me = await createClient({ baseUrl, email, token }, { fetch: deps.fetch, sleep: deps.sleep }).get("/rest/api/3/myself");
    account = me?.displayName ?? email;
  } catch (e) {
    if (!(e instanceof JiraError)) throw e;
    return e.code === "credentials-rejected"
      ? fail(e.code, "JIRA rejected the credentials, so nothing was written")
      : fail(e.code, e.message);
  }

  const wrote = [];
  try {
    if (writeConfig(root, { baseUrl, project }).length > 0) wrote.push(CONFIG_PATH);
    writeCredentials(env, { baseUrl, email, token });
    wrote.push(credentialsPath(env));
  } catch (e) {
    return fail(e.code === "config-invalid" ? "config-invalid" : "write-failed", e.message);
  }

  if (json) out.log(JSON.stringify({ command: "login", ok: true, account, wrote }));
  else {
    out.log(`logged in to ${baseUrl} as ${account}`);
    for (const path of wrote) out.log(`wrote ${path}`);
  }
  return 0;
}

export async function main(argv, deps = {}) {
  const full = {
    root: process.cwd(),
    env: process.env,
    out: { log: console.log, error: console.error },
    dialog: askToken,
    prompt: defaultPrompt,
    isTTY: process.stdin.isTTY,
    ...deps,
  };
  const { cmd, opts, error } = parseArgs(argv);
  if (error || (cmd !== "login" && cmd !== "plan" && cmd !== "apply" && argv.includes("--json"))) {
    const message = error ?? (cmd === null ? "no command given" : `unknown command "${cmd}"`);
    if (argv.includes("--json")) full.out.log(JSON.stringify({ command: cmd, ok: false, error: "usage", message }));
    full.out.error(`error[usage]: ${message}`);
    return 2;
  }
  if (cmd === "login") return cmdLogin(opts, full);
  if (argv.includes("--json")) {
    full.out.log(JSON.stringify({ command: cmd, ok: false, error: "usage", message: `${cmd} is not available yet` }));
    return 2;
  }
  full.out.log(USAGE);
  return 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main(process.argv.slice(2)).then(
    (code) => { process.exitCode = code; },
    (e) => { console.error(e.message); process.exitCode = 1; },
  );
}
