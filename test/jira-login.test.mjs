import { test } from "node:test";
import assert from "node:assert/strict";
import { PassThrough } from "node:stream";
import { mkdtempSync, readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { inTempHome } from "./helpers/jira-sandbox.mjs";
import { write } from "./helpers/jira-fixture.mjs";
import { join } from "node:path";
import * as cli from "../skills/hsdd-jira/scripts/jira.mjs";
import { readCredentials, credentialsPath } from "../skills/hsdd-jira/scripts/lib/store.mjs";

const { main, parseArgs, USAGE } = cli;

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const myselfOk = (name) => async () => json(200, { displayName: name });
const myself401 = async () => json(401, { errorMessages: ["no"] });

// Every case runs with a temporary home and a temporary working directory, so a credentials
// file written by mistake reaches neither the real home nor the repository.
const sandboxed = (body) => () => inTempHome(body);

function rig() {
  const root = mkdtempSync(join(tmpdir(), "jira-login-root-"));
  const home = mkdtempSync(join(tmpdir(), "jira-login-home-"));
  const lines = [];
  const errors = [];
  const out = { lines, errors, log: (s) => lines.push(String(s)), error: (s) => errors.push(String(s)) };
  return { root, home, out, lines, errors, env: { HOME: home } };
}
const cfgPath = (root) => join(root, "hsdd/jira/config.json");
const baseFlags = ["login", "--base-url", "https://x.atlassian.net/", "--project", "ABC", "--email", "a@b.c"];

test("login --dialog stores the connection and names the account", sandboxed(async () => {
  const { root, home, out, lines } = rig();
  const code = await main([...baseFlags, "--dialog"],
    { root, env: { HOME: home }, out, fetch: myselfOk("Dewi Lestari"), dialog: () => ({ token: "tok " }) });
  assert.equal(code, 0);
  assert.deepEqual(JSON.parse(readFileSync(cfgPath(root), "utf8")), { baseUrl: "https://x.atlassian.net", project: "ABC" });
  assert.equal(readCredentials({ HOME: home }).token, "tok");
  assert.equal(readCredentials({ HOME: home }).baseUrl, "https://x.atlassian.net");
  assert.match(lines.join("\n"), /logged in to https:\/\/x\.atlassian\.net as Dewi Lestari/);
  assert.match(lines.join("\n"), /wrote hsdd\/jira\/config\.json/);
  assert.ok(lines.join("\n").includes(`wrote ${credentialsPath({ HOME: home })}`));
  assert.ok(!lines.join("\n").includes("tok"));
}));

test("a 401 from /myself exits 1 and writes neither file", sandboxed(async () => {
  const { root, home, out, errors } = rig();
  const code = await main([...baseFlags, "--dialog"],
    { root, env: { HOME: home }, out, fetch: myself401, dialog: () => ({ token: "bad" }) });
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /JIRA rejected the credentials, so nothing was written/);
  assert.ok(!existsSync(cfgPath(root)));
  assert.equal(readCredentials({ HOME: home }), null);
  assert.ok(!errors.join("\n").includes("bad"));
}));

test("a cancelled dialog exits 1 and writes neither file", sandboxed(async () => {
  const { root, home, out, errors } = rig();
  let fetched = false;
  const code = await main([...baseFlags, "--dialog"], {
    root, env: { HOME: home }, out, fetch: async () => { fetched = true; return json(200, {}); },
    dialog: () => ({ reason: "cancelled", why: "x" }),
  });
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /the token dialog was cancelled, so nothing was written/);
  assert.ok(!existsSync(cfgPath(root)));
  assert.equal(readCredentials({ HOME: home }), null);
  assert.equal(fetched, false);
}));

test("an empty dialog and an unavailable dialog have their own texts", sandboxed(async () => {
  const a = rig();
  assert.equal(await main([...baseFlags, "--dialog"], { root: a.root, env: a.env, out: a.out, fetch: myselfOk("x"), dialog: () => ({ reason: "empty", why: "" }) }), 1);
  assert.match(a.errors.join("\n"), /the token dialog was left empty, so nothing was written/);
  const b = rig();
  assert.equal(await main([...baseFlags, "--dialog"], { root: b.root, env: b.env, out: b.out, fetch: myselfOk("x"), dialog: () => ({ reason: "unavailable", why: "no display" }) }), 1);
  assert.match(b.errors.join("\n"), /could not open the token dialog \(no display\); run `node hsdd\/scripts\/jira\/jira\.mjs login` in your own terminal instead/);
}));

