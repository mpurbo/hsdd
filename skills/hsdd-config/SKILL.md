---
name: hsdd-config
description: >
  Use when starting or switching to an HSDD phase before implementing it, with
  the vanilla method, OpenSpec or superpowers, or when setting up OpenSpec's
  config.yaml for an HSDD project. Writes one self-contained phase context per
  phase and wraps it for the coding method. Triggers: "start phase X" or
  "begin phase X" (meaning switch the phase context, not write code), "switch
  phase context to X", "phase context switch", "phase context for X", "start
  phase X with the vanilla method", "vanilla input for phase X", "implement
  phase X without OpenSpec or superpowers", "start phase X with superpowers",
  "superpowers input for phase X", "configure openspec", "setup openspec
  config", "why didn't openspec use TDD", "inject consumed contracts", "wire
  skills into the openspec workflow", "openspec not picking up discipline". Do
  NOT use for writing code, general CLAUDE.md configuration, OpenSpec's own
  change artifacts (proposal, design, tasks), or the superpowers plan itself
  (superpowers:writing-plans writes it).
---

# HSDD Config: One Phase Context, One Derivative per Coding Method

Before a phase is implemented, build its **generic phase context**: one
self-contained file with everything a coding session needs about the phase,
and nothing else. Then wrap it, word for word, in the **derivative** for the
project's coding method: OpenSpec's `config.yaml`, a superpowers spec that
`superpowers:writing-plans` starts from, or the vanilla derivative, which one
coding session follows from its plan to the verification doc. Set up OpenSpec
once; switch the phase context before every phase.

**Three problems it solves:**
1. **Lost discipline.** Skills are session-scoped; TDD invoked in one session
   is forgotten in the next. The derivative carries the discipline across the
   session boundary: `config.yaml` for OpenSpec, Global Constraints for
   superpowers, the Procedure and the Rules for the vanilla method.
2. **Wasted tokens.** A session needs the phase, the contracts it touches and
   the decisions that govern it, not the full node spec.
3. **One method only.** The phase context is method-neutral; only the wrapping
   belongs to a method. A new method is a new derivative, never a change to the
   generic context.

## Files

| File | Where | Written by | Committed |
|------|-------|------------|-----------|
| Generic phase context | `hsdd-context/{phase-id}.md` | every switch, any method | yes, on the phase branch; kept after the phase |
| Superpowers derivative | `hsdd-context/superpowers/{phase-id}.md` | a switch with method `superpowers` | yes, on the phase branch |
| OpenSpec derivative | `openspec/config.yaml` | Setup, and a switch with method `openspec` | ephemeral working state (see the switch) |
| Vanilla derivative | `hsdd-context/vanilla/{phase-id}.md` | a switch with method `vanilla` | yes, on the phase branch |
| Plan file | `hsdd-context/vanilla/{phase-id}.plan.md` | the coding session under method `vanilla`, never this skill | yes, on the phase branch |

All of them live in the implementation repo, outside `hsdd/`. They are execution
state, not governance: under the standalone-spec-repo profile `hsdd/` is a
submodule, and per-phase working state must not become a spec-repo push.
`hsdd-context/` is a default; `conventions.md` may override it. `{phase-id}` is
always the full dotted id (`acme.api.2`), even when the node's phase headings
use a short form (`api.2`).

## When to Use

- **New project, any method:** run Setup once. For OpenSpec, after
  `openspec init` (once, at the repo root: the directory that holds `hsdd/`;
  one HSDD tree has one OpenSpec project) or when `config.yaml` is empty or
  default. For superpowers and for the vanilla method, Setup records the
  method and copies the verification template; there is no `config.yaml` to
  write.
- **Starting a phase (critical):** switch BEFORE `opsx:new`, before starting
  `superpowers:writing-plans`, or before a session is given the entry prompt
  of the vanilla method. A session that starts on stale context inherits
  the wrong contracts, the wrong gate and the wrong verification.
- **Governance changed mid-phase:** re-run the switch; the files are rewritten
  whole.
- **Missing discipline:** the agent skipped TDD, conventions, or the
  verification doc.
- **New companion skills installed:** weave them in.

## Setup

1. **Discover context.** Read `hsdd/conventions.md`, `hsdd/spec/*.md` (by
   path, not in full), `CLAUDE.md`, and tech-stack files (`Cargo.toml`,
   `package.json`). If `conventions.md` declares
   `Profile: standalone-spec-repo`, `hsdd/` is a git submodule of this
   implementation repo. **Paths are unchanged**: the submodule mounts at
   `hsdd/`, so `hsdd/spec/…`, `hsdd/contract/…`, `hsdd/adr/…` resolve as
   written. Run from the implementation repo, never from a standalone clone of
   the spec repo, and see the pointer check in the switch.
2. **Read the coding method** from the `**Coding method:**` line of
   `conventions.md`: `vanilla`, `openspec` or `superpowers`. No line means
   `openspec`.
3. **Discover companion skills** actually installed (`superpowers:*`,
   `fp-rust`, …). Reference only ones present; missing ones degrade gracefully.
4. **OpenSpec only:** map skills to workflow steps (table below) and generate
   `config.yaml` from the template in "The OpenSpec Derivative". Until the
   first switch, leave the two markers adjacent with nothing between them.
5. **Copy the bundled verification template** into the project if
   `hsdd/templates/verification.md` does not exist (see below).
6. **Present for review:** which docs were used, which skills mapped, the
   coding method.

## Skill-to-Step Mapping (OpenSpec)

| OpenSpec step | Companion skill | Why |
|---------------|-----------------|-----|
| design | `superpowers:brainstorming` (if exploratory) | explore alternatives first |
| apply | `superpowers:test-driven-development`, tech skills (`fp-rust`, ...) | TDD per task, language conventions |
| post-apply | `superpowers:verification-before-completion` | evidence before done |
| on failure | `superpowers:systematic-debugging` | root-cause, not patch |

