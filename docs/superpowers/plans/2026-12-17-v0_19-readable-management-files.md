# Readable Management Files (v0.19.0) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The progress report, the execution plan and the milestone document are written from template files with fixed wording, the atlas is written by a script, and no document that HSDD generates holds the word "contingent".

**Architecture:** The specification `spec/hsdd-spec-v0_19.md` holds every fixed text in fenced blocks; the template files and the skills carry those blocks word for word, and text tests hold them equal (the v0.14 method). The atlas script follows `hsdd-seal`: a skill-owned `scripts/` directory with one module for file and git reads and pure modules for status, diagrams and rendering. The scripts that read management files learn a second form and keep reading the first.

**Tech Stack:** Node 22 or newer, standard library only, `node:test`. Markdown and Mermaid. git.

**Spec:** `docs/superpowers/specs/2026-12-17-readable-management-files-design.md` (the design). The approved template drafts are in `review/2026-12-17-management-templates/`. Read both before any task.

## Global Constraints

- The fixed text of the three templates and the shape of the atlas are the owner's. Do not change a fixed word without asking the owner.
- No generated document, template, `SKILL.md`, or text that a script prints holds the word "contingent". Identifiers in code keep their names (`contingentOn`, the check id `contingent`, the CSS role `status-contingent`).
- Every script that reads a management file or a phase plan reads the v0.18 form and the v0.19 form.
- `extract-plan.mjs` and `md.mjs` are the same bytes in `hsdd-summary`, `hsdd-seal`, `hsdd-intake`, `hsdd-jira` and `hsdd-checkpoint`. Change `hsdd-summary`'s copy and copy it to the others.
- Scripts use Node's standard library and git only. No network.
- Added text holds no em dash and not the phrase "load-bearing". Existing text that holds them is left alone unless the task rewrites that sentence.
- A test file holds no em dash, even inside a string that quotes older text: quote a part of the sentence that has none, or build the character from its code as `test/jira-release-text.test.mjs` does.
- No committed file names a company, a company project or a path outside this repository. Examples use `acme`.
- The suite is `node --test test/*.test.mjs`. A bare `node --test` also runs tutorial tests and fails.
- Work on branch `feat/v0.19.0`. Commit with the identity already configured in this repository. Do not push and do not open a pull request; both are the owner's to ask for.
- Sentences that other tests pin in `hsdd-checkpoint/SKILL.md` stay word for word: see `test/sweep-skill-text.test.mjs` and `test/tree-start-text.test.mjs`. Run them after every edit of that file.

## Review Focus

Each line names an input that the design implies and a first reading of the tasks would not test. The test for each is in the task named.

1. `hsdd/` is a submodule on a detached HEAD with no local `main`: the atlas reads `origin/main` and does not fail (Task 6).
2. The directory that holds `hsdd/` is below the top level of its git repository: the atlas finds the verification documents (Task 6).
3. A Scope sentence says "the page waits on the API" and names no open question: the phase is not a waiting phase (Task 2).
4. A milestone document with a v0.18 paragraph header that `hsdd-seal` extended with `- **Sealed:**`: both forms in one header are read (Task 3).
5. A tree with more than 20 nodes, and node ids that hold dots: the tree diagram is split and every Mermaid node id is valid (Task 8).
6. A waiting phase names an open question that no spec defines: the atlas shows `waits on` and does not fail (Task 7).
7. `--repo` names a directory that does not exist: the script exits with status 1 and writes nothing (Task 9).

## File Structure

Created:

| File | Responsibility |
|---|---|
| `spec/hsdd-spec-v0_19.md` | Normative text of the release; the source of every fixed text |
| `skills/hsdd-checkpoint/templates/progress.md` | Template of the progress report |
| `skills/hsdd-checkpoint/templates/execution-plan.md` | Template of the execution plan |
| `skills/hsdd-milestone/templates/milestones.md` | Template of the milestone document |
| `skills/hsdd-checkpoint/scripts/atlas.mjs` | Command line: arguments, exit codes, the one write |
| `skills/hsdd-checkpoint/scripts/lib/read.mjs` | The only module with file and git reads |
| `skills/hsdd-checkpoint/scripts/lib/status.mjs` | Pure: phase status and the view the renderer takes |
| `skills/hsdd-checkpoint/scripts/lib/diagram.mjs` | Pure: Mermaid text |
| `skills/hsdd-checkpoint/scripts/lib/render.mjs` | Pure: the atlas document |
| `skills/hsdd-checkpoint/scripts/md.mjs`, `extract-plan.mjs` | Vendored from `hsdd-summary` |
| `test/management-text.test.mjs` | Templates and skills against the specification; the word guard |
| `test/management-forms.test.mjs` | A v0.19 report and plan give the model of the v0.18 fixture |
| `test/fixtures/management-v19/` | The fixture's report and plan of 2026-10-02 in the v0.19 form |
| `test/helpers/atlas-fixture.mjs` | A temporary git repository from `test/fixtures/tree` |
| `test/atlas-read.test.mjs`, `atlas-status.test.mjs`, `atlas-diagram.test.mjs`, `atlas-cli.test.mjs`, `atlas-vendor.test.mjs` | The atlas script |
| `test/fixtures/atlas/expected.md` | Golden atlas of the fixture tree |
| `test/v0_19-release-text.test.mjs` | README, changelog, guides |

Modified: `skills/hsdd-summary/scripts/{extract-plan,checks-plan,views-plan,extract-checkpoint}.mjs`; the copies of `extract-plan.mjs` in `hsdd-seal`, `hsdd-intake`, `hsdd-jira`; `skills/hsdd-seal/scripts/lib/close.mjs`; `SKILL.md` of `hsdd-checkpoint`, `hsdd-milestone`, `hsdd-phase-plan`, `hsdd-reconcile`, `hsdd-config`, `hsdd-summary`; `README.md`, `CHANGELOG.md`, `docs/users-guide.md`, `docs/guide/guide.js`; the tests named in each task.

## Models

The owner assigns a model to each step of a release. Recommended: the most capable model for Tasks 1, 10, 11 and 15 (rule text, skill text, final review); a strong coding model for Tasks 2 to 9 and 12 to 13; a mid-tier model for the trial agents of Task 14, because the trial must show what an ordinary model writes from the templates.

---

### Task 1: Specification and template files

**Files:**
- Create: `spec/hsdd-spec-v0_19.md`
- Create: `skills/hsdd-checkpoint/templates/progress.md`, `skills/hsdd-checkpoint/templates/execution-plan.md`, `skills/hsdd-milestone/templates/milestones.md`
- Test: `test/management-text.test.mjs`

**Interfaces:**
- Produces: in the specification, one fenced block (a fence of four backticks followed by `markdown`) directly after each of these lines, which later tasks and tests find by the exact line:
  - `### 3.1 Progress report` , `### 3.2 Execution plan`, `### 3.3 Milestone document`: the template, word for word the draft in `review/2026-12-17-management-templates/`.
  - `### 3.4 Atlas`: the atlas shape, word for word the draft `atlas.md`, with one item added at the end of the Baselines list: ``- main branch: `{ref}@{sha}` ``.
  - `### 4.1 Writing a Management File`: the section both skills carry, starting with the line `## Writing a Management File`.

- [ ] **Step 1: Create the branch and commit the design and the drafts**

```bash
git checkout -b feat/v0.19.0
git add docs/superpowers/specs/2026-12-17-readable-management-files-design.md docs/superpowers/plans/2026-12-17-v0_19-readable-management-files.md review/2026-12-17-management-templates
git commit -m "v0.19: design, plan and template drafts of the readable management files"
```

- [ ] **Step 2: Write the failing test**

`test/management-text.test.mjs`, with the helpers `read`, `norm`, `section` and `specBlock` copied from `test/readable-skill-text.test.mjs` and pointed at `spec/hsdd-spec-v0_19.md`:

```js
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
    const head = read(file).split("\n## ")[0].split("\n").slice(1).filter((l) => l.trim() && !/^<!--|^-->|^[A-Z].*:\s{2,}/.test(l));
    for (const l of head) assert.match(l, /^(- \*\*[A-Z][^*]*:\*\*|  - )/, `${file}: ${l}`);
  }
});
test("the specification is v0.19.0 and has its chapters", () => {
  const s = read("spec/hsdd-spec-v0_19.md");
  assert.match(s, /^\*\*Version:\*\* 0\.19\.0$/m);
  for (const h of ["## 1. What 0.19 Changes and Why", "## 2. The Header of a Management File", "## 3. The Document Shapes", "## 4. Writing Rules", "## 5. The Atlas Script", "## 6. Reading the Two Forms", "## 7. The Word for a Phase That Waits", "## 8. Skill Deltas", "## 9. Compatibility and Upgrade", "## 10. Rulings and Calls"]) assert.ok(s.includes(`\n${h}\n`), h);
});
```

The header test's filter drops the comment lines of a template header; adjust the filter to the comment lines the drafts have, not the drafts to the filter.

- [ ] **Step 3: Run it and see it fail**

Run: `node --test test/management-text.test.mjs`
Expected: three failures (files do not exist).

- [ ] **Step 4: Write `spec/hsdd-spec-v0_19.md`**

Form: the header block and the delta style of `spec/hsdd-spec-v0_18.md` (read its first 60 lines). Title: `# HSDD: Hierarchical Spec-Driven Development (v0.19 delta: readable management files)`. `**Status:** For review`. `**Date:** 2026-12-17`. Chapters as the test names them. Content, chapter by chapter, from the design: 1 from design sections 1 and 2; 2 from the first item of "What changes" in design section 4; 3 holds the four blocks and, after each, the list of what differs from v0.18 and what was kept because scripts read it; 4 holds the `Writing a Management File` block, written from the six rules of design section 5 in the voice of the v0.14 `Writing for the Reader` section (read it in `skills/hsdd-spec/SKILL.md`), with one before and after pair built from design section 1's examples using `acme` names; 5 from design section 6; 6 from design section 7; 7 from design section 8; 8 lists, per skill, the sections that change (Tasks 10 to 12 follow it); 9 states that existing documents are not rewritten and both forms are read; 10 copies design section 12 and separates the owner's rulings from the calls.

- [ ] **Step 5: Create the three template files from the specification's blocks**

Each file is its block plus a final newline.

- [ ] **Step 6: Run the test and see it pass**

Run: `node --test test/management-text.test.mjs`
Expected: PASS, 3 tests.

- [ ] **Step 7: Commit**

```bash
git add spec/hsdd-spec-v0_19.md skills/hsdd-checkpoint/templates skills/hsdd-milestone/templates test/management-text.test.mjs
git commit -m "v0.19: the specification and the three template files"
```

---

### Task 2: The plan parser reads `waits on OQ-id`; the plan page says "Waits on"

**Files:**
- Modify: `skills/hsdd-summary/scripts/extract-plan.mjs:332`, then copy the file over `skills/hsdd-seal/scripts/extract-plan.mjs`, `skills/hsdd-intake/scripts/extract-plan.mjs`, `skills/hsdd-jira/scripts/extract-plan.mjs`
- Modify: `skills/hsdd-summary/scripts/checks-plan.mjs:122`, `skills/hsdd-summary/scripts/views-plan.mjs:278`
- Test: `test/extract-plan.test.mjs`, `test/checks-plan.test.mjs:62`, `test/views-plan.test.mjs`

**Interfaces:**
- Produces: `phase.contingentOn` (name unchanged) holds the open-question ids of every line of the phase block that matches `/contingent|waits on\s+OQ/i`.

- [ ] **Step 1: Write the failing tests**

In `test/extract-plan.test.mjs` (copy `TREE` to a temporary directory with `cpSync`, as `test/extract-checkpoint.test.mjs` does):

```js
test("a phase waits on an open question in the v0.18 form and in the v0.19 form", () => {
  const dir = copyTree();
  const f = join(dir, "hsdd/spec/acme.api.md");
  const old = readFileSync(f, "utf8");
  assert.ok(old.includes("contingent (OQ1)"));
  writeFileSync(f, old.replace("contingent (OQ1)", "waits on OQ1"));
  const p = extractPlan(dir).phases.find((x) => x.id === "acme.api.3");
  assert.deepEqual(p.contingentOn, ["OQ1"]);
});
test("a sentence with 'waits on' and no open-question id right after it marks nothing", () => {
  const dir = copyTree();
  const f = join(dir, "hsdd/spec/acme.web.console.md");
  writeFileSync(f, readFileSync(f, "utf8").replace("- **Scope:**", "- **Scope:** the page waits on the API (see OQ2);"));
  const p = extractPlan(dir).phases.find((x) => x.node === "acme.web.console");
  assert.deepEqual(p.contingentOn, []);
});
```

In `test/checks-plan.test.mjs` line 62, the expected string becomes `"acme.api contingent acme.api.3 waits on OQ1 (OPEN)"`. In `test/views-plan.test.mjs` add: the phase page of `acme.api.3` contains `Waits on` and, with tags and `<style>` removed, no match of `/contingen/i`.

- [ ] **Step 2: Run and see them fail**

Run: `node --test test/extract-plan.test.mjs test/checks-plan.test.mjs test/views-plan.test.mjs`
Expected: the four new or changed assertions fail.

- [ ] **Step 3: Implement**

`extract-plan.mjs:332`: the filter becomes `/contingent|waits on\s+OQ/i`. `checks-plan.mjs:122`: the message becomes `` `${p.id} waits on ${id} (${home.q.status})` ``. `views-plan.mjs:278`: the row label becomes `"Waits on"`. Copy `extract-plan.mjs` to the three other skills.

- [ ] **Step 4: Run the tests and the vendor tests**

Run: `node --test test/extract-plan.test.mjs test/checks-plan.test.mjs test/views-plan.test.mjs test/seal-vendor.test.mjs test/sweep-vendor.test.mjs test/jira-vendor.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add skills/hsdd-summary/scripts skills/hsdd-seal/scripts/extract-plan.mjs skills/hsdd-intake/scripts/extract-plan.mjs skills/hsdd-jira/scripts/extract-plan.mjs test
git commit -m "v0.19: the plan parser reads 'waits on OQ-id', and the plan page says 'Waits on'"
```

---

### Task 3: The checkpoint extractor reads the v0.19 forms

**Files:**
- Modify: `skills/hsdd-summary/scripts/extract-checkpoint.mjs` (`headerFields` at line 59, the waiver branch at line 282, `parseAtlas` at line 348)
- Create: `test/fixtures/management-v19/2026-10-02-progress.md`, `test/fixtures/management-v19/2026-10-02-execution-plan.md`
- Test: `test/extract-checkpoint.test.mjs`, `test/management-forms.test.mjs`

**Interfaces:**
- Produces: `headerFields(lines)` returns the same object for a list header as for a paragraph header. A field whose value is empty and that is followed by indented list items has the items joined with `" · "` as its value.
- Produces: `parseAtlas(lines)` returns `live` from the `Phases` column when the table has no `Live` column.

- [ ] **Step 1: Write the failing unit tests** in `test/extract-checkpoint.test.mjs`

