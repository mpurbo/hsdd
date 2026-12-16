#!/usr/bin/env node
// Shell: the CLI of hsdd-jira. Parses arguments, dispatches a command, returns an exit code.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { askToken } from "./lib/dialog.mjs";
import { createClient, JiraError } from "./lib/client.mjs";
import { createApi } from "./lib/api.mjs";
import { epicChoice, selectPhases } from "./lib/desired.mjs";
import { execute, preflight, preflightFields, readRemote } from "./lib/execute.mjs";
import { reconcile } from "./lib/reconcile.mjs";
import {
  applyJson, notConfiguredJson, oneLine, planJson, renderApply, renderNotConfigured, renderPlan, renderWarnings,
} from "./lib/render.mjs";
import {
  CONFIG_PATH, PROJECT_KEY, PROJECT_KEY_RULE, SIDECAR_PATH, credentialsPath, normalizeBaseUrl, readConfig,
  readCredentials, readSidecar, resolveConnection, writeConfig, writeCredentials, writeSidecar,
} from "./lib/store.mjs";
import { readTree } from "./lib/tree.mjs";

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

const FLAGS_OF = {
  login: new Set(["base-url", "project", "email", "dialog", "json"]),
  plan: new Set(["epic", "title", "only", "no-attachments", "json"]),
  apply: new Set(["epic", "title", "only", "no-attachments", "json"]),
};

// The first flag the command does not take, or undefined.
const foreignFlag = (cmd, opts) => (FLAGS_OF[cmd] ? Object.keys(opts).find((name) => !FLAGS_OF[cmd].has(name)) : undefined);

// The one place that reports a failure: `error[code]: message` on stderr and, under --json, one object on stdout.
function reporter(cmd, out, json) {
  const fail = (code, message, exit = 1, extra = {}) => {
    out.error(`error[${code}]: ${message}`);
    if (json) out.log(JSON.stringify({ command: cmd, ok: false, error: code, message, ...extra }));
    return exit;
  };
  // Several findings: one stderr line each, one object whose error is the first code.
  const failAll = (errors, extra = {}) => {
    for (const e of errors) out.error(`error[${e.code}]: ${e.message}`);
    if (json) {
      out.log(JSON.stringify({
        command: cmd, ok: false, error: errors[0].code, message: errors.map((e) => e.message).join("\n"),
        errors: errors.map(({ code, message }) => ({ code, message })), ...extra,
      }));
    }
    return 1;
  };
  return { fail, failAll };
}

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