test("a token that is blank after trimming counts as an empty dialog", sandboxed(async () => {
  const { root, env, out, errors } = rig();
  const code = await main([...baseFlags, "--dialog"], { root, env, out, fetch: myselfOk("x"), dialog: () => ({ token: "  \n" }) });
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /left empty/);
}));

test("--project ABC-12 exits 2 and names it a ticket key", sandboxed(async () => {
  const { root, env, out, errors } = rig();
  const code = await main(["login", "--project", "ABC-12", "--base-url", "https://x.atlassian.net", "--email", "a@b.c", "--dialog"],
    { root, env, out, fetch: myselfOk("x"), dialog: () => ({ token: "t" }) });
  assert.equal(code, 2);
  assert.match(errors.join("\n"), /ticket key/);
  assert.ok(!existsSync(cfgPath(root)));
}));

test("a refused base URL is error[base-url-invalid], exit 1, nothing written", sandboxed(async () => {
  const { root, env, out, errors } = rig();
  const code = await main(["login", "--base-url", "http://evil.example.com", "--project", "ABC", "--email", "a@b.c", "--dialog"],
    { root, env, out, fetch: myselfOk("x"), dialog: () => ({ token: "t" }) });
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /error\[base-url-invalid\]/);
  assert.ok(!existsSync(cfgPath(root)));
}));

test("without --dialog and without a terminal the token is JIRA_API_TOKEN", sandboxed(async () => {
  const { root, home, out } = rig();
  const code = await main(baseFlags, { root, env: { HOME: home, JIRA_API_TOKEN: " envtok\n" }, out, fetch: myselfOk("Ann"), isTTY: false });
  assert.equal(code, 0);
  assert.equal(readCredentials({ HOME: home }).token, "envtok");
}));

test("without a terminal and without JIRA_API_TOKEN the exit is 1 and names the own-terminal route", sandboxed(async () => {
  const { root, env, out, errors } = rig();
  const code = await main(baseFlags, { root, env, out, fetch: myselfOk("Ann"), isTTY: false });
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /in your own terminal/);
  assert.ok(!existsSync(cfgPath(root)));
}));

test("with a terminal, prompt is hidden for the token and plain for each unknown value", sandboxed(async () => {
  const { root, home, out } = rig();
  const asked = [];
  const answers = { base: "https://y.atlassian.net/", proj: "XYZ", mail: "me@y.z", token: "ptok" };
  const prompt = async (q, { hidden } = {}) => {
    asked.push({ q, hidden: !!hidden });
    if (hidden) return answers.token;
    if (/base/i.test(q)) return answers.base;
    if (/project/i.test(q)) return answers.proj;
    return answers.mail;
  };
  const code = await main(["login"], { root, env: { HOME: home }, out, fetch: myselfOk("Pat"), prompt, isTTY: true });
  assert.equal(code, 0);
  assert.equal(asked.length, 4);
  assert.deepEqual(asked.filter((a) => a.hidden).length, 1);
  assert.equal(asked[asked.length - 1].hidden, true);
  assert.deepEqual(JSON.parse(readFileSync(cfgPath(root), "utf8")), { baseUrl: "https://y.atlassian.net", project: "XYZ" });
  assert.equal(readCredentials({ HOME: home }).email, "me@y.z");
}));

test("with no terminal, an unknown value is reported as --flag is required", sandboxed(async () => {
  const { root, env, out, errors } = rig();
  const code = await main(["login", "--project", "ABC", "--email", "a@b.c", "--dialog"], { root, env, out, fetch: myselfOk("x"), dialog: () => ({ token: "t" }), isTTY: false });
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /--base-url is required/);
}));

