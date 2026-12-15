// The text of hsdd-jira's SKILL.md and command: an agent reads and follows them, so the
// fixed sentences, every command and every stop code must match the script. A missing
// file reads as empty, so each test fails on its own claim and not at load.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");
const SKILL = read("skills/hsdd-jira/SKILL.md");
const COMMAND = read("commands/hsdd-jira.md");
const frontMatter = SKILL.slice(0, SKILL.indexOf("\n---\n", 4));
const body = SKILL.slice(SKILL.indexOf("\n---\n", 4) + 5);
const norm = (t) => t.replace(/\s+/g, " ").trim();

// Every code a stop or a warning of reconcile and execute can carry.
const codes = () => {
  const found = new Set();
  for (const f of ["reconcile", "execute"]) {
    const src = read(`skills/hsdd-jira/scripts/lib/${f}.mjs`);
    for (const m of src.matchAll(/code: "([a-z-]+)"/g)) found.add(m[1]);
    for (const m of src.matchAll(/warning\("([a-z-]+)"/g)) found.add(m[1]);
  }
  return [...found];
};

test("the frontmatter names the skill and its triggers", () => {
  assert.match(frontMatter, /^---\nname: hsdd-jira$/m);
  const d = norm(frontMatter);
  assert.match(d, /description: >? ?Use when/);
  for (const t of ["publish the phases to JIRA", "create JIRA tickets for the plan", "hsdd-jira", "set up the JIRA connection", "hsdd-phase-plan", "hsdd-config"]) {
    assert.ok(d.includes(t), t);
  }
});

test("the body is at most 120 lines", () => {
  assert.ok(body.trim().length > 0);
  assert.ok(body.trim().split("\n").length <= 120);
});

test("the sections come in order", () => {
  const heads = ["Core principle", "Setup", "Procedure", "Setting up the connection", "Which Epic", "When the script stops", "Never"];
  let at = -1;
  for (const h of heads) {
    const i = SKILL.indexOf(h, at + 1);
    assert.ok(i > at, h);
    at = i;
  }
});

test("the fixed strings are present", () => {
  const t = norm(SKILL);
  for (const s of [
    "node hsdd/scripts/jira/jira.mjs plan", "node hsdd/scripts/jira/jira.mjs apply", "login --dialog",
    "exit code 3", "the same flags", "hsdd/jira/", "--epic new", "--only", "Never ask for a token",
    "https://id.atlassian.com/manage-profile/security/api-tokens",
  ]) assert.ok(t.includes(s), s);
});

test("the hard gate sentence is present word for word", () => {
  assert.ok(norm(SKILL).includes("Run apply only after the operator has seen this plan and said yes in this session."));
});

test("the table names every stop and warning code of reconcile and execute", () => {
  const found = codes();
  assert.ok(found.length >= 12, `collected only ${found.join(", ")}`);
  const table = body.slice(body.indexOf("When the script stops"));
  for (const c of [...found, "credentials-rejected", "unreachable", "forbidden", "credentials-host-mismatch", "config-invalid", "not-configured"]) {
    assert.ok(table.includes(`\`${c}\``), c);
  }
});

test("neither file has an em-dash or the banned phrase", () => {
  for (const t of [SKILL, COMMAND]) {
    assert.ok(!t.includes("—"));
    assert.ok(!/load-bearing/i.test(t));
  }
});

test("the command names the skill", () => {
  assert.match(COMMAND, /^---\ndescription: .+\n---\nUse the hsdd-jira skill for: \$ARGUMENTS\n?$/);
});
