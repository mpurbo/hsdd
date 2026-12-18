# HSDD: Hierarchical Spec-Driven Development (v0.19 delta: readable management files)

> Delta specification. It changes how the four management files are
> written. The progress report, the execution plan and the milestone
> document are written from template files that hold their fixed wording,
> so a model writes only the parts that need judgement. The atlas is
> written by a script, and no model writes any part of it. The header of
> each file is a list. A generated document says that a phase "waits on" an
> open question, and no longer uses the older word for it (chapter 7).
> Every script that reads these files reads the v0.18 form and the v0.19
> form, and an upgrade rewrites no existing document. Read it against v0.10.2,
> v0.11.0, v0.12.0, v0.13.1, v0.14.0, v0.15.2, v0.17.0 and v0.18.0; only
> the changes are stated here. Everything in those documents not touched
> below still stands.

**Version:** 0.19.0
**Status:** For review
**Date:** 2026-12-17
**Owner:** Purbo Mohamad
**Drafted from:** the owner's review of 2026-12-17 of a generated progress
report, execution plan, milestone document and atlas; his direction of the
same day (a template per document, with the text that is the same in every
document fixed, and the templates confirmed by him before they are built);
the four drafts in `review/2026-12-17-management-templates/`, which he
confirmed on 2026-12-17, before the changes that §10.2 lists; his words "Let's render atlas by
script"; his ruling on one word (§1.1); and the design record
`docs/superpowers/specs/2026-12-17-readable-management-files-design.md`,
whose rulings and calls chapter 10 separates. This document is written
before the build. Where the build states a rule more exactly than this
document, chapter 10 gains a line. No project has used the templates or the
script yet. This document and the eight named above are the whole input for
implementing the release.
**Supersedes (in part):** v0.10.0 §7.1 (the marker of a phase that waits on
an open question), §8.2 (one label of a `request` entry), §12.2 (the form
of a header; the stamp of the atlas), §12.3 to §12.6 (the shape of each
management file), §12.7 (who writes the atlas; the name of the section for
phases that wait on an external answer), §13.3 (one label and one message
of the plan page), §13.4 (the forms that the extraction reads), §14.1 (one
path added), §15.1 (rows added), §15.3 (the exceptions of §9.2 here),
chapter 18 (rows added) and chapter 19 (terms added); v0.11.0 §12.1 (one
row of `hsdd-phase-plan`'s unattended table, reworded); v0.12.0 §4.7 (where
the `Sealed` line goes in a list header); v0.14.0 §3.5 and §16.2 (the
management files get rules for their reader) and §6.3 (one sentence,
reworded). All other provisions are unchanged.

---

## 1. What 0.19 Changes and Why

### 1.1 The problem

The owner read a generated progress report, execution plan, milestone
document and atlas on 2026-12-17 and found four problems:

1. **The header runs together.** It is a run of `**Field:** value` lines,
   and a Markdown renderer joins them into one paragraph.
2. **The documents explain the method to a reader who knows it.** A
   milestone document opened with "A milestone is something a stakeholder
   can watch work", then said who ticks a gate and how a campaign is
   sealed. An execution plan said which team owns the nodes and where a
   prompt is run.
3. **Sentences are compressed, or are not what a person would say.** One
   document said "one writer per rhythm". A section was named "Operating
   model preamble". A document said "This skill writes the gates".
4. **Text that is the same in every document is written again by the model
   at every run.** That costs output, and the wording differs from run to
   run.

The cause of 2 and 3 is in the skills. `hsdd-checkpoint` and
`hsdd-milestone` describe each document as a list of required sections in
instruction prose, and the model copies that prose into the document.
v0.14.0 gave five authoring skills a section on writing for the reader and
deferred these two skills, because nobody had complained about their
documents (v0.14.0 §16.2). Their reader has now complained.

The owner also ruled on one word. The documents say that a phase is
"contingent" on an open question. His ruling of 2026-12-17: "reading it is
fine, I just want the document generated (from now on) avoids that word."

### 1.2 What this release changes

- **The header is a list** (chapter 2): one field per item, so a renderer
  shows one field per line.
- **Three templates** (§3.1 to §3.3): one file for the progress report, one
  for the execution plan and one for the milestone document. A template
  holds the fixed text, which the owner confirmed in draft (§10.2), a slot
  for each value that the tree gives, and a note for each part that the
  model writes.
- **The atlas is written by a script** (§3.4, chapter 5). It has no part
  that needs judgement, so no model writes any of it.
- **Rules for the written parts** (chapter 4): one section, the same in
  `hsdd-checkpoint` and `hsdd-milestone`, in the manner of v0.14.0's
  `## Writing for the Reader`.
- **Both forms are read** (chapter 6): each script that reads a management
  file or a phase plan reads the v0.18 form and the v0.19 form.
- **A phase "waits on" an open question** (chapter 7), in every document
  that is generated from this release on.

### 1.3 What it does not change

- **What a checkpoint finds.** The evidence pass of `hsdd-checkpoint`, the
  definition of done, the findings loop and every rule about when a
  document is superseded stay as they are.
- **Who writes the three documents.** No script writes the progress
  report, the execution plan or the milestone document. The model fills
  their templates.
- **Any existing document.** No management file, phase plan, earlier
  specification or past changelog entry is edited. The tutorials are the
  one exception: on the owner's request of 2026-12-18, their progress
  reports, execution plans and atlases are written again in the v0.19
  form, and every other tutorial file stays as recorded (§8.5). The
  scripts keep reading the forms those documents use.
- **Intake records, sweep records and seal plans.** Their headers are lists
  already.
- **Identifiers in the scripts**, and the schema of the plan model (§7.4).

### 1.4 Versions

The release is 0.19.0. Upgrading means reinstalling the fourteen skills,
copying one new script directory, and copying the changed script
directories again (§9.1). No existing artifact is rewritten.

### 1.5 Words used in this document

| Term | Meaning |
|------|---------|
| **Management file** | One of the four files under `hsdd/management/` that this release changes: the progress report, the execution plan, the milestone document and the atlas. |
| **Written document** | The progress report, the execution plan or the milestone document: a management file that a model writes from a template. |
| **Template** | A file in a skill's `templates/` directory that holds the shape of one written document. |
| **Fixed text, slot, written part, comment** | The four kinds of text in a template (chapter 3). |
| **v0.18 form, v0.19 form** | A management file or a phase plan as it was written before this release, and as it is written from this release on. |
| **Waiting phase** | A phase that must not start before an open question is answered (chapter 7). |

### 1.6 How to read this document

Chapters 2 to 9 are normative. Chapter 10 separates the owner's rulings
from the calls that he has not ruled on. **Must** and **never** are
requirements; **should** is a default. A section number without a version
prefix refers to this document; "v0.10.0 §n" reads that section's 0.10.2
text. This document has no acceptance chapter. A test is named where the
rule it holds is stated, and the trials are in section 10 of the design
record.

---

## 2. The Header of a Management File

### 2.1 The form

The header of a management file is the list that follows the title. Each
item holds one field: the field's name in bold with its colon, then the
value.

- No two fields share a line. A v0.18 header may join fields with ` · `.
- A field with several values holds them as a nested list, one value per
  item. `Repo baselines` is such a field, and so is the atlas's
  `Baselines`: one repository per item.
- The header ends at the first line that is neither a list item, nor an
  indented continuation of one, nor blank. In the atlas that line is the
  fixed line under the list (§3.4).

A header in the v0.18 form:

```markdown
**Date:** 2026-12-16
**Supersedes:** none (first checkpoint)
**Repo baselines:** `acme-api@a1b2c3d` (branch `main`) · `acme-web@d4e5f6a` (branch `main`)
```

The same header in the v0.19 form:

```markdown
- **Date:** 2026-12-16
- **Supersedes:** none
- **Repo baselines:**
  - `acme-api@a1b2c3d` (branch `main`)
  - `acme-web@d4e5f6a` (branch `main`)
```

### 2.2 The fields

| Management file | Fields, in order |
|-----------------|------------------|
| Progress report | `Date`, `Supersedes`, `Mode`, `Repo baselines`, `Companion docs`, and `Stale summaries` when `hsdd/summary/` exists |
| Execution plan | `Date`, `Supersedes`, `Repo baselines`, `Companion docs` |
| Milestone document | `Date`, `Campaign`, `Basis`, `Rate`, `Companion docs`, and `Supersedes` when the document replaces an older one |
| Atlas | `Generated`, `Baselines` |

Chapter 3 gives the form of each value.

### 2.3 The chain rules

The chain rules of v0.10.0 §12.2 are unchanged. Only the form of the
fields changes. `Supersedes` links the previous document of its kind by
exact filename, and reads `none` in the first document of a chain. A
document of an evidence pass carries `Repo baselines`. A milestone
document names its progress report in `Basis` and states no commit of its
own.

### 2.4 Documents written before v0.19

A management file written before v0.19 keeps its header as it is. That
header is valid, and no skill rewrites it: v0.10.0 §12.2 says that
historical documents are never rewritten. The chain integrity check of
`hsdd-checkpoint` accepts both forms, and a `Supersedes` item of a v0.19
document may link a v0.18 document.

One header may hold both forms. A seal adds `- **Sealed:** YYYY-MM-DD` as a
list item, also under a v0.18 header, where it stands after a blank line,
before the first `##` heading, as before this release. Every reader reads such a header
whole (§6.2).

### 2.5 The `Sealed` line

In a v0.19 header a seal adds `- **Sealed:** YYYY-MM-DD` as the last item
of the list, with no blank line before it. This holds for a checkpoint that
seals a milestone document and for `hsdd-seal` (§6.3).

---

## 3. The Document Shapes

Each written document has a template file:

| Document | Template file |
|----------|---------------|
| Progress report | `skills/hsdd-checkpoint/templates/progress.md` |
| Execution plan | `skills/hsdd-checkpoint/templates/execution-plan.md` |
| Milestone document | `skills/hsdd-milestone/templates/milestones.md` |

A template holds four kinds of text:

| In the template | What it is | In the document |
|-----------------|------------|-----------------|
| `{name}` | A slot: a value read from the tree, or from what the run read and counted. A slot that starts with `diagram:` is a Mermaid diagram of what the slot describes. | The value, and nothing around it. |
| `«write: ...»` | A written part. The note inside the marks gives its content and its limit. | The text that the model writes. The note and the marks are not copied. |
| `<!-- ... -->` | A comment. It gives another form of a line, or says when a line or a section is written. | Nothing. A comment is never copied. |
| Everything else | Fixed text. | The same text, word for word. |

The slot `{project}` is the id of the root node, in every document of this
chapter, the atlas included: `acme · Atlas`, not the name in the root
spec's title.

The block in each of §3.1 to §3.3 is the template, and the template file is
that block byte for byte with one newline at its end.
`test/management-text.test.mjs` holds each file equal to its block. The
fixed text is the owner's. A change to it is made here first and needs his
confirmation. §10.2 lists the changes made after he confirmed the drafts,
and §10.5 those of 2026-12-18, which he asked the author to decide for him.

The atlas has no template file. The block of §3.4 is the shape of what the
script of chapter 5 writes.

After each block, one list says what differs from v0.18 and a second list
says what was kept because a script reads it. The rules that decide the
content of a document are unchanged (v0.10.0 §12.3 to §12.7, v0.17.0
chapter 5). Each skill keeps the ones that a template cannot show (chapter
8).

### 3.1 Progress report

````markdown
# {project} · Progress report ({date})

- **Date:** {date}
- **Supersedes:** [{old-progress-file}]({old-progress-file})
- **Mode:** full
- **Repo baselines:**
  - `{repo}@{sha}` (branch `{branch}`)
  - `{repo}@{sha}` (branch `{branch}`)
- **Companion docs:** [{plan-file}]({plan-file}) · [atlas.md](atlas.md)
- **Stale summaries:** none

