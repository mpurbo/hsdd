// The vanilla coding method (v0.15): hsdd-config carries the vanilla derivative
// word for word as the specification gives it, the superpowers derivative is
// what v0.14.0 left, and the texts of the specification's 6.1 to 6.4 stand in
// their files. A missing file reads as empty, so each test fails on its own claim.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");
const norm = (t) => t.replace(/\s+/g, " ").trim();
const has = (text, s) => assert.ok(norm(text).includes(norm(s)), s);
// The character that no added text may hold, written by its code so that this file holds none.
const EM_DASH = String.fromCharCode(0x2014);
const count = (text, s) => text.split(s).length - 1;
// From the start of `a` to the start of the next `b`, or "" when either is absent.
const between = (text, a, b) => {
  const i = text.indexOf(a);
  const j = i < 0 ? -1 : text.indexOf(b, i + a.length);
  return i < 0 || j < 0 ? "" : text.slice(i, j);
};

// From the line that reads `a` to the line before the next line that starts with `b`, or "".
const range = (text, a, b) => {
  const i = text.indexOf(`\n${a}\n`);
  const j = i < 0 ? -1 : text.indexOf(`\n${b}`, i + 1);
  return i < 0 || j < 0 ? "" : text.slice(i + 1, j + 1);
};
// The body of the first block fenced with four backticks after a marker, without its fences.
const fenced4 = (text, after) => {
  const open = "\n````markdown\n";
  const i = text.indexOf(after);
  const o = i < 0 ? -1 : text.indexOf(open, i);
  const c = o < 0 ? -1 : text.indexOf("\n````\n", o + 1);
  return c < 0 ? "" : text.slice(o + open.length, c + 1);
};

const SPEC = read("spec/hsdd-spec-v0_15.md");
const CONFIG = read("skills/hsdd-config/SKILL.md");
const SWITCH_HEADING = "## Phase Context Switch";

// ---------- task 4.1: the superpowers derivative is not edited (1.3, 10.1) ----------
// From the line of the heading to the line before the heading of the next section.
const SUPERPOWERS_SECTION = range(CONFIG, "## The Superpowers Derivative", "## The Vanilla Derivative\n");
// Taken from the file at v0.14.0, before any edit of v0.15.
const SUPERPOWERS_SHA256 = "a14f825d11ad95205dd9b948f95d620cc492439bc353ba174c9cecbfb542de1d";

test("the section The Superpowers Derivative is byte for byte what v0.14.0 left", () => {
  assert.ok(SUPERPOWERS_SECTION.includes("\n### Running a phase with superpowers\n"), "the section holds its subsection");
  assert.equal(createHash("sha256").update(SUPERPOWERS_SECTION).digest("hex"), SUPERPOWERS_SHA256);
});

// ---------- task 4.2: the section The Vanilla Derivative (4.1, 4.2, 4.5, 5.3, 6.1) ----------
const VANILLA = range(CONFIG, "## The Vanilla Derivative", SWITCH_HEADING);
const VANILLA_TEMPLATE = fenced4(VANILLA, "## The Vanilla Derivative\n");
const VANILLA_FILLING = between(VANILLA, "\n**Filling it:**\n", "\n**Finding the project documents:**\n");
const VANILLA_DOCUMENTS = between(VANILLA, "\n**Finding the project documents:**\n", "\n### Running a phase with the vanilla method\n");
const VANILLA_RUNNING = VANILLA.slice(Math.max(0, VANILLA.indexOf("\n### Running a phase with the vanilla method\n")));
// One filling rule: from its label to the label of the next rule.
const rule = (label, next) => between(VANILLA_FILLING, `\n- **${label}`, next === null ? "\n\nA filled derivative" : `\n- **${next}`);

