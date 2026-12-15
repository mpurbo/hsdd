import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { inTempHome } from "./helpers/jira-sandbox.mjs";
import { main, USAGE } from "../skills/hsdd-jira/scripts/jira.mjs";
import { writeCredentials } from "../skills/hsdd-jira/scripts/lib/store.mjs";
import { startFake } from "./helpers/jira-fake.mjs";
import { jiraTree, write } from "./helpers/jira-fixture.mjs";

const TOKEN = "sekrit-token-4c1e9a";
const isRead = (c) => c.method === "GET" || c.path.includes("/search");
const writesOf = (fake) => fake.calls.filter((c) => !isRead(c)).length;
const issuesOf = (fake) => Object.values(fake.state.issues);
const epicsOf = (fake) => issuesOf(fake).filter((i) => i.fields.issuetype.name === "Epic");

async function rig({ fake: fakeOptions = {}, tree = true } = {}) {
  const fake = await startFake(fakeOptions);
  const root = tree ? jiraTree() : mkdtempSync(join(tmpdir(), "hsdd-jira-empty-"));
  const home = mkdtempSync(join(tmpdir(), "hsdd-jira-home-"));
  write(root, "hsdd/jira/config.json", JSON.stringify({ baseUrl: fake.url, project: "ABC" }));
  const env = { HOME: home };
  writeCredentials(env, { baseUrl: fake.url, email: "dev@example.com", token: TOKEN });
  const lines = [];
  const errors = [];
  const out = { log: (s) => lines.push(String(s)), error: (s) => errors.push(String(s)) };
  const deps = { root, env, out, sleep: async () => {} };
  const all = () => [...lines, ...errors].join("\n");
  return { fake, root, home, env, deps, lines, errors, all };
}

// Every case runs inside a temporary home and a temporary working directory, so that no case can
// reach the real home directory or the repository even when the injection of the home is wrong.
const withRig = (options, body) => () => inTempHome(async () => {
  const r = await rig(options);
  try {
    await body(r);
    assert.ok(!r.all().includes(TOKEN), "no output contains the token");
  } finally {
    await r.fake.close();
    rmSync(r.root, { recursive: true, force: true });
    rmSync(r.home, { recursive: true, force: true });
  }
});
const sidecarOf = (r) => JSON.parse(readFileSync(join(r.root, "hsdd/jira/tickets.json"), "utf8"));

test("plan writes nothing, apply publishes, a second apply writes nothing", withRig({}, async (r) => {
  const before = r.fake.calls.length;
  assert.equal(await main(["plan"], r.deps), 0);
  assert.ok(r.fake.calls.slice(before).every(isRead));
  assert.equal(existsSync(join(r.root, "hsdd/jira/tickets.json")), false);
  assert.equal(r.lines.join("\n").split("\n").at(-1), "nothing was written; run apply with the same flags");
  assert.equal(await main(["apply"], r.deps), 0);
  assert.equal(Object.keys(r.fake.state.issues).length, 4);
  const writes = writesOf(r.fake);
  assert.equal(await main(["apply"], r.deps), 0);
  assert.equal(writesOf(r.fake), writes);
  assert.ok(r.all().includes("nothing to publish"));
  assert.ok(!r.all().includes(TOKEN));
}));

test("apply after tickets.json is deleted rebuilds it without a write to JIRA", withRig({}, async (r) => {
  assert.equal(await main(["apply"], r.deps), 0);
  rmSync(join(r.root, "hsdd/jira/tickets.json"));
  const writes = writesOf(r.fake);
  r.lines.length = 0;
  assert.equal(await main(["apply"], r.deps), 0);
  assert.equal(writesOf(r.fake), writes);
  assert.equal(r.all().match(/warning\[adopted\]/g).length, 4);
  assert.equal(Object.keys(sidecarOf(r).phases).length, 3);
}));

test("apply that loses its answers exits 1 and a rerun ends with four issues", withRig({}, async (r) => {
  r.fake.dropAfter(3);
  assert.equal(await main(["apply"], r.deps), 1);
  assert.match(r.errors.join("\n"), /^error\[apply-failed\]: /m);
  assert.ok(!r.lines.join("\n").includes("error["), "the failure line is on stderr only");
  assert.ok(r.lines.join("\n").includes("sidecar: hsdd/jira/tickets.json"));
  r.fake.dropAfter(Infinity);
  assert.equal(await main(["apply"], r.deps), 0);
  assert.equal(Object.keys(r.fake.state.issues).length, 4);
}));

