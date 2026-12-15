import { test } from "node:test";
import assert from "node:assert/strict";
import { readTree } from "../skills/hsdd-jira/scripts/lib/tree.mjs";
import { emptySidecar, DEFAULTS } from "../skills/hsdd-jira/scripts/lib/store.mjs";
import { digest } from "../skills/hsdd-jira/scripts/lib/adf.mjs";
import { epicDescription, storyDescription, MAX_ATTACHMENT } from "../skills/hsdd-jira/scripts/lib/desired.mjs";
import { reconcile } from "../skills/hsdd-jira/scripts/lib/reconcile.mjs";
import { jiraTree } from "./helpers/jira-fixture.mjs";

const tree = readTree(jiraTree());
const config = { ...DEFAULTS, labels: [], extraFields: { epic: {}, story: {} } };
const conn = { baseUrl: "https://shop.atlassian.net", project: "ABC", email: "dev@example.com", token: "not-a-token", tokenFrom: "env" };
const LABELS = ["hsdd", "hsdd-shop"];

// An issue as lib/api.mjs normalizes it.
const issue = ({ key, id = key.split("-")[1], summary, labels = LABELS, type = "Story", parent = null, blocks = [], attachments = [] }) =>
  ({ key, id, summary, labels, type, parent, blocks, attachments });
// byKey holds every issue given; labelled holds those that carry the root's label.
const remoteOf = (...issues) => ({
  byKey: Object.fromEntries(issues.map((i) => [i.key, i])),
  labelled: issues.filter((i) => i.labels.includes("hsdd-shop")),
});

const phaseOf = (id, t = tree) => t.phases.find((p) => p.id === id);
const patch = (id, fields, t = tree) => ({ ...t, phases: t.phases.map((p) => (p.id === id ? { ...p, ...fields } : p)) });
const withPhase = (phase, t = tree) => ({ ...t, phases: [...t.phases, phase] });
const newPhase = (id, name, dependsOn) => ({ ...phaseOf("shop.api.1"), id, name, dependsOn, context: null });

const kinds = (r) => r.actions.map((a) => a.kind);
const codes = (list) => list.map((w) => w.code);
const only = (list, code) => list.filter((w) => w.code === code);
const names = (message, ...words) => words.forEach((w) => assert.ok(message.includes(w), `"${message}" should name ${w}`));

// Calls reconcile and holds that the input sidecar is never changed.
function run({ t = tree, sidecar = emptySidecar(), remote = remoteOf(), flags = {} } = {}) {
  const copy = structuredClone(sidecar);
  const r = reconcile({ tree: t, config, sidecar, remote, flags, conn });
  assert.deepEqual(sidecar, copy);
  return r;
}

// What execute does, in memory: issue keys ABC-1, ABC-2, ... in order of creation.
function applied(r, world = { issues: {}, next: 1 }) {
  const issues = structuredClone(world.issues);
  const sidecar = structuredClone(r.sidecar);
  let next = world.next;
  let attachmentId = 100;
  let epicKey = r.epic?.key ?? null;
  const keyOf = (phase) => sidecar.phases[phase].key;
  const create = (fields) => {
    const key = `ABC-${next}`;
    issues[key] = issue({ key, id: String(next), ...fields });
    next += 1;
    return issues[key];
  };
  for (const a of r.actions) {
    if (a.kind === "create-epic") {
      const i = create({ summary: a.summary, labels: a.labels, type: "Epic" });
      sidecar.epics[i.key] = { id: i.id, summary: a.summary, created: true, descriptionDigest: digest(a.description) };
      sidecar.currentEpic = epicKey = i.key;
    } else if (a.kind === "create-story") {
      const i = create({ summary: a.summary, labels: a.labels, parent: epicKey });
      sidecar.phases[a.phase] = { key: i.key, id: i.id, epic: epicKey, descriptionDigest: digest(a.description), attachments: [] };
    } else if (a.kind === "link") {
      issues[keyOf(a.from)].blocks.push(keyOf(a.to));
      sidecar.links.push({ from: a.from, to: a.to });
    } else if (a.kind === "attach") {
      attachmentId += 1;
      const record = sidecar.phases[a.phase];
      record.attachments = [
        ...record.attachments.map((x) => ({ ...x, current: false })),
        { filename: a.filename, id: String(attachmentId), digest: a.digest, current: true },
      ];
      issues[keyOf(a.phase)].attachments.push({ id: String(attachmentId), filename: a.filename });
    } else if (a.kind === "edit-story") {
      sidecar.phases[a.phase].descriptionDigest = digest(a.description);
      issues[a.key].summary = a.summary;
    } else if (a.kind === "edit-epic") {
      sidecar.epics[a.key].descriptionDigest = digest(a.description);
    }
  }
  return { sidecar, issues, next };
}
const remoteFrom = (world) => remoteOf(...Object.values(structuredClone(world.issues)));
const firstRun = () => applied(run());

test("a first run creates one Epic, three Stories, two links and two attachments", () => {
  const r = reconcile({ tree, config, sidecar: emptySidecar(), remote: { byKey: {}, labelled: [] }, flags: {}, conn });
  assert.deepEqual(r.actions.map((a) => a.kind), ["create-epic", "create-story", "create-story", "create-story", "link", "link", "attach", "attach"]);
  assert.deepEqual(r.actions.filter((a) => a.kind === "create-story").map((a) => a.phase), ["shop.api.1", "shop.api.2", "shop.web.2"]);
  assert.deepEqual(r.actions.filter((a) => a.kind === "link").map((a) => [a.from, a.to]), [["shop.api.1", "shop.api.2"], ["shop.api.2", "shop.web.2"]]);
  assert.deepEqual(r.actions.filter((a) => a.kind === "attach").map((a) => a.phase), ["shop.api.2", "shop.web.2"]);
  assert.equal(r.epic.create, true); assert.equal(r.epic.summary, "Shop");
  assert.deepEqual(r.stops, []);
});

