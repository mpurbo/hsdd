// The parent spec of v0.15.1 and v0.15.2 (specification v0.15, chapter 11): the root's Kind, the Kind column of
// the child-node table, the frame and the colors of the diagram, and the order of work as waves.
// hsdd-spec carries the texts of 11.2 to 11.5 and the gates of 11.8, hsdd-adopt names the columns,
// and every reader of the Kind field reads the root's suffix. A missing file reads as empty, so
// each test fails on its own claim.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { extractPlan } from "../skills/hsdd-summary/scripts/extract-plan.mjs";
import { parseNodeSpec } from "../skills/hsdd-auto/scripts/lib/tree.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");
const norm = (t) => t.replace(/\s+/g, " ").trim();
const has = (text, s) => assert.ok(norm(text).includes(norm(s)), s);
// The character that no added text may hold, written by its code so that this file holds none.
const EM_DASH = String.fromCharCode(0x2014);
// From the start of `a` to the start of the next `b` (or the end of the text), or "" when `a` is absent.
const between = (text, a, b) => {
  const i = text.indexOf(a);
  if (i < 0) return "";
  const j = b === null ? -1 : text.indexOf(b, i + a.length);
  return j < 0 ? text.slice(i) : text.slice(i, j);
};
// The body of the first block fenced as `lang` in a text, without its fences.
const fenced = (text, lang) => {
  const open = `\n\`\`\`${lang}\n`;
  const o = text.indexOf(open);
  const c = o < 0 ? -1 : text.indexOf("\n```\n", o + 1);
  return c < 0 ? "" : text.slice(o + open.length, c);
};

const SPEC = read("spec/hsdd-spec-v0_15.md");
const CHAPTER = between(SPEC, "\n## 11. v0.15.1: Kind, Colors and Waves in a Parent Spec\n", null);
const part = (n, next) => between(CHAPTER, `\n### 11.${n} `, next === null ? null : `\n### 11.${next} `);
const SKILL = read("skills/hsdd-spec/SKILL.md");
const ADOPT = read("skills/hsdd-adopt/SKILL.md");
const GUIDE = read("docs/users-guide.md");
const TEMPLATE = between(SKILL, "\n## Node Spec Template\n", "\n## Open Questions (OQ)\n");

