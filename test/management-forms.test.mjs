// The checkpoint page reads a v0.19 progress report and execution plan into
// the model it reads from the same documents in the v0.18 form (spec v0.19
// section 6.2). test/fixtures/management-v19/ holds the fixture tree's
// documents of 2026-10-02 rewritten into the templates of hsdd-checkpoint.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { TREE } from "./helpers/plan-fixture.mjs";
import { V19, V19_FILES, extractV19 } from "./helpers/checkpoint-fixture.mjs";
import { toLines, sections, sectionName, tables, plain } from "../skills/hsdd-summary/scripts/md.mjs";
import { extractCheckpoint, parsePlan } from "../skills/hsdd-summary/scripts/extract-checkpoint.mjs";
import { crossCheckCheckpoint } from "../skills/hsdd-summary/scripts/checks-checkpoint.mjs";
import { planGraph } from "../skills/hsdd-summary/scripts/graph.mjs";

const old = extractCheckpoint(TREE, { specSha: "abc1234" });
const neu = extractV19();
const pick = (o, ks) => Object.fromEntries(ks.map((k) => [k, o[k]]));
const omit = (o, ks) => Object.fromEntries(Object.entries(o).filter(([k]) => !ks.includes(k)));
const strip = (x) => JSON.parse(JSON.stringify(x, (k, v) => (k === "line" || k === "group" || k === "body" ? undefined : v)));
const findingIds = (text) => text?.match(/\bF-\d+\b/g) ?? null;
const template = (name) => toLines(readFileSync(fileURLToPath(new URL(`../skills/hsdd-checkpoint/templates/${name}`, import.meta.url)), "utf8"));

// The exclusions of this test, and the only ones. Where the template words a
// text itself, the v0.19 fixture cannot carry the v0.18 fixture's words.
// Each function gives what is compared of that part for both forms: its
// ids, owners, lanes, ticks and finding links. The v0.19 words are pinned in
// the last tests of this file.
const MODE_UNSTATED_IN_V18 = new Set(["B-1", "F-1"]);
const EXCLUDED = {
  // "| {step-id} | {owner} 🤖 |": a v0.19 step always shows its run mode, and
  // the v0.18 fixture shows none for B-1 and F-1.
  step: (s) => (MODE_UNSTATED_IN_V18.has(s.id) ? omit(s, ["mode"]) : s),
  // "/{skill} {arguments}": a prompt is a skill command, so compared is that
  // a prompt is there. "**Why:** «...» ({F-ids})": the line ends with its
  // finding ids, so compared are those ids. The run mode as for a step.
  detail: (d) => ({ ...EXCLUDED.step(d), prompt: d.prompt !== null, why: findingIds(d.why) }),
  // "## Sync {id} · {name}, {date} (gating)" (title), and no "Why it gates"
  // line (why); "- [ ] {step-id} is done.", "- [ ] {D-id} is decided and
  // written in {artifact}." and "- **{lane}:** {step-ids} can start." (the
  // texts of Entry, Exit and Unblocks); "- (a) «...»" (a decision's options).
  sync: (s) => ({
    id: s.id,
    gating: s.gating,
    entry: s.entry.map((e) => e.checked),
    decisions: s.decisions.map((d) => pick(d, ["id", "question", "landsIn"])),
    exit: s.exit.map((e) => e.checked),
    unblocks: s.unblocks.map((u) => u.lane),
  }),
  // "| Sync {id} |": the name has no "(gating)". "| Weekly | {weekday} |
  // everyone | review of the newest plan |": a weekday where the v0.18
  // fixture has a date, and a fixed agenda.
  syncPoint: (p) => omit(p, p.id === "Weekly" ? ["name", "when", "agenda"] : ["name"]),
  // "| **Nodes** |", "| **Contracts** |", "| **External tracks** |": fixed
  // rows. Compared: the Nodes row, and one cell per lane in every row.
  ownership: (p) => ({ nodes: p.ownership.find((r) => r.label === "Nodes"), widths: [...new Set(p.ownership.map((r) => r.cells.length))] }),
  // "| Track | Owner | Status | Waits on | When the answer arrives | Phases
  // waiting |": fixed columns. Compared: the track ids.
  externalTracks: (p) => p.externalTracks.rows.map((r) => /\bE-\d+\b/.exec(r[0])?.[0]),
  // "| {week} ({date}) | {step-ids} |": a week and step ids only. Compared:
  // the lanes of the header and the cells per row.
  timeline: (p) => ({ header: p.timeline.header, widths: p.timeline.rows.map((r) => r.length) }),
  // "«write: one sentence ...»": the fixture writes a sentence; the v0.18
  // fixture starts it in lower case.
  read: (r) => r.charAt(0).toLowerCase() + r.slice(1),
  // "| Milestone | Gate | Not met yet |": no Movement column, only the unmet
  // items, and "{total} / {total}, reached" for the gate cell. Compared: the
  // id, name, date, fraction, whether it is reached, and the unmet count.
  milestone: (m) => ({ ...pick(m, ["id", "name", "date", "fraction", "reached"]), unmet: m.items.filter((i) => !i.met).length }),
  // The header: `Mode` for `Method`, `Date` for `Created`, and new values.
  // No header field is compared; the v0.19 header is pinned below.
};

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
  assert.deepEqual(strip(neu.plan.steps.map(EXCLUDED.step)), strip(old.plan.steps.map(EXCLUDED.step)));
  assert.deepEqual(strip(neu.plan.waivers), strip(old.plan.waivers));
  assert.deepEqual(neu.plan.lanes, old.plan.lanes);
});

test("the v0.19 plan gives the step details of the v0.18 plan", () => {
  assert.deepEqual(strip(neu.plan.details.map(EXCLUDED.detail)), strip(old.plan.details.map(EXCLUDED.detail)));
});