test("apply --json that fails prints one object on stdout and the error on stderr", withRig({}, async (r) => {
  r.fake.dropAfter(3);
  assert.equal(await main(["apply", "--json"], r.deps), 1);
  assert.equal(r.lines.length, 1);
  const json = JSON.parse(r.lines[0]);
  assert.equal(json.ok, false);
  assert.equal(json.error, "apply-failed");
  assert.match(r.errors.join("\n"), /^error\[apply-failed\]: /m);
}));

test("search lag after a dropped create stops the rerun with create-unconfirmed", withRig({ fake: { searchLag: 50 } }, async (r) => {
  r.fake.dropAfter(0);
  assert.equal(await main(["apply"], r.deps), 1);
  r.fake.dropAfter(Infinity);
  r.errors.length = 0;
  const writes = writesOf(r.fake);
  assert.equal(await main(["apply"], r.deps), 1);
  assert.match(r.errors.join("\n"), /error\[create-unconfirmed\]/);
  assert.equal(writesOf(r.fake), writes);
}));

for (const name of ["baseUrl", "project", "email", "token"]) {
  test(`exit 3 when ${name} is missing`, withRig({}, async (r) => {
    rmSync(join(r.home, ".config"), { recursive: true, force: true });
    const env = { HOME: r.home };
    const config = { baseUrl: r.fake.url, project: "ABC" };
    if (name === "baseUrl" || name === "project") delete config[name];
    write(r.root, "hsdd/jira/config.json", JSON.stringify(config));
    if (name !== "email") env.JIRA_EMAIL = "dev@example.com";
    if (name !== "token") env.JIRA_API_TOKEN = TOKEN;
    const before = r.fake.calls.length;
    assert.equal(await main(["plan"], { ...r.deps, env }), 3);
    assert.match(r.errors.join("\n"), new RegExp(`error\\[not-configured\\]: missing: ${name}`));
    assert.equal(r.errors.join("\n").split("\n").length, 2);
    assert.equal(r.fake.calls.length, before);
    r.errors.length = 0;
    assert.equal(await main(["plan", "--json"], { ...r.deps, env }), 3);
    assert.deepEqual(JSON.parse(r.lines.at(-1)), { command: "plan", ok: false, error: "not-configured", missing: [name] });
  }));
}

test("plan --json prints one object with the first Story", withRig({}, async (r) => {
  assert.equal(await main(["plan", "--json"], r.deps), 0);
  assert.equal(r.lines.length, 1);
  assert.deepEqual(JSON.parse(r.lines[0]).stories[0], { action: "create", phase: "shop.api.1", summary: "shop.api.1: Order types and store" });
}));

test("apply --json prints one object with the keys by phase", withRig({}, async (r) => {
  assert.equal(await main(["apply", "--json"], r.deps), 0);
  assert.equal(r.lines.length, 1);
  const json = JSON.parse(r.lines[0]);
  assert.equal(json.ok, true);
  assert.deepEqual(Object.keys(json.phases).sort(), ["shop.api.1", "shop.api.2", "shop.web.2"]);
  assert.equal(json.sidecar, "hsdd/jira/tickets.json");
}));

test("a second Epic by --epic new --title, then the rest under the second", withRig({}, async (r) => {
  assert.equal(await main(["apply", "--epic", "new", "--title", "Order API", "--only", "shop.api"], r.deps), 0);
  assert.equal(await main(["apply", "--epic", "new"], r.deps), 0);
  assert.deepEqual(epicsOf(r.fake).map((e) => e.fields.summary).sort(), ["Order API", "Shop"]);
  const shop = epicsOf(r.fake).find((e) => e.fields.summary === "Shop");
  const web = issuesOf(r.fake).find((i) => i.fields.summary.startsWith("shop.web.2:"));
  assert.equal(web.fields.parent.key, shop.key);
}));

test("a plain apply after the first run keeps one Epic with all Stories", withRig({}, async (r) => {
  assert.equal(await main(["apply", "--epic", "new", "--title", "Order API", "--only", "shop.api"], r.deps), 0);
  assert.equal(await main(["apply"], r.deps), 0);
  assert.equal(epicsOf(r.fake).length, 1);
  const stories = issuesOf(r.fake).filter((i) => i.fields.issuetype.name === "Story");
  assert.equal(stories.length, 3);
  assert.ok(stories.every((s) => s.fields.parent.key === epicsOf(r.fake)[0].key));
  assert.equal(epicsOf(r.fake)[0].fields.summary, "Order API");
}));

