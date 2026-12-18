# Readable management files: design

Date: 2026-12-17. Target release: v0.19.0. Status: waiting for the owner's approval.

## 1. Intent

The management files (progress report, execution plan, milestone document,
atlas) are hard to read. The owner's review of a generated set, 2026-12-17,
found four problems:

1. The header is a run of `**Field:** value` lines. A Markdown renderer joins
   them into one paragraph.
2. The documents explain the method to a reader who already knows it: what a
   milestone is, who ticks a gate, how a campaign is sealed.
3. Sentences are compressed or not something a person would say ("a
   milestone is something a stakeholder can watch work", "one writer per
   rhythm", "Operating model preamble"). A document says "This skill".
4. Text that is the same in every document is written again by the model at
   every run.

The cause of 2 and 3 is in the skills. `hsdd-checkpoint` and `hsdd-milestone`
describe each document as a list of required sections in instruction prose,
and the model copies that prose into the document. The reader rules of v0.14
(`## Writing for the Reader`) went into five other skills (`hsdd-spec`,
`hsdd-phase-plan`, `hsdd-adr`, `hsdd-contract`, `hsdd-adopt`) and not into
these two.

The owner's direction: a template per document. Text that is the same in
every document is fixed. A value that the tree gives is a slot. The model
writes only what needs judgement. The owner confirms the templates before
they are built, so that the wording is checked by a person once.

## 2. Goals, non-goals, anti-goals

Goals:

- A template file for each of the three written documents, with the wording
  the owner approved.
- The atlas is written by a script. The model writes no part of it.
- The header of every management file is a bullet list.
- No document that HSDD generates from this release on holds the word
  "contingent" (section 8). The owner's ruling, 2026-12-17: "reading it is
  fine, I just want the document generated (from now on) avoids that
  word."
- The scripts that read management files read the old form and the new form.

Non-goals:

- No change to the evidence pass of `hsdd-checkpoint`, to what counts as
  done, to the findings loop, or to any rule about when a document is
  superseded.
- No script for the progress report, the execution plan or the milestone
  document. The model fills their templates.
- Documents that exist are not edited to remove the word: phase plans in
  existing trees, the tutorials' recorded files, the specifications of
  earlier releases and past changelog entries. The scripts keep reading
  the old marker in them.
- Existing management files are not rewritten. The tutorials' management
  files are history and stay as they are.
- Intake records, sweep records and seal plans are not touched. Their
  headers are bullet lists already.

Anti-goals:

- A template that is so strict that a real finding has no place to go.
  Every written part keeps a place for free text, with a limit.
- An atlas that needs a person or a model to finish it.
- A parser that reads only the new form. Old documents stay in every tree.

## 3. Approaches

Three ways to make the documents were considered.

- A. Template files in the skills, filled by the model. No new script. The
  wording is fixed and reviewable. The model still emits every word, so the
  saving is the shorter document, not the fixed text.
- B. Templates filled by a script for every document. The model writes the
  judgement parts into a data file and a script assembles the document.
  The largest saving, and the largest change: a new data format, and a
  script inside the checkpoint's evidence pass, which works today.
- C. A for the three written documents, and a script for the atlas only.
  The atlas has no judgement part, so the script needs no data from the
  model.

The owner chose C (2026-12-17: templates confirmed, "Let's render atlas by
script").

## 4. The templates

The approved drafts are in `review/2026-12-17-management-templates/`:
`milestones.md`, `execution-plan.md`, `progress.md`, `atlas.md`. They are
the specification of the document shapes. The builder moves the first three
into the skills and does not change their fixed text without asking the
owner.

Notation, used in the template files and explained in each skill:

- Plain text is fixed. The model copies it word for word.
- `{name}` is a value read from the tree or from the evidence pass. The
  model fills it and writes nothing around it.
- `«write: ...»` is a part the model writes. The note gives the shape and
  the limit, and is not copied.
- An HTML comment gives a variant of a line or the condition for a
  conditional line. It is not copied.

Where the files go:

- `skills/hsdd-checkpoint/templates/progress.md`
- `skills/hsdd-checkpoint/templates/execution-plan.md`
- `skills/hsdd-milestone/templates/milestones.md`

The atlas draft is not a template file. It is the specification of the
script's output (section 6).

What changes against v0.18, by document:

- All: the header is a bullet list, one field per line. `Repo baselines` is
  a nested list, one repository per item.
- Milestones: `## How to read this` becomes `## Launch window`. `##
  Tracking` is removed. `## Contingent tail` becomes `## Waiting on an
  external answer`. `Audience` and `Execution detail` leave the header. A
  `Rate` line states which rate was used. A gate line carries the phase
  title after the id. One table lists the milestones with target and phase
  count. The overview diagram is no longer written.
- Execution plan: `## Operating model preamble` becomes `## Legend`: a
  table of the codes the plan uses (code, name, meaning, where it is
  defined), then the three run modes as a list. The header field is `Date`
  (v0.18 says "created date"; documents in the field use both `Date` and
  `Created`). The waiver table's second column is `Reason`.
- Progress report: the Bottom line opens with one unlabelled sentence in
  place of `**The one-sentence read:**`. The table has fixed row labels.
  `Method` becomes `Mode`. The gate status table lists only the items that
  are not met, and has no Movement column (the checkpoint page computes the
  movement from the previous report). The section ends with two fixed lines
  for the two triggers.
- Kept as in v0.18, because the checkpoint page reads them and they are
  not a reading problem: the step table's columns (`ID`, `Owner` with the
  mode sign, `Action`, `Depends`, `Finding`, the tick), the sync heading
  `## Sync {id} · ...`, a decision as a paragraph that starts with its bold
  id and question, the `Why`, `Do`, `Done when` paragraphs of a briefing,
  the Blockers as a numbered list with a bold first sentence, a finding
  with a bold first sentence, and the milestone cell `M{n} · {name}
  ({date})`. The plan step cites its finding; the register has no column
  for the step.
- Words: "waits on" for "contingent"; "cannot be checked before the second
  report" for "un-evaluable"; "the dates need a new plan" for the trigger
  in a document. The skills keep "re-baseline" as the name of the operation
  in their own instructions and triggers.

## 5. Skill changes

`hsdd-checkpoint`:

- `## Document Shapes` no longer lists sections in prose. For the progress
  report and the execution plan it says: read the template, copy it, fill
  it. What stays in the skill is each rule that decides content and that
  the template cannot show: which rows the Bottom line counts, the
  definition of a sync that needs a section, the rule that a step table
  cell holds one sentence, the 20-node limit of the plan graph, guardrails
  append-only.
- The atlas subsection becomes: run the script (section 6), never edit its
  output. A remark that the model used to put in the atlas (for example an
  ADR whose `affects` and `Governed by` disagree) is a finding in the
  progress report.
- A `## Setup` section, in the form `hsdd-seal` uses: copy `scripts/`
  verbatim to `hsdd/scripts/checkpoint/`.
- Process step 5 runs the script. Quality gates and the Anti-Rationalization
  table follow: the two atlas gates become "the atlas is the script's
  output, unedited", and the row about patching the atlas says to run the
  script.
- Chain rules: `**Supersedes:**` and the other header fields are written as
  list items. The integrity check accepts both forms in older documents.

`hsdd-milestone`:

- `## Document Shape` says: read the template, copy it, fill it.
- The step that computes the tail keeps its rules (the `ext:` marker
  decides, work blocked inside the organisation stays in the gate) and
  names the section `Waiting on an external answer`.
- The skill's description and triggers keep "re-baseline". "Contingent
  tail" leaves the description.

Both skills get one section, the same text in both, held equal by a test in
the way `test/readable-skill-text.test.mjs` holds the v0.14 section:

`## Writing a Management File`, with these rules:

1. The reader is a manager or a developer of this project. They know the
   project, the team and the method.
2. Fixed text is copied word for word. A slot holds its value and nothing
   else.
3. The document states nothing about the method: no definition of a term of
   HSDD, no statement of which skill writes or ticks what, no sentence about
   itself or about "this skill".
4. Each fact appears once. A sentence does not repeat a table, a diagram or
   a header field.
5. A written part is as long as its note allows, in full sentences, with
   common words. The model names who acts and what they do.
6. Words to use: "waits on" (not "contingent"), "cannot be checked" (not
   "un-evaluable").

The builder writes the final wording of this section in the style of the
v0.14 section and may add a before and after pair taken from the owner's
examples in section 1, with project names replaced.

Other skills: `hsdd-phase-plan` (it names "the milestone document's
contingent tail"), `hsdd-seal`, `hsdd-summary`, `hsdd-auto`, `hsdd-intake`,
`hsdd-reconcile`, `hsdd-jira` are searched for text that names a renamed
section or header form, and for a test that pins such text. Each hit is
updated with its test.

## 6. The atlas script

Home: `skills/hsdd-checkpoint/scripts/`, copied to
`hsdd/scripts/checkpoint/` by Setup. This follows `hsdd-seal`, `hsdd-intake`
and `hsdd-jira`. `hsdd-summary` is not the home, because a project may run
checkpoints without `hsdd/summary/`.

Files:

- `atlas.mjs`: the command and the renderer.
- `md.mjs`, `extract-plan.mjs`: vendored from `hsdd-summary`, byte for
  byte, with a test like `test/seal-vendor.test.mjs`.

Command:

```
node hsdd/scripts/checkpoint/atlas.mjs --date YYYY-MM-DD [--repo PATH]... [--out PATH]
```

- Run from the directory that holds `hsdd/`, in an implementation
  repository, like the checkpoint. That directory may be below the top
  level of its git repository; the script takes the path prefix from git.
- `--repo` names each other implementation repository. The working
  directory is always one.
- Default output: `hsdd/management/atlas.md`, written whole.
- No network. No dependency outside Node's standard library and git.
- The same tree, repositories and date give the same bytes.

Inputs and how each is read:

- Nodes, phases, contracts and ADRs: the plan model of `extractPlan`
  (`nodes`, `phases`, `contracts`, `adrs`, `contingentOn`, a node's and a
  phase's `governedBy`). The model does not hold everything. `atlas.mjs`
  reads the rest from the files, and `extract-plan.mjs` stays byte for
  byte: a phase's `- **Status:** dropped` line (as `hsdd-seal`'s scan
  does), and the ADRs that govern a contract (from each ADR's `affects`,
  which the model holds, so the `Governs` column comes from `affects`).
- Main branch: the conventions' `**Main line:**`, `main` when absent. The
  ref the script reads is `origin/{main}` of the spec repository when that
  ref exists, and the local `{main}` otherwise. `--main-ref REF` overrides
  it. The script does not fetch; the skill tells the agent to fetch first.
  The header's baseline list states the ref and its commit.
- Baselines: `git rev-parse --short HEAD` and the branch name for each
  repository, and for the spec repository when `hsdd/` is a submodule.
- Phase status, in this order:
  1. `done`: `hsdd/verify/{phase-id}.verification.md` exists in the main
     branch of the spec repository (git, not the working tree). This is the
     rule the atlas has today. Whether the sign-off names a person stays a
     matter for the progress report.
  2. `in progress`: not done, and any of: a file
     `hsdd-context/{phase-id}.md` or
     `hsdd-context/{method}/{phase-id}.md` in any repository; an
     `openspec/changes/` entry for the phase in any repository; a
     verification document for the phase in the working tree that is not in
     the main branch.
  3. `waits on {OQ-id}`: not done, not in progress, and the phase has a
     `contingentOn` entry whose question is not `RESOLVED` in its spec
     (the rule of `checks-plan.mjs`).
  4. `planned`: every other phase.
- A dropped phase (`- **Status:** dropped`) is listed with status `dropped`
  and is in no count.
- A retired node is left out of the diagrams and tables and listed under
  `### Retired`.
- An as-built node shows `(as-built)` after its id, a promoted node
  `(promoted)`.

Output: the shape of `review/2026-12-17-management-templates/atlas.md`.

- Diagrams are Mermaid flowcharts with a fixed palette inside the script
  (the colours of the tutorials' atlas: indigo for the root and contracts,
  green for a node whose phases are all done, blue for other nodes).
- No diagram has more than 20 nodes. The tree diagram goes down to
  leaf-parents. When it would have more than 20 nodes, the script draws the
  root with its children, then one diagram per child that has children.
  The contract overview has one node per child of the root and one edge per
  producer and consumer pair, labelled with the contract ids. A detail
  diagram is drawn for each parent node whose children exchange contracts.
  The builder settles the remaining layout rules and fixes them with a
  golden-file test.
- The summary table has the columns `Node | Phases | Done | In progress |
  Planned | Waiting` and a Total row.

Errors: when the main branch cannot be resolved, or `hsdd/spec/` has no
root, the script prints one line that says what is missing and exits with a
status other than zero. It writes nothing. Anything `extractPlan` reports
as unparsed is printed as a warning and the atlas is still written.

Tests: a golden-file test over `test/fixtures/tree` (in a temporary git
repository, as the seal tests do), a test of each status rule, a test of
the 20-node split, the vendor test.

## 7. Changes to scripts that read management files

- `hsdd-summary`, `extract-checkpoint.mjs`:
  - `headerFields` reads `- **Field:** value` as well as `**Field:**
    value`, and reads a nested list under a field as that field's value.
  - `parseAtlas` reads the new summary table: its `live` (the number of
    phases of the node that are not dropped, the denominator of "done of
    live") is the `Phases` column when there is no `Live` column. The
    script writes no warning sign in the Done cell, so the page's
    `status-contingent` role is never set by a new atlas.
  - The waiver table is read with `Reason` as well as `Disposition`.
  - Nothing else in the parser changes. The templates keep the forms it
    reads (section 4). The differences that need no code are covered by a
    fixture in the new form that must give the same model as the old
    fixture: `Mode` for `Method`, `Date` for `Created`, the unlabelled
    first sentence of the Bottom line (the parser already falls back to the
    first paragraph), the gate status table without Movement and with unmet
    items only, the Legend section.
  - No view, check or schema changes, except the one label below.
- The rename of section 8 changes more of these scripts than the list
  above.
- `hsdd-seal`, `close.mjs`: the `Sealed` line is added as the last item of
  the header list, with no blank line before it, when the header is a list.
  The old form keeps today's behaviour.
- Every script copy of a changed file is updated with its vendor test.

This touches scripts that work today. The owner's rule is that proven paths
are left alone. The changes are limited to reading a second form, and each
has a fixture in the old form that must still pass.

## 8. The word "contingent"

The replacement is "waits on". A phase waits on an open question; the open
question's table already has a `Waits on` column that names who answers.

What is written from this release on:

- Phase plan, Dependencies line of a phase: `waits on OQ-B7` in place of
  `contingent (OQ-B7)`.
- A contract's `request` entry: `waiting phases:` in place of `contingent
  phases:`.
- Skill text (`hsdd-phase-plan`, `hsdd-reconcile`, `hsdd-config`,
  `hsdd-milestone`, `hsdd-checkpoint`, `hsdd-summary`): "a phase that waits
  on an open question" or "a waiting phase" for "contingent phase", and
  "a wait" for "a contingency". The conventions template follows.
- The plan page: the label "Waits on" for "Contingent on" (`hsdd-jira`
  already uses that label), and the check's message "{phase} waits on
  {OQ-id} ({status})".
- `README.md`, the user's guide and the interactive guide.

What is read:

- `extract-plan.mjs` takes a phase's open-question waits from a line that
  holds `contingent` (the old marker, as today) or `waits on` followed by
  an open-question id. The change is made in `hsdd-summary` and copied to
  each vendored copy (`hsdd-seal`, `hsdd-intake`, `hsdd-jira`, and the new
  one in `hsdd-checkpoint`), which the vendor tests hold equal.
- `hsdd-auto`'s reader of a `request` entry reads both labels.
- A fixture phase in each form proves that both give the same model.

Identifiers inside the scripts keep their names (`contingentOn`, the check
id `contingent`, the CSS role `status-contingent`). No person reads them in
a generated document, and the plan model's schema does not change.

The skills' own text changes because it is the source of the generated
wording: the model copies it. A test fails when the word appears in a
`SKILL.md`, in a template file under `skills/`, or in a text that a script
prints into a document or a page.

## 9. Documents and release

- `spec/hsdd-spec-v0_19.md`: the normative text of sections 4 to 7, in the
  form of the earlier release specifications.
- `docs/users-guide.md`: the section on milestones must state what the
  removed parts of the milestone document stated: when a gate is ticked and
  by which skill, the two triggers for new dates, the slip tolerance, the
  sealing of a campaign, the meaning of the three launch cases. The builder
  checks each against the guide and adds what is missing, in the guide's
  plain style. The guide uses the new section name and the new marker, and
  says once, where it describes upgrading, that a phase plan written before
  v0.19 marks such a phase `contingent (OQ-id)` and that both are read.
- `README.md` skill table, `CHANGELOG.md`, the interactive guide where it
  shows a management file.
- The docs site is rebuilt and committed locally. The push is the owner's.

## 10. Proof

- The suite: `node --test test/*.test.mjs`, all passing.
- A trial of each skill by a fresh agent on two trees, with the v0.18
  skill as the control. The first is a copy of
  `docs/tutorial/meeting-rooms/execute`, where every phase is done. The
  second is a tree in the middle of its work, built from
  `test/fixtures/tree`: phases done, in progress, planned and waiting on an
  open external question, and at least two milestones. Each copy is
  committed to a temporary git repository on `main`. The second tree must
  make the trial write the waiting section, a late milestone and, in a
  second milestone run, `Previous window`. Checks: the fixed text is word for word that of the template;
  no line contains "contingent", "this skill", "un-evaluable" or a
  definition of a milestone; word counts of trial and control are reported.
- The atlas script run on the same copy, and on the three tutorial trees.
- `hsdd-summary` renders the checkpoint page from the trial's documents
  with no unparsed entry that the control did not have.

## 11. Left to the builder

- The final wording of `## Writing a Management File`.
- The Mermaid layout details and the palette constants.
- How an `openspec/changes/` entry is matched to a phase id (read
  `hsdd-config` for the naming).
- The order of work and the split into tasks.

## 12. Calls made without the owner

Each is a choice of mine that the owner has not ruled on.

1. Release number v0.19.0.
2. The atlas script lives in `hsdd-checkpoint`, not in `hsdd-summary`.
3. The atlas counts a phase done when its verification document is in the
   main branch, with no check of the sign-off, as today.
4. A verification document that exists only outside the main branch makes
   the phase `in progress`.
5. The milestone overview diagram is dropped, because the new table shows
   the sequence.
6. `Audience` and `Execution detail` leave the milestone header.
7. The code table is in the execution plan only, as asked. The progress
   report has none.
8. The tutorials are not regenerated in this release.
9. After the reviewer's check, the two drafts went back to the v0.18 forms
   listed at the end of section 4. Against the drafts the owner confirmed,
   this changes: the step table (no `Mode` column, a `Finding` column),
   the register (no `Plan step` column), the Blockers (a numbered list, not
   a table), the sync heading and the briefing (paragraphs, not a list).
10. The atlas reads `origin/{main}` before the local `{main}`.
11. The replacement for "contingent" is "waits on", with the forms of
    section 8. The skills' text changes too, because the model copies it.
12. A phase plan that exists keeps its old marker. No skill rewrites it.
