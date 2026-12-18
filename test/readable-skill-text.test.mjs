// Readable artifacts: the four skills that author specs, phase plans, ADRs and
// contracts describe the same reader in the same words, a phase's Scope is a
// list of deliverables, and the phase context names its node section "Node".
// The scripts that read a field block must keep reading a Scope written as a
// list. A missing file reads as empty, so each test fails on its own claim.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fieldBlock as summaryFieldBlock, toLines as summaryToLines } from "../skills/hsdd-summary/scripts/md.mjs";
import { fieldBlock as intakeFieldBlock, toLines as intakeToLines } from "../skills/hsdd-intake/scripts/md.mjs";
import { fieldBlock as sealFieldBlock, toLines as sealToLines } from "../skills/hsdd-seal/scripts/md.mjs";
import { block } from "../skills/hsdd-summary/scripts/views-core.mjs";
import { shaTokensIn } from "../skills/hsdd-intake/scripts/lib/candidates.mjs";
import { parseContract, parseNodeSpec } from "../skills/hsdd-auto/scripts/lib/tree.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");
const norm = (t) => t.replace(/\s+/g, " ").trim();
const skill = (s) => read(`skills/${s}/SKILL.md`);

// From a `## ` heading to the next one, or "" when the heading is absent.
const section = (text, heading) => {
  const i = text.indexOf(`\n${heading}\n`);
  if (i < 0) return "";
  const j = text.indexOf("\n## ", i + 1);
  return text.slice(i + 1, j < 0 ? undefined : j);
};