test("the vanilla derivative's template is the block of 4.1 of the specification, byte for byte", () => {
  const spec = fenced4(SPEC, "\n### 4.1 The file\n");
  assert.ok(spec.startsWith('<!-- hsdd-derivative {"method":"vanilla","phase":"{phase-id}"'), "the block of the specification");
  assert.ok(spec.includes('\n```markdown\n<!-- hsdd-plan {"method":"vanilla","phase":"{phase-id}"} -->\n'), "the form of the plan file is inside it");
  assert.ok(spec.endsWith("\n<!-- hsdd-phase-context:end -->\n"), "the block ends with the end marker");
  assert.equal(VANILLA_TEMPLATE, spec);
  // What trial T3 showed: a session that reads the conventions' branch discipline makes a branch of its own.
  has(VANILLA_TEMPLATE.replace(/\n> /g, " "), "its commits included, and chose the branch: commit on the branch the session starts on, and create or switch to no other.");
  assert.equal(count(VANILLA, "\n````"), 2, "one block fenced with four backticks");
});

test("the section stands between Running a phase with superpowers and the switch, under its path", () => {
  const running = CONFIG.indexOf("\n### Running a phase with superpowers\n");
  const vanilla = CONFIG.indexOf("\n## The Vanilla Derivative\n");
  const sw = CONFIG.indexOf(`\n${SWITCH_HEADING}`);
  assert.ok(running > 0 && running < vanilla && vanilla < sw, "the order of the three headings");
  assert.ok(VANILLA.startsWith("## The Vanilla Derivative\n\n`hsdd-context/vanilla/{phase-id}.md`"), "the path opens the section");
  const outside = VANILLA.replace(VANILLA_TEMPLATE, "");
  assert.equal(count(outside, "\n## "), 0, "no other section starts inside it");
  has(between(VANILLA, "## The Vanilla Derivative\n", "\n````markdown\n"), "Text in braces is filled by the switch. Text in angle brackets, inside the form of the plan file, is filled by the coding session. A whole line in braces is written once for each thing it names, or not at all. Everything else is literal.");
});

test("the section names no superpowers skill and has no em dash", () => {
  assert.ok(VANILLA.length > 0, "the section");
  assert.ok(!VANILLA.includes("superpowers:"), "superpowers:");
  assert.ok(!VANILLA.includes(EM_DASH), "an em dash");
});

test("4.2 {N}, {gate command} and {tier line} are filled as in the superpowers derivative, and no tier line is repeated", () => {
  const r = rule("{N}**, **{gate command}** and **{tier line}**", "{review tier}**");
  has(r, "are filled as in the superpowers derivative");
  has(r, "the number of tasks in the phase's Size estimate, or 8 with no number there");
  has(r, "the phase's Gate with `node default` resolved");
  has(r, "in backticks only when it is one bare command");
  has(r, "the tier's line of the three that the filling rules of the superpowers derivative give");
  has(r, "Those rules are the one place where the three lines are stated, and this rule repeats none of them.");
  has(r, "Rule 1 has the form of the superpowers derivative's constraint 8, so a tier line carries no period here either.");
  has(r, 'Under the vanilla method "the plan" in a tier line is the plan file, and its design notes go under `## Design notes`.');
  // What the trial of the switch (T1) showed to be open: a chain of commands, and the words of a tier line.
  has(r, "A command line with no words around it is one bare command, also when it joins several commands with `&&`, and a value that already carries backticks gets no second pair.");
  has(r, "The tier line is copied as it stands, with no word replaced.");
  for (const line of [
    "no design discussion in the plan; slim verification doc",
    "design notes only for a decision this phase actually settles; short verification doc",
    "design rationale for every non-obvious choice; full verification doc",
  ]) {
    assert.equal(count(CONFIG, line), 1, line);
    assert.ok(SUPERPOWERS_SECTION.includes(line), line);
  }
});

test("4.2 {review tier} is the phase's Review tier, as written", () => {
  has(rule("{review tier}**", "{baseline clause}**"), "is the phase's Review tier, as written.");
});

test("4.2 {baseline clause}: the default gate command, or empty without a Default gate line", () => {
  const r = rule("{baseline clause}**", "{agent review line}**");
  has(r, "in step 4 is `, with ` and the plan's default gate command in backticks, when the node's plan has a `**Default gate:**` line. Without that line it is empty.");
});

