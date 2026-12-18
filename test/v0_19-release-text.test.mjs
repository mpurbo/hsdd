// The release text of v0.19 (readable management files): the README's row for hsdd-milestone and its
// documents list, the changelog entry with its upgrade note, the user's guide (the milestone section,
// the weekly checkpoint, open questions, the layout and the upgrade note) and the interactive guide.
// A missing file reads as empty, so each test fails on its own claim.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");
const norm = (t) => t.replace(/\s+/g, " ").trim();
const has = (text, s) => assert.ok(norm(text).includes(norm(s)), s);
// The character that no added text may hold, written by its code so that this file holds none.
const EM_DASH = String.fromCharCode(0x2014);
// The word that chapter 7 of the specification replaces, in any of its forms.
const OLD_WORD = /contingen/i;
// From the start of `a` to the start of the next `b` (or the end of the text), or "" when `a` is absent.
const between = (text, a, b) => {
  const i = text.indexOf(a);
  if (i < 0) return "";
  const j = b === null ? -1 : text.indexOf(b, i + a.length);
  return j < 0 ? text.slice(i) : text.slice(i, j);
};

const README = read("README.md");
const CHANGELOG = read("CHANGELOG.md");
const GUIDE = read("docs/users-guide.md");
const GUIDE_JS = read("docs/guide/guide.js");
const SPEC = read("spec/hsdd-spec-v0_19.md");

const README_ROW = README.split("\n").find((l) => l.startsWith("| `hsdd-milestone` |")) ?? "";
const README_SPEC = README.split("\n").find((l) => l.startsWith("- [v0.19 specification](spec/hsdd-spec-v0_19.md):")) ?? "";
// The whole item of the documents list, all its lines.
const README_ITEM = between(README, "\n- [v0.19 specification](spec/hsdd-spec-v0_19.md):", "\n- [User's guide]");
const CONVENTIONS = read("skills/hsdd-spec/templates/conventions.md");
const ENTRY = between(CHANGELOG, "## [0.19.0]", "## [0.18.0]");
const ENTRY_UPGRADE = between(ENTRY, "### Upgrading from 0.18.0\n", "\n### ");
const MILESTONES = between(GUIDE, "### Milestones", "\n### ");
// The whole section, with its example, up to the next section of Running the project.
const MILESTONES_ALL = between(GUIDE, "\n### Milestones\n", "\n### Open questions\n");
const CHECKPOINT = between(GUIDE, "\n### The weekly checkpoint\n", "\n### Reading aids\n");
const OPEN_QUESTIONS = between(GUIDE, "\n### Open questions\n", "\n### Multi-repo projects\n");
const UPGRADE = between(GUIDE, "### From 0.18.0 to 0.19.0", "\n### ");
const MILESTONE_VIEW = between(GUIDE_JS, "function milestoneView() {", "\n}\n");

// ---------- the changelog ----------
test("the changelog has the 0.19.0 entry between Unreleased and 0.18.0, with an upgrade note", () => {
  const e = between(CHANGELOG, "## [0.19.0]", "## [0.18.0]");
  for (const s of ["spec/hsdd-spec-v0_19.md", "### Upgrading from 0.18.0", "hsdd/scripts/checkpoint/", "waits on"]) has(e, s);
  assert.ok(CHANGELOG.indexOf("## [Unreleased]") < CHANGELOG.indexOf("## [0.19.0]"));
});

test("the changelog's upgrade note names the one copy, the recopies, and that nothing is rewritten", () => {
  assert.ok(ENTRY_UPGRADE.length > 0, "the upgrade part");
  for (const s of [
    "Reinstall the fourteen skills.",
    "`hsdd/scripts/checkpoint/`",
    "`hsdd/scripts/summary/`",
    "`hsdd/scripts/seal/`",
    "`hsdd/scripts/sweep/`",
    "`hsdd/scripts/jira/`",
    "No existing artifact is rewritten.",
    "`waits on OQ-B7`",
  ]) has(ENTRY_UPGRADE, s);
  for (const s of ["Specification: `spec/hsdd-spec-v0_19.md`.", "### Added", "### Changed", "`## Waiting on an external answer`"]) has(ENTRY, s);
});

// The decisions made for the owner on 2026-12-18 (specification §10.5).
const TOTALS_MOVED = "The phase totals moved when the gates of the milestone document no longer hold the plan: a planned phase of a node that the gates name is in no gate, or a gate names a phase that is dropped.";

