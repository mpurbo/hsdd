// The live suite of hsdd-jira: the CLI against a real JIRA Cloud project.
//
// Run it with:   HSDD_TEST_JIRA_PROJECT=ABC node --test test/jira-live.test.mjs
// Optional: HSDD_TEST_JIRA_EPIC_TYPE, HSDD_TEST_JIRA_STORY_TYPE, HSDD_TEST_JIRA_LINK_TYPE name the issue types
// and the link type when the project does not use Epic, Story and Blocks.
// It needs the credentials file that `login` stored in your home directory (the site, the email and a token for
// that site). JIRA_API_TOKEN may replace the stored token. Without stored credentials the live test fails.
// The account needs permission to create and delete issues in the project.
//
// This is the one test of the repository that reads the real home directory and the real network, and the one
// place that sends DELETE. It is safe to run on a real project: it creates one Epic and its Stories under a label
// that is unique to the run (hsdd-live{seconds}{four hex characters}), and it deletes only issues that carry that label or that its own
// run created (the keys it saw in its own output and sidecars). Without HSDD_TEST_JIRA_PROJECT the live test is skipped.
//
// The same scenario also runs on every test run against the in-process fake, so the code of this suite is exercised
// without a site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { main } from "../skills/hsdd-jira/scripts/jira.mjs";
import {
  SIDECAR_PATH, normalizeBaseUrl, readConfig, readCredentials, readSidecar, resolveConnection,
} from "../skills/hsdd-jira/scripts/lib/store.mjs";
import { startFake } from "./helpers/jira-fake.mjs";
import { jiraTree, write } from "./helpers/jira-fixture.mjs";

const PROJECT = process.env.HSDD_TEST_JIRA_PROJECT;
const FAKE_TOKEN = "live-suite-fake-token-7b3d";

// ---------- the environment ----------

// The variables the live test passes to the CLI: where the credentials file is, a token that replaces the stored
// one, and what a proxy needs. JIRA_BASE_URL and JIRA_EMAIL are not passed: the site and the account are the stored ones.
const LIVE_ENV = [
  "HOME", "USERPROFILE", "XDG_CONFIG_HOME", "JIRA_API_TOKEN",
  "HTTPS_PROXY", "HTTP_PROXY", "NO_PROXY", "NODE_USE_ENV_PROXY", "NODE_EXTRA_CA_CERTS",
];
const liveEnv = (from) => Object.fromEntries(LIVE_ENV.filter((k) => from[k] !== undefined).map((k) => [k, from[k]]));

// The message when JIRA_BASE_URL is set and names another site than the stored one, else null.
function siteConflict(from, stored) {
  const asked = from.JIRA_BASE_URL;
  if (asked === undefined || asked.trim() === "") return null;
  if (normalizeBaseUrl(asked) !== null && normalizeBaseUrl(asked) === normalizeBaseUrl(stored.baseUrl)) return null;
  return `JIRA_BASE_URL is set to ${asked}, which is not the stored site ${stored.baseUrl}. The live test publishes only to the stored site: unset JIRA_BASE_URL, or run login for the site you want. Nothing was written.`;
}

// ---------- the connection ----------

const authHeader = (conn) => "Basic " + Buffer.from(`${conn.email}:${conn.token}`).toString("base64");
const sleepReal = (ms) => new Promise((r) => setTimeout(r, ms));