test("4.2 {agent review line}: empty below full-review, the sentence of the specification at full-review", () => {
  const r = rule("{agent review line}**", "{submodule line}**");
  has(r, "in step 6 follows the phase's Review tier. At gate-only and spot-check it is empty. At full-review it is this sentence, followed by one space:");
  const sentence = "`Then have an agent that did not write the code review the same diff against this file: a subagent, or a fresh session, given this file and the diff and nothing else. When the harness can start neither, read the diff again yourself from its first line, and say in the report that no agent review ran.`";
  assert.ok(SPEC.includes(`\n  ${sentence}\n`), "the sentence of the specification");
  assert.ok(r.includes(`\n  ${sentence}\n`), "the sentence, on one line");
});

test("4.2 {submodule line}: empty, except under the standalone-spec-repo profile", () => {
  const r = rule("{submodule line}**", "The third item of the Plan check**");
  has(r, "in step 8 is empty, except under the standalone-spec-repo profile, where it is one space and this sentence:");
  const sentence = "`Here hsdd/ is a git submodule: commit the verification doc inside it, and the plan file in this repository.`";
  assert.ok(SPEC.includes(`\n  ${sentence}\n`), "the sentence of the specification");
  assert.ok(r.includes(`\n  ${sentence}\n`), "the sentence, on one line");
  has(r, "Pushing the submodule and moving the pointer stay with the person, as the conventions' profile says.");
});

test("4.2 the third item of the Plan check names the produced contracts, and is absent without one", () => {
  const r = rule("The third item of the Plan check**", "{each project document path}**");
  has(r, ", the item on the replay of fixtures, names every contract that the phase produces, in the order of the Contract replay line of the Discipline section. A phase that produces no contract has no such item.");
});

test("4.2 {each project document path}: the list, comma separated, and the sentence that ends after loads", () => {
  const r = rule("{each project document path}**", "Rule 9**");
  has(r, "in Rule 8 is the list of project documents that the switch finds (below), comma separated.");
  has(r, "Each path is written as it stands from the root of the repository, without backticks, and a comma and a space separate two paths.");
  has(r, 'With an empty list the words `, and {each project document path}` are left out, and the sentence ends after "loads".');
});

test("4.2 Rule 9: one line per tech skill, no installation check, none without a skill, braces never copied", () => {
  const r = rule("Rule 9**", "`hsdd-context/`**");
  has(r, "is a line that is written zero or more times: one line per tech skill that `conventions.md` or `CLAUDE.md` names for a language of the node's code (`When writing Rust, use the skill fp-rust if the harness has it.`), numbered 9, 10 and so on.");
  has(r, "A skill that they name for another language, or in a list of examples with no language of the node, gives no line.");
  has(r, "The switch does not check whether the skill is installed: the coding session may run on another harness.");
  has(r, "With no such skill there is no Rule 9. The braces around the template line mark it as such a line, and they are never copied.");
});

test("4.2 hsdd-context/ is the default, and the conventions' override is written in steps 2 and 3 and in the entry prompt", () => {
  const r = rule("`hsdd-context/`**", "Line breaks.**");
  has(r, "in steps 2 and 3 is the default. Where the conventions override it, the switch writes the overriding directory there and in the entry prompt it reports.");
});

test("4.2 line breaks: each slot is filled where it stands, and the text is not wrapped again", () => {
  const r = rule("Line breaks.**", "The form of the plan file**");
  has(r, "The switch fills each slot where it stands and keeps the template's line breaks. It does not wrap the text again, so a filled line may be longer or shorter than the lines around it.");
  has(SPEC, "The switch fills each slot where it stands and keeps the template's line breaks. It does not wrap the text again, so a filled line may be longer or shorter than the lines around it.");
  has(r, "An empty slot leaves nothing behind: the text before it and the text after it join as the template has them.");
  has(SPEC, "An empty slot leaves nothing behind: the text before it and the text after it join as the template has them.");
});