test("--only with an unknown id is a usage error before any call", withRig({}, async (r) => {
  assert.equal(await main(["plan", "--only", "nope"], r.deps), 2);
  assert.match(r.errors.join("\n"), /error\[usage\]/);
  assert.equal(r.fake.calls.length, 0);
  r.lines.length = 0;
  assert.equal(await main(["plan", "--only", "nope", "--json"], r.deps), 2);
  assert.equal(JSON.parse(r.lines[0]).error, "usage");
}));

test("--epic KEY that JIRA does not have stops with epic-invalid", withRig({}, async (r) => {
  assert.equal(await main(["apply", "--epic", "ABC-99"], r.deps), 1);
  assert.match(r.errors.join("\n"), /error\[epic-invalid\]/);
  assert.equal(writesOf(r.fake), 0);
}));

test("a root with no hsdd/spec is no-tree and the fake sees no call", withRig({ tree: false }, async (r) => {
  assert.equal(await main(["plan"], r.deps), 1);
  assert.match(r.errors.join("\n"), /error\[no-tree\]/);
  assert.equal(r.fake.calls.length, 0);
}));

test("a tree with every phase done prints nothing to publish and creates no Epic", withRig({}, async (r) => {
  for (const id of ["shop.api.1", "shop.api.2", "shop.web.1", "shop.web.2"]) {
    write(r.root, `hsdd/verify/${id}.verification.md`, `# Verification: ${id}\n\n## Sign-off\n- **Reviewer / date:** Dewi, 2026-12-02\n`);
  }
  assert.equal(await main(["apply"], r.deps), 0);
  assert.ok(r.all().includes("nothing to publish"));
  assert.equal(Object.keys(r.fake.state.issues).length, 0);
  assert.equal(writesOf(r.fake), 0);
  assert.equal(existsSync(join(r.root, "hsdd/jira/tickets.json")), false);
}));

test("a 401 says to log in again and exits 1", withRig({}, async (r) => {
  r.fake.failNext(401);
  assert.equal(await main(["plan"], r.deps), 1);
  assert.ok(r.errors.join("\n").includes("JIRA rejected the credentials; run `login` again"));
  assert.ok(!r.all().includes(TOKEN));
}));

test("an unreachable site exits 1 and names the host", withRig({}, async (r) => {
  await r.fake.close();
  assert.equal(await main(["plan"], r.deps), 1);
  assert.match(r.errors.join("\n"), /error\[unreachable\]: could not reach JIRA/);
}));

test("plan and apply take only their own flags, and login takes only its own", withRig({}, async (r) => {
  const before = r.fake.calls.length;
  assert.equal(await main(["apply", "--project", "XYZ"], r.deps), 2);
  assert.match(r.errors.join("\n"), /error\[usage\]: apply does not take --project/);
  for (const flag of [["--base-url", "http://x"], ["--email", "a@b.c"], ["--dialog"]]) {
    assert.equal(await main(["plan", ...flag], r.deps), 2, flag[0]);
  }
  assert.equal(await main(["login", "--epic", "new"], r.deps), 2);
  assert.equal(await main(["login", "--only", "shop"], r.deps), 2);
  r.lines.length = 0;
  assert.equal(await main(["plan", "--project", "XYZ", "--json"], r.deps), 2);
  assert.equal(r.lines.length, 1);
  assert.deepEqual(JSON.parse(r.lines[0]).error, "usage");
  assert.equal(r.fake.calls.length, before);
}));

test("warnings go to stderr one line each, and not to the plan text", withRig({}, async (r) => {
  assert.equal(await main(["apply"], r.deps), 0);
  rmSync(join(r.root, "hsdd/jira/tickets.json"));
  r.lines.length = 0;
  r.errors.length = 0;
  assert.equal(await main(["plan"], r.deps), 0);
  assert.equal(r.errors.join("\n").split("\n").filter((l) => l.startsWith("warning[adopted]: ")).length, 4);
  assert.ok(!r.lines.join("\n").includes("warning["));
  r.lines.length = 0;
  r.errors.length = 0;
  assert.equal(await main(["plan", "--json"], r.deps), 0);
  assert.equal(r.errors.length, 0);
  assert.equal(JSON.parse(r.lines[0]).warnings.length, 4);
}));