test("a second login --dialog reuses the stored base URL, email and the config's project", sandboxed(async () => {
  const { root, home, out } = rig();
  const deps = { root, env: { HOME: home }, out, fetch: myselfOk("Dewi"), dialog: () => ({ token: "t1" }), isTTY: false };
  assert.equal(await main([...baseFlags, "--dialog"], deps), 0);
  let seen = null;
  const fetch = async (url) => { seen = url; return json(200, { displayName: "Dewi" }); };
  const code = await main(["login", "--dialog"], { ...deps, fetch, dialog: () => ({ token: "t2" }) });
  assert.equal(code, 0);
  assert.equal(seen, "https://x.atlassian.net/rest/api/3/myself");
  assert.equal(readCredentials({ HOME: home }).token, "t2");
  assert.equal(readCredentials({ HOME: home }).email, "a@b.c");
}));

test("the stored email is not reused for another host", sandboxed(async () => {
  const { root, home, out, errors } = rig();
  const deps = { root, env: { HOME: home }, out, fetch: myselfOk("Dewi"), dialog: () => ({ token: "t1" }), isTTY: false };
  assert.equal(await main([...baseFlags, "--dialog"], deps), 0);
  const code = await main(["login", "--dialog", "--base-url", "https://other.atlassian.net"], deps);
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /--email is required/);
}));

test("login keeps the other keys of config.json and does not rewrite an unchanged one", sandboxed(async () => {
  const { root, home, out, lines } = rig();
  mkdirSync(join(root, "hsdd/jira"), { recursive: true });
  writeFileSync(cfgPath(root), JSON.stringify({ baseUrl: "https://x.atlassian.net", project: "ABC", labels: ["a"] }));
  const code = await main([...baseFlags, "--dialog"], { root, env: { HOME: home }, out, fetch: myselfOk("D"), dialog: () => ({ token: "t" }) });
  assert.equal(code, 0);
  assert.deepEqual(JSON.parse(readFileSync(cfgPath(root), "utf8")).labels, ["a"]);
  assert.ok(!lines.join("\n").includes("wrote hsdd/jira/config.json"));
}));

test("an invalid config.json is error[config-invalid], exit 1, nothing written", sandboxed(async () => {
  const { root, home, out, errors } = rig();
  mkdirSync(join(root, "hsdd/jira"), { recursive: true });
  writeFileSync(cfgPath(root), "{ nope");
  const code = await main([...baseFlags, "--dialog"], { root, env: { HOME: home }, out, fetch: myselfOk("D"), dialog: () => ({ token: "t" }) });
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /error\[config-invalid\]/);
  assert.equal(readCredentials({ HOME: home }), null);
}));

test("--json prints one object with command, ok, account and wrote", sandboxed(async () => {
  const { root, home, out, lines } = rig();
  const code = await main([...baseFlags, "--dialog", "--json"], { root, env: { HOME: home }, out, fetch: myselfOk("Dewi"), dialog: () => ({ token: "tok" }) });
  assert.equal(code, 0);
  assert.equal(lines.length, 1);
  const o = JSON.parse(lines[0]);
  assert.equal(o.command, "login");
  assert.equal(o.ok, true);
  assert.equal(o.account, "Dewi");
  assert.equal(o.wrote.length, 2);
  assert.ok(!lines[0].includes("tok"));
}));

test("--json on failure still prints exactly one object", sandboxed(async () => {
  const { root, home, out, lines } = rig();
  const code = await main([...baseFlags, "--dialog", "--json"], { root, env: { HOME: home }, out, fetch: myself401, dialog: () => ({ token: "tok" }) });
  assert.equal(code, 1);
  assert.equal(lines.length, 1);
  assert.equal(JSON.parse(lines[0]).ok, false);
}));

test("no command and an unknown command print USAGE and exit 2", sandboxed(async () => {
  for (const argv of [[], ["bogus"]]) {
    const { root, env, out, lines } = rig();
    assert.equal(await main(argv, { root, env, out }), 2, argv.join(" "));
    assert.equal(lines.join("\n"), USAGE);
  }
}));

test("--token exits 2 and says the token is never a flag", sandboxed(async () => {
  const { root, env, out, errors } = rig();
  assert.equal(await main(["login", "--token", "x"], { root, env, out }), 2);
  assert.match(errors.join("\n"), /token is never a flag/);
}));