test("4.2 the form of the plan file is copied with its angle brackets", () => {
  const r = rule("The form of the plan file**", "The body**");
  has(r, "is copied as it stands, with the phase id and the phase name filled. Its angle brackets stay: the session fills them.");
});

test("4.2 the body is the generic phase context without its stamp, and no template brace is left", () => {
  const r = rule("The body**", null);
  has(r, "between the markers is the generic phase context without its first line, the stamp. It is copied, never retyped, and the equality check of the switch holds it equal.");
  has(VANILLA_FILLING, "A filled derivative has no template brace left. The braces that remain above the begin marker are the JSON of its two stamp lines: its own first line, and the first line of the form of the plan file.");
  has(read("spec/hsdd-spec-v0_15.md"), "The braces that remain above the begin marker are the JSON of its two stamp lines: its own first line, and the first line of the form of the plan file.");
});

test("4.5 the project documents: the list in its order, and the path that does not exist", () => {
  const d = VANILLA_DOCUMENTS;
  has(d, "So the switch finds them and names them in Rule 8. The list is, in this order:");
  const first = "1. each path of the conventions' optional `**Project documents:**` line that exists in the implementation repo;";
  const second = "2. each of `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md` and `.cursor/rules/` that exists at the root of the implementation repo and is not yet in the list.";
  has(d, first);
  has(d, second);
  assert.ok(norm(d).indexOf(norm(first)) < norm(d).indexOf(norm(second)), "the conventions' line comes first");
  has(d, "The line holds paths from the root of an implementation repo, separated by commas, or the word `none`. A missing line reads as `none`.");
  has(d, "A path of the line that does not exist is left out of Rule 8, and the switch's report names it.");
  has(d, "Under the standalone-spec-repo profile the conventions file is shared by several implementation repos, so there the missing path is left out and not reported.");
  has(d, "The switch names paths and copies no text from them: the session reads them at step 1 of the Procedure.");
});

test("5.3 Running a phase with the vanilla method has the three steps", () => {
  const r = VANILLA_RUNNING;
  const steps = r.split("\n").filter((l) => /^\d+\. /.test(l)).map((l) => l.slice(0, 2));
  assert.deepEqual(steps, ["1.", "2.", "3."]);
  has(between(r, "\n1. ", "\n2. "), "A person, or an agent that runs the phase for a person, gives the entry prompt to a coding session in the implementation repo, on the branch where the phase is built (the conventions' execution protocol says which)");
  has(between(r, "\n1. ", "\n2. "), "`Implement hsdd-context/vanilla/{phase-id}.md`");
  has(between(r, "\n1. ", "\n2. "), "The session creates and switches no branch.");
  has(between(r, "\n2. ", "\n3. "), "The session follows the derivative's Procedure. It ends with the report of step 9, or with a stop.");
  has(r.slice(r.indexOf("\n3. ")), "The reviewer reviews at the phase's tier and signs the verification doc, as under the other methods.");
  has(r, "A stop leaves its reason under the verification doc's Outstanding, in a commit.");
});

// ---------- task 4.3: the description, the introduction, Files, When to Use, Setup (6.1) ----------
// The rows of a table of the specification that stands inside a list item, without their indent.
const specRows = (after, start) => {
  const lines = SPEC.split("\n");
  const from = lines.findIndex((l) => l.includes(after));
  const first = lines.findIndex((l, i) => i > from && l.startsWith(`  ${start}`));
  if (from < 0 || first < 0) return [];
  const end = lines.findIndex((l, i) => i > first && !l.startsWith("  |"));
  return lines.slice(first, end).map((l) => l.slice(2));
};
const FRONT_MATTER = CONFIG.slice(0, Math.max(0, CONFIG.indexOf("\n---\n", 4)));
const INTRODUCTION = between(CONFIG, "\n# HSDD Config", "\n## Files\n");
const FILES = range(CONFIG, "## Files", "## When to Use");
const WHEN = range(CONFIG, "## When to Use", "## Setup");
const SETUP = range(CONFIG, "## Setup", "## Skill-to-Step Mapping (OpenSpec)");
const item = (text, label) => between(`${text}\n- **`, `\n- **${label}`, "\n- **");