```js
test("a list header gives the fields of a paragraph header", () => {
  const h = headerFields(toLines("# T\n\n- **Date:** 2026-10-02\n- **Supersedes:** [a](a.md)\n- **Repo baselines:**\n  - `api@abc1234` (branch `main`)\n  - `web@def5678` (branch `main`)\n- **Mode:** full\n\n## Bottom line"));
  assert.deepEqual(h, { Date: "2026-10-02", Supersedes: "[a](a.md)", "Repo baselines": "`api@abc1234` (branch `main`) · `web@def5678` (branch `main`)", Mode: "full" });
});
test("a paragraph header that hsdd-seal extended with a list item is read whole", () => {
  const h = headerFields(toLines("# T\n\n**Date:** 2026-09-01 · **Audience:** stakeholders\n**Campaign:** 2.4\n\n- **Sealed:** 2026-11-03\n\n## Milestones"));
  assert.deepEqual(h, { Date: "2026-09-01", Audience: "stakeholders", Campaign: "2.4", Sealed: "2026-11-03" });
});
test("the atlas table of v0.19 is read: Phases is the live count", () => {
  const rows = parseAtlas(toLines("| Node | Phases | Done | In progress | Planned | Waiting |\n|---|---:|---:|---:|---:|---:|\n| `acme.api` | 3 | 2 | 0 | 0 | 1 |\n| **Total** | **3** | **2** | **0** | **0** | **1** |"));
  assert.deepEqual(rows.map((r) => [r.node, r.live, r.done, r.warn]), [["acme.api", 3, 2, false]]);
});
```

`parseAtlas` is not exported today; export it.

- [ ] **Step 2: Write the two v0.19 fixture files**

Rewrite `test/fixtures/tree/hsdd/management/2026-10-02-progress.md` and `2026-10-02-execution-plan.md` into the templates of Task 1: same findings, steps, syncs, decisions, blockers, milestones and tracks, same ids and sentences, in the new form. The plan gets the Legend section, a `Waived` table with the column `Reason`, and `Date` in its header. The report gets `Mode`, the unlabelled first sentence, and a gate status table with only the unmet items and no Movement column.

- [ ] **Step 3: Write the failing equivalence test** `test/management-forms.test.mjs`

```js
const old = extractCheckpoint(TREE, { specSha: "abc1234" });
const dir = copyTree();   // cpSync of TREE, then the two fixture files copied over hsdd/management/
const neu = extractCheckpoint(dir, { specSha: "abc1234" });
const pick = (o, ks) => Object.fromEntries(ks.map((k) => [k, o[k]]));
test("the v0.19 plan gives the steps, waivers, details, syncs, lanes and tracks of the v0.18 plan", () => {
  const strip = (x) => JSON.parse(JSON.stringify(x, (k, v) => (k === "line" || k === "group" || k === "body" ? undefined : v)));
  for (const k of ["steps", "waivers", "details", "syncs", "lanes", "ownership", "externalTracks", "timeline"]) assert.deepEqual(strip(neu.plan[k]), strip(old.plan[k]), k);
  assert.deepEqual(neu.plan.skippedTables ?? [], []);
});
test("the v0.19 report gives the findings, blockers, read and gates of the v0.18 report", () => {
  assert.equal(neu.progress.read, old.progress.read);
  assert.deepEqual(neu.progress.findings.map((f) => pick(f, ["id", "severity", "area", "lead"])), old.progress.findings.map((f) => pick(f, ["id", "severity", "area", "lead"])));
  assert.deepEqual(neu.progress.blockers.map((b) => [b.rank, b.lead]), old.progress.blockers.map((b) => [b.rank, b.lead]));
  assert.deepEqual(neu.progress.milestones.map((m) => pick(m, ["id", "name", "date", "fraction", "reached"])), old.progress.milestones.map((m) => pick(m, ["id", "name", "date", "fraction", "reached"])));
  assert.deepEqual(neu.progress.milestones.map((m) => m.items.filter((i) => !i.met).length), old.progress.milestones.map((m) => m.items.filter((i) => !i.met).length));
});
test("the v0.19 documents add no unparsed entry", () => {
  assert.deepEqual(neu.unparsed.map((u) => u.path), old.unparsed.map((u) => u.path));
});
```

Take the property names from the model the extractor returns; where a name above is not the model's, use the model's. A difference that the design accepts (unmet items only, no movement, header keys) is excluded as above and nowhere else.

- [ ] **Step 4: Run and see them fail**

Run: `node --test test/extract-checkpoint.test.mjs test/management-forms.test.mjs`
Expected: the three unit tests fail; the equivalence tests fail on the header, the waivers and anything else the fixture shows.

- [ ] **Step 5: Implement**

`headerFields`: a top-level line may start with `- ` or `* ` before the bold field; an indented list item after a field with an empty value is appended to that field, items joined with `" · "`. The waiver branch accepts a table with a `finding` column and a `disposition` or a `reason` column. `parseAtlas` takes `live` from the `live` column, or from `phases` when there is none. If the equivalence test shows another difference, change the fixture when the fixture strays from the template, and report to the owner when the template itself cannot be read, because the template is approved text.

- [ ] **Step 6: Run the tests, then the whole suite**

Run: `node --test test/*.test.mjs`
Expected: PASS, no test lost.

- [ ] **Step 7: Commit**

```bash
git add skills/hsdd-summary/scripts/extract-checkpoint.mjs test/fixtures/management-v19 test/extract-checkpoint.test.mjs test/management-forms.test.mjs
git commit -m "v0.19: the checkpoint extractor reads list headers, the new atlas table and a Reason column"
```

---

### Task 4: `hsdd-seal` adds the Sealed line to a list header as an item

**Files:**
- Modify: `skills/hsdd-seal/scripts/lib/close.mjs:76-81`
- Test: `test/seal-apply.test.mjs`, `test/helpers/seal-fixture.mjs`

- [ ] **Step 1: Write the failing test**

Add to `test/helpers/seal-fixture.mjs` an export `MILESTONES_V19`: the `MILESTONES` fixture with its three header lines as list items (`- **Date:** 2026-09-01`, `- **Campaign:** release train 2.4`, `- **Basis:** none. No progress report exists yet.`) and `## Launch window` in place of `## How to read this`. In `test/seal-apply.test.mjs`, a test that runs the close step on a tree that uses it with every gate satisfied and asserts the document text contains `"- **Basis:** none. No progress report exists yet.\n- **Sealed:** "` and `"\n\n## Launch window"` directly after the Sealed line. Keep the existing test of the paragraph header unchanged.

- [ ] **Step 2: Run and see it fail**

Run: `node --test test/seal-apply.test.mjs`
Expected: the new test fails (a blank line stands before the Sealed line).

- [ ] **Step 3: Implement**

When the last non-blank line before the first `##` heading is a list item or an indented continuation of one, insert the Sealed line directly after it with no blank line before. Otherwise keep today's insertion.

- [ ] **Step 4: Run the seal tests**

Run: `node --test test/seal-apply.test.mjs test/seal-scan.test.mjs test/seal-cli.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add skills/hsdd-seal/scripts/lib/close.mjs test/seal-apply.test.mjs test/helpers/seal-fixture.mjs
git commit -m "v0.19: hsdd-seal adds the Sealed line as the last item of a list header"
```

---

### Task 5: Atlas script: the vendored files and the test repository