<!-- variants of the header lines
Supersedes, for the first report:                                   - **Supersedes:** none
Mode, for a scoped run:                                             - **Mode:** scoped to {commits or documents}. Every other number is carried from the previous report.
Repo baselines, for a project of one repository:                    one item
Repo baselines, for a repository that holds hsdd/ as a submodule:   - `{repo}@{sha}` (branch `{branch}`, `hsdd` at `{sha}`)
Stale summaries:                                                    written only when hsdd/summary/ exists
Stale summaries, when a page is stale:                              - **Stale summaries:** {pages}
-->

## Bottom line

«write: one sentence that a manager can repeat: where the project stands and
the main risk»

| | |
|---|---:|
| **Phases planned** | {planned} |
| **Phases done** | {done} ({percent} %) |
| **Phases remaining** | {remaining} |
| **Waiting on an external answer** | {count} |
| **Claimed, not verified** | {count} |
| **Dropped** | {count}: {phase-ids} |
| **Observed rate** | {lane}: {rate} PE per manday · {lane}: {rate} PE per manday |
| **Remaining effort** | {pe} PE |
| **Expected finish** | {date, or the reason there is no date} |
| **Grandfathered contracts** | {count} (previous: {count}) · set source: {source} |

<!-- variants
Observed rate, for a lane with no measured rate:   {lane}: not measured
-->

## Milestone gate status

| Milestone | Gate | Not met yet |
|---|---|---|
| M{n} · {name} ({target date}) | {met} / {total} | ☐ `{phase-id}`, waits on {phase-id or OQ-id} · ☐ `{phase-id}`, waits on {phase-id or OQ-id} |
| M{n} · {name} ({target date}) | {total} / {total}, reached | |

- **Late for two reports in a row:** {milestones, or none}
- **Dates need a new plan:** no

<!-- variants
No milestone document:                                      the section holds one line: No milestone document yet.
A phase that is in progress:                                ☐ `{phase-id}`, in progress
A phase that can start now:                                 ☐ `{phase-id}`, not started
An item that is not a phase:                                ☐ {item}, waits on {who or what}
Until two reports have evaluated this milestone document:   - **Late for two reports in a row:** cannot be checked before the second report.
The dates need a new plan:                                  - **Dates need a new plan:** yes. Run `hsdd-milestone`. Reason: {reason}
-->

## What is done

A phase is done when its verification document is merged to `{main-branch}` with a sign-off.

### {node-id}

| Phase | Tier | Verification document | Sign-off |
|---|---|---|---|
| `{phase-id}` {phase title} | {tier} | `{path}` | {person} |
| `{phase-id}` {phase title} | {tier} | claimed, no document | none |

## Velocity

| Lane | Phases done | PE done | Mandays | Observed rate | Rate used for planning |
|---|---:|---:|---:|---:|---:|
| {lane} | {count} | {pe} | {mandays} | {rate} | {rate} |

- **Left out of the rate:** {count} retro phases.
- «write: one item per reason that the rate may be wrong, one sentence each. No item when there is none.»

<!-- variants
A lane with no measured rate:    | {lane} | {count} | {pe} | not measured | not measured | not measured |
-->

## Blockers

1. **«write: the blocker, one sentence».** Blocks {phase-ids, step-ids or milestones}. Fix: step {step-id}.

<!-- most urgent first; when there is no blocker, the section holds one word: None.
For more than one step, the item ends with Fix: steps {step-ids}.
A problem that blocks no phase, no step and no milestone is a finding, not a blocker. -->

## Findings register

| ID | Severity | Area | Finding |
|---|---|---|---|
| F-{n} | {severity} | {area} | **«write: what is wrong, one short sentence».** «write: where it is and what it affects, one sentence» |

<!-- {severity}: High, Medium or Low -->

## Verdict

«write: at most three sentences. Is the way of working holding, and what is
the biggest threat to the dates.»

## Change log

- {date}: created.
````

What differs from v0.18 (v0.10.0 §12.3):

- **Header.** `Method` becomes `Mode`, and its value is `full` or
  `scoped to ...`. The repositories that the pass reviewed are the items of
  `Repo baselines`.
- **Bottom line.** The section opens with one sentence that has no label.
  Reports in the field label that sentence `**The one-sentence read:**`.
  The table has ten rows with fixed labels in a fixed order. The table
  below says what each row counts.
- **Milestone gate status.** The table has three columns and lists only
  the items that are not met. It has no Movement column, because the
  checkpoint page computes the movement from the previous report. The
  section ends with two fixed lines, one for each reason that the dates
  need a new plan.
- **What is done.** The section opens with one fixed sentence that states
  the rule. Each node has one table with fixed columns. A phase that is
  claimed and has no verification document is a row that says so.
- **Velocity.** One table, one row per lane. The calibrated rate is the
  column `Rate used for planning`. A reason that the rate may be wrong is
  written only when the run found one.
- **Blockers.** The section holds the one word `None.` when there is no
  blocker.
- **Verdict.** At most three sentences.

What each row of the Bottom line counts:

| Row | What it counts |
|-----|----------------|
| Phases planned | Every phase that is not dropped. |
| Phases done | The phases that meet the rule for done in step 3 of `hsdd-checkpoint`'s process. v0.18 calls this row code-complete. |
| Phases remaining | Planned minus done. It includes the phases that are in progress, waiting or claimed. |
| Waiting on an external answer | Of the remaining phases, those that wait on an open question that is marked `ext:` and is not resolved. |
| Claimed, not verified | Of the remaining phases, those that are reported done and do not meet the rule for done. |
| Dropped | The number and the ids of the dropped phases. They are in no other row. |
| Observed rate, Remaining effort, Expected finish, Grandfathered contracts | The rules of v0.18 for the observed velocity per lane, the calibrated remaining effort, the calendar outlook and the grandfathered-contracts row, unchanged. The rate stays in PE per manday. At the upgrade run, the Grandfathered contracts row gives `none` as its previous count. |

What was kept, because the checkpoint page reads it:

- The headings `Bottom line`, `Milestone gate status`, `What is done`,
  `Velocity`, `Blockers`, `Findings register` and `Verdict`.
- The Bottom line table as the first table of its section, with the label
  in the first column and the value in the second.
- In the gate status table: the milestone cell `M{n} · {name} ({date})`,
  the gate cell `{met} / {total}`, the word `reached`, and each unmet item
  after a `☐` in the last column.
- The Blockers as a numbered list, each item with a bold first sentence.
- The Findings register with the columns `ID`, `Severity`, `Area` and
  `Finding`, each finding with a bold first sentence. The register has no
  column for the plan step: the step cites its finding (§3.2).

### 3.2 Execution plan

````markdown
# {project} · Execution plan ({date})

- **Date:** {date}
- **Supersedes:** [{old-plan-file}]({old-plan-file})
- **Repo baselines:**
  - `{repo}@{sha}` (branch `{branch}`)
  - `{repo}@{sha}` (branch `{branch}`)
- **Companion docs:** [{progress-file}]({progress-file}) · [atlas.md](atlas.md)

<!-- variants of the header lines
Supersedes, for the first plan:                                     - **Supersedes:** none
Repo baselines, for a project of one repository:                    one item
Repo baselines, for a repository that holds hsdd/ as a submodule:   - `{repo}@{sha}` (branch `{branch}`, `hsdd` at `{sha}`)
-->

## Legend