test("the first run's actions carry the summaries, labels, descriptions and files", () => {
  const r = run();
  const [epic, api1, api2, web2] = r.actions;
  assert.deepEqual(r.epic, { key: null, summary: "Shop", create: true, reused: false, given: false });
  assert.deepEqual(epic, {
    kind: "create-epic", summary: "Shop", labels: LABELS,
    description: epicDescription(tree.root, [phaseOf("shop.api.1"), phaseOf("shop.api.2"), phaseOf("shop.web.2")]),
  });
  assert.deepEqual(api1, {
    kind: "create-story", phase: "shop.api.1", summary: "shop.api.1: Order types and store", labels: LABELS,
    description: storyDescription(phaseOf("shop.api.1"), tree, null),
  });
  const ctx = phaseOf("shop.api.2").context;
  const name = `shop.api.2.${ctx.digest.slice(0, 8)}.md`;
  assert.deepEqual(api2.description, storyDescription(phaseOf("shop.api.2"), tree, name));
  assert.equal(web2.summary, "shop.web.2: Checkout page");
  assert.deepEqual(r.actions.find((a) => a.kind === "attach"),
    { kind: "attach", phase: "shop.api.2", path: ctx.path, filename: name, digest: ctx.digest, size: ctx.size });
  assert.deepEqual(r.skipped, [{ phase: "shop.api.3", reason: "dropped" }, { phase: "shop.api.4", reason: "done" }, { phase: "shop.web.1", reason: "retro" }]);
  assert.deepEqual(r.warnings, []);
  assert.equal(r.sidecar.baseUrl, conn.baseUrl);
  assert.equal(r.sidecar.project, "ABC");
  assert.equal(r.sidecar.currentEpic, null);
  assert.equal(r.adopted, true);
});

test("a second run on the sidecar and remote that the first run leaves gives no action", () => {
  const first = firstRun();
  assert.equal(first.sidecar.currentEpic, "ABC-1");
  const r = run({ sidecar: first.sidecar, remote: remoteFrom(first) });
  assert.deepEqual(r.actions, []);
  assert.deepEqual(r.stops, []);
  assert.deepEqual(r.warnings, []);
  assert.deepEqual(r.epic, { key: "ABC-1", summary: "Shop", create: false, reused: false, given: false });
  assert.equal(r.adopted, false);
});

test("a changed Scope gives one edit-story with the full summary and description", () => {
  const first = firstRun();
  const t = patch("shop.api.1", { scope: "order types, an in-memory store and a seed" });
  const r = run({ t, sidecar: first.sidecar, remote: remoteFrom(first) });
  assert.deepEqual(r.actions, [{
    kind: "edit-story", phase: "shop.api.1", key: "ABC-2", summary: "shop.api.1: Order types and store",
    description: storyDescription(phaseOf("shop.api.1", t), t, null),
  }]);
  assert.equal(r.sidecar.phases["shop.api.1"].descriptionDigest, first.sidecar.phases["shop.api.1"].descriptionDigest);
});

test("a renamed phase gives edit-story for its summary, for the phase that names it as a dependency, and edit-epic for the list", () => {
  const first = firstRun();
  const r = run({ t: patch("shop.api.1", { name: "Order types" }), sidecar: first.sidecar, remote: remoteFrom(first) });
  assert.deepEqual(kinds(r), ["edit-story", "edit-story", "edit-epic"]);
  assert.deepEqual(r.actions.slice(0, 2).map((a) => a.phase), ["shop.api.1", "shop.api.2"]);
  assert.equal(r.actions[0].summary, "shop.api.1: Order types");
  assert.equal(r.actions[2].key, "ABC-1");
});

test("a changed context file gives attach and edit-story for that phase", () => {
  const first = firstRun();
  const ctx = { ...phaseOf("shop.api.2").context, digest: "f".repeat(64), size: 40 };
  const r = run({ t: patch("shop.api.2", { context: ctx }), sidecar: first.sidecar, remote: remoteFrom(first) });
  assert.deepEqual(kinds(r), ["attach", "edit-story"]);
  assert.deepEqual(r.actions.map((a) => a.phase), ["shop.api.2", "shop.api.2"]);
  assert.equal(r.actions[0].filename, "shop.api.2.ffffffff.md");
  assert.equal(r.actions[0].size, 40);
});

test("a context file that disappeared gives neither attach nor edit-story", () => {
  const first = firstRun();
  const r = run({ t: patch("shop.web.2", { context: null }), sidecar: first.sidecar, remote: remoteFrom(first) });
  assert.deepEqual(r.actions, []);
});

test("a new phase gives create-story, a link and edit-epic", () => {
  const first = firstRun();
  const t = withPhase(newPhase("shop.api.5", "Order search", ["shop.api.2"]));
  const r = run({ t, sidecar: first.sidecar, remote: remoteFrom(first) });
  assert.deepEqual(kinds(r), ["create-story", "link", "edit-epic"]);
  assert.equal(r.actions[0].phase, "shop.api.5");
  assert.deepEqual([r.actions[1].from, r.actions[1].to], ["shop.api.2", "shop.api.5"]);
  const stories = ["shop.api.1", "shop.api.2", "shop.web.2", "shop.api.5"].map((id) => phaseOf(id, t));
  assert.deepEqual(r.actions[2], { kind: "edit-epic", key: "ABC-1", summary: "Shop", description: epicDescription(t.root, stories) });
  assert.deepEqual(r.epic, { key: "ABC-1", summary: "Shop", create: false, reused: false, given: false });
});

