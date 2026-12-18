import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TREE } from "./helpers/plan-fixture.mjs";
import { toLines } from "../skills/hsdd-summary/scripts/md.mjs";
import { extractCheckpoint, chainFiles, headerFields, parsePlan, parseAtlas, modeOf, lanesFor } from "../skills/hsdd-summary/scripts/extract-checkpoint.mjs";

const m = extractCheckpoint(TREE, { specSha: "abc1234" });

test("chain: newest first, both naming schemes, the atlas", () => {
  const c = chainFiles(TREE);
  assert.deepEqual(c.progress.map((f) => f.slice(16)), ["2026-10-02-progress.md", "2026-09-25-progress.md", "2026-09-18-progress.md"]);
  assert.equal(c.plans[0], "hsdd/management/2026-10-02-execution-plan.md");
  assert.equal(c.atlas, "hsdd/management/atlas.md");
  assert.equal(m.project.date, "2026-10-02");
});

test("header lines with several fields separated by middots", () => {
  const h = headerFields(toLines("# T\n\n**Date:** 2026-10-02 · **Supersedes:** [a](a.md)\n**Method:** full pass\n\n## Bottom line"));
  assert.deepEqual(h, { Date: "2026-10-02", Supersedes: "[a](a.md)", Method: "full pass" });
});

test("a list header gives the fields of a paragraph header", () => {
  const h = headerFields(toLines("# T\n\n- **Date:** 2026-10-02\n- **Supersedes:** [a](a.md)\n- **Repo baselines:**\n  - `api@abc1234` (branch `main`)\n  - `web@def5678` (branch `main`)\n- **Mode:** full\n\n## Bottom line"));
  assert.deepEqual(h, { Date: "2026-10-02", Supersedes: "[a](a.md)", "Repo baselines": "`api@abc1234` (branch `main`) · `web@def5678` (branch `main`)", Mode: "full" });
});

test("a paragraph header that hsdd-seal extended with a list item is read whole", () => {
  const h = headerFields(toLines("# T\n\n**Date:** 2026-09-01 · **Audience:** stakeholders\n**Campaign:** 2.4\n\n- **Sealed:** 2026-11-03\n\n## Milestones"));
  assert.deepEqual(h, { Date: "2026-09-01", Audience: "stakeholders", Campaign: "2.4", Sealed: "2026-11-03" });
});

test("the atlas table of v0.19 is read: Phases is the live count, Phases minus Done is what remains", () => {
  const rows = parseAtlas(toLines("| Node | Phases | Done | In progress | Planned | Waiting |\n|---|---:|---:|---:|---:|---:|\n| `acme.api` | 3 | 2 | 0 | 0 | 1 |\n| **Total** | **3** | **2** | **0** | **0** | **1** |"));
  assert.deepEqual(rows.map((r) => [r.node, r.live, r.done, r.warn]), [["acme.api", 3, 2, false]]);
  assert.equal(rows[0].remaining, "1");
});

test("a v0.19 atlas row with no number in Phases has nothing as what remains, not NaN", () => {
  const rows = parseAtlas(toLines("| Node | Phases | Done | In progress | Planned | Waiting |\n|---|---:|---:|---:|---:|---:|\n| `acme.ops` | n/a | 0 | 0 | 0 | 0 |"));
  assert.equal(rows[0].remaining, "");
});

test("a blank line between a header field and its nested items keeps the items in the field", () => {
  const h = headerFields(toLines("# T\n\n- **Repo baselines:**\n\n  - `api@abc1234` (branch `main`)\n  - `web@def5678` (branch `main`)\n- **Mode:** full\n\n## Bottom line"));
  assert.deepEqual(h, { "Repo baselines": "`api@abc1234` (branch `main`) · `web@def5678` (branch `main`)", Mode: "full" });
});

test("a header list may use the * marker, for its fields and for nested items", () => {
  const h = headerFields(toLines("# T\n\n* **Generated:** 2026-10-02\n* **Baselines:**\n  * `api@abc1234` (branch `main`)\n  * `web@def5678` (branch `main`)\n\n## The tree"));
  assert.deepEqual(h, { Generated: "2026-10-02", Baselines: "`api@abc1234` (branch `main`) · `web@def5678` (branch `main`)" });
});