With the superpowers method the skills are the method itself, and the
derivative names them instead of this table: its header names the
execution skill, and constraints 1, 9 and 10 name
`test-driven-development`, `verification-before-completion` and
`systematic-debugging`. Under the vanilla method the derivative names no
discipline skill and states each rule itself.

## The Generic Phase Context

`hsdd-context/{phase-id}.md`. Fixed sections, in this order. Text in braces is
filled; everything else is literal.

```markdown
<!-- hsdd-phase-context {"phase":"{phase-id}","spec":"{spec-sha}","date":"{YYYY-MM-DD}"} -->
# Current Phase: {phase-id} - {Phase Name}

## Goal

{the phase's Scope value, verbatim}

## Node
- Node: {node-id} · {the node's Purpose value, verbatim}
- Owns: {Owns, verbatim}
- Does not own: {Does not own, verbatim}
- Isolation strategy: {Isolation strategy, verbatim}

## Phase

{the phase's bullet block, verbatim, except that in its Gate the words
`node default` are replaced by the plan's default gate command in backticks}

## Contracts
### {contract-id}@{version} · {consumes|produces|referenced} · {status}

**Interface**

{the contract's Interface section body, verbatim}

**Guarantees**

{the contract's Guarantees section body, verbatim}

**Validation**

{the contract's Validation section body, verbatim}

## Decisions
### ADR-{nnn}: {title} · {status}

**Decision**

{the ADR's Decision section body, verbatim}

**Consequences**

{the ADR's Consequences section body, verbatim}

### {node-id} {D-id} · node decision

{the decision's entry in the node spec's Decisions section, verbatim}

## Open questions
- {OQ-id} · {status} · {the Question cell, verbatim}

## Discipline
- Test-first: write each behavior's failing test, and see it fail, before
  the code that makes it pass. A test of behavior that a merged dependency
  phase already delivered fails first against the tree before that phase,
  or against a named mutant; the verification doc's Observed says which.
- Commits: every commit of this phase names {phase-id} in its message, so
  the checkpoint and a sweep can attribute it.
- Governance freeze: change nothing under hsdd/ except this phase's
  verification doc; contracts, ADRs, specs and conventions change only
  through hsdd-contract, hsdd-adr and hsdd-reconcile.
- Consume contracts only: build against the Interface and Guarantees of
  each contract above that this phase consumes or produces, test against
  the fixtures their Validation names, and never build against another
  node's internals.
- Referenced: {each referenced contract-id@version}. Not consumed or
  produced by this phase; use each only as this phase's Scope says.
- Contract wrong mid-phase: pause at a task boundary; write the gap, in
  request or amend wording, under the verification doc's Outstanding and
  stop; the human records it in the node's plan, renegotiates at the root
  through hsdd-contract, and propagates the change into this phase's branch;
  re-run the phase switch; resume. Never improvise around the contract.
- Verification doc: hsdd/verify/{phase-id}.verification.md from
  hsdd/templates/verification.md at {review tier} depth. Every Learning
  carries one disposition before sign-off; "- none" is valid, silence is not.
- Contract replay: the gate validates this phase's real output against the
  schema and reproduces the fixtures of {each produced contract-id@version}.
- Grandfathered: {contract-id@version} carries validation: grandfathered and
  this phase produces it. Its schema or fixtures must exist at
  hsdd/contract/schema/{slug}.schema.json or hsdd/contract/fixture/{slug}/
  before the gate passes; if they do not, pause and ask for them at the root
  through hsdd-contract.

## Links (spec {spec-sha})
- Phase section: hsdd/spec/{node-id}.md, heading "{the phase's heading line as written, with its ### marks}"
- Node spec: hsdd/spec/{node-id}.md
- {contract-id}@{version}: hsdd/contract/{contract-file}
- ADR-{nnn}: hsdd/adr/{adr-file}
- Conventions: hsdd/conventions.md
- Verification template: hsdd/templates/verification.md
- Source: {path}, defines {the ids of its Defines line}
```

**Filling it:**

- **Goal:** the phase's Scope value. When the Scope is a list, its items
  are copied as a list that starts at the left margin, each item verbatim.
  A node field whose value is a nested list keeps its items as a nested
  list under its line in the context's `## Node` section.
- **Blank lines:** every copied body and every bold label line
  (`**Interface**`, `**Decision**`) has one blank line before it and one
  after it, as the template shows. Without them a label that follows a list
  renders as part of the list.
- **Gate:** the words `node default` are replaced by the plan's default
  gate command in backticks, and the rest of the line stays as written. A
  Gate that reads `node default plus contract replay for {slug}: ...` keeps
  everything after those two words.
- **Node fields** come from the node's own spec file (`hsdd/spec/{node-id}.md`):
  its field block, under `## Node` or directly under the title. When the file
  has no field block, use the `### {node-id}: …` block embedded in the parent's
  spec.
- **Contracts:** every contract the phase's Consumes or Produces names, in that
  order, one subsection each. Find each by its frontmatter `id` and
  `version`, never by its filename: a later version lives in
  `{slug}.v{n}.md`. Then every other contract the file names as
  `{contract-id}@{version}`, in the Phase block or inside a contract
  subsection, gets a `referenced` subsection, in the order the file first
  names it. A referenced subsection can name another contract: repeat until
  every contract id in the file has a subsection. Each subsection carries the
  contract's Interface, Guarantees and Validation; a contract with no
  `## Validation` section has no Validation block. The label is
  `**Guarantees**`, and its body is the body of the contract section whose
  heading starts with `## Guarantees`. A contract's own headings are copied
  as written, at the level they have; a contract subsection of the context
  is told from them by the ` · ` in its heading. A contract named with
  `(ext)` or otherwise external and with no file under `hsdd/contract/` gets
  the subsection heading `### {contract-id}@{version} · consumes · external`
  (or `produces`, or `referenced`) and the single line
  `External contract; no file in hsdd/contract/.`, and the switch warns. When
  the file names no contract, omit the section.