test("a run that stops still prints its warnings", withRig({}, async (r) => {
  assert.equal(await main(["apply"], r.deps), 0);
  rmSync(join(r.root, "hsdd/jira/tickets.json"));
  r.errors.length = 0;
  assert.equal(await main(["plan", "--epic", "ABC-99"], r.deps), 1);
  assert.match(r.errors.join("\n"), /warning\[adopted\]/);
  assert.match(r.errors.join("\n"), /error\[epic-invalid\]/);
}));

test("several preflight errors print one error line each", withRig({ fake: { types: ["Task"] } }, async (r) => {
  assert.equal(await main(["plan"], r.deps), 1);
  const lines = r.errors.filter((l) => l.startsWith("error[preflight]: "));
  assert.equal(lines.length, 2);
  assert.equal(r.errors.length, 2);
}));

test("an invalid tickets.json is sidecar-invalid with no network call", withRig({}, async (r) => {
  write(r.root, "hsdd/jira/tickets.json", "{ not json");
  assert.equal(await main(["plan"], r.deps), 1);
  assert.match(r.errors.join("\n"), /error\[sidecar-invalid\]: hsdd\/jira\/tickets.json is not valid JSON/);
  assert.equal(r.fake.calls.length, 0);
}));

test("a tickets.json that cannot be read is sidecar-invalid and does not say it is invalid JSON", withRig({}, async (r) => {
  mkdirSync(join(r.root, "hsdd/jira/tickets.json"), { recursive: true });
  assert.equal(await main(["plan"], r.deps), 1);
  const text = r.errors.join("\n");
  assert.match(text, /error\[sidecar-invalid\]: hsdd\/jira\/tickets.json cannot be read/);
  assert.ok(!text.includes("is not valid JSON"));
  assert.equal(r.fake.calls.length, 0);
}));

test("plan --title with a current Epic is a usage error and writes nothing", withRig({}, async (r) => {
  assert.equal(await main(["apply"], r.deps), 0);
  const writes = writesOf(r.fake);
  const before = r.lines.length;
  assert.equal(await main(["plan", "--title", "Other"], r.deps), 2);
  assert.match(r.errors.join("\n"), /error\[usage\]: --title names a new Epic, but this run uses the current Epic ABC-\d+\./);
  assert.equal(writesOf(r.fake), writes);
  assert.equal(r.lines.length, before);
}));

test("plan and apply under an unresolvable home are error[credentials-path] with no call and no write", withRig({}, (r) => inTempHome(async ({ stray }) => {
  const deps = { ...r.deps, env: {}, homedir: () => "" };
  for (const cmd of ["plan", "apply"]) {
    r.errors.length = 0;
    r.lines.length = 0;
    assert.equal(await main([cmd], deps), 1);
    assert.match(r.errors.join("\n"), /^error\[credentials-path\]: .*HOME/);
    assert.equal(await main([cmd, "--json"], deps), 1);
    const failure = JSON.parse(r.lines.join("\n"));
    assert.equal(failure.ok, false);
    assert.equal(failure.error, "credentials-path");
  }
  assert.equal(r.fake.calls.length, 0);
  assert.equal(existsSync(join(r.root, "hsdd/jira/tickets.json")), false);
  assert.deepEqual(stray(), []);
})));

test("any other exception is an internal error, one JSON object under --json", withRig({}, async (r) => {
  write(r.root, "hsdd/jira/tickets.json", JSON.stringify({ version: 1, phases: { "shop.api.1": null } }));
  assert.equal(await main(["plan", "--json"], r.deps), 1);
  assert.equal(r.lines.length, 1);
  const json = JSON.parse(r.lines[0]);
  assert.deepEqual([json.command, json.ok, json.error], ["plan", false, "internal"]);
  assert.match(r.errors.join("\n"), /error\[internal\]/);
}));

test("a tickets.json of an unknown version, or with a container of the wrong type, is sidecar-invalid with no network call", withRig({}, async (r) => {
  const cases = [
    [{ version: 2, epics: {}, phases: {}, links: [] }, /version 2/],
    [{ epics: {}, phases: {}, links: [] }, /no version/],
    [{ version: 1, phases: [] }, /"phases" must be an object/],
    [{ version: 1, epics: [] }, /"epics" must be an object/],
    [{ version: 1, links: {} }, /"links" must be an array/],
    [[], /a JSON object/],
  ];
  for (const [file, says] of cases) {
    write(r.root, "hsdd/jira/tickets.json", JSON.stringify(file));
    r.errors.length = 0;
    r.lines.length = 0;
    assert.equal(await main(["plan"], r.deps), 1, JSON.stringify(file));
    assert.match(r.errors.join("\n"), /^error\[sidecar-invalid\]: hsdd\/jira\/tickets\.json/m);
    assert.match(r.errors.join("\n"), says);
    assert.equal(await main(["apply", "--json"], r.deps), 1);
    assert.equal(JSON.parse(r.lines.at(-1)).error, "sidecar-invalid");
  }
  assert.equal(r.fake.calls.length, 0);
}));

