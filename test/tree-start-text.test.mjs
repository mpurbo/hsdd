// A tree that starts with some code (specification v0.17): the Tree start line of the conventions, the
// `Existing code` decision, the retro phase in a first plan and its verification prompt, and the two
// passes of the checkpoint. hsdd-spec carries chapter 3, hsdd-phase-plan chapter 4, hsdd-checkpoint
// chapter 5, and the user's guide the steps. A missing file reads as empty, so each test fails on its
// own claim.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { extractPlan } from "../skills/hsdd-summary/scripts/extract-plan.mjs";
import { estimate, parseSize } from "../skills/hsdd-summary/scripts/estimate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");
const norm = (t) => t.replace(/\s+/g, " ").trim();
const has = (text, s) => assert.ok(norm(text).includes(norm(s)), s);
// The character that no added text may hold, written by its code so that this file holds none.
const EM_DASH = String.fromCharCode(0x2014);
// From the start of `a` to the start of the next `b` (or the end of the text), or "" when `a` is absent.
const between = (text, a, b) => {
  const i = text.indexOf(a);
  if (i < 0) return "";
  const j = b === null ? -1 : text.indexOf(b, i + a.length);
  return j < 0 ? text.slice(i) : text.slice(i, j);
};

const SPEC = read("spec/hsdd-spec-v0_17.md");
const chapter = (n, title, next) => between(SPEC, `\n## ${n}. ${title}\n`, next === null ? null : `\n## ${n + 1}. `);
const SPEC_SKILL = read("skills/hsdd-spec/SKILL.md");
const PLAN_SKILL = read("skills/hsdd-phase-plan/SKILL.md");
const CHECKPOINT = read("skills/hsdd-checkpoint/SKILL.md");
const GUIDE = read("docs/users-guide.md");
const START = between(SPEC_SKILL, "\n## A Tree That Starts With Some Code\n", "\n## Promotion Mode");
const RETRO = between(PLAN_SKILL, "\n## A Retro Phase in a First Plan\n", "\n## Phase Dependency Graph\n");
const GUIDE_SECTION = between(GUIDE, "\n### Starting a tree when some code already exists\n", "\n### A knowledge base beside the tree\n");
const UPGRADE = between(GUIDE, "\n### From 0.16.0 to 0.17.0\n", "\n### From 0.15.1 to 0.15.2\n");

// The prompt of 4.4, which the specification, the skill and the guide state.
const PROMPT = [
  'For each phase named "(retro)" whose Scope cites the tree start, write',
  "hsdd/verify/{phase-id}.verification.md from hsdd/templates/verification.md.",
  "If that template is missing, copy it first from the templates/ directory of",
  "the hsdd-config skill, without changing it.",
  "Commands to run: the phase's Gate. Observed: run it now, dated, and open",
];
const PROMPT_END = [
  "whether the phase's paths changed since that commit (git diff), and list",
  "each Scope item that no test of the gate checks as read in the code, not",
  "tested.",
  "(delegated), tier gate-only. Run the commands; do not invent an",
  "observation. If a gate fails, write no doc for that phase and report its",
  "output.",
];

