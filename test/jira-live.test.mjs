// The live suite of hsdd-jira: the CLI against a real JIRA Cloud project.
//
// Run it with:   HSDD_TEST_JIRA_PROJECT=ABC node --test test/jira-live.test.mjs
// Optional: HSDD_TEST_JIRA_EPIC_TYPE, HSDD_TEST_JIRA_STORY_TYPE, HSDD_TEST_JIRA_LINK_TYPE name the issue types
// and the link type when the project does not use Epic, Story and Blocks.
// Before it runs, `login` must have stored the site and a token (or JIRA_API_TOKEN and JIRA_EMAIL are set).
// The account needs permission to create and delete issues in the project.
//
// This is the one test of the repository that reads the real home directory and the real network, and the one
// place that sends DELETE. It is safe to run on a real project: it creates one Epic and its Stories under a label
// that is unique to the run (hsdd-live{seconds}), and it deletes only issues that carry that label or that its own
// sidecar names. Without HSDD_TEST_JIRA_PROJECT the live test is skipped.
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
  SIDECAR_PATH, readConfig, readCredentials, readSidecar, resolveConnection,
} from "../skills/hsdd-jira/scripts/lib/store.mjs";
import { startFake } from "./helpers/jira-fake.mjs";
import { jiraTree, write } from "./helpers/jira-fixture.mjs";

const PROJECT = process.env.HSDD_TEST_JIRA_PROJECT;
const FAKE_TOKEN = "live-suite-fake-token-7b3d";

// ---------- the connection ----------

const authHeader = (conn) => "Basic " + Buffer.from(`${conn.email}:${conn.token}`).toString("base64");