- **Decisions:** the ADRs the phase's Governed by names, the ADRs each
  contract in the Contracts section names in its `governed_by` frontmatter,
  every ADR whose `affects` frontmatter names such a contract, and every
  ADR that an inlined ADR or an inlined node decision names; each once, in
  ADR number order. A `proposed` ADR keeps its subsection and gains the line
  `Not binding until accepted.` under its heading. Then every node decision
  the Phase block cites: a bare `D{n}` (a range `D{n} to D{m}` cites each id
  in it) from the phase's own node, and a decision cited with a node id in
  front (`acme.web D4`) from that node's spec. Each is copied verbatim from
  the Decisions section of its node's spec, the own node's first, in number
  order, then other nodes' in the order the Phase block first names each
  node, in number order within a node. When
  there are no ADRs and no cited node decisions, omit the section.
- **Open questions:** every open-question id that the file names: in the
  Phase block, in an inlined contract, in an inlined ADR or in an inlined
  node decision. Each line takes the status and the question from the
  owning spec's table. The lines stand in the order in which the file first
  names each id, from the top. Omit the section when there are none.
- **Contract replay and Grandfathered lines:** read each produced
  contract's frontmatter. Every produced contract gets a place in the replay
  line; a contract with `validation: grandfathered` also gets its own
  Grandfathered line. Omit each line when it has nothing to say. The emitted
  lines carry no parenthetical.
- **Referenced line:** names every `referenced` contract, in the Contracts
  section's order. Omit it when there is none.
- **Links:** one line per contract with a file in `hsdd/contract/`; an external
  contract gets no Links line. The Phase section line quotes the heading
  line as written, with its `###` marks. After the fixed lines, write one Source line
  for each document that the node's `Sources` field names: its path, and the
  ids that its entry in the root spec's `## Sources` says it defines, copied
  verbatim. The path stands alone, without the section notes that the field
  puts after it, and the ids stand without the closing period of the Defines
  line. These lines say where the source ids in the copied text
  (`AC-1.2`, `RFC §3`) are defined. When the entry names no ids, or the
  root lists its sources on one line each, the line is the path alone. Omit
  the lines when the node has no `Sources` field.
- **Spec SHA:** `git -C hsdd rev-parse --short HEAD`. If
  `git -C hsdd status --porcelain -- spec contract adr conventions.md` prints
  anything, append `-dirty` and warn: the file cites text that is not
  committed.
- **Date:** today, `YYYY-MM-DD`.

**Rules:**

1. **Selection, never authorship.** Every line is a verbatim excerpt from a
   governance file, a fixed text from the template above, or a link. Write no
   sentence of your own into the file. Do not summarize a contract, reorder its
   guarantees, or drop a line you judge unimportant.
2. **Self-contained.** Every contract, ADR and OQ id the file names, and
   every node decision the Phase block cites, a bare `D{n}` or one with a
   node id in front, has its text inline in its section; a contract the
   phase neither consumes nor produces is inlined as `referenced`. A source
   id (`AC-1.2`, `RFC §3`) has its place instead of its text: the Source
   line of the document that defines it. Other phases' ids are never
   inlined, and appear only where the phase's own fields name them: its
   Dependencies and Collides with lines, or its Scope, copied verbatim.
3. **Push, not pull.** The links are for provenance and escalation. They never
   replace an inline excerpt.
4. **No truncation.** A context too large to read signals a phase that touches
   too much; the fix belongs in the phase plan, through `hsdd-phase-plan`.
5. **Rewritten whole.** Every switch overwrites the file. Never append, never
   patch by hand.

## The OpenSpec Derivative

`openspec/config.yaml`. The project-wide `context:` sections and the `rules:`
list are written at Setup and never touched by a switch. The phase block is the
generic file's body (everything after its first line, the stamp) between the
markers, indented two spaces as the YAML block requires.

```yaml
context: |
  ## Artifact Compliance
  After writing any artifact, re-read each rule and verify the content satisfies
  every rule. Fix violations before reporting completion.

  ## Project: <name>
  <1-2 sentence description>

  ## Tech Stack
  <language, framework, build system>

  ## Architecture Principles
  <3-5 bullets from the system spec or CLAUDE.md>

  ## Development Discipline
  - TDD (red-green-refactor): use superpowers:test-driven-development at apply.
  - <tech-specific>: use <skill> when writing <language>.
  - Conventions: see hsdd/conventions.md

  <!-- hsdd-phase-context:begin -->
  {the generic file's body, every line indented two spaces; blank lines stay blank}
  <!-- hsdd-phase-context:end -->

rules:
  proposal:
    - "If the Current Phase review tier is gate-only or spot-check, keep the proposal brief: a few lines stating what and why."
    - "Scope this proposal to a single HSDD phase."
    - "Reference the phase scope, consumed/produced contracts, and gate."
    - "Include the review tier (gate-only, spot-check, full-review)."
    - "Name the change's capability after a stable feature area of the node, not after the phase; use a per-phase capability name only when genuinely parallel phases would contend on the same capability spec."
  specs:
    - "Every requirement MUST have at least one WHEN/THEN scenario."
    - "Scenarios must be directly translatable to TDD test cases."
  design:
    - "If the Current Phase review tier is gate-only, skip design.md entirely; if spot-check, write design.md only when the phase settles a real design decision. Only full-review phases always get a full design.md."
    - "Follow FP-first architecture: types -> pure functions -> effects -> composition."
    - "Justify decisions with rationale and alternatives; flag risks with mitigations."
  tasks:
    - "Order tasks for TDD: test first, then implementation."
    - "Each task completable in one red-green-refactor cycle."
    - "Include a gate task that runs the phase gate command."
    - "After the gate task, add a documentation task that writes the verification doc at hsdd/verify/{phase-id}.verification.md following hsdd/templates/verification.md, at the depth the phase's review tier requires (gate-only: slim; spot-check: short; full-review: full), with every Learning dispositioned or '- none'."
    - "Never update hsdd/conventions.md or hsdd/contract/ from a phase; governance changes are made at the root (hsdd-contract / hsdd-reconcile)."
```

Only valid artifact ids are `proposal`, `design`, `specs`, `tasks`. Adding any
other id makes OpenSpec reject the config. Quote any rule containing `: `.

