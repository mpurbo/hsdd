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

const src = (f) => read(`skills/hsdd-jira/scripts/${f}`);
const all = (text, re) => [...text.matchAll(re)].map((m) => m[1]);

// Every code the operator can meet, collected from the sources.
const codes = () => {
  const found = new Set();
  for (const f of ["lib/reconcile.mjs", "lib/execute.mjs"]) {
    for (const c of all(src(f), /code: "([a-z-]+)"/g)) found.add(c);
    for (const c of all(src(f), /warning\("([a-z-]+)"/g)) found.add(c);
  }
  for (const c of all(src("jira.mjs"), /fail\("([a-z-]+)"/g)) found.add(c);
  for (const c of all(src("lib/client.mjs"), /JiraError\(\s*"([a-z-]+)"/g)) found.add(c);
  for (const c of all(src("lib/client.mjs"), /=== \d+ \? "([a-z-]+)"/g)) found.add(c);
  for (const c of all(src("lib/tree.mjs"), /code: "([a-z-]+)"/g)) found.add(c);
  for (const f of ["jira.mjs", "lib/render.mjs"]) for (const c of all(src(f), /error\[([a-z-]+)\]/g)) if (c !== "code") found.add(c);
  // Not collectable by an expression: store.mjs passes these as bare literals, and jira.mjs passes
  // the code of an error object (fail(e.code, ...)).
  for (const c of ["config-invalid", "base-url-invalid", "credentials-host-mismatch", "credentials-rejected", "forbidden"]) found.add(c);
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

test("the body is at most 135 lines", () => {
  assert.ok(body.trim().length > 0);
  assert.ok(body.trim().split("\n").length <= 135);
});

test("the sections come in order", () => {
  const heads = ["Core principle", "Setup", "Procedure", "Setting up the connection", "Which Epic", "When the script stops", "Never"];
  assert.deepEqual(all(SKILL, /^## (.+)$/gm), heads);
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
  assert.ok(found.length >= 30, `collected ${found.length}: ${found.join(", ")}`);
  const table = body.slice(body.indexOf("## When the script stops"), body.indexOf("## Never"));
  const rows = table.split("\n").filter((l) => l.startsWith("| `")).map((l) => l.split("`")[1]);
  for (const c of [...found, "not-configured"]) assert.ok(rows.includes(c), c);
  for (const l of table.split("\n").filter((x) => x.startsWith("| `"))) assert.ok(!l.includes("the skill runs"), l);
});

test("every flag in the text is a flag of some command", () => {
  const set = src("jira.mjs").match(/const FLAGS_OF = \{([\s\S]*?)\n\};/)[1];
  const known = new Set(all(set, /"([a-z-]+)"/g));
  assert.ok(known.size >= 8);
  const used = new Set(all(SKILL, /--([a-z][a-z-]*)/g));
  for (const f of used) assert.ok(known.has(f), `--${f}`);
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