**Files:**
- Create: `skills/hsdd-checkpoint/scripts/md.mjs`, `skills/hsdd-checkpoint/scripts/extract-plan.mjs` (copies of `hsdd-summary`'s)
- Create: `test/atlas-vendor.test.mjs` (the form of `test/seal-vendor.test.mjs`)
- Create: `test/helpers/atlas-fixture.mjs`

**Interfaces:**
- Produces: `atlasRepo({ onMain = [], offMain = [], started = [], originOnly = false, subdir = "" }) -> { root, top }`.
  - `top` is a new temporary git repository; `root` is `join(top, subdir)` and holds a copy of `test/fixtures/tree`.
  - `onMain`: phase ids whose `hsdd/verify/{id}.verification.md` is committed on `main`.
  - `offMain`: phase ids whose verification document is committed on a branch `work`, which is checked out at the end.
  - `started`: phase ids with a file `hsdd-context/{id}.md` in the working tree.
  - `originOnly`: after the commits, `refs/remotes/origin/main` is set to the commit of `main`, HEAD is detached and the local `main` is deleted.
  - Commits use `-c user.name=test -c user.email=test@example.invalid`.
- Produces: `STATE = { onMain: ["acme.api.1", "acme.api.2", "acme.web.console.1"], started: ["acme.web.console.2"] }`, the state every atlas test uses unless it says otherwise. With it: `acme.api.3` waits on OQ1 (OPEN) and `acme.web.console.3` is planned.

- [ ] **Step 1: Write the vendor test and the helper; run the vendor test and see it fail**

Run: `node --test test/atlas-vendor.test.mjs`
Expected: FAIL, files do not exist.

- [ ] **Step 2: Copy the two files; run and see it pass**

- [ ] **Step 3: Commit**

```bash
git add skills/hsdd-checkpoint/scripts test/atlas-vendor.test.mjs test/helpers/atlas-fixture.mjs
git commit -m "v0.19: the atlas script's vendored parser and its test repository"
```

---

### Task 6: Atlas script: reading the tree and git (`lib/read.mjs`)

**Files:**
- Create: `skills/hsdd-checkpoint/scripts/lib/read.mjs`
- Test: `test/atlas-read.test.mjs`

**Interfaces:**
- Consumes: `extractPlan(root)` from `../extract-plan.mjs`; `atlasRepo`, `STATE` from Task 5.
- Produces:
  - `class AtlasError extends Error`
  - `runGit(cwd, args) -> string` (as `hsdd-seal`'s `runGit`)
  - `mainBranch(conventionsText) -> string`: the value of the line `**Main line:** x`, or `"main"`.
  - `resolveMainRef(cwd, branch, override = null, git = runGit) -> { ref, sha }`: `override` when given, else `origin/{branch}` when it is a commit, else `{branch}`. `sha` is the short hash. Throws `AtlasError("main branch not found: neither origin/{branch} nor {branch} is a commit in {cwd}")`.
  - `readInput(root, { date, repos = [], mainRef = null, git = runGit }) -> AtlasInput`
  - `AtlasInput = { name, date, baselines: string[], model, evidence: { onMain: Set<string>, offMain: Set<string>, started: Set<string>, dropped: Set<string>, resolvedOq: Set<string> }, warnings: string[] }`
    - `name`: `model.project.name`. `model`: the plan model.
    - `baselines`: one string per repository in the form `` `{name}@{sha}` (branch `{branch}`) ``, `(detached)` in place of the branch part on a detached HEAD: the repository of `root`, then `hsdd` when `hsdd/` is a submodule, then each `--repo`; last the string `` main branch: `{ref}@{sha}` ``. `{name}` is the base name of the repository's top-level directory.
    - `onMain`: phase ids with `verify/{id}.verification.md` in the tree of the main ref, listed by `git ls-tree -r --name-only {ref} verify/` run with `cwd = join(root, "hsdd")`.
    - `offMain`: phase ids with that file in the working tree and not in `onMain`.
    - `started`: phase ids with `hsdd-context/{id}.md`, `hsdd-context/*/{id}.md` or `hsdd-context/*/{id}.plan.md` in `root` or any of `repos`, or with an `openspec/changes/` entry there (not under `archive/`). Read `skills/hsdd-config/SKILL.md` for how a change is named after its phase and for the conventions line that moves `hsdd-context/`.
    - `dropped`: phase ids whose section holds `- **Status:** dropped` (the rule of `droppedPhaseIds` in `skills/hsdd-seal/scripts/lib/scan.mjs`; write it here, do not import across skills).
    - `resolvedOq`: ids of open questions whose status in `model.nodes[].openQuestions` is `RESOLVED`.
    - `warnings`: one string per `model.unparsed` entry.
  - Errors, each an `AtlasError`: no `hsdd/spec/` or no root node (`"no root spec found under hsdd/spec/"`); a `repos` entry that is not a directory (`"--repo {path}: not a directory"`).

- [ ] **Step 1: Write the failing tests** `test/atlas-read.test.mjs`

```js
test("evidence of the fixture state", () => {
  const { root } = atlasRepo(STATE);
  const i = readInput(root, { date: "2026-10-02" });
  assert.deepEqual([...i.evidence.onMain].sort(), ["acme.api.1", "acme.api.2", "acme.web.console.1"]);
  assert.deepEqual([...i.evidence.started], ["acme.web.console.2"]);
  assert.deepEqual([...i.evidence.resolvedOq], ["OQ2"]);
  assert.match(i.baselines.at(-1), /^main branch: `main@[0-9a-f]{7,}`$/);
});
test("a verification document on a branch only is off main", () => {
  const { root } = atlasRepo({ onMain: ["acme.api.1"], offMain: ["acme.api.2"] });
  const i = readInput(root, { date: "2026-10-02" });
  assert.deepEqual([...i.evidence.onMain], ["acme.api.1"]);
  assert.deepEqual([...i.evidence.offMain], ["acme.api.2"]);
});
test("origin/main is read when there is no local main, on a detached HEAD", () => {
  const { root } = atlasRepo({ ...STATE, originOnly: true });
  const i = readInput(root, { date: "2026-10-02" });
  assert.equal(i.evidence.onMain.size, 3);
  assert.match(i.baselines.at(-1), /^main branch: `origin\/main@/);
  assert.match(i.baselines[0], /\(detached\)$/);
});
test("origin/main wins over a local main that is behind", () => { /* local main at the first commit, origin/main at the second: onMain is the second's */ });
test("the project may sit below the top level of its repository", () => {
  const { root } = atlasRepo({ ...STATE, subdir: "services/acme" });
  assert.equal(readInput(root, { date: "2026-10-02" }).evidence.onMain.size, 3);
});
test("errors", () => {
  const { root } = atlasRepo(STATE);
  assert.throws(() => readInput(root, { date: "2026-10-02", repos: [join(root, "nope")] }), /--repo .*nope: not a directory/);
  assert.throws(() => readInput(root, { date: "2026-10-02", mainRef: "release/9" }), AtlasError);
  assert.throws(() => readInput(mkdtempSync(join(tmpdir(), "atlas-")), { date: "2026-10-02" }), /no root spec found/);
});
test("a dropped phase and a second repository's context file", () => { /* add '- **Status:** dropped' to acme.web.console.3; put hsdd-context/acme.api.3.md in a second directory passed as repos: dropped has console.3, started has api.3 */ });
```

Write the two tests that hold a comment in full, in the style of the others.

- [ ] **Step 2: Run and see them fail**

Run: `node --test test/atlas-read.test.mjs`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement `lib/read.mjs` to the interface above**

- [ ] **Step 4: Run and see them pass**

- [ ] **Step 5: Commit**

```bash
git add skills/hsdd-checkpoint/scripts/lib/read.mjs test/atlas-read.test.mjs
git commit -m "v0.19: the atlas script reads the tree, the main branch and the evidence of each phase"
```

---

### Task 7: Atlas script: status and view (`lib/status.mjs`)

**Files:**
- Create: `skills/hsdd-checkpoint/scripts/lib/status.mjs`
- Test: `test/atlas-status.test.mjs`

**Interfaces:**
- Consumes: `AtlasInput` (Task 6). No file or git access in this module.
- Produces:
  - `phaseStatus(phase, evidence) -> { kind: "done" | "in progress" | "waits on" | "planned" | "dropped", oq: string[] }`, first match in this order: `dropped` (in `evidence.dropped`); `done` (in `onMain`); `in progress` (in `offMain` or `started`); `waits on` (some id of `phase.contingentOn` is not in `resolvedOq`; `oq` holds those ids); `planned`.
  - `atlasView(input) -> View`
  - `View = { name, date, baselines: string[], nodes: NodeView[], total: Counts, retired: string[], contracts: ContractView[], adrs: AdrView[] }`
  - `NodeView = { id, parent, kind, tag: "" | "as-built" | "promoted", state: "specified" | "phase-planned", counts: Counts, phases: { id, name, kind, oq }[] }`, active nodes only, in the order of the model. `state` is `phase-planned` when the node has a phase.
  - `Counts = { phases, done, inProgress, planned, waiting }`. A dropped phase is in `phases[]` of its node and in no count.
  - `ContractView = { ref, status, producers: string[], consumers: string[] }`: node ids, each phase id of the model's `producedBy` and `consumers` replaced by its node, without duplicates, sorted.
  - `AdrView = { id, title, governs: string[] }` from the model's `affects`.
  - `retired`: ids of nodes whose status is `retired`.

- [ ] **Step 1: Write the failing tests**

```js
const ev = (o = {}) => ({ onMain: new Set(), offMain: new Set(), started: new Set(), dropped: new Set(), resolvedOq: new Set(), ...o });
const ph = (id, wait = []) => ({ id, contingentOn: wait });
test("status rules, in order", () => {
  assert.equal(phaseStatus(ph("a.1"), ev({ onMain: new Set(["a.1"]), started: new Set(["a.1"]) })).kind, "done");
  assert.equal(phaseStatus(ph("a.1"), ev({ offMain: new Set(["a.1"]) })).kind, "in progress");
  assert.equal(phaseStatus(ph("a.1", ["OQ1"]), ev({ started: new Set(["a.1"]) })).kind, "in progress");
  assert.deepEqual(phaseStatus(ph("a.1", ["OQ1", "OQ2"]), ev({ resolvedOq: new Set(["OQ2"]) })), { kind: "waits on", oq: ["OQ1"] });
  assert.equal(phaseStatus(ph("a.1", ["OQ2"]), ev({ resolvedOq: new Set(["OQ2"]) })).kind, "planned");
  assert.deepEqual(phaseStatus(ph("a.1", ["OQ-X9"]), ev()), { kind: "waits on", oq: ["OQ-X9"] });   // defined nowhere
  assert.equal(phaseStatus(ph("a.1"), ev({ dropped: new Set(["a.1"]), onMain: new Set(["a.1"]) })).kind, "dropped");
});
test("the view of the fixture state", () => {
  const v = atlasView(readInput(atlasRepo(STATE).root, { date: "2026-10-02" }));
  const n = Object.fromEntries(v.nodes.map((x) => [x.id, x]));
  assert.deepEqual(n["acme.api"].counts, { phases: 3, done: 2, inProgress: 0, planned: 0, waiting: 1 });
  assert.deepEqual(n["acme.web.console"].counts, { phases: 3, done: 1, inProgress: 1, planned: 1, waiting: 0 });
  assert.deepEqual(v.total, { phases: 6, done: 3, inProgress: 1, planned: 1, waiting: 1 });
  assert.equal(n["acme.ops"].tag, "as-built");
  assert.equal(n["acme.web"].state, "specified");
  assert.deepEqual(v.retired, ["acme.legacy"]);
  assert.ok(!("acme.legacy" in n));
  assert.deepEqual(v.contracts.find((c) => c.ref === "auth-token@v1"), { ref: "auth-token@v1", status: "stable", producers: ["acme.api"], consumers: ["acme.api", "acme.web.console"] });
  assert.deepEqual(v.adrs[0], { id: "ADR-001", title: "Token signing", governs: ["acme.api", "auth-token@v1"] });
});
test("a dropped phase is listed and not counted", () => { /* evidence.dropped has acme.web.console.3: counts.phases is 2, phases[] still has three entries, the third of kind 'dropped' */ });
```

- [ ] **Step 2: Run and see them fail.** Run: `node --test test/atlas-status.test.mjs`. Expected: FAIL, module not found.

- [ ] **Step 3: Implement `lib/status.mjs`**

- [ ] **Step 4: Run and see them pass**

- [ ] **Step 5: Commit**

```bash
git add skills/hsdd-checkpoint/scripts/lib/status.mjs test/atlas-status.test.mjs
git commit -m "v0.19: the atlas script's status rules and view"
```

---

### Task 8: Atlas script: diagrams (`lib/diagram.mjs`)

**Files:**
- Create: `skills/hsdd-checkpoint/scripts/lib/diagram.mjs`
- Test: `test/atlas-diagram.test.mjs`

**Interfaces:**
- Consumes: `View` (Task 7).
- Produces:
  - `MAX_NODES = 20`
  - `mermaidId(id) -> string`: the id with every character outside `[A-Za-z0-9_]` replaced by `_`, prefixed with `n_`.
  - `treeDiagrams(view) -> { heading: string | null, text: string }[]`. One diagram with `heading: null` when the active nodes are 20 or fewer. Otherwise the first holds the root and its children, and one more follows per child of the root that has children, with `heading` the child's id, holding that child and its descendants. A diagram that still has more than 20 nodes is split the same way one level down.
  - `contractOverview(view) -> string | null`: one node per child of the root that produces or consumes a contract (a deeper node counts for the child of the root above it), one node `external` when a contract has no producer in the tree, one edge per pair of producer and consumer labelled with the contract refs joined by `<br/>`, no edge from a node to itself. `null` when no contract exists.
  - `contractDetails(view) -> { parent: string, text: string }[]`: one per internal node other than the root whose descendants exchange a contract, drawn the same way over that node's children.
  - Each `text` is a `flowchart TD` (tree) or `flowchart LR` (contracts) body with the init line and `style` lines of the atlas in `docs/tutorial/meeting-rooms/execute/hsdd/management/atlas.md`. A tree node's label is the id, then `<br/>` and `{kind} · {state}`, then for a node with phases `<br/>{done} / {phases} done`, and ` (as-built)` or ` (promoted)` after the id. Fill and stroke: `#e0e7ff` / `#4f46e5` for the root, `#d1fae5` / `#059669` for a node whose phases are all done and number at least one, `#dbeafe` / `#2563eb` for every other node. Lines are in the order of `view.nodes`, so the text is stable.