async function jiraFetch(conn, method, path, body) {
  const res = await fetch(conn.baseUrl + path, {
    method,
    headers: {
      Authorization: authHeader(conn),
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await res.text();
  return { status: res.status, body: text === "" ? null : JSON.parse(text) };
}

const getJson = async (conn, path) => {
  const { status, body } = await jiraFetch(conn, "GET", path);
  assert.equal(status, 200, `GET ${path} answered ${status}`);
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

// ---------- cleanup ----------

// Every issue the sidecar names and every issue the label search finds, Stories before the Epic.
// The failure to delete never fails the test: the key is printed.
async function cleanUp(t, { conn, root, label, epicType }) {
  const keys = new Set();
  try {
    if (existsSync(join(root, SIDECAR_PATH))) {
      const sidecar = readSidecar(root);
      Object.keys(sidecar.epics).forEach((k) => keys.add(k));
      Object.values(sidecar.phases).forEach((p) => keys.add(p.key));
    }
  } catch (e) {
    t.diagnostic(`cleanup could not read the sidecar: ${e.message}`);
  }
  const types = new Map();
  try {
    let token;
    do {
      const { status, body } = await jiraFetch(conn, "POST", "/rest/api/3/search/jql", {
        jql: `project = "${conn.project}" AND labels = "${label}"`,
        fields: ["issuetype"],
        maxResults: 100,
        ...(token ? { nextPageToken: token } : {}),
      });
      if (status !== 200) throw new Error(`the label search answered ${status}`);
      for (const i of body.issues) {
        keys.add(i.key);
        types.set(i.key, i.fields.issuetype?.name);
      }
      token = body.nextPageToken;
    } while (token);
  } catch (e) {
    t.diagnostic(`cleanup could not search the label ${label}: ${e.message}`);
  }
  const isEpic = (k) => types.get(k) === epicType;
  const ordered = [...keys].sort((a, b) => Number(isEpic(a)) - Number(isEpic(b)));
  for (const key of ordered) {
    try {
      const { status } = await jiraFetch(conn, "DELETE", `/rest/api/3/issue/${key}`);
      if (status !== 204 && status !== 404) throw new Error(`answered ${status}`);
    } catch (e) {
      t.diagnostic(`could not delete ${key}: ${e.message}`);
    }
  }
}

// ---------- the scenario ----------

// env: where the CLI finds the credentials. site: { baseUrl, project }. names: the optional type names.
// writeCount: () => number of writes JIRA has seen, or null where no request log exists.
async function scenario(t, { env, site, names, writeCount }) {
  const rootId = "live" + Math.floor(Date.now() / 1000);
  const label = `hsdd-${rootId}`;
  const phases = [`${rootId}.api.1`, `${rootId}.api.2`, `${rootId}.web.2`];
  const [apiOne, apiTwo] = phases;
  const root = jiraTree({ rootId });
  const config = { baseUrl: site.baseUrl, project: site.project, ...names };
  write(root, "hsdd/jira/config.json", JSON.stringify(config));
  const resolved = resolveConnection({ ...readConfig(root).config }, readCredentials(env), env);
  assert.ok(resolved.conn, `the connection is not configured: missing ${resolved.missing?.join(", ")}`);
  const conn = resolved.conn;
  const linkType = names.linkType ?? "Blocks";
  const epicType = names.epicType ?? "Epic";

  const run = async (...argv) => {
    const lines = [];
    const errors = [];
    const out = { log: (s) => lines.push(String(s)), error: (s) => errors.push(String(s)) };
    const code = await main(argv, { root, env, out, sleep: async () => {}, isTTY: false });
    assert.ok(!`${lines.join("\n")}\n${errors.join("\n")}`.includes(conn.token), "the output of a command contains the token");
    return { code, lines, errors };
  };
  const json = async (...argv) => {
    const r = await run(...argv, "--json");
    assert.equal(r.lines.length, 1, "stdout is one JSON object");
    return { ...r, json: JSON.parse(r.lines[0]) };
  };
  const sidecarPath = join(root, SIDECAR_PATH);
  const tolerate = (f) => { try { return f(); } catch { return undefined; } };

  try {
    // plan exits 0 and writes nothing
    const writesBeforePlan = writeCount?.();
    const planned = await json("plan");
    assert.equal(planned.code, 0, planned.errors.join("\n"));
    assert.equal(existsSync(sidecarPath), false, "plan wrote the sidecar");
    if (writeCount) assert.equal(writeCount(), writesBeforePlan, "plan wrote to JIRA");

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

    // after deleting tickets.json, apply rebuilds it with the same keys and issues no write
    rmSync(sidecarPath);
    const writesBeforeRebuild = writeCount?.();
    const rebuilt = await json("apply");
    assert.equal(rebuilt.code, 0, rebuilt.errors.join("\n"));
    assert.deepEqual(rebuilt.json.done, [], "the rebuild did an action");
    if (writeCount) assert.equal(writeCount(), writesBeforeRebuild, "the rebuild wrote to JIRA");
    // apply --json lists only the phases it acted on, so the keys are compared in the rebuilt sidecar.
    assert.equal(readSidecar(root).currentEpic, epicKey);
    const keysOf = (s) => Object.fromEntries(phases.map((p) => [p, s.phases[p]?.key]));
    assert.deepEqual(keysOf(readSidecar(root)), applied.json.phases);
  } finally {
    await cleanUp(t, { conn, root, label, epicType });
    tolerate(() => rmSync(root, { recursive: true, force: true }));
  }
}

// ---------- the tests ----------

test("live: the scenario against the real JIRA project", {
  skip: PROJECT ? false : "set HSDD_TEST_JIRA_PROJECT to a test project key to run the suite against a real JIRA site",
}, async (t) => {
  const env = { ...process.env };
  const stored = readCredentials(env);
  assert.ok(stored?.baseUrl, "no stored credentials: run `login` first");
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
      writeCount: () => fake.calls.filter((c) => !isRead(c)).length,
    });
    assert.deepEqual(Object.keys(fake.state.issues), [], "cleanup left issues in the fake");
  } finally {
    await fake.close();
    rmSync(home, { recursive: true, force: true });
  }
});