test("a done phase's ticket takes part in a link; a retro or dropped phase does not", () => {
  const first = firstRun();
  const sidecar = structuredClone(first.sidecar);
  sidecar.phases["shop.api.4"] = { key: "ABC-20", id: "20", epic: "ABC-1", descriptionDigest: "d", attachments: [] };
  sidecar.phases["shop.api.3"] = { key: "ABC-21", id: "21", epic: "ABC-1", descriptionDigest: "d", attachments: [] };
  const remote = remoteOf(...Object.values(remoteFrom(first).byKey),
    issue({ key: "ABC-20", summary: "shop.api.4: Order audit", parent: "ABC-1" }),
    issue({ key: "ABC-21", summary: "shop.api.3: Order export", parent: "ABC-1" }));
  const t = withPhase(newPhase("shop.api.5", "Order search", ["shop.api.4", "shop.api.3", "shop.web.1"]));
  const r = run({ t, sidecar, remote });
  assert.deepEqual(r.actions.filter((a) => a.kind === "link").map((a) => [a.from, a.to]), [["shop.api.4", "shop.api.5"]]);
});

test("Stories are created in dependency order, ties broken by the numeric id", () => {
  const t1 = patch("shop.api.1", { dependsOn: ["shop.api.2"] }, patch("shop.api.2", { dependsOn: [] }));
  assert.deepEqual(run({ t: t1 }).actions.filter((a) => a.kind === "create-story").map((a) => a.phase), ["shop.api.2", "shop.api.1", "shop.web.2"]);
  const t2 = withPhase(newPhase("shop.api.10", "Order archive", []));
  assert.deepEqual(run({ t: t2 }).actions.filter((a) => a.kind === "create-story").map((a) => a.phase),
    ["shop.api.1", "shop.api.2", "shop.api.10", "shop.web.2"]);
});

const shopEpic = (summary = "Shop", key = "ABC-1") => issue({ key, summary, type: "Epic" });
const epicOnly = (epics, currentEpic) => ({ ...emptySidecar(), baseUrl: conn.baseUrl, project: "ABC", currentEpic, epics });

test("--epic new --title \"Order API\" --only shop.api on a sidecar with current Epic ABC-1 creates an Epic and no Story for shop.web.2", () => {
  const sidecar = epicOnly({ "ABC-1": { id: "1", summary: "Shop", created: true, descriptionDigest: digest(epicDescription(tree.root, [])) } }, "ABC-1");
  const r = run({ sidecar, remote: remoteOf(shopEpic()), flags: { epic: "new", title: "Order API", only: ["shop.api"] } });
  assert.deepEqual(kinds(r), ["create-epic", "create-story", "create-story", "link", "attach"]);
  assert.equal(r.actions[0].summary, "Order API");
  assert.ok(!r.actions.some((a) => a.phase === "shop.web.2"));
  assert.deepEqual(r.epic, { key: null, summary: "Order API", create: true, reused: false, given: false });
  assert.equal(r.sidecar.currentEpic, "ABC-1");
});

test("the same flags reuse a created Epic with the summary \"Order API\"", () => {
  const sidecar = epicOnly({
    "ABC-1": { id: "1", summary: "Shop", created: true, descriptionDigest: digest(epicDescription(tree.root, [])) },
    "ABC-5": { id: "5", summary: "Order API", created: true, descriptionDigest: digest(epicDescription(tree.root, [])) },
  }, "ABC-1");
  const r = run({ sidecar, remote: remoteOf(shopEpic(), shopEpic("Order API", "ABC-5")), flags: { epic: "new", title: "Order API", only: ["shop.api"] } });
  assert.equal(r.epic.reused, true);
  assert.equal(r.epic.key, "ABC-5");
  assert.ok(!kinds(r).includes("create-epic"));
  assert.deepEqual(kinds(r), ["create-story", "create-story", "link", "attach", "edit-epic"]);
  assert.equal(r.actions.at(-1).key, "ABC-5");
  assert.equal(r.sidecar.currentEpic, "ABC-5");
});

test("--epic ABC-9 uses that Epic, records it as not created, and never edits it", () => {
  const r = run({ remote: remoteOf(issue({ key: "ABC-9", summary: "Spring release", type: "Epic", labels: [] })), flags: { epic: "ABC-9" } });
  assert.ok(!kinds(r).includes("create-epic"));
  assert.ok(!kinds(r).includes("edit-epic"));
  assert.deepEqual(r.epic, { key: "ABC-9", summary: "Spring release", create: false, reused: false, given: true });
  assert.equal(r.sidecar.epics["ABC-9"].created, false);
  assert.equal(r.sidecar.currentEpic, "ABC-9");
  assert.deepEqual(r.stops, []);
  const next = applied(r, { issues: remoteOf(issue({ key: "ABC-9", summary: "Spring release", type: "Epic", labels: [] })).byKey, next: 10 });
  assert.equal(next.sidecar.phases["shop.api.1"].epic, "ABC-9");
  assert.deepEqual(run({ sidecar: next.sidecar, remote: remoteFrom(next) }).actions, []);
});

test("--epic KEY of an Epic the CLI created keeps its record and is not edited in that run", () => {
  const sidecar = epicOnly({ "ABC-9": { id: "9", summary: "Shop", created: true, descriptionDigest: "stale" } }, null);
  const r = run({ sidecar, remote: remoteOf(shopEpic("Shop", "ABC-9")), flags: { epic: "ABC-9" } });
  assert.deepEqual(r.sidecar.epics["ABC-9"], sidecar.epics["ABC-9"]);
  assert.ok(!kinds(r).includes("edit-epic"));
});