test("the v0.19 plan gives the syncs and sync points of the v0.18 plan", () => {
  assert.deepEqual(neu.plan.syncs.map(EXCLUDED.sync), old.plan.syncs.map(EXCLUDED.sync));
  assert.deepEqual(neu.plan.syncPoints.map(EXCLUDED.syncPoint), old.plan.syncPoints.map(EXCLUDED.syncPoint));
});

test("the v0.19 plan gives the ownership, external tracks and timeline of the v0.18 plan", () => {
  for (const k of ["ownership", "externalTracks", "timeline"]) assert.deepEqual(EXCLUDED[k](neu.plan), EXCLUDED[k](old.plan), k);
});

test("the v0.19 report gives the findings, blockers, read and gates of the v0.18 report", () => {
  assert.equal(EXCLUDED.read(neu.progress.read), EXCLUDED.read(old.progress.read));
  assert.deepEqual(neu.progress.findings.map((f) => pick(f, ["id", "severity", "area", "lead"])), old.progress.findings.map((f) => pick(f, ["id", "severity", "area", "lead"])));
  assert.deepEqual(neu.progress.blockers.map((b) => pick(b, ["rank", "lead", "findings", "steps"])), old.progress.blockers.map((b) => pick(b, ["rank", "lead", "findings", "steps"])));
  assert.deepEqual(neu.progress.milestones.map(EXCLUDED.milestone), old.progress.milestones.map(EXCLUDED.milestone));
});

test("the checks and the plan graph give the same result for both forms", () => {
  const [cn, co] = [crossCheckCheckpoint(neu), crossCheckCheckpoint(old)];
  assert.deepEqual(cn.findings, co.findings);
  assert.deepEqual(cn.computed, co.computed);
  // An error names the source line, which differs between the forms as every `line` does.
  const unlined = (errors) => errors.map((e) => e.replace(/\.md:\d+\)/g, ".md:N)"));
  assert.deepEqual(unlined(cn.errors), unlined(co.errors));
  assert.deepEqual(planGraph(neu), planGraph(old));
});

test("the v0.19 documents add no unparsed entry", () => {
  assert.deepEqual(neu.unparsed.map((u) => u.path), old.unparsed.map((u) => u.path));
  assert.deepEqual(parsePlan(toLines(readFileSync(join(V19, V19_FILES[1]), "utf8"))).skippedTables, []);
});

test("the v0.19 sections and Bottom line labels are the templates', in order", () => {
  const esc = (s) => s.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
  const names = (ls) => sections(ls, 2).map((s) => sectionName(s.title));
  // A heading with a slot, such as "Sync {id} · {name}, {date} (gating)", matches any value in the slot.
  const matches = (got, tpl) => {
    assert.equal(got.length, tpl.length, `${got} | ${tpl}`);
    tpl.forEach((t, i) => assert.match(got[i], new RegExp(`^${t.split(/\{[^}]*\}/).map(esc).join(".+")}$`)));
  };
  matches(neu.progress.sections, names(template("progress.md")));
  matches(neu.plan.sections, names(template("execution-plan.md")));
  const ls = template("progress.md");
  const bl = sections(ls, 2).find((s) => sectionName(s.title) === "Bottom line");
  const labels = tables(ls, bl.start, bl.end)[0].rows.map((r) => plain(r.cells[0]));
  assert.equal(labels.length, 10);
  assert.deepEqual(neu.progress.bottomLine.map((r) => r.label), labels);
});

test("the v0.19 words the template gives are read as written", () => {
  const p = neu.plan;
  assert.deepEqual(p.steps.filter((s) => MODE_UNSTATED_IN_V18.has(s.id)).map((s) => s.mode), ["delegate", "delegate"]);
  const d = new Map(p.details.map((x) => [x.id, x]));
  assert.equal(d.get("C-5").prompt, "/hsdd-reconcile session@v2: drop its provisional flag and report the phase ids it finalizes.");
  assert.equal(d.get("C-6").why, "A verification doc with no reviewer is a claim, not evidence. (F-5)");
  const a = p.syncs[0];
  assert.equal(a.title, "Sync A · session region, Mon Oct 5 (gating)");
  assert.equal(a.why, null);
  assert.equal(a.entry[0].text, "C-5 is done.");
  assert.equal(a.exit[0].text, "D-1 is decided and written in `spec/acme.md`.");
  assert.deepEqual(a.unblocks[0], { lane: "API lane", text: "B-1 can start." });
  assert.equal(a.decisions[0].text, "- (a) eu-west\n- (b) ap-southeast");
  assert.deepEqual(p.syncPoints.find((x) => x.id === "Weekly"), { id: "Weekly", name: "Weekly", when: "Friday", who: "everyone", agenda: "review of the newest plan" });
  assert.deepEqual(p.ownership.find((r) => r.label === "Contracts"), { label: "Contracts", cells: ["`auth-token`, `session`", "none", "none"] });
  assert.deepEqual(p.ownership.find((r) => r.label === "External tracks"), { label: "External tracks", cells: ["none", "none", "E-1"] });
  assert.deepEqual(p.timeline.rows[0], ["41 (Mon Oct 5)", "C-5, B-1", "F-1", "G-2"]);
  assert.deepEqual(p.currentState, ["3 of 6 phases are done.", "`api.1` and `api.2` closed since the plan of 2026-09-25."]);
  assert.equal(neu.progress.read, "The token service is half done, and the console waits on one open question.");
  const m2 = neu.progress.milestones.find((m) => !m.reached);
  assert.deepEqual(m2.items.filter((i) => !i.met).map((i) => i.text), ["`api.3`, waits on OQ1", "`console.2`, waits on `api.3`", "OQ1, waits on the infra team"]);
});
