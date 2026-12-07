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
const GATE = "- [ ] The text follows Writing for the Reader: common words, full sentences, cases and steps as lists, every reference with its place, and no sentence that repeats a field, a table or a diagram.";

test("the four authoring skills carry Writing for the Reader, word for word the same", () => {
  const first = section(skill(AUTHORS[0]), READER);
  assert.ok(first.length > 0, `${AUTHORS[0]} has no ${READER} section`);
  for (const s of AUTHORS) assert.equal(section(skill(s), READER), first, s);
});

test("Writing for the Reader names the reader, five rules and one before-and-after pair", () => {
  const t = norm(section(skill("hsdd-spec"), READER));
  for (const s of [
    "breaks work into tickets by hand",
    "may read English as a second language",
    "has not read this skill, the source documents, or the conversation",
    "**Use common words.**",
    "**Write full sentences that say one thing.**",
    "**Put cases, conditions and steps in a list.**",
    "**Say where a reference is defined.**",
    "**Write only what the reader does not have yet.**",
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
  assert.ok(norm(t).includes('**A phase\'s lines name a section without "above" or "below".**'));
  assert.ok(norm(t).includes('- [ ] No line of a phase says "above" or "below" about a section.'));
});

test("a node spec's sections are a table, and Decomposition strategy is conditional", () => {
  const t = norm(skill("hsdd-spec"));
  assert.ok(t.includes("**Sections of a node spec document,**"));
  assert.ok(t.includes("| `## Decomposition strategy` |"));
  assert.ok(t.includes("**Purpose is one sentence**"));
});

test("the phase context's node section is headed Node, and its Goal takes a list Scope", () => {
  const t = skill("hsdd-config");
  assert.ok(t.includes("\n## Node\n- Node: {node-id} · {the node's Purpose value, verbatim}\n"));
  assert.ok(norm(t).includes("**Goal:** the phase's Scope value."));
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
  const spec = `# acme.web: Web app\n\n- **Kind:** leaf-parent\n- **Purpose:** show the screens\n- **Consumes:** [auth-api@v1]\n- **Produces:** none\n\n## Phase Plan\n\n${PHASE}`;
  const node = parseNodeSpec(spec, "hsdd/spec/acme.web.md");
  const phase = (node.phases ?? []).find((p) => p.id === "acme.web.1");
  assert.ok(phase, JSON.stringify(node.phases));
  assert.deepEqual(phase.consumes.map((c) => `${c.slug}@${c.version}`), ["auth-api@v1"]);
  assert.deepEqual(phase.produces, []);
  assert.deepEqual(phase.governedBy, ["ADR-001"]);
});
