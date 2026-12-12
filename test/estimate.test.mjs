import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { extractPlan } from "../skills/hsdd-summary/scripts/extract-plan.mjs";
import { parseSize, criticalPath, estimate, renderEstimate, readEstimateStamp } from "../skills/hsdd-summary/scripts/estimate.mjs";

const PLANNED = fileURLToPath(new URL("./fixtures/auto/tree/06-planned", import.meta.url));
const model = () => extractPlan(PLANNED, { specSha: "abc1234" });
const none = { shipped: new Set(), rate: null };

test("parseSize reads files, lines and tasks", () => {
  assert.deepEqual(parseSize("~6 files (~350 lines), <= 7 OpenSpec tasks"), { files: 6, lines: 350, tasks: 7 });
});

test("parseSize gives null for text it cannot read", () => {
  const empty = { files: null, lines: null, tasks: null };
  assert.deepEqual(parseSize(null), empty);
  assert.deepEqual(parseSize("large"), empty);
});

test("criticalPath is the longest chain by phase count", () => {
  const r = criticalPath([
    { id: "a", dependsOn: [] },
    { id: "b", dependsOn: ["a"] },
    { id: "c", dependsOn: ["a"] },
    { id: "d", dependsOn: ["b", "c"] },
  ]);
  assert.equal(r.length, 3);
  assert.equal(r.ids[0], "a");
  assert.equal(r.ids[2], "d");
});

test("criticalPath reports a cycle", () => {
  const r = criticalPath([{ id: "a", dependsOn: ["b"] }, { id: "b", dependsOn: ["a"] }]);
  assert.ok(Array.isArray(r.cycle));
});

test("criticalPath ignores a dependency that is not in the list", () => {
  assert.equal(criticalPath([{ id: "a", dependsOn: ["gone"] }]).length, 1);
});

test("estimate counts the fully planned fixture", () => {
  const e = estimate(model(), none);
  assert.equal(e.total, 4);
  assert.equal(e.shipped, 0);
  assert.equal(e.remaining, 4);
  assert.deepEqual(e.byTier, { "gate-only": 1, "spot-check": 1, "full-review": 2, unknown: 0 });
  assert.deepEqual(e.byTeam, { unassigned: 4 });
  const api = e.byNode.find((r) => r.node === "shop.api");
  const web = e.byNode.find((r) => r.node === "shop.web.app");
  assert.deepEqual([api.pe, api.tasks, api.lines], [2, 11, 550]);
  assert.deepEqual([web.pe, web.tasks, web.lines], [2, 12, 630]);
  assert.equal(e.path.length, 2);
  assert.deepEqual(e.notCounted, []);
  assert.deepEqual(e.atCap, []);
  assert.equal(e.mandays, null);
});

test("shipped phases leave the remaining count and the path", () => {
  const e = estimate(model(), { shipped: new Set(["shop.api.1"]), rate: null });
  assert.equal(e.shipped, 1);
  assert.equal(e.remaining, 3);
  assert.equal(e.byNode.find((r) => r.node === "shop.api").shipped, 1);
  assert.equal(e.path.length, 2);
});

test("every phase shipped gives zero remaining, zero path and zero mandays", () => {
  const m = model();
  const e = estimate(m, { shipped: new Set(m.phases.map((p) => p.id)), rate: 2 });
  assert.equal(e.remaining, 0);
  assert.equal(e.path.length, 0);
  assert.equal(e.mandays, 0);
});

test("a rate turns remaining phases into mandays", () => {
  assert.equal(estimate(model(), { shipped: new Set(), rate: 2 }).mandays, 2);
});

test("a phase whose size does not parse is listed and still counted", () => {
  const m = model();
  m.phases[0].size = "TBD";
  const e = estimate(m, none);
  assert.deepEqual(e.sizeNotParsed, [m.phases[0].id]);
  assert.equal(e.total, 4);
  assert.equal(e.byNode.find((r) => r.node === "shop.api").tasks, 7);
});

test("phases at the task cap of 8 are listed", () => {
  const m = model();
  m.phases[1].taskCap = 8;
  assert.deepEqual(estimate(m, none).atCap, [m.phases[1].id]);
});

test("a leaf-parent with no phase plan is not counted, never counted as zero", () => {
  const m = model();
  m.nodes[1].phases = [];
  m.phases = m.phases.filter((p) => p.node !== "shop.web.app");
  const e = estimate(m, none);
  assert.equal(e.total, 2);
  assert.deepEqual(e.notCounted, [{ id: "shop.web.app", reason: "leaf-parent with no phase plan" }]);
});

test("a child with no spec file is not counted", () => {
  const m = model();
  m.nodes[0].kind = "internal";
  m.nodes[0].children = ["x.y"];
  assert.deepEqual(estimate(m, none).notCounted, [{ id: "x.y", reason: "listed as a child, no spec file" }]);
});

test("a retired node is never listed", () => {
  const m = model();
  m.nodes[1].phases = [];
  m.phases = m.phases.filter((p) => p.node !== "shop.web.app");
  m.nodes[1].status = "retired";
  assert.deepEqual(estimate(m, none).notCounted, []);
});

test("renderEstimate states the totals, the rate gap and a readable stamp", () => {
  const header = { generated: "2026-12-12", specSha: "abc1234", branch: "main", inputs: { "hsdd/spec/shop.api.md": "sha256:1" } };
  const text = renderEstimate(estimate(model(), none), header);
  assert.match(text, /^# Effort estimate/m);
  assert.match(text, /\| `shop\.api` \| 2 \|/);
  assert.match(text, /No rate known/);
  assert.doesNotMatch(text, /Not counted/);
  assert.ok(!text.includes("—"));
  assert.deepEqual(readEstimateStamp(text), { generated: "2026-12-12", specSha: "abc1234", inputs: header.inputs });
});

test("renderEstimate has a Not counted section only when something is not counted", () => {
  const m = model();
  m.nodes[1].phases = [];
  m.phases = m.phases.filter((p) => p.node !== "shop.web.app");
  const header = { generated: "2026-12-12", specSha: "x", branch: "main", inputs: {} };
  assert.match(renderEstimate(estimate(m, none), header), /## Not counted[\s\S]*`shop\.web\.app`/);
});

test("readEstimateStamp gives null without a stamp", () => {
  assert.equal(readEstimateStamp("# nothing"), null);
});