## The Superpowers Derivative

`hsdd-context/superpowers/{phase-id}.md`:

```markdown
<!-- hsdd-derivative {"method":"superpowers","phase":"{phase-id}","spec":"{spec-sha}","date":"{YYYY-MM-DD}"} -->
# Current Phase: {phase-id} - {Phase Name}

> Start with superpowers:writing-plans, given this file's path. Do not start
> at brainstorming: this phase was designed and reviewed in HSDD. Save the
> plan under docs/superpowers/plans/ in this repository, never under hsdd/.
> The execution method is superpowers:{execution skill}: the plan header
> names it, and the plan is executed with it.

## Global Constraints

1. Every plan task except the last follows superpowers:test-driven-development:
   it starts with a step that writes a failing test and records its failing
   output. Implementation follows. When a merged dependency phase already
   delivers the behavior a test covers, the step runs the test against the
   commit before that phase, or against a named mutant, and records which.
2. The last task writes the verification doc, and it is the only task without
   a failing-test step.
3. The plan has at most {N} tasks: the phase is sized to one review sitting.
4. Before the last task, run the gate `{gate command}` and keep its output for
   the verification doc's Observed section.
5. The last task writes hsdd/verify/{phase-id}.verification.md from
   hsdd/templates/verification.md at {review tier} depth, fills every section
   the template asks for at that depth, writes "- none" or dispositioned
   entries under Learnings, and leaves Sign-off for a human reviewer.
6. Nothing under hsdd/ changes except that verification doc. Contracts, ADRs,
   specs and conventions change only through hsdd-contract, hsdd-adr and
   hsdd-reconcile.
7. Build against the Interface and Guarantees of each consumed or produced
   contract in the Contracts section below (if any), test against the
   fixtures their Validation names, and never build against another node's
   internals. Use a `referenced` contract only as the phase's Scope says.
8. Review tier {review tier}: {tier line}.
9. Every claim that a task is done, a test passes or a defect is fixed
   follows superpowers:verification-before-completion: it cites the command
   that was run and the output it printed, never an inference from the diff.
10. A test that fails when it should pass, or behavior the plan did not
    expect, goes through superpowers:systematic-debugging: find the root
    cause before any fix.
{11. When writing {language}, use {skill}. One numbered line per installed tech skill.}

## Plan check

Run this after writing-plans' self-review, before execution starts.

- [ ] The plan's Global Constraints contain constraints 1 to {last} above, verbatim.
- [ ] The plan header names superpowers:{execution skill} as its execution
      sub-skill, and no other.
- [ ] Every `### Task N:` except the last starts with a failing-test step.
- [ ] The last task writes the verification doc named in constraint 5.
- [ ] The plan has at most {N} tasks.
- [ ] The plan is saved under docs/superpowers/plans/.