// The v0.14 specification is the source of every text below that a skill carries word for word.
const SPEC14 = read("spec/hsdd-spec-v0_14.md");
const SPEC14_LINES = SPEC14.split("\n");
// The body of the first fenced `markdown` block after a line of the specification, or "".
const specBlock = (after) => {
  const from = SPEC14_LINES.indexOf(after);
  const open = SPEC14_LINES.findIndex((l, i) => i > from && /^`{3,}markdown$/.test(l));
  if (from < 0 || open < 0) return "";
  const fence = SPEC14_LINES[open].replace("markdown", "");
  const close = SPEC14_LINES.findIndex((l, i) => i > open && l === fence);
  return close < 0 ? "" : SPEC14_LINES.slice(open + 1, close).join("\n");
};
// A block of the specification as it stands inside a list item or a template of a skill.
const indent = (block, pad) => block.split("\n").map((l) => (l === "" ? l : pad + l)).join("\n");
// From a marker to the next `## ` heading: one paragraph, step or section of a skill.
const from = (text, marker) => {
  const i = text.indexOf(marker);
  if (i < 0) return "";
  const j = text.indexOf("\n## ", i + marker.length);
  return text.slice(i, j < 0 ? undefined : j);
};
const has = (text, s) => assert.ok(norm(text).includes(norm(s)), s);

const AUTHORS = ["hsdd-spec", "hsdd-phase-plan", "hsdd-adr", "hsdd-contract"];
const READER = "## Writing for the Reader";
const GATE = "- [ ] The text follows Writing for the Reader: each fact once, facts as short labelled items, behaviour as full sentences, the project's own words introduced, and ids bare.";
// Specification 3.1: the heading that follows the section in each skill.
const AFTER_READER = {
  "hsdd-spec": "## Node Spec Template",
  "hsdd-phase-plan": "## Phase Summary Table",
  "hsdd-adr": "## Numbering and Filename",
  "hsdd-contract": "## Provisional Phase Ids and the Writer Rule",
};

test("the four authoring skills carry Writing for the Reader, word for word the same", () => {
  const first = section(skill(AUTHORS[0]), READER);
  assert.ok(first.length > 0, `${AUTHORS[0]} has no ${READER} section`);
  for (const s of AUTHORS) assert.equal(section(skill(s), READER), first, s);
});

test("each authoring skill's Writing for the Reader is the block of specification 3.2, byte for byte, in the place 3.1 names", () => {
  const block = specBlock("### 3.2 The text");
  assert.ok(block.startsWith(`${READER}\n\nTwo readers use this document.`), "the block of 3.2");
  assert.ok(block.includes("a decision of another node carries that node's id\n  (`acme.web D4`)"));
  for (const s of AUTHORS) {
    const t = skill(s);
    assert.equal(section(t, READER), `${block}\n`, s);
    const rest = t.slice(t.indexOf(`\n${READER}\n`) + 1);
    assert.equal(rest.slice(rest.indexOf("\n## ") + 1).split("\n")[0], AFTER_READER[s], `${s}: the next heading`);
  }
});

test("the gate on Writing for the Reader is the item of specification 3.3", () => {
  assert.equal(norm(specBlock("### 3.3 The gate")), GATE);
});

test("Writing for the Reader names the reader, six rules and one before-and-after pair", () => {
  const t = norm(section(skill("hsdd-spec"), READER));
  for (const s of [
    "breaks work into tickets by hand",
    "may read English as a second language",
    "has not read this skill, the source documents, or the conversation",
    "must not read the same fact twice",
    "**State each fact once.** This is a hard rule.",
    "**Leave out what the reader already has.**",
    "**Write a fact as a short labelled item.**",
    "**Write behaviour as a full sentence.**",
    "**Use common words, and introduce the project's own words.**",
    "**Write an id bare.**",
    "No document carries a list of where its ids are defined, because each kind of id has one place.",
    "`## Sources` of the root spec names the ids that each source document defines",
    "Before:",
    "After:",
  ]) assert.ok(t.includes(s), s);
});

test("each authoring skill gates on Writing for the Reader", () => {
  for (const s of AUTHORS) assert.ok(norm(skill(s)).includes(GATE), s);
});

test("a phase's Scope is a list of deliverables in the phase template", () => {
  const t = skill("hsdd-phase-plan");
  assert.ok(t.includes("- **Scope:**\n  - {one deliverable, as a full sentence that starts with a verb}\n"));
  assert.ok(!t.includes("- **Scope:** concrete, verifiable deliverable"));
  assert.ok(norm(t).includes("**Scope is a list of deliverables.**"));
  assert.ok(norm(t).includes("**A Scope is short.** It has about as many items as the phase has tasks"));
  assert.ok(norm(t).includes("**`## Sources` stays last.** When the node spec has a `## Sources` section (a root that is planned as one node), write the plan's sections before it."));
  assert.ok(norm(t).includes("- [ ] A Scope has about as many items as the phase has tasks, and no item is longer than two sentences."));
});

test("a node spec's sections are a table, and Decomposition strategy is conditional", () => {
  const t = norm(skill("hsdd-spec"));
  assert.ok(t.includes("**Sections of a node spec document,**"));
  assert.ok(t.includes("| `## Decomposition strategy` |"));
  assert.ok(t.includes("**Purpose is one sentence**"));
});

test("the Overview is a labelled list, and no authored document has a References section", () => {
  const spec = skill("hsdd-spec");
  assert.ok(norm(spec).includes("**Shape of the Overview.** The Overview is a list of labelled items. No paragraph comes before the list."));
  assert.ok(spec.includes("\n## Overview\n\n- **Primary flows:** "));
  const example = specBlock("### 4.3 The Overview");
  assert.ok(example.startsWith("## Overview\n\n- **Primary flows:** "), "the block of 4.3");
  assert.ok(spec.includes(`\n\`\`\`markdown\n${example}\n\`\`\`\n`), "the example of 4.3");
  assert.ok(norm(spec).includes("The list is at most about 150 words at the root and about 120 words in any other node."));
  for (const s of [...AUTHORS, "hsdd-config", "hsdd-reconcile"]) assert.ok(!skill(s).includes("References"), s);
});

test("the root's Sources names the ids each source defines, and is the last section", () => {
  const spec = skill("hsdd-spec");
  assert.ok(norm(spec).includes("**Defines** names the ids that the document defines (its user stories, its acceptance criteria, its section numbers). It is the one place in the tree that says where such an id is defined."));
  assert.ok(spec.includes("   - `docs/prd-fieldlog.md`\n     - **Authority:** approved PRD.\n     - **Governs:** product scope, teams, v1 features.\n     - **Defines:** US-1 to US-6, AC-1.1 to AC-6.3.\n"));
  assert.ok(norm(spec).includes("A root that already lists each source on one line keeps that form"));
  assert.ok(norm(spec).includes("**`## Sources` ends the root.** It is the one place that says which document defines a source id, so no node spec, ADR or contract carries a list of references."));
  assert.ok(norm(spec).includes("- [ ] `## Sources` is the last section of the root, and each source names the ids it defines."));
});

test("a parent states each fact about its children once", () => {
  const spec = skill("hsdd-spec");
  assert.ok(spec.includes("| `## Child nodes` | One table with a row per child: Node, Kind, Team, Purpose, Consumes, Produces, Spec file. | the node is internal |"));
  assert.ok(spec.includes("| `## Dependencies` | The Mermaid diagram, each edge labelled with its type and what it carries, the parent drawn as a frame and each child colored as below."));
  for (const gone of ["| `## Contract matrix` |", "| `## Dependency DAG` |", "| `## Dev flow` |"]) assert.ok(!spec.includes(gone), gone);
  assert.ok(norm(spec).includes("It holds no copy of a child's field block, no edge table and no contract matrix."));
  const rows = spec.split("\n").filter((l) => l.startsWith("| `## "));
  assert.equal(rows.at(-1).split("|")[1].trim(), "`## Sources`");
});

// ---------- hsdd-spec: specification chapters 4 and 5, as chapter 13 places them ----------
const SPEC_SKILL = skill("hsdd-spec");
const between = (text, a, b) => {
  const i = text.indexOf(a);
  const j = i < 0 ? -1 : text.indexOf(b, i + a.length);
  return i < 0 || j < 0 ? "" : text.slice(i, j);
};
const firstCells = (text) => text.split("\n").filter((l) => l.startsWith("| `## ")).map((l) => l.split("|")[1].trim());

test("hsdd-spec step 1 carries the Sources example of 4.8, the informative mark and the root field", () => {
  const step = between(SPEC_SKILL, "\n1. **Normalize the input.**", "\n2. **Identify child nodes");
  const example = specBlock("### 4.8 Sources");
  assert.ok(example.includes("- **Authority:** braindump, informative only, not decomposed: it repeats"), "the block of 4.8");
  assert.ok(step.includes(`   \`\`\`markdown\n${indent(example, "   ")}\n   \`\`\`\n`), "the example, as the specification gives it");
  for (const s of [
    "list each in a `## Sources` section, the last section of the root spec.",
    "Each source is one list item: the path or URL in backticks, then three labelled items, in the form below.",
    "(accepted RFC | approved PRD | draft | braindump | ticket | incident)",
    "A source that no node's `Sources` field names is marked on its Authority line with the words \"informative only, not decomposed\" and a reason, and has no Governs line.",
    "The root's `Sources` field lists the paths of the sources that govern the tree, without the informative ones.",
  ]) has(step, s);
});

test("hsdd-spec step 4 states what an edge without a contract carries, before either node is planned (5.1, 5.2)", () => {
  const step = between(SPEC_SKILL, "\n4. **Map the typed dependency DAG", "\n5. **Decide recursion per child.**");
  for (const s of [
    "An edge that carries a contract is labelled `{type}: {contract-id}@{version}` and matches the Consumes and Produces columns of the child-node table.",
    "**An edge that carries no contract.**",
    "State each such fact now, before either node is planned:",
    "| is the providing node's own choice about its own surface (the name of its script, the path and the exports of its module, its port), and a sibling only reads it | a decision `D{n}` in the providing child's file |",
    "| constrains how more than one node is built (one origin for two packages, a shared layout), or must outlive the node that provides it | an ADR, proposed as step 6 says |",
    "The entry is concrete: the name, the path, the exported names and what each reports, the port, the script and what it does.",
    "\"`web/src/api.ts` exports `signIn(username, password)` and `fetchProfile(token)`, takes a base URL, and reports a failure by the `code` of `login-api@v1`\"",
    "The edge label says what the edge carries and names the entry: `hard: the web app's API client (acme.web D4)`.",
    "This applies to an edge of type `hard` only: what an edge of type `contract`, `event` or `shared-model` carries is a contract.",
    "If the consumer tests against the thing with fixtures, or could be built in parallel against it, the thing is an interface and gets a contract (step 3).",
    "A fact that surfaces after the decomposition is added the same way, by a Touch on the providing node or by `hsdd-adr`.",
  ]) has(step, s);
  has(between(SPEC_SKILL, "\n6. **Record cross-cutting decisions as ADRs.**", "\n7. **Write one spec file per node.**"), "A node's own choice about its own surface, which a sibling only reads over a `hard` edge, stays a `D{n}` in that node's spec (step 4).");
});

test("hsdd-spec states the field values of 4.1 and the Team rule", () => {
  for (const s of [
    "**Purpose is one sentence** of at most 25 words: what the node does for whoever uses it.",
    "`Owns` and `Does not own` are lists of noun phrases separated by commas.",
    "`Isolation strategy` is one or two sentences; when it needs more, write it as a nested list under the field, one rule per item, each item on one line of the file.",
    "`Governed by` stands directly after `Produces`, where the template has it.",
    "Detail that does not fit a field goes to the Overview.",
    "A node whose children belong to more than one team carries no `Team` line: the Team column of its child-node table states the teams, and each child of such a node carries the line.",
    "- [ ] Under `multi-team`, every node whose team differs from its parent's carries `- **Team:**`, and so does every child of a parent that carries none; no node is owned by two teams.",
  ]) has(SPEC_SKILL, s);
});

test("hsdd-spec's sections table has the rows of 4.2 in the order of 4.2", () => {
  const rows = firstCells(between(SPEC14, "\n### 4.2 Sections and their order\n", "\n### 4.3 The Overview\n"));
  assert.equal(rows.length, 10, "the table of 4.2");
  assert.deepEqual(firstCells(SPEC_SKILL), rows);
  for (const s of [
    "| `## Dependencies` | The Mermaid diagram, each edge labelled with its type and what it carries, the parent drawn as a frame and each child colored as below. Then the order of work as a list, one item per wave: which nodes run in parallel and which wait. | the node is internal |",
    "| `## Observed surface` | What the extractor saw. `hsdd-adopt` writes it, and promotion keeps it. | the node is adopted |",
    "| `## Phase Plan` | The plan that `hsdd-phase-plan` writes. Its last subsection is the phase dependency graph. | the node is a leaf-parent that has been planned |",
    "| `## Governance updates (pending reconcile)` | The pending section that `hsdd-phase-plan` writes. | with the plan |",
  ]) has(SPEC_SKILL, s);
});

test("hsdd-spec's parent: the Team column, who keeps the row true, and no conversion (4.5, 4.9)", () => {
  const p = from(SPEC_SKILL, "**A parent states each fact about its children once.**");
  for (const s of [
    "Under `**Teams:** single-team` the Team column is left out.",
    "The table's Kind, Team, Purpose, Consumes and Produces columns are the one copy that stays: a reviewer reads the split from the table.",
    "`hsdd-reconcile` keeps Consumes and Produces equal to the child's field block, and a touch that changes a child's Team or Purpose changes the row with it.",
    "A parent written before this rule keeps the sections it has: keep them true when you touch it, add none of them to it or to a new parent, and never convert it to the new shape.",
  ]) has(p, s);
});

test("hsdd-spec carries the test of 4.4: the Overview or a decision", () => {
  const p = from(SPEC_SKILL, "**Where a rule lives: the Overview or a decision.**");
  for (const s of [
    "would the rule exist if the node had made no choice?",
    "- **Yes: the Overview.** The rule is behaviour that a source requires of the node.",
    "\"If `POST /api/login` answers 401, Login shows 'Incorrect username or password.' (AC-1.2)\"",
    "- **No: a decision `D{n}`.** The rule is a choice that the sources leave open, or one that the node settled among alternatives: a stack that no source fixes, where a value is stored, an answer to a case that the PRD does not state.",
    "A phase cites a decision by its id, and the phase context then carries the decision's text.",
    "The phase context does not carry the Overview, so a phase states an Overview rule in its own Scope item, with the source id.",
    "Do not thin an Overview by moving required behaviour into decisions, and do not write a decision for behaviour that a source already fixes.",
  ]) has(p, s);
});

test("hsdd-spec gives the entries of Decisions: a node decision, and a proposed ADR before and after its file (4.6)", () => {
  const p = from(SPEC_SKILL, "**Entries of `## Decisions`.**");
  for (const s of [
    "A node decision is `- **D{n}: {Title}.** {the rule, in full}`.",
    "An ADR that this node proposes and that has no file yet is one entry: the id, a title, and one or two sentences on what must be decided and why it spans more than one node.",
    "When `hsdd-adr` writes the ADR's file, it reduces that entry to the id and the title: `- **ADR-001: Session model.**`",
    "The decision, its status and what it affects are then stated in the ADR file and nowhere in the node spec.",
  ]) has(p, s);
});

test("hsdd-spec heads an open question's detail with a colon and says how a question is marked resolved (4.7)", () => {
  const oq = section(SPEC_SKILL, "## Open Questions (OQ)");
  has(oq, "then one `### {ID}: {title}` detail subsection per entry, with a colon, as a node, a phase and an ADR are headed");
  has(oq, "An existing heading in another form stays.");
  has(oq, "**Marking a question resolved.** The row's Status becomes `RESOLVED (date)`, its Waits on cell names the artifact that holds the answer, and the detail subsection gains one paragraph that opens \"Resolved on {date}\" and says who decided and where the answer is. The answer itself is stated in the artifact only.");
  assert.ok(!SPEC_SKILL.includes("### {ID} \u2014"), "the dash form");
  assert.ok(!SPEC_SKILL.includes("informative only \u2014"), "the dash in the informative mark");
  has(SPEC_SKILL, "with a table row and a `### {ID}: {title}` detail subsection");
  has(SPEC_SKILL, "marked in the root `## Sources` as \"informative only, not decomposed\", with a reason.");
});

test("hsdd-spec's graft, retirement and citation touch name the child-node table and the Defines line", () => {
  const graft = section(SPEC_SKILL, "## Graft Mode (adding a child to an already-decomposed node)");
  has(graft, "The parent's child-node table and its dependency diagram gain the new node, and so do its embedded child blocks in a parent that has them");
  has(graft, "An edge of the new child that carries no contract names its decision or its ADR, as step 4 says. When an existing sibling provides the fact, a Touch on that sibling adds the decision; the graft does not edit the sibling's file.");
  const retire = section(SPEC_SKILL, "## Retiring a Node");
  has(retire, "Its row in the parent's child-node table stays, so that the id still resolves.");
  has(section(SPEC_SKILL, "## Touch and Citation Touch"), "On the root, a citation touch that moves a source document also moves the path of its entry in `## Sources` and brings the entry's Defines line up to the ids that the new version defines.");
});

test("hsdd-spec carries the quality gates that chapter 13 names", () => {
  const gates = section(SPEC_SKILL, "## Quality Gates");
  for (const s of [
    "- [ ] Every edge of the diagram that carries a contract matches the Consumes and Produces columns of the child-node table.",
    "- [ ] Every edge that carries no contract says in its label what it carries and names the decision or the ADR that states it.",
    "- [ ] A new parent holds no copy of a child's field block, no edge table and no contract matrix.",
    "- [ ] `## Sources` is the last section of the root, and each source names the ids it defines.",
  ]) has(gates, s);
});

// ---------- hsdd-phase-plan: specification chapter 6, 5.3 and 5.4 ----------
const PLAN_SKILL = skill("hsdd-phase-plan");
const PLAN_TEMPLATE = between(PLAN_SKILL, "\n## Phase Template\n", "\n**Scope is a list of deliverables.**");

test("hsdd-phase-plan's phase template carries the lines of 6.1 and 6.5, and says tasks", () => {
  const scope = specBlock("### 6.1 Scope is a list of deliverables");
  assert.equal(scope, "- **Scope:**\n  - {one deliverable, as a full sentence that starts with a verb}\n  - {the next deliverable}");
  assert.ok(PLAN_TEMPLATE.includes(`\n${scope}\n`), "the Scope of 6.1");
  const [size, gate, ...dependencies] = specBlock("### 6.5 Size estimate, Gate and Dependencies").split("\n");
  assert.equal(size, "- **Size estimate:** ~N files (~N lines), <= 8 tasks");
  assert.equal(gate, '- **Gate:** exact command, or "node default"');
  assert.equal(dependencies.length, 3, "the Dependencies line of 6.5");
  for (const l of [size, gate, dependencies.join("\n")]) assert.ok(PLAN_TEMPLATE.includes(`\n${l}\n`), l);
  for (const [name, text] of Object.entries({
    template: PLAN_TEMPLATE,
    "sizing rule": section(PLAN_SKILL, "## Sizing: the Phase Equivalent"),
    checklist: section(PLAN_SKILL, "## Phase Design Checklist"),
    "review tiers": section(PLAN_SKILL, "## Review Tiers"),
  })) {
    assert.ok(text.length > 0, name);
    assert.ok(!text.includes("OpenSpec tasks"), `${name} says "OpenSpec tasks"`);
  }
  has(PLAN_SKILL, "A task is a task of the coding method's plan: a task of the plan file under the vanilla method, an OpenSpec task, or a task of a superpowers plan.");
  has(PLAN_SKILL, "A Size estimate that says \"OpenSpec tasks\" stays valid and is read the same way.");
  has(PLAN_SKILL, "Phases of one node depend on each other without a contract, so the field is not limited to contracts.");
  has(PLAN_SKILL, "A `Gate` of `node default` on a producing phase reads ``node default plus contract replay for {slug}: `{command}` ``.");
});

test("hsdd-phase-plan's Scope paragraphs carry 6.1 to 6.3", () => {
  for (const s of [
    "When the Scope must name an intake record, a finding id or a sweep record (Change Requests and Append Mode, below), that is the last item",
    "A retro phase from a sweep record has one item per commit, with its sha and the claim it staled, and then that last item.",
    "A Scope written on one line before v0.14.0 stays as written, and a plan appended to such a node writes only its new phases as lists.",
    "- What a contract, an ADR or a node decision states is cited by its id and not written again: `hsdd-config` copies those texts into the phase context.",
    "- What only a source document or the node's Overview states is written in the item, with the source id, because the phase context carries neither.",
    "- A rule is stated in the phase that implements it. Under `interfaces-first`, the first phase names a type or an interface and what it is for; the phase that implements the behaviour states the rule of the behaviour. One rule is never stated in two phases.",
    "**An assumption on an open question.** A plan that proceeds on an assumed answer to an open question that is not a gap in a contract writes the assumption in the Scope item that depends on it and marks it `(assumed, {OQ-id})`.",
    "The id makes the item a citation, so the resolved-question sweep of `hsdd-reconcile` finds it.",
    "When the answer differs from the assumption, that sweep routes the item back to this skill: a rewrite of an unshipped phase, or a new phase after a shipped one.",
    // v0.19 chapter 7 (§7.2) supersedes the last words of this sentence of 6.3.
    "A phase that must not start before the answer is still a waiting phase",
  ]) has(PLAN_SKILL, s);
});

test("hsdd-phase-plan states the first-phase rule for two or more phases, and the plan of one phase (6.4)", () => {
  const ordering = section(PLAN_SKILL, "## Phase Ordering (a named policy)");
  has(ordering, "**A plan of one phase.** The policies above describe a plan of two or more phases. A plan may have one phase: an integration node often does. That phase takes the review tier that its content earns, and the line that names the ordering policy says that the node has one phase and why.");
  assert.ok(!ordering.includes("**First phase (always):**"), "the first phase is not always there");
  const tiers = section(PLAN_SKILL, "## Review Tiers");
  has(tiers, "In a plan of two or more phases, a first phase that holds only types, interfaces and scaffolding is gate-only.");
  assert.ok(!tiers.includes("Phase 1 (types/scaffolding) is gate-only."));
});

test("hsdd-phase-plan's summary table uses full ids and none, and Depends on names phase ids only (6.6)", () => {
  const table = section(PLAN_SKILL, "## Phase Summary Table");
  const rows = table.split("\n").filter((l) => l.startsWith("| acme."));
  assert.equal(rows.length, 2, "two example rows with full dotted ids");
  assert.equal(rows[0].split("|")[5].trim(), "none");
  assert.equal(rows[1].split("|")[5].trim(), "acme.web.1");
  assert.ok(!table.includes("\u2014"), "an em dash in the section");
  for (const s of [
    "The Phase, Depends on and Collides with columns use the id form of the phase section headings. Write the full dotted id",
    "A plan that already uses the short form keeps it, and append mode keeps the form that the plan has.",
    "**Depends on names phase ids only**, or `none`.",
    "A dependency on another node is stated in the phase's Dependencies field and drawn as a dashed edge of the graph.",
    "Name a phase id of another node in the cell only when a contract's `produced_by` gives it with `phase_ids: final`.",
    "Never write a node id there: the plan extractor reads the cell as a list of phases and reports anything else as not parsed.",
    "An empty cell reads `none`.",
  ]) has(table, s);
});

test("hsdd-phase-plan puts the graph under ### Phase dependency graph, the last subsection of the plan (6.6)", () => {
  has(section(PLAN_SKILL, "## Phase Dependency Graph"), "The graph stands under the heading `### Phase dependency graph`, the last subsection of `## Phase Plan`, after the last phase section. Append mode adds phase sections before that heading and nodes to the graph.");
  has(between(PLAN_SKILL, "\n4. **Draw the phase dependency graph**", "\n5. **Assign a review tier**"), "under the heading `### Phase dependency graph`");
  has(section(PLAN_SKILL, "## Append Mode (a plan that already has phases)"), "New phase sections go before the heading `### Phase dependency graph`.");
  has(section(PLAN_SKILL, "## Phase Dependency Graph"), "The node at the other end of a dashed edge is labelled with the other node's id, or with the producing phase's id when a contract's `produced_by` gives it with `phase_ids: final`.");
});

test("hsdd-phase-plan's checklist carries the five items of 6.7 verbatim, and none of the four they replace", () => {
  const items = specBlock("### 6.7 The checklist").split(/\n(?=- \[ \] )/);
  assert.equal(items.length, 5, "the block of 6.7");
  const list = section(PLAN_SKILL, "## Phase Design Checklist");
  for (const item of items) assert.ok(list.includes(`\n${item}\n`), item);
  const at = (s) => list.indexOf(s);
  assert.ok(at(items[0]) < at(items[1]) && at(items[1]) < at(items[2]) && at(items[2]) < at(items[3]), "the order of the first four");
  const graph = "- [ ] The phase dependency graph is included as a Mermaid flowchart and matches the Dependencies fields.\n";
  assert.equal(at(items[4]), at(graph) + graph.length, "the fifth follows the item on the dependency graph");
  for (const gone of ["Phase 1 defines all", "Phases 2..N-1 are", "Each phase has <= 8 OpenSpec", "Phase N is testable"]) assert.ok(!list.includes(gone), gone);
  for (const kept of [
    "- [ ] Every Scope is a list of deliverables: each item a full sentence that starts with a verb, on one line of the file.",
    "- [ ] A Scope has about as many items as the phase has tasks, and no item is longer than two sentences.",
    "- [ ] When the node spec has a `## Sources` section, it is still the last section.",
    GATE,
  ]) has(list, kept);
});

test("hsdd-phase-plan keeps the line of 6.8 on a pair of phases kept separate", () => {
  has(PLAN_SKILL, "`Produces` goes on the phase whose real output the fixtures are replayed against, not on an earlier phase that only declares the types.");
  has(PLAN_SKILL, "a node draws what its own phases wait for and no edge to a node that consumes from it");
  has(PLAN_SKILL, "the contract id with its version, or the id of the decision or ADR that a `hard` edge names.");
  has(PLAN_SKILL, "The field names a phase that this phase takes something from directly, and not one that it reaches only through another phase.");
  has(section(PLAN_SKILL, "## Sizing: the Phase Equivalent"), "The line names the two phases, says that they stay separate, and gives the reason in the reviewer's words: \"Phases 6 and 7 stay separate. Phase 7 changes how passwords are stored, and that change is reviewed on its own.\" It describes the plan as it is, not the drafts that led to it.");
});

test("hsdd-reconcile states how a confirm, a draft's amend and an implied fact are read", () => {
  const r = read("skills/hsdd-reconcile/SKILL.md").replace(/\s+/g, " ");
  assert.ok(r.includes("A node's `confirm` replaces the provisional ids of that node and leaves the ids of other nodes as they are."), "confirm");
  assert.ok(r.includes("An amend to a contract whose `status` is `draft` is applied in place and bumps no version"), "a draft's amend");
  assert.ok(r.includes("names `hsdd-contract` as the step that adds the case"), "a guarantee with no fixture");
  assert.ok(r.includes("A fact that follows from what the node states counts as the same fact, and the report names the lines it follows from."), "an implied fact");
});

test("hsdd-phase-plan reads the parent's Dependencies and the decisions its edges name, and never a sibling's plan (5.3)", () => {
  const step = between(PLAN_SKILL, "\n2. **Reference the node spec.**", "\n3. **Define phases**");
  for (const s of [
    "Read the parent's `## Dependencies` section for the edges of this node.",
    "For each edge that carries no contract, read the decision or the ADR that the edge label names",
    "A phase that relies on a sibling's decision cites it with the node id in front (`acme.web D4`).",
    "`hsdd-config` then copies that decision into the phase context, so the Scope does not state the fact again.",
    "A decision of this node that a sibling reads over a `hard` edge is a fact this node owes: the phase that delivers it cites the `D{n}` in its Scope.",
  ]) has(step, s);
  const isolation = between(PLAN_SKILL, "**Sibling isolation.**", "\n## Phase Ordering");
  for (const s of [
    "Never open another node's `## Phase Plan`, its pending section or its worktree",
    "A contract is the only thing this node builds against before its producer ships.",
    "A sibling's node spec as `hsdd-spec` wrote it (purpose, contracts, `## Decisions`) is a shared decomposition artifact and fine to read.",
    "The edges of this node are in its parent's `## Dependencies`; for each edge that carries no contract, read the decision or the ADR that the edge label names.",
  ]) has(isolation, s);
  assert.ok(!PLAN_SKILL.includes("Contracts are the only inter-node knowledge"), "the sentence that 14.3 replaces");
});

test("hsdd-phase-plan emits a needs from note for a fact of a sibling that nothing states (5.4)", () => {
  const line = "- note: needs from `{node-id}`: {the fact, as this plan assumes it}";
  assert.ok(SPEC14.includes(`  ${line}\n`), "the line of 5.4");
  const template = between(PLAN_SKILL, "```markdown\n## Governance updates (pending reconcile)\n", "\n```\n");
  assert.ok(template.includes(`\n${line}\n`), "the pending template");
  for (const s of [
    "**A fact needed from a sibling (the same two tiers).**",
    "When this node needs a fact from a sibling that no contract, ADR or node decision states",
    "if the answer changes which phases exist or what they produce, stop and ask the human now.",
    "Otherwise write the assumption in the Scope item that depends on it and emit a `note` entry that opens `needs from`, as the template above shows.",
    "`hsdd-reconcile` checks that note before it drops it, against the sibling's spec, the ADRs and the sibling's plan.",
  ]) has(PLAN_SKILL, s);
});

// ---------- hsdd-adr: specification chapter 7, and the table of chapter 13 ----------
test("6.9 a rewrite of an unshipped phase: its readings", () => {
  const APPEND = section(PLAN_SKILL, "## Append Mode (a plan that already has phases)");
  for (const s of [
    "The rules of this skill apply to the rewritten phase as they apply to an appended phase: its size, its Scope and the checklist.",
    "A rewrite that changes no contract, ADR or convention writes the emission line with the words `No governance changes.` and no entry below it:",
    "A line `Reconciled ... by hsdd-reconcile` that the section already holds stays, and the new emission line goes below it.",
    "`> Emitted by hsdd-phase-plan on {YYYY-MM-DD}: rewrite of the unshipped phase {phase-id} for {the reason}. No governance changes.`",
    "The reason names what asked for the rewrite: an intake record, an open question, or the Learning of a verification doc with that doc's path.",
    "A phase that is at the task limit of one phase (8 tasks) takes a new behaviour into the existing Scope items that it changes. A phase below that limit may gain a Scope item, and its Size estimate is raised.",
  ]) has(APPEND, s);
});

test("6.2 a Scope item that cites a decision still says what the phase does with it", () => {
  has(PLAN_SKILL, "The item still says in one sentence what this phase does with the cited text: which screen or function, and in which case. The id carries the rule itself.");
});

const ADR_SKILL = skill("hsdd-adr");

test("hsdd-adr shapes Context, Decision and Consequences as 7.1 and 7.2 say", () => {
  const p = from(ADR_SKILL, "**Shape of the sections.**");
  for (const s of [
    "`## Context` is one short paragraph: the problem, and the constraint that forces a decision. It may say what the answer determines.",
    "It does not list the nodes and contracts that the decision affects: the frontmatter's `affects` is the one place for them.",
    "In an unattended run the decision ids follow the paragraph as a list, one per item, each saying what it covers.",
    "A decision with one part is one sentence.",
    "A decision with several parts opens with one sentence that names the choice. The parts follow as a numbered list, one rule per item. No item states again what the opening sentence says.",
    "`## Consequences` is a list, one consequence per item.",
    "**A project word is introduced at its first use in `## Decision`,** even when `## Context` has introduced it.",
    "`hsdd-config` copies Decision and Consequences into a phase context without Context, and a reviewer often reads the decision alone.",
  ]) has(p, s);
  assert.ok(!norm(ADR_SKILL).includes("and what the decision affects"), "Context no longer says what the decision affects");
});

test("hsdd-adr's link gate allows an id with no file yet, and the proposal's entry is reduced (7.3)", () => {
  const gates = section(ADR_SKILL, "## Quality Gates");
  has(gates, "- [ ] Every id in `affects` that has a file carries the matching link (`Governed by` in a node or a phase, `governed_by` in a contract). An id with no file yet is a forward reference, and the run's report names it.");
  assert.ok(!norm(gates).includes("- [ ] Every id in `affects` carries a matching `Governed by: [ADR-NNN]`."), "the gate that 7.3 replaces");
  has(gates, "- [ ] The entry of this ADR in the node spec that proposed it holds the id and the title only.");
  const linking = section(ADR_SKILL, "## Bidirectional Linking");
  has(linking, "**The proposal's entry.** When you write an ADR that a node spec proposed, reduce the proposal's entry in that spec's `## Decisions` to the id and the title: `- **ADR-001: Session model.**`");
  has(linking, "The decision, its status and what it affects are then stated in the ADR file and nowhere in the node spec.");
  has(linking, "In a node or a phase the line stands directly after `Produces`.");
  has(linking, "Name each forward reference in the run's report.");
});

test("hsdd-adr's table sends a node's own surface to a D{n}, in the words of chapter 13", () => {
  const table = between(ADR_SKILL, "\n### ADR or node-local `D{n}`?\n", "\nAn ADR records the *decision*.");
  const rows = table.split("\n").filter((l) => l.startsWith("| ")).slice(1);
  assert.deepEqual(rows, [
    "| constrains how more than one node or contract is built | ADR (file) |",
    "| must outlive the node that introduced it | ADR (file) |",
    "| is internal to one node and dies with it | `D{n}` in that node spec, not a file |",
    "| is the node's own choice about its own surface, which a sibling reads over a `hard` edge | `D{n}` in that node spec, not a file |",
  ]);
  has(table, "Promote a `D{n}` to an ADR later if a second node comes to be constrained by it.");
  assert.ok(!norm(table).includes("comes to depend on it"));
});

// ---------- hsdd-contract: specification chapter 8 ----------
const CONTRACT_SKILL = skill("hsdd-contract");
// The contract that the skill's template shows, as a file.
const CONTRACT_TEMPLATE = between(CONTRACT_SKILL, "Write to `hsdd/contract/{slug}.md`:\n\n```markdown\n", "\n```\n").replace(/^.*```markdown\n/s, "");

test("hsdd-contract's Versioning template states no version and no status (8.1)", () => {
  const c = parseContract(CONTRACT_TEMPLATE, "hsdd/contract/auth-token.md");
  assert.equal(c.slug, "auth-token");
  assert.equal(c.breakingLine, "removing or retyping a claim field, or shortening `exp`.");
  assert.deepEqual(c.versioningText.split("\n"), ["- Breaking: removing or retyping a claim field, or shortening `exp`."]);
  has(CONTRACT_SKILL, "`## Versioning` holds that line, a `Not breaking:` line when the contract needs one, and, in a version after the first, the migration note with its mode. No line states the version or the status again: the frontmatter has them.");
});

test("hsdd-contract's Validation template is the one of 8.2, and hsdd-auto's reader takes one schema path and one fixture path from it", () => {
  const block = specBlock("### 8.2 Validation").split("\n");
  assert.deepEqual(block.slice(0, 4), ["## Validation", "", "- schema: hsdd/contract/schema/{slug}.schema.json", "- fixture: hsdd/contract/fixture/{slug}/"]);
  const labels = block.slice(4).filter((l) => l.startsWith("- **")).map((l) => l.slice(0, l.indexOf(":**") + 3));
  assert.deepEqual(labels, ["- **Schema format:**", "- **Example payload:**", "- **Replay:**", "- **Shared code:**"]);
  const section = `## Validation\n${block.slice(2).join("\n").replaceAll("{slug}", "auth-token")}`;
  assert.ok(CONTRACT_TEMPLATE.endsWith(`\n${section}`), "the template's Validation section");
  const expected = [
    { kind: "schema", path: "hsdd/contract/schema/auth-token.schema.json" },
    { kind: "fixture", path: "hsdd/contract/fixture/auth-token/" },
  ];
  assert.deepEqual(parseContract(CONTRACT_TEMPLATE, "hsdd/contract/auth-token.md").validationPaths, expected);
  // The same reader on the block of the specification, and on the label that 8.2 rules out.
  assert.equal(parseContract(`# Contract: x\n\n${block.join("\n")}\n`, "hsdd/contract/x.md").validationPaths.length, 2);
  assert.equal(parseContract("# Contract: x\n\n## Validation\n- **Schema:** JSON Schema 2020-12\n", "hsdd/contract/x.md").validationPaths.length, 1);
  for (const s of [
    "**The `## Validation` section** opens with the two path lines, which scripts and `hsdd-reconcile` read.",
    "Labelled items follow, each written only when it has something to say.",
    "No label is `schema`, `fixture` or `fixtures` alone: `hsdd-auto` reads a list item that opens with one of those words and a colon as a path line, with or without bold marks.",
    "The schema and the fixtures need no owner line.",
  ]) has(CONTRACT_SKILL, s);
});

test("hsdd-contract gives the default shape of an example payload and what Replay states (8.3)", () => {
  const spec = between(SPEC14, "\n### 8.3 The shape of an example payload\n", "\n### 8.4 The rest of the body\n");
  const shape = between(spec, "- One JSON file per case, named `{case}.json`.", "\n\n**Replay** then states four things:");
  const replay = between(spec, "- which values differ at every run", "\n\nThe other kinds keep");
  assert.equal(shape.split("\n").filter((l) => l.startsWith("- ")).length, 6, "the six items of 8.3");
  assert.equal(replay.split("\n").filter((l) => l.startsWith("- ")).length, 4, "the four items of 8.3");
  const p = from(CONTRACT_SKILL, "**The shape of an example payload.**");
  assert.ok(p.includes(`\n${shape}\n`), "the default fields, as the specification gives them");
  assert.ok(p.includes(`\n${replay}\n`), "what Replay states, as the specification gives it");
  for (const s of [
    "A contract of kind `api` or `event` states under **Example payload** and **Replay** what one fixture file holds and how a test replays it.",
    "Use this shape unless the contract's Validation states another:",
    "An adopted `v0` contract keeps the fixtures that adoption lifted, in the shape they have.",
  ]) has(p, s);
  has(section(CONTRACT_SKILL, "## Quality Gates"), "- [ ] A contract of kind `api` or `event` states under **Example payload** and **Replay** what one fixture file holds and how a test replays it.");
});

test("hsdd-contract's gate on an owner covers shared code only (8.2)", () => {
  const gates = section(CONTRACT_SKILL, "## Quality Gates");
  has(gates, "- [ ] Every code-level artifact that both sides consume and a phase writes (a types file, a shared package) names its path and its owning phase under **Shared code**.");
  assert.ok(!norm(gates).includes("`hsdd-contract` for validation artifacts"), "the owner line for the schema and the fixtures");
});

test("hsdd-contract closes an open question in its owning spec, the row and one paragraph (8.5)", () => {
  const p = from(CONTRACT_SKILL, "**Closing an open question.**");
  for (const s of [
    "When authoring a contract settles an open question, land the answer in the contract and mark the question resolved in its owning spec",
    "the row's Status becomes `RESOLVED (date)`, its Waits on cell names the contract, and the detail subsection gains one paragraph that opens \"Resolved on {date}\" and says who decided and where the answer is.",
    "Change nothing else in that file, and state the answer in the contract only.",
    "The run's report names `hsdd-reconcile`'s sweep of citations as the next step.",
    "In an unattended run the table of Unattended runs routes this edit to the owning node.",
  ]) has(p, s);
});

test("hsdd-contract writes the Interface and the Guarantees as 8.4 says", () => {
  has(CONTRACT_SKILL, "In the Interface and the Guarantees, a field is a table row or a labelled item, and what the producer answers on which condition is a full sentence.");
  has(CONTRACT_SKILL, "Each bullet under `## Guarantees / invariants` opens `G{n}:`");
});

test("hsdd-contract no longer calls a contract the only thing a node may know about another (14.3)", () => {
  assert.ok(!CONTRACT_SKILL.includes("thing one HSDD node may know about another"));
  has(CONTRACT_SKILL, "A contract is the **only** thing one HSDD node builds against before its producer ships.");
});

// ---------- hsdd-spec's conventions template: the strings of chapter 13 ----------
test("the conventions template says tasks, marks what holds under openspec only, and names sibling needs", () => {
  const c = read("skills/hsdd-spec/templates/conventions.md");
  has(c, "- One Phase Equivalent (PE) per phase: <= 8 tasks, roughly <= 400 changed lines of non-generated code");
  assert.ok(!c.includes("OpenSpec tasks"), "the sizing line");
  assert.ok(c.includes("\n## OpenSpec init (coding method `openspec` only)\n"), "the heading");
  assert.ok(c.includes("\n- **`openspec/config.yaml` is ephemeral working state (coding method `openspec` only).** "), "the ephemeral config.yaml");
  assert.ok(c.includes("\n- **Capability naming (coding method `openspec` only).** "), "capability naming");
  assert.equal(c.split("(coding method `openspec` only)").length - 1, 3, "three marks");
  assert.ok(c.replace(/\s+/g, " ").includes("A parent whose children belong to several teams has no `Team` line: the Team column of its child-node table names them."), "the Teams paragraph");
  assert.ok(c.replace(/\s+/g, " ").includes("one `### {ID}: {title}` detail subsection per entry"), "the open-question heading");
  assert.ok(c.includes("\n### Execution protocol (per-phase coding cycles)\n"), "the protocol's heading");
  assert.ok(c.includes("Obra's superpowers (github.com/obra/superpowers), wired into the coding method by hsdd-config:"), "the companion-skills line");
  has(c, "contracts, and the decision that a `hard` edge names, are the only inter-node knowledge.");
  has(c, "(`confirm` / `note` / `amend` / `request` entries). A `note` that opens `needs from` states a fact that the plan assumes about a sibling and that no contract, ADR or decision states.");
});

test("hsdd-spec keeps an interface's answers out of decisions and leaves Governed by to hsdd-adr", () => {
  const s = read("skills/hsdd-spec/SKILL.md").replace(/\s+/g, " ");
  assert.ok(s.includes("What an interface answers (a status, a field and its type, an error code) is stated by its contract."), "the contract's facts");
  assert.ok(s.includes("write no `D{n}` for it: name it in your report as a fact for `hsdd-contract`"), "no decision for it");
  assert.ok(s.includes("This skill writes no `Governed by` line for an ADR that has no file."), "Governed by");
  assert.ok(s.includes("When the owner has already decided it, the first sentence states the decision."), "an accepted proposal");
  assert.ok(s.includes("keep the rules and shorten the other items"), "the count and the required rules");
  assert.ok(s.includes("A rule with several parts is a nested list under the entry."), "a decision with parts");
  assert.ok(s.includes("a stack that no source fixes"), "a stack that a source fixes is not a decision");
  assert.ok(s.includes("the pair has two edges in the diagram: the `contract` edge and the `hard` edge"), "two edges for one pair");
});

test("the phase context's node section is headed Node, and its Goal takes a list Scope", () => {
  const t = skill("hsdd-config");
  assert.ok(t.includes("\n## Node\n- Node: {node-id} · {the node's Purpose value, verbatim}\n"));
  assert.ok(norm(t).includes("**Goal:** the phase's Scope value."));
  const source = specBlock("### 9.5 Source lines");
  assert.equal(source, "- Source: {path}, defines {the ids of its Defines line}");
  assert.ok(t.includes(`\n${source}\n\`\`\`\n`), "the Source line of 9.5 ends the template");
  assert.ok(norm(t).includes("write one Source line for each document that the node's `Sources` field names: its path, and the ids that its entry in the root spec's `## Sources` says it defines, copied verbatim."));
  for (const p of ["skills/hsdd-config/SKILL.md", "docs/users-guide.md", "docs/guide/guide.js"]) {
    assert.ok(read(p).length > 0, p);
    assert.ok(!read(p).includes("Where it sits"), p);
  }
});

// ---------- hsdd-config: specification chapter 9 ----------
const CONFIG_SKILL = skill("hsdd-config");
const CONTEXT_TEMPLATE = between(CONFIG_SKILL, "```markdown\n<!-- hsdd-phase-context {", "\n```\n");
const CONTEXT_FILLING = between(CONFIG_SKILL, "\n**Filling it:**\n", "\n**Rules:**\n");
const SUPERPOWERS = between(CONFIG_SKILL, "\n## The Superpowers Derivative\n", "\n### Running a phase with superpowers\n");
const SWITCH = section(CONFIG_SKILL, "## Phase Context Switch (before the coding session)");
const switchStep = (n) => between(SWITCH, `\n${n}. **`, `\n${n + 1}. **`);

test("hsdd-config fills Decisions with a decision cited with a node id, own node first (9.3)", () => {
  assert.ok(CONTEXT_TEMPLATE.includes("\n### {node-id} {D-id} · node decision\n"), "the heading");
  const p = between(CONTEXT_FILLING, "- **Decisions:**", "- **Open questions:**");
  for (const s of [
    "Then every node decision the Phase block cites: a bare `D{n}` (a range `D{n} to D{m}` cites each id in it) from the phase's own node, and a decision cited with a node id in front (`acme.web D4`) from that node's spec.",
    "Each is copied verbatim from the Decisions section of its node's spec, the own node's first, in number order, then other nodes' in the order the Phase block first names each node, in number order within a node.",
  ]) has(p, s);
});

test("hsdd-config lists every open question the file names, in the order the file first names them (9.4)", () => {
  const p = between(CONTEXT_FILLING, "- **Open questions:**", "- **Contract replay and Grandfathered lines:**");
  has(p, "every open-question id that the file names: in the Phase block, in an inlined contract, in an inlined ADR or in an inlined node decision");
  has(p, "The lines stand in the order in which the file first names each id, from the top.");
});

test("hsdd-config's Source lines: the path alone when no ids are named or the root lists one line per source (9.5)", () => {
  const p = between(CONTEXT_FILLING, "- **Links:**", "- **Spec SHA:**");
  has(p, "When the entry names no ids, or the root lists its sources on one line each, the line is the path alone.");
  has(p, "Omit the lines when the node has no `Sources` field.");
});

test("hsdd-config's self-contained gate lists a decision cited with a node id (chapter 13)", () => {
  has(switchStep(9), "and every `D{n}` in the Phase block, bare or with a node id in front (`acme.web D4`), and confirm each has its subsection or line.");
  has(between(CONFIG_SKILL, "\n**Rules:**\n", "\n## The OpenSpec Derivative\n"), "every node decision the Phase block cites, a bare `D{n}` or one with a node id in front, has its text inline in its section");
  has(between(CONFIG_SKILL, "\n**Rules:**\n", "\n## The OpenSpec Derivative\n"), "A source id (`AC-1.2`, `RFC §3`) has its place instead of its text: the Source line of the document that defines it.");
  has(section(CONFIG_SKILL, "## Quality Gates"), "and every node decision the Phase block cites, bare or with a node id in front, has its text inline");
});

// The readings of 9.6, one test each, in the place chapter 13 names.
test("9.6 blank lines: the template shows them and a filling rule states them", () => {
  for (const s of [
    "\n## Goal\n\n{the phase's Scope value, verbatim}\n\n## Node\n",
    "\n## Phase\n\n{the phase's bullet block, verbatim, except",
    "in backticks}\n\n## Contracts\n",
    "\n### {contract-id}@{version} · {consumes|produces|referenced} · {status}\n\n**Interface**\n\n{the contract's Interface section body, verbatim}\n\n**Guarantees**\n\n{the contract's Guarantees section body, verbatim}\n\n**Validation**\n\n{the contract's Validation section body, verbatim}\n\n## Decisions\n",
    "\n### ADR-{nnn}: {title} · {status}\n\n**Decision**\n\n{the ADR's Decision section body, verbatim}\n\n**Consequences**\n\n{the ADR's Consequences section body, verbatim}\n\n### {node-id} {D-id} · node decision\n\n{the decision's entry in the node spec's Decisions section, verbatim}\n\n## Open questions\n",
  ]) assert.ok(CONTEXT_TEMPLATE.includes(s), s);
  has(CONTEXT_FILLING, "- **Blank lines:** every copied body and every bold label line (`**Interface**`, `**Decision**`) has one blank line before it and one after it, as the template shows. Without them a label that follows a list renders as part of the list.");
});

test("9.6 Guarantees: the label, and the section its body comes from", () => {
  has(between(CONTEXT_FILLING, "- **Contracts:**", "- **Decisions:**"), "The label is `**Guarantees**`, and its body is the body of the contract section whose heading starts with `## Guarantees`.");
});

test("9.6 a contract's own headings are copied as written, at the level they have", () => {
  has(between(CONTEXT_FILLING, "- **Contracts:**", "- **Decisions:**"), "A contract's own headings are copied as written, at the level they have; a contract subsection of the context is told from them by the ` · ` in its heading.");
});

test("9.6 the Links line of the phase section quotes the heading with its ### marks", () => {
  has(between(CONTEXT_FILLING, "- **Links:**", "- **Spec SHA:**"), "The Phase section line quotes the heading line as written, with its `###` marks.");
  assert.ok(CONTEXT_TEMPLATE.includes('\n- Phase section: hsdd/spec/{node-id}.md, heading "{the phase\'s heading line as written, with its ### marks}"\n'), "the template's line");
});

test("9.6 Gate: only the words node default are replaced (the template, a filling rule and the switch's step 3)", () => {
  has(CONTEXT_TEMPLATE, "{the phase's bullet block, verbatim, except that in its Gate the words `node default` are replaced by the plan's default gate command in backticks}");
  has(CONTEXT_FILLING, "- **Gate:** the words `node default` are replaced by the plan's default gate command in backticks, and the rest of the line stays as written.");
  has(switchStep(3), "If the phase's Gate contains the words `node default` and the plan has no `**Default gate:**` line, stop and report the missing line.");
  has(switchStep(3), "Replace only those words, and keep the rest of the Gate as written.");
});

test("9.6 constraint 4 takes the resolved Gate value, with backticks only around one bare command", () => {
  has(between(SUPERPOWERS, "- **{gate command}**", "- **{tier line}**"), "Constraint 4 takes that resolved value. Write the template's backticks only when the value is one bare command. A value that already carries backticks is written as it is, never with a second pair.");
});

test("9.6 constraint 8 ends with one period: the three tier lines carry none", () => {
  const p = between(SUPERPOWERS, "- **{tier line}**", "- **{execution skill}**");
  for (const s of [
    "- gate-only: `no design discussion in the plan; slim verification doc`",
    "- spot-check: `design notes only for a decision this phase actually settles; short verification doc`",
    "- full-review: `design rationale for every non-obvious choice; full verification doc`",
    "The lines carry no period: constraint 8 ends with the one period of the template.",
  ]) has(p, s);
  assert.ok(SUPERPOWERS.includes("\n8. Review tier {review tier}: {tier line}.\n"), "the template's constraint 8");
});

test("9.6 constraint 11: none without a tech skill, and the braces are never copied", () => {
  has(from(SUPERPOWERS, "- **Constraint 11**"), "With none, there is no constraint 11 and `{last}` is 10. The braces of the template line are never copied.");
});

test("9.6 {N} is the number in the Size estimate, whichever word follows it", () => {
  has(between(SUPERPOWERS, "- **{N}**", "- **{gate command}**"), "is the number of tasks in the phase's Size estimate, whichever word follows it (`<= 7 tasks` and `<= 7 OpenSpec tasks` both give 7).");
});

test("9.3 the Decisions section also takes an ADR that an inlined text names", () => {
  has(CONTEXT_FILLING, "every ADR that an inlined ADR or an inlined node decision names; each once, in ADR number order.");
  has(CONTEXT_FILLING, "names in its `governed_by` frontmatter");
});

test("9.6 dependency phase: what the switch's step 5 checks", () => {
  for (const s of [
    "A dependency phase is a phase id that the phase's Dependencies field or its Depends on cell names.",
    "When Dependencies names a node that this phase waits for, the dependency phases are every phase of that node over a `hard` edge, and otherwise the phases of that node in the `produced_by` of each contract that this phase consumes from it.",
    "A node that the field names only to say that it need not have shipped is not a dependency.",
    "The edges between two nodes are the ones the Dependencies section of their parent's spec declares.",
    "That holds when the field says so for the gate, even if the Verification line uses that node once it has shipped.",
    "A merged branch is a branch of that phase merged into the main line; where phases are built on the main line itself, the verification doc alone decides.",
  ]) has(switchStep(5), s);
  has(switchStep(6), "An emission line that reads `No governance changes.` and holds no entry gives no warning.");
});

test("9.6 the profile line: a line that starts with the words, not a sentence that holds them", () => {
  has(switchStep(1), "The profile is declared by a line of `hsdd/conventions.md` that starts with `Profile: standalone-spec-repo`, with or without bold marks. The same words inside a sentence declare nothing.");
});

// ---------- hsdd-reconcile: specification chapter 10 ----------
const RECONCILE_SKILL = skill("hsdd-reconcile");
const PROCESS = section(RECONCILE_SKILL, "## Process");
const processStep = (n) => between(PROCESS, `\n${n}. **`, `\n${n + 1}. **`);

test("hsdd-reconcile's version ripple names its targets by the shape of the tree (10.1)", () => {
  const step = processStep(4);
  for (const s of [
    "the parent's child-node table (Consumes, Produces) and the edge labels of its diagram",
    "in a tree that has them, the parent's embedded child block (`Produces`, `Consumes`, and `Sources`, which append mode extends), its edge table and the root's contract matrix",
    "A change request that a node's `Sources` gained joins the root's `## Sources` in the form that the section has: as a labelled item with Authority and Governs, and with Defines when the request defines ids, or on one line.",
    "Its authority is the one its intake record gives.",
  ]) has(step, s);
  has(section(RECONCILE_SKILL, "## Quality Gates"), "every copy above a drained node matches its header: the parent's child-node table and the edge labels of its diagram, and, in a tree that has them, the embedded child block, the edge table and the root's contract matrix");
});

test("hsdd-reconcile changes the schema and the fixtures with the body, in one change (10.2)", () => {
  has(processStep(5), "When the answer changes what the schema or a fixture states, apply it to the contract's body, its schema and its fixtures in the same change: a body that disagrees with its schema between two runs is the worse state.");
  has(processStep(5), "Creating a validation artifact that is missing stays `hsdd-contract`'s step (step 7).");
  has(processStep(6), "An amend that changes what the schema or a fixture states changes the body, the schema and the fixtures in the same change, as in step 5.");
});

test("hsdd-reconcile checks a needs from note against the named node before it drops it: the three cases of 10.3", () => {
  const step = processStep(10);
  has(step, "A note that opens `needs from` states a fact that a plan assumes about a sibling. Check it against the spec of the node it names, the ADRs and that node's plan before you drop it:");
  const rows = step.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("| ")).slice(1);
  assert.deepEqual(rows, [
    "| the same fact | drop the note |",
    "| a different fact | treat it as a collision (step 3): quote both sides, the human decides, and the losing plan is updated to match |",
    "| nothing | ask the human for the fact, name the step that records it (`hsdd-spec`'s Touch on the providing node, or `hsdd-adr`), and update the phases that assumed otherwise as after a collision |",
  ]);
  has(processStep(3), "or a `note` that opens `needs from` whose fact the named node's spec, an ADR or that node's plan states differently (step 10)");
  const entry = RECONCILE_SKILL.split("\n").find((l) => l.startsWith("| `note` |")) ?? "";
  assert.equal(entry, "| `note` | `hsdd/conventions.md` | apply only if it changes a convention; drop derived facts; check a note that opens `needs from` against the named node's spec, the ADRs and its plan before dropping it (step 10) |");
  has(section(RECONCILE_SKILL, "## Quality Gates"), "- [ ] No note that opens `needs from` was dropped unchecked: each was compared with the named node's spec, the ADRs and that node's plan, and a different or a missing fact went to the human.");
});