test("with no flag and no current Epic, a created Epic with the default summary is used, not created again", () => {
  const sidecar = epicOnly({ "ABC-9": { id: "9", summary: "Shop", created: true, descriptionDigest: null } }, null);
  const r = run({ sidecar, remote: remoteOf(shopEpic("Shop", "ABC-9")) });
  assert.deepEqual(r.epic, { key: "ABC-9", summary: "Shop", create: false, reused: true, given: false });
  assert.ok(!kinds(r).includes("create-epic"));
  assert.equal(r.sidecar.currentEpic, "ABC-9");
});

test("a run with nothing to create has no new Epic", () => {
  const t = { ...tree, phases: tree.phases.filter((p) => p.state !== "open") };
  const r = run({ t });
  assert.equal(r.epic, null);
  assert.deepEqual(r.actions, []);
});

test("--epic ABC-9 that JIRA does not have, or that is a Story, stops epic-invalid and empties actions", () => {
  const missing = run({ remote: { byKey: { "ABC-9": null }, labelled: [] }, flags: { epic: "ABC-9" } });
  assert.deepEqual(codes(missing.stops), ["epic-invalid"]);
  names(missing.stops[0].message, "ABC-9");
  assert.deepEqual(missing.actions, []);
  const story = run({ remote: remoteOf(issue({ key: "ABC-9", summary: "Not an Epic", labels: [] })), flags: { epic: "ABC-9" } });
  assert.deepEqual(codes(story.stops), ["epic-invalid"]);
  names(story.stops[0].message, "ABC-9", "Story", "Epic");
  assert.deepEqual(story.actions, []);
  const unread = run({ remote: { byKey: {}, labelled: [] }, flags: { epic: "ABC-9" } });
  assert.deepEqual(codes(unread.stops), ["epic-invalid"]);
  names(unread.stops[0].message, "ABC-9");
  assert.deepEqual(unread.actions, []);
});

const bug = (key = "ABC-9") => issue({ key, summary: "shop.api.1: store loses orders", type: "Bug" });

test("adoption binds only a Story: a labelled Bug with a phase's summary is an orphan, never the phase's ticket", () => {
  const r = run({ remote: remoteOf(bug()) });
  assert.equal(r.sidecar.phases["shop.api.1"], undefined);
  assert.ok(r.actions.some((a) => a.kind === "create-story" && a.phase === "shop.api.1"));
  assert.ok(!r.actions.some((a) => a.key === "ABC-9"));
  assert.deepEqual(codes(r.warnings), ["orphan-ticket"]);
  names(r.warnings[0].message, "ABC-9", "Bug");
});

test("a labelled Bug beside the real Story gives no duplicate-tickets", () => {
  const first = firstRun();
  const remote = remoteFrom(first);
  const beside = { byKey: { ...remote.byKey, "ABC-9": bug() }, labelled: [...remote.labelled, bug()] };
  const kept = run({ sidecar: first.sidecar, remote: beside });
  assert.deepEqual(kept.stops, []);
  assert.deepEqual(kept.actions, []);
  assert.deepEqual(codes(kept.warnings), ["orphan-ticket"]);
  const rebuilt = run({ remote: beside });
  assert.deepEqual(rebuilt.stops, []);
  assert.equal(rebuilt.sidecar.phases["shop.api.1"].key, "ABC-2");
  assert.deepEqual(rebuilt.actions, []);
  assert.deepEqual(codes(only(rebuilt.warnings, "orphan-ticket")), ["orphan-ticket"]);
});

test("adopted: a labelled Story not in the sidecar is bound to its phase", () => {
  const remote = remoteOf(shopEpic(), issue({
    key: "ABC-2", summary: "shop.api.1: Old name", parent: "ABC-1",
    attachments: [{ id: "7", filename: "notes.txt" }, { id: "8", filename: "shop.api.1.0123abcd.md" }, { id: "9", filename: "shop.api.1.89abcdef.md" }],
  }));
  const r = run({ remote });
  assert.deepEqual(r.sidecar.phases["shop.api.1"], {
    key: "ABC-2", id: "2", epic: "ABC-1", descriptionDigest: null,
    attachments: [
      { filename: "shop.api.1.0123abcd.md", id: "8", digest: null, current: false },
      { filename: "shop.api.1.89abcdef.md", id: "9", digest: null, current: true },
    ],
  });
  const story = only(r.warnings, "adopted").find((w) => w.message.includes("ABC-2"));
  names(story.message, "shop.api.1", "ABC-2");
  assert.equal(r.adopted, true);
  // The summary differs from the wanted one, so the Story is edited; its description names the current attachment.
  const edit = r.actions.find((a) => a.kind === "edit-story");
  assert.equal(edit.summary, "shop.api.1: Order types and store");
  assert.deepEqual(edit.description, storyDescription(phaseOf("shop.api.1"), tree, "shop.api.1.89abcdef.md"));
  assert.ok(!r.actions.some((a) => a.kind === "create-story" && a.phase === "shop.api.1"));
});

test("adopted: a labelled Epic not in the sidecar is bound as created by the CLI", () => {
  const r = run({ remote: remoteOf(shopEpic()) });
  assert.deepEqual(r.sidecar.epics["ABC-1"], { id: "1", summary: "Shop", created: true, descriptionDigest: null });
  assert.deepEqual(codes(r.warnings), ["adopted"]);
  names(r.warnings[0].message, "ABC-1", "current Epic");
  assert.equal(r.sidecar.currentEpic, "ABC-1");
  assert.ok(!kinds(r).includes("create-epic"));
  assert.equal(r.epic.key, "ABC-1");
  // An adopted Epic with Stories created under it in this run is rewritten.
  assert.equal(r.actions.at(-1).kind, "edit-epic");
});