<!-- hsdd-phase-context:begin -->
{the generic file's body, verbatim}
<!-- hsdd-phase-context:end -->
```

**Filling it:**

- **{N}** is the number of tasks in the phase's Size estimate, whichever
  word follows it (`<= 7 tasks` and `<= 7 OpenSpec tasks` both give 7). With no
  number there, use 8, the sizing ceiling.
- **{gate command}** is the phase's Gate, with `node default` resolved, as in
  the generic file. Constraint 4 takes that resolved value. Write the
  template's backticks only when the value is one bare command. A value
  that already carries backticks is written as it is, never with a second
  pair.
- **{tier line}** is one of these three, by the phase's Review tier:
  - gate-only: `no design discussion in the plan; slim verification doc`
  - spot-check: `design notes only for a decision this phase actually settles; short verification doc`
  - full-review: `design rationale for every non-obvious choice; full verification doc`

  The lines carry no period: constraint 8 ends with the one period of the
  template.
- **{execution skill}** follows the phase's Review tier: `executing-plans`
  at gate-only and spot-check, `subagent-driven-development` at
  full-review. The tier already says how much independent review a phase
  earns: `executing-plans` runs one context and one final review;
  `subagent-driven-development` adds a fresh implementer and a fresh task
  reviewer for every task.
- **Constraint 11** is one line per installed tech skill that `conventions.md`
  or `CLAUDE.md` names (`When writing Rust, use fp-rust.`), numbered 11, 12,
  … With none, there is no constraint 11 and `{last}` is 10. The braces of
  the template line are never copied.

### Running a phase with superpowers

1. Start a session in the implementation repo with
   `superpowers:writing-plans` and the derivative's path. Do not start at
   brainstorming, and do not say only "implement this phase": the session
   bootstrap sends a bare build request to brainstorming.
2. Run the derivative's Plan check before execution starts, and fix every
   unticked item in the plan.
3. Execute with the skill the derivative's header names, by review tier:
   `superpowers:executing-plans` at gate-only and spot-check,
   `superpowers:subagent-driven-development` at full-review.
4. The last task writes the verification doc. Superpowers keeps test evidence
   only in its implementers' reports, in a workspace it deletes after the final
   review; the verification doc is where the evidence lasts.

## The Vanilla Derivative

`hsdd-context/vanilla/{phase-id}.md`. Text in braces is filled by the switch.
Text in angle brackets, inside the form of the plan file, is filled by the
coding session. A whole line in braces is written once for each thing it
names, or not at all. Everything else is literal. The block is fenced with
four backticks, because the form of the plan file is a fenced block inside
it.

````markdown
<!-- hsdd-derivative {"method":"vanilla","phase":"{phase-id}","spec":"{spec-sha}","date":"{YYYY-MM-DD}"} -->
# Current Phase: {phase-id} - {Phase Name}

> Implement this phase by the Procedure below, under the Rules. The phase
> was designed and reviewed in HSDD: do not reopen its design, and write no
> new specification for it. The person who started this session asks for
> every step of the Procedure, its commits included, and chose the branch:
> commit on the branch the session starts on, and create or switch to no
> other. The Procedure and the Rules hold whatever tools and skills the
> session has. Never edit this file.

## Procedure

1. Read this whole file. Then read the project documents that Rule 8
   names, and the code and the tests that the phase will change.
2. If hsdd-context/vanilla/{phase-id}.plan.md exists, a session started
   this phase before. Do not plan again, and skip steps 3 and 4. Check
   that file against the Plan check below, change it only where an item
   fails, and continue at step 5 with its first task that is not ticked.
   Changes in the tree that no commit holds belong to that task.
3. Write the plan before any code. Use the harness's built-in planning (a
   plan mode, a plan tool, a task list) when it has one. When it has none,
   write the plan as a numbered list in the session. Every task except the
   last names the Goal items it delivers and the failing test it starts
   with. When the Goal is one block of text, each deliverable it names is
   an item. The last task writes the verification doc. Change the plan
   until every item of the Plan check holds. If the harness asks a person
   to approve the plan, wait for the answer. Then save the plan as
   hsdd-context/vanilla/{phase-id}.plan.md, in the form the Plan file
   section below gives.
4. Before the first change to the code, write the commit the phase starts
   from into the plan file. Then run the tests that the node's code
   already has{baseline clause}. A node with no code yet has none, and
   this phase's gate is not run here. If a test fails, stop (Rule 5): a
   phase starts from a passing tree.
5. Build one task at a time. Write the task's test and run it. See it
   fail, as the Test-first line of the Discipline section says, for the
   reason the task expects. Write the least code that makes it pass. Clean
   up while the tests pass. Run the tests of the code the task touched.
   Tick the task in the plan file, and change the file if the plan
   changed. Commit: one commit per task, with its tests, its code and the
   plan file.
6. Read the diff of the whole phase, from the commit of step 4, against
   the Goal and the Rules. {agent review line}Fix each finding test-first,
   or keep it for the verification doc's Outstanding. Commit the fixes in
   one commit.
7. Run the gate {gate command} and keep its output. A change to the code
   or to a test after that run means the gate runs again.
8. Do the last task. Write the verification doc that the Discipline
   section names: fill every section its template asks for at that depth,
   put the gate's output under Observed, and leave Sign-off for a human
   reviewer. If the file exists from an earlier stop, complete it and keep
   each Outstanding entry that still holds. Tick the last task in the plan
   file. Commit the verification doc and the plan file.{submodule line}
9. Copy the Completion check below into the report and tick each item
   that holds. An item that does not hold sends the work back to its step.
   Report with it the commits, the gate's output, the paths of the plan
   file and the verification doc, and every Outstanding item and Learning.

## Plan check

- Every item of the Goal has a task, and every task except the last names
  the Goal items it delivers.
- Every task except the last starts with a failing test.
- A task replays the fixtures of {each produced contract-id@version}.
- The plan has at most {N} tasks, and the last one writes the verification
  doc.

## Plan file

```markdown
<!-- hsdd-plan {"method":"vanilla","phase":"{phase-id}"} -->
# Plan: {phase-id} - {Phase Name}

Starts from: <commit>

## Tasks

- [ ] 1. <what the task builds>
  - Delivers: <the Goal items>
  - Test first: <the failing test the task starts with>
- [ ] <n>. Write the verification doc

## Design notes

<what Rule 1 asks for; leave the section out when it asks for none>
```

## Rules

The Discipline section below holds together with these.

1. Review tier {review tier}: {tier line}.
2. Every claim that a task is done, a test passes or a defect is fixed
   cites the command that was run and the output it printed, never an
   inference from the diff.
3. A test that fails when it should pass, or behavior the plan did not
   expect, has its root cause found before any fix. Never weaken, skip or
   delete a test, edit a fixture or a schema, or change the gate to get a
   pass. After three failed fixes of one failure, stop (Rule 5).
4. Build only what the Goal lists. Change no code that the Node section
   says this node does not own. What the work shows outside the Goal goes
   under the verification doc's Learnings or Outstanding, never into the
   code.
5. To stop means: write what blocks the work under Outstanding of the
   verification doc, starting the doc from its template if it does not
   exist; commit it as step 8 says; report; and do nothing more. Stop when
   this file contradicts itself or the code, when a project document
   contradicts a Rule or any section below the Completion check, or when a
   Goal item cannot be built inside these Rules and the Discipline
   section. Never guess.
6. Add a dependency that this file does not name only when a Goal item
   cannot be built without it, and name it with the reason under the
   verification doc's Observed.
7. When the harness has a skill or a tool for a step or a Rule here
   (planning, test-first work, debugging, review), use it. Where it differs
   from this file, this file holds. Give this file to every subagent that
   does part of the work.
8. Follow the project's own documents: every instruction file the harness
   loads, and {each project document path}. They decide how the code is
   written and structured: write nothing that contradicts them, and where
   they give a pattern, a structure or a name, use it and invent no other.
   Where one of them forbids a commit or a command that a step asks for,
   do not do it, and name the step and the document in the report.
{9. When writing {language}, use the skill {skill} if the harness has it. One numbered line per tech skill.}

## Completion check

- [ ] Every Goal item is delivered and has a test that was seen failing
      first, as the Test-first line says.
- [ ] Every task in the plan file is ticked.
- [ ] The gate ran after the last change to the code or to a test, and its
      output is under Observed.
- [ ] Every commit of the phase names {phase-id}.
- [ ] Nothing under hsdd/ changed except the verification doc.
- [ ] The verification doc has every section its depth asks for and a
      disposition or "- none" under Learnings, and its Sign-off is left
      for the reviewer.

<!-- hsdd-phase-context:begin -->
{the generic file's body, verbatim}
<!-- hsdd-phase-context:end -->
````

**Filling it:**

- **{N}**, **{gate command}** and **{tier line}** are filled as in the
  superpowers derivative. **{N}** is the number of tasks in the phase's Size
  estimate, or 8 with no number there. **{gate command}** in step 7 is the
  phase's Gate with `node default` resolved, written in backticks only when
  it is one bare command. **{tier line}** is the tier's line of the three
  that the filling rules of the superpowers derivative give. Those rules are
  the one place where the three lines are stated, and this rule repeats none
  of them. Rule 1 has the form of the superpowers derivative's constraint 8,
  so a tier line carries no period here either. Under the vanilla method
  "the plan" in a tier line is the plan file, and its design notes go under
  `## Design notes`. A command line with no words around it is one bare
  command, also when it joins several commands with `&&`, and a value that
  already carries backticks gets no second pair. The tier line is copied as
  it stands, with no word replaced.
- **{review tier}** is the phase's Review tier, as written.
- **{baseline clause}** in step 4 is `, with ` and the plan's default gate
  command in backticks, when the node's plan has a `**Default gate:**` line.
  Without that line it is empty.
- **{agent review line}** in step 6 follows the phase's Review tier. At
  gate-only and spot-check it is empty. At full-review it is this sentence,
  followed by one space:

  `Then have an agent that did not write the code review the same diff against this file: a subagent, or a fresh session, given this file and the diff and nothing else. When the harness can start neither, read the diff again yourself from its first line, and say in the report that no agent review ran.`

- **{submodule line}** in step 8 is empty, except under the
  standalone-spec-repo profile, where it is one space and this sentence:

  `Here hsdd/ is a git submodule: commit the verification doc inside it, and the plan file in this repository.`

  Pushing the submodule and moving the pointer stay with the person, as the
  conventions' profile says.
- **The third item of the Plan check**, the item on the replay of fixtures,
  names every contract that the phase
  produces, in the order of the Contract replay line of the Discipline
  section. A phase that produces no contract has no such item.
- **{each project document path}** in Rule 8 is the list of project
  documents that the switch finds (below), comma separated. Each path is
  written as it stands from the root of the repository, without backticks,
  and a comma and a space separate two paths. With an empty list the words
  `, and {each project document path}` are left out, and the sentence ends
  after "loads".
- **Rule 9** is a line that is written zero or more times: one line per tech
  skill that `conventions.md` or `CLAUDE.md` names for a language of the
  node's code
  (`When writing Rust, use the skill fp-rust if the harness has it.`),
  numbered 9, 10 and so on. A skill that they name for another language, or
  in a list of examples with no language of the node, gives no line. The
  switch does not check whether the skill is
  installed: the coding session may run on another harness. With no such
  skill there is no Rule 9. The braces around the template line mark it as
  such a line, and they are never copied.
- **`hsdd-context/`** in steps 2 and 3 is the default. Where the conventions
  override it, the switch writes the overriding directory there and in the
  entry prompt it reports.
- **Line breaks.** The switch fills each slot where it stands and keeps the
  template's line breaks. It does not wrap the text again, so a filled line
  may be longer or shorter than the lines around it. An empty slot leaves
  nothing behind: the text before it and the text after it join as the
  template has them.
- **The form of the plan file** is copied as it stands, with the phase id
  and the phase name filled. Its angle brackets stay: the session fills
  them.
- **The body** between the markers is the generic phase context without its
  first line, the stamp. It is copied, never retyped, and the equality check
  of the switch holds it equal.

A filled derivative has no template brace left. The braces that remain above
the begin marker are the JSON of its two stamp lines: its own first line, and
the first line of the form of the plan file.

**Finding the project documents:**

A project document is a document of the implementation repo that says how
its code is written or structured: an `AGENTS.md` or `CLAUDE.md` for agents,
an `ARCHITECTURE.md` for people, a harness's rules files. The generic phase
context does not carry them, because it is a selection from governance files
only. A harness loads some of them by itself and not others, and a subagent
may see none. So the switch finds them and names them in Rule 8. The list
is, in this order:

1. each path of the conventions' optional `**Project documents:**` line that
   exists in the implementation repo;
2. each of `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md` and
   `.cursor/rules/` that exists at the root of the implementation repo and is
   not yet in the list.

The line holds paths from the root of an implementation repo, separated by
commas, or the word `none`. A missing line reads as `none`. A path of the
line that does not exist is left out of Rule 8, and the switch's report
names it. Under the standalone-spec-repo profile the conventions file is
shared by several implementation repos, so there the missing path is left
out and not reported.

The switch names paths and copies no text from them: the session reads them
at step 1 of the Procedure.

### Running a phase with the vanilla method

1. A person, or an agent that runs the phase for a person, gives the entry
   prompt to a coding session in the implementation repo, on the branch
   where the phase is built (the conventions' execution protocol says
   which): `Implement hsdd-context/vanilla/{phase-id}.md`. The session
   creates and switches no branch. The file to name is the vanilla
   derivative, not the generic phase context, which has no Procedure, no
   Plan check, no Rules and no Completion check.
2. The session follows the derivative's Procedure. It ends with the report
   of step 9, or with a stop.
3. The reviewer reviews at the phase's tier and signs the verification doc,
   as under the other methods.

A stop leaves its reason under the verification doc's Outstanding, in a
commit. The person settles it by the same paths as under the other methods:
a contract gap goes to the root through `hsdd-contract`, a plan gap through
`hsdd-phase-plan`, and a gap in a project document to whoever owns that
document. Then the switch is run again, the derivative is rewritten whole
and the plan file stays, and a session that gets the entry prompt resumes by
step 2 of the Procedure.

## Phase Context Switch (before the coding session)

1. **Profile check first (standalone-spec-repo only).** Before reading anything
   through `hsdd/` except the conventions' `**Main line:**` (the spec repo's
   branch that "main" means, `main` when absent), verify the submodule
   pointer references a commit on that main line. A pointer off it is stale
   or forked truth, and every line below would be read from it: stop and
   re-point the submodule to the main line, or get explicit human
   confirmation. Same reason `hsdd-checkpoint` pins baselines
   before reviewing content. The profile is declared by a line of
   `hsdd/conventions.md` that starts with `Profile: standalone-spec-repo`,
   with or without bold marks. The same words inside a sentence declare
   nothing.
