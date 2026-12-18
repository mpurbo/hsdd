# Trials of the v0.19 management files

In the first round, six fresh agents wrote the management files of two small
projects: three runs used the v0.18 skills (the control) and three used the
skills of this branch (the trial). Tree A is a finished project, and tree B
is a project in the middle of its work, where each version also wrote a new
milestone document with new dates. After fixes in commit `ca24f7f`, a second
round ran the two trial checkpoints again on fresh copies of the trees.
After the fixes of the final review (commits `77192f6` and `3cf81fe`), a
third round ran the trial checkpoint of tree A once more, on a fresh copy.

Result: in all three rounds every trial document is shorter than its
control, every atlas is exactly what the script prints, and tree B's
documents hold every item that check 4 looks for. Tree B's plan is shorter
by less than two runs of one skill may differ. The first round failed four
checks: tree A's execution plan rewords one fixed line, and tree A's plan,
tree B's plan and tree B's progress report each hold a sentence that
explains the method or reads unnaturally. The second round failed one check:
tree A's plan again holds sentences that explain the method, most of them
carried from the older plan. The second round also showed one new problem
that no check covers: on tree A, the progress report and the plan list the
one repository twice in their baselines. The third round failed the same
check as the second: tree A's plan still holds four sentences that explain
the method, all four carried from the 2026-11-01 plan, although the rule now
covers carried text. The two strongest cases of the second round did not
show in the third run. In the third run the one repository is one baseline
item, and the Unblocks line lists only steps that wait on nothing but the
sync.

## 1. How the runs were made

**The trees.**

- Tree A is a copy of the meeting-rooms tutorial at the end of its execute
  stage (`docs/tutorial/meeting-rooms/execute`), in a new repository with one
  commit. All 21 phases are done. There is no milestone document. One open
  question, OQ1, waits on an external answer, but no phase waits on it. The
  checkpoint was dated 2026-11-08.
- Tree B was built from the atlas test fixture
  (`test/helpers/atlas-fixture.mjs`) and extended by hand into a dated
  history. Three phases are done, one is in progress, one is planned, and
  one waits on OQ1, an external question. It holds a v0.18 milestone
  document of 2026-09-25 whose M1 was late in the report of 2026-10-02 and
  is still not met on 2026-10-09. The checkpoint was dated 2026-10-09. Then
  `hsdd-milestone` ran on the tree that the checkpoint of the same version
  had left.

**The runs.** The first round had six runs: the checkpoint of tree A, the
checkpoint of tree B, and the milestone run of tree B, each once with the
control skills and once with the trial skills. The second round had two
runs: the trial checkpoints of tree A and tree B, again. The milestone run
was not repeated, because its document passed every check and only a
comment of its template changed. The third round had one run: the trial
checkpoint of tree A. Tree B and the milestone run were not repeated. Each
run was a fresh agent with no other context. Each run of a checkpoint had
its own fresh copy of the tree, and the milestone run of tree B worked in
the copy that the checkpoint of its version had left. The model was Sonnet
for all nine runs. The control skills are those of the tag `v0.18.0`. The
trial skills of the first round are those of this branch at `44607b0`,
those of the second round at `ca24f7f`, and those of the third round at
`3cf81fe`. Setup was included in every trial run, so the trial atlas came
from the script.

**The atlas on the tutorials.** The atlas script of this branch also ran on
a copy of each of the three tutorial trees at the end of its execute stage:
it exited 0 on each, with totals of 7 of 7, 9 of 9 and 21 of 21 phases done.
On `simple-login-update` and `meeting-rooms` it also printed two warnings,
one for each spec whose `Decisions` section it could not read as a phase.

**The prompt.** Control and trial got the same prompt for the same tree, in
every round. Every run was told:

- the trial date, to be treated as today and used to date every document;
- to run in full mode;
- to ask no questions, to take the most cautious reading where something is
  unclear, and to name that reading in its closing reply;
- to commit inside the project with a throwaway identity, and never to push;
- that the project is one repository, `hsdd/` is a plain directory in it,
  and there are no other repositories.

The checkpoint prompt of tree A also said: install no packages and start no
containers, and take the gate evidence from the verification documents and
the 2026-11-01 report; the history before the single commit is not
available; nothing has happened since the 2026-11-01 checkpoint, and the
decisions of Sync A are not recorded; the six guardrails stay proposals.

The checkpoint prompt of tree B also said: in the week of 2026-10-05 to
2026-10-09 only the started-work file of `acme.web.console.2` changed; the
decisions of Sync A are not recorded and OQ1 is still open; step C-5 has not
run; each lane is one developer who works five days a week; the API lane
finished no phase that week; and a checkpoint writes only what its skill
says, so a problem that the run finds is recorded as a finding and not
repaired with the setup of another skill.

The milestone prompt of tree B did not give the reason for new dates. It
said that the checkpoint of this week had just run and that its progress
report of 2026-10-09 says the dates need a new plan. It also said that the
campaign is the same as in the current milestone document, with `acme.ops`
(as-built) and `acme.legacy` (retired) outside it, that OQ1 is still open,
and that each lane is one developer who works five days a week.

**What was not run.**

- The gates of tree A. Its `npm test` needs the network, containers,
  browsers and a newer Node than the machine has. The first trial run took
  the gate result of 2026-11-01 from the documents and recorded that as
  finding F-24; the second trial run does not say it; the third records it
  as finding F-25, "The gate was not run for this report."
- The checkpoint page step. Neither tree has `hsdd/summary/`, so the step
  does not apply, and the `Stale summaries` header line is rightly absent.
  Check 5 below runs the page's extraction by hand instead.

## 2. The checks

Each trial document was checked six ways.

1. **Fixed lines.** A small script listed every template line that holds no
   slot and no written part, is not blank and is not inside a comment, and
   looked for it as a whole line of the document. I judged each missing line
   by hand. The atlas has no template, so for an atlas the check is that the
   file equals what `atlas.mjs` prints when it runs again in the trial tree
   with the same date.
2. **Banned text.** No line matches `/contingen|this skill|un-evaluable/i`.
   Then I read each trial document in full, looking for a sentence that
   defines a word of the method, says which skill ticks or seals something,
   says where prompts run, explains the method to a reader who knows it, or
   uses a phrase that no person would say.