// One line from the terminal: the answer, or null when the input closed first (Ctrl-C, Ctrl-D, the end of
// the input). The question is written to `output`; while a hidden answer is typed, nothing reaches `output`,
// so the typed text is echoed nowhere. On every path the interface is closed and raw mode is off.
export function defaultPrompt(question, { hidden = false, input = process.stdin, output = process.stderr } = {}) {
  let muted = false;
  const shown = new Writable({
    write(chunk, encoding, done) {
      if (!muted) output.write(chunk);
      done();
    },
  });
  const rawModeOff = () => {
    if (input.isTTY && typeof input.setRawMode === "function") input.setRawMode(false);
  };
  return new Promise((resolveLine, rejectLine) => {
    let rl;
    try {
      rl = createInterface({ input, output: shown, terminal: true, historySize: 0 });
    } catch (e) {
      rawModeOff();
      rejectLine(e);
      return;
    }
    let answer = null;
    rl.on("close", () => {
      rawModeOff();
      muted = false;
      if (hidden) output.write("\n");
      resolveLine(answer);
    });
    rl.question(`${question}: `, (line) => {
      answer = line;
      rl.close();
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
// Why a project key is refused, or null. A key with a dash is a ticket key.
const projectProblem = (p) => {
  if (TICKET_KEY.test(p)) return `"${oneLine(p)}" is a ticket key. --project takes the project key, without a dash.`;
  return PROJECT_KEY.test(p) ? null : `"${oneLine(p)}" is not a JIRA project key: ${PROJECT_KEY_RULE}.`;
};

// The messages for a token JIRA rejected. A token from JIRA_API_TOKEN is one that login does not
// replace, so its message names the variable.
const REJECTED = {
  run: "JIRA rejected the credentials; run `login` again",
  runEnv: "JIRA rejected the credentials. The token came from JIRA_API_TOKEN, which login does not replace: set JIRA_API_TOKEN to a valid token in your own shell before starting the agent, or unset it to use the stored token",
  login: "JIRA rejected the credentials, so nothing was written",
  loginEnv: "JIRA rejected the credentials, so nothing was written. The token came from JIRA_API_TOKEN: set it to a valid token in your own shell before starting the agent, or use the dialog or your own terminal for the token",
};

// A throw that escaped a command, as its one failure report.
function reportThrown(fail, e, tokenFrom = null) {
  if (e?.code === "usage") return fail("usage", e.message, 2);
  if (e?.code === "credentials-path") return fail("credentials-path", e.message);
  if (e instanceof JiraError) {
    return fail(e.code, e.code === "credentials-rejected" ? REJECTED[tokenFrom === "env" ? "runEnv" : "run"] : e.message);
  }
  return fail("internal", e?.message ?? String(e));
}

// Every throw of the login, the terminal prompt and the dialog included, ends as one report.
async function cmdLogin(opts, deps) {
  const { fail } = reporter("login", deps.out, opts.json === true);
  try {
    return await login(opts, deps, fail);
  } catch (e) {
    return reportThrown(fail, e);
  }
}

async function login(opts, deps, fail) {
  const { root, env, out, dialog, prompt, isTTY } = deps;
  const json = opts.json === true;

  const flaggedProject = opts.project?.trim() ?? "";
  if (flaggedProject !== "" && projectProblem(flaggedProject) !== null) return fail("usage", projectProblem(flaggedProject), 2);
  const loaded = readConfig(root);
  if (loaded.error) return fail(loaded.error.code, loaded.error.message);
  const { config } = loaded;
  const stored = readCredentials(env, deps.homedir);

  // A value from its flag, else the known one, else the terminal; null when there is none.
  const ask = async (flag, question, known) => {
    const flagged = opts[flag];
    if (flagged !== undefined && flagged.trim() !== "") return flagged.trim();
    if (known) return known;
    if (opts.dialog || !isTTY) return null;
    const answer = await prompt(question, { hidden: false });
    return answer === null || answer.trim() === "" ? null : answer.trim();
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
  if (projectProblem(project) !== null) return fail("usage", projectProblem(project));

  const storedBase = stored?.baseUrl ? normalizeBaseUrl(stored.baseUrl) : null;
  const sameHost = storedBase !== null && new URL(storedBase).host === new URL(baseUrl).host;
  const email = await ask("email", "JIRA account email", sameHost ? stored.email?.trim() || null : null);
  if (email === null) return missing("email");

  let rawToken;
  let tokenFrom = null;
  if (opts.dialog) {
    const answer = dialog();
    if (answer.token === undefined) return fail("token", DIALOG_FAILURES[answer.reason](answer.why));
    rawToken = answer.token;
  } else if (isTTY) {
    rawToken = await prompt("JIRA API token", { hidden: true });
    if (rawToken === null || rawToken.trim() === "") return fail("token", "no token was typed at the prompt, so nothing was written");
  } else {
    rawToken = env.JIRA_API_TOKEN ?? "";
    tokenFrom = "env";
    if (rawToken.trim() === "") {
      return fail("token", `no token is available without a terminal or a dialog; set JIRA_API_TOKEN, or ${TERMINAL_ROUTE}`);
    }
  }
  const token = String(rawToken).trim();
  if (token === "") return fail("token", DIALOG_FAILURES.empty());

  let account;
  try {
    const me = await createClient({ baseUrl, email, token }, { fetch: deps.fetch, sleep: deps.sleep }).get("/rest/api/3/myself");
    account = oneLine(me?.displayName ?? email);
  } catch (e) {
    if (!(e instanceof JiraError)) throw e;
    return e.code === "credentials-rejected"
      ? fail(e.code, REJECTED[tokenFrom === "env" ? "loginEnv" : "login"])
      : fail(e.code, e.message);
  }

  // The credentials file first: a failed write of it leaves config.json, which is committed, unchanged.
  const wrote = [];
  try {
    writeCredentials(env, { baseUrl, email, token }, deps.homedir);
    wrote.push(credentialsPath(env, deps.homedir));
    if (writeConfig(root, { baseUrl, project }).length > 0) wrote.push(CONFIG_PATH);
  } catch (e) {
    return fail(["config-invalid", "credentials-path"].includes(e.code) ? e.code : "write-failed", e.message);
  }

  if (json) out.log(JSON.stringify({ command: "login", ok: true, account, wrote }));
  else {
    out.log(`logged in to ${baseUrl} as ${account}`);
    for (const path of wrote) out.log(`wrote ${path}`);
  }
  return 0;
}

// The flags of a run: absent flags are undefined, never null. --title is trimmed.
function runFlags(opts) {
  const only = opts.only === undefined ? undefined : opts.only.split(",").map((s) => s.trim()).filter(Boolean);
  return {
    ...(opts.epic !== undefined ? { epic: opts.epic } : {}),
    ...(opts.title !== undefined ? { title: opts.title.trim() } : {}),
    ...(only !== undefined ? { only } : {}),
    ...(opts["no-attachments"] ? { noAttachments: true } : {}),
  };
}

// plan and apply share this path up to the list of actions. It writes nothing to JIRA and nothing to disk.
// `seen` receives where the token came from, for the message of a rejected token.
async function prepare(cmd, opts, deps, { fail, failAll }, seen) {
  const { root, env } = deps;
  const flags = runFlags(opts);
  if (flags.only?.length === 0) return { exit: fail("usage", "--only needs at least one phase or node id", 2) };
  if (flags.title === "") return { exit: fail("usage", "--title needs a text that is not empty", 2) };

  const loaded = readConfig(root);
  if (loaded.error) return { exit: fail(loaded.error.code, loaded.error.message) };
  const { config } = loaded;
  let tree;
  try {
    tree = readTree(root, { contextDir: config.contextDir });
  } catch (e) {
    if (e.code !== "no-tree") throw e;
    return { exit: fail("no-tree", `${e.message}. Run this from the root of the repository that holds hsdd/spec.`) };
  }
  let sidecar;
  try {
    sidecar = readSidecar(root);
  } catch (e) {
    if (e.code === "sidecar-invalid") return { exit: fail("sidecar-invalid", e.message) };
    const what = e instanceof SyntaxError ? "is not valid JSON" : "cannot be read";
    return { exit: fail("sidecar-invalid", `${SIDECAR_PATH} ${what}: ${e.message}`) };
  }
  selectPhases(tree, flags.only);
  epicChoice(flags, sidecar, tree.root.name);

  const resolved = resolveConnection(config, readCredentials(env, deps.homedir), env);
  if (resolved.error) return { exit: fail(resolved.error.code, resolved.error.message) };
  if (resolved.missing) {
    deps.out.error(renderNotConfigured(resolved.missing));
    if (opts.json) deps.out.log(JSON.stringify(notConfiguredJson(cmd, resolved.missing)));
    return { exit: 3 };
  }
  const { conn } = resolved;
  seen.tokenFrom = conn.tokenFrom;
  const run = { ...config, project: conn.project };
  const api = createApi(createClient(conn, { fetch: deps.fetch, sleep: deps.sleep }), run);

  const checked = await preflight(api, run);
  if (checked.errors.length > 0) {
    return { exit: failAll(checked.errors) };
  }
  const remote = await readRemote(api, sidecar, {
    epicKey: flags.epic !== undefined && flags.epic !== "new" ? flags.epic : undefined,
    label: `hsdd-${tree.root.id}`,
  });
  const result = reconcile({ tree, config: run, sidecar, remote, flags, conn });
  if (result.stops.length > 0) {
    if (!opts.json) printWarnings(deps.out, result.warnings);
    return { exit: failAll(result.stops, { warnings: result.warnings }) };
  }
  const fields = await preflightFields(api, run, checked.types, {
    epic: result.actions.some((a) => a.kind === "create-epic"),
    story: result.actions.some((a) => a.kind === "create-story"),
  });
  const warnings = [...result.warnings, ...fields.warnings];
  if (fields.errors.length > 0) {
    if (!opts.json) printWarnings(deps.out, warnings);
    return { exit: failAll(fields.errors, { warnings }) };
  }
  return { api, conn, run, input: sidecar, account: oneLine(checked.account.displayName ?? conn.email), types: checked.types, result: { ...result, warnings } };
}

// Warnings are diagnostics: one `warning[code]: message` line each on stderr. Under --json they are in the object.
const printWarnings = (out, warnings) => { if (warnings.length > 0) out.error(renderWarnings(warnings)); };

// What the run found in JIRA and binds, apart from the site and project a fresh sidecar is stamped with.
// A run with nothing to bind writes no file. result.adopted is not used: it is also true when only the site and project are stamped.
const withoutSite = ({ baseUrl, project, ...rest }) => rest;
const adoptsTickets = (before, after) => !isDeepStrictEqual(withoutSite(before), withoutSite(after));

async function cmdRun(cmd, opts, deps) {
  const { root, out } = deps;
  const json = opts.json === true;
  const reports = reporter(cmd, out, json);
  const { fail } = reports;
  const seen = { tokenFrom: null };
  try {
    const prepared = await prepare(cmd, opts, deps, reports, seen);
    if (prepared.exit !== undefined) return prepared.exit;
    const { api, conn, run, input, account, types, result } = prepared;
    if (cmd === "plan") {
      if (!json) printWarnings(out, result.warnings);
      out.log(json ? JSON.stringify(planJson({ conn, account, result })) : renderPlan({ conn, account, result }));
      return 0;
    }
    try {
      if (adoptsTickets(input, result.sidecar)) writeSidecar(root, result.sidecar);
    } catch (e) {
      return fail("write-failed", e.message);
    }
    const executed = await execute({
      actions: result.actions, sidecar: result.sidecar, epic: result.epic, api, types, config: run, root,
      save: (s) => writeSidecar(root, s), readFile: readFileSync,
    });
    const report = { result, executed, sidecarPath: existsSync(join(root, SIDECAR_PATH)) ? SIDECAR_PATH : null };
    if (json) out.log(JSON.stringify(applyJson(report)));
    else {
      printWarnings(out, result.warnings);
      out.log(renderApply(report));
    }
    if (executed.error) out.error(`error[apply-failed]: ${executed.error.message}`);
    return executed.error ? 1 : 0;
  } catch (e) {
    return reportThrown(fail, e, seen.tokenFrom);
  }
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
  const foreign = foreignFlag(cmd, opts);
  if (foreign !== undefined) {
    const message = `${cmd} does not take --${foreign}`;
    if (opts.json) full.out.log(JSON.stringify({ command: cmd, ok: false, error: "usage", message }));
    full.out.error(`error[usage]: ${message}`);
    return 2;
  }
  if (cmd === "login") return cmdLogin(opts, full);
  if (cmd === "plan" || cmd === "apply") return cmdRun(cmd, opts, full);
  full.out.log(USAGE);
  return 2;
}

// The script runs when it is the entry point, also through a symbolic link: both sides are real paths.
const isEntry = () => {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};

if (isEntry()) {
  main(process.argv.slice(2)).then(
    (code) => { process.exitCode = code; },
    (e) => { console.error(e.message); process.exitCode = 1; },
  );
}
