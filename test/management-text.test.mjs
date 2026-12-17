// Readable management files (v0.19): the specification holds every fixed text
// of the progress report, the execution plan and the milestone document in a
// fenced block, and each template file under skills/ is its block, byte for
// byte. A missing file reads as empty, so each test fails on its own claim.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");
const norm = (t) => t.replace(/\s+/g, " ").trim();

// From a `## ` heading to the next one, or "" when the heading is absent.
const section = (text, heading) => {
  const i = text.indexOf(`\n${heading}\n`);
  if (i < 0) return "";
  const j = text.indexOf("\n## ", i + 1);
  return text.slice(i + 1, j < 0 ? undefined : j);
};

// The v0.19 specification is the source of every text below that a template or a skill carries word for word.
const SPEC19 = read("spec/hsdd-spec-v0_19.md");
const SPEC19_LINES = SPEC19.split("\n");
// The body of the first fenced `markdown` block after a line of the specification, or "".
const specBlock = (after) => {
  const from = SPEC19_LINES.indexOf(after);
  const open = SPEC19_LINES.findIndex((l, i) => i > from && /^`{3,}markdown$/.test(l));
  if (from < 0 || open < 0) return "";
  const fence = SPEC19_LINES[open].replace("markdown", "");
  const close = SPEC19_LINES.findIndex((l, i) => i > open && l === fence);
  return close < 0 ? "" : SPEC19_LINES.slice(open + 1, close).join("\n");
};
const has = (text, s) => assert.ok(norm(text).includes(norm(s)), s);

const TEMPLATES = [
  ["### 3.1 Progress report", "skills/hsdd-checkpoint/templates/progress.md"],
  ["### 3.2 Execution plan", "skills/hsdd-checkpoint/templates/execution-plan.md"],
  ["### 3.3 Milestone document", "skills/hsdd-milestone/templates/milestones.md"],
];

test("each template file is the specification's block, byte for byte", () => {
  for (const [line, file] of TEMPLATES) {
    assert.notEqual(specBlock(line), "", line);
    assert.equal(read(file), specBlock(line) + "\n", file);
  }
});

test("every header of a template is a list, one field per item", () => {
  for (const [, file] of TEMPLATES) {
    const text = read(file);
    assert.notEqual(text, "", file);
    // The header runs from the title to the first `## ` heading. A comment in it gives the variants of a line and is not a header line.
    const head = text.split("\n## ")[0].replace(/<!--[\s\S]*?-->/g, "").split("\n").slice(1).filter((l) => l.trim());
    assert.ok(head.length > 0, `${file}: no header line`);
    for (const l of head) assert.match(l, /^(- \*\*[A-Z][^*]*:\*\*|  - )/, `${file}: ${l}`);
  }
});

test("the specification is v0.19.0 and has its chapters", () => {
  const s = read("spec/hsdd-spec-v0_19.md");
  assert.match(s, /^\*\*Version:\*\* 0\.19\.0$/m);
  for (const h of ["## 1. What 0.19 Changes and Why", "## 2. The Header of a Management File", "## 3. The Document Shapes", "## 4. Writing Rules", "## 5. The Atlas Script", "## 6. Reading the Two Forms", "## 7. The Word for a Phase That Waits", "## 8. Skill Deltas", "## 9. Compatibility and Upgrade", "## 10. Rulings and Calls"]) assert.ok(s.includes(`\n${h}\n`), h);
  // The two blocks that the atlas script and the two skills are built from.
  // The exact line, with its indentation: the item is the last of the nested Baselines list.
  assert.ok(specBlock("### 3.4 Atlas").split("\n").includes("  - main branch: `{ref}@{sha}`"), "the main branch item of 3.4");
  assert.ok(specBlock("### 4.1 Writing a Management File").startsWith("## Writing a Management File\n"), "the block of 4.1");
});