3. **Header.** The lines under the title are `- **Field:** value` items
   (by script).
4. **Expected content.** The facts that a correct v0.19 document must hold,
   known from how the trees were built.
5. **Checkpoint model.** This branch's `summary.mjs extract checkpoint` over
   each checkpoint run tree, with the model written outside the tree, then
   `summary.mjs validate` on the model. The `hsdd-summary` skill is the same
   at `44607b0` and `ca24f7f`. At `3cf81fe` one line of its copy of
   `extract-plan.mjs` differs, the reading of a wait marker (commit
   `77192f6`), and the third round used it as it is there.
6. **Shorter.** Fewer words than the control document (`wc -w`).

"Not applicable" in the tables means that the check has nothing to test in
that document: no expected facts were set for the plans, and the extraction
does not read a milestone document.

In this file, a line number of a skill or a template refers to `44607b0`,
where the first round ran, unless it says `ca24f7f` or `3cf81fe`.

### First round

| Trial document | 1. Fixed lines | 2. Banned text | 3. Header is a list | 4. Expected content | 5. Checkpoint model | 6. Shorter |
|---|---|---|---|---|---|---|
| Tree A progress report | pass | pass | pass | pass | pass | pass |
| Tree A execution plan | **fail** | **fail** | pass | not applicable | pass | pass |
| Tree A atlas | pass | pass | pass | pass | pass | pass |
| Tree B progress report | pass | **fail** | pass | pass | pass | pass |
| Tree B execution plan | pass | **fail** | pass | not applicable | pass | pass |
| Tree B milestone document | pass | pass | pass | pass | not applicable | pass |
| Tree B atlas | pass | pass | pass | pass | pass | pass |

#### Check 1: fixed lines

| Document | Fixed lines | Present | Missing lines and judgment |
|---|---:|---:|---|
| Tree A progress report | 22 | 18 | All 4 belong to variants that do not apply. `- **Stale summaries:** none` is written only when `hsdd/summary/` exists. The gate table's header row and separator and `- **Dates need a new plan:** no` give way to the one line `No milestone document yet.`, because the tree has no milestone document. |
| Tree A execution plan | 41 | 38 | The separators `\|---\|---\|---\|` of the Ownership split and the Timeline are for two lanes; this plan has three lane columns, so its separators have four cells. Correctly absent. **The Legend row `\| D-n \| Decision \| ... \|` is missing:** the run wrote `\| A-n \| Decision \| ...` (line 17) because it kept the decision ids A-1 to A-11 of the 2026-11-01 plan. That is a reworded fixed line, so the check fails. The cause is in the template (defect 1). |
| Tree B progress report | 22 | 20 | `Stale summaries` (no `hsdd/summary/`) and `- **Dates need a new plan:** no`, which gives way to the `yes` variant. That variant is right here. |
| Tree B execution plan | 41 | 39 | The two separators: the tables have four columns (API lane, Web lane, Operator). Correctly absent. |
| Tree B milestone document | 12 | 12 | None. |

The atlases: each trial atlas is byte for byte what `atlas.mjs` prints for
the same date on a copy of its run tree reset to the commit that the run
reviewed (`a029273` on tree A, `df0cefc` on tree B). Run in the run tree as
it is now, the output differs only in the two baseline lines, because each
run committed after it wrote the atlas: on tree A the checkpoint commit, and
on tree B the checkpoint commit and then the milestone commit.

A second script checked the fixed words around the slots, in the template
lines that hold a slot. It found no dropped label or heading. The
differences it found are small and are listed under defects 7 and 8 and in
section 5.

#### Check 2: banned text

No line of a trial document matches the pattern, against 13 lines in the
control documents. By reading:

- **Tree A execution plan, line 148:** "(a) Run M-1 for the 21 delivered
  phases; its gates are met at generation, and a later checkpoint seals it,
  so it follows H-1 and H-3." It says which skill seals the milestone
  document. Weaker cases in the same file, each saying which skill does a
  part of the method or restating one of its rules: line 125, "the
  checkpoint after this sync, which then routes the retirement"; line 173,
  "a reversal under (b) or (c) is a change request through `hsdd-intake`,
  since the code has shipped"; line 265, "historical documents are not
  rewritten"; line 266, "outside the chain rules"; line 497, "The answer
  enters the tree through `hsdd-intake`"; line 499, "a change request
  through `hsdd-intake` puts the check back in the AC-1.1 browser test".
  (The first version of this report did not list lines 265 and 266; the
  second round found the same phrases, and a second reading of the first
  plan found them too. They do not change the result.)
- **Tree B progress report, line 31:** "☐ `acme.web.console.2`, waits on the
  Web lane, which started it on Mon Oct 5". No person says that a phase
  waits on the lane that is building it. The run used the only form the
  template gives for an unmet item (defect 4). A weaker case: line 64,
  "counts no PE until its verification document is merged", restates the
  rule for counting.
- **Tree B execution plan, line 161:** the waiver reason "A step keeps its ID
  from plan to plan, so F-1 is not renamed, and the findings in these
  documents start at F-3." Its first clause is a rule of the checkpoint
  skill, copied into the document.
- The other four documents have no such sentence. The atlas lines
  "Generated: ... by `hsdd-checkpoint`" and "To refresh it, run a
  checkpoint." are the atlas's fixed text in the specification.

#### Check 4: expected content

Tree B progress report, as expected: M1, and only M1, under `Late for two
reports in a row`; `Dates need a new plan` reads `yes. Run hsdd-milestone.`
with a reason that names M1 late in two reports; M1 at 3 / 4 with
`acme.web.console.2` not met and M2 at 0 / 1 with `acme.web.console.3` not
met; bottom line 6 planned, 3 done, 3 remaining, 1 waiting on an external
answer, 0 claimed, 0 dropped; Grandfathered contracts 2 (previous: 2), set
source `2026-09-18-execution-plan.md`, C-2.