test("the changelog entry names the decisions of 2026-12-18 and says what happened to the tutorials", () => {
  for (const s of [
    "`extract-checkpoint.mjs`",
    "`graph.mjs`",
    "one or two capital letters, a hyphen and a number",
    "`**When:**`",
    "one code block, one prompt on each line, in the order to run them",
    "A phase is done when its verification document is merged to the main branch with a sign-off.",
    TOTALS_MOVED,
    "are written again in the new form",
    "The specs, the phase plans and the records of the runs stay as recorded.",
  ]) has(ENTRY, s);
  // The opening speaks of an upgrade; the tutorials' files are written again.
  assert.ok(!norm(ENTRY).includes("and no existing document is rewritten."), "the opening of the entry");
  has(ENTRY, "and an upgrade rewrites no existing document.");
});

test("the guide says when the phase totals moved, and what a step detail may hold", () => {
  has(between(MILESTONES, "**When the dates need a new plan.**", "**When the last box is ticked.**"), TOTALS_MOVED);
  has(CHECKPOINT, "A step that runs only when a condition holds opens its detail with a *When:* line. A step that needs several prompts holds them in one code block, one prompt on each line, in the order to run them.");
});

// ---------- the README ----------
test("the README's row for hsdd-milestone and its documents list name the release", () => {
  has(README, "[v0.19 specification](spec/hsdd-spec-v0_19.md)");
  assert.ok(!/contingen/i.test(README));
  assert.ok(README_ROW.length > 0, "the row");
  for (const s of ["external answer", "what ships without it", "Re-baseline"]) has(README_ROW, s);
  assert.ok(README_SPEC.length > 0, "the documents line");
  assert.ok(README.indexOf("- [v0.18 specification]") < README.indexOf(README_SPEC), "after v0.18");
  assert.ok(README.indexOf(README_SPEC) < README.indexOf("- [User's guide]"), "before the user's guide");
});

// ---------- the user's guide ----------
test("the guide's milestone section states what the milestone document no longer states", () => {
  const g = between(GUIDE, "### Milestones", "\n### ");
  for (const s of ["verification document", "hsdd-checkpoint", "two reports in a row", "slip tolerance", "optimistic", "pessimistic", "archive", "Waiting on an external answer"]) has(g, s);
});

test("the milestone section explains in the brief's order, before its example", () => {
  const leads = [
    "It holds",
    "**When a box is ticked.**",
    "**The slip tolerance.**",
    "**The three launch cases.**",
    "**When the dates need a new plan.**",
    "**When the last box is ticked.**",
    "**Phases that wait on an external answer.**",
  ];
  const at = leads.map((s) => MILESTONES.indexOf(s));
  assert.ok(at.every((p) => p >= 0), `found at ${at}`);
  assert.deepEqual(at, [...at].sort((x, y) => x - y));
  const example = MILESTONES_ALL.indexOf("```markdown\n# acme · Milestones (");
  assert.ok(example > MILESTONES.indexOf("**Phases that wait on an external answer.**"), "the example comes after the explanation");
});

test("the milestone section states the settled rules of the release", () => {
  for (const s of [
    "A box is ticked when the verification document of its phase is merged to `main`.",
    "A milestone is late when it missed its target date by more than the slip tolerance",
    "cannot be checked before the second report",
    "the rate used for planning",
    "Its box is ticked when that open question is marked `RESOLVED` in its spec.",
    "`- **Sealed:** {date}`",
    "`hsdd/management/archive/`",
    "`ext:`",
    "what ships without it",
  ]) has(MILESTONES, s);
  const reasons = between(MILESTONES, "**When the dates need a new plan.**", "**When the last box is ticked.**");
  for (const s of ["`Late for two reports in a row`", "`Dates need a new plan`", "the phase totals moved"]) has(reasons, s);
  // The guide, the README and the interactive guide use the name of the operation, so the section defines it.
  has(reasons, "Running `hsdd-milestone` again for one of these reasons is called a re-baseline, and it either changes the gates of the same document or writes a new dated document.");
  // One name for the number that the dates come from.
  const cases = between(MILESTONES, "**The three launch cases.**", "**When the dates need a new plan.**");
  for (const s of ["The dates come from the rate used for planning.", "sets the rate used for planning from it", "The optimistic and the pessimistic dates are then further from the base date than they are after the first report."]) has(cases, s);
  assert.ok(!/measured rate|calibrat/.test(GUIDE), "no other name for the rate used for planning");
});