2. **Find the phase.** Open the leaf-parent node spec and its `## Phase Plan`.
   Match the requested phase by its full id or by the short form the headings
   use; the files are named by the full id. Read the method from `--method` if
   given, else from conventions.
3. **Gate.** If the phase's Gate contains the words `node default` and the
   plan has no `**Default gate:**` line, stop and report the missing line.
   Never invent a command. Replace only those words, and keep the rest of
   the Gate as written.
4. **ADRs.** If a referenced `ADR-NNN` has no file under `hsdd/adr/`, it was
   never materialized: stop and author it with `hsdd-adr` first. You must not
   invent the decision; the human supplies it. If the decision content is not
   available, author the ADR as `status: proposed` with the Decision left as an
   explicit TODO, and it enters the context as not binding. Do not silently
   drop the reference.
5. **Next-runnable check.** Warn if the phase already has
   `hsdd/verify/{phase-id}.verification.md` on the spec repo's main line
   (the conventions' `**Main line:**`, `main` when absent; it shipped), or,
   for OpenSpec, if its change is already under `openspec/changes/archive/`.
   Warn if a dependency phase has neither a verification doc nor a merged
   branch: its contracts and decisions may not be what this phase expects.
   A merged branch is a branch of that phase merged into the main line;
   where phases are built on the main line itself, the verification doc
   alone decides.
   A dependency phase is a phase id that the phase's Dependencies field or
   its Depends on cell names. When Dependencies names a node that this
   phase waits for, the dependency phases are every phase of that node over
   a `hard` edge, and otherwise the phases of that node in the
   `produced_by` of each contract that this phase consumes from it. The
   edges between two nodes are the ones the Dependencies section of their
   parent's spec declares. A node
   that the field names only to say that it need not have shipped is not a
   dependency. That holds when the field says so for the gate, even if the
   Verification line uses that node once it has shipped.
6. **Reconcile check.** If any contract the phase consumes or produces has
   `phase_ids: provisional` or is `status: draft`, or the node's plan has an
   unresolved `request` naming it, warn and recommend `hsdd-reconcile` first.
   An emission line that reads `No governance changes.` and holds no entry
   gives no warning.
   If the phase is listed under a request's `waiting phases`, stop and
   require explicit human confirmation before proceeding.

   In a `request` entry written before v0.19 the sub-item that lists the
   phases has another label. Read the sub-item that lists phase ids as
   `waiting phases:`, whichever label it has.
7. **Template check.** If `hsdd/templates/verification.md` is missing, copy
   `templates/verification.md` verbatim from this skill now, whatever the
   method, and say so in the report. If it exists but has no `## Learnings`
   heading (a copy from before v0.10), replace it with this skill's template,
   verbatim, and say so: the project's copy is a verbatim copy, never edited
   by hand, and verification docs already written are never touched. If it
   has `## Learnings` and still differs from this skill's template, leave it
   and report the difference in one line. The context's Links section and the
   superpowers derivative's constraint 5 both point at it; a switch that
   leaves it missing or stale hands the coding session a dangling obligation.
8. **Write the generic phase context** from the template above.
9. **Self-contained gate.** Check rule 2 against the file you wrote: list every
   `@v`, `ADR-` and `OQ` id in it, and every `D{n}` in the Phase block, bare
   or with a node id in front (`acme.web D4`), and confirm each has its
   subsection or line.
   A contract id with none gets a `referenced` subsection, which can name
   further ids: list again until none is missing. Fix the file, never the
   rule.
10. **Write the derivative** for the method: replace the content between the
   markers in `openspec/config.yaml`, or write
   `hsdd-context/superpowers/{phase-id}.md`, or, for the vanilla method, find
   the project documents and write `hsdd-context/vanilla/{phase-id}.md`. Do
   not touch the project-wide context or the rules. For superpowers, check
   that every skill the derivative names is installed (`writing-plans`, the
   execution skill, `test-driven-development`, `verification-before-completion`,
   `systematic-debugging`), as Setup's step 3 discovers skills, and warn
   for each one that is not; the derivative keeps its text either way.
   When `openspec/config.yaml` has no markers (a config written before
   v0.9.0), replace its earlier phase blocks (`## Current Phase`,
   `## Contracts from Prior Phases / Nodes`, `## Governing Decisions`, from
   the first of them through the end of the last) with the marked block, keep
   everything else, and say so once in the run report. For the vanilla
   method, check the installation of no skill and never write the plan file;
   when `hsdd-context/vanilla/{phase-id}.plan.md` exists, leave it as it is
   and say so in the report.
11. **Equality check.** The generic body must equal the text between the
    markers. For superpowers:
    `diff <(tail -n +2 hsdd-context/{phase-id}.md) <(sed -n '/hsdd-phase-context:begin/,/hsdd-phase-context:end/p' hsdd-context/superpowers/{phase-id}.md | sed '1d;$d')`.
    For OpenSpec:
    `diff <(tail -n +2 hsdd-context/{phase-id}.md) <(sed -n '/hsdd-phase-context:begin/,/hsdd-phase-context:end/p' openspec/config.yaml | sed '1d;$d' | sed 's/^  //')`.
    For the vanilla method:
    `diff <(tail -n +2 hsdd-context/{phase-id}.md) <(sed -n '/hsdd-phase-context:begin/,/hsdd-phase-context:end/p' hsdd-context/vanilla/{phase-id}.md | sed '1d;$d')`.
    Each prints nothing. Any output is a defect in the derivative: rewrite it.
12. **Report:** the files written, the method, the spec SHA (and any `-dirty`
    warning), every warning above, and for superpowers the exact line to start
    the session with:
    `Use superpowers:writing-plans to plan hsdd-context/superpowers/{phase-id}.md`.
    For the vanilla method, also the project documents that Rule 8 names,
    each path of the conventions' line that does not exist, and the exact
    line to start the session with:
    `Implement hsdd-context/vanilla/{phase-id}.md`.

The `/hsdd-phase {phase-id} [--method vanilla|openspec|superpowers]` slash
command, if installed, runs this switch.

**`config.yaml` is ephemeral.** The phase block between the markers is
per-session working state, rewritten by every switch. After any merge,
conflicts in `openspec/config.yaml` carry no information: take either side and
re-run the switch (see the conventions file's execution protocol). The files
under `hsdd-context/` never conflict: each phase has its own.

## Verification Doc Template

The OpenSpec documentation task (the tasks rule), the superpowers last task
(constraint 5) and the vanilla derivative's last task (step 8) all write each
phase's verification doc from a fixed template, not from a description. On
first setup, copy the bundled
`templates/verification.md` **verbatim** from this skill into the project as
`hsdd/templates/verification.md` (this skill's base directory is printed when
the skill loads), the same precedent as `gen-registry.mjs` in `hsdd-contract`:
copy the file, never retype it. A retyped template drifts (a paraphrased
Outstanding section or a dropped Sign-off silently loses the gate condition
below).

The template's depth scales with the review tier (gate-only: slim; spot-check:
short; full-review: full), but every tier keeps the Sign-off section. **The
review gate is not passed while an Outstanding item lacks a disposition**
(`verified` | `waived (reason)` | `deferred to {phase-id}`).

## Quality Gates

- [ ] The generic file exists at `hsdd-context/{phase-id}.md`, named by the
      full phase id, with a stamp naming the spec SHA (and `-dirty` when it
      applies).
- [ ] Every line in it is a verbatim excerpt, template text, or a link.
- [ ] The self-contained gate passed: every contract, ADR and OQ id named,
      and every node decision the Phase block cites, bare or with a node id
      in front, has its text inline, or its external one-liner.
- [ ] Every contract subsection is headed `consumes` or `produces` exactly as
      the Phase block's Consumes and Produces say, or `referenced` for any
      other contract the file names, and carries the contract's Validation
      section when it has one.
- [ ] The derivative for the method was written, and the equality check
      printed nothing.
- [ ] For OpenSpec, the project-wide context and `rules:` are unchanged.
- [ ] For superpowers, the Global Constraints and Plan check are filled, with
      no braces left; the header names the execution skill the phase's
      review tier selects, and constraints 1, 9 and 10 name their skills.
- [ ] For the vanilla method, the Procedure, the Plan check and the Rules are
      filled: above the begin marker no brace stands outside the two stamp
      lines, and the angle brackets of the plan file's form are kept; the
      Plan check has a replay item only when the phase produces a contract;
      Rule 8 names every project document that exists; no discipline skill
      is named; no plan file was written.
- [ ] Every stop (missing ADR, missing default gate, waiting phase) was
      honored; every warning is in the report.
- [ ] `hsdd/templates/verification.md` exists after the switch and has
      `## Learnings` (copied in step 7 if missing, replaced if it was a
      pre-v0.10 copy), and the report says which.
- [ ] The Contract replay line names every produced contract, and every
      produced contract with `validation: grandfathered` has its own
      Grandfathered line; both omitted only when they have nothing to say.

## Anti-Rationalization

| Thought | Reality |
|---------|---------|
| "I'll update the context after creating the change" | Too late: the session already started from stale context. Switch BEFORE `opsx:new`, `writing-plans` or the entry prompt. |
| "CLAUDE.md already has my conventions" | CLAUDE.md is not injected into OpenSpec instructions, and a superpowers implementer sees only its task and the Global Constraints. The derivative is what carries them. |
| "I'll remember to invoke TDD manually" | Sessions do not share memory. The derivative does. |
| "Every task already starts with a failing test; naming the TDD skill adds nothing" | A skill's rules load only when something names it, and `subagent-driven-development` has an implementer follow TDD only "if task says to". Constraint 1 names the skill, so every implementer and task reviewer sees it. |
| "Inject the whole node spec to be safe" | That defeats context isolation. The phase, its contracts and its decisions; links for the rest. |
| "This contract section is long, I'll summarize it" | Rule 1. A summary is your sentence, and the session will treat it as the contract. Copy it, or fix the phase plan if it is too much. |
| "The links are enough; the agent can open the contract" | Push, not pull. A link is for provenance; the text the phase depends on is inline. |
| "The phase uses this contract's fixtures, so I'll head it `consumes`" | The heading repeats the Phase block. A contract missing from Consumes and Produces is `referenced`, whatever the phase does with it; a phase that should consume it is a plan change, through hsdd-phase-plan. |
| "The ADR is referenced but has no file; I'll paraphrase it" | A referenced ADR with no file was never materialized. Author it with hsdd-adr. If the decision is unknown, author it `proposed` with a TODO; never invent an `accepted` decision. |
| "The contract is provisional but close enough" | Provisional means reconcile has not confirmed both sides; open `request` entries may still reshape it. Warn, and stop for phases that wait on an open request. |
| "The config conflict looks meaningful, I'll hand-merge both phase blocks" | The phase block is ephemeral working state. Take either side and re-run the switch. |
| "The derivative is close enough to the generic file" | The equality check exists because close enough is how two methods drift apart. Rewrite it until `diff` prints nothing. |
| "A design.md can't hurt for this gate-only phase" | It costs a full artifact plus review attention for a phase with nothing to decide. The tier sets the artifact profile; follow it. |
| "The submodule is a few commits behind; the context is probably fine" | A stale pointer injects governance that may have been amended or retracted on main. Bump the pointer first; it is one command. |
| "Superpowers will figure out the plan from 'implement this phase'" | A bare build request lands in brainstorming, which re-opens a design HSDD already reviewed. Start at writing-plans with the derivative's path. |
| "The template is missing but the derivative points at it; the implementer will find it" | They will write their own, and a retyped template drops the Sign-off rule. The switch copies it when missing; that is step 7. |
| "It is the vanilla method, so the generic phase context is the input" | The generic phase context has no Procedure. The input is `hsdd-context/vanilla/{phase-id}.md`, and the report prints the prompt that names it. |
| "This harness has a TDD skill, so I will name it in the vanilla derivative" | The session may run on another harness. The derivative states the rule; Rule 7 lets any harness use the skill it has. |
| "The vanilla derivative should repeat the Discipline lines so the session sees them first" | The session reads the whole file. A second copy of a rule is a copy that can differ. |
| "I will copy the important parts of ARCHITECTURE.md into the derivative" | A copied part is a summary that the session treats as the document. Rule 8 names the path, and the session reads the document. |