test("a token from JIRA_API_TOKEN that JIRA rejects is named, and the message does not send the operator to login", withRig({}, async (r) => {
  r.fake.failNext(401);
  const env = { ...r.env, JIRA_API_TOKEN: TOKEN };
  assert.equal(await main(["plan"], { ...r.deps, env }), 1);
  const text = r.errors.join("\n");
  assert.match(text, /^error\[credentials-rejected\]: /m);
  assert.match(text, /JIRA_API_TOKEN/);
  assert.ok(!text.includes("run `login` again"), text);
}));

test("--title is trimmed, and a --title that is empty after trimming is a usage error before any call", withRig({}, async (r) => {
  for (const title of ["", "   "]) {
    assert.equal(await main(["plan", "--epic", "new", "--title", title], r.deps), 2, `"${title}"`);
    assert.match(r.errors.join("\n"), /error\[usage\]: --title/);
  }
  assert.equal(r.fake.calls.length, 0);
  assert.equal(await main(["apply", "--epic", "new", "--title", "  Order API  ", "--only", "shop.api"], r.deps), 0);
  assert.deepEqual(epicsOf(r.fake).map((e) => e.fields.summary), ["Order API"]);
}));

test("a context file that is a symbolic link is not uploaded, and plan warns context-refused", withRig({}, async (r) => {
  const outside = mkdtempSync(join(tmpdir(), "hsdd-jira-outside-"));
  try {
    writeFileSync(join(outside, "secret.md"), "outside the repository\n");
    rmSync(join(r.root, "hsdd-context/shop.web.2.md"));
    symlinkSync(join(outside, "secret.md"), join(r.root, "hsdd-context/shop.web.2.md"));
    assert.equal(await main(["plan"], r.deps), 0);
    const warned = r.errors.filter((l) => l.startsWith("warning[context-refused]: "));
    assert.equal(warned.length, 1, r.errors.join("\n"));
    for (const s of ["shop.web.2", "hsdd-context/shop.web.2.md", "symbolic link"]) assert.ok(warned[0].includes(s), s);
    assert.ok(!r.lines.join("\n").includes("shop.web.2."), "no attachment for shop.web.2");
    assert.equal(await main(["apply"], r.deps), 0);
    const web = issuesOf(r.fake).find((i) => i.fields.summary.startsWith("shop.web.2:"));
    assert.deepEqual(web.attachments, []);
    assert.ok(!JSON.stringify(r.fake.state).includes("outside the repository"));
  } finally {
    rmSync(outside, { recursive: true, force: true });
  }
}));

test("a contextDir outside the repository is config-invalid before any call", withRig({}, async (r) => {
  for (const contextDir of ["../outside", "/etc", "ctx/../../x"]) {
    write(r.root, "hsdd/jira/config.json", JSON.stringify({ baseUrl: r.fake.url, project: "ABC", contextDir }));
    r.errors.length = 0;
    assert.equal(await main(["plan"], r.deps), 1, contextDir);
    assert.match(r.errors.join("\n"), /error\[config-invalid\]: .*contextDir/);
  }
  assert.equal(r.fake.calls.length, 0);
}));

const SCRIPTS = resolve(dirname(fileURLToPath(import.meta.url)), "../skills/hsdd-jira/scripts");

test("run through a symbolic link to its directory, the script prints the usage and exits 2 for no command", () => inTempHome(async ({ home, cwd, stray }) => {
  const linked = join(mkdtempSync(join(tmpdir(), "hsdd-jira-link-")), "jira");
  try {
    symlinkSync(SCRIPTS, linked, "dir");
    const env = { PATH: process.env.PATH, HOME: home, USERPROFILE: home };
    const run = spawnSync(process.execPath, [join(linked, "jira.mjs")], { cwd, env, encoding: "utf8", timeout: 30000 });
    assert.equal(run.status, 2, `stdout: ${run.stdout}\nstderr: ${run.stderr}`);
    assert.equal(run.stdout.trim(), USAGE);
    assert.deepEqual(stray(), []);
  } finally {
    rmSync(dirname(linked), { recursive: true, force: true });
  }
}));
