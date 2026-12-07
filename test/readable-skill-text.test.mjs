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
import { parseNodeSpec } from "../skills/hsdd-auto/scripts/lib/tree.mjs";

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

const AUTHORS = ["hsdd-spec", "hsdd-phase-plan", "hsdd-adr", "hsdd-contract"];
const READER = "## Writing for the Reader";
const GATE = "- [ ] The text follows Writing for the Reader: each fact once, facts as short labelled items, behaviour as full sentences, the project's own words introduced, and ids bare.";

test("the four authoring skills carry Writing for the Reader, word for word the same", () => {
  const first = section(skill(AUTHORS[0]), READER);
  assert.ok(first.length > 0, `${AUTHORS[0]} has no ${READER} section`);
  for (const s of AUTHORS) assert.equal(section(skill(s), READER), first, s);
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
  for (const s of [...AUTHORS, "hsdd-config", "hsdd-reconcile"]) assert.ok(!skill(s).includes("References"), s);
});

test("the root's Sources names the ids each source defines, and is the last section", () => {
  const spec = skill("hsdd-spec");
  assert.ok(norm(spec).includes("**Defines** names the ids that the document defines (its user stories, its acceptance criteria, its section numbers). It is the one place in the tree that says where such an id is defined."));
  assert.ok(spec.includes("   - `docs/prd-fieldlog.md`\n     - **Authority:** approved PRD.\n     - **Governs:** product scope, teams, v1 features.\n     - **Defines:** US-1 to US-6, AC-1.1 to AC-6.3.\n   ```"));
  assert.ok(norm(spec).includes("A root that already lists each source on one line keeps that form"));
  assert.ok(norm(spec).includes("**`## Sources` ends the root.** It is the one place that says which document defines a source id, so no node spec, ADR or contract carries a list of references."));
  assert.ok(norm(spec).includes("- [ ] `## Sources` is the last section of the root, and each source names the ids it defines."));
});

test("a parent states each fact about its children once", () => {
  const spec = skill("hsdd-spec");
  assert.ok(spec.includes("| `## Child nodes` | One table with a row per child: Node, Team, Purpose, Consumes, Produces, Spec file. | the node is internal |"));
  assert.ok(spec.includes("| `## Dependencies` | The Mermaid diagram, each edge labelled with its type and what it carries."));
  for (const gone of ["| `## Contract matrix` |", "| `## Dependency DAG` |", "| `## Dev flow` |"]) assert.ok(!spec.includes(gone), gone);
  assert.ok(norm(spec).includes("It holds no copy of a child's field block, no edge table and no contract matrix."));
  const rows = spec.split("\n").filter((l) => l.startsWith("| `## "));
  assert.equal(rows.at(-1).split("|")[1].trim(), "`## Sources`");
});

test("the phase context's node section is headed Node, and its Goal takes a list Scope", () => {
  const t = skill("hsdd-config");
  assert.ok(t.includes("\n## Node\n- Node: {node-id} · {the node's Purpose value, verbatim}\n"));
  assert.ok(norm(t).includes("**Goal:** the phase's Scope value."));
  assert.ok(t.includes("\n- Source: {path}, defines {the ids its entry in the root's ## Sources names}\n```\n"));
  assert.ok(norm(t).includes("write one Source line for each document that the node's `Sources` field names: its path, and the ids that its entry in the root spec's `## Sources` says it defines, copied verbatim."));
  for (const p of ["skills/hsdd-config/SKILL.md", "docs/users-guide.md", "docs/guide/guide.js"]) {
    assert.ok(read(p).length > 0, p);
    assert.ok(!read(p).includes("Where it sits"), p);
  }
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
