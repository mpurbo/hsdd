import { test } from "node:test";
import assert from "node:assert/strict";
import { completedCheckpoint, checkpointPage, extractV19 } from "./helpers/checkpoint-fixture.mjs";
import { renderCheckpoint, CHECKPOINT_AUDIENCES, HISTORY as VIEW_HISTORY } from "../skills/hsdd-summary/scripts/views-checkpoint.mjs";
import { HISTORY } from "../skills/hsdd-summary/scripts/extract-checkpoint.mjs";
import { namesId } from "../skills/hsdd-summary/scripts/prose.mjs";
import { renderBlocks } from "../skills/hsdd-summary/scripts/views-core.mjs";

const model = completedCheckpoint();
const page = checkpointPage(model);

function routes(m) {
  return [
    { view: "top" }, { view: "findings" }, { view: "status" },
    ...m.plan.syncs.map((s) => ({ view: "sync", id: s.id })),
    ...m.plan.lanes.map((l) => ({ view: "lane", id: l.key })),
    ...m.plan.steps.map((s) => ({ view: "step", id: s.id })),
    ...m.progress.findings.map((f) => ({ view: "finding", id: f.id })),
    ...m.progress.milestones.map((x) => ({ view: "milestone", id: x.id })),
    ...m.tree.map((n) => ({ view: "status", id: n.id })),
  ];
}