- [ ] **Step 1: Write the failing tests**

```js
test("mermaid ids hold no dot", () => assert.equal(mermaidId("acme.web.console"), "n_acme_web_console"));
test("the fixture tree is one diagram of five nodes", () => {
  const d = treeDiagrams(view);
  assert.equal(d.length, 1);
  assert.equal(d[0].heading, null);
  assert.equal((d[0].text.match(/^\s+n_\w+\["/gm) ?? []).length, 5);
  assert.match(d[0].text, /n_acme_api\["acme\.api<br\/>leaf-parent · phase-planned<br\/>2 \/ 3 done"\]/);
  assert.match(d[0].text, /n_acme_ops\["acme\.ops \(as-built\)<br\/>/);
  assert.match(d[0].text, /n_acme --> n_acme_web\n/);
  assert.ok(!d[0].text.includes("legacy"));
});
test("a tree of 31 nodes is split at the root's children, and no diagram has more than 20 nodes", () => {
  const big = wide(3, 9);   // a root, 3 internal children, 9 leaf-parents under each
  const d = treeDiagrams(big);
  assert.deepEqual(d.map((x) => x.heading), [null, "r.a", "r.b", "r.c"]);
  for (const x of d) assert.ok((x.text.match(/\["/g) ?? []).length <= MAX_NODES);
});
test("the contract overview of the fixture", () => {
  const t = contractOverview(view);
  assert.match(t, /n_acme_api -->\|"auth-token@v1<br\/>session@v2"\| n_acme_web\n/);   // two contracts, one pair, one edge, refs sorted
  assert.match(t, /external -->\|"user-store@v1"\| n_acme_api/);
  assert.ok(!/n_acme_api -->[^\n]* n_acme_api/.test(t));
});
test("no contract, no overview", () => assert.equal(contractOverview({ ...view, contracts: [] }), null));
```

