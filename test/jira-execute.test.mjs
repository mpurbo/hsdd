import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { createClient, JiraError } from "../skills/hsdd-jira/scripts/lib/client.mjs";
import { createApi } from "../skills/hsdd-jira/scripts/lib/api.mjs";
import { readTree } from "../skills/hsdd-jira/scripts/lib/tree.mjs";
import { DEFAULTS, emptySidecar, readSidecar, writeSidecar } from "../skills/hsdd-jira/scripts/lib/store.mjs";
import { digest, doc } from "../skills/hsdd-jira/scripts/lib/adf.mjs";
import { reconcile } from "../skills/hsdd-jira/scripts/lib/reconcile.mjs";
import {
  missingFields, preflight, preflightFields, readRemote, execute,
} from "../skills/hsdd-jira/scripts/lib/execute.mjs";
import { startFake } from "./helpers/jira-fake.mjs";
import { jiraTree, write } from "./helpers/jira-fixture.mjs";

const TOKEN = "sekrit-token-4c1e9a";
const LABELS = ["hsdd", "hsdd-shop"];
const CREATE = "/rest/api/3/issue";

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const codes = (list) => list.map((w) => w.code);
const names = (message, ...words) => words.forEach((w) => assert.ok(message.includes(w), `"${message}" should name ${w}`));