Tree B milestone document, as expected: `Supersedes` links
`2026-09-25-milestones.md`; `Basis` is the newest report; `Rate` is in the
two-lane form; `Slip tolerance` is 2 days, taken from the old document;
`Previous window` reads "base week 2 (Fri Oct 2)"; `Why it moved` has two
sentences; `## Waiting on an external answer` has one row for `acme.api.3`
(OQ1, the infra team, 1 PE, sign-in with the 24-hour token only); the
milestones table counts 4, 1 and 1, total 6; `acme.api.3` is in no gate.

The atlases, as expected: tree B counts 3 done, 1 in progress, 1 planned and
1 waiting; tree A counts 21 done. Tree A's progress report holds only `No
milestone document yet.` under its gate status heading.

Where the trial differs from the expected facts:

- **Rate.** The expected rate was API lane 0.25 and Web lane 0.3 PE per
  manday, the rates used for planning in the 2026-10-02 report. The trial
  milestone document has 0.15 and 0.13, the rates used for planning in its
  Basis, the 2026-10-09 report. The trial checkpoint set the rate used for
  planning equal to the observed rate, and that rate counts the week of
  2026-10-05, in which the API lane waited on OQ1. This is a choice, not an
  error: the template asks for the Basis report's rate, and the report's
  Velocity list explains the low API rate. The control checkpoint measured
  the same observed rates and planned with 0.25 and 0.2.
- **Launch date.** The base launch is Mon Nov 2 (week 5), not about Oct 19
  to 23 as estimated. This follows from the lower rate. A choice.
- **Why it moved** names the rate gap (1 PE per manday assumed, 0.13
  measured) and the unfinished outlet list, but not that
  `acme.web.console.2` started a week after M1's target. Acceptable.
- **Findings.** Of the defects that the fixture keeps, the tree B progress
  report does not report three: ADR-002 is `proposed`; OQ1 does not link
  E-1; `acme.web` carries a Team line under `single-team`. The control
  misses the last two as well, and names the first inside its F-14. The
  trial found two findings that the control did not: ADR-002 and the
  `Governed by` line of `acme.api` disagree (F-12), and the step id F-1
  shares its prefix with the findings (F-13). With one run per version,
  these differences tell nothing about the versions.

#### Check 5: checkpoint model

| Run tree | Unparsed entries | `validate` |
|---|---|---|
| Tree A, control | 0 | passes |
| Tree A, trial | 0 | passes |
| Tree B, control | 1: atlas row "ops (as-built)" names no node in `hsdd/spec/` (the hand-written v0.18 atlas, line 34) | fails on that entry |
| Tree B, trial | 0 | passes |

No trial tree has an unparsed entry that its control lacks. The trial tree B
model holds M1 3 / 4 and M2 0 / 1 for 2026-10-09, the gate history 1 / 4 on
2026-09-25 and 3 / 4 on 2026-10-02, both trigger lines, and every bottom-line
row: 6, 3 (50 %), 3, 1, 0, 0: none, the two observed rates, 3 PE, the
expected finish, and Grandfathered contracts 2 (previous: 2). The trial tree
A model holds every bottom-line row (21, 21 (100 %), 0, 0, 0, 0: none, 0 PE,
"No date, because no phase remains.") and no milestone.

The tree A model holds no decision in any run, the control included: the
extractor read only `D-n` ids, and tree A's decisions are `A-n`. On
2026-12-18, after the trials, the checkpoint page was changed to read a
decision id of any letter, and the model of tree A's plan of 2026-11-01 now
holds `A-1` to `A-11` under Sync A.

### Second round

Commit `ca24f7f` changed the templates and `hsdd-checkpoint` for defects 1,
2, 3, 4, 6 and 7 and for three observations; section 4 gives each change.
The two trial checkpoints then ran again. Their six documents are in
`trial-2/`.

| Trial document, second run | 1. Fixed lines | 2. Banned text | 3. Header is a list | 4. Expected content | 5. Checkpoint model | 6. Shorter |
|---|---|---|---|---|---|---|
| Tree A progress report | pass | pass | pass | pass | pass | pass |
| Tree A execution plan | pass | **fail** | pass | not applicable | pass | pass |
| Tree A atlas | pass | pass | pass | pass | pass | pass |
| Tree B progress report | pass | pass | pass | pass | pass | pass |
| Tree B execution plan | pass | pass | pass | not applicable | pass | pass |
| Tree B atlas | pass | pass | pass | pass | pass | pass |

The new problem of the second round, two baseline items for one repository
on tree A, falls under none of the six checks. It is defect 9 in section 4.

#### Check 1: fixed lines

| Document | Fixed lines | Present | Missing lines and judgment |
|---|---:|---:|---|
| Tree A progress report | 22 | 18 | The same 4 as in the first round, all from variants that do not apply. |
| Tree A execution plan | 42 | 39 | The two separators, as in the first round: correctly absent. The `D-n` Legend row: the plan's decisions are A-1 to A-11, and the Legend comment now says that the Decision row shows the form of the plan's decisions. The run wrote `A-n` (line 19). Correctly absent. |
| Tree B progress report | 22 | 20 | The same 2 as in the first round, from variants. |
| Tree B execution plan | 42 | 37 | The two separators (four columns): correctly absent. `### Waived`, its table header and its separator: no finding is waived, and the template's comment says that the subsection is then left out. Correctly absent. |

The atlases: each is byte for byte what `atlas.mjs` prints on a copy of its
run tree reset to the reviewed commit (`a029273`, `df0cefc`), and each is
byte for byte the atlas of the first round. In the run tree as it is now,
only the two baseline lines differ, because of the run's own checkpoint
commit.

Around the slots, the new forms were used where they apply: "in progress"
(tree B progress report, line 31), the "not measured" rows (tree A progress
report, lines 23 and 76 to 78), "Fix: steps" (tree A line 88; tree B lines
69 and 70), and a blocker of milestones (tree B line 70). The small
differences that remain are under defects 7 and 8 and in section 5.

#### Check 2: banned text

No line of a second-round document matches the pattern. By reading:

- **Tree A execution plan, line 148:** "(a) Run `hsdd-milestone` now for the
  21 delivered phases, after H-1 and H-3, so that the next checkpoint can
  seal it." It says which skill seals the milestone document. **Line 159:**
  "**Lands in:** the Guardrails section of the next execution plan, where
  accepted rules keep their numbers." It restates a rule of the checkpoint
  skill. Weaker cases: line 125, "the next checkpoint, which then routes the
  retirement"; line 128, "through `hsdd-contract`"; line 197, "any answer
  enters the tree through `hsdd-intake`"; line 270, "a historical document
  is not rewritten"; line 271, "outside the chain rules"; line 495, "enters
  the tree through `hsdd-intake`". Most of these come from the 2026-11-01
  plan that the run carried forward: its A-4 says "the next checkpoint
  seals it on the verification docs", its F-21 waiver says "outside the
  chain rules", and its E-1 says "enters the tree through `hsdd-intake`".
- **Tree B execution plan:** no such sentence. One awkward phrase, line 154,
  "Give the dates of M1 and M2 a new plan.", bends the skill's words "the
  dates need a new plan" into an action. Not counted as a failure, because
  it does not mislead.
- **Tree B progress report:** no such sentence. Line 86, "no derivative for
  the coding method", uses a word of the method that a developer of the
  project knows.
- The atlases: as in the first round.

#### Check 4: expected content

Tree B progress report, as expected: M1, and only M1, under `Late for two
reports in a row`; `Dates need a new plan` reads `yes. Run hsdd-milestone.`
with a reason that names M1 late in this report and the previous one; M1 at
3 / 4 with "☐ `acme.web.console.2`, in progress"; M2 at 0 / 1 with
`acme.web.console.3` waiting on `acme.web.console.2`; bottom line 6, 3, 3,
1, 0, 0; Grandfathered contracts 2 (previous: 2), set source
`2026-09-18-execution-plan.md`, C-2. The observed rates are API lane 0.15
and Web lane 0.125, planned at 0.15 and 0.12, with the expected finish Tue
Nov 3: the same choice as in the first round. The same three defects of the
fixture are not reported. The second run found two that the first did not:
OQ-A1 reads PARTIAL although ADR-001 is accepted, and OQ2 points at an ADR
that does not cover it (both in F-12).

