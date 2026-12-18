---
name: hsdd-milestone
description: >
  Use when generating or re-baselining an HSDD project's milestone document:
  the milestones with their demos and gates, the launch window, and the
  phases that wait on an external answer. Triggers: "generate the milestone
  document", "stakeholder checkpoints", "when can we launch", "re-baseline
  the milestones", "the milestone slipped two weeks", "scope changed, do the
  dates hold". Runs once every leaf-parent in the campaign's scope is
  phase-planned, and again only on the slip or scope trigger. Do NOT use for
  weekly gate ticking or progress reporting (hsdd-checkpoint), phase
  planning (hsdd-phase-plan), or recording the decisions a re-baseline
  produces (hsdd-adr / the owning spec).
---

# HSDD Milestone: Demos, Gates and the Launch Window

Write the milestone document of a campaign: its milestones, each with a
demo and a gate, the launch window, and the phases that wait on an external
answer. Run it again to re-baseline the document.

**Core principle:** choose each milestone by what a stakeholder can see
working at its end, never by a part of the code that is finished. Make each
gate item something that is either done or not done. Take every number from
the phase plans and the newest progress report, and record no decision that
is not also written in a spec, an ADR or a contract.

## When to Use

- **Generation:** every leaf-parent in the campaign's scope has a phase
  plan (the precondition below).
- **Re-baseline:** the newest progress report's `Dates need a new plan` item
  reads `yes`, or the user reports a slip or a change of scope. Either
  trigger starts it: the **slip trigger**, a milestone late in two progress
  reports in a row, or the **scope trigger**, a change that moved the phase
  totals. The phase totals moved when the gates of the milestone document
  no longer hold the plan: a planned phase of a node that the gates name is
  in no gate, or a gate names a phase that is dropped. A milestone is late
  when it missed its target date by more than the slip tolerance of the
  milestone document.

> **Fewer than two progress reports have evaluated the current milestone
> document?** The slip trigger compares the gate status of two reports in a
> row, so it cannot be checked before the second report. Say so in the
> closing report (step 7), in those words. Never report that the trigger
> did not fire: nobody has checked it.