// Only the status is reported on a failure: never a snippet of a body.
async function jiraFetch(conn, method, path, body) {
  const res = await fetch(conn.baseUrl + path, {
    method,
    headers: {
      Authorization: authHeader(conn),
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(30000),
  });
  const text = await res.text();
  let parsed = null;
  try { parsed = text === "" ? null : JSON.parse(text); } catch { /* the status alone is reported */ }
  return { status: res.status, body: parsed };
}

const getJson = async (conn, path) => {
  const { status, body } = await jiraFetch(conn, "GET", path);
  assert.equal(status, 200, `GET ${path.split("?")[0]} answered ${status}`);
  assert.ok(body !== null, `GET ${path.split("?")[0]} answered a body that is not JSON`);
  return body;
};

// The direction of a link as a read shows it.
// UNCONFIRMED against a live site: the fake assumes that the page of the blocker holds an entry of the link type
// whose outwardIssue is the blocked issue. If the first live run shows the opposite, correct it here and only here.
async function blockedKeysOf(conn, linkType, blockerKey) {
  const issue = await getJson(conn, `/rest/api/3/issue/${blockerKey}?fields=issuelinks`);
  return (issue.fields.issuelinks ?? [])
    .filter((l) => l.type?.name === linkType && l.outwardIssue)
    .map((l) => l.outwardIssue.key);
}

// Every issue the label search returns, as { key, type }. Throws when the search fails.
async function searchLabel(conn, label) {
  const found = [];
  let token;
  do {
    const { status, body } = await jiraFetch(conn, "POST", "/rest/api/3/search/jql", {
      jql: `project = "${conn.project}" AND labels = "${label}"`,
      fields: ["issuetype"],
      maxResults: 100,
      ...(token ? { nextPageToken: token } : {}),
    });
    if (status !== 200 || body === null) throw new Error(`the label search answered ${status}`);
    for (const i of body.issues) found.push({ key: i.key, type: i.fields.issuetype?.name });
    token = body.nextPageToken;
  } while (token);
  return found;
}

// ---------- cleanup ----------

// Every issue the run created (its own set of keys) and every issue the label search finds, Stories before Epics.
// The failure to delete never fails the test: the key is printed. A last search names what is still there.
async function cleanUp(t, { conn, label, epicType, created, epicKeys }) {
  const types = new Map();
  try {
    for (const { key, type } of await searchLabel(conn, label)) {
      created.add(key);
      types.set(key, type);
    }
  } catch (e) {
    t.diagnostic(`cleanup could not search the label ${label}: ${e.message}`);
  }
  const isEpic = (k) => epicKeys.has(k) || types.get(k) === epicType;
  const ordered = [...created].sort((a, b) => Number(isEpic(a)) - Number(isEpic(b)));
  for (const key of ordered) {
    try {
      const { status } = await jiraFetch(conn, "DELETE", `/rest/api/3/issue/${key}`);
      if (status !== 204 && status !== 404) throw new Error(`answered ${status}`);
    } catch (e) {
      t.diagnostic(`could not delete ${key}: ${e.message}`);
    }
  }
  try {
    for (const { key } of await searchLabel(conn, label)) t.diagnostic(`still carries the label ${label}: ${key}`);
  } catch (e) {
    t.diagnostic(`cleanup could not search the label ${label} after deleting: ${e.message}`);
  }
}

// ---------- the scenario ----------

// env: where the CLI finds the credentials. site: { baseUrl, project }. names: the optional type names.
// sleep: the wait the CLI uses between retries; undefined means the CLI's own.
// writeCount: () => number of writes JIRA has seen, or null where no request log exists.
async function scenario(t, { env, site, names, sleep, writeCount }) {
  const rootId = "live" + Math.floor(Date.now() / 1000) + Math.floor(Math.random() * 0x10000).toString(16).padStart(4, "0");
  const label = `hsdd-${rootId}`;
  const phases = [`${rootId}.api.1`, `${rootId}.api.2`, `${rootId}.web.2`];
  const [apiOne, apiTwo] = phases;
  const linkType = names.linkType ?? "Blocks";
  const epicType = names.epicType ?? "Epic";
  const created = new Set();
  const epicKeys = new Set();
  let conn;
  const root = jiraTree({ rootId });
  const sidecarPath = join(root, SIDECAR_PATH);
  const recordSidecar = () => {
    if (!existsSync(sidecarPath)) return;
    const sidecar = readSidecar(root);
    for (const k of Object.keys(sidecar.epics)) { created.add(k); epicKeys.add(k); }
    for (const p of Object.values(sidecar.phases)) created.add(p.key);
  };
  const recordJson = (json) => {
    if (json.command !== "apply") return; // the plan object describes intended work, not keys
    if (json.epic) { created.add(json.epic); epicKeys.add(json.epic); }
    for (const k of Object.values(json.phases ?? {})) created.add(k);
  };

  try {
    write(root, "hsdd/jira/config.json", JSON.stringify({ baseUrl: site.baseUrl, project: site.project, ...names }));
    const resolved = resolveConnection(readConfig(root).config, readCredentials(env), env);
    if (!resolved.conn) {
      assert.fail(resolved.error ? resolved.error.message : `the connection is not configured: missing ${resolved.missing.join(", ")}`);
    }
    conn = resolved.conn;

    const run = async (...argv) => {
      const lines = [];
      const errors = [];
      const out = { log: (s) => lines.push(String(s)), error: (s) => errors.push(String(s)) };
      const code = await main(argv, { root, env, out, isTTY: false, ...(sleep ? { sleep } : {}) });
      assert.ok(!`${lines.join("\n")}\n${errors.join("\n")}`.includes(conn.token), "the output of a command contains the token");
      return { code, lines, errors };
    };
    const json = async (...argv) => {
      const r = await run(...argv, "--json");
      assert.equal(r.lines.length, 1, "stdout is one JSON object");
      const parsed = JSON.parse(r.lines[0]);
      recordJson(parsed);
      recordSidecar();
      return { ...r, json: parsed };
    };

    // plan exits 0 and writes nothing
    const writesBeforePlan = writeCount?.();
    const planned = await json("plan");
    assert.equal(planned.code, 0, planned.errors.join("\n"));
    assert.equal(existsSync(sidecarPath), false, "plan wrote the sidecar");
    if (writeCount) assert.equal(writeCount(), writesBeforePlan, "plan wrote to JIRA");
    assert.deepEqual(await searchLabel(conn, label), [], "the label search found issues after plan");

    // apply exits 0
    const applied = await json("apply");
    assert.equal(applied.code, 0, applied.errors.join("\n"));
    assert.equal(applied.json.ok, true);
    assert.deepEqual(Object.keys(applied.json.phases).sort(), phases);
    const epicKey = applied.json.epic;
    assert.ok(epicKey, "apply names an Epic");

    // each Story's parent is the Epic
    for (const phase of phases) {
      const issue = await getJson(conn, `/rest/api/3/issue/${applied.json.phases[phase]}?fields=parent`);
      assert.equal(issue.fields.parent?.key, epicKey, `the parent of ${phase}`);
    }

    // the blocker's page lists the blocked issue: api.1 blocks api.2
    const blocked = await blockedKeysOf(conn, linkType, applied.json.phases[apiOne]);
    assert.ok(blocked.includes(applied.json.phases[apiTwo]), `the page of the blocker lists ${applied.json.phases[apiTwo]}`);

    // the Story of api.2 has one attachment
    const attached = await getJson(conn, `/rest/api/3/issue/${applied.json.phases[apiTwo]}?fields=attachment`);
    assert.equal(attached.fields.attachment.length, 1);

    // a second apply issues no write
    const sidecarBytes = readFileSync(sidecarPath);
    const writesBeforeSecond = writeCount?.();
    const second = await json("apply");
    assert.equal(second.code, 0, second.errors.join("\n"));
    assert.deepEqual(second.json.done, [], "the second apply did an action");
    if (writeCount) assert.equal(writeCount(), writesBeforeSecond, "the second apply wrote to JIRA");
    assert.ok(readFileSync(sidecarPath).equals(sidecarBytes), "the second apply changed the sidecar");

    // The label search can lag on a real site. Wait until it returns every created key, or the rebuild would duplicate.
    let indexed = false;
    for (let waited = 0; ; waited += 2000) {
      const keys = new Set((await searchLabel(conn, label)).map((i) => i.key));
      indexed = [...created].every((k) => keys.has(k));
      if (indexed || waited >= 60000) break;
      await sleepReal(2000);
    }
    assert.ok(indexed, `the label search did not return every created key within 60 seconds (${[...created].join(", ")})`);

    // after deleting tickets.json, apply rebuilds it with the same keys and issues no write
    rmSync(sidecarPath);
    const writesBeforeRebuild = writeCount?.();
    const rebuilt = await json("apply");
    assert.equal(rebuilt.code, 0, rebuilt.errors.join("\n"));
    assert.deepEqual(rebuilt.json.done, [], "the rebuild did an action");
    if (writeCount) assert.equal(writeCount(), writesBeforeRebuild, "the rebuild wrote to JIRA");
    // apply --json lists only the phases it acted on, so the keys are compared in the rebuilt sidecar.
    assert.equal(readSidecar(root).currentEpic, epicKey);
    const keysOf = (sc) => Object.fromEntries(phases.map((p) => [p, sc.phases[p]?.key]));
    assert.deepEqual(keysOf(readSidecar(root)), applied.json.phases);
  } finally {
    try {
      recordSidecar();
    } catch (e) {
      t.diagnostic(`cleanup could not read the sidecar: ${e.message}`);
    }
    try {
      if (conn) await cleanUp(t, { conn, label, epicType, created, epicKeys });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
}

// ---------- the tests ----------

test("live: the scenario against the real JIRA project", {
  skip: PROJECT ? false : "set HSDD_TEST_JIRA_PROJECT to a test project key to run the suite against a real JIRA site",
}, async (t) => {
  const env = liveEnv(process.env);
  const stored = readCredentials(env);
  assert.ok(stored?.baseUrl, "no stored credentials: run `login` first");
  const conflict = siteConflict(process.env, stored);
  if (conflict !== null) assert.fail(conflict);
  const names = Object.fromEntries([
    ["epicType", process.env.HSDD_TEST_JIRA_EPIC_TYPE],
    ["storyType", process.env.HSDD_TEST_JIRA_STORY_TYPE],
    ["linkType", process.env.HSDD_TEST_JIRA_LINK_TYPE],
  ].filter(([, v]) => v));
  await scenario(t, { env, site: { baseUrl: stored.baseUrl, project: PROJECT }, names });
});

test("the scenario of the live suite against the fake", async (t) => {
  const fake = await startFake();
  const home = mkdtempSync(join(tmpdir(), "hsdd-jira-live-home-"));
  const env = { HOME: home, JIRA_API_TOKEN: FAKE_TOKEN, JIRA_EMAIL: "dev@example.com" };
  const isRead = (c) => c.method === "GET" || c.path.includes("/search");
  try {
    await scenario(t, {
      env,
      site: { baseUrl: fake.url, project: "ABC" },
      names: {},
      sleep: async () => {},
      writeCount: () => fake.calls.filter((c) => !isRead(c)).length,
    });
    assert.deepEqual(Object.keys(fake.state.issues), [], "cleanup left issues in the fake");
  } finally {
    await fake.close();
    rmSync(home, { recursive: true, force: true });
  }
});

test("the live test passes only the variables it lists to the CLI, never JIRA_BASE_URL or JIRA_EMAIL", () => {
  const from = {
    HOME: "/h", PATH: "/bin", JIRA_BASE_URL: "https://x.atlassian.net", JIRA_EMAIL: "e@x.com", JIRA_API_TOKEN: "t",
    HTTPS_PROXY: "http://proxy:8080", NODE_USE_ENV_PROXY: "1", HSDD_TEST_JIRA_PROJECT: "ABC", OTHER_SECRET: "s",
  };
  assert.deepEqual(liveEnv(from), { HOME: "/h", JIRA_API_TOKEN: "t", HTTPS_PROXY: "http://proxy:8080", NODE_USE_ENV_PROXY: "1" });
});

test("a JIRA_BASE_URL that names another site than the stored one stops the live test before it writes anything", () => {
  const stored = { baseUrl: "https://shop.atlassian.net" };
  assert.equal(siteConflict({}, stored), null);
  assert.equal(siteConflict({ JIRA_BASE_URL: "" }, stored), null);
  assert.equal(siteConflict({ JIRA_BASE_URL: "https://SHOP.atlassian.net/" }, stored), null);
  for (const other of ["https://other.atlassian.net", "not a url"]) {
    const message = siteConflict({ JIRA_BASE_URL: other }, stored);
    assert.match(message, /JIRA_BASE_URL/);
    assert.match(message, /shop\.atlassian\.net/);
  }
});