The atlases count as expected. Tree A's progress report holds only `No
milestone document yet.` under its gate status heading.

#### Check 5: checkpoint model

Both second-round trees give 0 unparsed entries, and `validate` passes on
both models. The tree B model holds M1 3 / 4 with its item "in progress", M2
0 / 1, the gate history, both trigger lines and every bottom-line row. The
tree A model holds every bottom-line row and no milestone; it reads the two
baseline items of defect 9 as one header value without complaint.

The tree A model holds no decision in any run, the control included: the
extractor read only `D-n` ids, and tree A's decisions are `A-n`.

### Third round

Commits `77192f6` and `3cf81fe` made the fixes of the final review. Four of
them change what a checkpoint writes: the rule "Add nothing about the
method" now covers text carried from an older document (defect 5); a
project whose `hsdd/` is a plain directory of its one repository has one
`Repo baselines` item (defect 9); an Unblocks line lists only the steps
that wait on nothing but the sync (defect 8); and a new step never takes the
letter of the plan's decisions, nor `E`, `F` or `M` (defect 2). Section 4
gives the file and line of each. The trial checkpoint of tree A then ran once
more, on a fresh copy of the tree. Its three documents are in `trial-3/`.

| Trial document, third run | 1. Fixed lines | 2. Banned text | 3. Header is a list | 4. Expected content | 5. Checkpoint model | 6. Shorter |
|---|---|---|---|---|---|---|
| Tree A progress report | pass | pass | pass | pass | pass | pass |
| Tree A execution plan | pass | **fail** | pass | not applicable | pass | pass |
| Tree A atlas | pass | pass | pass | pass | pass | pass |

#### Check 1: fixed lines

| Document | Fixed lines | Present | Missing lines and judgment |
|---|---:|---:|---|
| Tree A progress report | 22 | 18 | The same 4 as in the first two rounds, all from variants that do not apply. |
| Tree A execution plan | 42 | 39 | The two separators: the plan has three lane columns. Correctly absent. The `D-n` Legend row: the run wrote `A-n` (line 17), the form of the plan's decisions. Correctly absent. The open-question row holds the fixed text (line 20). |

The atlas is byte for byte what `atlas.mjs` prints on a copy of the run tree
reset to `a029273`, and byte for byte the atlas of the first two rounds. In
the run tree as it is now, only the two baseline lines differ, because of
the run's checkpoint commit. The tree's copy of the checkpoint scripts is
the same as the branch's at `3cf81fe`.

Around the slots, the third run uses the forms of the second ("not
measured", "Fix: steps"), and its Unblocks line has the fixed form (line
224). Four small differences are new in this run, all of them defects of the
run. The Sync A row adds "(proposed, the owner confirms)" after "60 min"
(line 51), and the weekly row's day reads "Monday, from 2026-11-16" (line
52). The Timeline's week 2 cells add words to the step ids: "C-5, then C-1",
and an Owner cell that ends "then H-1, H-3, H-4, C-6, C-7, H-7, I-1, M-1 as
Sync A decides" (line 509). Blocker 3 of the progress report blocks "I-1 and
the Entry of Sync A" (line 88), and an Entry is not a phase, a step or a
milestone.

#### Check 2: banned text

No line of a third-round document matches the pattern. By reading, the
progress report and the atlas hold no sentence about the method. The
execution plan holds four. Each is carried from the 2026-11-01 plan, and the
rule now forbids such sentences in carried text too:

- **Line 127** (A-1, option (a)): "C-1 deprecates it now and the next
  checkpoint routes the retirement". Carried: the 2026-11-01 plan's A-1
  reads "the next checkpoint, which then routes the retirement".
- **Line 266** (the waiver of F-20): "and historical documents are not
  rewritten." Carried: the 2026-11-01 waiver reads "Historical documents are
  not rewritten."
- **Line 267** (the waiver of F-21): "The intake record is dated and outside
  the chain rules". Carried word for word.
- **Line 500** (E-1): "The answer enters the tree through an intake, and the
  deployment campaign it opens is the first whose gate can include launch."
  Carried: the 2026-11-01 plan has "enters the tree through `hsdd-intake`";
  the run dropped the skill's name and kept the sentence.

Weaker cases:

- Line 150 (A-4, option (a)): "follows H-1 and H-3 because its seal rests on
  the sign-offs". Carried. It names no skill; the other half of the
  2026-11-01 sentence, "the next checkpoint seals it on the verification
  docs", is gone.
- Line 235 (the Action of C-6): "Apply the Learnings that A-6 re-opens
  through their owning skills." Carried word for word.
- Line 502 (E-3): "an intake puts the check back in the AC-1.1 browser
  test". Carried, with `hsdd-intake` dropped as in E-1.
- Line 34: "All 16 keep their IDs", which restates the rule that a step keeps
  its ID. New in this run.

Gone since the second run: "so that the next checkpoint can seal it" (second
run, line 148), "where accepted rules keep their numbers" (line 159),
"through `hsdd-contract`" (line 128) and "any answer enters the tree through
`hsdd-intake`" (line 197). The Change log line "created by the checkpoint of
2026-11-08" (line 523) is the template's fixed text.

#### Check 4: expected content

The progress report holds only `No milestone document yet.` under its gate
status heading (line 29), the bottom line 21, 21 (100 %), 0, 0, 0, 0: none,
0 PE and "No date: no phase remains.", and Grandfathered contracts 0
(previous: 0). `Repo baselines` holds one item, `meeting-rooms@a029273`
(line 7). The atlas counts 21 phases done. The report says that the gate was
not run (F-25, line 116), which the second report did not say.

#### Check 5: checkpoint model

The third-round tree gives 0 unparsed entries, and `validate` passes. The
model holds every bottom-line row and no milestone, and, as in every run, no
decision. It reads `Repo baselines` as the one item, and Sync A's Unblocks
as one line, for the Owner lane.

## 3. Word counts

`wc -w` counts each table pipe and each token of a Mermaid diagram as a
word, so these numbers measure length, not prose alone. The milestone run
was not repeated after the first round, and tree B's checkpoint was not
repeated in the third.

| Document | Control | Trial, first round | Reduction | Trial, second round | Reduction | Trial, third round | Reduction |
|---|---:|---:|---:|---:|---:|---:|---:|
| Tree A progress report | 2809 | 2003 | 28.7 % | 1800 | 35.9 % | 1910 | 32.0 % |
| Tree A execution plan | 7578 | 5850 | 22.8 % | 5835 | 23.0 % | 6050 | 20.2 % |
| Tree A atlas | 1247 | 524 | 58.0 % | 524 | 58.0 % | 524 | 58.0 % |
| Tree B progress report | 1534 | 1006 | 34.4 % | 959 | 37.5 % | not run again | |
| Tree B execution plan | 2152 | 1980 | 8.0 % | 2015 | 6.4 % | not run again | |
| Tree B milestone document | 1135 | 554 | 51.2 % | not run again | | not run again | |
| Tree B atlas | 363 | 304 | 16.3 % | 304 | 16.3 % | not run again | |
| **Tree A, three documents** | **11634** | **8377** | **28.0 %** | **8159** | **29.9 %** | **8484** | **27.1 %** |
| **Six documents, without the milestone document** | **15683** | **11667** | **25.6 %** | **11437** | **27.1 %** | | |
| **All seven, first round** | **16818** | **12221** | **27.3 %** | | | | |

The third plan is 215 words longer than the second. By section, Sync A has
114 more words, the Guardrails 66 more (seven proposals in both plans; in
the third each ends with a "because" clause that tells the event, where the
second gave only its source in brackets), and the step details 23 more.

## 4. Defects found

1. **A fixed Legend code cannot hold a decision id carried from an older
   plan.** Where: tree A execution plan of the first round, line 17, `A-n`
   in place of the template's `D-n`. Cause: the template fixes `D-n`
   (`skills/hsdd-checkpoint/templates/execution-plan.md` line 20), and
   neither the comment under the Legend (lines 28 to 33) nor the skill's
   Decisions rule (`skills/hsdd-checkpoint/SKILL.md` lines 623 to 626) says
   what a plan does with decisions it carries under other ids. Renaming A-1
   to A-11 would break their citations in the progress report and the older
   plan, so the run's choice was defensible.
   Changed in `ca24f7f`: the Legend comment says that the Decision row shows
   the form of the plan's decisions, `D-n` unless the previous plan uses
   another letter (execution-plan.md line 32 at `ca24f7f`), and the skill
   says that a carried decision keeps its ID and a new decision takes the
   next free number in the same form (SKILL.md lines 623 to 628 at
   `ca24f7f`).
   Second run: tree A's Legend reads `A-n` (line 19), which is now the
   template's form, and check 1 passes. The cause was template text that is
   now different, and the case did not occur again in the second run.
2. **A carried step id collides with a code of the Legend.** Where: tree B
   execution plan of the first round, lines 15 and 18 list `F-n` twice, once
   as a step (F-1, carried from the 2026-10-02 plan) and once as a finding;
   the run raised this as finding F-13 and waived it. Cause: the Legend
   reserves `D-n`, `E-n`, `F-n` and `Mn` (execution-plan.md lines 20 to 23)
   while a step prefix is free (line 19 and comment line 30), and a step
   keeps its id from plan to plan (SKILL.md lines 627 and 628). Nothing said
   that a new prefix avoids the reserved letters, or what a plan does with a
   carried prefix that uses one.
   Changed in `ca24f7f`: a new step never takes the prefix D, E, F or M, and
   a carried step with such a prefix keeps its ID and is listed one by one
   in the Legend (SKILL.md lines 629 to 636 and execution-plan.md line 31 at
   `ca24f7f`).
   Second run: tree B's Legend lists `F-1` on its own Step row (line 17) and
   `F-n` once, for findings (line 20); the new step R-1 uses the free letter
   R. Tree A's Legend lists `M-1` on its own row (line 17). The cause was
   template and skill text that is now different, and the case did not
   occur again in the second run.
   Changed after the final review: the prefix of a new step is also never
   the letter of the plan's decisions, which is `A` on tree A; a carried
   step keeps its ID, as before (SKILL.md lines 645 to 648 and
   execution-plan.md line 32 at `3cf81fe`).
   Third run: the Legend follows the rule. It has Step rows for `C-n`, `H-n`
   and `I-n`, the carried `M-1` on its own row (line 16), and `A-n` once,
   for decisions (line 17); it has no `Mn` row, because there is no
   milestone document. The two new steps, C-10 and H-8, take letters that the
   plan already uses for steps, so no new step uses `A`, `E`, `F` or `M`.
   Neither opened a new group, so the run did not have to choose a new
   letter, and the third run did not put the change itself to the test.
3. **Template braces left in a document.** Where: tree B execution plan of
   the first round, line 20, `hsdd/spec/{node-id}.md` in the Legend's
   open-question row. Tree A filled the same cell with
   `hsdd/spec/simple-login.md`. Cause: the cell held a slot
   (execution-plan.md line 24) while the comment said that every cell other
   than the code is fixed text (line 32), and the skill says that braces
   never appear in a document (SKILL.md lines 507 to 509).
   Changed in `ca24f7f`: the cell is fixed text, "Open questions in the spec
   of its node, under `hsdd/spec/`" (execution-plan.md line 24 at
   `ca24f7f`), and the comment names the cells that are slots (line 34).
   Second run: both plans hold the fixed text (tree A line 22, tree B line
   22). It did not occur again in the second run.
4. **No form for an unmet gate item whose phase is in progress.** Where:
   tree B progress report of the first round, line 31, "waits on the Web
   lane, which started it on Mon Oct 5". Cause: the gate row
   (`skills/hsdd-checkpoint/templates/progress.md` line 42) and its variants
   (lines 48 to 53) gave only "waits on {phase-id or OQ-id}" and "waits on
   {who or what}".
   Changed in `ca24f7f`: two variants, "☐ `{phase-id}`, in progress" and
   "☐ `{phase-id}`, not started" (progress.md lines 54 and 55 at `ca24f7f`).
   Second run: tree B's report reads "☐ `acme.web.console.2`, in progress"
   (line 31). It did not occur again in the second run.
5. **Sentences about the method in the execution plans.** Where: in the
   first round, tree A execution plan line 148, with weaker cases at lines
   125, 173, 265, 266, 497 and 499, and tree B execution plan line 161.
   Cause: the runs did not apply the rule "Add nothing about the method"
   (SKILL.md lines 514 to 520) to agenda options, external-track cells and
   waiver reasons. In tree B, defect 2 set it off.
   Changed: nothing. It is a defect of the run, and the skill already
   forbids it.
   Second run: it shows again in tree A (lines 148 and 159, and the weaker
   cases listed under check 2 of the second round), and did not show in the
   second run on tree B. On tree A both runs carried most of these sentences
   from the 2026-11-01 plan, which was written before v0.19, together with
   the decisions, tracks and waivers that hold them. The rule "Use these
   words" says that it applies also when an older document uses other words
   (SKILL.md line 545); the rule "Add nothing about the method" says nothing
   of the kind for text that a plan carries forward. Whether to add such a
   sentence is for the owner.
   Changed after the final review: the rule "Add nothing about the method"
   ends, in both skills and in the specification, with "This holds for text
   that you carry from an older document too. Write a carried decision,
   track, waiver or guardrail again without such sentences, and keep its
   ID." (SKILL.md lines 522 to 530 at `3cf81fe`.)
   Third run: it shows again in tree A's plan. Four sentences explain the
   method, and all four are carried from the 2026-11-01 plan: line 127
   ("the next checkpoint routes the retirement"), line 266 ("historical
   documents are not rewritten"), line 267 ("outside the chain rules") and
   line 500 ("enters the tree through an intake, and the deployment campaign
   it opens is the first whose gate can include launch"). Weaker cases are
   lines 150, 235 and 502, also carried, and line 34 ("All 16 keep their
   IDs"), which is new. Check 2 of the third round quotes each. The two
   strongest cases of the second run (its lines 148 and 159) and its three
   mentions of a skill by name (lines 128, 197 and 495) did not show in the
   third run. Where the run changed carried
   text, it removed the skill's name (`hsdd-intake` in E-1 and E-3) and kept
   the sentence around it. The case is not fixed.
6. **The plan and the new milestone document number the weeks
   differently.** Where: tree B, first round. The plan's Timeline (lines 292
   to 295) counts weeks from the old milestone document (Week 4 is Oct 12,
   Week 7 is Nov 2). The new milestone document counts from the week of its
   own date (week 3 is Oct 19 to 23, week 5 is Nov 2 to 6). So "week 5" is
   Oct 19 in one document and Nov 2 in the other, while the dates agree.
   Cause: the milestone skill defines week 1 for the milestone document only
   (`skills/hsdd-milestone/SKILL.md` lines 254 and 255); the checkpoint
   skill said only that the Timeline's dates agree with the milestone
   document (SKILL.md line 640), and the plan's `{week}` slot
   (execution-plan.md line 149) had no stated start. Tree A's plan wrote
   dates in the week column (`Mon 2026-11-09`).
   Changed in `ca24f7f`: the Timeline's week numbers are the ones of the
   milestone document, and with no milestone document week 1 is the week
   that holds the plan's Date (SKILL.md lines 646 to 648 at `ca24f7f`).
   Second run: both plans follow the new rule. Tree B's Timeline numbers
   the weeks as the 2026-09-25 document does (Week 4 is Oct 12, lines 292
   to 295), and tree A's starts at week 1 on 2026-11-02, the week that holds
   its Date (lines 503 to 505). The clash of the first round came from the
   re-baseline that ran right after the checkpoint: the new milestone
   document starts its week 1 at its own date. The new rule does not remove
   that clash before the next checkpoint, and the milestone run was not
   repeated, so the second round could not show it either way.
7. **Blocker items outside their form.** Where: in the first round, tree B
   progress report lines 68 to 70 add a second sentence after each bold
   blocker. Tree A progress report lines 88 and 90 write "Blocks nothing
   technically", and line 87 "Blocks any milestone document that a
   stakeholder can rely on"; lines 87, 88, 90 and 91 write "Fix: steps" for
   several steps. Cause: the runs wrote more than the note's one sentence
   and listed items that block nothing (run); the template line
   (progress.md line 77) had the singular "Fix: step {step-id}" and no form
   for a blocker that blocks a milestone (template, small).
   Changed in `ca24f7f`: the line takes milestones ("Blocks {phase-ids,
   step-ids or milestones}"), an item for several steps ends with "Fix:
   steps {step-ids}", and a problem that blocks no phase, no step and no
   milestone is a finding, not a blocker (progress.md lines 87 to 91 at
   `ca24f7f`). The second sentences were not changed: a defect of the run,
   and the note already limits the blocker to one sentence.
   Second run: did not show in the second run. Tree B's two blockers (lines
   69 and 70) are one sentence each and use the new forms; tree A's three
   blockers (lines 87 to 89) each block steps, and none blocks nothing. A
   small difference remains: tree A lines 88 and 89 add a clause after the
   ids ("Blocks M-1, whose gates would rest on them.").
   Third run (tree A only): the three blockers are one sentence each, in
   the fixed forms (progress report lines 86 to 88), with no clause after
   the ids. Blocker 3 blocks "I-1 and the Entry of Sync A" (line 88), and an
   Entry is not a phase, a step or a milestone. Small, and of the run.
8. **A fixed phrase reworded.** Where: tree B execution plan of the first
   round, lines 126 and 127, "can run" in place of the fixed "can start" of
   the Unblocks line (execution-plan.md line 95).
   Changed: nothing. It is a defect of the run, and the skill already
   forbids it.
   Second run: "can run" did not show in the second run, but both plans add
   a condition after "can start": tree A lines 222 and 223 ("C-1 can start
   after C-5", "can start as the decisions ... allow"), and tree B line 126
   ("B-1 can start once G-2 and C-5 are done"). In each case the step waits
   on the sync and also on another step, and the Unblocks line
   (execution-plan.md line 97 at `ca24f7f`) has no place for the second
   wait. A small template gap.
   Changed after the final review: the Unblocks line keeps its form, and a
   comment under it says that a step that also waits on another step is
   not listed there, because its Depends cell names the sync and that
   step. The Sync sections rule of `hsdd-checkpoint` says the same. The
   plan graph draws an arrow from the sync to every step id in the line,
   so the condition drew a false arrow on both second-round plans
   (SKILL.md lines 635 to 637 and execution-plan.md line 100 at `3cf81fe`).
   Third run: the one Unblocks line, "**Owner:** C-6, C-7, H-1, H-3, H-4 and
   H-7 can start." (line 224), has the fixed form and no condition, and each
   step it lists depends on Sync A alone. The three steps that wait on Sync
   A and on another step are left out, and their Depends cells name both:
   C-1 "Sync A, C-5" (line 232), I-1 "Sync A, H-2, C-7" (line 258) and M-1
   "Sync A, H-1, H-3" (line 259). The plan graph draws those second waits as
   their own arrows (lines 81 to 89), and none of its arrows is false. The
   cause was a gap in the template that a comment now fills, and the case
   did not occur in the third run. Tree B, where the second run showed it
   too, was not run again.
9. **New in the second round: two baseline items for one repository.**
   Where: tree A progress report lines 7 and 8, and tree A execution plan
   lines 6 and 7, list `meeting-rooms/hsdd@a029273` and
   `meeting-rooms@a029273`. There is one repository; `meeting-rooms/hsdd` is
   a directory in it. The first run and the atlas list one item. Cause: the
   skill asks for "the spec repo and every implementation repo, each with
   its SHA" (SKILL.md lines 79 and 80, and step 1, lines 119 and 120), both
   templates show two items (progress.md lines 7 and 8, execution-plan.md
   lines 6 and 7), and the 2026-11-01 report names a spec repo and an
   implementation repo for the same repository. Nothing says that when
   `hsdd/` is a plain directory of the one repository, that repository is
   one item. A gap of the skill and the templates, small.
   Changed after the final review: the chain rules and step 1 of
   `hsdd-checkpoint` say that a project whose `hsdd/` is a plain directory
   of its one repository has one baseline, and the header comment of both
   templates gives that variant: `Repo baselines` has one item (SKILL.md
   lines 82 and 83 and lines 125 and 126, progress.md line 15 and
   execution-plan.md line 12 at `3cf81fe`).
   Third run: both documents list one item, `meeting-rooms@a029273` (branch
   `main`), in progress report line 7 and execution plan line 6, as the
   atlas does. The cause was skill and template text that is now different,
   and the case did not occur in the third run. The first run also wrote one
   item, before any change, so one run cannot show how much the change did.

## 5. Observations that are not defects

- **Velocity reads "not measured" and "none" on tree A** (first round,
  progress report lines 22 and 75 to 77). Agents did all the work in tree
  A, so there are no mandays and no rate. The template had no form for a
  lane with no rate (progress.md lines 33 and 70). The cells were clear and
  the extraction read them. Changed in `ca24f7f`: two variants, "{lane}: not
  measured" for the Observed rate row and a Velocity row with "not
  measured" in its last three cells (progress.md lines 38 to 40 and 81 to
  83 at `ca24f7f`). The second run writes both forms exactly (lines 23 and
  76 to 78).
- **Tree B's execution plan shrank far less than its progress report**
  (first round 8.0 % against 34.4 %; second round 6.4 % against 37.5 %).
  Where the first plan's words are (`wc -w` per section): the Legend 275,
  nearly all of it template fixed text (ten code rows and the three lines
  of "How a step is run"), where the control had a 54-word Operating model;
  the step details 577, of which 204 are prompts (eleven blocks, one per
  step, as required); the step tables 360 (required); Sync A 214 (four
  decisions with their options, required). The trial plan also has 274
  table pipes against 208. Without pipes, Mermaid and prompts, the first
  trial plan has 1403 words against the control's 1721, 18 % fewer. Text
  that the rules should have prevented is small: the F-13 waiver reason
  (about 25 words) and the lines after the prompts of B-1 and F-1, "Then
  build the phase from ..." (about 30 words), for which the step-detail
  form has no place. The second plan has one more Legend row (`F-1` on its
  own row, and R-n). Acceptable. The control plan of tree B was already
  short, and the Legend is a fixed cost of about 200 words that a small plan
  feels most. If small plans must be shorter, the Legend (execution-plan.md
  lines 15 to 39) is where the words are.
- **Tree B's milestone document has no finding line in its change log and
  no decision line in its gates.** Acceptable. The decision line is only for
  a decision of the project's own organisation that a phase in a gate waits
  on; the only phase that waits on a question is `acme.api.3`, its question
  is external, and it stands in no gate. The finding line is written once
  per finding, and the run recorded none. Changed in `ca24f7f`: the
  template's comment says that the finding line is written only when the
  run found a problem that it does not fix (milestones.md line 80 at
  `ca24f7f`). The document of the first round already agrees with it.
- **Braces in tree A's prompts.** `{A-1's date from Sync A}`, `{the kept
  items}`, `{H-2's result}`, and `{date}`, `{merge}` and `{phase}` in Do
  lines. The run copied them from the 2026-11-01 plan; they are values that
  a person fills in after Sync A, not template slots. The second run has
  the same kind (`{the date of A-1}`, `{the result of H-2}` and the
  others). Acceptable, but a script that finds template residue by its
  braces would report them. The third run has none: its prompts say that
  the owner writes the answer below the prompt's own line before running
  it (C-1, line 277; I-1, line 481).
- **Conditional steps and steps with two prompts.** In the first round,
  tree A's C-6 has two prompts, and C-6 and C-7 start with a sentence that
  says when to run them (lines 302 and 318). The second run puts each
  condition into the prompt or the Validate line instead (lines 315, 322,
  325 and 477) and both C-6 prompts into one code block (lines 310 to 312).
  In both rounds, tree B's B-1 and F-1 have a line after the prompt. The
  third run goes back to the form of the first: C-6 has two prompts (lines
  306 to 316), and C-6 and C-7 open with a sentence that says when to run
  them (lines 304 and 322). The step-detail form (execution-plan.md lines
  117 to 125) has one prompt and no place for a condition. Left for the
  owner.
- **Tree B's plan links the superseded milestone document.** Its Legend row
  for `Mn` links `2026-09-25-milestones.md`, which the milestone run replaced
  right after. The second plan does the same (line 21). The next
  checkpoint links the new document. Acceptable.
- **The severity cell of the findings row.** The template wrote `High`
  (progress.md line 85), which the notation makes fixed text. Every run
  wrote Medium and Low where they apply, so no run was misled. Changed in
  `ca24f7f`: a slot, `{severity}`, with its values in a comment
  (progress.md lines 97 and 99 at `ca24f7f`).
- **The Why line of a human step** (execution-plan.md line 129) ends with the
  finding ids and no full stop; the runs of all three rounds put a full
  stop after them. Acceptable.
- **Second round: two prompts in tree B's plan are sentences** (C-8 at line
  190 and G-2 at line 200), not the template's `/{skill} {arguments}` form.
  A defect of the run, small.