test("the guide's example of a milestone document is its template, with a list header", () => {
  const example = between(MILESTONES_ALL, "```markdown\n# acme · Milestones (", "\n```\n");
  const template = read("skills/hsdd-milestone/templates/milestones.md");
  assert.ok(example.length > 0, "the example");
  for (const line of [
    "- **Date:** 2026-11-02",
    "- **Rate:** 0.3 PE per manday, the rate used for planning in the Basis report",
    "## Launch window",
    "| Case | Week | Date | Assumes |",
    "## Milestones",
    "A box is ticked when the verification document of its phase is merged to `main`.",
    "| Milestone | Target | Phases |",
    "**Gate:**",
    "## Waiting on an external answer",
    "These phases are outside the launch gate. Each one starts when its answer arrives.",
    "| Phase | Waits on | Starts when | Estimate | What ships without it |",
    "## Change log",
  ]) assert.ok(example.split("\n").includes(line), line);
  // Every second-level heading and every table header of the example is one of the template's.
  const lines = example.split("\n");
  const headers = lines.filter((l, i) => /^\|[-:| ]+\|$/.test(lines[i + 1] ?? ""));
  assert.equal(headers.length, 3, "three tables");
  for (const line of [...lines.filter((l) => /^## /.test(l)), ...headers]) {
    assert.ok(template.split("\n").includes(line), `from the template: ${line}`);
  }
  assert.ok(!/<!--|«|\{[a-z-]+\}/.test(example), "no comment, note or slot is left");
});

test("the guide's management-file examples use the list header", () => {
  const fields = ["Date", "Supersedes", "Mode", "Repo baselines", "Companion docs", "Stale summaries", "Campaign", "Basis", "Rate", "Generated", "Baselines"];
  for (const f of fields) {
    assert.ok(!GUIDE.split("\n").some((l) => l.startsWith(`**${f}:**`)), `no paragraph header line for ${f}`);
  }
  const header = between(CHECKPOINT, "```markdown\n# acme · Progress report (", "\n```\n");
  assert.ok(header.length > 0, "the checkpoint section shows a progress report's header");
  for (const line of ["- **Supersedes:** [2026-10-23-progress.md](2026-10-23-progress.md)", "- **Mode:** full", "- **Repo baselines:**"]) {
    assert.ok(header.split("\n").includes(line), line);
  }
  assert.ok(header.split("\n").some((l) => /^  - `[a-z-]+@[0-9a-f]{7}` \(branch `main`\)$/.test(l)), "one repository per nested item");
});

test("the weekly checkpoint says that a script writes the atlas and that nobody edits it", () => {
  for (const s of [
    "node hsdd/scripts/checkpoint/atlas.mjs --date",
    "`--repo`",
    "A script writes the whole file",
    "Do not edit the atlas",
    "a finding in the progress report",
    "a legend of the codes the plan uses",
  ]) has(CHECKPOINT, s);
  assert.ok(!/regenerated \*\*atlas\*\*/.test(GUIDE), "the old sentence is gone");
  assert.ok(GUIDE.includes("\nhsdd/scripts/checkpoint/"), "the layout tree has the directory");
});

test("both layout lists name the atlas script's directory, beside seal and sweep", () => {
  const conv = CONVENTIONS.split("\n");
  const line = conv.find((l) => l.startsWith("- `hsdd/scripts/checkpoint/`")) ?? "";
  has(line, "atlas script (copied verbatim from hsdd-checkpoint; present after the first checkpoint)");
  assert.ok(conv.indexOf(line) > conv.findIndex((l) => l.startsWith("- `hsdd/scripts/sweep/`")), "after the sweep line");
  const tree = between(GUIDE, "\n### Where everything lives\n", "\n```\n\n");
  for (const dir of ["checkpoint", "seal", "sweep"]) assert.ok(tree.includes(`\nhsdd/scripts/${dir}/ `), dir);
  has(tree, "atlas script (copied verbatim from hsdd-checkpoint; present after the first checkpoint)");
});

test("the guide names the waiting phase and its marker where it explains open questions", () => {
  for (const s of ["**waiting phase**", "`waits on OQ-B3`", "`Waits on` column", "`ext:`", "`Waiting on an external answer`"]) has(OPEN_QUESTIONS, s);
  has(between(GUIDE, "\n## Governance updates (pending reconcile)\n", "\n```\n"), "- waiting phases: acme.backend.billing.2");
  assert.ok(!GUIDE.includes("The lead sees the read,"), "the label of the older Bottom line is not named");
});

test("the guide has the upgrade note and says both markers are read", () => {
  const u = between(GUIDE, "### From 0.18.0 to 0.19.0", "\n### ");
  for (const s of ["hsdd/scripts/checkpoint/", "`contingent (OQ-id)`", "`waits on OQ-id`", "not rewritten"]) has(u, s);
});

test("the upgrade note is under Upgrading, newest first, and names what it must", () => {
  assert.ok(GUIDE.indexOf("\n### From 0.18.0 to 0.19.0\n") > GUIDE.indexOf("\n## Upgrading\n"), "under Upgrading");
  assert.ok(GUIDE.indexOf("\n### From 0.18.0 to 0.19.0\n") < GUIDE.indexOf("\n### From 0.17.0 to 0.18.0\n"), "newest first");
  for (const s of [
    "Reinstall the fourteen skills.",
    "`hsdd/scripts/summary/`",
    "`hsdd/scripts/seal/`",
    "`hsdd/scripts/sweep/`",
    "`hsdd/scripts/jira/`",
    "Both are read",
    "`waiting phases:`",
    "[v0.19 specification](../spec/hsdd-spec-v0_19.md)",
  ]) has(UPGRADE, s);
});

test("outside the upgrade note, the guides do not use the banned word", () => {
  const rest = GUIDE.replace(between(GUIDE, "### From 0.18.0 to 0.19.0", "\n### "), "");
  assert.ok(!/contingen/i.test(rest));
  assert.ok(!/contingen/i.test(read("docs/guide/guide.js")));
});

// ---------- the interactive guide ----------
test("the interactive guide uses the new words", () => {
  for (const s of ["Waiting on an external answer", "What ships without it"]) assert.ok(MILESTONE_VIEW.includes(s), s);
  assert.ok(GUIDE_JS.includes("  - waiting phases:\\n      acme.backend.billing.2"), "the request entry of the billing worktree");
  assert.ok(!/Regenerated whole every time/.test(GUIDE_JS), "the atlas card says who writes it");
  assert.ok(GUIDE_JS.includes("Written whole by a script at every checkpoint"), "the atlas card");
  assert.ok(!/gate red at two checkpoints/.test(GUIDE_JS), "the reasons for a new plan are the release's");
  assert.ok(MILESTONE_VIEW.includes("If the dates move, hsdd-milestone writes a new document that states the previous window beside the new one."), "who writes the new document");
  assert.ok(!/stakeholder checkpoint/i.test(GUIDE_JS), "a milestone is not called a checkpoint");
  assert.ok(MILESTONE_VIEW.includes("M1 · target Nov 6") && !/window Nov/.test(MILESTONE_VIEW), "a milestone has a target, not a window");
});

// ---------- every added text ----------
// The number of em dashes, and of the banned phrase, that each file held before this release,
// counted in `git show main:{file}` on 2026-12-17. A file may hold no more: every line this release
// adds or changes holds neither. The test reads no git.
const BEFORE = {
  "README.md": { dashes: 0, phrase: 0 },
  "CHANGELOG.md": { dashes: 27, phrase: 3 },
  "docs/users-guide.md": { dashes: 0, phrase: 0 },
  "docs/guide/guide.js": { dashes: 0, phrase: 0 },
  "skills/hsdd-spec/templates/conventions.md": { dashes: 9, phrase: 0 },
};
const count = (text, re) => (text.match(re) ?? []).length;

test("no file this release touched holds more em dashes or banned phrases than before", () => {
  for (const [file, before] of Object.entries(BEFORE)) {
    const text = read(file);
    assert.ok(text.length > 0, `${file} is present`);
    assert.ok(count(text, new RegExp(EM_DASH, "g")) <= before.dashes, `${file}: em dashes`);
    assert.ok(count(text, /load-bearing/gi) <= before.phrase, `${file}: the banned phrase`);
  }
});

test("no added text holds an em dash or the banned phrase", () => {
  const added = {
    "the specification": SPEC,
    "the README's row": README_ROW,
    "the README's documents item": README_ITEM,
    "the changelog entry": ENTRY,
    "the guide's milestone section": MILESTONES_ALL,
    "the guide's weekly checkpoint": CHECKPOINT,
    "the guide's open questions": OPEN_QUESTIONS,
    "the upgrade note": UPGRADE,
    "the interactive guide's milestone view": MILESTONE_VIEW,
  };
  for (const [name, text] of Object.entries(added)) {
    assert.ok(text.length > 0, `${name} is present`);
    assert.ok(!text.includes(EM_DASH), name);
    assert.ok(!/load-bearing/i.test(text), name);
  }
  assert.ok(!OLD_WORD.test(ENTRY), "the changelog entry does not print the older word");
});
