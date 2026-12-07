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
const GATE = "- [ ] The text follows Writing for the Reader: each fact once, facts as short labelled items, behaviour as full sentences, the project's own words introduced, and ids bare with a References list.";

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
    "**Write an id bare, and list once where it is defined.**",
    "An id that this document defines, such as one of its decisions or phases, needs nothing more.",
    "`## References` is the last section of the document and has no line for an id that the document does not use.",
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
  assert.ok(norm(t).includes("**The plan writes ids bare.** `## References` is the last section of the node spec"));
  assert.ok(norm(t).includes("Write the plan's sections before it, so that it stays last."));
  assert.ok(norm(t).includes("- [ ] A Scope has about as many items as the phase has tasks, and no item is longer than two sentences."));
});

test("a node spec's sections are a table, and Decomposition strategy is conditional", () => {
  const t = norm(skill("hsdd-spec"));
  assert.ok(t.includes("**Sections of a node spec document,**"));
  assert.ok(t.includes("| `## Decomposition strategy` |"));
  assert.ok(t.includes("**Purpose is one sentence**"));
});

test("the Overview is a labelled list, and References is the last section of every authored document", () => {
  const spec = skill("hsdd-spec");
  assert.ok(norm(spec).includes("**Shape of the Overview.** The Overview is a list of labelled items. No paragraph comes before the list."));
  assert.ok(spec.includes("\n## Overview\n\n- **Primary flows:** "));
  assert.ok(!spec.includes("### References"));
  assert.ok(norm(spec).includes("**Sources and References end the document.** `## References` is the last section"));
  assert.ok(spec.includes("\n## References\n\n- ADR-001, ADR-002: `hsdd/adr/`.\n- `checkout-api@v1`: `hsdd/contract/checkout-api.md`.\n```"));
  assert.ok(norm(skill("hsdd-adr")).includes("`## References` is the last section of the ADR"));
  assert.ok(!skill("hsdd-adr").includes("### References"));
  assert.ok(skill("hsdd-contract").includes("\n## References\n- ADR-001: `hsdd/adr/001-auth-provider.md`\n"));
});

test("a parent states each fact about its children once", () => {
  const spec = skill("hsdd-spec");
  assert.ok(spec.includes("| `## Child nodes` | One table with a row per child: Node, Team, Purpose, Consumes, Produces, Spec file. | the node is internal |"));
  assert.ok(spec.includes("| `## Dependencies` | The Mermaid diagram, each edge labelled with its type and what it carries."));
  for (const gone of ["| `## Contract matrix` |", "| `## Dependency DAG` |", "| `## Dev flow` |"]) assert.ok(!spec.includes(gone), gone);
  assert.ok(norm(spec).includes("It holds no copy of a child's field block, no edge table and no contract matrix."));
  const rows = spec.split("\n").filter((l) => l.startsWith("| `## "));
  assert.deepEqual(rows.slice(-2).map((l) => l.split("|")[1].trim()), ["`## Sources`", "`## References`"]);
});

test("the phase context's node section is headed Node, and its Goal takes a list Scope", () => {
  const t = skill("hsdd-config");
  assert.ok(t.includes("\n## Node\n- Node: {node-id} · {the node's Purpose value, verbatim}\n"));
  assert.ok(norm(t).includes("**Goal:** the phase's Scope value."));
  assert.ok(t.includes("\n- {each References line that names a source document, verbatim}\n```\n"));
  assert.ok(norm(t).includes("copy each line of a References list (of the node spec, and of each contract and ADR in the file) that names a source document, verbatim and once."));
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
  const spec = `# acme.web: Web app\n\n- **Kind:** leaf-parent\n- **Purpose:** show the screens\n- **Consumes:** [auth-api@v1]\n- **Produces:** none\n\n## Overview\n\n- **Screens:** Login and Home.\n\n## Phase Plan\n\n${PHASE}\n## References\n\n- ADR-001: hsdd/adr/001-auth-provider.md.\n`;
  const node = parseNodeSpec(spec, "hsdd/spec/acme.web.md");
  const phase = (node.phases ?? []).find((p) => p.id === "acme.web.1");
  assert.ok(phase, JSON.stringify(node.phases));
  assert.deepEqual(phase.consumes.map((c) => `${c.slug}@${c.version}`), ["auth-api@v1"]);
  assert.deepEqual(phase.produces, []);
  assert.deepEqual(phase.governedBy, ["ADR-001"]);
  assert.deepEqual((node.phases ?? []).map((p) => p.id), ["acme.web.1"]);
});