function deepFreeze(value) {
  if (value && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

// Every object and array inside a value, the value itself included.
function objectsIn(value, found = new Set()) {
  if (value && typeof value === "object" && !found.has(value)) {
    found.add(value);
    Object.values(value).forEach((v) => objectsIn(v, found));
  }
  return found;
}
// The objects and arrays of `output` that are also objects or arrays of `input`.
const shared = (output, input) => {
  const inside = objectsIn(input);
  return [...objectsIn(output)].filter((o) => inside.has(o));
};

// A fake JIRA, the API over it, the fixture tree in a temp directory, and a save that
// records every sidecar it writes and how many requests the fake had seen at that moment.
async function rig({ fake: fakeOptions = {}, config: patch = {} } = {}) {
  const fake = await startFake(fakeOptions);
  const root = jiraTree();
  const config = { ...DEFAULTS, labels: [], extraFields: { epic: {}, story: {} }, project: "ABC", ...patch };
  const conn = { baseUrl: fake.url, project: "ABC", email: "dev@example.com", token: TOKEN, tokenFrom: "env" };
  const api = createApi(createClient(conn, { sleep: async () => {} }), config);
  const saved = [];
  const savedAt = [];
  const save = (s) => {
    saved.push(structuredClone(s));
    savedAt.push(fake.calls.length);
    writeSidecar(root, s);
  };
  return { fake, root, config, conn, api, saved, savedAt, save, tree: readTree(root) };
}

const withRig = (options, body) => async () => {
  const r = await rig(options);
  try { await body(r); } finally {
    await r.fake.close();
    rmSync(r.root, { recursive: true, force: true });
  }
};

// readRemote and reconcile, as plan and apply run them.
async function planOf(r, { sidecar = emptySidecar(), tree = r.tree, flags = {} } = {}) {
  const epicKey = flags.epic && flags.epic !== "new" ? flags.epic : undefined;
  const remote = await readRemote(r.api, sidecar, { epicKey, label: `hsdd-${tree.root.id}` });
  return reconcile({ tree, config: r.config, sidecar, remote, flags, conn: r.conn });
}

// A whole apply. `before` runs just ahead of execute, after every read.
async function apply(r, { sidecar, tree, flags, before = () => {} } = {}) {
  const result = await planOf(r, { sidecar, tree, flags });
  const { types } = await preflight(r.api, r.config);
  before();
  const executed = await execute({
    actions: result.actions, sidecar: deepFreeze(result.sidecar), epic: result.epic, api: r.api, types,
    config: r.config, root: r.root, save: r.save, readFile: readFileSync,
  });
  assert.deepEqual(shared(executed.sidecar, result.sidecar), [], "the returned sidecar shares nothing with the input");
  return { result, executed };
}

// execute over a stub API, with a save that throws on the given calls (counted from 1).
async function stubbed({ actions, sidecar = emptySidecar(), api, failSaves = [], readFile = readFileSync }) {
  const saved = [];
  let n = 0;
  const save = (s) => {
    n += 1;
    if (failSaves.includes(n)) throw new Error("ENOSPC: no space left on device");
    saved.push(structuredClone(s));
  };
  const executed = await execute({
    actions, sidecar: deepFreeze(sidecar), epic: null, api, types: { epic: "1", story: "2" },
    config: { ...DEFAULTS }, root: "/nowhere", save, readFile,
  });
  return { executed, saved };
}

const epicAction = { kind: "create-epic", summary: "Shop", description: doc([]), labels: LABELS };
const storyRecord = (key) => ({ key, id: `1000${key.split("-")[1]}`, epic: "ABC-1", descriptionDigest: "old", attachments: [] });

const createsBy = (r, n) => r.fake.calls.slice(0, n).filter((c) => c.method === "POST" && c.path === CREATE).length;

// ---------- execute ----------

test("a first run creates the Epic, three Stories under it, two links and one attachment per context file", withRig({}, async (r) => {
  const { result, executed } = await apply(r);
  assert.equal(executed.error, null);
  assert.deepEqual(executed.done, result.actions);

  const issues = Object.values(r.fake.state.issues);
  assert.deepEqual(issues.map((i) => [i.key, i.fields.issuetype.name, i.fields.parent?.key ?? null]), [
    ["ABC-1", "Epic", null], ["ABC-2", "Story", "ABC-1"], ["ABC-3", "Story", "ABC-1"], ["ABC-4", "Story", "ABC-1"],
  ]);
  for (const i of issues) assert.deepEqual(i.fields.labels, LABELS);
  assert.deepEqual((await r.api.issue("ABC-2")).blocks, ["ABC-3"]);
  assert.deepEqual((await r.api.issue("ABC-3")).blocks, ["ABC-4"]);

  const ctx = r.tree.phases.find((p) => p.id === "shop.api.2").context;
  const onApi2 = r.fake.state.issues["ABC-3"].attachments;
  assert.equal(onApi2.length, 1);
  assert.equal(onApi2[0].filename, `shop.api.2.${ctx.digest.slice(0, 8)}.md`);
  assert.ok(Buffer.from(onApi2[0].bytes).equals(readFileSync(join(r.root, ctx.path))));

  const s = executed.sidecar;
  const [createEpic, ...rest] = result.actions;
  assert.equal(s.currentEpic, "ABC-1");
  assert.deepEqual(s.epics, { "ABC-1": { id: "10001", summary: "Shop", created: true, descriptionDigest: digest(createEpic.description) } });
  const stories = rest.filter((a) => a.kind === "create-story");
  assert.deepEqual(
    Object.fromEntries(Object.entries(s.phases).map(([id, p]) => [id, [p.key, p.epic, p.descriptionDigest]])),
    Object.fromEntries(stories.map((a, n) => [a.phase, [`ABC-${n + 2}`, "ABC-1", digest(a.description)]])),
  );
  assert.deepEqual(s.links, [{ from: "shop.api.1", to: "shop.api.2" }, { from: "shop.api.2", to: "shop.web.2" }]);
  assert.deepEqual(s.phases["shop.api.2"].attachments, [{ filename: onApi2[0].filename, id: onApi2[0].id, digest: ctx.digest, current: true }]);
  assert.equal(s.pending, null);
  assert.deepEqual(readSidecar(r.root), s);

  // A second run finds nothing to do.
  assert.deepEqual((await planOf(r, { sidecar: readSidecar(r.root) })).actions, []);
}));

test("save writes a pending entry before each create and the key after it, and saves after every other write", withRig({}, async (r) => {
  const { executed } = await apply(r);
  // Four creates (two saves each), two links and two uploads.
  assert.equal(r.saved.length, 4 * 2 + 4);
  assert.deepEqual(r.saved.map((s) => s.pending && [s.pending.kind, s.pending.phase]), [
    ["epic", null], null, ["story", "shop.api.1"], null, ["story", "shop.api.2"], null, ["story", "shop.web.2"], null,
    null, null, null, null,
  ]);
  assert.deepEqual(r.saved[0].pending, { kind: "epic", summary: "Shop", phase: null });
  assert.deepEqual(r.saved[2].pending, { kind: "story", summary: "shop.api.1: Order types and store", phase: "shop.api.1" });
  const pendingAt = r.saved.flatMap((s, i) => (s.pending ? [i] : []));
  pendingAt.forEach((i, n) => {
    assert.equal(createsBy(r, r.savedAt[i]), n, "the pending entry is saved before the create call");
    assert.equal(createsBy(r, r.savedAt[i + 1]), n + 1, "the key is saved after it");
  });
  assert.deepEqual(r.saved.at(-1), executed.sidecar);
}));

test("a create whose answer is lost keeps its pending entry, and the rerun binds the issue: exactly four issues", withRig({}, async (r) => {
  r.fake.dropAfter(2);
  const first = await apply(r);
  const { error } = first.executed;
  assert.equal(error.action.kind, "create-story");
  assert.equal(error.action.phase, "shop.api.2");
  names(error.message, "shop.api.2", "could not reach JIRA", "pending");
  assert.ok(!error.message.includes(TOKEN));
  assert.deepEqual(first.executed.done.map((a) => a.kind), ["create-epic", "create-story"]);
  assert.equal(Object.keys(r.fake.state.issues).length, 3, "JIRA applied the third create");

  const saved = readSidecar(r.root);
  assert.deepEqual(saved, first.executed.sidecar);
  assert.equal(saved.currentEpic, "ABC-1");
  assert.equal(saved.epics["ABC-1"].created, true);
  assert.equal(saved.phases["shop.api.1"].key, "ABC-2");
  assert.equal(saved.phases["shop.api.2"], undefined);
  assert.deepEqual(saved.pending, { kind: "story", summary: "shop.api.2: Order endpoints", phase: "shop.api.2" });

  r.fake.dropAfter(Infinity);
  const second = await apply(r, { sidecar: saved });
  assert.deepEqual(second.result.stops, []);
  assert.ok(codes(second.result.warnings).includes("adopted"));
  assert.equal(second.executed.error, null);
  assert.deepEqual(Object.keys(r.fake.state.issues), ["ABC-1", "ABC-2", "ABC-3", "ABC-4"]);
  assert.equal(second.executed.sidecar.phases["shop.api.2"].key, "ABC-3");
  assert.equal(second.executed.sidecar.phases["shop.web.2"].key, "ABC-4");
  assert.equal(second.executed.sidecar.pending, null);
  assert.deepEqual((await planOf(r, { sidecar: readSidecar(r.root) })).actions, []);
}));

test("a create that JIRA refuses clears the pending entry, and the error names the phase and the call", withRig(
  { fake: { required: { Story: [{ id: "customfield_10010", name: "Team" }] } } },
  async (r) => {
    const { executed } = await apply(r);
    assert.equal(executed.error.action.phase, "shop.api.1");
    names(executed.error.message, "shop.api.1", "create", "400", "Team");
    assert.ok(!executed.error.message.includes(TOKEN));
    assert.deepEqual(executed.done.map((a) => a.kind), ["create-epic"]);
    assert.equal(executed.sidecar.pending, null);
    assert.deepEqual(readSidecar(r.root), executed.sidecar);
    assert.equal(executed.sidecar.currentEpic, "ABC-1");
    assert.deepEqual(r.saved.map((s) => s.pending?.kind ?? null), ["epic", null, "story", null]);
    assert.deepEqual(Object.keys(r.fake.state.issues), ["ABC-1"]);
  },
));

test("a create that fails with a 5xx keeps the pending entry, so the rerun stops create-unconfirmed and creates nothing", withRig({}, async (r) => {
  const { executed } = await apply(r, { before: () => r.fake.failNext(503) });
  assert.equal(executed.error.action.kind, "create-epic");
  names(executed.error.message, "the Epic", "503", "pending");
  assert.deepEqual(executed.done, []);
  assert.deepEqual(readSidecar(r.root).pending, { kind: "epic", summary: "Shop", phase: null });

  const rerun = await planOf(r, { sidecar: readSidecar(r.root) });
  assert.deepEqual(codes(rerun.stops), ["create-unconfirmed"]);
  assert.deepEqual(rerun.actions, []);
  assert.deepEqual(Object.keys(r.fake.state.issues), []);
}));

test("a create that throws without an answer from JIRA, or answers without a key, keeps the pending entry", async () => {
  for (const createIssue of [async () => { throw new TypeError("socket hang up"); }, async () => ({ key: undefined, id: undefined })]) {
    const { executed, saved } = await stubbed({ actions: [epicAction], api: { createIssue } });
    assert.equal(executed.error.action, epicAction);
    names(executed.error.message, "the Epic", "pending");
    assert.deepEqual(executed.sidecar.pending, { kind: "epic", summary: "Shop", phase: null });
    assert.deepEqual(saved.map((s) => s.pending?.kind ?? null), ["epic"]);
    assert.deepEqual(executed.sidecar.epics, {});
  }
});

test("a dropped create, then a rerun while the search lags, stops create-unconfirmed; once the lag clears, the rerun binds the issue", withRig(
  { fake: { searchLag: 20 } },
  async (r) => {
    r.fake.dropAfter(2);
    const first = await apply(r);
    assert.equal(first.executed.error.action.phase, "shop.api.2");
    assert.equal(Object.keys(r.fake.state.issues).length, 3, "JIRA applied the create whose answer was lost");
    r.fake.dropAfter(Infinity);

    const lagging = await planOf(r, { sidecar: readSidecar(r.root) });
    assert.deepEqual(codes(lagging.stops), ["create-unconfirmed"]);
    names(lagging.stops[0].message, "shop.api.2: Order endpoints");
    assert.deepEqual(lagging.actions, []);
    assert.equal(Object.keys(r.fake.state.issues).length, 3);

    for (let i = 0; i < 20; i++) await r.api.myself(); // requests that let the search catch up
    const second = await apply(r, { sidecar: readSidecar(r.root) });
    assert.deepEqual(second.result.stops, []);
    assert.equal(second.executed.error, null);
    assert.equal(second.executed.sidecar.phases["shop.api.2"].key, "ABC-3");
    assert.deepEqual(Object.keys(r.fake.state.issues), ["ABC-1", "ABC-2", "ABC-3", "ABC-4"]);
  },
));

test("a save that fails before a create sends nothing to JIRA, and says so", async () => {
  let creates = 0;
  const createIssue = async () => { creates += 1; return { key: "ABC-1", id: "10001" }; };
  const { executed, saved } = await stubbed({ actions: [epicAction], api: { createIssue }, failSaves: [1] });
  assert.equal(creates, 0);
  names(executed.error.message, "the Epic", "could not be saved", "nothing was sent to JIRA", "ENOSPC");
  assert.ok(!executed.error.message.includes("call failed"), executed.error.message);
  assert.deepEqual(executed.done, []);
  assert.equal(executed.sidecar.pending, null);
  assert.deepEqual(saved, []);
});

test("a save that fails after a JIRA write is told apart from a failed call, and after a create it names the issue", async () => {
  const created = await stubbed({ actions: [epicAction], api: { createIssue: async () => ({ key: "ABC-7", id: "10007" }) }, failSaves: [2] });
  const { message } = created.executed.error;
  names(message, "the Epic", "JIRA created ABC-7", "could not be saved", "ENOSPC", "does not hold ABC-7", "pending entry");
  assert.ok(!message.includes("call failed"), message);
  assert.deepEqual(created.executed.done, []);
  // The returned sidecar is the one in the file: the pending entry, and no Epic.
  assert.deepEqual(created.executed.sidecar, created.saved.at(-1));
  assert.deepEqual(created.executed.sidecar.pending, { kind: "epic", summary: "Shop", phase: null });
  assert.deepEqual(created.executed.sidecar.epics, {});

  const sidecar = { ...emptySidecar(), phases: { "shop.api.1": storyRecord("ABC-2") } };
  const edit = { kind: "edit-story", phase: "shop.api.1", key: "ABC-2", summary: "shop.api.1: Order types", description: doc([]) };
  const edited = await stubbed({ actions: [edit], sidecar, api: { editIssue: async () => {} }, failSaves: [1] });
  names(edited.executed.error.message, "shop.api.1", "the edit call on ABC-2", "could not be saved");
  assert.ok(!edited.executed.error.message.includes("call failed"), edited.executed.error.message);
  assert.equal(edited.executed.sidecar.phases["shop.api.1"].descriptionDigest, "old");
});

test("a refused create whose clearing save fails still returns JIRA's error, and says the pending entry is still in the file", async () => {
  const createIssue = async () => { throw new JiraError("http", "JIRA answered 400: summary: You must specify a summary of the issue.", { status: 400 }); };
  const { executed, saved } = await stubbed({ actions: [epicAction], api: { createIssue }, failSaves: [2] });
  names(executed.error.message, "the Epic", "the create call failed", "JIRA answered 400", "could not be saved", "pending entry is still in hsdd/jira/tickets.json");
  assert.deepEqual(executed.sidecar.pending, { kind: "epic", summary: "Shop", phase: null });
  assert.deepEqual(executed.sidecar, saved.at(-1));
});

test("a link already in links keeps one entry", async () => {
  const sidecar = {
    ...emptySidecar(),
    phases: { "shop.api.1": storyRecord("ABC-2"), "shop.api.2": storyRecord("ABC-3") },
    links: [{ from: "shop.api.1", to: "shop.api.2" }],
  };
  const linked = [];
  const { executed } = await stubbed({
    actions: [{ kind: "link", from: "shop.api.1", to: "shop.api.2" }], sidecar, api: { link: async (a, b) => { linked.push([a, b]); } },
  });
  assert.equal(executed.error, null);
  assert.deepEqual(linked, [["ABC-2", "ABC-3"]]);
  assert.deepEqual(executed.sidecar.links, [{ from: "shop.api.1", to: "shop.api.2" }]);
});

test("the sidecar execute returns shares no object or array with its input, with actions and without", withRig({}, async (r) => {
  await apply(r);
  const tree = { ...r.tree, phases: r.tree.phases.map((p) => (p.id === "shop.api.1" ? { ...p, scope: "order types, a store and a seed" } : p)) };
  const result = await planOf(r, { sidecar: readSidecar(r.root), tree });
  assert.deepEqual(result.actions.map((a) => a.kind), ["edit-story"]);
  const { types } = await preflight(r.api, r.config);
  const run = (actions) => execute({
    actions, sidecar: result.sidecar, epic: result.epic, api: r.api, types, config: r.config, root: r.root, save: r.save, readFile: readFileSync,
  });
  const edited = await run(result.actions);
  assert.equal(edited.error, null);
  assert.deepEqual(shared(edited.sidecar, result.sidecar), []);
  const idle = await run([]);
  assert.deepEqual(idle.sidecar, result.sidecar);
  assert.deepEqual(shared(idle.sidecar, result.sidecar), []);
}));

test("edits rewrite the summary and description and record the new digests", withRig({}, async (r) => {
  await apply(r);
  const tree = { ...r.tree, phases: r.tree.phases.map((p) => (p.id === "shop.api.1" ? { ...p, name: "Order types" } : p)) };
  r.saved.length = 0;
  const { result, executed } = await apply(r, { sidecar: readSidecar(r.root), tree });
  assert.deepEqual(result.actions.map((a) => a.kind), ["edit-story", "edit-story", "edit-epic"]);
  assert.equal(executed.error, null);
  assert.equal(r.saved.length, 3);
  const [api1, api2, epic] = result.actions;
  assert.equal(r.fake.state.issues["ABC-2"].fields.summary, "shop.api.1: Order types");
  assert.deepEqual(r.fake.state.issues["ABC-1"].fields.description, epic.description);
  assert.equal(executed.sidecar.phases["shop.api.1"].descriptionDigest, digest(api1.description));
  assert.equal(executed.sidecar.phases["shop.api.2"].descriptionDigest, digest(api2.description));
  assert.deepEqual(executed.sidecar.epics["ABC-1"], { id: "10001", summary: "Shop", created: true, descriptionDigest: digest(epic.description) });
  assert.deepEqual((await planOf(r, { sidecar: readSidecar(r.root), tree })).actions, []);
}));

test("an upload of a changed context file marks the phase's earlier attachment not current", withRig({}, async (r) => {
  await apply(r);
  const ctx = r.tree.phases.find((p) => p.id === "shop.api.2").context;
  const before = readSidecar(r.root).phases["shop.api.2"].attachments[0];
  write(r.root, ctx.path, "# Current Phase: shop.api.2, second version\n");
  const tree = readTree(r.root);
  const fresh = tree.phases.find((p) => p.id === "shop.api.2").context;
  const { result, executed } = await apply(r, { sidecar: readSidecar(r.root), tree });
  assert.deepEqual(result.actions.map((a) => a.kind), ["attach", "edit-story"]);
  assert.equal(executed.error, null);
  const onIssue = r.fake.state.issues["ABC-3"].attachments;
  assert.equal(onIssue.length, 2);
  assert.deepEqual(executed.sidecar.phases["shop.api.2"].attachments, [
    { ...before, current: false },
    { filename: `shop.api.2.${fresh.digest.slice(0, 8)}.md`, id: onIssue[1].id, digest: fresh.digest, current: true },
  ]);
}));

test("a context file replaced between the plan and the upload is not uploaded, and the run stops at that step", withRig({}, async (r) => {
  const ctx = r.tree.phases.find((p) => p.id === "shop.api.2").context;
  const { result, executed } = await apply(r, { before: () => write(r.root, ctx.path, "# Current Phase: shop.api.2, edited during apply\n") });
  const attaches = result.actions.filter((a) => a.kind === "attach");
  assert.deepEqual(attaches.map((a) => [a.phase, a.digest]), [["shop.api.2", ctx.digest], ["shop.web.2", attaches[1].digest]]);
  assert.equal(executed.error.action, attaches[0]);
  names(executed.error.message, "shop.api.2", `the upload of ${attaches[0].filename} failed`, ctx.path, "changed while apply ran", "run plan again");
  assert.deepEqual(r.fake.calls.filter((c) => c.path.endsWith("/attachments")), [], "nothing is uploaded");
  assert.deepEqual(Object.values(r.fake.state.issues).flatMap((i) => i.attachments), []);
  assert.deepEqual(executed.sidecar.phases["shop.api.2"].attachments, []);
  assert.deepEqual(executed.done.map((a) => a.kind), result.actions.slice(0, result.actions.indexOf(attaches[0])).map((a) => a.kind));
  assert.deepEqual(readSidecar(r.root), executed.sidecar);
}));

test("the upload sends the bytes it read, after checking them against the planned digest", async () => {
  const sidecar = { ...emptySidecar(), phases: { "shop.api.2": storyRecord("ABC-3") } };
  const bytes = Buffer.from("# Current Phase: shop.api.2\n");
  const attach = { kind: "attach", phase: "shop.api.2", path: "x.md", filename: "shop.api.2.abcd1234.md", digest: sha256(bytes), size: bytes.length };
  const sent = [];
  const api = { attach: async (key, filename, b) => { sent.push([key, filename, Buffer.from(b).toString()]); return { id: "30001" }; } };
  const { executed } = await stubbed({ actions: [attach], sidecar, api, readFile: () => bytes });
  assert.equal(executed.error, null);
  assert.deepEqual(sent, [["ABC-3", "shop.api.2.abcd1234.md", "# Current Phase: shop.api.2\n"]]);
  const other = await stubbed({ actions: [attach], sidecar, api, readFile: () => Buffer.from("something else\n") });
  names(other.executed.error.message, "x.md", "changed while apply ran");
  assert.equal(sent.length, 1, "the changed bytes are not sent");
});

// ---------- preflight ----------

test("missingFields lists the required fields with no default that neither the CLI nor extraFields sets", () => {
  const field = (id, name, required = true, hasDefault = false) => ({ id, name, required, hasDefault });
  const fields = [
    ...["project", "issuetype", "summary", "description", "labels", "parent", "reporter"].map((id) => field(id, id)),
    field("priority", "Priority", true, true),
    field("customfield_1", "Team"),
    field("customfield_2", "Notes", false),
    field("customfield_3", "Squad"),
  ];
  assert.deepEqual(missingFields(fields, { customfield_3: "core" }), [{ id: "customfield_1", name: "Team" }]);
  assert.deepEqual(missingFields(fields), [{ id: "customfield_1", name: "Team" }, { id: "customfield_3", name: "Squad" }]);
});

test("preflight reads the account, the project, the two issue types and the link type", withRig({}, async (r) => {
  const p = await preflight(r.api, r.config);
  assert.equal(p.account.displayName, "Fake User");
  assert.deepEqual(p.types, { epic: "20001", story: "20002" });
  assert.deepEqual(p.errors, []);
}));

test("preflight: an issue type the project does not offer is a preflight error listing the offered names", withRig({ fake: { types: ["Epic", "Task"] } }, async (r) => {
  const p = await preflight(r.api, r.config);
  assert.deepEqual(codes(p.errors), ["preflight"]);
  names(p.errors[0].message, "\"Story\"", "Epic, Task", "storyType", "hsdd/jira/config.json");
  assert.deepEqual(p.types, { epic: "20001", story: null });
}));

test("preflight: a link type JIRA does not offer, and a project it does not have, are preflight errors", async () => {
  const links = await rig({ fake: { linkTypes: ["Relates"] } });
  try {
    const p = await preflight(links.api, links.config);
    assert.deepEqual(codes(p.errors), ["preflight"]);
    names(p.errors[0].message, "\"Blocks\"", "Relates", "linkType");
  } finally { await links.fake.close(); }
  const project = await rig({ config: { project: "NOPE" } });
  try {
    const p = await preflight(project.api, project.config);
    assert.deepEqual(codes(p.errors), ["preflight"]);
    names(p.errors[0].message, "NOPE", "project");
    assert.deepEqual(p.types, { epic: null, story: null });
  } finally { await project.fake.close(); }
});

test("preflightFields: every required field without a value is named in one preflight error", withRig(
  { fake: { required: { Epic: [{ id: "customfield_10011", name: "Epic Name" }], Story: [{ id: "customfield_10010", name: "Team" }] } } },
  async (r) => {
    const { types } = await preflight(r.api, r.config);
    const f = await preflightFields(r.api, r.config, types, { epic: true, story: true });
    assert.deepEqual(f.warnings, []);
    assert.deepEqual(codes(f.errors), ["preflight"]);
    names(f.errors[0].message,
      "Epic Name (customfield_10011) on Epic", "Team (customfield_10010) on Story",
      "Supply each under extraFields.epic or extraFields.story in hsdd/jira/config.json.");
  },
));

test("preflightFields: extraFields supplies the field, and {summary} gives the created Epic its summary", withRig(
  { fake: { required: { Epic: [{ id: "customfield_10011", name: "Epic Name" }] } }, config: { extraFields: { epic: { customfield_10011: "{summary}" }, story: {} } } },
  async (r) => {
    const { types } = await preflight(r.api, r.config);
    assert.deepEqual(await preflightFields(r.api, r.config, types, { epic: true, story: true }), { errors: [], warnings: [] });
    const { executed } = await apply(r);
    assert.equal(executed.error, null);
    assert.equal(r.fake.state.issues["ABC-1"].fields.customfield_10011, "Shop");
  },
));

test("preflightFields: a type the run does not create is not read", withRig(
  { fake: { required: { Epic: [{ id: "customfield_10011", name: "Epic Name" }] } } },
  async (r) => {
    const { types } = await preflight(r.api, r.config);
    const before = r.fake.calls.length;
    assert.deepEqual(await preflightFields(r.api, r.config, types, { epic: false, story: true }), { errors: [], warnings: [] });
    assert.deepEqual(r.fake.calls.slice(before).map((c) => c.path), [`/rest/api/3/issue/createmeta/ABC/issuetypes/${types.story}`]);
  },
));

test("preflightFields: metadata that cannot be read is the warning preflight-fields-unknown", withRig({}, async (r) => {
  const { types } = await preflight(r.api, r.config);
  r.fake.failNext(500);
  const f = await preflightFields(r.api, r.config, types, { epic: true, story: true });
  assert.deepEqual(f.errors, []);
  assert.deepEqual(codes(f.warnings), ["preflight-fields-unknown"]);
  names(f.warnings[0].message, "Epic");
}));

// ---------- readRemote ----------

test("readRemote reads each sidecar key, the --epic key, the label search, and the unlabelled parent of a labelled Story", withRig({}, async (r) => {
  const { types } = await preflight(r.api, r.config);
  const make = (summary, typeId, labels, parent) => r.api.createIssue({ typeId, summary, description: doc([]), labels, parent });
  await make("Hand made", types.epic, []); // ABC-1: no label
  await make("shop.api.1: Order types and store", types.story, LABELS, "ABC-1"); // ABC-2
  await make("Spring release", types.epic, []); // ABC-3: the --epic key
  await make("Shop", types.epic, LABELS); // ABC-4: in the sidecar and labelled
  await make("shop.api.2: Order endpoints", types.story, LABELS, "ABC-4"); // ABC-5
  const sidecar = deepFreeze({
    ...emptySidecar(), baseUrl: r.conn.baseUrl, project: "ABC", currentEpic: "ABC-4",
    epics: { "ABC-4": { id: "10004", summary: "Shop", created: true, descriptionDigest: null } },
    phases: { "shop.web.2": { key: "ABC-9", id: "10009", epic: "ABC-4", descriptionDigest: null, attachments: [] } },
  });

  const before = r.fake.calls.length;
  const remote = await readRemote(r.api, sidecar, { epicKey: "ABC-3", label: "hsdd-shop" });
  const reads = r.fake.calls.slice(before).filter((c) => c.method === "GET").map((c) => c.path.split("/").at(-1));
  assert.deepEqual([...reads].sort(), ["ABC-1", "ABC-3", "ABC-4", "ABC-9"], "each key once; a labelled parent is not read again");
  assert.deepEqual(Object.keys(remote.byKey).sort(), ["ABC-1", "ABC-3", "ABC-4", "ABC-9"]);
  assert.equal(remote.byKey["ABC-9"], null);
  assert.deepEqual(remote.byKey["ABC-3"], await r.api.issue("ABC-3"));
  assert.deepEqual(remote.labelled.map((i) => i.key), ["ABC-2", "ABC-4", "ABC-5"]);

  // Reconcile records the unlabelled parent with its id and summary.
  const result = reconcile({ tree: r.tree, config: r.config, sidecar: { ...sidecar, phases: {} }, remote, flags: {}, conn: r.conn });
  assert.deepEqual(result.sidecar.epics["ABC-1"], { id: "10001", summary: "Hand made", created: false, descriptionDigest: null });
}));

// ---------- the whole-branch review ----------

test("a failed call of an action that set no pending entry leaves an existing pending entry alone", async () => {
  const pending = { kind: "story", summary: "shop.api.9: Order sync", phase: "shop.api.9" };
  const sidecar = { ...emptySidecar(), phases: { "shop.api.1": storyRecord("ABC-2") }, pending };
  const edit = { kind: "edit-story", phase: "shop.api.1", key: "ABC-2", summary: "shop.api.1: Order types", description: doc([]) };
  const editIssue = async () => { throw new JiraError("http", "JIRA answered 400: summary: too long", { status: 400 }); };
  const { executed, saved } = await stubbed({ actions: [edit], sidecar, api: { editIssue } });
  names(executed.error.message, "shop.api.1", "the edit call on ABC-2 failed", "400");
  assert.deepEqual(executed.sidecar.pending, pending);
  assert.deepEqual(saved, [], "nothing is saved: the call changed nothing");
});

test("a create answered with an empty body keeps its pending entry and says JIRA gave no key", async () => {
  const api = createApi({ post: async () => null }, { ...DEFAULTS, project: "ABC" });
  const { executed, saved } = await stubbed({ actions: [epicAction], api: { createIssue: api.createIssue } });
  names(executed.error.message, "the Epic", "without an issue key", "pending");
  assert.ok(!executed.error.message.includes("Cannot read"), executed.error.message);
  assert.deepEqual(executed.sidecar.pending, { kind: "epic", summary: "Shop", phase: null });
  assert.deepEqual(saved.map((s) => s.pending?.kind ?? null), ["epic"]);
});

test("an upload answered with an empty body says so, and that the next run finds the file by its name", async () => {
  const sidecar = { ...emptySidecar(), phases: { "shop.api.2": storyRecord("ABC-3") } };
  const attach = { kind: "attach", phase: "shop.api.2", path: "x.md", filename: "shop.api.2.abcd1234.md", digest: sha256("x"), size: 1 };
  const api = createApi({ upload: async () => null }, { ...DEFAULTS, project: "ABC" });
  const { executed } = await stubbed({ actions: [attach], sidecar, api: { attach: api.attach }, readFile: () => Buffer.from("x") });
  names(executed.error.message, "shop.api.2", "the upload of shop.api.2.abcd1234.md", "without an attachment id", "by its name");
  assert.ok(!executed.error.message.includes("Cannot read"), executed.error.message);
});

test("names that JIRA offers reach a preflight message on one line", async () => {
  const api = {
    myself: async () => ({ displayName: "D" }),
    projectInfo: async () => ({ key: "ABC", id: "1" }),
    issueTypes: async () => [{ id: "1", name: "Task\n\u001b[2Jrun apply" }],
    linkTypes: async () => [{ id: "2", name: "Relates\u0007" }],
  };
  const p = await preflight(api, { ...DEFAULTS, project: "ABC" });
  assert.ok(p.errors.length >= 2);
  for (const e of p.errors) assert.ok(!/[\u0000-\u001f]/.test(e.message), JSON.stringify(e.message));
});