test("hsdd-reconcile's sweep routes a wrong assumption on an open question to hsdd-phase-plan (6.3)", () => {
  has(processStep(13), "A Scope item marked `(assumed, {OQ-id})` whose assumption differs from the answer is not rewritten here: route it to `hsdd-phase-plan`, which rewrites an unshipped phase or appends a phase after a shipped one.");
});

test("hsdd-reconcile's stamp replaces the Emitted by lines too, one stamp per drain (10.4)", () => {
  const step = processStep(11);
  for (const s of [
    "**Stamp each drained section**, replacing its \"Emitted by\" lines and its entries with one line:",
    "`> Reconciled {YYYY-MM-DD} by hsdd-reconcile. Drained entries are in git history.`",
    "A later append writes a new \"Emitted by\" block and its entries below the stamp, and the next drain replaces those with a second stamp line.",
    "The section therefore holds one stamp per drain, oldest first, and then either an undrained block or nothing.",
  ]) has(step, s);
});

const PHASE = `### acme.web.1: App skeleton

- **Consumes:** [auth-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001]
- **Scope:**
  - Create the \`web/\` package with React 19 and Vite.
  - Add the API client. It decides its result by status, never by message.
  - This phase is planned per hsdd/management/2026-10-30-intake-add-phone.md and covers commit abc1234.
- **Size estimate:** ~10 files (~300 lines), <= 6 OpenSpec tasks
- **Gate:** node default
- **Verification:** the placeholder page is served.
- **Review tier:** spot-check
- **Dependencies:** none
`;