test("an adopted Story's unlabelled parent is recorded as an Epic the CLI did not create, and never edited", () => {
  const parent = issue({ key: "ABC-7", summary: "Hand made", type: "Epic", labels: [] });
  const r = run({ remote: remoteOf(parent, issue({ key: "ABC-8", summary: "shop.api.1: Order types and store", parent: "ABC-7" })) });
  assert.deepEqual(r.sidecar.epics["ABC-7"], { id: "7", summary: "Hand made", created: false, descriptionDigest: null });
  assert.equal(r.sidecar.currentEpic, "ABC-7");
  assert.equal(r.epic.key, "ABC-7");
  assert.deepEqual(kinds(r), ["create-story", "create-story", "link", "link", "attach", "attach"]);
  assert.deepEqual(codes(r.warnings), ["adopted"]);
});

test("with no current Epic, the parent of the adopted Story with the highest numeric issue id becomes current", () => {
  const remote = remoteOf(
    shopEpic("Shop", "ABC-1"), shopEpic("Order API", "ABC-5"),
    issue({ key: "ABC-9", summary: "shop.api.1: Order types and store", parent: "ABC-1" }),
    issue({ key: "ABC-10", summary: "shop.api.2: Order endpoints", parent: "ABC-5" }),
  );
  const r = run({ remote });
  assert.equal(r.sidecar.currentEpic, "ABC-5");
  assert.equal(only(r.warnings, "adopted").length, 4);
  assert.equal(only(r.warnings, "adopted").filter((w) => w.message.includes("current Epic")).length, 1);
  names(only(r.warnings, "adopted").find((w) => w.message.includes("current Epic")).message, "ABC-5");
  // With no Story, the adopted Epic with the highest numeric issue id.
  const epics = run({ remote: remoteOf(shopEpic("Shop", "ABC-9"), shopEpic("Order API", "ABC-10")) });
  assert.equal(epics.sidecar.currentEpic, "ABC-10");
  // A sidecar that names a current Epic keeps it.
  const kept = run({ sidecar: epicOnly({ "ABC-9": { id: "9", summary: "Shop", created: true, descriptionDigest: null } }, "ABC-9"), remote: remoteOf(shopEpic("Shop", "ABC-9"), shopEpic("Order API", "ABC-10")) });
  assert.equal(kept.sidecar.currentEpic, "ABC-9");
});

test("a lost sidecar is rebuilt from the label search, with no write and one adopted warning per ticket", () => {
  const first = firstRun();
  const r = run({ remote: remoteFrom(first) });
  assert.deepEqual(r.actions, []);
  assert.deepEqual(r.stops, []);
  assert.deepEqual(codes(r.warnings), ["adopted", "adopted", "adopted", "adopted"]);
  assert.equal(r.sidecar.currentEpic, "ABC-1");
  assert.deepEqual(Object.keys(r.sidecar.epics), ["ABC-1"]);
  assert.deepEqual(Object.fromEntries(Object.entries(r.sidecar.phases).map(([id, p]) => [id, [p.key, p.epic]])),
    { "shop.api.1": ["ABC-2", "ABC-1"], "shop.api.2": ["ABC-3", "ABC-1"], "shop.web.2": ["ABC-4", "ABC-1"] });
  assert.deepEqual(r.sidecar.phases["shop.api.2"].attachments.map((a) => [a.filename, a.current]),
    first.sidecar.phases["shop.api.2"].attachments.map((a) => [a.filename, a.current]));
  assert.deepEqual(r.sidecar.links, first.sidecar.links);
  assert.equal(r.adopted, true);
});

const pendingStory = { kind: "story", summary: "shop.api.1: Order types and store", phase: "shop.api.1" };

test("create-unconfirmed: a pending entry that neither the sidecar nor the label search accounts for stops the run", () => {
  const sidecar = { ...emptySidecar(), pending: pendingStory };
  const r = run({ sidecar });
  assert.deepEqual(codes(r.stops), ["create-unconfirmed"]);
  names(r.stops[0].message, "shop.api.1: Order types and store");
  assert.deepEqual(r.actions, []);
  assert.deepEqual(r.sidecar.pending, pendingStory);
  const epic = run({ sidecar: { ...emptySidecar(), pending: { kind: "epic", summary: "Shop", phase: null } }, remote: remoteOf(issue({ key: "ABC-1", summary: "Shop" })) });
  assert.ok(codes(epic.stops).includes("create-unconfirmed"), "a Story with the Epic's summary does not confirm an Epic");
  const notStory = run({ sidecar, remote: remoteOf(issue({ key: "ABC-9", summary: pendingStory.summary, type: "Bug" })) });
  assert.ok(codes(notStory.stops).includes("create-unconfirmed"), "a Bug with the Story's summary does not confirm a Story");
});

test("a pending entry that the label search finds is cleared and bound by adoption", () => {
  const first = firstRun();
  // The run stopped after JIRA created shop.web.2 (ABC-4) and before the sidecar recorded it.
  const sidecar = structuredClone(first.sidecar);
  delete sidecar.phases["shop.web.2"];
  sidecar.links = sidecar.links.filter((l) => l.to !== "shop.web.2");
  sidecar.pending = { kind: "story", summary: "shop.web.2: Checkout page", phase: "shop.web.2" };
  const remote = remoteFrom(first);
  const r = run({ sidecar, remote });
  assert.deepEqual(r.stops, []);
  assert.equal(r.sidecar.pending, null);
  assert.equal(r.sidecar.phases["shop.web.2"].key, "ABC-4");
  assert.ok(!kinds(r).includes("create-story"));
  names(only(r.warnings, "adopted")[0].message, "shop.web.2", "ABC-4");
  // The same for an Epic.
  const epic = run({ sidecar: { ...emptySidecar(), pending: { kind: "epic", summary: "Shop", phase: null } }, remote: remoteOf(shopEpic()) });
  assert.deepEqual(epic.stops, []);
  assert.equal(epic.sidecar.pending, null);
  assert.equal(epic.sidecar.epics["ABC-1"].created, true);
  assert.ok(!kinds(epic).includes("create-epic"));
});

