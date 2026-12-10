// Readable artifacts, hsdd-adopt (spec v0.14 chapter 11, §3.1 to §3.3, §17.1): the skill carries
// Writing for the Reader byte for byte as the fenced block of §3.2 gives it, directly before its
// section on the Observed surface, with the gate of §3.3; its step that writes a parent writes the
// child-node table and the Dependencies section and no embedded child block. A missing file reads
// as empty, so each test fails on its own claim.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");
const norm = (t) => t.replace(/\s+/g, " ").trim();
const SKILL = read("skills/hsdd-adopt/SKILL.md");
const SPEC = read("spec/hsdd-spec-v0_14.md");
const READER = "## Writing for the Reader";
const OBSERVED = "## The `## Observed surface` section";

// From a `## ` heading line to the next `## ` heading line, or "" when the heading is absent.
const section = (text, heading) => {
  const i = text.indexOf(`\n${heading}\n`);
  if (i < 0) return "";
  const j = text.indexOf("\n## ", i + 1);
  return text.slice(i + 1, j < 0 ? undefined : j + 1);
};

// The body of the first fenced block with this info string after the given heading of the spec.
const fenced = (text, after, info) => {
  const at = text.indexOf(`\n${after}\n`);
  if (at < 0) return "";
  const rest = text.slice(at);
  const m = rest.match(new RegExp(`\\n(\`{3,})${info}\\n`));
  if (!m) return "";
  const start = m.index + m[0].length;
  const end = rest.indexOf(`\n${m[1]}\n`, start);
  return end < 0 ? "" : rest.slice(start, end + 1);
};

// Step n of the skill's Process list: from "n. " at the line start to the next numbered item.
const step = (n) => {
  const process = section(SKILL, "## Process");
  const m = process.match(new RegExp(`\\n${n}\\. [\\s\\S]*?(?=\\n${n + 1}\\. |$)`));
  return m ? m[0] : "";
};

test("the §3.2 block of the specification is found", () => {
  const block = fenced(SPEC, "### 3.2 The text", "markdown");
  assert.ok(block.startsWith(`${READER}\n`), "the block opens with the section heading");
  assert.ok(block.includes("After:"), "the block holds the before-and-after pair");
});

test("hsdd-adopt carries Writing for the Reader byte for byte as §3.2 gives it", () => {
  const block = fenced(SPEC, "### 3.2 The text", "markdown");
  const mine = section(SKILL, READER);
  assert.ok(mine.length > 0, `hsdd-adopt has no ${READER} section`);
  // The section in the skill is the block followed by one blank line before the next heading.
  assert.equal(mine, `${block}\n`);
});

test("Writing for the Reader stands directly before the section on the Observed surface (§3.1)", () => {
  const i = SKILL.indexOf(`\n${READER}\n`);
  const next = SKILL.indexOf("\n## ", i + 1);
  assert.ok(i >= 0, "section present");
  assert.equal(SKILL.slice(next + 1, next + 1 + OBSERVED.length), OBSERVED);
});

test("the quality gates carry the gate of §3.3", () => {
  const gates = norm(section(SKILL, "## Quality Gates"));
  const gate = norm(fenced(SPEC, "### 3.3 The gate", "markdown"));
  assert.ok(gate.startsWith("- [ ] The text follows Writing for the Reader:"), gate);
  assert.ok(gates.includes(gate), gate);
});

test("step 4 writes the child-node table and Dependencies, and no embedded child block (§17.1)", () => {
  const s = norm(step(4));
  assert.ok(s.startsWith("4. **Write as-built node specs**"), s.slice(0, 60));
  assert.ok(s.includes("`## Child nodes`"), "names ## Child nodes");
  assert.ok(s.includes("child-node table"), "names the child-node table");
  assert.ok(s.includes("Node, Kind, Team, Purpose, Consumes, Produces and Spec file"), "names the table's columns");
  assert.ok(s.includes("`## Dependencies`"), "names ## Dependencies");
  assert.ok(s.includes("no embedded child block"), "says no embedded child block");
  assert.ok(s.includes("Its edges come from the seams"), "edges come from the seams");
});

test("no sentence of hsdd-adopt tells a parent to embed or summarize a child", () => {
  const t = norm(SKILL);
  for (const s of ["embeds each child", "embed each child", "child's `###` block", "block as a summary"]) {
    assert.ok(!t.includes(s), s);
  }
  // "embed" appears only in the negative rule and the gate that checks it.
  const uses = t.match(/[^.]*\bembed\w*[^.]*\./g) ?? [];
  for (const u of uses) assert.match(u, /\bno embedded child block\b/, u);
});

test("an as-built node follows hsdd-spec's field values and sections, with no Overview (chapter 11)", () => {
  const s = norm(step(4));
  assert.ok(s.includes("`hsdd-spec`'s header template"), "takes hsdd-spec's header template");
  assert.ok(s.includes("one sentence of at most 25 words"), "Purpose rule");
  assert.ok(s.includes("lists of noun phrases separated by commas"), "Owns rule");
  assert.ok(s.includes("An as-built spec has no `## Overview`"), "no Overview");
  assert.ok(s.includes("in `hsdd-spec`'s order"), "section order");
});

test("Writing for the Reader governs the run's own words and not the extracted bullets (chapter 11, §3.5)", () => {
  const rules = norm(section(SKILL, "## Rules"));
  for (const s of [
    "the header's field values, the `unknown:` lines and the bodies of the adopted contracts",
    "It does not govern the extracted bullets of `## Observed surface`",
  ]) assert.ok(rules.includes(s), s);
});

test("an adopted contract's Validation describes the fixtures in the shape they were lifted in (chapter 11)", () => {
  const s = norm(step(5));
  assert.ok(s.includes("in the shape they were lifted in"), s);
});

test("no em dash and no banned phrase in hsdd-adopt", () => {
  assert.ok(!SKILL.includes("\u2014"), "em dash");
  assert.ok(!/load-bearing/i.test(SKILL), "banned phrase");
});