`view` is `atlasView(readInput(atlasRepo(STATE).root, { date: "2026-10-02" }))`. `wide(k, m)` builds a `View` by hand in the test file.

- [ ] **Step 2: Run and see them fail.** Run: `node --test test/atlas-diagram.test.mjs`. Expected: FAIL, module not found.

- [ ] **Step 3: Implement `lib/diagram.mjs`**

- [ ] **Step 4: Run and see them pass**

- [ ] **Step 5: Commit**

```bash
git add skills/hsdd-checkpoint/scripts/lib/diagram.mjs test/atlas-diagram.test.mjs
git commit -m "v0.19: the atlas script's Mermaid diagrams, split at 20 nodes"
```

---

### Task 9: Atlas script: the document and the command (`lib/render.mjs`, `atlas.mjs`)

**Files:**
- Create: `skills/hsdd-checkpoint/scripts/lib/render.mjs`, `skills/hsdd-checkpoint/scripts/atlas.mjs`
- Create: `test/fixtures/atlas/expected.md`
- Test: `test/atlas-cli.test.mjs`

**Interfaces:**
- Consumes: `View`, `treeDiagrams`, `contractOverview`, `contractDetails`, `readInput`, `atlasView`, `AtlasError`.
- Produces:
  - `renderAtlas(view) -> string`: the document of specification section 3.4, ending with one newline. Phase status cells: `planned`, `in progress`, `done`, `waits on {ids joined by ", "}`, `dropped`. A node section (`### {node-id}`) is written for each node that has a phase. `### Retired` only when a node is retired. `## Contracts` holds the word `None.` when there is no contract, and `## ADR coverage` the same when there is no ADR. A split tree diagram's later parts each stand under a line `**{heading}**`.
  - `USAGE = "usage: atlas.mjs --date YYYY-MM-DD [--repo PATH]... [--main-ref REF] [--out PATH]"`
  - `parseArgs(argv) -> { date: string | null, repos: string[], mainRef: string | null, out: string | null }`
  - `main(argv, { cwd = process.cwd(), out = console } = {}) -> number`: 0 after writing; 2 with `USAGE` on `out.log` when `--date` is missing or is not a calendar date; 1 with the `AtlasError` message on `out.error`, and nothing written. Warnings go to `out.error` with the prefix `warning: ` and do not change the exit code. Default output path: `hsdd/management/atlas.md` under `cwd`. The file is written whole. The script ends with `process.exitCode = main(process.argv.slice(2))` when it is run directly, as `seal.mjs` does.

- [ ] **Step 1: Write the failing tests**