**Do NOT use for** weekly gate ticking (that is `hsdd-checkpoint`'s step),
progress reporting, or phase planning.

> **Precondition (hard stop):** every leaf-parent in the campaign's scope
> has a phase plan. Until then the total scope cannot be counted, and dates
> computed without it are guesses. If a leaf-parent in scope has no phase
> plan, stop and name the missing plans. Write no document.

## Process

1. **Verify the precondition.** Walk the spec tree under `hsdd/spec/`; every
   leaf-parent in the campaign's scope must have a `## Phase Plan` section.
   If one has none, stop as the precondition says. (Run from an
   implementation repo, and under the standalone-spec-repo profile never
   from a standalone clone of the spec repo. This skill needs no other
   repo's code: it reads the tree and the newest progress report, both
   under `hsdd/`.)
2. **Take the rate.** Compute the dates from the rate used for planning in
   the newest progress report's Velocity table, one value per lane. That
   report is the `Basis`, and the rate used for planning fills the `Rate`
   item. A progress report written before v0.19 gives the rate used for
   planning as the calibrated rate in its `## Velocity` section. It has no
   `Dates need a new plan` item, so read the slip trigger by comparing its
   `## Milestone gate status` section with the previous report's. If no
   progress report exists yet, because planning finished before
   implementation started, use the rate that the phase plans assume, and
   write `Basis` and `Rate` in the template's forms for that case.
3. **Adopt, don't duplicate; one unsealed document at a time.** Milestone
   documents are per campaign: the adoption bootstrap, one change request's
   fan-out, or a release train. A document whose header holds a `Sealed`
   line (it lives under `hsdd/management/archive/`) is a closed campaign,
   never the current baseline. If an unsealed milestone document exists,
   it is the current baseline: do not generate a new one, because this run
   is a re-baseline (step 6). If none exists, generate, and name the
   campaign in the `Campaign` item. Never start a second unsealed chain. A
   document written before v0.19 may hold its header as `**Field:** value`
   lines. That header is valid and is never rewritten.
4. **Derive the milestones from the dependency structure**: what can be
   shown working, and when, as the dependencies of the phases allow. Never
   derive them from the org chart or the list of nodes. Each milestone
   gets:
   - a **demo**: write what a stakeholder sees working, never that a part
     of the code is complete, such as "backend complete"; and
   - a **gate**: one checkbox for each phase that this milestone adds, so
     that each item is either done or not done. A phase stands in one gate.
     A phase whose record carries `- **Status:** dropped` (spec v0.12 §3)
     is outside the campaign's scope: a gate that names it is met for that
     phase, and a change-log line records that the phase was dropped and
     that the dates hold.
5. **Find the phases that wait on an external answer.** A phase waits on an
   external answer when its Dependencies line names an open question that
   carries `ext:` in the `Waits on` column of its owning spec's table
   (conventions.md, Open questions) and is not `RESOLVED`. That mark
   decides, not your judgement. Each such phase leaves the launch gate and
   gets a row in the `## Waiting on an external answer` section. Its `What
   ships without it` cell is the fallback that the stakeholders accept in
   advance, so that a late answer does not move the launch. A phase that
   waits on an external answer and stands in a gate is a generation error.

   In a phase plan written before v0.19 another word stands before the id of
   the open question. A Dependencies entry that names an open-question id is a
   wait, whichever word stands before the id.

   **A phase that waits on a decision of the project's own organisation
   stays in its gate**, however long the decision has been open. Such a
   decision, a product call or a legal sign-off for example, is an open
   question with no `ext:` mark, and its timing is the organisation's. Add
   the decision line to the gate. `{decision}` is the id of the open
   question and the decision in a few words, `{owner}` is the person who
   decides, from the question's `Waits on` cell, and the date is the one by
   which they must decide for the milestone to keep its target. The box is
   ticked when the question is `RESOLVED` in its spec. Moving the phase out
   of the gate would take it off the schedule that the stakeholders agreed
   to, and nobody would be asked to decide.
6. **Re-baseline (when triggered).** If the dates still hold, absorb the
   change: update the gates in the same file, with every count that depends
   on them, leave its header as it is, and add a change-log line that says
   what changed and why the dates hold. If the dates move, write a new
   dated document from the template. Its `Supersedes` item links the old
   document by its exact filename, which may be a document written before
   v0.19, and its `## Launch window` section holds the `Previous window`
   and `Why it moved` items, so that the reader sees the old base date
   beside the new one.
7. **Report.** The closing report is your reply to the user. It is not part
   of the document. It says what you wrote or changed, the missing plans
   when step 1 stopped, and each finding that you recorded. After a
   re-baseline it also says what changed, why, and what was decided (more
   people, less scope, a later window), and it names the spec, the ADR or
   the contract where the decision is written, or says that it is not
   written there yet.

## Findings This Skill Produces

A run that has no change to absorb and no reason to re-baseline may still
find problems in the current document: a phase in the `Waiting on an
external answer` section that should stand in a gate, a phase in both, or a
gate item that is neither a phase nor a decision. Record each as a
change-log line in the form that the template gives for a finding, and
change nothing else in the document. The next `hsdd-checkpoint` reads the
change log and puts each finding in its findings register, which gives it a
step in the execution plan. This skill has no plan of its own to write
into.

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

## Document Shape (`hsdd/management/YYYY-MM-DD-milestones.md`)

A document that you write has a template in this skill's `templates/`
directory. Read the template before you write. Copy the fixed text word for
word, fill each `{slot}`, write each `«write: ...»` part within its note,
and copy no comment. `## Writing a Management File` above gives the rules.

The template is `templates/milestones.md`. It cannot show these rules:

- **Header.** `{project}` is the id of the root node. `{plan-file}` is the
  newest execution plan. Step 2 gives `Basis` and `Rate`, step 3
  `Campaign`, and step 6 `Supersedes`. Before the first progress report,
  leave out `Companion docs` and start the change log with the line for
  that case. The template's comments give both.
- **Launch window.** Week 1, for every `{week}` of the document, is the
  week that holds its `Date`. `Previous window` copies the base week and
  date of the old document as they stand there. The slip tolerance is the
  one of the document that this one supersedes. For a first document, ask
  the user for it and wait for the answer. The base case is the launch
  date at the rate of step 2. The optimistic and the pessimistic case are
  the earliest and the latest launch date that the same evidence supports,
  and each `Assumes` cell says what its case assumes. With the rate that
  the phase plans assume, the two cases lie further from the base case
  than with the rate used for planning.
- **Milestones.** `{main-branch}` is the spec repo's main line: the branch
  the conventions' `**Main line:**` names, `main` when the line is absent.

## Quality Gates

- [ ] Precondition verified, or the run stopped and named the missing phase
      plans.
- [ ] `Basis` and `Rate` name the source of the rate: the rate used for
      planning in the Basis report, or the rate that the phase plans
      assume, with the optimistic and the pessimistic case further from the
      base case.
- [ ] Every milestone has a demo that a stakeholder sees working, and a
      gate whose items are each either done or not done.
- [ ] Every phase that waits on an external answer is in the `Waiting on an
      external answer` section with what ships without it, and none stands
      in a gate. A phase that waits on a decision of the project's own
      organisation stands in its gate, with a decision line that names who
      decides and by when.
- [ ] The launch window has its optimistic, base and pessimistic case.
- [ ] Re-baseline: the new document links the old one by exact filename in
      `Supersedes` and holds `Previous window` and `Why it moved`. When the
      dates hold, the change-log line says why.
- [ ] No decision recorded here that is not also written, or still to be
      written, in a spec, an ADR or a contract.
- [ ] No second unsealed chain: an existing unsealed document was adopted or
      superseded, never duplicated; sealed documents were left untouched.
- [ ] Each document is its template: the fixed text word for word, every
      slot filled, every written part inside its note, no mark, note or
      comment of the template left, and nothing added about the method.

## Anti-Rationalization

| Thought | Reality |
|---------|---------|
| "Phase planning is nearly done, so generate now" | The total scope cannot be counted until every plan exists. Stop and name the missing plans. A document written a week early has dates that nobody can trust. |
| "Milestone = backend complete" | A stakeholder cannot see "complete". Find the part that the dependency structure lets you show working. |
| "This external phase is critical, keep it in the launch gate" | The project cannot promise a date that another organisation controls. Put the phase in `Waiting on an external answer` with what ships without it, so that the stakeholders know in advance what happens when the answer is late. |
| "The dates moved a little, just update them" | Moved dates are a re-baseline: a new document with `Supersedes`, `Previous window` and `Why it moved`. Dates changed in the old file hide the slip until it is too late to act on it. |
| "I'll tick the gates while I'm here" | The weekly `hsdd-checkpoint` ticks the gates. This skill runs only to generate the document and to re-baseline it. |
| "No progress report yet, so I'll guess a rate" | Do not guess. Use the rate that the phase plans assume, write `Basis` and `Rate` in the template's forms for that case, and widen the launch window. |