function visibleText(v) {
  const diagram = v.diagrams.flatMap((d) => [...d.spec.nodes.flatMap((n) => [n.label, n.sub]), ...d.spec.edges.map((e) => e.label), ...d.spec.legend.map((l) => l.text)]);
  return [v.title, ...v.crumbs.map((c) => c.label), v.body.replace(/<[^>]*>/g, " "), ...diagram].join("\n").replace(/&[a-z#0-9]+;/g, " ");
}

test("every route renders for every audience", () => {
  for (const audience of CHECKPOINT_AUDIENCES) for (const r of routes(model)) {
    const v = renderCheckpoint(page, { audience, ...r });
    assert.ok(v.title && v.body, `${audience} ${r.view} ${r.id ?? ""}`);
  }
});

test("the stakeholder never sees an id", () => {
  for (const r of routes(model)) {
    const text = visibleText(renderCheckpoint(page, { audience: "stakeholder", ...r }));
    assert.equal(namesId(text, model.ids), null, `${r.view} ${r.id ?? ""}: ${namesId(text, model.ids)}`);
  }
});

test("lead top: the read, tiles, gates with movement, syncs, the plan graph, blockers, delta, integrity", () => {
  const v = renderCheckpoint(page, { audience: "lead", view: "top" });
  assert.match(v.body, /the token service is half done/);
  assert.match(v.body, /class="tile"/);
  assert.match(v.body, /move-up/);
  assert.match(v.body, /Sync A \(gating\)/);
  assert.equal(v.diagrams[0].id, "plan");
  assert.deepEqual(v.diagrams[0].spec.nodes.map((n) => n.id).sort(), ["step:B-1", "step:C-5", "step:C-6", "step:F-1", "step:G-2", "sync:A"]);
  assert.match(v.body, /OQ1 is still open/);
  assert.match(v.body, /1 step carried into this plan, 1 step no longer in it/);
  assert.match(v.body, /F-6 has no plan step and no waiver/);
  assert.match(v.body, /3 reports running/);
});

test("executor: lane cards, then a lane's steps in order with the prompts in full", () => {
  assert.match(renderCheckpoint(page, { audience: "executor", view: "top" }).body, /API lane/);
  const lane = renderCheckpoint(page, { audience: "executor", view: "lane", id: "API" }).body;
  assert.ok(lane.indexOf("C-5") < lane.indexOf("B-1"), "C-5 runs before B-1");
  assert.match(lane, /data-copy/);
  assert.match(lane, /run hsdd-reconcile for session@v2/);
  assert.doesNotMatch(renderCheckpoint(page, { audience: "lead", view: "lane", id: "API" }).body, /data-copy/);
});

test("sync view: entry, decisions with where they land, exit, unblocks, waiting steps", () => {
  const b = renderCheckpoint(page, { audience: "lead", view: "sync", id: "A" }).body;
  for (const s of ["D-1 · Which region hosts the sessions?", "Lands in:", "Steps waiting on this sync", "API lane:"]) assert.ok(b.includes(s), s);
});

test("finding view: age with earlier reports, where it lands; an orphan says so", () => {
  assert.match(renderCheckpoint(page, { audience: "lead", view: "finding", id: "F-3" }).body, /In 3 consecutive registers/);
  assert.match(renderCheckpoint(page, { audience: "lead", view: "finding", id: "F-6" }).body, /No step and no waiver/);
});

test("status: the atlas on the node tree; a flagged count shows", () => {
  const v = renderCheckpoint(page, { audience: "lead", view: "status" });
  const web = v.diagrams[0].spec.nodes.find((n) => n.id === "acme.web");
  assert.equal(web.role, "status-contingent");
  assert.equal(v.diagrams[0].spec.nodes.find((n) => n.id === "acme.api").sub, "2 of 3 phases done");
});

test("stakeholder top: verdict, safe rows only, milestones in plain words, what could slip", () => {
  const b = renderCheckpoint(page, { audience: "stakeholder", view: "top" }).body;
  assert.match(b, /The first milestone landed on time/);
  assert.match(b, /Calendar outlook/);
  assert.doesNotMatch(b, /Remaining/);
  assert.match(b, /What could slip/);
});

test("milestone ids are ids; the stakeholder reads the milestone's name in their place", () => {
  for (const id of ["M1", "M2"]) assert.ok(model.ids.includes(id), id);
  const b = renderCheckpoint(page, { audience: "stakeholder", view: "top" }).body;
  assert.match(b, /<dt>Calendar outlook<\/dt><dd>merchants see their outlets on Fri Oct 16 is <strong>reachable<\/strong><\/dd>/);
  assert.doesNotMatch(b, /\bM2\b/);
  assert.match(renderCheckpoint(page, { audience: "lead", view: "top" }).body, /M2 on Fri Oct 16/);
});

test("a milestone with no name reads as a milestone to the stakeholder", () => {
  const m = completedCheckpoint();
  m.progress.milestones[1].name = "";
  const p = checkpointPage(m);
  const top = renderCheckpoint(p, { audience: "stakeholder", view: "top" });
  assert.match(top.body, /<strong>a milestone<\/strong>/);
  assert.match(top.body, /<dt>Calendar outlook<\/dt><dd>a milestone on Fri Oct 16/);
  const one = renderCheckpoint(p, { audience: "stakeholder", view: "milestone", id: "M2" });
  assert.equal(one.title, "A milestone");
  for (const v of [top, one]) assert.equal(namesId(visibleText(v), m.ids), null);
});

test("lead-only views fall back to the stakeholder top; unknown ids fall back too", () => {
  assert.equal(renderCheckpoint(page, { audience: "stakeholder", view: "step", id: "C-5" }).title, "Progress on 2026-10-02");
  assert.equal(renderCheckpoint(page, { audience: "lead", view: "step", id: "Z-9" }).title, "Checkpoint 2026-10-02");
});

test("hostile text in the documents is escaped", () => {
  const m = completedCheckpoint();
  m.progress.findings[0].text = "<img src=x onerror=alert(1)>";
  m.plan.details[0].body.push({ type: "code", lang: "", text: "</code></pre><script>x()</script>" });
  const p = checkpointPage(m);
  for (const r of [{ view: "finding", id: "F-3" }, { view: "step", id: "C-5" }]) {
    assert.doesNotMatch(renderCheckpoint(p, { audience: "lead", ...r }).body, /<img|<script/);
  }
});

const extraStep = (id, lane, depends) => ({ id, owner: lane, mode: "delegate", lanes: [lane], action: `Do ${id}.`, depends, findings: [], done: false, group: "Z · bulk", line: 900 });

test("a plan graph too big to draw says so and keeps one diagram", () => {
  const m = completedCheckpoint();
  for (let i = 1; i <= 25; i++) m.plan.steps.push(extraStep(`Z-${i}`, "API", "none"));
  const v = renderCheckpoint(checkpointPage(m), { audience: "lead", view: "top" });
  assert.match(v.body, /are too many to draw one by one/);
  assert.equal(v.diagrams.length, 1);
});

test("a plan graph too big even when grouped lists its steps in order", () => {
  const m = completedCheckpoint();
  for (let i = 1; i <= 30; i++) m.plan.steps.push(extraStep(`Z-${i}`, "API", i === 1 ? "none" : `Z-${i - 1}`));
  const v = renderCheckpoint(checkpointPage(m), { audience: "lead", view: "top" });
  assert.equal(v.diagrams.find((d) => d.id === "plan"), undefined);
  assert.match(v.body, /too many to draw even when grouped/);
  assert.match(v.body, /Order of work/);
});

test("a status view with more children than fit draws a list, not a diagram", () => {
  const m = completedCheckpoint();
  const root = m.project.root;
  const rootNode = m.tree.find((n) => n.id === root);
  for (let k = 1; k <= 13; k++) {
    const id = `${root}.k${k}`;
    m.tree.push({ id, name: `Part ${k}`, parent: root, children: [], kind: "leaf-parent", status: "active" });
    rootNode.children.push(id);
  }
  const lead = renderCheckpoint(checkpointPage(m), { audience: "lead", view: "status" });
  assert.deepEqual(lead.diagrams, []);
  assert.match(lead.body, /16 children are too many to draw/);
  const stake = renderCheckpoint(checkpointPage(m), { audience: "stakeholder", view: "status" });
  assert.deepEqual(stake.diagrams, []);
  assert.match(stake.body, /16 parts are too many to draw as one picture/);
  assert.equal(namesId(visibleText(stake), m.ids), null);
});

test("an age at the history cap reads as capped", () => {
  assert.equal(VIEW_HISTORY, HISTORY);
  const m = completedCheckpoint();
  const step = m.plan.steps.find((x) => x.done !== true).id;
  const [p0] = m.history.progress;
  const [q0] = m.history.plans;
  const day = (i) => `2026-08-${String(i + 1).padStart(2, "0")}`;
  m.history.progress = [p0, ...Array.from({ length: HISTORY - 1 }, (_, i) => ({ ...p0, file: `hsdd/management/${day(i)}-progress.md` }))];
  m.history.plans = [q0, ...Array.from({ length: HISTORY - 1 }, (_, i) => ({ ...q0, file: `hsdd/management/${day(i)}-execution-plan.md` }))];
  const p = checkpointPage(m);
  assert.equal(p.computed.ages["F-3"], HISTORY);
  assert.equal(p.computed.stepAges[step], HISTORY);
  assert.match(renderCheckpoint(p, { audience: "lead", view: "top" }).body, /8\+ reports running/);
  assert.match(renderCheckpoint(p, { audience: "lead", view: "finding", id: "F-3" }).body, /In 8\+ consecutive registers/);
  assert.match(renderCheckpoint(p, { audience: "lead", view: "findings" }).body, /<td>8\+<\/td>/);
  assert.match(renderCheckpoint(p, { audience: "lead", view: "step", id: step }).body, /open in 8\+ plans/);
  assert.match(renderCheckpoint(page, { audience: "lead", view: "top" }).body, /3 reports running/);
});

// The same pages from the fixture tree's documents in the v0.19 form.
const pageV19 = checkpointPage(completedCheckpoint(extractV19()));
const decisionCards = (body) => [...body.matchAll(/<article class="card decision">([\s\S]*?)<\/article>/g)].map((x) => x[1]);

test("sync view, v0.19: a decision's options are a list, one item per option", () => {
  const cards = decisionCards(renderCheckpoint(pageV19, { audience: "lead", view: "sync", id: "A" }).body);
  assert.equal(cards.length, 2);
  for (const c of cards) {
    assert.equal(c.match(/<li>/g)?.length, 2, c);
    assert.doesNotMatch(c, /<p>- \(a\)/);
  }
  assert.match(cards[0], /<ul><li>\(a\) eu-west<\/li><li>\(b\) ap-southeast<\/li><\/ul>/);
});

test("sync view, v0.18: a decision's text is paragraphs, as before", () => {
  const cards = decisionCards(renderCheckpoint(page, { audience: "lead", view: "sync", id: "A" }).body);
  const decisions = model.plan.syncs.find((s) => s.id === "A").decisions;
  assert.equal(cards.length, decisions.length);
  decisions.forEach((d, i) => {
    assert.ok(cards[i].includes(renderBlocks(d.text.split(/\n\n/).map((t) => ({ type: "p", text: t }))).s), d.id);
    assert.doesNotMatch(cards[i], /<li>/);
  });
});

test("milestone view: a reached milestone with no items says every gate item is met", () => {
  const b = renderCheckpoint(pageV19, { audience: "lead", view: "milestone", id: "M1" }).body;
  assert.match(b, /<p>Every gate item is met\.<\/p>/);
  assert.doesNotMatch(b, /3 \/ 3, reached/);
});

test("milestone view: a milestone that is not reached and has no items shows its row from the report", () => {
  const m = completedCheckpoint();
  m.progress.milestones[1].items = [];
  const b = renderCheckpoint(checkpointPage(m), { audience: "lead", view: "milestone", id: "M2" }).body;
  assert.doesNotMatch(b, /Every gate item is met/);
  assert.ok(b.includes("merchants see their outlets"), b);
  assert.match(b, /1 \/ 4/);
  assert.match(renderCheckpoint(page, { audience: "lead", view: "milestone", id: "M1" }).body, /Gate items/);
});
