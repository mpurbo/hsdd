import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { atlasRepo, dropRepo, STATE } from "./helpers/atlas-fixture.mjs";
import { main, parseArgs, USAGE } from "../skills/hsdd-checkpoint/scripts/atlas.mjs";
import { renderAtlas } from "../skills/hsdd-checkpoint/scripts/lib/render.mjs";
import { extractCheckpoint, parseAtlas } from "../skills/hsdd-summary/scripts/extract-checkpoint.mjs";
import { cells, toLines } from "../skills/hsdd-summary/scripts/md.mjs";

const ATLAS = "hsdd/management/atlas.md";

// A fixture repository that is removed when the test ends.
const repo = (t, opts) => {
  const r = atlasRepo(opts);
  t.after(() => dropRepo(r));
  return r;
};

const run = (root, ...args) => {
  const log = [];
  const err = [];
  const code = main(args, { cwd: root, out: { log: (s) => log.push(s), error: (s) => err.push(s) } });
  return { code, log, err };
};

const read = (root, rel = ATLAS) => readFileSync(join(root, rel), "utf8");

test("the atlas of the fixture state is the golden file, with the hashes masked", (t) => {
  const { root } = repo(t, STATE);
  assert.equal(run(root, "--date", "2026-10-02").code, 0);
  const text = read(root).replace(/@[0-9a-f]{7,}/g, "@SHA").replace(/`[^`@]+@SHA` \(branch/, "`REPO@SHA` (branch");
  assert.equal(text, readFileSync(new URL("./fixtures/atlas/expected.md", import.meta.url), "utf8"));
});

test("two runs give the same bytes", (t) => {
  const { root } = repo(t, STATE);
  assert.equal(run(root, "--date", "2026-10-02", "--out", "a.md").code, 0);
  assert.equal(run(root, "--date", "2026-10-02", "--out", "b.md").code, 0);
  assert.equal(read(root, "a.md"), read(root, "b.md"));
});

test("hsdd-summary reads the atlas the script wrote", (t) => {
  const { root } = repo(t, STATE);
  assert.equal(run(root, "--date", "2026-10-02").code, 0);
  const rows = parseAtlas(toLines(read(root)));
  assert.deepEqual(rows.map((r) => [r.node, r.live, r.done]), [["acme.api", 3, 2], ["acme.web.console", 3, 1]]);
  assert.deepEqual(rows.map((r) => r.remaining), ["1", "2"]);
  const m = extractCheckpoint(root, { specSha: "abc1234" });
  assert.deepEqual(m.unparsed.filter((u) => u.path.startsWith("/atlas")), []);
});

test("the atlas holds no word the design bans and no sentence about the method", (t) => {
  const { root } = repo(t, STATE);
  assert.equal(run(root, "--date", "2026-10-02").code, 0);
  assert.doesNotMatch(read(root), /contingen|this skill|un-evaluable|\u2014/i);
});

test("usage and errors", (t) => {
  const { root } = repo(t, STATE);
  const before = read(root);
  const none = run(root);
  assert.equal(none.code, 2);
  assert.deepEqual(none.log, [USAGE]);
  assert.equal(run(root, "--date", "2026-13-40").code, 2);
  assert.equal(run(root, "--date", "2026-02-30").code, 2);
  assert.equal(run(root, "--date", "2026-10-02", "--repos", "x").code, 2);
  const r = run(root, "--date", "2026-10-02", "--repo", join(root, "nope"));
  assert.equal(r.code, 1);
  assert.equal(r.err.length, 1);
  assert.match(r.err.join("\n"), /--repo .*nope: not a directory/);
  const m = run(root, "--date", "2026-10-02", "--main-ref", "no-such-ref");
  assert.equal(m.code, 1);
  assert.match(m.err.join("\n"), /--main-ref no-such-ref: not a commit/);
  assert.equal(read(root), before);
});

test("unparsed entries are warnings and the atlas is still written", (t) => {
  const { root } = repo(t, STATE);
  const r = run(root, "--date", "2026-10-02");
  assert.equal(r.code, 0);
  assert.equal(r.err.length, 2);
  for (const line of r.err) assert.match(line, /^warning: hsdd\/spec\//);
  assert.deepEqual(r.log, []);
  assert.match(read(root), /^# acme · Atlas\n/);
});

test("the command line", () => {
  assert.deepEqual(parseArgs(["--date", "2026-10-02", "--repo", "../web", "--repo", "../ops", "--main-ref", "origin/trunk", "--out", "x.md"]), {
    date: "2026-10-02",
    repos: ["../web", "../ops"],
    mainRef: "origin/trunk",
    out: "x.md",
  });
  assert.deepEqual(parseArgs([]), { date: null, repos: [], mainRef: null, out: null });
  assert.equal(parseArgs(["--date", "2026-10-02", "extra"]), null);
  assert.equal(parseArgs(["constructor", "x", "--date", "2026-10-02"]), null);
  assert.equal(parseArgs(["--date", "2026-10-02", "--repo"]), null);
  assert.equal(parseArgs(["--date", "2026-10-02", "--out", "--repo", "x"]), null);
});

// ---- the renderer on views the fixture does not reach ----

const counts = (o = {}) => ({ phases: 0, done: 0, inProgress: 0, planned: 0, waiting: 0, ...o });
const node = (id, parent, kind = "leaf-parent", extra = {}) => ({ id, parent, kind, tag: "", state: "specified", counts: counts(), phases: [], ...extra });
const view = (nodes, extra = {}) => ({ name: "r", date: "2026-10-02", baselines: ["`r@abc1234` (branch `main`)", "main branch: `main@abc1234`"], nodes, total: counts(), retired: [], contracts: [], adrs: [], ...extra });
const contract = (ref, producers, consumers) => ({ ref, status: "stable", producers, consumers });
const LEFT_OUT = "The diagram is left out because it would have more than 20 nodes. The table lists every contract.";

test("no contract, no ADR and no retired node", () => {
  const text = renderAtlas(view([node("r", null, "root"), node("r.a", "r")]));
  assert.ok(text.includes("\n## Contracts\n\nNone.\n\n## ADR coverage\n\nNone.\n"));
  assert.ok(text.endsWith("None.\n") && !text.endsWith("\n\n"));
  assert.ok(!text.includes("### Retired"));
  assert.ok(text.includes("| **Total** | **0** | **0** | **0** | **0** | **0** |\n\n## Contracts"));
});

test("phase status words, a dropped phase and the adoption mark", () => {
  const phases = [
    { id: "r.a.1", name: "One", kind: "dropped", oq: [] },
    { id: "r.a.2", name: "Two | more", kind: "waits on", oq: ["OQ1", "OQ-B7"] },
    { id: "r.a.3", name: "Three", kind: "in progress", oq: [] },
  ];
  const a = node("r.a", "r", "leaf-parent", { tag: "as-built", state: "phase-planned", phases, counts: counts({ phases: 2, inProgress: 1, waiting: 1 }) });
  const text = renderAtlas(view([node("r", null, "root"), a], { total: a.counts }));
  assert.ok(text.includes("| `r.a` | 2 | 0 | 1 | 0 | 1 |\n"));
  assert.ok(text.includes("### r.a (as-built)\n\n| Phase | Status |\n|---|---|\n| `r.a.1` One | dropped |\n| `r.a.2` Two \\| more | waits on OQ1, OQ-B7 |\n| `r.a.3` Three | in progress |\n"));
});

test("a split tree: each diagram with a heading stands under it in bold", () => {
  const nodes = [node("r", null, "root")];
  for (const c of ["r.a", "r.b"]) {
    nodes.push(node(c, "r", "internal"));
    for (let j = 1; j <= 10; j++) nodes.push(node(`${c}.${j}`, c));
  }
  const text = renderAtlas(view(nodes));
  const tree = text.slice(text.indexOf("## The tree"), text.indexOf("| Node |"));
  assert.equal((tree.match(/^```mermaid$/gm) ?? []).length, 3);
  assert.match(tree, /^## The tree\n\n```mermaid\n/);
  assert.match(tree, /\n```\n\n\*\*r\.a\*\*\n\n```mermaid\n/);
  assert.match(tree, /\n```\n\n\*\*r\.b\*\*\n\n```mermaid\n/);
});

