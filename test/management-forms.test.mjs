// The checkpoint page reads a v0.19 progress report and execution plan into
// the model it reads from the same documents in the v0.18 form (spec v0.19
// section 6.2). test/fixtures/management-v19/ holds the fixture tree's
// documents of 2026-10-02 rewritten into the templates of hsdd-checkpoint.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, cpSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { TREE } from "./helpers/plan-fixture.mjs";
import { toLines } from "../skills/hsdd-summary/scripts/md.mjs";
import { extractCheckpoint, parsePlan } from "../skills/hsdd-summary/scripts/extract-checkpoint.mjs";

const V19 = fileURLToPath(new URL("./fixtures/management-v19/", import.meta.url));
const FILES = ["2026-10-02-progress.md", "2026-10-02-execution-plan.md"];

// The fixture tree with its two newest management files in the v0.19 form.
function extractV19() {
  const dir = mkdtempSync(join(tmpdir(), "hsdd-forms-"));
  try {
    cpSync(TREE, dir, { recursive: true });
    for (const f of FILES) cpSync(join(V19, f), join(dir, "hsdd/management", f));
    return extractCheckpoint(dir, { specSha: "abc1234" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const old = extractCheckpoint(TREE, { specSha: "abc1234" });
const neu = extractV19();
const pick = (o, ks) => Object.fromEntries(ks.map((k) => [k, o[k]]));
const strip = (x) => JSON.parse(JSON.stringify(x, (k, v) => (k === "line" || k === "group" || k === "body" ? undefined : v)));

// The template words some text itself, so the v0.19 fixture cannot carry the
// v0.18 fixture's words there. For those parts the tests compare what the
// parser takes from them (ids, lanes, ticks, finding links) and not the words:
// - every step states its run mode, and the v0.18 fixture states none for B-1 and F-1;
// - a prompt is a skill command, and a Why line ends with its finding ids;
// - a sync heading has a name, the section has no "Why it gates" line, and
//   its Entry, Exit and Unblocks lines and its decision options have a fixed form;
// - the Ownership split has fixed rows, External tracks fixed columns, and a
//   Timeline cell holds step ids only.
const UNSTATED_MODE = new Set(["B-1", "F-1"]);
const stated = (x) => (UNSTATED_MODE.has(x.id) ? { ...x, mode: "delegate" } : x);

test("the v0.19 headers are read from their lists", () => {
  assert.deepEqual(neu.progress.header, {
    Date: "2026-10-02",
    Supersedes: "[2026-09-25-progress.md](2026-09-25-progress.md)",
    Mode: "full",
    "Repo baselines": "`hsdd@abc1234` (branch `main`) · `acme-web@def5678` (branch `main`)",
    "Companion docs": "[2026-10-02-execution-plan.md](2026-10-02-execution-plan.md) · [atlas.md](atlas.md)",
  });
  assert.deepEqual(Object.keys(neu.plan.header), ["Date", "Supersedes", "Repo baselines", "Companion docs"]);
  assert.equal(neu.plan.header["Repo baselines"], "`hsdd@abc1234` (branch `main`)");
});

test("the v0.19 plan gives the steps, waivers and lanes of the v0.18 plan", () => {
  assert.deepEqual(strip(neu.plan.steps), strip(old.plan.steps.map(stated)));
  assert.deepEqual(strip(neu.plan.waivers), strip(old.plan.waivers));
  assert.deepEqual(neu.plan.lanes, old.plan.lanes);
});

test("the v0.19 plan gives the step details of the v0.18 plan", () => {
  const view = (d) => ({ ...strip(d), prompt: d.prompt !== null, why: d.why?.match(/\bF-\d+\b/g) ?? null });
  assert.deepEqual(neu.plan.details.map(view), old.plan.details.map(stated).map(view));
});

test("the v0.19 plan gives the syncs of the v0.18 plan: ids, ticks, decisions and the lanes they unblock", () => {
  const view = (s) => ({
    id: s.id,
    gating: s.gating,
    entry: s.entry.map((e) => e.checked),
    decisions: s.decisions.map((d) => pick(d, ["id", "question", "landsIn"])),
    exit: s.exit.map((e) => e.checked),
    unblocks: s.unblocks.map((u) => u.lane),
  });
  assert.deepEqual(neu.plan.syncs.map(view), old.plan.syncs.map(view));
  assert.deepEqual(neu.plan.syncPoints.map((p) => p.id), old.plan.syncPoints.map((p) => p.id));
});

test("the v0.19 plan gives the ownership, external tracks and timeline of the v0.18 plan", () => {
  const nodes = (p) => p.ownership.find((r) => r.label === "Nodes");
  assert.deepEqual(nodes(neu.plan), nodes(old.plan));
  assert.ok(neu.plan.ownership.every((r) => r.cells.length === neu.plan.lanes.length));
  const tracks = (p) => p.externalTracks.rows.map((r) => /\bE-\d+\b/.exec(r[0])?.[0]);
  assert.deepEqual(tracks(neu.plan), tracks(old.plan));
  assert.deepEqual(neu.plan.timeline.header, old.plan.timeline.header);
  assert.deepEqual(neu.plan.timeline.rows.map((r) => r.length), old.plan.timeline.rows.map((r) => r.length));
});

test("the v0.19 report gives the findings, blockers, read and gates of the v0.18 report", () => {
  assert.equal(neu.progress.read, old.progress.read);
  assert.deepEqual(neu.progress.findings.map((f) => pick(f, ["id", "severity", "area", "lead"])), old.progress.findings.map((f) => pick(f, ["id", "severity", "area", "lead"])));
  assert.deepEqual(neu.progress.blockers.map((b) => pick(b, ["rank", "lead", "findings", "steps"])), old.progress.blockers.map((b) => pick(b, ["rank", "lead", "findings", "steps"])));
  assert.deepEqual(neu.progress.milestones.map((m) => pick(m, ["id", "name", "date", "fraction", "reached"])), old.progress.milestones.map((m) => pick(m, ["id", "name", "date", "fraction", "reached"])));
  assert.deepEqual(neu.progress.milestones.map((m) => m.items.filter((i) => !i.met).length), old.progress.milestones.map((m) => m.items.filter((i) => !i.met).length));
});

test("the v0.19 documents add no unparsed entry", () => {
  assert.deepEqual(neu.unparsed.map((u) => u.path), old.unparsed.map((u) => u.path));
  assert.deepEqual(parsePlan(toLines(readFileSync(join(V19, FILES[1]), "utf8"))).skippedTables, []);
});