test("a waiver table with both a Disposition and a Reason column is read from Disposition", () => {
  const p = parsePlan(toLines("## Step tables\n\n### Waived\n\n| Finding | Disposition | Reason |\n|---|---|---|\n| F-5 | Closed by C-6. | The reviewer signed. |"));
  assert.deepEqual(p.waivers.map((w) => [w.finding, w.text]), [["F-5", "Closed by C-6."]]);
});

test("a waiver table with a Reason column and no Disposition column is read from Reason", () => {
  const p = parsePlan(toLines("## Step tables\n\n### Waived\n\n| Finding | Reason |\n|---|---|\n| F-5 | The reviewer signed. |"));
  assert.deepEqual(p.waivers.map((w) => [w.finding, w.text]), [["F-5", "The reviewer signed."]]);
});

test("progress: bottom line, the read, gates with items, trigger arms", () => {
  const p = m.progress;
  assert.equal(p.bottomLine.length, 4);
  assert.equal(p.bottomLine[3].label, "Calendar outlook");
  assert.match(p.read, /^the token service is half done/);
  assert.deepEqual(p.milestones.map((x) => [x.id, x.name, x.date, x.fraction, x.reached, x.items.length]), [
    ["M1", "sign-in works on staging", "Fri Oct 2", [3, 3], true, 3],
    ["M2", "merchants see their outlets", "Fri Oct 16", [1, 4], false, 4],
  ]);
  assert.deepEqual(p.milestones[1].items[1], { met: false, text: "session store (`api.3`)" });
  assert.deepEqual(p.trigger.map((t) => t.lead), ["Gate arm: DID NOT FIRE", "Disposition: none"]);
});

test("progress: blockers link findings and steps; findings carry severity and lead", () => {
  assert.deepEqual(m.progress.blockers.map((b) => [b.rank, b.findings, b.steps]), [[1, ["F-3"], ["G-2"]], [2, ["F-4"], ["C-5"]]]);
  assert.deepEqual(m.progress.findings.map((f) => [f.id, f.severity, f.lead]), [
    ["F-3", "High", "OQ1 has no owner"], ["F-4", "Medium", "session@v2 is still provisional"],
    ["F-5", "Low", "One verification doc has no reviewer"], ["F-6", "Low", "A stale branch remains"],
  ]);
});