```js
const run = (root, ...args) => { const log = [], err = []; const code = main(args, { cwd: root, out: { log: (s) => log.push(s), error: (s) => err.push(s) } }); return { code, log, err }; };
test("the atlas of the fixture state is the golden file, with the hashes masked", () => {
  const { root } = atlasRepo(STATE);
  assert.equal(run(root, "--date", "2026-10-02").code, 0);
  const text = readFileSync(join(root, "hsdd/management/atlas.md"), "utf8").replace(/@[0-9a-f]{7,}/g, "@SHA").replace(/`[^`@]+@SHA` \(branch/, "`REPO@SHA` (branch");
  assert.equal(text, readFileSync(new URL("./fixtures/atlas/expected.md", import.meta.url), "utf8"));
});
test("two runs give the same bytes", () => { /* run twice with --out a.md and --out b.md, compare */ });
test("hsdd-summary reads the atlas the script wrote", () => {
  const { root } = atlasRepo(STATE);
  run(root, "--date", "2026-10-02");
  const rows = parseAtlas(toLines(readFileSync(join(root, "hsdd/management/atlas.md"), "utf8")));
  assert.deepEqual(rows.map((r) => [r.node, r.live, r.done]), [["acme.api", 3, 2], ["acme.web.console", 3, 1]]);
  const m = extractCheckpoint(root, { specSha: "abc1234" });
  assert.deepEqual(m.unparsed.filter((u) => u.path.startsWith("/atlas")), []);
});
test("the atlas holds no word the design bans and no sentence about the method", () => {
  /* the written file has no match of /contingen|this skill|un-evaluable/i */
});
test("usage and errors", () => {
  const { root } = atlasRepo(STATE);
  const before = readFileSync(join(root, "hsdd/management/atlas.md"), "utf8");
  assert.equal(run(root).code, 2);
  assert.equal(run(root, "--date", "2026-13-40").code, 2);
  const r = run(root, "--date", "2026-10-02", "--repo", join(root, "nope"));
  assert.equal(r.code, 1);
  assert.match(r.err.join("\n"), /--repo .*nope: not a directory/);
  assert.equal(readFileSync(join(root, "hsdd/management/atlas.md"), "utf8"), before);
});
test("unparsed entries are warnings and the atlas is still written", () => { /* the fixture tree has two unparsed entries: err holds two lines that start with 'warning: ', code is 0 */ });
```

The summary table lists only nodes that have a phase, so `acme.ops` and `acme.web` are not rows; the second test's expected rows say so.

- [ ] **Step 2: Run and see them fail.** Run: `node --test test/atlas-cli.test.mjs`. Expected: FAIL, module not found.

- [ ] **Step 3: Implement `lib/render.mjs` and `atlas.mjs`**

- [ ] **Step 4: Create the golden file**

Run the script on `atlasRepo(STATE)`, mask the hashes as the test does, and read the result line by line against specification section 3.4 before saving it as `test/fixtures/atlas/expected.md`. The golden file is reviewed text, not a snapshot taken on trust: check the counts (`acme.api` 3, 2, 0, 0, 1; `acme.web.console` 3, 1, 1, 1, 0; Total 6, 3, 1, 1, 1), the status of each of the six phases, the Retired entry, the three contracts and the two ADRs.

- [ ] **Step 5: Run all atlas tests**

Run: `node --test test/atlas-*.test.mjs`
Expected: PASS.

- [ ] **Step 6: Run the script on the three tutorial trees**

For each of `docs/tutorial/simple-login/execute`, `docs/tutorial/simple-login-update/execute`, `docs/tutorial/meeting-rooms/execute`: copy it to the scratch directory, `git init -b main`, commit everything, run `node {repo}/skills/hsdd-checkpoint/scripts/atlas.mjs --date 2026-12-17 --out /dev/stdout`. Expected: exit 0; the done counts are those of the tutorial's own `hsdd/management/atlas.md` where it has one (meeting-rooms: 21 of 21). Do not change the tutorials.

- [ ] **Step 7: Commit**

```bash
git add skills/hsdd-checkpoint/scripts test/atlas-cli.test.mjs test/fixtures/atlas
git commit -m "v0.19: the atlas script writes hsdd/management/atlas.md"
```

---

### Task 10: `hsdd-checkpoint` uses the templates and the script

**Files:**
- Modify: `skills/hsdd-checkpoint/SKILL.md`
- Test: `test/management-text.test.mjs`; `test/sweep-skill-text.test.mjs` and `test/tree-start-text.test.mjs` must stay green

**Interfaces:**
- Consumes: specification chapters 3, 4, 5 and 8; the template files; `atlas.mjs`'s command line.

- [ ] **Step 1: Write the failing tests** in `test/management-text.test.mjs`

```js
const CP = read("skills/hsdd-checkpoint/SKILL.md");
test("hsdd-checkpoint carries the reader section of the specification word for word", () => {
  assert.equal(section(CP, "## Writing a Management File"), specBlock("### 4.1 Writing a Management File") + "\n\n");
});
test("hsdd-checkpoint fills the two templates and names their files", () => {
  const shapes = section(CP, "## Document Shapes");
  for (const s of ["templates/progress.md", "templates/execution-plan.md", "Copy the fixed text word for word"]) has(shapes, s);
  for (const gone of ["Operating model preamble", "one table: phases planned / code-complete", "Header block: date,"]) assert.ok(!CP.includes(gone), gone);
});
test("hsdd-checkpoint runs the atlas script and never edits its output", () => {
  has(CP, "node hsdd/scripts/checkpoint/atlas.mjs --date");
  has(section(CP, "## Setup (first run in a project)"), "hsdd/scripts/checkpoint/");
  for (const gone of ["**Derived from:** `hsdd/spec/`", "Atlas regenerated whole; no diagram over ~20 nodes"]) assert.ok(!CP.includes(gone), gone);
});
test("every command line of hsdd-checkpoint's atlas text parses", () => {
  for (const l of CP.split("\n").filter((x) => /atlas\.mjs /.test(x))) { /* take the arguments after atlas.mjs, replace {..} slots with sample values, and assert parseArgs gives a date */ }
});
```

Adjust the exact trailing whitespace of the first assertion to what `section` returns. The `gone` strings are sentences of the v0.18 skill; take each from the file as it stands before editing.

- [ ] **Step 2: Run and see them fail.** Run: `node --test test/management-text.test.mjs`.

- [ ] **Step 3: Edit the skill**, following specification chapter 8:

1. Front matter description: unchanged, except that no word of Global Constraints remains.
2. `## The Management Layer`, chain rules: header fields are written as list items; an older document's paragraph header is valid and is never rewritten.
3. New `## Setup (first run in a project)` after `## Where This Runs, and What It Needs`, in the wording of `hsdd-seal`'s Setup: copy `scripts/` verbatim to `hsdd/scripts/checkpoint/`.
4. Process step 3 and 4: "(shape below)" becomes a pointer to the template. Step 5 becomes: fetch the spec repository's main branch, then run `node hsdd/scripts/checkpoint/atlas.mjs --date {YYYY-MM-DD}` with one `--repo {path}` per other implementation repository; a non-zero exit is reported with the script's message and the run stops; the output is never edited; anything the atlas shows that looks wrong is a finding in the progress report.
5. `## Document Shapes`: an opening paragraph (read the template in this skill's `templates/` directory, copy the fixed text word for word, fill each `{slot}`, write each `«write: ...»` part within its note, copy no comment), then per document only the rules that decide content, as design section 5 lists them. Keep the sentences that `test/tree-start-text.test.mjs` and `test/sweep-skill-text.test.mjs` pin (the velocity rule for retro phases is one). The atlas subsection keeps the status rules of specification chapter 5 in short form and says the script applies them.
6. New `## Writing a Management File`, the specification's block, placed directly before `## Document Shapes`.
7. Quality Gates and Anti-Rationalization: the rows about header fields, the atlas and the Document Shapes follow the new text; the two atlas gates become one ("The atlas is the script's output, unedited"); the row "The atlas from last week mostly holds, patch it" answers with "run the script".
8. Every use of the banned word is replaced per specification chapter 7.

- [ ] **Step 4: Run the text tests**

Run: `node --test test/management-text.test.mjs test/sweep-skill-text.test.mjs test/tree-start-text.test.mjs test/estimate-skill-text.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add skills/hsdd-checkpoint/SKILL.md test/management-text.test.mjs
git commit -m "v0.19: hsdd-checkpoint fills two templates and runs the atlas script"
```

---

### Task 11: `hsdd-milestone` uses the template

**Files:**
- Modify: `skills/hsdd-milestone/SKILL.md`
- Test: `test/management-text.test.mjs`

- [ ] **Step 1: Write the failing tests**

```js
const MS = read("skills/hsdd-milestone/SKILL.md");
test("both skills carry the same reader section", () => {
  assert.equal(section(MS, "## Writing a Management File"), section(CP, "## Writing a Management File"));
  assert.notEqual(section(MS, "## Writing a Management File"), "");
});
test("hsdd-milestone fills its template", () => {
  has(section(MS, "## Document Shape (`hsdd/management/YYYY-MM-DD-milestones.md`)"), "templates/milestones.md");
  for (const s of ["## Waiting on an external answer", "## Launch window"]) has(MS, s);
  for (const gone of ["demo/gate semantics, the slip tolerance", "who ticks (the weekly checkpoint)", "watch\nwork", "one writer per rhythm", "guesswork wearing a suit"]) assert.ok(!MS.includes(gone), gone);
});
```

- [ ] **Step 2: Run and see them fail**

- [ ] **Step 3: Edit the skill**, following specification chapter 8: the Document Shape section points at the template with the same opening paragraph as Task 10; the reader section is added before it; step 5 keeps its two rules (the `ext:` marker decides, work blocked inside the organisation stays in the gate with an owner and a date) and names the section `Waiting on an external answer`; the core principle, the precondition note and the Anti-Rationalization rows are rewritten in plain sentences, because the model copied their phrasing into documents; "re-baseline" stays as the name of the operation; every use of the banned word is replaced.

- [ ] **Step 4: Run and see them pass.** Run: `node --test test/management-text.test.mjs`.

- [ ] **Step 5: Commit**

```bash
git add skills/hsdd-milestone/SKILL.md test/management-text.test.mjs
git commit -m "v0.19: hsdd-milestone fills its template"
```

---

### Task 12: The other skills write "waits on"; the word guard

**Files:**
- Modify: `skills/hsdd-phase-plan/SKILL.md` (13 uses), `skills/hsdd-reconcile/SKILL.md` (5), `skills/hsdd-config/SKILL.md` (3), `skills/hsdd-summary/SKILL.md` (1)
- Modify: `test/readable-skill-text.test.mjs:325` and any other test that pins a changed sentence
- Test: `test/management-text.test.mjs`

- [ ] **Step 1: Write the failing guard test**

```js
test("no skill text, template or printed text holds the banned word", () => {
  const files = listFiles("skills").filter((f) => /SKILL\.md$|\/templates\/|\/[a-z-]+\.md$/.test(f));
  for (const f of files) assert.ok(!/contingen/i.test(read(f)), f);
  // Script sources: the word may stand in an identifier or in the pattern that reads the old marker, never in a string that is printed.
  for (const f of listFiles("skills").filter((x) => /\.mjs$|\.js$/.test(x))) {
    for (const s of read(f).match(/"[^"\n]*"|`[^`]*`/g) ?? []) {
      if (/contingen/i.test(s)) assert.match(s, /^"contingent"$|status-contingent/, `${f}: ${s}`);
    }
  }
});
```

`listFiles(dir)` walks the directory and returns repository-relative paths. If a string that is not printed trips the second loop, narrow the loop by naming the file and the string in an allow list of at most five entries; do not widen the pattern.

- [ ] **Step 2: Run and see it fail, and list every hit.** Run: `node --test test/management-text.test.mjs`.

- [ ] **Step 3: Edit the four skills** per specification chapter 7: the Dependencies marker a phase plan writes is `waits on OQ-B7`; a `request` entry's sub-item is `waiting phases:`; "contingent phase" becomes "a phase that waits on an open question" or "a waiting phase"; "a contingency" becomes "a wait". Each skill that tells the agent how to read a phase plan says once that a plan written before v0.19 marks the same thing `contingent (OQ-id)`, written as that quoted marker inside a sentence about older plans. That one quotation per skill is allowed: add the exact sentence to the specification's chapter 7 and let the guard skip a line equal to it.

- [ ] **Step 4: Search every skill for a name this release changed**

Run: `grep -rn -E "How to read this|Operating model preamble|## Tracking|Execution detail|\*\*Audience|one-sentence read|\*\*Method:\*\*|\*\*Created:\*\*" skills --include="*.md" --include="*.mjs"`
For each hit in a `SKILL.md` outside `hsdd-checkpoint` and `hsdd-milestone` (`hsdd-seal`, `hsdd-auto`, `hsdd-intake`, `hsdd-reconcile`, `hsdd-jira`, `hsdd-summary`): reword it to the v0.19 name when it tells an agent what to write, and leave it when it tells an agent or a script what to read in an older document. A hit in a script is left alone: scripts read both forms. Fixtures in `test/` that hold the v0.18 form stay; they prove the old form is read.

- [ ] **Step 5: Update the tests that pin a changed sentence**

`test/readable-skill-text.test.mjs:325` pins "A phase that must not start before the answer is still a contingent phase", taken from specification v0.14. Replace the pinned string with the v0.19 sentence and add a comment that v0.19 chapter 7 supersedes it. Run the whole suite to find any other.

- [ ] **Step 6: Run the suite**

Run: `node --test test/*.test.mjs`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add skills test
git commit -m "v0.19: the skills write 'waits on' for a phase that waits on an open question"
```

---

### Task 13: README, changelog, user's guide, interactive guide

**Files:**
- Modify: `README.md`, `CHANGELOG.md`, `docs/users-guide.md`, `docs/guide/guide.js`
- Test: `test/v0_19-release-text.test.mjs` (the form of `test/jira-release-text.test.mjs`)

- [ ] **Step 1: Write the failing tests**

```js
test("the changelog has the 0.19.0 entry between Unreleased and 0.18.0, with an upgrade note", () => {
  const e = between(CHANGELOG, "## [0.19.0]", "## [0.18.0]");
  for (const s of ["spec/hsdd-spec-v0_19.md", "### Upgrading from 0.18.0", "hsdd/scripts/checkpoint/", "waits on"]) has(e, s);
  assert.ok(CHANGELOG.indexOf("## [Unreleased]") < CHANGELOG.indexOf("## [0.19.0]"));
});
test("the README's row for hsdd-milestone and its documents list name the release", () => {
  has(README, "[v0.19 specification](spec/hsdd-spec-v0_19.md)");
  assert.ok(!/contingen/i.test(README));
});
test("the guide's milestone section states what the milestone document no longer states", () => {
  const g = between(GUIDE, "### Milestones", "\n### ");
  for (const s of ["verification document", "hsdd-checkpoint", "two reports in a row", "slip tolerance", "optimistic", "pessimistic", "archive", "Waiting on an external answer"]) has(g, s);
});
test("the guide has the upgrade note and says both markers are read", () => {
  const u = between(GUIDE, "### From 0.18.0 to 0.19.0", "\n### ");
  for (const s of ["hsdd/scripts/checkpoint/", "`contingent (OQ-id)`", "`waits on OQ-id`", "not rewritten"]) has(u, s);
});
test("outside the upgrade note, the guides do not use the banned word", () => {
  const rest = GUIDE.replace(between(GUIDE, "### From 0.18.0 to 0.19.0", "\n### "), "");
  assert.ok(!/contingen/i.test(rest));
  assert.ok(!/contingen/i.test(read("docs/guide/guide.js")));
});
test("no added text holds an em dash or the banned phrase", () => { /* as jira-release-text does, over the 0.19.0 changelog entry, the guide's two sections and the specification */ });
```

- [ ] **Step 2: Run and see them fail**

- [ ] **Step 3: Write the texts**

Follow the owner's rule for the guide: plain words, full sentences, how a thing works before the example. `docs/users-guide.md`: in `### Milestones` (near line 1981), explain in this order: what the document holds; when a gate box is ticked and that the weekly checkpoint ticks it; the slip tolerance; the three launch cases; the two reasons the dates get a new plan; what happens when the last gate is ticked (the document is sealed and moved to `hsdd/management/archive/`); the section for phases that wait on an external answer. Update the management-file examples in the guide to the list header. Add `### From 0.18.0 to 0.19.0` after the 0.17 to 0.18 note: copy the checkpoint scripts once; older documents and plans stay as they are and are read; new ones use the new forms. `docs/guide/guide.js`: lines 705 and 1483 and any management-file example. `README.md` line 146 and the documents list near line 286. `CHANGELOG.md`: the entry in the style of 0.18.0.