test("every copy of the field-block reader takes a Scope written as a list", () => {
  for (const [name, fieldBlock, toLines] of [
    ["hsdd-summary", summaryFieldBlock, summaryToLines],
    ["hsdd-intake", intakeFieldBlock, intakeToLines],
    ["hsdd-seal", sealFieldBlock, sealToLines],
  ]) {
    const fb = fieldBlock(toLines(PHASE), 1);
    assert.ok(fb, name);
    const items = fb.fields.Scope.value.split("\n");
    assert.equal(items.length, 3, name);
    assert.ok(items.every((l) => l.startsWith("- ")), name);
    assert.equal(fb.fields["Size estimate"].value, "~10 files (~300 lines), <= 6 OpenSpec tasks", name);
    assert.equal(fb.fields["Review tier"].value, "spot-check", name);
    assert.equal(fb.fields.Dependencies.value, "none", name);
  }
});

test("the summary page shows a list Scope as a list, and a sweep still finds its sha", () => {
  const scope = summaryFieldBlock(summaryToLines(PHASE), 1).fields.Scope.value;
  const page = block(scope).s;
  assert.ok(page.startsWith("<ul><li>Create the <code>web/</code> package"), page);
  assert.equal((page.match(/<li>/g) ?? []).length, 3);
  assert.deepEqual(shaTokensIn(scope), ["abc1234"]);
});

test("hsdd-auto reads a phase's contracts and ADRs around a list Scope", () => {
  const spec = `# acme.web: Web app\n\n- **Kind:** leaf-parent\n- **Purpose:** show the screens\n- **Consumes:** [auth-api@v1]\n- **Produces:** none\n\n## Overview\n\n- **Screens:** Login and Home.\n\n## Phase Plan\n\n${PHASE}\n## Sources\n\n- docs/prd.md\n  - **Authority:** approved PRD.\n  - **Defines:** US-1 to US-3.\n`;
  const node = parseNodeSpec(spec, "hsdd/spec/acme.web.md");
  const phase = (node.phases ?? []).find((p) => p.id === "acme.web.1");
  assert.ok(phase, JSON.stringify(node.phases));
  assert.deepEqual(phase.consumes.map((c) => `${c.slug}@${c.version}`), ["auth-api@v1"]);
  assert.deepEqual(phase.produces, []);
  assert.deepEqual(phase.governedBy, ["ADR-001"]);
  assert.deepEqual((node.phases ?? []).map((p) => p.id), ["acme.web.1"]);
});