test("an unknown flag and a missing value exit 2", sandboxed(async () => {
  const { root, env, out, errors } = rig();
  assert.equal(await main(["login", "--nope"], { root, env, out }), 2);
  assert.match(errors.join("\n"), /--nope/);
  assert.equal(await main(["login", "--email"], { root, env, out }), 2);
  assert.equal(await main(["login", "--email", "--dialog"], { root, env, out }), 2);
}));

test("parseArgs separates the command, value flags and boolean flags", () => {
  const { cmd, opts } = parseArgs(["login", "--base-url", "u", "--dialog", "--json", "--no-attachments"]);
  assert.equal(cmd, "login");
  assert.equal(opts["base-url"], "u");
  assert.equal(opts.dialog, true);
  assert.equal(opts.json, true);
  assert.equal(opts["no-attachments"], true);
});

test("--dialog never prompts, even on a terminal: an unknown value is --flag is required", sandboxed(async () => {
  const { root, env, out, errors } = rig();
  let prompted = 0;
  let dialogged = 0;
  const code = await main(["login", "--dialog", "--base-url", "https://x.atlassian.net", "--project", "ABC"], {
    root, env, out, fetch: myselfOk("x"), isTTY: true,
    prompt: async () => { prompted++; return "x"; },
    dialog: () => { dialogged++; return { token: "t" }; },
  });
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /--email is required/);
  assert.equal(prompted, 0);
  assert.equal(dialogged, 0);
}));

test("with --json, usage errors print one JSON object and exit 2", sandboxed(async () => {
  const cases = [
    [["login", "--nope", "--json"], "login"],
    [["login", "--token", "x", "--json"], "login"],
    [["login", "--email", "--json"], "login"],
    [["--json"], null],
    [["bogus", "--json"], "bogus"],
  ];
  for (const [argv, command] of cases) {
    const { root, env, out, lines } = rig();
    assert.equal(await main(argv, { root, env, out }), 2, argv.join(" "));
    assert.equal(lines.length, 1, argv.join(" "));
    const o = JSON.parse(lines[0]);
    assert.equal(o.command, command);
    assert.equal(o.ok, false);
    assert.equal(o.error, "usage");
    assert.ok(o.message);
  }
}));

test("a config.json that is invalid JSON is error[config-invalid], exit 1, bytes unchanged, one JSON object", sandboxed(async () => {
  const { root, home, out, errors, lines } = rig();
  mkdirSync(join(root, "hsdd/jira"), { recursive: true });
  writeFileSync(cfgPath(root), "{ nope");
  const code = await main([...baseFlags, "--dialog", "--json"], { root, env: { HOME: home }, out, fetch: myselfOk("D"), dialog: () => ({ token: "t" }) });
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /error\[config-invalid\]/);
  assert.equal(readFileSync(cfgPath(root), "utf8"), "{ nope");
  assert.equal(lines.length, 1);
  const o = JSON.parse(lines[0]);
  assert.deepEqual([o.command, o.ok, o.error], ["login", false, "config-invalid"]);
}));

test("a write that throws is error[write-failed], exit 1, and does not escape main", sandboxed(async () => {
  const { root, out, errors } = rig();
  const blocker = join(root, "home-is-a-file");
  writeFileSync(blocker, "x");
  const code = await main([...baseFlags, "--dialog"], { root, env: { HOME: blocker }, out, fetch: myselfOk("D"), dialog: () => ({ token: "t" }) });
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /error\[write-failed\]/);
}));

test("the credentials file is written before config.json, so a failed credentials write leaves config.json unchanged", sandboxed(async () => {
  for (const before of [null, JSON.stringify({ baseUrl: "https://old.atlassian.net", project: "OLD" })]) {
    const { root, out, errors } = rig();
    if (before !== null) write(root, "hsdd/jira/config.json", before);
    const blocker = join(root, "home-is-a-file");
    writeFileSync(blocker, "x");
    const code = await main([...baseFlags, "--dialog"], { root, env: { HOME: blocker }, out, fetch: myselfOk("D"), dialog: () => ({ token: "t" }) });
    assert.equal(code, 1);
    assert.match(errors.join("\n"), /error\[write-failed\]/);
    if (before === null) assert.equal(existsSync(cfgPath(root)), false);
    else assert.equal(readFileSync(cfgPath(root), "utf8"), before);
  }
}));