- [ ] **Step 4: Run the release text tests and the older ones**

Run: `node --test test/v0_19-release-text.test.mjs test/jira-release-text.test.mjs`
Expected: PASS. If `jira-release-text` pins a sentence this task had to change, change that test's expectation and say so in the commit message.

- [ ] **Step 5: Commit**

```bash
git add README.md CHANGELOG.md docs/users-guide.md docs/guide test/v0_19-release-text.test.mjs
git commit -m "v0.19: the README, the changelog and the guides state the release"
```

---

### Task 14: Trials on two trees

**Files:**
- Create: `review/2026-12-17-v0_19-trials/README.md` and the documents each trial wrote, under `control/` and `trial/` per tree

No file under `skills/` changes in this task unless a trial shows a defect; then fix the specification, the template or skill, and the test together, and run the trial again.

- [ ] **Step 1: Build the two sandboxes in the scratch directory**

Tree A: a copy of `docs/tutorial/meeting-rooms/execute`, committed to a new repository on `main`. Tree B: `atlasRepo(STATE)` from Task 5 extended by hand so that it has what the documents need: an open external question (`OQ1`, `ext:`), phases done, in progress, planned and waiting, and one earlier milestone document of 2026-09-25 in the v0.18 form with two milestones, the first of them past its target date and not met in the fixture's two older progress reports.

- [ ] **Step 2: Control runs**

Take the v0.18 skills with `git archive main skills | tar -x -C {scratch}/control-skills`. For each tree, a fresh agent with no other context runs `hsdd-checkpoint` from the control skills, and on tree B a second fresh agent runs `hsdd-milestone` for a re-baseline. Save the documents under `control/`.

- [ ] **Step 3: Trial runs**

The same prompts and trees with the skills of this branch, Setup included, so the atlas comes from the script. Save under `trial/`.

- [ ] **Step 4: Check each trial document**

- Every fixed line of the template is in the document word for word (compare by script: each template line that holds no `{`, no `«` and is not a comment must be a line of the document, except lines of a variant that does not apply).
- No line matches `/contingen|this skill|un-evaluable/i`. No sentence defines a milestone, says which skill ticks a gate, or says where prompts run.
- The header renders as a list.
- Tree B's milestone document has `## Waiting on an external answer` with a row, `Previous window` and `Why it moved`; tree B's progress report has a milestone under `Late for two reports in a row`.
- `node hsdd/scripts/summary/summary.mjs extract checkpoint` over each trial tree reports no unparsed entry that the control run did not have.
- Word counts of control and trial, per document.

- [ ] **Step 5: Write `review/2026-12-17-v0_19-trials/README.md`**

A table of the checks with pass or fail per document, the word counts, the defects found and what was changed for each, and what the trials did not show. State plainly any check that failed and was not fixed.

- [ ] **Step 6: Commit**

```bash
git add review/2026-12-17-v0_19-trials
git commit -m "v0.19: trials of the two skills on a finished tree and a tree in the middle of its work"
```

---

### Task 15: Final check

- [ ] **Step 1: Run the whole suite**

Run: `node --test test/*.test.mjs`
Expected: PASS, 0 fail. Report the count.

- [ ] **Step 2: Check the copies**

Run: `node --test test/atlas-vendor.test.mjs test/seal-vendor.test.mjs test/sweep-vendor.test.mjs test/jira-vendor.test.mjs`
Expected: PASS.

- [ ] **Step 3: Read the diff against the design**

Run: `git diff main --stat` and read each changed skill once more against design sections 5 to 8. For each call of design section 12 that the build changed, add a line to chapter 10 of the specification.

- [ ] **Step 4: Report to the owner**

State: the suite's count; the trial table of Task 14; the calls of design section 12, still waiting for his ruling; what was not done (the tutorials' management files are not regenerated; the docs site is rebuilt only after the merge). Do not push, open a pull request, merge or tag unless he asks.