| Code | Name | Meaning | Defined in |
|---|---|---|---|
| {prefix}-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "{group name}" |
| D-n | Decision | A question that a sync must answer. | The Agenda of its sync section below |
| E-n | External track | An answer that the project waits for from outside the team. | [External tracks](#external-tracks) below |
| F-n | Finding | A problem that the checkpoint found. | Findings register in [{progress-file}]({progress-file}) |
| Mn | Milestone | A demo for stakeholders, with the phases it needs. | [{milestones-file}]({milestones-file}) |
| OQn, OQ-Xn | Open question | A question that nobody has answered yet. | Open questions in the spec of its node, under `hsdd/spec/` |
| ADR-nnn | Architecture decision record | A decision that applies to several nodes. | `hsdd/adr/` |
| PE | Phase Equivalent | The size of one phase: about half a working day, with one review. | none, it is a unit |

<!-- the Code table
A row is written only for a code that this plan uses.
Step: one row per prefix letter that the step tables use (S-n, C-n, H-n ...), with the name of its group.
A step carried from an older plan keeps its ID even when its prefix is a letter that the plan's decisions use, E, F or M. The row of that prefix then lists the IDs one by one (F-1), not as F-n.
Decision: the row shows the form that the plan's decisions have, D-n unless the previous plan uses another letter.
The letter n is written as it is: a code cell shows the form of the code, not one code.
Outside the code cells, the file names in the Finding row and the Milestone row and the group name in a Step row are slots, and every other cell is fixed text.
-->

How a step is run:

- 🤖 delegate: paste the prompt into a new agent session, then check its Validate line.
- 🤝 interactive: run the prompt with a person present. The person answers the agent's questions.
- 👤 human-only: a person does the work from the briefing. There is no prompt.

## Current state

«write: what changed since the previous plan, as a list. At most six items,
one sentence each, with the number where there is one. The first plan lists
the state instead of the changes. Nothing that a table or the graph below
already shows.»

- {done} of {planned} phases are done.
- «item»

## Ownership split

| | {lane} | {lane} |
|---|---|---|
| **Nodes** | {node-ids} | {node-ids} |
| **Contracts** | {contract-ids} | {contract-ids} |
| **External tracks** | {E-ids} | {E-ids} |

## Sync points

| Sync | When | Who | Agenda |
|---|---|---|---|
| Sync {id} | {date}, {minutes} min | {people} | «write: one line» |
| Weekly | {weekday} | everyone | review of the newest plan |

## Plan graph

{diagram: one node per sync and per batch of steps, drawn from the Depends
column and the Unblocks lines}

<!-- one section per sync that a step, a decision or a lane waits on -->

## Sync {id} · {name}, {date} (gating)

### Entry

- [ ] {step-id} is done.
- [ ] «write: what a person brings to the sync, one sentence»

### Agenda

**{D-id} · «write: the question, one sentence»**

- (a) «write: one option, one line»
- (b) «write: one option, one line»

**Lands in:** {artifact}

### Exit

- [ ] {D-id} is decided and written in {artifact}.

### Unblocks

- **{lane}:** {step-ids} can start.

<!-- a step that also waits on another step is not listed here: its Depends cell names this sync and that step -->

## Step tables

### {lane or group}

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| {step-id} | {owner} 🤖 | «write: one sentence that starts with a verb» | {step-ids or sync} | {F-ids} | ☐ |

### Waived

| Finding | Reason |
|---|---|
| {F-id} | «write: one sentence» |

<!-- Waived: left out when no finding is waived -->

## Step details

<!-- one block per step; the first form for 🤖 and 🤝, the second for 👤 -->

### {step-id} · {title} 🤖 ({owner})

**When:** «write: the condition under which the step runs, one sentence»

**Prompt:**

```
/{skill} {arguments}
```

**Validate:** «write: one thing a person can check, one sentence»

### {step-id} · {title} 👤 ({owner})

**When:** «write: the condition under which the step runs, one sentence»

**Why:** «write: one or two sentences» ({F-ids})

**Do:**

- [ ] «write: one action, with the file, branch or person it applies to»

**Done when:** «write: one thing a person can check, one sentence»

<!-- variants of a step detail
When:                                                 left out when the step runs as soon as its Depends cell is met
Prompt, for a step that needs more than one prompt:   one code block, one prompt on each line, in the order to run them
-->

## External tracks

| Track | Owner | Status | Waits on | When the answer arrives | Phases waiting |
|---|---|---|---|---|---|
| E-{n} | {owner} | {status} | {OQ-id}, {who answers} | «write: one sentence» | {phase-ids} |

<!-- when there is no external track, the section holds one word: None. -->

## Timeline

| Week | {lane} | {lane} |
|---|---|---|
| {week} ({date}) | {step-ids} | {step-ids} |

## Guardrails

1. {rule copied from the previous plan, same number}
2. Proposed: «write: one rule, one sentence, and the finding it comes from»

## Change log

- {date}: created by the checkpoint of {date}.
````

What differs from v0.18 (v0.10.0 §12.4):

- **Header.** The date field is `Date`. v0.10.0 §12.4 says "created
  date", and documents in the field use both `Date` and `Created`.
- **Legend.** It replaces the operating-model preamble. It holds a table
  of the codes that the plan uses (the code, its name, its meaning and
  where it is defined), then the three ways to run a step as a list. The
  plan no longer says who executes, which the Ownership split shows, or
  where a prompt is run.
- **Current state.** A list of at most six items, one sentence each. The
  first item is fixed.
- **Step tables and step details.** Each has one section: `## Step tables`
  with one `###` heading per lane or group, and `## Step details`. v0.10.0
  §12.4 also allows a detail block under its sync section, which the
  checkpoint page does not read. A detail block opens with a `When` line
  when the step does not run as soon as its Depends cell is met, and its
  code block may hold several prompts, one on each line.
- **Waived.** The second column of the table is `Reason`. The table is
  left out when no finding is waived.
- **External tracks.** The columns are fixed. The section holds the one
  word `None.` when there is no external track.
- **Guardrails.** A rule that this run proposes starts with `Proposed:`.

What was kept, because the checkpoint page reads it:

- The Ownership split as a table whose column headings are the lanes.
- The Sync points table, with the agenda in its last column.
- The heading of a sync section, `## Sync {id} · ...`, with the word
  `gating`, and its parts `Entry`, `Agenda`, `Exit` and `Unblocks`.
- A decision as a paragraph that starts with its bold id and question,
  followed by its options and a `**Lands in:**` line.
- The columns of a step table: `ID`, `Owner` with the sign of the run mode,
  `Action`, `Depends`, `Finding`, and the tick in the last column.
- `## Step details` with one `###` heading per step. A step for an agent
  has `**Prompt:**` with a code block and `**Validate:**`. A step for a
  person has the paragraphs `**Why:**`, `**Do:**` with a checklist, and
  `**Done when:**`.
- The External tracks table and the Timeline table, each the first table
  of its section.

### 3.3 Milestone document

````markdown
# {project} · Milestones ({date})

- **Date:** {date}
- **Campaign:** «write: the name of the campaign, one line»
- **Basis:** [{progress-file}]({progress-file})
- **Rate:** {rate} PE per manday, the rate used for planning in the Basis report
- **Companion docs:** [{plan-file}]({plan-file}) · [atlas.md](atlas.md)
- **Supersedes:** [{old-file}]({old-file})

<!-- variants of the header lines
Basis, when no progress report exists:            - **Basis:** none. No progress report exists yet.
Rate, when no rate was observed:                  - **Rate:** {rate} PE per manday, assumed from the phase plans
Rate, with more than one lane:                    - **Rate:** {lane} {rate}, {lane} {rate} PE per manday, the rate used for planning in the Basis report
Companion docs, when no checkpoint has run yet:   left out
Supersedes:                                       written only when the dates moved and this document replaces an older one
-->

## Launch window

- **Launch gate:** M1 to M{n}, {count} phases.
- **Slip tolerance:** {days} days. A milestone that misses its target by more than this is late.
- **Previous window:** base week {week} ({date}), in [{old-file}]({old-file}).
- **Why it moved:** «write: one or two sentences»

<!-- Previous window and Why it moved: written only in a document that has a Supersedes line -->

| Case | Week | Date | Assumes |
|---|---|---|---|
| Optimistic | {week} | {date} | «write: one sentence» |
| Base | {week} | {date} | «write: one sentence» |
| Pessimistic | {week} | {date} | «write: one sentence» |

## Milestones

A box is ticked when the verification document of its phase is merged to `{main-branch}`.

| Milestone | Target | Phases |
|---|---|---:|
| M1: {name} | week {week} ({date}) | {count} |
| M2: {name} | week {week} ({date}) | {count} |
| Waiting on an external answer | after its answer | {count} |
| **Total** | | **{count}** |

<!-- Waiting on an external answer: when no phase waits on an external answer, leave this row out. -->

<!-- one section per milestone -->

### M{n}: {name}

- **Target:** week {week} ({date})
- **Demo:** «write: what a stakeholder sees working, and where. One to three
  sentences. Example: "On staging, a merchant publishes a page through the
  API and opens the public link."»

**Gate:**

- [ ] `{phase-id}` {phase title}
- [ ] `{phase-id}` {phase title}
- [ ] {decision}: {owner} decides by {date}

<!-- the decision line: only for a decision of our own organisation that a
phase in this gate waits on. {decision} is the id of its open question and
the decision in a few words. The box is ticked when that question is
RESOLVED in its spec. -->

## Waiting on an external answer

These phases are outside the launch gate. Each one starts when its answer arrives.

| Phase | Waits on | Starts when | Estimate | What ships without it |
|---|---|---|---:|---|
| `{phase-id}` {phase title} | {OQ-id}, {who answers} | «write: one sentence» | {pe} PE | «write: one or two sentences» |

<!-- when no phase waits on an external answer, the section holds one word: None. -->

## Change log

- {date}: created from [{progress-file}]({progress-file}).
- {date}: finding, not fixed here: «write: one or two sentences». The next checkpoint takes it.

<!-- the first line, when no progress report exists:   - {date}: created from the phase plans.
the finding line is written only when the run found a problem that it does not fix. -->
````

What differs from v0.18 (v0.10.0 §12.5):

- **Header.** `Audience` and `Execution detail` are gone. The execution
  plan is linked in `Companion docs`. A `Rate` line says which rate the
  dates were computed from: the rate used for planning in the Basis report,
  or the rate that the phase plans assume.
- **Launch window.** It replaces `## How to read this`. It holds the launch
  gate with its count of phases, the slip tolerance, and the three launch
  cases as a table. A document that replaces an older one also states the
  previous window and why it moved.
- **Milestones.** One fixed sentence says when a box is ticked. One table
  lists the milestones with their targets and phase counts. A gate line
  carries the phase's title after its id. The overview diagram is no longer
  written, because the table shows the sequence.
- **Waiting on an external answer.** This is the new heading of the
  section for phases that wait on an external answer (§7.2). Its table has
  fixed columns: the entry criterion is the column `Starts when`, and the
  agreed fallback is the column `What ships without it`.
- **Tracking.** The section is gone. What it said about the method is in
  the user's guide (§8.5).

What was kept, because `hsdd-seal` and `hsdd-checkpoint` read it:

- The heading `## Milestones`, and inside it each gate item as a checkbox
  line that holds the id of its phase. `hsdd-seal` finds the gates this
  way.
- The `Sealed` line that a seal adds, which `hsdd-seal` reads, and the
  field `Basis`, which the chain integrity check of `hsdd-checkpoint`
  reads.
- The heading `## Change log`, where a seal appends its line.

### 3.4 Atlas

````markdown
# {project} · Atlas

- **Generated:** {date} by `hsdd-checkpoint`
- **Baselines:**
  - `{repo}@{sha}` (branch `{branch}`)
  - `{repo}@{sha}` (branch `{branch}`)
  - main branch: `{ref}@{sha}`

This file is generated. Do not edit it. To refresh it, run a checkpoint.

## The tree

{diagram: the nodes from the root down to the leaf-parents, each with its
status and its count of done phases}

| Node | Phases | Done | In progress | Planned | Waiting |
|---|---:|---:|---:|---:|---:|
| `{node-id}` | {count} | {count} | {count} | {count} | {count} |
| **Total** | **{count}** | **{count}** | **{count}** | **{count}** | **{count}** |

### {node-id}

| Phase | Status |
|---|---|
| `{phase-id}` {phase title} | planned |
| `{phase-id}` {phase title} | in progress |
| `{phase-id}` {phase title} | done |
| `{phase-id}` {phase title} | waits on {OQ-id} |

### Retired

- `{node-id}`

<!-- Retired: left out when no node is retired -->

## Contracts

{diagram: one node per subsystem, one arrow per contract from its producer to
each consumer}

| Contract | Status | Producer | Consumers |
|---|---|---|---|
| `{contract-id}@{version}` | {status} | `{node-id}` | `{node-ids}` |

### {parent-node-id}

{diagram: the contracts between the children of this node}

<!-- one detail diagram per parent node; a diagram that would have more than 20 nodes is not drawn, and a sentence says so -->

## ADR coverage

| ADR | Title | Governs |
|---|---|---|
| ADR-{nnn} | {title} | `{node-ids}`, `{contract-ids}` |
````

What differs from v0.18 (v0.10.0 §12.2 and §12.6):

- **A script writes the file** (chapter 5). No model writes or edits any
  part of it.
- **Header.** `Generated` gives the date. `Baselines` lists each
  repository and, as its last item, the main branch that the script read
  with its commit. The `Derived from` line is gone. One fixed line says
  that the file is generated and how to refresh it.
- **The summary table.** It has the columns `Node`, `Phases`, `Done`,
  `In progress`, `Planned` and `Waiting`, and a Total row. A v0.18 atlas
  has no fixed columns.
- **Phase status.** The words are `planned`, `in progress`, `done` and
  `waits on {OQ-id}` (§7.2). A dropped phase is listed as `dropped`.
- **ADR coverage.** The `Governs` column comes from each ADR's `affects`.
  The section has no diagram.

What was kept:

- The filename `hsdd/management/atlas.md`, with no date, and the rule that
  each checkpoint overwrites the file whole.
- The `Node` and `Done` columns of the summary table. The checkpoint page
  reads them, and in a v0.18 atlas also the `Live` and `Planned` columns.
  §6.2 says what it takes from the table of this section in their place.
- The three parts: the tree, the contracts and the ADR coverage.
- The rule for `done` (§5.4), the `Retired` list, and the marks
  `(as-built)` and `(promoted)` after a node's id.
- The limit of 20 nodes per diagram.

---

## 4. Writing Rules

### 4.1 Writing a Management File

The block below is the section, heading included. `hsdd-checkpoint` and
`hsdd-milestone` carry it without any change.

````markdown
## Writing a Management File

The reader is a manager or a developer of this project. They know the
project, its teams and HSDD, and they may read English as a second
language. They open the document to learn what changed, what is late and
what they must do next. They must understand each sentence on the first
reading.

Each document that you write has a template file. A template holds four
kinds of text:

- **A slot** is a name in braces: `{date}`, `{phase-id}`. You take its
  value from the tree, or from what you read and counted in this run. A
  slot that starts with `diagram:` is a Mermaid diagram of what the slot
  describes.
- **A written part** is a note in guillemets: `«write: one sentence»`. You
  write the text. The note says what the text holds and how long it may be.
- **A comment** is `<!-- ... -->`. It gives another form of a line, or says
  when a line or a section is written.
- **Fixed text** is everything else: each heading, label, table header and
  sentence.

Rules:

- **Copy fixed text word for word.** A person approved this wording once,
  so that no run has to write it again, and scripts find a section by its
  heading and a column by its label. Add no heading, no header field, no
  column and no label of your own. A fact that has no place in the
  template goes where the template takes free text: the Findings register
  of a progress report, the Current state list of an execution plan, the
  change log of a milestone document.
- **Fill a slot with its value and nothing else.** The braces, the
  guillemets, the notes and the comments of a template never appear in a
  document. Write each header item, and each item of a list under it, on
  one line, however long it is. A row, a list item or a section that holds
  a slot is written once for each thing it stands for: each repository,
  each phase, each milestone. When a section has nothing to hold, a comment
  or a note says what to write. When neither covers the case, keep the
  heading and write the one word `None.` under it.
- **Add nothing about the method.** Do not define a milestone, a gate, a
  phase or any other word of HSDD. Do not say which skill writes, ticks or
  seals what. Do not say how the document was made, or who or what made
  it. The reader knows the method, and the fixed text already holds the
  little that a document says about it. The instructions around this
  section are written for you: copy none of their sentences into a
  document, in their words or in your own. This holds for text that you
  carry from an older document too. Write a carried decision, track,
  waiver or guardrail again without such sentences, and keep its ID.
- **State a fact once, and only a fact the reader lacks.** No sentence
  repeats a header field, a table, a diagram or another section. No
  sentence states what the conventions or a spec already hold: which team
  owns a node, which teams are outside the project, where a prompt is run.
  Test each sentence: does a developer of this project learn something
  from it? Delete a sentence that fails the test.
- **Keep a written part inside its note.** "One sentence" means one
  sentence, and "at most six items" means six or fewer, because the limit
  is what keeps the document short enough to be read. Write full
  sentences, in the words a developer writes in a ticket. Name who acts
  and what they do: "The billing team answers OQ-B3 by 14 January", never
  "OQ-B3 pending". A phrase that drops its subject or its verb to save
  words costs the reader a second reading.
- **Use these words.** They are the words of the templates, and one thing
  has one name in every document.
  - A phase or a step that cannot start before something else **waits on**
    it: "`acme.web.checkout.4` waits on OQ-B3", "S-4 waits on Sync A".
  - A check that needs a record that does not exist yet **cannot be
    checked**, and the sentence says until when: "cannot be checked before
    the second report".
  - Dates that no longer hold **need a new plan**: "the dates need a new
    plan". The instructions call that operation a re-baseline. A document
    does not.

  Write these words also when a phase plan or an older document uses
  another word for the same thing.

Before, the `Current state` of an execution plan:

> One web team owns every node in this tree (single-team in
> `hsdd/conventions.md`), and the acme billing team is external. The
> checkpoint counted 3 of 37 phases as done. Work runs in two lanes with
> the same people: the first lane merges the evidence of the retro phases,
> then the second lane builds the other phases. OQ-B3 unanswered, checkout
> blocked.

After:

> - 3 of 37 phases are done.
> - The billing team has not answered OQ-B3, so `acme.web.checkout.4` waits
>   on it.

The teams are gone because the conventions hold them, and the lanes are
gone because the Ownership split and the plan graph show them. The count
no longer says who counted. The last item names who must answer and which
phase waits.
````

### 4.2 Where the section stands

`hsdd-checkpoint` carries the section directly before `## Document Shapes`,
and `hsdd-milestone` directly before its `## Document Shape` section. No
harness that HSDD installs on resolves an include between skills, so the
copies stay inline, as in v0.14.0 §3.1. `test/management-text.test.mjs`
holds both copies equal to the block of §4.1.

### 4.3 The gate

Each of the two skills carries this item in its quality gates:

```markdown
- [ ] Each document is its template: the fixed text word for word, every
      slot filled, every written part inside its note, no mark, note or
      comment of the template left, and nothing added about the method.
```

### 4.4 Where the rules do not apply

- The atlas. A script writes it (chapter 5).
- Intake records, sweep records and seal plans. This release does not
  touch them.
- A management file written before v0.19. It is a record.

v0.14.0 §3.5 lists the management documents among the places where
`## Writing for the Reader` does not apply. That still holds: the three
written documents follow the section of §4.1 instead.

---

## 5. The Atlas Script

### 5.1 Where it lives

The script is in `skills/hsdd-checkpoint/scripts/`, and the Setup of
`hsdd-checkpoint` copies that directory verbatim to
`hsdd/scripts/checkpoint/` (§8.1). This follows `hsdd-seal`, `hsdd-intake`
and `hsdd-jira`. `hsdd-summary` is not its home, because a project may run
checkpoints without `hsdd/summary/`.

- `atlas.mjs` is the command. The modules it uses are under `lib/`.
- `md.mjs` and `extract-plan.mjs` are copies of `hsdd-summary`'s files,
  byte for byte. `test/atlas-vendor.test.mjs` holds them equal, as
  `test/seal-vendor.test.mjs` does for `hsdd-seal`.
- The script uses Node's standard library and git. It makes no network
  call and has no other dependency.

### 5.2 The command

```
node hsdd/scripts/checkpoint/atlas.mjs --date YYYY-MM-DD [--repo PATH]... [--main-ref REF] [--out PATH]
```

- Run it from the directory that holds `hsdd/`, in an implementation
  repository, like the checkpoint itself. That directory may be below the
  top level of its git repository; the script takes the path prefix from
  git.
- `--date` is required and is a calendar date. It is the `Generated` date.
  Because the date is an argument, the same tree, repositories and date
  give the same bytes.
- `--repo` names one other implementation repository, once per repository.
  The working directory is always one.
- `--main-ref` names the ref to read in place of the one §5.3 finds.
- `--out` names the output file. The default is
  `hsdd/management/atlas.md`. The file is written whole.

| Exit code | When |
|-----------|------|
| 0 | The atlas was written. |
| 1 | An error of §5.6. The script prints one line and writes nothing. |
| 2 | The arguments cannot be read: `--date` is missing or is not a calendar date, an argument is unknown, or an option has no value. The script prints its usage line and writes nothing. |

A warning is printed to standard error and never changes the exit code.

### 5.3 What it reads

- **Nodes, phases, contracts and ADRs:** the plan model of `extractPlan`,
  which also holds the open questions that each phase waits on (§7.3) and
  what governs each node and phase.
- **Dropped phases:** the line `- **Status:** dropped` in a phase's record,
  read from the spec file as the scan of `hsdd-seal` reads it. The plan
  model does not hold it, and `extract-plan.mjs` stays byte for byte.
- **The main branch:** the branch that the conventions' `**Main line:**`
  names, `main` when the line is absent. The script reads `origin/{main}`
  of the spec repository when that ref exists, and the local `{main}`
  otherwise. It does not fetch. The skill tells the agent to fetch first.
- **Baselines:** for each repository, the short hash of `HEAD` and the
  branch name, or `(detached)` in place of the branch on a detached
  `HEAD`. The repositories are the one of the working directory, then the
  spec repository when `hsdd/` is a submodule, then each `--repo`. The last
  item states the main ref and its commit.
- **Verification documents:** the files `verify/{phase-id}.verification.md`
  in the tree of the main ref of the spec repository, read through git, and
  the same files in the working tree. The path is relative to `hsdd/`, so
  from the project root it is `hsdd/verify/...`. This holds whether or not
  `hsdd/` is a submodule, and wherever the project root sits in its git
  repository.
- **Started work:** a file `hsdd-context/{phase-id}.md` or
  `hsdd-context/{method}/{phase-id}.md`, and an entry for the phase under
  `openspec/changes/` that is not archived. The script looks for both in
  the project root and in each `--repo` directory. How an entry under
  `openspec/changes/` is matched to a phase id is left to the builder of
  the script, who takes the rule from `hsdd-config` and records it in a
  comment of the script and in its test.

### 5.4 The status of a phase

The first rule that matches gives the status:

1. `dropped`: the phase's record holds `- **Status:** dropped`.
2. `done`: the phase's verification document is in the main ref of the
   spec repository. The working tree does not count. This is the rule the
   atlas has in v0.18. Whether the sign-off names a person stays a matter
   for the progress report, so the atlas may count a phase done that the
   progress report lists as claimed.
3. `in progress`: the phase has started work (§5.3), or a verification
   document in the working tree that is not in the main ref.
4. `waits on {OQ-id}`: the phase waits on an open question (§7.3) that is
   not `RESOLVED` in its spec. This is the rule of `checks-plan.mjs`, with
   one addition: a question that no spec defines counts as not resolved, so
   the atlas still shows the wait.
5. `planned`: every other phase.

A dropped phase is listed in its node's table and is in no count. A phase
that waits on several open questions names each one.

### 5.5 What it writes

The document has the shape of §3.4.

- **The summary table** has one row per node that has a phase, and a
  Total row. `Phases` is the number of phases that are not dropped. No
  cell carries a warning sign.
- **A node section** (`### {node-id}`) follows for each node that has a
  phase, with one row per phase and its status.
- **Retired nodes** are in no diagram and no table. `### Retired` lists
  their ids, and is left out when no node is retired. A contract or ADR
  table leaves out the ids of retired nodes.
- **An as-built node** shows `(as-built)` after its id, and a promoted
  node `(promoted)`. The mark stands in the tree diagram and in the
  heading of the node's section, not in the summary table, whose `Node`
  cell holds the bare id.
- **Diagrams** are Mermaid flowcharts with a palette that is fixed inside
  the script: indigo for the root and for `external`, green for a node
  whose phases are all done, blue for every other node. No diagram has
  more than 20 nodes.
- **The tree diagram** goes from the root down to the leaf-parents, and
  each node shows its status and its count of done phases. When it would
  have more than 20 nodes, the script draws the root with its children,
  then one diagram per child that has children. A parent with more than 19
  children is drawn in groups of at most 19 children, in the order of the
  tree, each group in a diagram of its own that repeats the parent. The
  headings of those diagrams are `{parent-id} (1 of {n})`,
  `{parent-id} (2 of {n})` and so on, for the root as well.
- **The contract overview** has one node per child of the root, whether or
  not the child takes part in a contract, and one arrow per pair of
  producer and consumer, labelled with the ids of the contracts between
  them. When that is more than 20 nodes, it draws only the children that
  are an end of an arrow. A contract with no producer among the active
  nodes comes from a node `external`. A detail diagram follows for each
  parent node whose children exchange contracts, drawn the same way over
  its children, with no `external` node: only a contract whose producer and
  consumer are both under the children of that parent is drawn. A contract
  diagram that would still have more than 20 nodes is not drawn, and the
  document says so in a sentence that the script fixes: "The diagram is
  left out because it would have more than 20 nodes. The table lists every
  contract."
- **The colours of a tree diagram** are indigo for the root, green for a
  node whose phases are all done and blue for every other node. In a
  contract diagram every node is blue and `external` is indigo.
- **`## Contracts` and `## ADR coverage`** hold the one word `None.` when
  the tree has no contract or no ADR.

A golden file, `test/fixtures/atlas/expected.md`, fixes the layout that
this section leaves open.

### 5.6 Errors and warnings

In each of these cases the script prints one line that says what is
missing, exits with code 1 and writes nothing:

- Neither `origin/{main}` nor `{main}` is a commit, or `--main-ref` names a
  ref that is not one.
- `hsdd/spec/` does not exist or holds no root.
- A `--repo` path is not a directory.

Each entry that `extractPlan` reports as unparsed is printed as a warning,
and the atlas is still written.

### 5.7 What the skill does with it

`hsdd-checkpoint` fetches the main branch of the spec repository, runs the
command, and never edits the output. Something in the atlas that looks
wrong is a finding in the progress report, and its fix is in the tree. A
remark that a model used to add to the atlas, such as an ADR whose
`affects` and `Governed by` disagree, is a finding too.

---

## 6. Reading the Two Forms

### 6.1 The rule

Each script and each skill that reads a management file or a phase plan
reads the v0.18 form and the v0.19 form. No run converts a document from
one form to the other.

The scripts below work today, and the owner's rule is that a path that
works is left alone. Each change is therefore limited to reading a second
form, and each has a fixture in the v0.18 form that must still pass.

### 6.2 The checkpoint page

`extract-checkpoint.mjs` of `hsdd-summary` changes in four places:

- **Header fields.** A field is read from a list item (`- **Field:**
  value`) as well as from a paragraph line (`**Field:** value`). A nested
  list under a field with no value is that field's value, with the items
  joined by ` · `. A header that holds both forms is read whole (§2.4).
- **The atlas.** The summary table of §3.4 is read. When the table has no
  `Live` column, the count of live phases of a node is its `Phases` cell,
  and what remains is the number `Phases` minus `Done`, written as a
  string, or the empty string when either cell holds no number. When the
  table has a `Live` column, the extractor does what it
  does today: the live count is the `Live` cell, and what remains is the
  text of the `Planned` cell. The script of chapter 5 writes no warning
  sign in the `Done` cell, so the page shows no warning for an atlas that
  the script wrote.
- **Waivers.** The table is read with a `Reason` column as well as with a
  `Disposition` column.
- **Decision ids** (§10.5). A decision id is one or two capital letters, a
  hyphen and a number, such as `D-1` or `A-1`. An Agenda paragraph that
  starts with such an id in bold is a decision; before, only `D-n` was
  read. A plan that `hsdd-auto` started names its decisions by the letter
  of the sync, and a carried decision keeps its id (§8.1).

The extractor changes in these four places only. The templates keep
every other form it reads (chapter 3). These differences need no code:

- `Mode` for `Method`, and `Date` for `Created`. No script reads any of
  these fields by its name.
- The first sentence of the Bottom line without its label. The extractor
  already takes the first paragraph when no label is found.
- The gate status table without a Movement column and with the unmet
  items only.
- The Legend section, whose table has no `ID` column.

Two views of the checkpoint page change, because the v0.19 form shows
badly in them:

- **A decision's options.** A part of a decision's text whose lines all
  start with `- ` is shown as a list. Every other part is shown as a
  paragraph, as before.
- **A reached milestone with no items.** The gate status table lists only
  the unmet items, so a reached milestone has none. Its page says
  `Every gate item is met.` A milestone that is not reached and has no
  items shows its row of the table, as before.

No other view, check or schema changes, except the label and the message
of §7.2 and the decision ids. For the decision ids, `dependsRefs` in
`graph.mjs` reads an id in a Depends cell as a decision when an Agenda
defines it, and the schema of the checkpoint model takes the id of the
form above. A `D-n` id is read as before.

`test/management-forms.test.mjs` holds the fixture tree's progress report
and execution plan of 2026-10-02 in the v0.19 form, and compares the model
they give with the model of the same documents in the v0.18 form:

- It compares strictly everything that the template leaves to the
  document: ids, owners, lanes, ticks, finding links, severities,
  fractions, dates and waivers.
- Text that the template words itself cannot equal the v0.18 text: the
  heading of a sync and its Entry, Exit and Unblocks lines, a decision's
  options, a prompt, a `Why` line, the fixed rows and columns of the
  Ownership split, External tracks and Timeline, and the weekly sync
  point. The test compares such text by its ids, lanes and ticks. A v0.19
  step always shows its run mode, and the v0.18 fixture shows none for two
  steps, so the test leaves out their mode. It names each exclusion in one
  place, with the template text that causes it, and checks the v0.19 text
  as written.
- It proves that the checks of the checkpoint page and the plan graph give
  the same result for both forms, and that the v0.19 documents add no
  unparsed entry.

### 6.3 `hsdd-seal`

When the header of the milestone document is a list, `close.mjs` adds the
`Sealed` line directly after the last item of that list, with no blank
line before it (§2.5). The header is found as §2.1 defines it, so a line
that is not a list item after the list does not move the item. Under a v0.18 header it does what it does today.

### 6.4 The phase plan

`extract-plan.mjs` reads both markers of a waiting phase (§7.3).

### 6.5 The skills as readers

- `hsdd-checkpoint` reads the gate status of the previous progress report
  to see whether a milestone is late for two reports in a row. That report
  may be in the v0.18 form, which lists the met items too and may have a
  Movement column.
- `hsdd-checkpoint` ticks and seals a milestone document in either form,
  and never moves one to the v0.19 form.
- `hsdd-milestone` takes a progress report in either form as its Basis,
  and its new document may replace a v0.18 document.

### 6.6 Copies

`extract-plan.mjs` and `md.mjs` are the same bytes in `hsdd-summary`,
`hsdd-seal`, `hsdd-intake`, `hsdd-jira` and `hsdd-checkpoint`. A change is
made in `hsdd-summary`'s file and copied to the others, and the vendor
tests hold the copies equal.

---

## 7. The Word for a Phase That Waits

### 7.1 The replacement

The owner's ruling (§1.1) is about what a person reads in a generated
document. The replacement for "contingent" is "waits on": a phase waits on
an open question. A **waiting phase** is the short name for such a phase.

The table of open questions already has a `Waits on` column, which names
who answers the question. The two uses agree: the phase waits on the
question, and the question waits on the person or the team that answers
it.

A phase may wait on any open question. A phase waits on an external answer
when its question carries `ext:` in that column. Only those phases are in
the `Waiting on an external answer` section of a milestone document and in
the row of that name in a progress report. The atlas shows `waits on` for
every waiting phase.

### 7.2 What is written from this release on

| Where | v0.18 | v0.19 |
|-------|-------|-------|
| The Dependencies line of a phase | `contingent (OQ-B7)` | `waits on OQ-B7` |
| A `request` entry of the pending section | `contingent phases:` | `waiting phases:` |
| The status of a phase in the atlas | `contingent (OQ-id)` | `waits on {OQ-id}` |
| The section of a milestone document | `## Contingent tail` | `## Waiting on an external answer` |
| The row of a progress report's Bottom line | the "externally-contingent" count | `Waiting on an external answer` |
| The plan page, the label of a phase's open questions | "Contingent on" | "Waits on" |
| The plan page, the message of the check | "{phase} is contingent on {OQ-id} ({status})" | "{phase} waits on {OQ-id} ({status})" |
| Skill text | "a contingent phase" | "a phase that waits on an open question", or "a waiting phase" |
| Skill text | "a contingency" | "a wait" |

A phase that waits on several open questions names them after the one
`waits on`, separated by commas: `waits on OQ-B7, OQ-B9`.

The text of the skills changes because the model copies it into the
documents. The skills are `hsdd-phase-plan`, `hsdd-reconcile`,
`hsdd-config`, `hsdd-milestone`, `hsdd-checkpoint` and `hsdd-summary`
(chapter 8). `README.md`, the user's guide and the interactive guide follow
(§8.5). `hsdd-jira` already uses the label "Waits on".

v0.14.0 §6.3 ends with a sentence that `hsdd-phase-plan` carries. From
this release on it reads: "A phase that must not start before the answer
is still a waiting phase".

### 7.3 What is read

`extract-plan.mjs` takes the open questions that a phase waits on from
each line of the phase's record that holds one of these:

- the word `contingent`, in upper or lower case, as today;
- `waits on` directly followed by an open-question id.

Every open-question id on such a line is taken. Markup around the id (a
code span, bold or italic with `*`, a bracket) does not change the reading.
An id between underscores, such as `__OQ1__`, is not read. A sentence that
holds "waits on" with no open-question id directly after it marks nothing:
"the page waits on the API (see OQ2)" does not make the phase a waiting
phase.

A fixture phase in each form proves that both give the same model.

No script reads the label of a `request` entry. The tree reader of
`hsdd-auto` counts the top-level item of an entry and treats its sub-items
as rationale, so both labels give the same result. The skills that read
the label, `hsdd-reconcile` and `hsdd-config`, read both.

### 7.4 What keeps its name

Identifiers inside the scripts keep their names: the field `contingentOn`
of the plan model, the check id `contingent`, and the CSS role
`status-contingent`. No person reads them in a generated document, and the
schema of the plan model does not change.

Documents that exist keep the word: phase plans in existing trees, the
tutorials' recorded files other than the management files that §8.5
names, the specifications of earlier releases and past changelog entries.
No skill rewrites a marker in a phase plan that exists.

### 7.5 The sentences about older plans, and the guard

No `SKILL.md` holds the word, and there is no exception. A skill that
tells an agent how to read a phase plan must still say that an older plan
is written differently, and it says so without printing the old marker.

A skill that reads the Dependencies line of a phase carries this sentence
once:

```markdown
In a phase plan written before v0.19 another word stands before the id of
the open question. A Dependencies entry that names an open-question id is a
wait, whichever word stands before the id.
```

A skill that reads a `request` entry carries this sentence once:

```markdown
In a `request` entry written before v0.19 the sub-item that lists the
phases has another label. Read the sub-item that lists phase ids as
`waiting phases:`, whichever label it has.
```

These sentences are for an agent. The rule of the scripts is that of §7.3
and does not change.

A test fails when the word, or a word that starts with "contingen",
appears in any of these places:

- a `SKILL.md`;
- a template file under `skills/`;
- a string that a script prints into a document or a page. The test takes
  the names that §7.4 keeps and the pattern that reads the old marker
  (§7.3) out of the whole source of each script, and fails on any form of
  the word that is left, in a string or in a comment.

The guides may hold the word in one place, the note on upgrading from
0.18.0 (§8.5).

---

## 8. Skill Deltas

Each is a change to a skill's text. The chapter that states the rule is
named; this chapter says where the text goes. A sentence that another test
pins in a skill stays word for word.

### 8.1 `hsdd-checkpoint`

- **The Management Layer.** The line for the atlas says that the script
  writes it. The chain rules name the header fields as list items, and say
  that the header of an older document is valid and is never rewritten
  (§2.3, §2.4). They also say that a milestone document carries
  `Supersedes` only when it replaces an older one, that `Repo baselines`
  has one item when `hsdd/` is a plain directory of the project's one
  repository, and that a document is published when the run commits it at
  step 9, so that the later steps of the same run may complete it.
- **`## Setup (first run in a project)`**, a new section after
  `## Where This Runs, and What It Needs`, in the wording of `hsdd-seal`'s
  Setup: copy this skill's `scripts/` directory verbatim to
  `hsdd/scripts/checkpoint/`. That directory is in the skill's write
  scope, and the run that copies it commits it with its documents
  (step 9).
- **Process, step 1.** A project whose `hsdd/` is a plain directory of its
  one repository has one baseline.
- **Process, step 2.** The counts of open and closed intakes go in the
  closing report (step 8), not in a document.
- **Process, steps 3 and 4.** Each points at its template in place of
  "(shape below)".
- **Process, step 5.** Fetch the main branch of the spec repository. Run
  `node hsdd/scripts/checkpoint/atlas.mjs --date {YYYY-MM-DD}` with one
  `--repo {path}` for each other implementation repository. On an exit
  code other than 0, report the script's message and stop the run; the
  progress report and the plan then stay written and uncommitted, and the
  closing report says so. A warning that the script prints is a finding of
  the run, with its step in the plan. Never edit the output (§5.7).
- **Process, step 6.** The step writes the two fixed lines of the gate
  status section (§3.1), in the words of the template. With no milestone
  document, the section holds the one line that the template gives. When
  a tick seals the milestone document, the Bottom line sentence of the
  progress report says that the campaign closed, and the closing report
  recommends `hsdd-milestone`. The step names the two re-baseline triggers
  as `hsdd-milestone` does, the slip trigger and the scope trigger, and
  carries this sentence (§10.5): "The phase totals moved when the gates of
  the milestone document no longer hold the plan: a planned phase of a
  node that the gates name is in no gate, or a gate names a phase that is
  dropped."
- **`## Writing a Management File`**, the block of §4.1, directly before
  `## Document Shapes`.
- **`## Document Shapes`.** The section no longer lists the sections of a
  document. It opens with the paragraph below, then says that `{project}`
  is the id of the root node and that `{main-branch}` is the branch that
  step 1 names, and then keeps, for each document, only the rules that
  decide content and that the template cannot show.
  - Progress report: what each row of the Bottom line counts, as the table
    of §3.1 states it; the grandfathered-contracts row and its set source; that the gate status
    section is the record that the next report compares with; the velocity
    rule for retro phases (v0.17.0 chapter 5).
  - Execution plan: a row of the Legend table is written only for a code
    that the plan uses; a sync gets a section when a step, a decision or
    the start of a lane waits on it, and the weekly sync gets none; an
    Unblocks line lists only the steps that wait on nothing but the sync,
    and a step that also waits on another step is left out of the line and
    names both in its Depends cell; a decision is defined once, in the
    Agenda of its sync; an Action cell holds one sentence; every step has
    exactly one detail block; the plan graph is drawn from the tables, has
    at most 20 nodes and shows batches of steps, never single phases; an
    accepted guardrail keeps its number and is never deleted, a proposal
    that the sync accepted is copied without `Proposed:` under the next
    free number, and a rejected one is left out with a line in the Change
    log; a proposal has no number of its own until it is accepted, so the
    list is numbered in order, accepted rules first.
  - Atlas: the script writes it. The subsection keeps the status rules of
    §5.4 in short form and says that the script applies them. The stamp
    text of v0.18 is gone.
- **`## Document Shapes`, after the trials.** Three rules of the execution
  plan gain a sentence:
  - Decisions: a decision carried from the previous plan keeps its ID, and
    a new one takes the next free number in that plan's form, `D-n` in a
    first plan. When the previous plan names a decision by the letter of
    its sync (`A-n` in Sync A), a new decision takes the letter of its own
    sync.
  - Step tables: the prefix of a new step is never a letter that the
    Legend gives to another code, a letter that the plan's decisions use
    (`D` in a first plan), `E`, `F` or `M`; a carried step keeps its ID,
    and its Legend row lists the IDs one by one.
  - Timeline: its week numbers are those of the milestone document; with no
    milestone document, week 1 is the week that holds the plan's `Date`.
    The skill adds no sentence for the case after a re-baseline: a plan is
    not rewritten after it is published, so its week numbers stay those of
    the milestone document that was current when it was written, until the
    next checkpoint.
- **`## Document Shapes`, on 2026-12-18 (§10.5).** The Step details rule
  of the execution plan gains three sentences: a step that does not run as
  soon as its Depends cell is met opens its block with a `When` line, one
  sentence that states the condition; a condition is never written in the
  Unblocks line of a sync, in the Action cell or after the prompt; a step
  that needs more than one prompt holds them in one code block, one prompt
  on each line, in the order to run them.
- **Quality Gates.** The gate of §4.3 is added. The two gates for the
  atlas become one: "The atlas is the script's output, unedited." The gate
  on baselines and companion links names the header list.
- **Anti-Rationalization.** The row about patching last week's atlas
  answers: run the script.
- **Words.** Each use of the old word is replaced as §7.2 says, and the
  skill carries the first sentence of §7.5 once.

The opening paragraph of `## Document Shapes`:

```markdown
A document that you write has a template in this skill's `templates/`
directory. Read the template before you write. Copy the fixed text word for
word, fill each `{slot}`, write each `«write: ...»` part within its note,
and copy no comment. `## Writing a Management File` above gives the rules.
```

### 8.2 `hsdd-milestone`

- **Description.** The v0.18 name of the tail leaves it (§7.2).
  "Re-baseline" stays, as the name of the operation and in the triggers.
- **Opening, core principle, the note under When to Use, and the
  precondition note.** Each is rewritten in plain sentences, because the
  model copied their phrasing into documents (§1.1). The note on fewer than
  two gate records says that the check "cannot be checked before the second
  report".
- **When to Use.** The two triggers have one wording, the same two
  conditions as step 6 of `hsdd-checkpoint`: the slip trigger is a
  milestone late in two progress reports in a row, and the scope trigger
  is a change that moved the phase totals. When to Use carries the
  sentence of §8.1, step 6, that says when the phase totals moved, word for
  word. The opening names no trigger.
- **Process, step 2.** The source of the rate goes to the `Rate` line of
  the header (§3.3).
- **Process, step 5.** The step keeps its two rules: the `ext:` mark
  decides which phases leave the launch gate, and a phase that waits on a
  decision of the project's own organisation stays in the gate with an
  owner and a date. It names the section `Waiting on an external answer`,
  and carries the first sentence of §7.5.
- **Process, step 6.** A document that replaces an older one carries
  `Supersedes`, `Previous window` and `Why it moved` (§3.3).
- **Process, step 7**, a new step. The closing report is the reply to the
  user and is not part of the document. It says what the run wrote or
  changed, the missing plans when step 1 stopped, and each finding that it
  recorded. After a re-baseline it also says what changed, why and what
  was decided, and where that decision is written.
- **Findings This Skill Produces.** A finding is a line of the change log
  in the form the template gives.
- **`## Writing a Management File`**, the block of §4.1, directly before
  the `## Document Shape` section.
- **`## Document Shape`.** The section opens with the paragraph of §8.1,
  names `templates/milestones.md`, and keeps only the rules that the
  template cannot show.
- **Quality Gates and Anti-Rationalization.** The gate of §4.3 is added.
  The rows that name the tail, the `How to read this` section or the
  `Tracking` section follow the template.

### 8.3 The other skills

| Skill | Edit |
|-------|------|
| `hsdd-phase-plan` | The Dependencies marker and the label of a `request` entry (§7.2); "a wait" and "a waiting phase" in its rules, its checklist and its tables; the row of its unattended table reads "A wait on a question with no minted id"; the sentence of v0.14.0 §6.3 as §7.2 gives it; the section of a milestone document by its new name; both sentences of §7.5, once each. |
| `hsdd-reconcile` | The label of a `request` entry and "waiting phases" in its steps and its table (§7.2); the second sentence of §7.5 once. |
| `hsdd-config` | "waiting phases" in the reconcile check, the quality gate and the table (§7.2); the second sentence of §7.5 once. |
| `hsdd-summary` | "waiting phases" in the list of what the plan page checks (§7.2). |

`hsdd-seal`, `hsdd-auto`, `hsdd-intake` and `hsdd-jira` are searched for a
text that names a section or a header form that this release changes. A
text that tells an agent what to write gets the v0.19 name. A text that
tells an agent or a script what to read in an older document stays.

### 8.4 Scripts

| File | Change | Stated in |
|------|--------|-----------|
| `skills/hsdd-checkpoint/scripts/` (new) | The atlas script and its two vendored files | chapter 5 |
| `skills/hsdd-summary/scripts/extract-checkpoint.mjs` | List headers, the atlas table, the `Reason` column, decision ids | §6.2 |
| `skills/hsdd-summary/scripts/graph.mjs` and `checkpoint-model.schema.json` | Decision ids | §6.2 |
| `skills/hsdd-summary/scripts/views-checkpoint.mjs` | A decision's options as a list, and the gate of a reached milestone with no items | §6.2 |
| `skills/hsdd-summary/scripts/extract-plan.mjs` and its copies | The second marker | §7.3, §6.6 |
| `skills/hsdd-summary/scripts/checks-plan.mjs` | The message of the check | §7.2 |
| `skills/hsdd-summary/scripts/views-plan.mjs` | The label "Waits on" | §7.2 |
| `skills/hsdd-seal/scripts/lib/close.mjs` | The `Sealed` line in a list header | §6.3 |

### 8.5 The guides, the README and the changelog

- **`docs/users-guide.md`, the section on milestones.** A milestone
  document no longer explains the method, so the guide must. It states, in
  its own plain style: when a gate box is ticked and that the weekly
  checkpoint ticks it; the slip tolerance; what the three launch cases
  mean; the two reasons that the dates get a new plan; that a campaign is
  sealed when its last gate is ticked, and where the document then goes;
  and the section for phases that wait on an external answer.
- **`docs/users-guide.md`, the examples of a management file** use the
  list header.
- **`docs/users-guide.md`, a note "From 0.18.0 to 0.19.0".** It tells the
  reader to copy the checkpoint scripts once, and says that older
  documents and plans stay as they are and are read. It names both markers
  of a waiting phase and says that both are read. This note is the one
  place where the guides hold the old word.
- **`docs/guide/guide.js`:** the new words, and the list header wherever
  it shows a management file.
- **`README.md`:** the row of `hsdd-milestone` and the list of
  specifications.
- **`CHANGELOG.md`:** the entry for 0.19.0, with a note on upgrading from
  0.18.0.

The tutorials, on the owner's request of 2026-12-18 (§10.1):

- The progress reports, execution plans and atlases under
  `docs/tutorial/simple-login-update/` and `docs/tutorial/meeting-rooms/`
  are written again in the form of this release. Each dated document keeps
  its date, its IDs, its facts, its ticks and its links; only the form
  changes. The atlas of each tree is written by the atlas script, run
  inside this repository, so its Baselines item names this repository's
  commit.
- Everything else in the tutorials stays as recorded: the specs, the phase
  plans (which keep the older marker of a waiting phase), the intake
  records, the run's records and the process logs.

---

## 9. Compatibility and Upgrade

### 9.1 Upgrading to v0.19.0

Upgrading means reinstalling the fourteen skills, then copying scripts:

- Once: `hsdd-checkpoint`'s `scripts/` to `hsdd/scripts/checkpoint/`.
- As after any release, for each directory the project has:
  `hsdd/scripts/summary/`, `hsdd/scripts/seal/`, `hsdd/scripts/sweep/` and
  `hsdd/scripts/jira/`. Each holds a file that this release changes.

No existing artifact is rewritten. v0.10.0 §15.1's table gains these rows:

| Change | Effect on an existing project | Implemented in v0.19.0 by |
|--------|-------------------------------|---------------------------|
| The header as a list (chapter 2) | From the next management file. A document already written keeps its header and is read. | `hsdd-checkpoint`, `hsdd-milestone`, `hsdd-seal` |
| The three templates (§3.1 to §3.3) | From the next checkpoint and the next milestone run. The new document may supersede a document in the v0.18 form. | `hsdd-checkpoint`, `hsdd-milestone` |
| The atlas script (chapter 5) | The next checkpoint overwrites `atlas.md` with the script's output, after the one copy above. | `hsdd-checkpoint` |
| The rules for the written parts (chapter 4) | From the next written document. | `hsdd-checkpoint`, `hsdd-milestone` |
| Reading both forms (chapter 6) | None on a project's documents. The checkpoint page renders a chain that holds both forms. | `hsdd-summary`, `hsdd-seal` |
| "Waits on" (chapter 7) | A new phase and a new `request` entry carry the new marker and the new label. A phase plan that exists keeps its marker, and both are read. | `hsdd-phase-plan`, `hsdd-reconcile`, `hsdd-config`, `hsdd-summary` |

### 9.2 Artifact stability

v0.10.0 §15.3 freezes the formats for the 1.0 line: a later release may
not rename a field, change a heading or move a section. The management
documents, the phase record and the pending section are in the frozen set.
This release makes changes of that kind and states why each breaks
nothing. §15.3 reads with them as its exceptions.

| Change | Why it is safe |
|--------|----------------|
| The header of a management file is a list (chapter 2). | The field names stay, except the two below. The extractor of the checkpoint page and `hsdd-seal` read both forms, and a test reads a fixture in each form (§6.2, §6.3). |
| `Method` becomes `Mode`, and the plan's date field is `Date` (§3.1, §3.2). | No script reads any of these fields by its name. |
| The sections of the three written documents (§3.1 to §3.3): headings renamed, added or removed, and tables with fixed columns. | Every heading, column and form that a script reads is kept, and chapter 3 lists them after each template. |
| The atlas (§3.4): a new header, a summary table with fixed columns, new status words. | The checkpoint page reads the new table: it takes the live count of a node from `Phases` and computes what remains from `Phases` and `Done` (§6.2). No script reads the status words. |
| The marker of a waiting phase (§7.2). | `extract-plan.mjs` reads both markers and gives the same model (§7.3). The field `Dependencies` keeps its name. |
| The label `waiting phases:` of a `request` entry (§7.2). | No script reads the label, and the two skills that read it read both (§7.3). |

No document in the v0.18 form stops being conformant. The shapes of
chapter 3, the header form of chapter 2 and the markers of §7.2 join the
frozen set when v0.19.0 is released.

### 9.3 Edits to earlier text

- v0.10.0 §7.1: a phase that waits on an open question names the id of the
  question, in the form `waits on {OQ-id}`.
- v0.10.0 §8.2: the sub-item of a `request` entry is `waiting phases:`.
- v0.10.0 §12.2: the header fields are list items (chapter 2). The stamp
  of the atlas is the header of §3.4.
- v0.10.0 §12.3, §12.4 and §12.5: the required sections of each document
  are those of its template (§3.1 to §3.3).
- v0.10.0 §12.6: the atlas has the shape of §3.4 and is written by the
  script of chapter 5. The ADR coverage comes from `affects`.
- v0.10.0 §12.7: `hsdd-checkpoint` runs the script where it regenerated the
  atlas. `hsdd-milestone` puts each phase that waits on an external answer
  in the section `Waiting on an external answer`.
- v0.10.0 §13.3: the label and the message of §7.2.
- v0.10.0 §13.4: the extraction reads both forms (§6.2).
- v0.10.0 §14.1: the layout tree gains `hsdd/scripts/checkpoint/`.
- v0.10.0 §15.1: the rows of §9.1 are appended. §15.3: the exceptions of
  §9.2.
- v0.10.0 §18.1: the rows of chapter 10 are appended, with the provenance
  `reasoned-only` until the trials.
- v0.10.0 chapter 19: the terms of §1.5 are appended.
- v0.11.0 §12.1: the row of `hsdd-phase-plan`'s table reads "A wait on a
  question with no minted id".
- v0.12.0 §4.7: in a list header the `Sealed` line is the last item
  (§2.5).
- v0.14.0 §3.5 and §16.2: the reader section of `hsdd-checkpoint` and
  `hsdd-milestone` is no longer deferred (chapter 4). That of `hsdd-intake`
  still is.
- v0.14.0 §6.3: the last sentence reads as §7.2 gives it.

---

## 10. Rulings and Calls

### 10.1 The owner's rulings

Each is the owner's, of 2026-12-17, except the last row, which is of
2026-12-18.

| Ruling | His words or his act |
|--------|----------------------|
| The header of a management file is a list. | His review: the lines of the header render as one paragraph, and the header of a spec is a list already. |
| A document does not explain what its reader knows, and its sentences are ones a person would say. The strategy of v0.14.0 is applied to the management files. | His review (§1.1). |
| Each document has a template. Text that is the same in every document is fixed, a value that the tree gives is a slot, and the model writes only what needs judgement. | His direction, after the review. |
| The templates are confirmed by him before they are built. | He confirmed the four drafts in `review/2026-12-17-management-templates/` on 2026-12-17, before the changes that §10.2 lists. |
| The first section of an execution plan explains the codes that the plan uses, with where each is defined. | His request for the Legend table. |
| The atlas is written by a script. | "Let's render atlas by script." |
| No document that is generated from this release on holds the word that chapter 7 replaces. Reading it stays allowed. | "reading it is fine, I just want the document generated (from now on) avoids that word." |
| The tutorials' management files are written again in the form of this release (§8.5). | "regenerate those files", on 2026-12-18, in the same request that asked the author to make the open decisions for him (§10.5). |

### 10.2 The calls of the design record, and what changed in the drafts

These are the author's calls in the design record. The owner has not ruled
on them; each is open to his correction. On 2026-12-18 he asked the author
to decide the open points for him, and the calls stand (§10.5) unless he
corrects one.

| Call | Reason |
|------|--------|
| The release number is 0.19.0. | It is the next minor release, and the documents change shape. |
| The atlas script lives in `hsdd-checkpoint`, not in `hsdd-summary`. | A project may run checkpoints without `hsdd/summary/` (§5.1). |
| The atlas counts a phase done when its verification document is in the main branch, with no check of the sign-off. | It is the rule the atlas has in v0.18. The sign-off is the progress report's matter (§5.4). |
| A verification document that exists only outside the main branch makes the phase `in progress`. | Somebody has worked on the phase, and the phase is not done. |
| The overview diagram of the milestone document is dropped. | The new table shows the sequence (§3.3). |
| `Audience` and `Execution detail` leave the header of the milestone document. | The reader knows the audience, and `Companion docs` links the plan. |
| The table of codes is in the execution plan only. The progress report has none. | The owner asked for it in the execution plan. |
| The tutorials are not regenerated in this release. Reversed by the owner on 2026-12-18 (§10.1, §10.5). | Their management files are history. |
| Where the checkpoint page reads a form, the templates keep the v0.18 form (the lists of "what was kept" in chapter 3). Against the drafts that the owner first confirmed, this changed the step table (no `Mode` column, a `Finding` column), the Findings register (no column for the plan step), the Blockers (a numbered list, not a table), the heading of a sync section, and the briefing of a step for a person (paragraphs, not a list). | The checkpoint page reads these forms, and they are not what made the documents hard to read. A reviewer's check of the drafts found this. |
| The atlas reads `origin/{main}` before the local `{main}`. | A submodule is often on a detached `HEAD` with no local `{main}`, and a local branch may be behind the server (§5.3). |
| The replacement word is "waits on", in the forms of §7.2, and the text of the skills changes with it. | The model copies the skills' text into the documents. |
| A phase plan that exists keeps its marker. No skill rewrites it. | Existing documents are not rewritten (§7.4). |

The owner confirmed the four drafts on 2026-12-17. The drafts changed after
that in the places below, and the owner has not ruled on these changes. On
2026-12-18 the author decided for him that they stand (§10.5). The
files in `review/2026-12-17-management-templates/` hold the text as it is
now, equal to the blocks of chapter 3.

- The forms that the checkpoint page reads went back to those of v0.18, as
  the table above says.
- The code cells of the Legend table of the execution plan. Each code cell
  holds the form of its code, such as `F-n`, with the letter n written as it
  is, where the confirmed draft held a slot.
- The rate is in PE per manday, as v0.10.0 §12.3 and the `estimate`
  command of `hsdd-summary` have it, and the Velocity table has the column
  `Mandays`. The confirmed drafts gave the rate per week and had a `Weeks`
  column, which was a drafting slip.
- The `Expected finish` row of the Bottom line holds one slot,
  `{date, or the reason there is no date}`. The confirmed draft had a slot
  followed by text that read as fixed text.
- The `Baselines` list of the atlas ends with the `main branch` item.
- The comment under `## Contracts` of the atlas says that a diagram that would
  have more than 20 nodes is not drawn, and a sentence says so. It said that
  such a diagram is split.
- The comment under the gate status table of the progress report has a
  variant for an unmet item that is not a phase,
  `☐ {item}, waits on {who or what}`.
- The comment under the header of the progress report and of the execution
  plan has a variant for a repository that holds `hsdd/` as a submodule,
  `` `{repo}@{sha}` (branch `{branch}`, `hsdd` at `{sha}`) ``. The comment of
  the execution plan was one line, and it became a list of variants like
  the progress report's.
- The comment under the header of the progress report has a variant for a
  stale page, `- **Stale summaries:** {pages}`.
- The variant of `Mode` for a scoped run ends with the sentence
  `Every other number is carried from the previous report.`
- The `Rate` line of the milestone document ends with
  `the rate used for planning in the Basis report`. It said
  `observed in the Basis report`. The comment under the header has a
  variant for more than one lane.
- The comment under the header of the milestone document has a variant for
  a run before the first checkpoint: `Companion docs` is left out.
- A comment under the change log of the milestone document gives the first
  line when no progress report exists,
  `- {date}: created from the phase plans.`
- The comment under the gate of the milestone document says what
  `{decision}` holds and when its box is ticked.
- The `Defined in` cell of the open-question row of the Legend is fixed
  text, ``Open questions in the spec of its node, under `hsdd/spec/` ``. It
  held the slot `{node-id}`, and a trial run copied the braces into its plan.
- The comment under the Legend table names the slots outside the code
  cells: the file names in the Finding row and the Milestone row, and the
  group name in a Step row. It said that every other cell is fixed text.
- The comment under the Legend table says that the Decision row shows the
  form of the plan's decisions, `D-n` unless the previous plan uses another
  letter.
- The comment under the Legend table says that a step carried from an older
  plan keeps its ID when its prefix is a letter that the plan's decisions
  use, `E`, `F` or `M`, and that the row of that prefix lists the IDs one by
  one. Before 2026-12-18 it said "the decisions' letter" (§10.5).
- The comment under the gate status table of the progress report has a
  variant for a phase that is in progress, `` ☐ `{phase-id}`, in progress ``,
  and one for a phase that can start now, `` ☐ `{phase-id}`, not started ``.
- The blocker item of the progress report reads
  `Blocks {phase-ids, step-ids or milestones}`. It read
  `Blocks {phase-ids or step-ids}`. The comment under it gives the end of an
  item with more than one step, `Fix: steps {step-ids}.`, and says that a
  problem that blocks no phase, no step and no milestone is a finding.
- The Severity cell of the Findings register is the slot `{severity}`, and a
  comment under the table gives its values: `High`, `Medium` or `Low`. The
  cell held `High`, which the notation makes fixed text.
- The progress report has a variant for a lane with no measured rate:
  `not measured` in the Mandays, Observed rate and Rate used for planning
  cells of the Velocity table, and `{lane}: not measured` in the Observed
  rate row of the Bottom line.
- The comment under the change log of the milestone document says that the
  finding line is written only when the run found a problem that it does
  not fix.
- The comment under the header of the progress report and of the execution
  plan has a variant for a project of one repository: the `Repo baselines`
  list has one item.
- The label of the variant for the line `Late for two reports in a row`
  reads `Until two reports have evaluated this milestone document:`, the
  condition of step 6 of `hsdd-checkpoint`. It read `Fewer than two
  reports:`. The other labels of that comment are padded to the new width.
- A comment under the `Unblocks` line of the execution plan says that a
  step that also waits on another step is not listed there, and that its
  Depends cell names the sync and that step.
- A comment under the Milestones table of the milestone document says that
  the row `Waiting on an external answer` is left out when no phase waits
  on an external answer.
- On 2026-12-18 (§10.5): the sentence above the tables of `What is done`
  ends `with a sign-off`, where it ended `and a person signed it`; each form
  of a step detail opens with a `When` line, and a comment gives its
  variant and the one for several prompts.

### 10.3 The calls made in this document

These were made while this document was written, where the design record
was silent or left the choice to the builder. The owner has not ruled on
them. On 2026-12-18 he asked the author to decide the open points for him,
and the calls stand (§10.5) unless he corrects one.

| Call | Reason |
|------|--------|
| The wording of `## Writing a Management File` (§4.1), with its pair. | The design record gives six rules and leaves the wording to the builder. |
| A section with nothing to write, where no comment and no note covers the case, keeps its heading and holds `None.` (§4.1). | The templates do this for Blockers, External tracks and the waiting phases. Without a default, each run would choose its own form. |
| One quality gate in both skills (§4.3). | Each skill checks its other outputs in its quality gates. |
| The opening paragraph of `## Document Shapes` (§8.1). | Both skills need the same four instructions, and a test looks for one of them. |
| No `SKILL.md` holds the old word, with no exception. A skill that reads a phase plan says that an older plan is written differently without printing the old marker (§7.5). | The design record says that the test fails when the word is in a `SKILL.md`. It wins over the implementation plan, which allowed one quoted line per skill. |
| A second sentence of §7.5, for a skill that reads a `request` entry. | `hsdd-reconcile` and `hsdd-config` read the label of that entry, and an older entry has the old label. |
| What each row of the Bottom line counts (§3.1). | The template fixes the labels. The rules are those of v0.18, written per row. |
| The header ends at the first line that is not part of its list (§2.1). | The atlas has a fixed line between its header and its first heading. |
| For an atlas table with no `Live` column, the checkpoint page takes the live count from `Phases` and computes what remains as `Phases` minus `Done`, or the empty string when a cell holds no number (§6.2). | The extractor shows the `Planned` cell as "Remaining". In the table of §3.4 that cell is only the count of planned phases, without those in progress and waiting. |
| A waiting phase whose open question no spec defines is shown as `waits on` (§5.4). | The atlas must show the wait and must not fail. `checks-plan.mjs` reports the undefined question elsewhere. |
| A `--repo` path that is not a directory is an error (§5.6). | An atlas written without that repository would leave out its started work and say nothing. |
| The opening, the core principle, the note under When to Use and the precondition note of `hsdd-milestone` are rewritten (§8.2). This goes beyond the implementation plan's task for that skill. | The model copied those phrases into documents (§1.1). |
| §7.3 says that no script reads the label of a `request` entry. The design record says that `hsdd-auto`'s reader reads both labels. | The code: `hsdd-auto`'s tree reader counts the top-level item of an entry and reads no sub-item. |
| The exceptions to v0.10.0 §15.3 are stated (§9.2). | The management documents, the phase record and the pending section are in the frozen set, and the design record does not mention the freeze. |
| A diagram that would have more than 20 nodes: a tree diagram is split into groups of children that repeat the parent; a contract diagram falls back to the children that take part, and is not drawn when that is still too many. A contract with no active producer comes from `external` in the overview and is left out of a detail diagram. Contract diagrams are blue with an indigo `external` (§5.5). | The limit holds for every diagram. The design record gives the limit and the split of the tree only. |
| `--main-ref`, the three exit codes, `(detached)`, and `None.` for a tree with no contract or no ADR (chapter 5). | They are the implementation plan's answers to cases that the design record leaves open. |
| The test of the two forms compares strictly what the template leaves to the document, and compares the text that the template words by its ids, lanes and ticks (§6.2). | The design record asks for the same model. A v0.19 document carries the template's fixed words, so that text cannot equal the v0.18 text. |
| Two views of the checkpoint page change: a decision's options are shown as a list, and a reached milestone with no items says that every gate item is met (§6.2). | In the v0.19 form the options showed as one paragraph with literal dashes, and a reached milestone showed its raw table row. The design record says that no view changes. |
| The slot `{project}` is the id of the root node (chapter 3). | Every existing management file, the v0.19 fixtures and the three tutorials use the root id, so the atlas and the documents a model fills agree. |
| The atlas script exits 2 with its usage line on an unknown argument or an option with no value, as on a bad `--date` (§5.2). The `(as-built)` and `(promoted)` marks stand in the tree diagram and the node's section heading, not in the summary table (§5.5). A contract or ADR table leaves out the ids of retired nodes (§5.5). | A mistyped `--repo` that the script ignored would leave out that repository's started work and say nothing. The checkpoint page reads the summary table's `Node` cell as a node id, and a mark there would make it an unparsed entry. §5.5 puts retired nodes in no table. |
| The header comments of the progress report and the execution plan give the form of a submodule pointer, of a stale page, and of a scoped run that carries numbers (§10.2). | The chain rules pin each repository's submodule pointer, step 3 of `hsdd-checkpoint` lists stale pages, and a scoped run says that it carried numbers. No line of the templates held these values, and §4.1 lets a model add no label of its own. |
| The milestone document's dates and `Rate` line use the rate used for planning in the Basis report, with one value per lane (§3.3). | v0.10.0 §12.7 takes the rate from the report's calibration, and the Velocity table gives one rate per lane. The confirmed draft said "observed". |
| Before the first progress report, the milestone document leaves out `Companion docs`, and its change log starts with `created from the phase plans` (§3.3). | No execution plan and no atlas exist yet, and no line of the template held these cases. |
| Week 1 of the milestone document is the week that holds its `Date`. The slip tolerance is that of the document it supersedes; for a first document the user gives it. `hsdd-milestone` states both. | Neither v0.18 nor the templates said where these numbers come from. |
| The decision line of a gate names the open question's id and the decision in a few words, and its box is ticked when that question is `RESOLVED` in its spec. The comment of §3.3 says so, and so do `hsdd-milestone` and step 6 of `hsdd-checkpoint`. | A gate item must be either done or not done, and the checkpoint that ticks needs the rule. |
| The line `Late for two reports in a row` says that it cannot be checked until two progress reports have evaluated the current milestone document. A report whose section says that there is no milestone document does not count. Step 6 of `hsdd-checkpoint` says so. | The first report after a milestone document is written has a previous report, but that report evaluated no document. |
| The guard reads the whole source of each script, with the names that §7.4 keeps and the pattern that reads the old marker taken out, so a comment that holds the word fails as well as a printed string (§7.5). | The implementation plan scanned quoted strings. That scan missed single-quoted strings, a string inside a nested template literal, and a string that also held the CSS role. |
| A warning that the atlas script prints is a finding of the run, with its step in the plan. On an exit code other than 0 the run stops, the progress report and the plan stay written and uncommitted, and the closing report says so (§8.1, step 5). | §5.7 speaks only of something in the atlas that looks wrong. A warning means that a part of a phase plan was not read, and the fix is in the tree. |
| An accepted guardrail keeps its number and is never deleted. A proposal that the sync accepted is copied without `Proposed:` under the next free number, and a rejected one is left out with a line in the Change log (§8.1). | The template marks a proposal and did not say what the next plan does with it. |
| When a tick seals the milestone document, the Bottom line sentence of the progress report says that the campaign closed, and the closing report recommends `hsdd-milestone` (§8.1, step 6). | A document may not name a skill (§4.1), so the recommendation moved out of the report. |
| The counts of open and closed intakes go in the closing report, not in a document (§8.1, step 2). | No line of the templates holds them. |
| At the upgrade run, the Grandfathered contracts row gives `none` as its previous count (§3.1). | There is no previous report in the new form to copy the count from. |
| `hsdd/scripts/checkpoint/` is in the write scope of `hsdd-checkpoint` and in its commit at Setup (§8.1). | The script must be in the tree for the next run, and the skill's scope named only `hsdd/management/` and `hsdd/summary/`. |
| The week numbers of an execution plan are those of the milestone document that was current when the plan was written. After a re-baseline they can differ from the new document until the next checkpoint (§8.1, Timeline). | A plan is not rewritten after it is published. |
| The sentence for a contract diagram that is not drawn is fixed in the script: "The diagram is left out because it would have more than 20 nodes. The table lists every contract." (§5.5). | §5.5 says that the document says so in a sentence and did not give the sentence. |
| The rule "Add nothing about the method" holds for text that a document carries from an older one too: a carried decision, track, waiver or guardrail is written again without such sentences, and keeps its ID (§4.1). | Both trial runs on tree A carried such sentences from the older plan, and the rule spoke only of what the model adds. The rule rewrites a carried item in the new document only, and no older document is edited: an accepted guardrail is still never deleted, and a historical document is never rewritten. |
| An Unblocks line lists only the steps that wait on nothing but the sync. A step that also waits on another step is left out of the line, and its Depends cell names the sync and that step. The template's comment and the Sync sections rule of `hsdd-checkpoint` say so (§3.2, §8.1). The line has no variant for a step that waits on both. | Both second-round trial plans wrote such a condition into the line. The plan graph draws an arrow from the sync to every step id in the line, so a condition in the line makes a false arrow, and the reader of that line is a script that works today. |

### 10.4 Considered and not chosen

| Alternative | Why not |
|-------------|---------|
| Templates filled by the model for all four files, with no script. | The atlas has no part that needs judgement, so a model would only copy values. |
| A script that assembles every document from a data file that the model writes. | It gives the largest saving and makes the largest change: a new data format, and a script inside the evidence pass, which works today. |
| Editing existing documents to the new header or the new word. | Historical documents are never rewritten, and the owner's ruling is about documents generated from now on. The tutorials' management files are the one exception, on the owner's request of 2026-12-18 (§8.5). |

### 10.5 Decided for the owner on 2026-12-18

On 2026-12-18 the owner asked the author to make the open decisions for
him and to write the tutorials' management files again. The decisions in
the table are the author's, made on that request; the owner can still
correct each one.

| Decision | Reason |
|----------|--------|
| The checkpoint page reads a decision id of any letter. A decision id is one or two capital letters, a hyphen and a number. `extract-checkpoint.mjs` reads an Agenda paragraph that starts with such an id in bold as a decision, `dependsRefs` in `graph.mjs` reads an id in a Depends cell as a decision when an Agenda defines it, and the schema of the checkpoint model takes the id (§6.2). A `D-n` id is read as before. | A plan that `hsdd-auto` started names its decisions by the letter of the sync (`A-1` to `A-11` in Sync A of the `meeting-rooms` tutorial), and this release says that a carried decision keeps its ID. Before the change such a sync showed an empty agenda, each Depends cell that named one of its decisions was an unresolved reference, and nothing said that anything was missing. The final review found the gap, which is older than this release, and it was left for the owner. The schema changes too, because without it the page refuses to render such a plan. |
| The fixed sentence above the tables of `What is done` reads "A phase is done when its verification document is merged to `{main-branch}` with a sign-off." It said "and a person signed it". | A sign-off may be delegated (`{agent} for {person}`), and the old sentence was not true for those rows. `hsdd-checkpoint` keeps its rule for a delegated sign-off: the delegated sign-offs form one finding, for the person to ratify. |
| The phase totals moved when the gates of the milestone document no longer hold the plan: a planned phase of a node that the gates name is in no gate, or a gate names a phase that is dropped. Step 6 of `hsdd-checkpoint` and When to Use of `hsdd-milestone` carry this sentence, and both call the two re-baseline triggers the slip trigger and the scope trigger (§8.1, §8.2). The user's guide says the same. | Neither skill said what the totals are compared with. The definition can be checked at every checkpoint from the milestone document and the phase plans, and it stays true until a re-baseline changes the gates. |
| The atlas script keeps its warning on a third-level heading under `## Phase Plan` that is not a phase, and the tutorials' specs that hold a `### Decisions` section there keep it. No script and no spec changes. | The warning is the plan reader's own entry, "could not be read", the same entry that the plan page shows, so the atlas and the page agree. The specs are records. A project with such a heading files one finding and either waives it or moves the heading. |
| The template text that changed after the owner confirmed the drafts stands as §10.2 lists it, with the calls of §10.3. | Each change answers a case that a trial run or a review found. Taking one back would bring its case back. |
| A step detail may open with a `When` line, one sentence that states the condition under which the step runs; the line is left out when the step runs as soon as its Depends cell is met. A step that needs more than one prompt holds them in one code block, one prompt on each line, in the order to run them. A condition is never written in the Unblocks line of a sync, in the Action cell or after the prompt (§3.2, §8.1). | In all three rounds of the trials a run wrote a sentence that says when a step runs, and a step with two prompts, where the form had no place for either. The checkpoint page needs no change: it takes the first code block after `**Prompt:**`, and it shows the whole block of a detail. |
| The prefix of a new step is never a letter that the plan's decisions use (`D` in a first plan), `E`, `F` or `M`. The rule of `hsdd-checkpoint`, §8.1 and the comment under the Legend said "the letter of the plan's decisions" or "the decisions' letter". | A plan that `hsdd-auto` started names its decisions by the letter of each sync, so one plan can use several letters for its decisions (`A-n`, `B-n`). |
| The progress reports, execution plans and atlases under `docs/tutorial/simple-login-update/` and `docs/tutorial/meeting-rooms/` are written again in the form of this release. Each dated document keeps its date, its IDs, its facts, its ticks and its links; only the form changes. The atlas of each tree is written by the atlas script, run inside this repository, so its Baselines item names this repository's commit (§8.5). | The owner asked for it (§10.1). The files are written again as a transposition, not by a new checkpoint run, because a new run would add documents of 2026-12-18 and change the story that the tutorials record. The repository of the recorded run no longer exists, and a run of the script inside this repository can be repeated by anyone at that commit. The atlas's baseline then differs from the baselines that the progress report of the same day names. |
| Everything else in the tutorials stays as recorded: the specs, the phase plans (which keep the older marker of a waiting phase), the intake records, the run's records and the process logs. | They record what the runs did. The scripts read both markers of a waiting phase (§7.3), and no skill rewrites a phase plan that exists (§7.4). |
