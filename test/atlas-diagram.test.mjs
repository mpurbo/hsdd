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
const small = (contracts = []) => ({
  ...wide(0, 0),
  nodes: [node("r", null, "internal"), node("r.a", "r", "internal"), node("r.a.x", "r.a", "leaf-parent"), node("r.a.y", "r.a", "leaf-parent"), node("r.b", "r", "leaf-parent")],
  contracts,
});
const contract = (ref, producers, consumers) => ({ ref, status: "stable", producers, consumers });

test("mermaid ids hold no dot", () => assert.equal(mermaidId("acme.web.console"), "n_acme_web_console"));

test("two ids that map to one Mermaid id get different ones in a diagram, edges included", () => {
  const v = { ...small([]), nodes: [node("r", null, "internal"), node("r.a-b", "r", "internal"), node("r.a_b", "r", "internal"), node("r.a-b.x", "r.a-b", "leaf-parent"), node("r.a_b.x", "r.a_b", "leaf-parent")] };
  const text = treeDiagrams(v)[0].text;
  const ids = [...text.matchAll(/^\s+(n_\w+)\["/gm)].map((m) => m[1]);
  assert.equal(ids.length, 5);
  assert.equal(new Set(ids).size, 5);
  const edges = [...text.matchAll(/^\s+(n_\w+) --> (n_\w+)$/gm)];
  assert.equal(edges.length, 4);
  for (const [, from, to] of edges) assert.ok(ids.includes(from) && ids.includes(to));
  assert.equal(new Set(edges.map((e) => e[2])).size, 4);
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

const nodeCount = (text) => (text.match(/\["/g) ?? []).length;
const idsIn = (text) => new Set([...text.matchAll(/^\s+n_\w+\["([^<"]*)/gm)].map((m) => m[1].replace(/ \(.*$/, "")));
const assertCovers = (v, d) => {
  for (const x of d) assert.ok(nodeCount(x.text) <= MAX_NODES, `${x.heading} has ${nodeCount(x.text)} nodes`);
  const seen = new Set(d.flatMap((x) => [...idsIn(x.text)]));
  for (const n of v.nodes) assert.ok(seen.has(n.id), `${n.id} is in no diagram`);
};

test("a tree of 31 nodes is split at the root's children, within the limit, with every node shown", () => {
  const big = wide(3, 9);
  const d = treeDiagrams(big);
  assert.deepEqual(d.map((x) => x.heading), [null, "r.a", "r.b", "r.c"]);
  assertCovers(big, d);
});

test("a parent with more than 19 children is drawn in groups that repeat the parent", () => {
  const nodes = [node("r", null, "internal"), node("r.a", "r", "internal"), node("r.a.b", "r.a", "internal")];
  for (let j = 1; j <= 21; j++) nodes.push(node(`r.a.b.${j}`, "r.a.b", "leaf-parent"));
  const v = { ...wide(0, 0), nodes };
  const d = treeDiagrams(v);
  assert.deepEqual(d.map((x) => x.heading), [null, "r.a", "r.a.b (1 of 2)", "r.a.b (2 of 2)"]);
  assertCovers(v, d);
  assert.match(d[3].text, /n_r_a_b\["r\.a\.b</);
});

test("a root with 25 leaf-parents is two diagrams of at most 20 nodes", () => {
  const nodes = [node("r", null, "internal")];
  for (let j = 1; j <= 25; j++) nodes.push(node(`r.${String(j).padStart(2, "0")}`, "r", "leaf-parent"));
  const v = { ...wide(0, 0), nodes };
  const d = treeDiagrams(v);
  assert.deepEqual(d.map((x) => x.heading), ["r (1 of 2)", "r (2 of 2)"]);
  assertCovers(v, d);
  assert.match(d[0].text, /n_r\["r</);
  assert.match(d[1].text, /n_r\["r</);
});

// The edge of the limit: the root and 19 children fill one diagram; from 20 children on, each group of at most
// 19 children repeats the root.
for (const [children, sizes] of [[19, [20]], [20, [20, 2]], [38, [20, 20]], [39, [20, 20, 2]]]) {
  test(`a root with ${children} leaf-parents is drawn in diagrams of ${sizes.join(", ")} nodes`, () => {
    const nodes = [node("r", null, "internal")];
    for (let j = 1; j <= children; j++) nodes.push(node(`r.${String(j).padStart(2, "0")}`, "r", "leaf-parent"));
    const v = { ...wide(0, 0), nodes };
    const d = treeDiagrams(v);
    assert.deepEqual(d.map((x) => nodeCount(x.text)), sizes);
    assert.deepEqual(d.map((x) => x.heading), sizes.length === 1 ? [null] : sizes.map((_, i) => `r (${i + 1} of ${sizes.length})`));
    assertCovers(v, d);
  });
}

test("the output is the same on every call, and for reversed contracts and consumers", () => {
  assert.deepEqual(treeDiagrams(view), treeDiagrams(view));
  const rev = { ...view, contracts: [...view.contracts].reverse().map((c) => ({ ...c, consumers: [...c.consumers].reverse(), producers: [...c.producers].reverse() })) };
  assert.equal(contractOverview(rev), contractOverview(view));
  assert.deepEqual(contractDetails(rev), contractDetails(view));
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

test("contracts inside one subsystem: the overview has the children and no arrow, the detail has the arrow", () => {
  const v = small([contract("c@v1", ["r.a.x"], ["r.a.y"])]);
  const t = contractOverview(v);
  assert.match(t, /n_r_a\["r\.a"\]/);
  assert.match(t, /n_r_b\["r\.b"\]/);
  assert.ok(!t.includes("-->"));
  assert.deepEqual(contractDetails(v).map((x) => x.parent), ["r.a"]);
});

const many = (k, contracts) => {
  const nodes = [node("r", null, "internal")];
  for (let j = 1; j <= k; j++) nodes.push(node(`r.${String(j).padStart(2, "0")}`, "r", "leaf-parent"));
  return { ...wide(0, 0), nodes, contracts };
};

test("25 children, 3 of which exchange contracts: only those 3 are drawn", () => {
  const t = contractOverview(many(25, [contract("c@v1", ["r.01"], ["r.02", "r.03"])]));
  assert.equal(nodeCount(t), 3);
  assert.match(t, /n_r_01 -->\|"c@v1"\| n_r_02\n/);
});

test("25 children that all exchange contracts: no overview", () => {
  const ids = Array.from({ length: 25 }, (_, i) => `r.${String(i + 1).padStart(2, "0")}`);
  const cs = ids.slice(1).map((id, i) => contract(`c${i}@v1`, [ids[0]], [id]));
  assert.equal(contractOverview(many(25, cs)), null);
});

test("a contract with no active producer is drawn from external", () => {
  const v = small([contract("c@v1", ["r.gone"], ["r.b"]), contract("d@v1", [], ["r.a.x"])]);
  const t = contractOverview(v);
  assert.match(t, /external -->\|"c@v1"\| n_r_b/);
  assert.match(t, /external -->\|"d@v1"\| n_r_a/);
});

test("external never appears in a detail diagram", () => {
  const v = small([contract("c@v1", [], ["r.a.x"]), contract("d@v1", ["r.a.x"], ["r.a.y"])]);
  const d = contractDetails(v);
  assert.equal(d.length, 1);
  assert.ok(!d[0].text.includes("external"));
  assert.ok(!d[0].text.includes("c@v1"));
  assert.deepEqual(contractDetails(small([contract("c@v1", [], ["r.a.x"])])), []);
});

test("a detail parent with 25 exchanging children has text null", () => {
  const nodes = [node("r", null, "internal"), node("r.p", "r", "internal")];
  const ids = Array.from({ length: 25 }, (_, i) => `r.p.${String(i + 1).padStart(2, "0")}`);
  for (const id of ids) nodes.push(node(id, "r.p", "leaf-parent"));
  const cs = ids.slice(1).map((id, i) => contract(`c${i}@v1`, [ids[0]], [id]));
  assert.deepEqual(contractDetails({ ...wide(0, 0), nodes, contracts: cs }), [{ parent: "r.p", text: null }]);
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