test("a contract diagram over 20 nodes is left out and a sentence says so", () => {
  const wide = [node("r", null, "root"), ...Array.from({ length: 22 }, (_, i) => node(`r.${i + 1}`, "r"))];
  const consumers = wide.slice(2).map((n) => n.id);
  const over = renderAtlas(view(wide, { contracts: [contract("c@v1", ["r.1"], consumers)] }));
  assert.ok(over.includes(`\n## Contracts\n\n${LEFT_OUT}\n\n| Contract | Status | Producer | Consumers |\n`));

  const deep = [node("r", null, "root"), node("r.a", "r", "internal"), ...Array.from({ length: 22 }, (_, i) => node(`r.a.${i + 1}`, "r.a"))];
  const detail = renderAtlas(view(deep, { contracts: [contract("c@v1", ["r.a.1"], deep.slice(3).map((n) => n.id))] }));
  assert.ok(detail.includes(`\n### r.a\n\n${LEFT_OUT}\n\n## ADR coverage\n`));
});

test("contract and ADR cells: external producer, retired nodes left out", () => {
  const nodes = [node("r", null, "root"), node("r.a", "r"), node("r.b", "r")];
  const text = renderAtlas(view(nodes, {
    retired: ["r.old"],
    contracts: [contract("in@v1", [], ["r.a"]), contract("gone@v2", ["r.b"], ["r.old"]), contract("two@v1", ["r.a", "r.b"], ["r.a", "r.b"])],
    adrs: [{ id: "ADR-007", title: "Keys", governs: ["in@v1", "r.old", "r.b"] }, { id: "ADR-008", title: "Old", governs: ["r.old"] }],
  }));
  assert.ok(text.includes("### Retired\n\n- `r.old`\n\n## Contracts\n"));
  assert.ok(text.includes("| `in@v1` | stable | external | `r.a` |\n"));
  assert.ok(text.includes("| `gone@v2` | stable | `r.b` | none |\n"));
  assert.ok(text.includes("| `two@v1` | stable | `r.a`, `r.b` | `r.a`, `r.b` |\n"));
  assert.ok(text.includes("| ADR-007 | Keys | `r.b`, `in@v1` |\n| ADR-008 | Old | none |\n"));
});

