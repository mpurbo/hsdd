// Readable management files (v0.19): the specification holds every fixed text
// of the progress report, the execution plan and the milestone document in a
// fenced block, and each template file under skills/ is its block, byte for
// byte. A missing file reads as empty, so each test fails on its own claim.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "../skills/hsdd-checkpoint/scripts/atlas.mjs";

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
// From the start of `a` to the start of the next `b` (or the end of the text), or "" when `a` is absent.
const between = (text, a, b) => {
  const i = text.indexOf(a);
  if (i < 0) return "";
  const j = b === null ? -1 : text.indexOf(b, i + a.length);
  return j < 0 ? text.slice(i) : text.slice(i, j);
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
// The word of chapter 7, built from parts so that this file holds no form of it.
const OLD_WORD = ["conting", "en"].join("");
const OLD = new RegExp(OLD_WORD, "i");

// The section of the specification, its template file, and the draft that §10.2 says holds the text as it is now.
const TEMPLATES = [
  ["### 3.1 Progress report", "skills/hsdd-checkpoint/templates/progress.md", "review/2026-12-17-management-templates/progress.md"],
  ["### 3.2 Execution plan", "skills/hsdd-checkpoint/templates/execution-plan.md", "review/2026-12-17-management-templates/execution-plan.md"],
  ["### 3.3 Milestone document", "skills/hsdd-milestone/templates/milestones.md", "review/2026-12-17-management-templates/milestones.md"],
];

test("each template file and its draft are the specification's block, byte for byte", () => {
  for (const [line, file, draft] of TEMPLATES) {
    assert.notEqual(specBlock(line), "", line);
    assert.equal(read(file), specBlock(line) + "\n", file);
    assert.equal(read(draft), specBlock(line) + "\n", draft);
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

// hsdd-checkpoint (specification §8.1): the reader section, the two templates and the atlas script.
const CP = read("skills/hsdd-checkpoint/SKILL.md");

test("hsdd-checkpoint carries the reader section of the specification word for word", () => {
  assert.equal(section(CP, "## Writing a Management File"), specBlock("### 4.1 Writing a Management File") + "\n");
});

test("hsdd-checkpoint fills the two templates and names their files", () => {
  const shapes = section(CP, "## Document Shapes");
  for (const s of ["templates/progress.md", "templates/execution-plan.md", "Copy the fixed text word for word"]) has(shapes, s);
  // Sentences of the v0.18 skill that listed the sections of a document in instruction prose.
  for (const gone of ["Operating model preamble", "one table: phases planned / code-complete", "Header block: date,"]) assert.ok(!CP.includes(gone), gone);
});

test("hsdd-checkpoint runs the atlas script and never edits its output", () => {
  has(CP, "node hsdd/scripts/checkpoint/atlas.mjs --date");
  has(section(CP, "## Setup (first run in a project)"), "hsdd/scripts/checkpoint/");
  // The v0.18 stamp of a hand-written atlas, and its two quality gates.
  for (const gone of ["**Derived from:** `hsdd/spec/`", "Atlas regenerated whole; no diagram over ~20 nodes"]) assert.ok(!CP.includes(gone), gone);
});

test("every command line of hsdd-checkpoint's atlas text parses", () => {
  const lines = CP.split("\n").filter((x) => /atlas\.mjs /.test(x));
  assert.ok(lines.length > 0, "no command line");
  const parsed = lines.map((l) => {
    // The arguments after atlas.mjs, up to the end of an inline code span, with each {slot} given a sample value.
    const args = l.slice(l.indexOf("atlas.mjs ") + "atlas.mjs ".length).split("`")[0].trim().split(/\s+/)
      .map((a) => (a === "{YYYY-MM-DD}" ? "2026-12-17" : a.replace(/^\{[^}]+\}$/, "../acme-web")));
    const p = parseArgs(args);
    assert.match(p?.date ?? "", /^\d{4}-\d{2}-\d{2}$/, l);
    return p;
  });
  // The form with another implementation repository: `--repo {path}`.
  assert.ok(parsed.some((p) => p.repos.includes("../acme-web")), "no command line with --repo {path}");
});

test("hsdd-checkpoint carries the gate of 4.3 and the sentence of 7.5, the reader section stands before Document Shapes, and the old word is gone", () => {
  const gates = section(CP, "## Quality Gates");
  has(gates, specBlock("### 4.3 The gate"));
  has(gates, "- [ ] The atlas is the script's output, unedited.");
  has(CP, specBlock("### 7.5 The sentences about older plans, and the guard"));
  assert.ok(CP.includes(`\n${specBlock("### 4.1 Writing a Management File")}\n\n## Document Shapes\n`), "the reader section directly before Document Shapes");
  assert.ok(!OLD.test(CP), "the old word");
});

test("hsdd-checkpoint carries the sentence of 7.5 exactly once", () => {
  const sentence = norm(specBlock("### 7.5 The sentences about older plans, and the guard"));
  assert.notEqual(sentence, "");
  assert.equal(norm(CP).split(sentence).length - 1, 1);
});

test("hsdd-checkpoint says neither which skill writes a document nor that a gate is red", () => {
  for (const gone of ["this skill writes it", "red in both"]) assert.ok(!CP.includes(gone), gone);
});

test("at adoption the closing report, not a document, recommends hsdd-milestone", () => {
  has(section(CP, "## Adoption Run (first checkpoint on an existing project, or after upgrading HSDD)"),
    "The closing report (step 8) recommends `hsdd-milestone` once every leaf-parent in the campaign's scope is phase-planned.");
});

// hsdd-milestone (specification §8.2): the reader section and the template.
const MS = read("skills/hsdd-milestone/SKILL.md");
const MS_SHAPE = "## Document Shape (`hsdd/management/YYYY-MM-DD-milestones.md`)";

test("both skills carry the same reader section", () => {
  assert.equal(section(MS, "## Writing a Management File"), section(CP, "## Writing a Management File"));
  assert.notEqual(section(MS, "## Writing a Management File"), "");
});

test("hsdd-milestone fills its template", () => {
  has(section(MS, MS_SHAPE), "templates/milestones.md");
  for (const s of ["## Waiting on an external answer", "## Launch window"]) has(MS, s);
  // Sentences of the v0.18 skill that the model copied into documents, or that told it to explain the method.
  for (const gone of ["demo/gate semantics, the slip tolerance", "who ticks (the weekly checkpoint)", "watch\nwork", "one writer per rhythm", "guesswork wearing a suit"]) assert.ok(!MS.includes(gone), gone);
});

test("hsdd-milestone carries the gate of 4.3 and the sentence of 7.5 once, the reader section stands before Document Shape, and the old word is gone", () => {
  // The opening paragraph of 8.1, the same in both skills, then the name of the one template.
  const opening = (text, heading) => section(text, heading).split("\n\n")[1] ?? "";
  assert.notEqual(opening(CP, "## Document Shapes"), "");
  assert.equal(opening(MS, MS_SHAPE), opening(CP, "## Document Shapes"));
  assert.ok((section(MS, MS_SHAPE).split("\n\n")[2] ?? "").startsWith("The template is `templates/milestones.md`."), "the template's name follows the paragraph");
  has(section(MS, "## Quality Gates"), specBlock("### 4.3 The gate"));
  const sentence = norm(specBlock("### 7.5 The sentences about older plans, and the guard"));
  assert.notEqual(sentence, "");
  assert.equal(norm(MS).split(sentence).length - 1, 1);
  assert.ok(MS.includes(`\n${specBlock("### 4.1 Writing a Management File")}\n\n${MS_SHAPE}\n`), "the reader section directly before Document Shape");
  assert.ok(!OLD.test(MS), "the old word");
});

test("hsdd-milestone says late, not red, and words the slip trigger as the reader section does", () => {
  // In When to Use: the reader section holds the same words, so the whole skill would always match.
  const when = section(MS, "## When to Use");
  has(when, "A milestone is late when it missed its target date by more than the slip tolerance of the milestone document.");
  has(when, "cannot be checked before the second report");
  // The rate's source goes to the header item of 3.3.
  has(section(MS, "## Process"), "`Rate`");
  for (const gone of [/\bred\b/, /un-evaluable/, /watch(\s+)work/]) assert.ok(!gone.test(MS), String(gone));
});

// Chapter 7 in the other skills (specification §7.2, §7.5 and §8.3).
// Every file under a directory of the repository, as a repository-relative path.
const listFiles = (dir) => readdirSync(join(ROOT, dir), { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile()).map((e) => relative(ROOT, join(e.parentPath, e.name)));

// §7.5 for a script: the whole source, with the names that §7.4 keeps and the parser's pattern for the old
// marker (§7.3) taken out, holds no form of the word, in a string or in a comment.
const KEPT = [`${OLD_WORD}tOn`, `"${OLD_WORD}t"`, `status-${OLD_WORD}t`, `/${OLD_WORD}t|waits on\\s+[\`*_\\[(]*OQ/i`];
const holdsWord = (source) => OLD.test(KEPT.reduce((t, k) => t.split(k).join(""), source));

// Small sources, built from parts like the word itself.
const W = `${OLD_WORD}t`;
const CAP = `C${OLD_WORD.slice(1)}t`;

for (const [name, source] of [
  ["a single-quoted printed string", `row('${CAP} on', ids);`],
  ["a string inside a nested template literal", "const cell = `<td>${chip(`" + CAP + " on ${id}`)}</td>`;"],
  ["a string that also holds the CSS role", "const badge = `<span class=\"status-" + W + "\">" + CAP + " on ${id}</span>`;"],
  ["a comment", `// a ${W} phase is drawn in amber\nconst amber = true;`],
]) test(`the script check finds the word in ${name}`, () => assert.equal(holdsWord(source), true, source));

test("the script check passes a source that holds only the kept names", () => {
  const kept = [
    `const ${W}On = phase.${W}On;`,
    `add(node, "${W}", message);`,
    `const role = "status-${W}";`,
    `const waits = lines.filter((l) => /${W}|waits on\\s+[\`*_\\[(]*OQ/i.test(l));`,
  ].join("\n");
  assert.equal(holdsWord(kept), false, kept);
});

test("no skill text, template or printed text holds the banned word", () => {
  const files = listFiles("skills").filter((f) => /SKILL\.md$|\/templates\/|\/[a-z-]+\.md$/.test(f));
  assert.ok(files.length > 0, "no skill text found");
  for (const f of files) assert.ok(!OLD.test(read(f)), f);
  const scripts = listFiles("skills").filter((x) => /\.mjs$|\.js$/.test(x));
  assert.ok(scripts.length > 0, "no script source found");
  for (const f of scripts) assert.ok(!holdsWord(read(f)), f);
});

// §7.5: the first block after the heading is the sentence for the Dependencies line, the block after the named line is the one for a `request` entry.
const DEPENDENCIES_SENTENCE = norm(specBlock("### 7.5 The sentences about older plans, and the guard"));
const REQUEST_SENTENCE = norm(specBlock("A skill that reads a `request` entry carries this sentence once:"));
const times = (text, s) => norm(text).split(s).length - 1;

test("the skills that read a phase plan carry the sentences of 7.5 once each", () => {
  assert.ok(DEPENDENCIES_SENTENCE.startsWith("In a phase plan written before v0.19"), DEPENDENCIES_SENTENCE);
  assert.ok(REQUEST_SENTENCE.startsWith("In a `request` entry written before v0.19"), REQUEST_SENTENCE);
  for (const [skill, sentences] of [
    ["hsdd-phase-plan", [DEPENDENCIES_SENTENCE, REQUEST_SENTENCE]],
    ["hsdd-reconcile", [REQUEST_SENTENCE]],
    ["hsdd-config", [REQUEST_SENTENCE]],
  ]) {
    for (const s of sentences) assert.equal(times(read(`skills/${skill}/SKILL.md`), s), 1, `${skill}: ${s}`);
  }
});

test("the other skills write the forms of 7.2", () => {
  for (const [skill, forms] of [
    ["hsdd-phase-plan", [
      "- waiting phases: {phase ids that must not start until resolved",
      "Dependencies line, e.g. `waits on OQ-B7`)",
      "A phase that waits on several open questions names them after the one `waits on`, separated by commas: `waits on OQ-B7, OQ-B9`.",
      "the milestone document's `Waiting on an external answer` section",
      "| A wait on a question with no minted id | return | `procedural` |",
    ]],
    ["hsdd-reconcile", ["`waiting phases: none` means nothing blocks", "so waiting phases can start", "waiting phases unblock"]],
    ["hsdd-config", ["listed under a request's `waiting phases`"]],
    ["hsdd-summary", ["full-review phases, waiting phases,"]],
  ]) {
    for (const s of forms) has(read(`skills/${skill}/SKILL.md`), s);
  }
});

// The fix round after the trials of the v0.19 skills: the forms and rules that the trial runs lacked. A line of a
// template is pinned whole, and as the text of a comment or as the text outside every comment, as it is meant.
const PROGRESS_T = read("skills/hsdd-checkpoint/templates/progress.md");
const PLAN_T = read("skills/hsdd-checkpoint/templates/execution-plan.md");
const MILESTONES_T = read("skills/hsdd-milestone/templates/milestones.md");
const COMMENT = /<!--[\s\S]*?-->/g;
// The lines of the comments of a text, and the lines of the text outside them.
const inComments = (text) => (text.match(COMMENT) ?? []).join("\n").split("\n");
const outsideComments = (text) => text.replace(COMMENT, "").split("\n");
const holdsLine = (lines, line) => assert.ok(lines.includes(line), line);

const CODE_STEP = "Step: one row per prefix letter that the step tables use (S-n, C-n, H-n ...), with the name of its group.";
const CODE_CARRIED = "A step carried from an older plan keeps its ID even when its prefix is a letter that the plan's decisions use, E, F or M. The row of that prefix then lists the IDs one by one (F-1), not as F-n.";

test("the Legend of the execution plan has no slot in the open-question row, and its comment says which cells are slots", () => {
  const legend = section(PLAN_T, "## Legend");
  holdsLine(outsideComments(legend), "| OQn, OQ-Xn | Open question | A question that nobody has answered yet. | Open questions in the spec of its node, under `hsdd/spec/` |");
  const comment = inComments(legend);
  for (const l of [
    CODE_STEP,
    CODE_CARRIED,
    "Decision: the row shows the form that the plan's decisions have, D-n unless the previous plan uses another letter.",
    "Outside the code cells, the file names in the Finding row and the Milestone row and the group name in a Step row are slots, and every other cell is fixed text.",
  ]) holdsLine(comment, l);
  assert.equal(comment[comment.indexOf(CODE_STEP) + 1], CODE_CARRIED, "the line on a carried step stands under the Step line");
  assert.ok(!comment.includes("Every other cell is fixed text."), "the line that called every other cell fixed text");
});

test("the progress template gives the forms that the trials lacked", () => {
  holdsLine(inComments(section(PROGRESS_T, "## Bottom line")), "Observed rate, for a lane with no measured rate:   {lane}: not measured");
  const gates = inComments(section(PROGRESS_T, "## Milestone gate status"));
  holdsLine(gates, "A phase that is in progress:                                ☐ `{phase-id}`, in progress");
  holdsLine(gates, "A phase that can start now:                                 ☐ `{phase-id}`, not started");
  holdsLine(inComments(section(PROGRESS_T, "## Velocity")), "A lane with no measured rate:    | {lane} | {count} | {pe} | not measured | not measured | not measured |");
  const blockers = section(PROGRESS_T, "## Blockers");
  holdsLine(outsideComments(blockers), "1. **«write: the blocker, one sentence».** Blocks {phase-ids, step-ids or milestones}. Fix: step {step-id}.");
  holdsLine(inComments(blockers), "For more than one step, the item ends with Fix: steps {step-ids}.");
  holdsLine(inComments(blockers), "A problem that blocks no phase, no step and no milestone is a finding, not a blocker. -->");
  const findings = section(PROGRESS_T, "## Findings register");
  holdsLine(outsideComments(findings), "| F-{n} | {severity} | {area} | **«write: what is wrong, one short sentence».** «write: where it is and what it affects, one sentence» |");
  // The values of the slot are the severities that hsdd-checkpoint names for a finding, in its order.
  holdsLine(inComments(findings), "<!-- {severity}: High, Medium or Low -->");
  has(section(CP, "## Document Shapes"), "Every defect the pass found is a row, with severity High, Medium or Low.");
});

test("the milestone template says when the finding line of its change log is written", () => {
  holdsLine(inComments(section(MILESTONES_T, "## Change log")), "the finding line is written only when the run found a problem that it does not fix. -->");
});

test("hsdd-checkpoint states the rules of the execution plan that the trials lacked", () => {
  const shapes = section(CP, "## Document Shapes");
  for (const s of [
    "plan. A decision carried from the previous plan keeps its ID, and a new decision takes the next free number in the form the previous plan uses, `D-n` in a first plan. When the previous plan names a decision by the letter of its sync (`A-n` in Sync A), a new decision takes the letter of its own sync.",
    "never reused. The prefix of a new step is never a letter that the Legend gives to another code: a letter that the plan's decisions use (`D` in a first plan), `E`, `F` or `M`. A step carried from an older plan keeps its ID even when its prefix is one of those; its Legend row then lists the IDs one by one (`F-1`), not as `F-n`.",
    "**Timeline.** Its dates agree with the milestone document, and its week numbers are the ones of that document; with no milestone document, week 1 is the week that holds the plan's Date.",
  ]) has(shapes, s);
});

// The fix wave after the final review of the branch: routed items (a) to (d) and the minors it carried out.
const ONE_REPO = "Repo baselines, for a project of one repository:                    one item";
const LATE_UNTIL = "Until two reports have evaluated this milestone document:   - **Late for two reports in a row:** cannot be checked before the second report.";

test("the templates give the forms that the final review asked for", () => {
  // The header comment of each document of an evidence pass: one repository is one item.
  for (const t of [PROGRESS_T, PLAN_T]) holdsLine(inComments(t.split("\n## ")[0]), ONE_REPO);
  // The label of the late line names the exact condition of step 6.
  holdsLine(inComments(section(PROGRESS_T, "## Milestone gate status")), LATE_UNTIL);
  assert.ok(!PROGRESS_T.includes("Fewer than two reports:"), "the old label");
  // The Unblocks line keeps its form; a step that also waits on another step is named in its Depends cell.
  const unblocks = PLAN_T.slice(PLAN_T.indexOf("\n### Unblocks\n"), PLAN_T.indexOf("\n## Step tables\n"));
  holdsLine(outsideComments(unblocks), "- **{lane}:** {step-ids} can start.");
  holdsLine(inComments(unblocks), "<!-- a step that also waits on another step is not listed here: its Depends cell names this sync and that step -->");
  // The row of the Milestones table for a count of zero.
  holdsLine(inComments(section(MILESTONES_T, "## Milestones")), "<!-- Waiting on an external answer: when no phase waits on an external answer, leave this row out. -->");
});

test("the reader section covers carried text and long header items", () => {
  const block = specBlock("### 4.1 Writing a Management File");
  has(block, "copy none of their sentences into a document, in their words or in your own. This holds for text that you carry from an older document too. Write a carried decision, track, waiver or guardrail again without such sentences, and keep its ID.");
  has(block, "**Fill a slot with its value and nothing else.** The braces, the guillemets, the notes and the comments of a template never appear in a document. Write each header item, and each item of a list under it, on one line, however long it is.");
});

test("hsdd-checkpoint states the rules that the final review asked for", () => {
  const layer = section(CP, "## The Management Layer");
  for (const s of [
    "or reads `none` in the first document of a chain. A milestone document carries `Supersedes` only when it replaces an older one.",
    "each with its SHA. When `hsdd/` is a plain directory of the project's one repository, that repository is both, and the list has one item.",
    "- A document is published when the run commits it (step 9). Until then the later steps of the same run complete it. After publication a dated doc accepts exactly two in-place edits",
  ]) has(layer, s);
  has(section(CP, "## Process"), "Record the spec repo SHA and every implementation repo SHA. A project whose `hsdd/` is a plain directory of its one repository has one baseline.");
  const shapes = section(CP, "## Document Shapes");
  for (const s of [
    "`{project}` is the id of the root node. `{main-branch}` is the branch that step 1 names.",
    "An Unblocks line lists only the steps that wait on nothing but the sync. A step that also waits on another step is left out of the line, and its Depends cell names both.",
    "A proposal has no number of its own until it is accepted; number the list in order, accepted rules first. An accepted rule never changes its number.",
  ]) has(shapes, s);
});

// The decisions that the author made for the owner on 2026-12-18 (specification §10.5).
const DONE_RULE = "A phase is done when its verification document is merged to `{main-branch}` with a sign-off.";
const TOTALS_MOVED = "The phase totals moved when the gates of the milestone document no longer hold the plan: a planned phase of a node that the gates name is in no gate, or a gate names a phase that is dropped.";
const WHEN_LINE = "**When:** «write: the condition under which the step runs, one sentence»";
const WHEN_VARIANT = "When:                                                 left out when the step runs as soon as its Depends cell is met";
const PROMPTS_VARIANT = "Prompt, for a step that needs more than one prompt:   one code block, one prompt on each line, in the order to run them";

test("the sentence above the tables of What is done holds for a delegated sign-off", () => {
  holdsLine(outsideComments(section(PROGRESS_T, "## What is done")), DONE_RULE);
  const fixture = read("test/fixtures/management-v19/2026-10-02-progress.md");
  holdsLine(fixture.split("\n"), DONE_RULE.replace("{main-branch}", "main"));
  // Chapter 10 quotes the older ending as a record; the block of §3.1 does not hold it.
  for (const [name, text] of [["the template", PROGRESS_T], ["the block of 3.1", specBlock("### 3.1 Progress report")], ["the fixture", fixture]]) {
    assert.ok(!text.includes("and a person signed it"), name);
  }
});

test("a step detail of the execution plan may open with a When line and may hold several prompts", () => {
  const details = section(PLAN_T, "## Step details");
  const out = outsideComments(details);
  // The When line is the first line of each form: before the Prompt of the first, before the Why of the second.
  assert.equal(out.filter((l) => l === WHEN_LINE).length, 2, "one When line in each form");
  assert.equal(out[out.indexOf(WHEN_LINE) + 2], "**Prompt:**");
  assert.equal(out[out.lastIndexOf(WHEN_LINE) + 2], "**Why:** «write: one or two sentences» ({F-ids})");
  for (const i of [out.indexOf(WHEN_LINE), out.lastIndexOf(WHEN_LINE)]) assert.match(out[i - 2], /^### \{step-id\} · \{title\} /);
  const comment = inComments(details);
  holdsLine(comment, "<!-- variants of a step detail");
  holdsLine(comment, WHEN_VARIANT);
  holdsLine(comment, PROMPTS_VARIANT);
});

test("hsdd-checkpoint's Step details rule gives the When line and several prompts", () => {
  const shapes = section(CP, "## Document Shapes");
  for (const s of [
    "A step that does not run as soon as its Depends cell is met opens its block with a `When` line, one sentence that states the condition.",
    "A condition is never written in the Unblocks line of a sync, in the Action cell or after the prompt.",
    "A step that needs more than one prompt holds them in one code block, one prompt on each line, in the order to run them.",
  ]) has(shapes, s);
});

test("both skills name the slip trigger and the scope trigger and say when the phase totals moved, in the same words", () => {
  const step6 = between(section(CP, "## Process"), "6. **Tick the milestone gates**", "\n7. ");
  assert.notEqual(step6, "", "step 6 of hsdd-checkpoint");
  for (const s of ["The **slip trigger** fires when a milestone is on that line.", "The **scope trigger** fires when the phase totals moved.", TOTALS_MOVED]) has(step6, s);
  assert.ok(!/or totals\s+moved/.test(CP), "the older words");
  const when = section(MS, "## When to Use");
  for (const s of ["the **scope trigger**, a change that moved the phase totals.", TOTALS_MOVED]) has(when, s);
});

test("the specification records the decisions of 2026-12-18 and what is true of the tutorials now", () => {
  const ch10 = between(SPEC19, "\n## 10. Rulings and Calls\n", null);
  const heading = "\n### 10.5 Decided for the owner on 2026-12-18\n";
  assert.ok(ch10.indexOf("\n### 10.4 Considered and not chosen\n") > 0, "10.4");
  assert.ok(ch10.indexOf(heading) > ch10.indexOf("\n### 10.4 Considered and not chosen\n"), "10.5 after 10.4");
  const s105 = between(ch10, heading, null);
  has(s105, "On 2026-12-18 the owner asked the author to make the open decisions for him and to write the tutorials' management files again. The decisions in the table are the author's, made on that request; the owner can still correct each one.");
  const lines = s105.split("\n");
  const head = lines.indexOf("| Decision | Reason |");
  assert.ok(head > 0, "the table");
  const rows = lines.slice(head + 2).filter((l, i, all) => all.slice(0, i + 1).every((x) => x.startsWith("|")));
  assert.equal(rows.length, 9, "N1 to N7 and two rows on the tutorials");
  for (const s of [DONE_RULE, TOTALS_MOVED, "a letter that the plan's decisions use", "one or two capital letters, a hyphen and a number", "`When` line"]) has(s105, s);
  // §10.1 has the owner's words of that day, and its opening stays true.
  const s101 = between(ch10, "\n### 10.1 The owner's rulings\n", "\n### 10.2 ");
  has(s101, "\"regenerate those files\"");
  assert.ok(!s101.includes("Each is the owner's, of 2026-12-17.\n"), "the opening of 10.1");
  // §10.2 and §10.3 say that the calls stand unless he corrects one.
  for (const h of ["\n### 10.2 ", "\n### 10.3 "]) {
    has(between(ch10, h, "\n| "), "On 2026-12-18 he asked the author to decide the open points for him, and the calls stand (§10.5) unless he corrects one.");
  }
  const old = "| The tutorials are not regenerated in this release. |";
  assert.ok(!SPEC19.includes(old), "the row of 10.2 is marked");
  has(SPEC19, "| The tutorials are not regenerated in this release. Reversed by the owner on 2026-12-18 (§10.1, §10.5). |");
  // The statements that said the opposite.
  for (const gone of ["This release does not regenerate them.", "No management file, phase plan, tutorial file, earlier specification or past changelog entry is edited."]) {
    assert.ok(!norm(SPEC19).includes(norm(gone)), gone);
  }
  has(between(SPEC19, "\n### 8.5 ", "\n## 9. "), "Each dated document keeps its date, its IDs, its facts, its ticks and its links; only the form changes.");
  // The reader of the checkpoint page (§6.2) states the form of a decision id.
  has(between(SPEC19, "\n### 6.2 The checkpoint page\n", "\n### 6.3 "), "A decision id is one or two capital letters, a hyphen and a number");
});