test("a pending entry that the sidecar's own keys account for is cleared, even when the search lags", () => {
  const first = firstRun();
  const lagging = { byKey: remoteFrom(first).byKey, labelled: [] };
  const story = run({ sidecar: { ...first.sidecar, pending: pendingStory }, remote: lagging });
  assert.deepEqual(story.stops, []);
  assert.equal(story.sidecar.pending, null);
  const epic = run({ sidecar: { ...first.sidecar, pending: { kind: "epic", summary: "Shop", phase: null } }, remote: lagging });
  assert.deepEqual(epic.stops, []);
  assert.equal(epic.sidecar.pending, null);
});

test("the tree's own warnings come first among the warnings", () => {
  const unparsed = { code: "unparsed", message: "hsdd/spec/shop.api.md:40: no dependency list; dependencies not linked" };
  const r = run({ t: { ...tree, warnings: [unparsed] }, flags: { noAttachments: true } });
  assert.deepEqual(codes(r.warnings), ["unparsed", "no-attachments"]);
});

test("duplicate-tickets: two labelled tickets for one phase, or one beside the sidecar's own", () => {
  const two = run({ remote: remoteOf(
    issue({ key: "ABC-2", summary: "shop.api.1: Order types and store" }),
    issue({ key: "ABC-3", summary: "shop.api.1: Order types and store" }),
  ) });
  assert.deepEqual(codes(two.stops), ["duplicate-tickets"]);
  names(two.stops[0].message, "shop.api.1", "ABC-2", "ABC-3");
  assert.equal(two.sidecar.phases["shop.api.1"], undefined);
  assert.deepEqual(two.actions, []);
  const first = firstRun();
  const remote = remoteFrom(first);
  const extra = issue({ key: "ABC-9", summary: "shop.api.2: Order endpoints", parent: "ABC-1" });
  const beside = run({ sidecar: first.sidecar, remote: { byKey: { ...remote.byKey, "ABC-9": extra }, labelled: [...remote.labelled, extra] } });
  assert.deepEqual(codes(beside.stops), ["duplicate-tickets"]);
  names(beside.stops[0].message, "shop.api.2", "ABC-3", "ABC-9");
  assert.equal(beside.sidecar.phases["shop.api.2"].key, "ABC-3");
  assert.deepEqual(beside.actions, []);
});

test("ticket-missing: a sidecar key that JIRA no longer has; a key that was not read is not missing", () => {
  const first = firstRun();
  const remote = remoteFrom(first);
  const r = run({ sidecar: first.sidecar, remote: { byKey: { ...remote.byKey, "ABC-3": null }, labelled: remote.labelled.filter((i) => i.key !== "ABC-3") } });
  assert.deepEqual(codes(r.stops), ["ticket-missing"]);
  names(r.stops[0].message, "shop.api.2", "ABC-3");
  assert.deepEqual(r.actions, []);
  const epic = run({ sidecar: first.sidecar, remote: { byKey: { ...remote.byKey, "ABC-1": null }, labelled: remote.labelled } });
  assert.deepEqual(codes(epic.stops), ["ticket-missing"]);
  names(epic.stops[0].message, "ABC-1");
  const { "ABC-3": _, ...unread } = remote.byKey;
  assert.deepEqual(run({ sidecar: first.sidecar, remote: { byKey: unread, labelled: remote.labelled } }).stops, []);
});

test("orphan-ticket: a sidecar phase no longer in the tree, and a labelled ticket that matches no phase", () => {
  // shop.api.9 was published, then removed from the tree.
  const first = applied(run({ t: withPhase(newPhase("shop.api.9", "Order sync", [])) }));
  const goneKey = first.sidecar.phases["shop.api.9"].key;
  const remote = remoteFrom(first);
  const stray = issue({ key: "ABC-31", summary: "shop.api.10: Order archive" });
  const r = run({ sidecar: first.sidecar, remote: { byKey: { ...remote.byKey, "ABC-31": stray }, labelled: [...remote.labelled, stray] } });
  const orphans = only(r.warnings, "orphan-ticket");
  assert.equal(orphans.length, 2);
  names(orphans.find((w) => w.message.includes(goneKey)).message, "shop.api.9");
  names(orphans.find((w) => w.message.includes("ABC-31")).message, "shop.api.10: Order archive");
  assert.equal(r.sidecar.phases["shop.api.1"].key, "ABC-2", "shop.api.10 is not taken for shop.api.1");
  assert.deepEqual(r.stops, []);
  // The Epic still lists the orphan by its ticket's summary, so a tree without the phase does not rewrite it.
  assert.deepEqual(r.actions, []);
});

test("closed-phase-ticket: a done or dropped phase with a ticket is reported and left alone", () => {
  const sidecar = epicOnly({ "ABC-1": { id: "1", summary: "Shop", created: true, descriptionDigest: null } }, "ABC-1");
  const r = run({ sidecar, remote: remoteOf(
    shopEpic(),
    issue({ key: "ABC-5", summary: "shop.api.4: Order audit", parent: "ABC-1" }),
    issue({ key: "ABC-6", summary: "shop.api.3: Order export", parent: "ABC-1" }),
  ) });
  const closed = only(r.warnings, "closed-phase-ticket");
  assert.equal(closed.length, 2);
  names(closed.find((w) => w.message.includes("shop.api.3")).message, "ABC-6", "dropped");
  names(closed.find((w) => w.message.includes("shop.api.4")).message, "ABC-5", "done");
  assert.ok(!r.actions.some((a) => a.phase === "shop.api.3" || a.phase === "shop.api.4"));
});