test("the title is the id of the root node, not the project's name", () => {
  const text = renderAtlas(view([node("r", null, "root"), node("r.a", "r")], { name: "Some Platform" }));
  assert.match(text, /^# r · Atlas\n\n- \*\*Generated:\*\*/);
});

test("a root with no child: the contracts table stands alone, with no diagram and no sentence", () => {
  const text = renderAtlas(view([node("r", null, "root")], { contracts: [contract("c@v1", [], [])] }));
  assert.ok(text.includes("\n## Contracts\n\n| Contract | Status | Producer | Consumers |\n|---|---|---|---|\n| `c@v1` | stable | external | none |\n\n## ADR coverage\n"));
  assert.ok(!text.includes(LEFT_OUT));
});

test("a contract with no status has an empty Status cell", () => {
  const text = renderAtlas(view([node("r", null, "root"), node("r.a", "r"), node("r.b", "r")], { contracts: [{ ...contract("c@v1", ["r.a"], ["r.b"]), status: null }] }));
  assert.ok(text.includes("| `c@v1` |  | `r.a` | `r.b` |\n"));
  assert.ok(!/null|undefined/.test(text));
});

test("a pipe in a code span or a cell is escaped, also after a backslash", () => {
  const text = renderAtlas(view([node("r", null, "root"), node("r.a", "r"), node("r.b", "r")], {
    contracts: [contract("x|y@v1", ["r.a"], ["r.b"]), contract("a\\|b@v1", ["r.a"], ["r.b"])],
    adrs: [{ id: "ADR-001", title: "T\\|U", governs: ["x|y@v1"] }],
  }));
  const lines = text.split("\n");
  const pipeRow = lines.find((l) => l.startsWith("| `x"));
  const slashRow = lines.find((l) => l.startsWith("| `a"));
  const adrRow = lines.find((l) => l.startsWith("| ADR-001"));
  assert.equal(pipeRow, "| `x\\|y@v1` | stable | `r.a` | `r.b` |");
  assert.equal(slashRow, "| `a\\\\|b@v1` | stable | `r.a` | `r.b` |");
  assert.equal(adrRow, "| ADR-001 | T\\\\\\|U | `x\\|y@v1` |");
  // A table reader that drops the backslash before a pipe, as GFM does, gets each cell back whole.
  assert.deepEqual(cells(pipeRow), ["`x|y@v1`", "stable", "`r.a`", "`r.b`"]);
  assert.deepEqual(cells(slashRow), ["`a\\|b@v1`", "stable", "`r.a`", "`r.b`"]);
  // In text outside a code span, the doubled backslash is an escaped backslash, so the title reads T\|U.
  assert.deepEqual(cells(adrRow), ["ADR-001", "T\\\\|U", "`x|y@v1`"]);
});

test("a detail diagram that is drawn stands under its parent's heading, after the contracts table", () => {
  const nodes = [node("r", null, "root"), node("r.a", "r", "internal"), node("r.a.x", "r.a"), node("r.a.y", "r.a")];
  const text = renderAtlas(view(nodes, { contracts: [contract("c@v1", ["r.a.x"], ["r.a.y"])] }));
  const contracts = text.slice(text.indexOf("## Contracts"), text.indexOf("## ADR coverage"));
  assert.match(contracts, /^## Contracts\n\n```mermaid\n[^]*?\n```\n\n\| Contract \| Status \| Producer \| Consumers \|\n\|---\|---\|---\|---\|\n\| `c@v1` \| stable \| `r\.a\.x` \| `r\.a\.y` \|\n\n### r\.a\n\n```mermaid\n[^]*\n```\n\n$/);
  const detail = contracts.slice(contracts.indexOf("### r.a"));
  assert.match(detail, /flowchart LR\n/);
  assert.match(detail, /n_r_a_x -->\|"c@v1"\| n_r_a_y/);
  assert.ok(!contracts.includes(LEFT_OUT));
});