test("6.1 the description names the vanilla method and gains its three triggers, within 1024 characters", () => {
  const d = norm(FRONT_MATTER).split("description: >")[1] ?? "";
  has(d, "with the vanilla method, OpenSpec or superpowers");
  for (const trigger of [
    '"start phase X with the vanilla method"',
    '"vanilla input for phase X"',
    '"implement phase X without OpenSpec or superpowers"',
    '"start phase X with superpowers"',
    '"superpowers input for phase X"',
    '"configure openspec"',
    '"phase context switch"',
  ]) assert.ok(d.includes(trigger), trigger);
  assert.ok(d.indexOf("Triggers:") < d.indexOf('"start phase X with the vanilla method"'), "the triggers stand among the triggers");
  assert.ok(d.indexOf('"implement phase X without OpenSpec or superpowers"') < d.indexOf("Do NOT use"), "the triggers stand among the triggers");
  assert.ok(d.length > 0 && d.length <= 1024, `a skill description fits 1024 characters, this one has ${d.length}`);
});

test("6.1 the introduction names the vanilla derivative as the third wrapping, and problem 1 its Procedure and Rules", () => {
  const wrap = between(INTRODUCTION, "in the **derivative** for the", "Set up OpenSpec");
  const order = ["OpenSpec's `config.yaml`", "a superpowers spec", "the vanilla derivative"].map((s) => norm(wrap).indexOf(s));
  assert.ok(order[0] >= 0 && order[0] < order[1] && order[1] < order[2], "the three wrappings, the vanilla derivative third");
  const first = between(INTRODUCTION, "\n1. **Lost discipline.**", "\n2. **Wasted tokens.**");
  has(first, "`config.yaml` for OpenSpec, Global Constraints for superpowers, the Procedure and the Rules for the vanilla method.");
});

test("6.1 the Files table has the rows of the vanilla derivative and the plan file, and all of them live in the implementation repo", () => {
  const rows = specRows("The Files table gains two rows", "| Vanilla derivative |");
  assert.deepEqual(rows.map((r) => r.split("|")[1].trim()), ["Vanilla derivative", "Plan file"]);
  assert.equal(rows[0], "| Vanilla derivative | `hsdd-context/vanilla/{phase-id}.md` | a switch with method `vanilla` | yes, on the phase branch |");
  assert.equal(rows[1], "| Plan file | `hsdd-context/vanilla/{phase-id}.plan.md` | the coding session under method `vanilla`, never this skill | yes, on the phase branch |");
  for (const r of rows) assert.ok(FILES.includes(`\n${r}\n`), r);
  assert.equal(FILES.split("\n").filter((l) => l.startsWith("| ")).length, 6, "a header and five files");
  has(FILES, "All of them live in the implementation repo, outside `hsdd/`.");
  assert.ok(!CONFIG.includes("All three live"), "All three live");
});

test("6.1 When to Use: any method, Setup for superpowers and for the vanilla method, and the entry prompt", () => {
  const project = item(WHEN, "New project, any method:**");
  has(project, "- **New project, any method:** run Setup once.");
  assert.ok(!WHEN.includes("either method"), "either method");
  has(project, "For superpowers and for the vanilla method, Setup records the method and copies the verification template; there is no `config.yaml` to write.");
  const start = item(WHEN, "Starting a phase (critical):**");
  for (const s of ["switch BEFORE `opsx:new`", "`superpowers:writing-plans`", "the entry prompt of the vanilla method"]) has(start, s);
  has(start, "A session that starts on stale context inherits the wrong contracts, the wrong gate and the wrong verification.");
});

test("6.1 Setup step 2 names the three methods, and no line still means openspec", () => {
  const step = between(SETUP, "\n2. **Read the coding method**", "\n3. **");
  assert.ok(norm(step).endsWith("`conventions.md`: `vanilla`, `openspec` or `superpowers`. No line means `openspec`."), norm(step));
});