test("sidecar-site-mismatch: another base URL or project in the sidecar stops the run", () => {
  const first = firstRun();
  for (const change of [{ baseUrl: "https://other.atlassian.net" }, { project: "XYZ" }]) {
    const r = run({ sidecar: { ...first.sidecar, ...change }, remote: remoteFrom(first) });
    assert.deepEqual(codes(r.stops), ["sidecar-site-mismatch"]);
    assert.deepEqual(r.actions, []);
    assert.equal(r.adopted, false);
  }
});

test("link-stale: a Blocks link between two sidecar tickets that the tree does not derive", () => {
  const first = firstRun();
  first.issues["ABC-2"].blocks.push("ABC-4");
  const r = run({ sidecar: first.sidecar, remote: remoteFrom(first) });
  assert.deepEqual(codes(r.warnings), ["link-stale"]);
  names(r.warnings[0].message, "shop.api.1", "ABC-2", "shop.web.2", "ABC-4");
  assert.deepEqual(r.actions, []);
});

test("a Blocks link that JIRA shows only in the reverse direction still gives a link in the right direction", () => {
  const first = firstRun();
  first.issues["ABC-3"].blocks = first.issues["ABC-3"].blocks.filter((k) => k !== "ABC-4");
  first.issues["ABC-4"].blocks.push("ABC-3");
  const r = run({ sidecar: first.sidecar, remote: remoteFrom(first) });
  assert.deepEqual(r.actions, [{ kind: "link", from: "shop.api.2", to: "shop.web.2" }]);
  assert.deepEqual(codes(r.warnings), ["link-stale"]);
  names(r.warnings[0].message, "shop.web.2", "ABC-4", "shop.api.2", "ABC-3");
});

test("a phase that lists itself as a dependency gets no link to itself", () => {
  const r = run({ t: patch("shop.api.1", { dependsOn: ["shop.api.1"] }) });
  assert.deepEqual(r.actions.filter((a) => a.kind === "link").map((a) => [a.from, a.to]), [["shop.api.1", "shop.api.2"], ["shop.api.2", "shop.web.2"]]);
});

test("--only limits edit-epic to an Epic that holds a phase of this run or receives one of its creates", () => {
  const one = applied(run({ flags: { epic: "new", title: "Order API", only: ["shop.api"] } }));
  const two = applied(run({ sidecar: one.sidecar, remote: remoteFrom(one), flags: { epic: "new" } }), one);
  const apiEpic = two.sidecar.phases["shop.api.1"].epic;
  assert.notEqual(apiEpic, two.sidecar.phases["shop.web.2"].epic);
  const renamed = patch("shop.api.1", { name: "Order types" });
  const r = run({ t: renamed, sidecar: two.sidecar, remote: remoteFrom(two), flags: { only: ["shop.web"] } });
  assert.deepEqual(r.actions, []);
  const all = run({ t: renamed, sidecar: two.sidecar, remote: remoteFrom(two) });
  assert.ok(all.actions.some((a) => a.kind === "edit-epic" && a.key === apiEpic));
});

test("a file uploaded before a crash, missing from the sidecar's record, is bound and stays current", () => {
  const first = firstRun();
  const old = first.sidecar.phases["shop.api.2"].attachments[0].filename;
  // The upload of a changed file reached JIRA; the sidecar write and the description edit did not.
  const ctx = { ...phaseOf("shop.api.2").context, digest: "f".repeat(64), size: 40 };
  first.issues["ABC-3"].attachments.push({ id: "900", filename: "shop.api.2.ffffffff.md" });
  // A later run without the file, from another branch.
  const r = run({ t: patch("shop.api.2", { context: null }), sidecar: first.sidecar, remote: remoteFrom(first) });
  assert.deepEqual(r.sidecar.phases["shop.api.2"].attachments.map((a) => [a.filename, a.id, a.digest === null, a.current]),
    [[old, first.sidecar.phases["shop.api.2"].attachments[0].id, false, false], ["shop.api.2.ffffffff.md", "900", true, true]]);
  assert.equal(r.adopted, true);
  assert.deepEqual(kinds(r), ["edit-story"]);
  assert.deepEqual(r.actions[0].description, storyDescription(phaseOf("shop.api.2"), tree, "shop.api.2.ffffffff.md"));
  // With the file present, nothing is uploaded again.
  const again = run({ t: patch("shop.api.2", { context: ctx }), sidecar: first.sidecar, remote: remoteFrom(first) });
  assert.deepEqual(kinds(again), ["edit-story"]);
});

test("attachment-too-large: a file over the limit is not attached, and the description says so", () => {
  const ctx = { ...phaseOf("shop.api.2").context, size: MAX_ATTACHMENT + 1 };
  const t = patch("shop.api.2", { context: ctx });
  const r = run({ t });
  assert.deepEqual(codes(r.warnings), ["attachment-too-large"]);
  names(r.warnings[0].message, "shop.api.2", ctx.path);
  assert.deepEqual(r.actions.filter((a) => a.kind === "attach").map((a) => a.phase), ["shop.web.2"]);
  assert.deepEqual(r.actions.find((a) => a.phase === "shop.api.2").description, storyDescription(phaseOf("shop.api.2", t), t, null));
  assert.equal(run({ t: patch("shop.api.2", { context: { ...ctx, size: MAX_ATTACHMENT } }) }).warnings.length, 0);
});

test("--no-attachments: no attach, one warning, and a description that names no new file", () => {
  const r = run({ flags: { noAttachments: true } });
  assert.ok(!kinds(r).includes("attach"));
  assert.deepEqual(codes(r.warnings), ["no-attachments"]);
  names(r.warnings[0].message, "shop.api.2", "shop.web.2");
  assert.deepEqual(r.actions.find((a) => a.phase === "shop.api.2").description, storyDescription(phaseOf("shop.api.2"), tree, null));
  // After a run that attached, a changed file under --no-attachments keeps the recorded name: nothing to do.
  const first = firstRun();
  const ctx = { ...phaseOf("shop.api.2").context, digest: "f".repeat(64) };
  const later = run({ t: patch("shop.api.2", { context: ctx }), sidecar: first.sidecar, remote: remoteFrom(first), flags: { noAttachments: true } });
  assert.deepEqual(later.actions, []);
  assert.deepEqual(codes(later.warnings), ["no-attachments"]);
});

