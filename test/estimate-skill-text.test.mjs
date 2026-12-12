import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const read = (p) => readFileSync(fileURLToPath(new URL(`../${p}`, import.meta.url)), "utf8");
const skill = read("skills/hsdd-summary/SKILL.md");

function estimateSection(text) {
  const m = /^## Estimate mode\n([\s\S]*?)(?=^## )/m.exec(text);
  return m ? m[1] : "";
}

test("the summary skill names the estimate command, its file and its triggers", () => {
  assert.match(skill, /summary\.mjs estimate/);
  assert.match(skill, /hsdd\/summary\/estimate\.md/);
  assert.match(skill, /how many PE/);
  assert.match(skill, /effort from the specs/);
});

test("the estimate section is at most 15 lines and says the checkpoint supersedes it", () => {
  const body = estimateSection(skill).split("\n").filter((l) => l.trim());
  assert.ok(body.length > 0 && body.length <= 15, `lines: ${body.length}`);
  assert.match(body.join(" "), /hsdd-checkpoint/);
});

test("the command file and the guide point at the mode", () => {
  assert.match(read("commands/hsdd-summary.md"), /estimate/);
  assert.match(read("docs/users-guide.md"), /\/hsdd-summary estimate/);
});

test("the changelog has a 0.16.0 entry for the mode", () => {
  assert.match(read("CHANGELOG.md"), /## \[0\.16\.0\][\s\S]*estimate/);
});

test("the added text has no em-dash and no banned phrase", () => {
  for (const p of ["skills/hsdd-summary/SKILL.md", "commands/hsdd-summary.md"]) {
    const section = p.endsWith("SKILL.md") ? estimateSection(read(p)) : read(p);
    assert.ok(!section.includes("—") && !/load-bearing/i.test(section), p);
  }
});