test("6.1 the paragraph after the skill-to-step table: the vanilla derivative names no discipline skill", () => {
  const p = between(CONFIG, "\nWith the superpowers method the skills are the method itself", "\n## The Generic Phase Context\n");
  has(p, "constraints 1, 9 and 10 name `test-driven-development`, `verification-before-completion` and `systematic-debugging`.");
  assert.ok(norm(p).endsWith("Under the vanilla method the derivative names no discipline skill and states each rule itself."), norm(p));
});

// ---------- task 4.4: the switch (5.1, 6.1) ----------
const SWITCH = range(CONFIG, "## Phase Context Switch (before the coding session)", "## Verification Doc Template");
const COMMAND_LINE = "The `/hsdd-phase {phase-id} [--method vanilla|openspec|superpowers]` slash command, if installed, runs this switch.";
const switchStep = (n) => norm(between(SWITCH, `\n${n}. **`, n === 12 ? "\n\nThe `/hsdd-phase" : `\n${n + 1}. **`));
const VANILLA_DIFF = "`diff <(tail -n +2 hsdd-context/{phase-id}.md) <(sed -n '/hsdd-phase-context:begin/,/hsdd-phase-context:end/p' hsdd-context/vanilla/{phase-id}.md | sed '1d;$d')`";

test("6.1 the switch's heading reads before the coding session", () => {
  assert.ok(CONFIG.includes("\n## Phase Context Switch (before the coding session)\n"), "the heading");
  assert.equal(count(CONFIG, "\n## Phase Context Switch"), 1, "one switch");
  assert.equal(SWITCH.split("\n").filter((l) => /^\d+\. \*\*/.test(l)).length, 12, "the switch keeps its twelve steps");
});

test("6.1 step 10 finds the project documents and writes the vanilla derivative, and never the plan file", () => {
  const step = switchStep(10);
  assert.ok(step.startsWith("10. **Write the derivative** for the method: replace the content between the markers in `openspec/config.yaml`, or write `hsdd-context/superpowers/{phase-id}.md`, or, for the vanilla method, find the project documents and write `hsdd-context/vanilla/{phase-id}.md`. Do not touch the project-wide context or the rules."), step);
  assert.ok(step.endsWith("and say so once in the run report. For the vanilla method, check the installation of no skill and never write the plan file; when `hsdd-context/vanilla/{phase-id}.plan.md` exists, leave it as it is and say so in the report."), step);
});

test("6.1 step 11 checks the vanilla derivative after the OpenSpec command, and each prints nothing", () => {
  // The raw step: the OpenSpec command holds two spaces that a normalised text loses.
  const step = between(SWITCH, "\n11. **", "\n12. **");
  assert.ok(SPEC.includes(`\n  ${VANILLA_DIFF}."\n`), "the command of the specification");
  const openspec = step.indexOf("openspec/config.yaml | sed '1d;$d' | sed 's/^  //')`.\n");
  const vanilla = step.indexOf(`    For the vanilla method:\n    ${VANILLA_DIFF}.\n`);
  const each = step.indexOf("    Each prints nothing. Any output is a defect in the derivative: rewrite it.");
  assert.ok(openspec > 0 && openspec < vanilla && vanilla < each, step);
  assert.ok(!CONFIG.includes("Both print nothing."), "Both print nothing.");
});

test("6.1 step 12 reports the project documents, the paths that do not exist and the entry prompt", () => {
  const step = switchStep(12);
  has(step, "`Use superpowers:writing-plans to plan hsdd-context/superpowers/{phase-id}.md`.");
  assert.ok(step.endsWith("For the vanilla method, also the project documents that Rule 8 names, each path of the conventions' line that does not exist, and the exact line to start the session with: `Implement hsdd-context/vanilla/{phase-id}.md`."), step);
});

test("6.1 the line on the optional command names the three methods", () => {
  assert.ok(norm(SWITCH).includes(`${COMMAND_LINE} **\`config.yaml\` is ephemeral.**`), "the line, after the steps");
  assert.ok(!CONFIG.includes("[--method openspec|superpowers]"), "the earlier line");
});