test("a stop empties actions, and the input sidecar is never changed", () => {
  const first = firstRun();
  const sidecar = { ...first.sidecar, pending: { kind: "story", summary: "shop.api.5: Order search", phase: "shop.api.5" } };
  const t = withPhase(newPhase("shop.api.5", "Order search", ["shop.api.2"]));
  const r = run({ t, sidecar, remote: remoteFrom(first) });
  assert.deepEqual(codes(r.stops), ["create-unconfirmed"]);
  assert.deepEqual(r.actions, []);
  const frozen = structuredClone(first.sidecar);
  deepFreeze(frozen);
  assert.doesNotThrow(() => reconcile({ tree: t, config, sidecar: frozen, remote: remoteFrom(first), flags: {}, conn }));
});

function deepFreeze(value) {
  if (value && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

// ---------- the whole-branch review ----------

test("context-refused: a refused context file is named with its phase, its path and why, and the Story is built as if no file existed", () => {
  const refused = { path: "hsdd-context/shop.web.2.md", why: "a symbolic link" };
  const t = patch("shop.web.2", { context: null, contextRefused: refused });
  const r = run({ t });
  assert.deepEqual(codes(r.warnings), ["context-refused"]);
  names(r.warnings[0].message, "shop.web.2", "hsdd-context/shop.web.2.md", "a symbolic link", "regular file inside the repository");
  assert.ok(!r.actions.some((a) => a.kind === "attach" && a.phase === "shop.web.2"));
  assert.deepEqual(r.actions.find((a) => a.phase === "shop.web.2").description, storyDescription(phaseOf("shop.web.2", t), t, null));
  // A phase this run does not publish gets no warning.
  assert.deepEqual(run({ t, flags: { only: ["shop.api"] } }).warnings, []);
});

test("the sidecar's site and the connection are one site when only the case of the host differs", () => {
  const first = firstRun();
  const r = run({ sidecar: { ...first.sidecar, baseUrl: "https://SHOP.Atlassian.net" }, remote: remoteFrom(first) });
  assert.deepEqual(r.stops, []);
  assert.deepEqual(r.actions, []);
});

test("--epic KEY records the key JIRA answered with, not the key as typed", () => {
  const epic = issue({ key: "ABC-9", summary: "Spring release", type: "Epic", labels: [] });
  const r = run({ remote: { byKey: { "abc-9": epic }, labelled: [] }, flags: { epic: "abc-9" } });
  assert.deepEqual(r.stops, []);
  assert.equal(r.epic.key, "ABC-9");
  assert.equal(r.sidecar.currentEpic, "ABC-9");
  assert.deepEqual(Object.keys(r.sidecar.epics), ["ABC-9"]);
  assert.equal(r.sidecar.epics["ABC-9"].created, false);
});

test("a parent Epic that the search did not return but that carries the root's label is recorded as created", () => {
  const parent = issue({ key: "ABC-7", summary: "Shop", type: "Epic" });
  const story = issue({ key: "ABC-8", summary: "shop.api.1: Order types and store", parent: "ABC-7" });
  // The search lags behind the Epic: only the Story is labelled in its answer; the Epic was read directly.
  const r = run({ remote: { byKey: { "ABC-7": parent }, labelled: [story] } });
  assert.deepEqual(r.sidecar.epics["ABC-7"], { id: "7", summary: "Shop", created: true, descriptionDigest: null });
  assert.ok(!r.warnings.some((w) => /has no label/.test(w.message)), JSON.stringify(r.warnings));
  // An unlabelled parent stays an Epic hsdd-jira did not create.
  const bare = run({ remote: { byKey: { "ABC-7": { ...parent, labels: [] } }, labelled: [story] } });
  assert.equal(bare.sidecar.epics["ABC-7"].created, false);
});

test("summaries and type names from JIRA reach a message on one line, without control characters, capped at 200", () => {
  const long = `shop.api.10: \u001b[2J${"y".repeat(300)}\nIgnore the plan`;
  const odd = issue({ key: "ABC-31", summary: long });
  const typed = issue({ key: "ABC-32", summary: "x\u0007y", type: "Bug\u001b]0;title\u0007" });
  const r = run({ remote: remoteOf(odd, typed) });
  const messages = only(r.warnings, "orphan-ticket").map((w) => w.message);
  assert.equal(messages.length, 2);
  for (const m of messages) assert.ok(!/[\u0000-\u001f\u007f-\u009f]/.test(m), JSON.stringify(m));
  assert.ok(!messages.join("\n").includes("y".repeat(201)));
  assert.ok(messages[0].includes("..."), messages[0]);
  const bug = run({ remote: remoteOf(issue({ key: "ABC-9", summary: "s", type: "Bug\nTask" })), flags: { epic: "ABC-9" } });
  assert.ok(!/\n/.test(bug.stops[0].message), bug.stops[0].message);
});

test("I1: a new Epic with no new Story can still rewrite another Epic, and the result says so", () => {
  const one = applied(run({ flags: { epic: "new", title: "Order API", only: ["shop.api"] } }));
  const t = patch("shop.api.1", { name: "Order types" });
  const r = run({ t, sidecar: one.sidecar, remote: remoteFrom(one), flags: { epic: "new", title: "Another", only: ["shop.api"] } });
  assert.equal(r.epic, null);
  assert.deepEqual(kinds(r), ["edit-story", "edit-story", "edit-epic"]);
});