- **Second round: tree A's agenda questions carry the finding ids after the
  bold question**, for example "**A-1 · When does profile-api@v1 sunset?**
  (F-1)" (line 123). The line's form has no such text. A defect of the run,
  small; the 2026-11-01 plan has the same form. The third run does the same
  in nine of its eleven questions (A-1 at line 125).
- **Second round: tree A's Timeline opens with an empty week.** Week 1 is
  2026-11-02, a week that had ended when the plan was dated on Sunday
  2026-11-08, and every cell of that row reads "none" (line 503). This
  follows the new rule. A plan dated on a weekend gets an empty first row.
  Acceptable. The third run puts H-8, which schedules Sync A, in week 1
  (line 508), so its first row is not empty.
- **The atlas script's warning becomes a finding and a step in every tree A
  run.** The script warns that it could not read the `### Decisions`
  sections of `hsdd/spec/simple-login.backend.md` (line 122) and
  `hsdd/spec/simple-login.web.md` (line 95) as phases, and still counts all
  21. Each trial run on tree A recorded this as a finding (F-25 in the
  first run, F-24 in the second, F-26 in the third) and planned step C-10,
  in which the owner decides whether the two headings change. The script
  takes any third-level heading under `## Phase Plan` that has a list
  under it for a phase section, and its warning ends "add the phase from
  it" (`skills/hsdd-checkpoint/scripts/extract-plan.mjs` lines 361 to 374
  at `3cf81fe`). The tutorial's specs hold these sections there, while
  `hsdd-spec` gives a node's decisions a `## Decisions` section of its own
  (`skills/hsdd-spec/SKILL.md` line 583). Whether the tutorial's specs or
  the script's warning should change is for the owner. The earlier versions
  of this report did not mention it; it does not change any check.