test("plan: lanes, ownership, sync with entry, decisions (wrapped bold), exit, unblocks", () => {
  const p = m.plan;
  assert.deepEqual(p.lanes.map((l) => l.key), ["API", "Web", "Operator"]);
  const a = p.syncs[0];
  assert.equal(a.id, "A");
  assert.equal(a.gating, true);
  assert.deepEqual(a.entry.map((e) => e.checked), [false, true]);
  assert.deepEqual(a.decisions.map((d) => [d.id, d.question]), [["D-1", "Which region hosts the sessions?"], ["D-2", "Does api.3 split into two phases?"]]);
  assert.match(a.decisions[0].landsIn, /^OQ1's row/);
  assert.deepEqual(a.unblocks.map((u) => u.lane), ["API lane", "Web lane", "Operator"]);
  assert.deepEqual(p.syncPoints.map((x) => x.id), ["A", "Weekly"]);
});

test("plan: steps from every step table, modes, lanes, ticks, waivers", () => {
  assert.deepEqual(m.plan.steps.map((s) => [s.id, s.mode, s.lanes.join("+"), s.done]), [
    ["C-5", "delegate", "API", false], ["C-6", "human", "", true], ["G-2", "interactive", "Operator", false],
    ["B-1", null, "API", false], ["F-1", null, "Web", false],
  ]);
  assert.deepEqual(m.plan.waivers.map((w) => w.finding), ["F-5"]);
});

test("plan: step details, prompt or briefing", () => {
  const d = new Map(m.plan.details.map((x) => [x.id, x]));
  assert.match(d.get("C-5").prompt, /^In the acme repo, run hsdd-reconcile/);
  assert.match(d.get("C-5").validate, /phase_ids: final/);
  assert.match(d.get("C-6").why, /^a verification doc with no reviewer/);
  assert.deepEqual(d.get("C-6").do.map((x) => x.checked), [true]);
  assert.match(d.get("C-6").doneWhen, /Reviewer line is filled/);
  assert.equal(d.get("C-6").mode, "human");
  assert.equal(d.get("C-6").owner, "both");
});

test("an older plan: bold-label parts, a table agenda, lanes from owners", () => {
  const p = parsePlan(toLines([
    "## Ownership split", "", "Unchanged.", "", "## Sync Z - Mon (gating)", "", "**Entry**", "", "- [ ] C-4 done.", "",
    "**Agenda**", "", "| ID | Decision | Live options | Lands in |", "|---|---|---|---|", "| **D-0** | **Expiry?** | 12h or 24h | ADR-001 |", "",
    "**Exit.** Discharged when D-0 is answered.", "", "**Unblocks:** API starts C-5.", "",
    "## Step tables", "", "| ID | Owner | Action | Depends | ☐ |", "|---|---|---|---|---|", "| C-4 | API | Fix. | none | ☐ |", "| C-5 | both | Run. | Sync Z | ☐ |",
    "", "## Step details", "", "### C-4 \u2014 fix the test (API)", "", "*Validate:* passes.",
  ].join("\n")));
  assert.deepEqual(p.syncs[0].decisions.map((d) => [d.id, d.question, d.landsIn]), [["D-0", "Expiry?", "ADR-001"]]);
  assert.deepEqual(p.syncs[0].unblocks, [{ lane: null, text: "API starts C-5." }]);
  assert.deepEqual(p.lanes.map((l) => l.key), ["API"]);
  assert.deepEqual(p.steps.map((s) => s.lanes), [["API"], []]);
  assert.equal(p.details[0].id, "C-4");
  assert.equal(p.details[0].title, "fix the test");
});

// A plan that hsdd-auto started names its decisions by the letter of the sync, and a later plan keeps that form.
test("an Agenda's decisions are read whatever the letter of their id: A-1 in Sync A, B-2 in Sync B", () => {
  const p = parsePlan(toLines([
    "## Sync A · region, Mon (gating)", "", "### Agenda", "",
    "**A-1 · Which region hosts the sessions?** (F-3)", "", "- (a) eu-west", "- (b) ap-southeast", "", "**Lands in:** ADR-002.", "",
    "## Sync B · rollout, Thu (gating)", "", "### Agenda", "",
    "**B-2 · Does the rollout wait for the audit?**", "", "- (a) yes", "- (b) no", "", "**Lands in:** the phase plan.", "",
    "## Step tables", "", "| ID | Owner | Action | Depends | ☐ |", "|---|---|---|---|---|",
    "| C-2 | API | Record the region. | Sync A (A-1) | ☐ |", "| C-3 | API | Start the rollout. | B-2, C-2 | ☐ |",
  ].join("\n")));
  assert.deepEqual(p.syncs.map((s) => [s.id, s.decisions.map((d) => [d.id, d.question, d.landsIn])]), [
    ["A", [["A-1", "Which region hosts the sessions?", "ADR-002."]]],
    ["B", [["B-2", "Does the rollout wait for the audit?", "the phase plan."]]],
  ]);
  assert.equal(p.syncs[0].decisions[0].text, "(F-3)\n\n- (a) eu-west\n- (b) ap-southeast");
  assert.deepEqual(p.steps.map((s) => s.id), ["C-2", "C-3"]);
});

test("atlas rows resolve short node names; the total row is skipped", () => {
  assert.deepEqual(m.atlas.map((a) => [a.node, a.done, a.live, a.warn]), [["acme.api", 2, 3, false], ["acme.web.console", 1, 3, true], ["acme.ops", 0, 0, false]]);
});

test("history: findings and gates per report, open and done per plan", () => {
  assert.deepEqual(m.history.progress.map((h) => h.findings), [["F-3", "F-4", "F-5", "F-6"], ["F-3", "F-4"], ["F-1", "F-2", "F-3"]]);
  assert.deepEqual(m.history.progress[1].gates, { M1: [2, 3], M2: [1, 4] });
  assert.deepEqual(m.history.plans.map((h) => h.open), [["C-5", "G-2", "B-1", "F-1"], ["C-4", "C-5"], ["C-5"]]);
});

test("unparsed: only the step whose owner names no lane", () => {
  assert.deepEqual(m.unparsed.map((u) => u.path), ["/plan/steps/1/lanes"]);
  assert.match(m.unparsed[0].reason, /owner "both" names no lane/);
});

test("ids cover steps, findings, decisions, tracks, phases and short node names", () => {
  for (const id of ["C-5", "F-3", "D-1", "E-1", "api.3", "acme.api.3", "web.console"]) assert.ok(m.ids.includes(id), id);
});

test("modeOf and lanesFor", () => {
  assert.equal(modeOf("BE \u{1F916}"), "delegate");
  assert.equal(modeOf("BE"), null);
  const lanes = [{ key: "FE" }, { key: "BE" }, { key: "Operator" }];
  assert.deepEqual(lanesFor("BE+FE", lanes), ["FE", "BE"]);
  assert.deepEqual(lanesFor("operator \u{1F91D}", lanes), ["Operator"]);
  assert.deepEqual(lanesFor("both", lanes), []);
});

// Runs the extractor on a throwaway copy of the fixture after one edit.
function withEdit(edit) {
  const dir = mkdtempSync(join(tmpdir(), "hsdd-cp-"));
  try {
    cpSync(TREE, dir, { recursive: true });
    edit(dir);
    return extractCheckpoint(dir, {});
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const MGMT = "hsdd/management";

test("unparsed chain: a progress report the chain does not read is reported under /history", () => {
  const x = withEdit((d) => writeFileSync(join(d, MGMT, "2026-9-25-progress.md"), readFileSync(join(d, MGMT, "2026-09-25-progress.md"))));
  assert.ok(x.unparsed.some((u) => u.path === "/history" && u.file === `${MGMT}/2026-9-25-progress.md`), JSON.stringify(x.unparsed));
});

test("unparsed chain: two progress reports on one date are reported under /history", () => {
  const x = withEdit((d) => writeFileSync(join(d, MGMT, "2026-10-02-hsdd-progress.md"), readFileSync(join(d, MGMT, "2026-10-02-progress.md"))));
  const u = x.unparsed.find((e) => e.path === "/history" && e.file === `${MGMT}/2026-10-02-hsdd-progress.md`);
  assert.ok(u, JSON.stringify(x.unparsed));
  assert.match(u.reason, /share the date 2026-10-02/);
});

test("unparsed progress: a removed Findings register heading is reported at /progress/findings", () => {
  const x = withEdit((d) => {
    const p = join(d, MGMT, "2026-10-02-progress.md");
    writeFileSync(p, readFileSync(p, "utf8").split("\n").filter((l) => !/^## Findings register/.test(l)).join("\n"));
  });
  assert.ok(x.unparsed.some((u) => u.path === "/progress/findings" && u.file === `${MGMT}/2026-10-02-progress.md`), JSON.stringify(x.unparsed));
});

test("unparsed progress: a Findings register renamed to another heading is reported at /progress/findings", () => {
  const x = withEdit((d) => {
    const p = join(d, MGMT, "2026-10-02-progress.md");
    writeFileSync(p, readFileSync(p, "utf8").replace(/^## Findings register/m, "## New findings"));
  });
  assert.ok(x.unparsed.some((u) => u.path === "/progress/findings" && u.file === `${MGMT}/2026-10-02-progress.md`), JSON.stringify(x.unparsed));
});

test("unparsed plan: renaming every Owner header reports the missing column and the empty step list", () => {
  const x = withEdit((d) => {
    const p = join(d, MGMT, "2026-10-02-execution-plan.md");
    writeFileSync(p, readFileSync(p, "utf8").replaceAll("| Owner |", "| Who |"));
  });
  assert.ok(x.unparsed.some((u) => u.path === "/plan/steps" && /no Owner column/.test(u.reason)), JSON.stringify(x.unparsed));
  assert.ok(x.unparsed.some((u) => u.path === "/plan/steps" && /no step table/.test(u.reason)), JSON.stringify(x.unparsed));
});