// ---------- task 4.5: the verification doc template, a quality gate, anti-rationalization (6.1) ----------
const VERIFICATION = range(CONFIG, "## Verification Doc Template", "## Quality Gates");
const GATES = range(CONFIG, "## Quality Gates", "## Anti-Rationalization");
const ANTI = CONFIG.slice(Math.max(0, CONFIG.indexOf("\n## Anti-Rationalization\n")));

test("6.1 the Verification Doc Template opens with the three last tasks", () => {
  assert.ok(norm(VERIFICATION).startsWith("## Verification Doc Template The OpenSpec documentation task (the tasks rule), the superpowers last task (constraint 5) and the vanilla derivative's last task (step 8) all write each phase's verification doc from a fixed template, not from a description. On first setup, copy the bundled"), norm(VERIFICATION).slice(0, 300));
});

test("6.1 the quality gate of the vanilla method", () => {
  const gates = GATES.split("\n- [ ] ").slice(1).map(norm);
  const gate = "For the vanilla method, the Procedure, the Plan check and the Rules are filled: above the begin marker no brace stands outside the two stamp lines, and the angle brackets of the plan file's form are kept; the Plan check has a replay item only when the phase produces a contract; Rule 8 names every project document that exists; no discipline skill is named; no plan file was written.";
  assert.ok(norm(SPEC).includes(`"${gate}"`), "the gate of the specification");
  assert.ok(gates.includes(gate), gate);
  assert.equal(gates.length, 11, "ten gates and the new one");
  assert.equal(gates.indexOf(gate), gates.findIndex((g) => g.startsWith("For superpowers,")) + 1, "after the gate of superpowers");
});

test("6.1 anti-rationalization: the first row names the entry prompt, and four rows are added", () => {
  const rows = ANTI.split("\n").filter((l) => l.startsWith('| "'));
  assert.ok(rows[0]?.endsWith("Switch BEFORE `opsx:new`, `writing-plans` or the entry prompt. |"), rows[0]);
  assert.ok(rows[0]?.startsWith(`| "I'll update the context after creating the change" | Too late: the session already started from stale context. `), rows[0]);
  const added = specRows("Four rows are added:", '| "');
  assert.equal(added.length, 4, "four rows in the specification");
  assert.deepEqual(added.map((r) => r.split('"')[1]), [
    "It is the vanilla method, so the generic phase context is the input",
    "This harness has a TDD skill, so I will name it in the vanilla derivative",
    "The vanilla derivative should repeat the Discipline lines so the session sees them first",
    "I will copy the important parts of ARCHITECTURE.md into the derivative",
  ]);
  assert.deepEqual(rows.slice(-4), added);
  assert.equal(rows.length, 20, "sixteen rows and the four new ones");
});

// ---------- task 4.6: the conventions template and hsdd-spec's step 8 (3.5, 6.2) ----------
const CONVENTIONS = read("skills/hsdd-spec/templates/conventions.md");
const COMPANIONS = range(CONVENTIONS, "## Companion skills (recommended)", "## Phase design");
// A text that the specification gives in quotation marks on one line of a list item.
const specQuoted = (start) => {
  const line = SPEC.split("\n").find((l) => l.startsWith(`  "${start}`)) ?? "";
  return line.slice(3, line.lastIndexOf('"'));
};

test("6.2 the conventions template's Coding method section is the block of the specification", () => {
  const open = "\n```markdown\n";
  const at = SPEC.indexOf(open, SPEC.indexOf("\n### 6.2 The conventions template, and `hsdd-spec`\n"));
  const block = SPEC.slice(at + open.length, SPEC.indexOf("\n```\n", at + 1) + 1);
  assert.ok(block.startsWith("## Coding method\n**Coding method:** vanilla\n\n`vanilla`, `openspec` or `superpowers`. A conventions file without this\nline is `openspec`."), "the block of the specification");
  assert.ok(block.endsWith("\n**Project documents:** none\n\nOptional, read for the `vanilla` method. Paths from the root of an\nimplementation repo, separated by commas, of documents that say how the\ncode is written or structured (`docs/architecture.md, docs/style.md`).\nhsdd-config names them in the phase's derivative, with the ones it finds\nitself at the root: `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE.md`,\n`CONTRIBUTING.md` and `.cursor/rules/`. `none`, or no line, means only\nthose.\n"), "the block ends with the Project documents line and its paragraph");
  assert.equal(range(CONVENTIONS, "## Coding method", "## Main line\n"), `${block}\n`);
  assert.equal(count(CONVENTIONS, "**Coding method:**"), 1, "one Coding method line");
  assert.ok(!block.includes(EM_DASH), "an em dash");
});