## 6. What the trials did not show

- One model only (Sonnet).
- For the trial, three runs of tree A's checkpoint, two of tree B's and one
  milestone run; one run of each control. That is too few to measure how
  much two runs of the same skill differ, and the three tree A runs used
  three versions of the skills. Some differences above, such as which
  findings each run found, may come from that and not from the version.
- The milestone run was not repeated with the skills of `ca24f7f` or
  `3cf81fe`, and tree B's checkpoint not with those of `3cf81fe`. So no run
  has shown the changes of the final review on tree B, where the second run
  wrote a condition after "can start" and the first run had a carried step
  whose prefix is `F`.
- No new step in the third run needed a new prefix letter, so the rule that
  a new prefix is never the letter of the plan's decisions was not put to
  the test.
- No first report and no first plan, so neither `- **Supersedes:** none` nor
  "cannot be checked before the second report" was written.
- No first milestone document, only a re-baseline, and no re-baseline whose
  dates hold. No sealed milestone document and no seal during a run.
- No project with several repositories, no submodule profile, no scoped
  mode and no upgrade run.
- No `hsdd/summary/`, so the checkpoint page, its step and the
  `Stale summaries` line were not exercised.
- No claimed phase, no dropped phase and no retro phase; `Left out of the
  rate` was 0 on both trees.
- No phase that can start but has not started, so the new "not started"
  variant was not exercised.
- No decision line in a gate, and no guardrail proposal that a sync accepted
  or rejected.
- The gates of tree A were not run.
- The closing reports of the runs were not kept, so the rule that a
  checkpoint's closing report names the need for new dates first, and the
  cautious readings that each run named, were not checked.
- The Mermaid diagrams were not looked at in a browser.
- Token cost and run time were not measured, only word counts. A word count
  measures length, not how easily a manager reads the document, and no
  reader from that audience read these documents.