test("the specification is v0.17.0 and has its ten chapters", () => {
  assert.ok(SPEC.includes("\n**Version:** 0.17.0\n"), "the version line");
  assert.deepEqual([...SPEC.matchAll(/^## (\d+)\. /gm)].map((m) => m[1]), ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
});

// ---------- chapter 3: the tree start ----------
test("the conventions template holds no tree start (3.2)", () => {
  const template = read("skills/hsdd-spec/templates/conventions.md");
  assert.ok(template.length > 0, "the template is present");
  assert.ok(!/tree start/i.test(template), "a seeded file must not read as a tree that has a start");
});

test("hsdd-spec writes the tree start only when the input says so (3.1, 3.2)", () => {
  for (const s of [
    "the root spec is being written for the first time, and the input says that the repository already holds code that stays",
    "Never infer the case from the files you find, and add no question about it.",
    "A system that runs in production, or one whose shape should decide the tree, is adopted with `hsdd-adopt`.",
    "**Tree start:** shop@4f2a9c1",
    "read it with `git rev-parse`, at least seven characters, never typed from memory",
    "The line is written once and never moved.",
  ]) has(START, s);
  has(between(SPEC_SKILL, "8. **Seed conventions.**", "\n## A Tree That Starts With Some Code\n"), "the seeded file also takes the `**Tree start:**` line");
  for (const s of ["The skill never infers the case from the files it finds, and it adds no question about it.", "**Tree start:** shop@4f2a9c1"]) has(chapter(3, "The Tree Start", 4), s);
});

test("hsdd-spec keeps the decomposition and maps the code afterwards (3.3, 3.4)", () => {
  for (const s of [
    "The existing code does not choose the axis or the nodes.",
    "never create, merge or split a child so that a path fits it",
    "- **D2: Existing code.** At the tree start (`shop@4f2a9c1`):",
    "Every path that the tree start commit tracks appears once: with one child, or with `no node` and a reason.",
    "A path maps to the child whose responsibility covers it, whatever the folder is called.",
    "A `no node` path (a workspace list, a CI script) may be edited by a phase of any node whose work needs it.",
    "- **D1: Existing code.** At the tree start (`shop@4f2a9c1`),",
    "- **Answers today:** the login handler answers 200 with `{ token }`, and 401 with `{ message }`.",
    "The entry states what exists today and nothing else.",
    "the last path segment of its `origin` remote, or the name of its directory when it has no remote",
    "This skill plans no phase.",
  ]) has(START, s);
  has(between(SPEC_SKILL, "\n## Quality Gates\n", "\n## Anti-Rationalization\n"), "every path that the commit tracks is mapped once in the root's `Existing code` entry");
  has(between(SPEC_SKILL, "\n## Anti-Rationalization\n", null), "A tree that must fit its code is an adoption.");
});

// ---------- chapter 4: the retro phase in a first plan ----------
test("hsdd-phase-plan opens the first plan with one retro phase (4.1, 4.2)", () => {
  for (const s of [
    "`hsdd/conventions.md` has a line that starts with `**Tree start:**`, and the node spec has a decision titled `Existing code`",
    "Without the line or without the entry, plan the node as any other.",
    "Plan **one** retro phase for it, however many merge requests there are.",
    "### shop.backend.auth.1: Login endpoint as merged (retro)",
    "- **Produces:** none",
    "Plan nothing that the code does not do.",
    "**Produces and Consumes.** Both `none`.",
    "The plan's `confirm` entry names the producer, which replaces the provisional phase id of the contract.",
    "The exact command that runs on the code as it stands at the tree start",
    "Never `node default`: the default gate grows as the plan is built, and the retro phase is checked against what existed.",
    "A phase that only declares a route or a type is not that phase.",
    "The limit of one Phase Equivalent does not apply to a retro phase.",
  ]) has(RETRO, s);
  has(between(PLAN_SKILL, "\n## Process\n", "\n## Governance Freeze"), "the plan opens with one retro phase (A Retro Phase in a First Plan, below)");
  has(between(PLAN_SKILL, "\n## Append Mode", "\n## A Retro Phase in a First Plan\n"), "A fourth origin, the tree start, belongs to a first plan and not to append mode");
  for (const s of ["There is one such phase per node", "**Produces and Consumes.** Both `none`."]) has(chapter(4, "The Retro Phase in a First Plan", 5), s);
});

test("the phases after the retro phase follow the policy, and it does not (4.3)", () => {
  for (const s of [
    "What the retro phase records is not planned again.",
    "The ordering policy and the sizing floor run over the phases that are not retro. A retro phase is never a merge partner.",
    "The retro phase never states the behaviour that the source asks for.",
    "When no command runs on the existing code (no test and no build), plan no retro phase.",
  ]) has(RETRO, s);
  has(between(PLAN_SKILL, "\n## Phase Ordering (a named policy)\n", "\n## Writing for the Reader\n"), "**A retro phase at the tree start stands outside the policy.**");
  const checklist = between(PLAN_SKILL, "\n## Phase Design Checklist\n", "\n## Anti-Rationalization\n");
  has(checklist, "The items above on phase 1, on the phases between the first and the last, and on the sizing floor read the phase after it as the first.");
  has(checklist, "A retro phase at the tree start: one per node, the first phase, named `(retro)`, Produces and Consumes `none`, a Gate that is an exact command");
});

test("the verification prompt is one text in the specification, the skill and the guide (4.4, 4.5)", () => {
  for (const [name, text] of [["the specification", chapter(4, "The Retro Phase in a First Plan", 5)], ["hsdd-phase-plan", RETRO], ["the guide", GUIDE_SECTION]]) {
    for (const line of [...PROMPT, ...PROMPT_END]) assert.ok(text.includes(line), `${name}: ${line}`);
  }
  for (const s of [
    "That doc comes from one run of the gate, never from the fact that the code was merged.",
    "no phase context is ever written for a retro phase",
    "Append mode then rewrites it in place as an unshipped phase, without `(retro)` in its name",
  ]) has(RETRO, s);
  has(between(PLAN_SKILL, "\n## Anti-Rationalization\n", null), "A merge shows that the code was reviewed.");
});

// ---------- chapter 5: the checkpoint ----------
test("hsdd-checkpoint counts the retro phases done and leaves them out of the velocity (chapter 5)", () => {
  for (const s of [
    "a path that the root's `Existing code` decision marks `no node` is not code with no phase",
    "that no `Existing code` decision names is a finding whose step is a Touch on the root through `hsdd-spec`",
    "it is left out of the observed and the calibrated rate: its work was done before the tree. Say how many phases were left out.",
    "retro phases that cite the tree start are counted done and left out of the velocity",
  ]) has(CHECKPOINT, s);
  has(chapter(5, "The Checkpoint", 6), "It is left out of the observed velocity and of the calibrated rate");
});

// ---------- the plan extractor and the estimate ----------
const treeOf = (files) => {
  const root = mkdtempSync(join(tmpdir(), "hsdd-tree-start-"));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  return root;
};
const RETRO_PLAN = [
  "# shop: A Shop",
  "",
  "- **Kind:** leaf-parent (root)",
  "- **Purpose:** sells one thing",
  "- **Consumes:** none",
  "- **Produces:** none",
  "- **Decomposes into:** phases (see hsdd-phase-plan)",
  "",
  "## Decisions",
  "",
  "- **D1: Existing code.** At the tree start (`shop@4f2a9c1`), `services/auth/` holds this node's code (MR !12).",
  "",
  "## Phase Plan",
  "",
  "| Phase | Name | Tier | Size | Depends on |",
  "|------:|------|------|------|------------|",
  "| shop.1 | Login endpoint as merged (retro) | gate-only | ~520 loc | none |",
  "| shop.2 | Login under contract | spot-check | ~200 loc, ≤5 tasks | shop.1 |",
  "",
  "Ordering policy: interfaces-first, over the phases after shop.1.",
  "",
  "### shop.1: Login endpoint as merged (retro)",
  "",
  "- **Consumes:** none",
  "- **Produces:** none",
  "- **Scope:**",
  "  - Record the `POST /api/login` handler, which answers a session token for a known user and 401 otherwise (MR !12).",
  "  - This phase records the code at `shop@4f2a9c1`, the tree start (D1).",
  "- **Size estimate:** ~9 files (~520 lines)",
  "- **Gate:** `npm test -w services/auth`",
  "- **Verification:** A known user receives a session token from `POST /api/login`, and an unknown user receives 401.",
  "- **Review tier:** gate-only",
  "- **Dependencies:** none",
  "",
  "### shop.2: Login under contract",
  "",
  "- **Consumes:** none",
  "- **Produces:** none",
  "- **Scope:**",
  "  - Add the test that replays the login fixtures against the handler.",
  "- **Size estimate:** ~4 files (~200 lines), <= 5 tasks",
  "- **Gate:** `npm test -w services/auth`",
  "- **Verification:** The login fixtures pass against the running handler.",
  "- **Review tier:** spot-check",
  "- **Dependencies:** shop.1, whose handler this phase tests.",
  "",
  "### Phase dependency graph",
  "",
  "```mermaid",
  "flowchart TD",
  '    P1["shop.1<br/>Login as merged"]',
  '    P2["shop.2<br/>Login under contract"]',
  "    P1 --> P2",
  "```",
  "",
].join("\n");

test("a plan that opens with a retro phase is read with nothing unparsed (10.1)", () => {
  const model = extractPlan(treeOf({ "hsdd/spec/shop.md": RETRO_PLAN }), { specSha: "abc1234" });
  assert.deepEqual(model.unparsed, []);
  assert.deepEqual(model.phases.map((p) => p.id), ["shop.1", "shop.2"]);
  const retro = model.phases[0];
  assert.match(retro.name, /\(retro\)$/);
  assert.equal(retro.taskCap, null, "a retro phase names no task count");
  assert.deepEqual(parseSize(retro.size), { files: 9, lines: 520, tasks: null });
});

test("the estimate counts a retro phase as one phase, shipped once its doc exists (10.1)", () => {
  const model = extractPlan(treeOf({ "hsdd/spec/shop.md": RETRO_PLAN }), { specSha: "abc1234" });
  const est = estimate(model, { shipped: new Set(["shop.1"]) });
  assert.deepEqual(est.sizeNotParsed, [], "the size of the retro phase is read by its lines");
  assert.deepEqual(est.atCap, []);
  assert.deepEqual(est.byNode.map((r) => [r.node, r.pe, r.shipped]), [["shop", 2, 1]]);
});

// ---------- the user's guide ----------
test("the user's guide has the section, the reading-map row and the upgrade note", () => {
  assert.ok(GUIDE.includes("| are starting a new project that already has a little code | [Starting a tree when some code already exists](#starting-a-tree-when-some-code-already-exists) |"), "the reading-map row");
  assert.deepEqual([...GUIDE_SECTION.matchAll(/^#### (.+)$/gm)].map((m) => m[1]), [
    "How it works",
    "Step 1: Note the commit and the folders",
    "Step 2: Plan the tree",
    "Step 3: Check where the existing code went",
    "Step 4: Plan the phases",
    "Step 5: Review the retro phases",
    "Step 6: Write the verification docs",
    "Step 7: If a gate fails",
    "Step 8: Continue as for a new project",
    "Cases you may meet",
  ]);
  for (const s of ["**Tree start:** shop@4f2a9c1", "A **retro phase** is a phase that records code that already exists.", "/hsdd-phase-plan shop.backend.auth: rewrite the unshipped phase"]) has(GUIDE_SECTION, s);
  has(between(GUIDE, "\n## Outside the loop\n", "\n### Estimating in PE\n"), "a project starts its tree when a little code is already merged");
  for (const s of ["Reinstall the thirteen skills.", "a project that already has a tree sees no change"]) has(UPGRADE, s);
});

test("no added text holds an em dash", () => {
  const added = {
    "the specification": SPEC,
    "the section of hsdd-spec": START,
    "the section of hsdd-phase-plan": RETRO,
    "the section of the guide": GUIDE_SECTION,
    "the upgrade note": UPGRADE,
    "the changelog entry": between(read("CHANGELOG.md"), "\n## [0.17.0]", "\n## [0.16.0]"),
  };
  for (const [name, text] of Object.entries(added)) {
    assert.ok(text.length > 0, `${name} is present`);
    assert.ok(!text.includes(EM_DASH), name);
  }
});