test("login with an unresolvable home is error[credentials-path], exit 1, and writes no file", () => inTempHome(async ({ stray }) => {
  for (const extra of [[], ["--json"]]) {
    const { root, out, lines, errors } = rig();
    const code = await main([...baseFlags, "--dialog", ...extra], {
      root, env: {}, homedir: () => "", out, fetch: myselfOk("D"), dialog: () => ({ token: "t" }),
    });
    assert.equal(code, 1);
    assert.match(errors.join("\n"), /error\[credentials-path\]: .*HOME/);
    if (extra.length > 0) assert.equal(JSON.parse(lines.join("\n")).error, "credentials-path");
    assert.deepEqual(stray(), []);
    assert.equal(existsSync(join(root, ".config")), false);
    assert.equal(existsSync(cfgPath(root)), false);
  }
}));

test("login with a home lookup that throws is error[credentials-path], never error[undefined]", () => inTempHome(async ({ stray }) => {
  const { root, out, errors } = rig();
  const code = await main([...baseFlags, "--dialog"], {
    root, env: {}, homedir: () => { throw new Error("boom"); }, out, fetch: myselfOk("D"), dialog: () => ({ token: "t" }),
  });
  assert.equal(code, 1);
  assert.match(errors.join("\n"), /^error\[credentials-path\]: /m);
  assert.doesNotMatch(errors.join("\n"), /undefined/);
  assert.deepEqual(stray(), []);
}));

test("login turns any other throw into error[internal], exit 1, and one JSON object under --json", sandboxed(async () => {
  const broken = [
    { dialog: () => { throw new Error("the dialog broke"); } },
    { isTTY: true, prompt: async () => { throw new Error("the terminal broke"); } },
  ];
  for (const deps of broken) {
    for (const extra of [[], ["--json"]]) {
      const { root, env, out, lines, errors } = rig();
      const argv = deps.dialog ? [...baseFlags, "--dialog", ...extra] : ["login", ...extra];
      const code = await main(argv, { root, env, out, fetch: myselfOk("D"), ...deps });
      assert.equal(code, 1, argv.join(" "));
      assert.match(errors.join("\n"), /^error\[internal\]: the (dialog|terminal) broke$/m);
      if (extra.length > 0) {
        assert.equal(lines.length, 1);
        const o = JSON.parse(lines[0]);
        assert.deepEqual([o.command, o.ok, o.error], ["login", false, "internal"]);
      }
      assert.equal(existsSync(cfgPath(root)), false);
      assert.equal(readCredentials(env), null);
    }
  }
}));

test("a token from JIRA_API_TOKEN that JIRA rejects is named, since login cannot replace it", sandboxed(async () => {
  const { root, home, out, errors } = rig();
  const code = await main(baseFlags, { root, env: { HOME: home, JIRA_API_TOKEN: "bad-env-token" }, out, fetch: myself401, isTTY: false });
  assert.equal(code, 1);
  const text = errors.join("\n");
  assert.match(text, /^error\[credentials-rejected\]: /m);
  assert.match(text, /JIRA_API_TOKEN/);
  assert.ok(!text.includes("bad-env-token"));
  assert.equal(existsSync(cfgPath(root)), false);
}));

test("a project that is not a JIRA project key is a usage error, and nothing is written", sandboxed(async () => {
  for (const project of ["AB C", "1ABC", "AB\"C", "ÄBC"]) {
    const { root, env, out, errors } = rig();
    const code = await main(["login", "--project", project, "--base-url", "https://x.atlassian.net", "--email", "a@b.c", "--dialog"],
      { root, env, out, fetch: myselfOk("x"), dialog: () => ({ token: "t" }) });
    assert.equal(code, 2, project);
    assert.match(errors.join("\n"), /error\[usage\]: .*project key/);
    assert.equal(existsSync(cfgPath(root)), false);
  }
  const { root, env, out } = rig();
  assert.equal(await main(["login", "--project", "Ab_9", "--base-url", "https://x.atlassian.net", "--email", "a@b.c", "--dialog"],
    { root, env, out, fetch: myselfOk("x"), dialog: () => ({ token: "t" }) }), 0);
}));