test("6.2 the layout line of hsdd-context/ names the vanilla derivative and the plan file", () => {
  const line = specQuoted("- `hsdd-context/{phase-id}.md` (+ ");
  assert.equal(line, "- `hsdd-context/{phase-id}.md` (+ `hsdd-context/superpowers/{phase-id}.md`, or `hsdd-context/vanilla/{phase-id}.md` and `hsdd-context/vanilla/{phase-id}.plan.md`)  generic phase context and its derivative for the coding method, written by hsdd-config in the implementation repo; the plan file of the vanilla method, written by the coding session");
  const layout = range(CONVENTIONS, "## Layout (default)", "**Standalone-spec-repo profile");
  assert.ok(layout.includes(`\n- \`openspec/config.yaml\` + \`openspec/changes/\` config and one change per phase\n${line}\n- \`hsdd/management/\``), "the line, in its place");
  assert.equal(count(CONVENTIONS, "\n- `hsdd-context/"), 1, "one line for hsdd-context/");
});

test("6.2 the companion skills are optional under the vanilla method, and the marks of openspec stay", () => {
  const sentence = "Under the `vanilla` method these skills are optional: the phase's derivative states the rules they serve.";
  assert.ok(norm(SPEC).includes(`"${sentence}"`), "the sentence of the specification");
  const list = "- `requesting-code-review` / `receiving-code-review` at the review gate";
  const order = [list, sentence, "Stack skills (optional):"].map((s) => norm(COMPANIONS).indexOf(s));
  assert.ok(order[0] > 0 && order[0] < order[1] && order[1] < order[2], "after the list, before the stack skills");
  assert.ok(COMPANIONS.includes("\nObra's superpowers (github.com/obra/superpowers), wired into the coding method by hsdd-config:\n"), "the superpowers line");
  assert.equal(count(CONVENTIONS, "(coding method `openspec` only)"), 3, "three marks");
});

test("6.2 hsdd-spec's step 8 says that the template's coding method is vanilla", () => {
  const step = norm(between(read("skills/hsdd-spec/SKILL.md"), "\n8. **Seed conventions.**", "\n## Promotion Mode"));
  assert.ok(step.includes("default layout, id scheme, companion-skill recommendation. The template's coding method is `vanilla`; write another only when the person or a source names it. (`hsdd-adopt` seeds it from the same template when adoption creates the tree.)"), step);
});

// ---------- task 4.8: the optional command (6.4) ----------
test("6.4 the command's last line names the three methods", () => {
  const lines = read("commands/hsdd-phase.md").split("\n");
  assert.equal(lines.at(-1), "", "the file ends with a line break");
  assert.equal(lines.at(-2), "(a phase id, optionally followed by `--method vanilla`, `--method openspec` or `--method superpowers`).");
  assert.equal(lines.at(-3), "Use the hsdd-config skill to run the phase context switch for: $ARGUMENTS");
  assert.equal(lines.length, 6, "the command keeps its five lines");
});

// ---------- 10.1: no added text holds an em dash ----------
test("hsdd-config, the command and this release's sentences hold no em dash", () => {
  assert.ok(CONFIG.length > 0 && !CONFIG.includes(EM_DASH), "hsdd-config");
  assert.ok(!read("commands/hsdd-phase.md").includes(EM_DASH), "the command");
  assert.ok(!SPEC.includes(EM_DASH), "the specification");
});
