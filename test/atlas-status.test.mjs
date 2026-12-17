import { test } from "node:test";
import assert from "node:assert/strict";
import { atlasRepo, dropRepo, STATE } from "./helpers/atlas-fixture.mjs";
import { readInput } from "../skills/hsdd-checkpoint/scripts/lib/read.mjs";
import { atlasView, phaseStatus } from "../skills/hsdd-checkpoint/scripts/lib/status.mjs";

const ev = (o = {}) => ({ onMain: new Set(), offMain: new Set(), started: new Set(), dropped: new Set(), resolvedOq: new Set(), ...o });
const ph = (id, wait = []) => ({ id, contingentOn: wait });
const S = (...x) => new Set(x);

test("status rules, in order", () => {
  assert.equal(phaseStatus(ph("a.1"), ev({ onMain: S("a.1"), started: S("a.1") })).kind, "done");
  assert.equal(phaseStatus(ph("a.1"), ev({ offMain: S("a.1") })).kind, "in progress");
  assert.equal(phaseStatus(ph("a.1", ["OQ1"]), ev({ started: S("a.1") })).kind, "in progress");
  assert.deepEqual(phaseStatus(ph("a.1", ["OQ1", "OQ2"]), ev({ resolvedOq: S("OQ2") })), { kind: "waits on", oq: ["OQ1"] });
  assert.deepEqual(phaseStatus(ph("a.1", ["OQ1", "OQ2"]), ev()).oq, ["OQ1", "OQ2"]);
  assert.equal(phaseStatus(ph("a.1", ["OQ2"]), ev({ resolvedOq: S("OQ2") })).kind, "planned");
  assert.deepEqual(phaseStatus(ph("a.1", ["OQ-X9"]), ev()), { kind: "waits on", oq: ["OQ-X9"] });
  assert.equal(phaseStatus(ph("a.1"), ev({ dropped: S("a.1"), onMain: S("a.1") })).kind, "dropped");
});

test("the view of the fixture state", async (t) => {
  const repo = atlasRepo(STATE);
  t.after(() => dropRepo(repo));
  const v = atlasView(readInput(repo.root, { date: "2026-10-02" }));
  const n = Object.fromEntries(v.nodes.map((x) => [x.id, x]));
  assert.deepEqual(n["acme.api"].counts, { phases: 3, done: 2, inProgress: 0, planned: 0, waiting: 1 });
  assert.deepEqual(n["acme.web.console"].counts, { phases: 3, done: 1, inProgress: 1, planned: 1, waiting: 0 });
  assert.deepEqual(v.total, { phases: 6, done: 3, inProgress: 1, planned: 1, waiting: 1 });
  assert.equal(n["acme.ops"].tag, "as-built");
  assert.equal(n["acme.web"].state, "specified");
  assert.equal(n["acme.api"].state, "phase-planned");
  assert.deepEqual(v.retired, ["acme.legacy"]);
  assert.ok(!("acme.legacy" in n));
  assert.deepEqual(v.contracts.find((c) => c.ref === "auth-token@v1"), { ref: "auth-token@v1", status: "stable", producers: ["acme.api"], consumers: ["acme.api", "acme.web.console"] });
  assert.deepEqual(v.adrs[0], { id: "ADR-001", title: "Token signing", governs: ["acme.api", "auth-token@v1"] });
  assert.ok(!JSON.stringify(v).toLowerCase().includes("contingent"));
});

test("a dropped phase is listed and not counted", async (t) => {
  const repo = atlasRepo(STATE);
  t.after(() => dropRepo(repo));
  const input = readInput(repo.root, { date: "2026-10-02" });
  input.evidence.dropped = new Set([...input.evidence.dropped, "acme.web.console.3"]);
  const view = atlasView(input);
  const node = view.nodes.find((x) => x.id === "acme.web.console");
  assert.equal(node.counts.phases, 2);
  assert.equal(node.phases.length, 3);
  assert.equal(node.phases[2].kind, "dropped");
  // The Total row is the sum of the node rows, and the dropped phase is in none of its counts.
  for (const k of Object.keys(view.total)) assert.equal(view.total[k], view.nodes.reduce((s, n) => s + n.counts[k], 0), k);
  assert.deepEqual(view.total, { phases: 5, done: 3, inProgress: 1, planned: 0, waiting: 1 });
});