test("a base URL is stored with its host in lower case", sandboxed(async () => {
  const { root, home, out } = rig();
  const code = await main(["login", "--base-url", "HTTPS://X.Atlassian.NET/", "--project", "ABC", "--email", "a@b.c", "--dialog"],
    { root, env: { HOME: home }, out, fetch: myselfOk("x"), dialog: () => ({ token: "t" }) });
  assert.equal(code, 0);
  assert.equal(JSON.parse(readFileSync(cfgPath(root), "utf8")).baseUrl, "https://x.atlassian.net");
  assert.equal(readCredentials({ HOME: home }).baseUrl, "https://x.atlassian.net");
}));

// ---------- the terminal prompt ----------

// A terminal over two streams: what the operator types goes into `input`; shown() is everything the
// prompt wrote to `output`. A terminal that is a TTY records each raw-mode switch.
function terminal({ tty = false } = {}) {
  const input = new PassThrough();
  const output = new PassThrough();
  const modes = [];
  if (tty) {
    input.isTTY = true;
    input.setRawMode = (mode) => { modes.push(mode); return input; };
  }
  let shown = "";
  output.on("data", (c) => { shown += String(c); });
  return { input, output, modes, shown: () => shown };
}

test("the terminal prompt shows the question on its output and returns the typed line", sandboxed(async () => {
  const t = terminal({ tty: true });
  const answer = cli.defaultPrompt("JIRA base URL", { input: t.input, output: t.output });
  t.input.write("https://x.atlassian.net\r");
  assert.equal(await answer, "https://x.atlassian.net");
  assert.ok(t.shown().includes("JIRA base URL: "), t.shown());
  assert.ok(t.shown().includes("https://x.atlassian.net"), "a plain answer is echoed");
  assert.equal(t.modes.at(-1), false, "raw mode is off again");
  assert.equal(t.input.listenerCount("keypress"), 0, "the interface is closed");
}));

test("the hidden prompt never shows what is typed, and leaves raw mode and closes on every path", sandboxed(async () => {
  const typed = terminal({ tty: true });
  const answer = cli.defaultPrompt("JIRA API token", { hidden: true, input: typed.input, output: typed.output });
  typed.input.write("s3cret-typed-token\r");
  assert.equal(await answer, "s3cret-typed-token");
  assert.ok(typed.shown().includes("JIRA API token: "), typed.shown());
  assert.ok(!typed.shown().includes("s3cret"), typed.shown());
  assert.deepEqual([typed.modes[0], typed.modes.at(-1)], [true, false]);
  assert.equal(typed.input.listenerCount("keypress"), 0);

  // Ctrl-C before Enter, and the end of the input: no answer, raw mode off, the interface closed.
  for (const stop of [(t) => t.input.write("\u0003"), (t) => t.input.end()]) {
    const t = terminal({ tty: true });
    const pending = cli.defaultPrompt("JIRA API token", { hidden: true, input: t.input, output: t.output });
    t.input.write("half-typed");
    stop(t);
    assert.equal(await pending, null);
    assert.ok(!t.shown().includes("half-typed"), t.shown());
    assert.equal(t.modes.at(-1), false);
    assert.equal(t.input.listenerCount("keypress"), 0);
  }
}));

test("a token prompt closed without an answer is error[token], exit 1, and nothing is written", sandboxed(async () => {
  for (const typed of [null, "   "]) {
    const { root, env, out, errors } = rig();
    const prompt = async (q, { hidden } = {}) => (hidden ? typed : "x");
    const code = await main(baseFlags, { root, env, out, fetch: myselfOk("x"), prompt, isTTY: true });
    assert.equal(code, 1);
    assert.match(errors.join("\n"), /^error\[token\]: no token was typed/m);
    assert.equal(existsSync(cfgPath(root)), false);
    assert.equal(readCredentials(env), null);
  }
}));
