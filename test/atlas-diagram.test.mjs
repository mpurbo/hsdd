import { test } from "node:test";
import assert from "node:assert/strict";
import { atlasRepo, dropRepo, STATE } from "./helpers/atlas-fixture.mjs";
import { readInput } from "../skills/hsdd-checkpoint/scripts/lib/read.mjs";
import { atlasView } from "../skills/hsdd-checkpoint/scripts/lib/status.mjs";
import { MAX_NODES, mermaidId, treeDiagrams, contractOverview, contractDetails } from "../skills/hsdd-checkpoint/scripts/lib/diagram.mjs";

const repo = atlasRepo(STATE);
const view = atlasView(readInput(repo.root, { date: "2026-10-02" }));
test.after(() => dropRepo(repo));

const counts = (phases, done) => ({ phases, done, inProgress: 0, planned: phases - done, waiting: 0 });
const node = (id, parent, kind, extra = {}) => ({ id, parent, kind, tag: "", state: "specified", counts: counts(0, 0), phases: [], ...extra });
// A root, k internal children r.a, r.b, ..., m leaf-parents under each.
const wide = (k, m) => {
  const nodes = [node("r", null, "internal")];
  for (let i = 0; i < k; i++) {
    const c = `r.${String.fromCharCode(97 + i)}`;
    nodes.push(node(c, "r", "internal"));
    for (let j = 1; j <= m; j++) nodes.push(node(`${c}.${j}`, c, "leaf-parent", { state: "phase-planned", counts: counts(2, 1) }));
  }
  return { name: "r", date: "2026-10-02", baselines: [], nodes, total: counts(0, 0), retired: [], contracts: [], adrs: [] };
};
const small = (contracts) => ({
  ...wide(0, 0),
  nodes: [node("r", null, "internal"), node("r.a", "r", "internal"), node("r.a.x", "r.a", "leaf-parent"), node("r.a.y", "r.a", "leaf-parent"), node("r.b", "r", "leaf-parent")],
  contracts,
});
const contract = (ref, producers, consumers) => ({ ref, status: "stable", producers, consumers });

test("mermaid ids hold no dot", () => assert.equal(mermaidId("acme.web.console"), "n_acme_web_console"));

test("two ids that map to one Mermaid id get different ones in a diagram", () => {
  const v = { ...small([]), nodes: [node("r", null, "internal"), node("r.a-b", "r", "leaf-parent"), node("r.a_b", "r", "leaf-parent")] };
  const text = treeDiagrams(v)[0].text;
  const ids = [...text.matchAll(/^\s+(n_\w+)\["/gm)].map((m) => m[1]);
  assert.equal(ids.length, 3);
  assert.equal(new Set(ids).size, 3);
});

test("the fixture tree is one diagram of five nodes", () => {
  const d = treeDiagrams(view);
  assert.equal(d.length, 1);
  assert.equal(d[0].heading, null);
  assert.equal((d[0].text.match(/^\s+n_\w+\["/gm) ?? []).length, 5);
  assert.match(d[0].text, /n_acme_api\["acme\.api<br\/>leaf-parent · phase-planned<br\/>2 \/ 3 done"\]/);
  assert.match(d[0].text, /n_acme_ops\["acme\.ops \(as-built\)<br\/>/);
  assert.match(d[0].text, /n_acme --> n_acme_web\n/);
  assert.ok(!d[0].text.includes("legacy"));
});

test("fill and stroke: root indigo, all done green, others blue", () => {
  const v = { ...small([]), nodes: [node("r", null, "internal"), node("r.a", "r", "leaf-parent", { counts: counts(2, 2) }), node("r.b", "r", "leaf-parent", { counts: counts(2, 1) })] };
  const t = treeDiagrams(v)[0].text;
  assert.match(t, /style n_r fill:#e0e7ff,stroke:#4f46e5/);
  assert.match(t, /style n_r_a fill:#d1fae5,stroke:#059669/);
  assert.match(t, /style n_r_b fill:#dbeafe,stroke:#2563eb/);
  assert.match(t, /^%%\{init:/);
  assert.match(t, /\nflowchart TD\n/);
});

test("a label with quotes and brackets is escaped", () => {
  const v = { ...small([]), nodes: [node("r", null, "internal"), node('r.a"[x]', "r", "leaf-parent")] };
  const t = treeDiagrams(v)[0].text;
  assert.ok(!t.includes('a"[x]'));
  assert.match(t, /#quot;/);
});

test("a tree of 31 nodes is split at the root's children, and no diagram has more than 20 nodes", () => {
  const big = wide(3, 9);
  const d = treeDiagrams(big);
  assert.deepEqual(d.map((x) => x.heading), [null, "r.a", "r.b", "r.c"]);
  for (const x of d) assert.ok((x.text.match(/\["/g) ?? []).length <= MAX_NODES);
});

test("a diagram that is still too big is split one level down", () => {
  const nodes = [node("r", null, "internal"), node("r.a", "r", "internal"), node("r.a.b", "r.a", "internal")];
  for (let j = 1; j <= 21; j++) nodes.push(node(`r.a.b.${j}`, "r.a.b", "leaf-parent"));
  const d = treeDiagrams({ ...wide(0, 0), nodes });
  assert.deepEqual(d.map((x) => x.heading), [null, "r.a", "r.a.b"]);
  assert.ok(d.slice(0, 2).every((x) => (x.text.match(/\["/g) ?? []).length <= MAX_NODES));
});

test("the output is the same on every call", () => {
  assert.deepEqual(treeDiagrams(view), treeDiagrams(view));
  assert.equal(contractOverview(view), contractOverview(view));
  assert.deepEqual(contractDetails(view), contractDetails(view));
});

test("the contract overview of the fixture", () => {
  const t = contractOverview(view);
  assert.match(t, /\nflowchart LR\n/);
  assert.match(t, /n_acme_api -->\|"auth-token@v1<br\/>session@v2"\| n_acme_web\n/);
  assert.match(t, /external -->\|"user-store@v1"\| n_acme_api/);
  assert.ok(!/n_acme_api -->[^\n]* n_acme_api/.test(t));
});

test("no contract, no overview", () => assert.equal(contractOverview({ ...view, contracts: [] }), null));

test("the overview counts a deeper node for the child of the root above it", () => {
  const t = contractOverview(small([contract("c@v1", ["r.a.x"], ["r.b"])]));
  assert.match(t, /n_r_a -->\|"c@v1"\| n_r_b\n/);
  assert.ok(!t.includes("n_r_a_x"));
});

test("contracts that stay inside one child of the root draw no edge, so no overview", () => {
  assert.equal(contractOverview(small([contract("c@v1", ["r.a.x"], ["r.a.y"])])), null);
});

test("contract details: one diagram per internal node whose children exchange a contract", () => {
  const v = small([contract("c@v1", ["r.a.x"], ["r.a.y"]), contract("d@v1", ["r.a.x"], ["r.b"])]);
  const d = contractDetails(v);
  assert.deepEqual(d.map((x) => x.parent), ["r.a"]);
  assert.match(d[0].text, /n_r_a_x -->\|"c@v1"\| n_r_a_y\n/);
  assert.ok(!d[0].text.includes("d@v1"));
  assert.deepEqual(contractDetails(small([])), []);
});

test("no diagram text holds the word contingent", () => {
  const all = [...treeDiagrams(view).map((x) => x.text), contractOverview(view), ...contractDetails(view).map((x) => x.text)];
  for (const t of all) assert.ok(!/contingent/i.test(t));
});