test("the specification is v0.15.2 and has chapter 11 with its eight sections", () => {
  assert.ok(SPEC.includes("\n**Version:** 0.15.2\n"), "the version line");
  assert.deepEqual([...CHAPTER.matchAll(/^### (11\.\d) /gm)].map((m) => m[1]), ["11.1", "11.2", "11.3", "11.4", "11.5", "11.6", "11.7", "11.8"]);
});

// ---------- 11.2: the root's Kind ----------
test("hsdd-spec states the Kind of the root (11.2)", () => {
  const p = between(TEMPLATE, "**Kind field.**", "**Team field.**");
  for (const s of [
    "The value is `internal` or `leaf-parent`.",
    "The root of the tree adds `(root)` after it: `- **Kind:** internal (root)`, or `- **Kind:** leaf-parent (root)` when the whole tree is one leaf-parent.",
    "No other node carries the suffix.",
    "A root that was written without the suffix is still valid.",
  ]) has(p, s);
  assert.ok(TEMPLATE.includes("\n- **Kind:** internal | leaf-parent\n"), "the template line keeps its two values");
  for (const s of ["`- **Kind:** internal (root)`", "`- **Kind:** leaf-parent (root)`", "No other node carries the suffix."]) has(part(2, 3), s);
});

// A tree of one root file, read by the plan extractor that hsdd-summary, hsdd-intake and hsdd-seal share.
const treeOf = (files) => {
  const root = mkdtempSync(join(tmpdir(), "hsdd-kind-"));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  return root;
};
const nodeFile = (id, kind, into) => [`# ${id}: A Node`, "", `- **Kind:** ${kind}`, "- **Purpose:** does one thing", "- **Consumes:** none", "- **Produces:** none", `- **Decomposes into:** ${into}`, ""].join("\n");

test("the plan extractor reads a root with the suffix as it reads one without (11.6)", () => {
  const model = (rootKind) => extractPlan(treeOf({
    "hsdd/spec/acme.md": nodeFile("acme", rootKind, "acme.api"),
    "hsdd/spec/acme.api.md": nodeFile("acme.api", "leaf-parent", "phases (see hsdd-phase-plan)"),
  }), { specSha: "abc1234" });
  const [plain, suffixed] = [model("internal"), model("internal (root)")];
  assert.deepEqual(suffixed.nodes.map((n) => [n.id, n.kind]), [["acme", "root"], ["acme.api", "leaf-parent"]]);
  assert.deepEqual(suffixed.nodes, plain.nodes);
  assert.deepEqual(suffixed.unparsed, plain.unparsed);
  assert.equal(suffixed.unparsed.filter((u) => /kind/.test(u.path)).length, 0, "no Kind is reported as not parsed");
  const single = (kind) => extractPlan(treeOf({ "hsdd/spec/linkcheck.md": nodeFile("linkcheck", kind, "phases (see hsdd-phase-plan)") }), { specSha: "abc1234" });
  assert.deepEqual(single("leaf-parent (root)").nodes, single("leaf-parent").nodes);
});

test("the three copies of the plan extractor are one text (11.6)", () => {
  const copy = (skill) => read(`skills/${skill}/scripts/extract-plan.mjs`);
  assert.ok(copy("hsdd-summary").includes("function normKind("), "the reader of the Kind field");
  assert.equal(copy("hsdd-intake"), copy("hsdd-summary"));
  assert.equal(copy("hsdd-seal"), copy("hsdd-summary"));
});

test("hsdd-auto's tree reader reads the suffix (11.6)", () => {
  const kind = (value) => parseNodeSpec(nodeFile("acme", value, "acme.api"), "hsdd/spec/acme.md").kind;
  assert.equal(kind("internal (root)"), "internal");
  assert.equal(kind("internal (root)"), kind("internal"));
  assert.equal(kind("leaf-parent (root)"), "leaf-parent");
  assert.equal(kind("leaf-parent (root)"), kind("leaf-parent"));
});

// ---------- 11.3: the Kind column ----------
test("hsdd-spec's child-node table has the Kind column, and says who keeps it true (11.3)", () => {
  has(SKILL, "| `## Child nodes` | One table with a row per child: Node, Kind, Team, Purpose, Consumes, Produces, Spec file. | the node is internal |");
  assert.ok(!norm(SKILL).includes("A child's Kind is in the child's own file only."), "the sentence of v0.14.0 is gone");
  const p = between(TEMPLATE, "**The Kind column.**", "**The diagram of `## Dependencies`.**");
  for (const s of [
    "It stands directly after Node and holds the child's Kind as the child's own file states it: `internal` or `leaf-parent`.",
    "A run that changes a child's Kind changes the cell and the child's color in the diagram in the same run.",
    "A table that was written without the column keeps its columns, and a new row follows the columns that the table has.",
    "The column is added by `touch {parent}: add the Kind column`.",
  ]) has(p, s);
  has(between(SKILL, "\n5. **Decide recursion per child.**", "\n6. **Record cross-cutting decisions as ADRs.**"), "Write the kind in the child's own file and in the Kind column of the parent's child-node table.");
  for (const s of ["the columns Node, Kind, Team, Purpose, Consumes, Produces and Spec file", "The column is added by `touch {parent}: add the Kind column`."]) has(part(3, 4), s);
});

// ---------- 11.4: the diagram ----------
test("hsdd-spec carries the diagram of 11.4 word for word", () => {
  const block = fenced(part(4, 5), "mermaid");
  for (const l of [
    "    subgraph parent[\"acme\"]",
    "        direction LR",
    "    classDef internal fill:#f3e8ff,stroke:#7c3aed,color:#1e293b",
    "    classDef leafParent fill:#d1fae5,stroke:#059669,color:#1e293b",
    "    class backend,web internal",
    "    class integration leafParent",
    "    style parent fill:none,stroke:#2563eb,stroke-dasharray: 5 5,stroke-width:2px,color:#2563eb",
  ]) assert.ok(block.split("\n").includes(l), l);
  const p = between(TEMPLATE, "**The diagram of `## Dependencies`.**", "**The order of work.**");
  assert.equal(fenced(p, "mermaid"), block);
  for (const s of [
    "The parent is a `subgraph` whose label is the parent's id. It is a box with a dashed blue line and no fill, and every child stands inside it.",
    "Its first line repeats the direction of the flowchart, because Mermaid otherwise draws the inside of a frame from top to bottom.",
    "A child of Kind `internal` has the class `internal`, which is purple.",
    "A child of Kind `leaf-parent` has the class `leafParent`, which is green.",
  ]) { has(p, s); has(part(4, 5), s); }
  has(p, "Write the two `classDef` lines and the `style` line as they stand below. They replace a `style` line per node.");
  has(between(SKILL, "\n7. **Write one spec file per node.**", "\n8. **Seed conventions.**"), "If `mermaid-pastel-style` is installed, follow it for what that form leaves open.");
});

// ---------- 11.5: the order of work ----------
test("hsdd-spec carries the waves of 11.5 word for word", () => {
  const block = fenced(part(5, 6), "markdown");
  assert.equal(block, "- **Wave 0:** acme.backend and acme.web, in parallel once `auth-token@v1` is stable.\n- **Wave 1:** acme.integration.");
  const p = between(TEMPLATE, "**The order of work.**", "**Entries of `## Decisions`.**");
  assert.equal(fenced(p, "markdown"), block);
  for (const s of [
    "as a list of waves. A wave is a set of children that are built at the same time. The waves are numbered from 0:",
    "- Wave 0 holds every child that has no `hard` edge from a sibling.",
    "- A child that has a `hard` edge from a sibling is in the wave after the last wave of the siblings it waits for.",
    "- A child may stand in a later wave than its edges require when something else makes it wait. Its item then says what.",
    "Each wave is one item: the label, the ids of its children, and the words \"in parallel\" when it has more than one child.",
    "An item adds a short clause only for what the diagram does not show: a contract that must be stable before the wave starts, an open question, a decision that is still owed. It does not repeat a `hard` edge.",
    "\"- **Wave 2:** acme.reports. It is last because OQ3 is open.\"",
    "A list that was written with other labels keeps them.",
  ]) { has(p, s); has(part(5, 6), s); }
  has(SKILL, "Then the order of work as a list, one item per wave: which nodes run in parallel and which wait. | the node is internal |");
  assert.ok(!SKILL.includes("one item per lane"), "the lane wording of v0.14.0 is gone");
  has(between(SKILL, "\n4. **Map the typed dependency DAG", "\n5. **Decide recursion per child.**"), "Call out which nodes can proceed in parallel and which must wait, as the waves of the order of work");
});

test("a graft follows the form the parent has (11.4, 11.5)", () => {
  const graft = between(SKILL, "\n## Graft Mode (adding a child to an already-decomposed node)\n", "\n## Retiring a Node\n");
  has(graft, "The new child joins its wave in the parent's order of work, in a parent that states the order as waves.");
  has(graft, "The new row has the columns that the table has, and the new node has the color of its Kind in a diagram that colors its nodes by Kind.");
});

// ---------- 11.8: the gates, hsdd-adopt, the user's guide ----------
test("hsdd-spec's quality gates carry the items of 11.8", () => {
  const gates = fenced(part(8, null), "markdown");
  assert.equal(gates.split("\n").filter((l) => l.startsWith("- [ ] ")).length, 3, "three items");
  assert.ok(between(SKILL, "\n## Quality Gates\n", "\n## Anti-Rationalization\n").includes(`\n${gates}\n`), "the items, as the specification gives them");
  assert.ok(!SKILL.includes("parallel lanes are called out"), "the gate of v0.14.0 is gone");
});

test("step 4 of hsdd-adopt names the seven columns and hsdd-spec's forms (11.6)", () => {
  const step = between(ADOPT, "\n4. **Write as-built node specs**", "\n5. ");
  has(step, "the columns Node, Kind, Team, Purpose, Consumes, Produces and Spec file");
  has(step, "The diagram's frame and colors and the waves of the order of work follow `hsdd-spec`'s forms, and the root's Kind ends with `(root)`.");
});

test("the user's guide shows the four changes and how to upgrade (11.8)", () => {
  const example = between(GUIDE, "\n# acme: Merchant Onboarding Platform\n", "\n### From 0.15.0 to 0.15.1\n");
  for (const s of [
    "- **Kind:** internal (root)",
    "| Node | Kind | Team | Purpose | Consumes | Produces | Spec file |",
    "| acme.backend | internal | backend |",
    "    subgraph parent[\"acme\"]",
    "    class be,mo,we internal",
    "    style parent fill:none,stroke:#2563eb,stroke-dasharray: 5 5,stroke-width:2px,color:#2563eb",
    "- **Wave 0:** acme.backend, acme.mobile and acme.web, in parallel once",
    "- **Wave 1:** shop.integration.",
  ]) assert.ok(example.includes(s), s);
  assert.ok(GUIDE.includes("# linkcheck: Broken Link Checker CLI\n\n- **Kind:** leaf-parent (root)\n"), "the root of Example 1");
  const upgrade = between(GUIDE, "\n### From 0.15.0 to 0.15.1\n", "\n### From 0.14.0 to 0.15.0\n");
  for (const s of ["**The root's Kind**", "**The child-node table**", "`/hsdd-spec touch {parent}: add the Kind column`", "**The diagram**", "**The order of work**"]) has(upgrade, s);
});

test("the texts of v0.15.1 hold no em dash", () => {
  const added = {
    "chapter 11": CHAPTER,
    "the Kind field": between(TEMPLATE, "**Kind field.**", "**Team field.**"),
    "the Kind column, the diagram and the order of work": between(TEMPLATE, "**The Kind column.**", "**Entries of `## Decisions`.**"),
    "the upgrade section": between(GUIDE, "\n### From 0.15.0 to 0.15.1\n", "\n### From 0.14.0 to 0.15.0\n"),
    "the changelog entries": between(read("CHANGELOG.md"), "\n## [0.15.2]", "\n## [0.15.0]"),
    "the upgrade section of v0.15.2": between(GUIDE, "\n### From 0.15.1 to 0.15.2\n", "\n### From 0.15.0 to 0.15.1\n"),
  };
  for (const [name, text] of Object.entries(added)) {
    assert.ok(text.length > 0, `${name} is present`);
    assert.ok(!text.includes(EM_DASH), name);
  }
});

// ---------- v0.15.2: the frame has a dashed line and no fill ----------
const FRAME = "style parent fill:none,stroke:#2563eb,stroke-dasharray: 5 5,stroke-width:2px,color:#2563eb";
const FILLED = "style parent fill:#";

test("the frame of the diagram has a dashed line and no fill, wherever a text of the release draws it (v0.15.2)", () => {
  const texts = { "hsdd-spec": TEMPLATE, "chapter 11": CHAPTER, "the user's guide": GUIDE, "the interactive guide": read("docs/guide/guide.js") };
  for (const [name, text] of Object.entries(texts)) {
    assert.ok(text.includes(`    ${FRAME}\n`), `${name} has the style line`);
    assert.ok(!text.includes(FILLED), `${name} gives the frame no fill`);
  }
  has(part(6, 7), "| The frame has a dashed line and no fill (§11.4, v0.15.2) |");
  assert.ok(between(SKILL, "\n## Quality Gates\n", "\n## Anti-Rationalization\n").includes("the parent is the dashed frame with no fill"), "the gate");
});

test("the user's guide and the changelog say how a diagram of v0.15.1 is changed (v0.15.2)", () => {
  const upgrade = between(GUIDE, "\n### From 0.15.1 to 0.15.2\n", "\n### From 0.15.0 to 0.15.1\n");
  assert.ok(upgrade.includes(`\n${FRAME}\n`), "the line to put in");
  has(upgrade, "A diagram that was written under 0.15.1 keeps its frame.");
  const entry = between(read("CHANGELOG.md"), "\n## [0.15.2]", "\n## [0.15.1]");
  for (const s of ["### Upgrading from 0.15.1", "a dashed blue line and no fill", "`spec/hsdd-spec-v0_15.md`, chapter 11, corrected in place"]) has(entry, s);
});
