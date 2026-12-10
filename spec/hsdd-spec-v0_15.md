# HSDD: Hierarchical Spec-Driven Development (v0.15 delta: the vanilla coding method)

> Delta specification. It adds a third coding method, `vanilla`, beside
> `openspec` and `superpowers`, and makes it the method that a new project
> is seeded with. A phase under the vanilla method is built by any coding
> agent from one file, with what the harness itself provides: its planning,
> its tools, its skills when it has some. The session is started with a
> prompt as short as "Implement {file}". The file is a new derivative of
> the generic phase context. It states the order of work and the rules in
> its own text, so that a session with no skill installed still plans
> first, saves its plan, works test-first, follows the project's own
> documents, runs the gate and writes the verification doc. Read it against
> v0.10.2, v0.11.0, v0.12.0, v0.13.1 and v0.14.0; only the changes are
> stated here. Everything in those documents not touched below still
> stands.

**Version:** 0.15.2
**Status:** For review (fourth draft: the owner's answers and the findings
of an independent check are applied)
**Date:** 2026-12-10
**Owner:** Purbo Mohamad
**Drafted from:** the owner's request of 2026-12-10 (a method usable with
any AI-assisted coding, started by a bare prompt; built-in planning when
the harness has it; test-driven development; a verification doc in the
same pattern as the other methods; further rules for quality at the
drafter's judgement); the owner's answers of the same day to the first
two drafts (the name `vanilla`; a plan file; the project's own documents
are followed; the new method is what a new project is seeded with; one
agent review per phase, not one per task; trials on Claude Code); a check
of the third draft by a fresh agent, which read it against the files it
edits (21 findings, all applied); `hsdd-config` as v0.14.0 leaves it; and
the superpowers derivative (v0.10.0 §9.8), which is the model for carrying
rules in a derivative. The trials of §10.2 ran on 2026-12-10, after the
draft; chapter 8 says what they showed and which texts they changed. §9.1
marks which decisions are the owner's and which are the draft's. This
document, v0.10.2, v0.11.0, v0.12.0, v0.13.1 and v0.14.0 are the whole
input for implementing the release.
**Supersedes (in part):** v0.10.0 §1.2 (the number of coding methods), §1.3
(what one coding cycle is), §1.5 and §1.6 (the `hsdd-config` row and the
cycle engine row), §5.3 (one trigger row added), §9.1 (the artifacts of a
coding method), §9.2 (when the switch is required; where the three
obligations travel), §9.6 (companion skills under a method that names
none), §9.9 (the values of the method; what a new project is seeded with),
§10.1 (how the artifact profile travels), §14.1 (one directory added to
the layout), §14.2 (the values of the `**Coding method:**` line; one
optional line added), §14.3 (the values of `--method`), §15.1 (rows
added), §15.3 (two artifacts added to the frozen set), §16.3 (the row on
re-implementing discipline), chapter 18 (rows added) and chapter 19 (terms
added; three terms reworded); v0.14.0 §6.5 (what a task is) and chapter 13
(lines of the conventions template). All other provisions are unchanged.

v0.15.1 adds chapter 11. It corrects the shape of a parent spec (v0.14.0
§4.5) at the owner's request of 2026-12-10: the root's Kind, the Kind
column of the child-node table, the colors of the diagram and the order of
work as waves. Chapters 1 to 10 are as v0.15.0 left them, except for this
paragraph, the version line, §1.4 and §1.5.

v0.15.2 corrects chapter 11 in place, at the owner's request of the same
day: the frame that stands for the parent has a dashed line and no fill
(§11.4). §11.6, §11.7 and §11.8 say what that changes for a diagram
written under v0.15.1.

---

## 1. What 0.15 Changes and Why

### 1.1 The problem

A project can run its phases with OpenSpec or with superpowers, and with
nothing else. Each method needs its own tooling: the OpenSpec CLI and its
`opsx` commands, or the superpowers plugin on a harness that supports it.
A team whose harness has neither cannot run a phase by the method at all.
A team that has one of them still pays the method's full cycle for a phase
that needs little of it.

The generic phase context already holds everything a coding session needs
about a phase, and it is method-neutral (v0.10.0 §9.7). What it does not
hold is the order of work. Each derivative adds that order by pointing at
its tool: OpenSpec's `rules:` shape the tasks, and the superpowers
derivative's Global Constraints travel into a plan that names skills. A
session that is handed the generic phase context alone has the rules of
its Discipline section and no procedure: nothing says plan first, nothing
says when the gate runs, and nothing checks the result before the session
reports that it is done.

### 1.2 What this release adds

- **The vanilla method** (chapter 3): a third value, `vanilla`, of the
  `**Coding method:**` line and of `--method`. It requires only what every
  coding agent has: it reads and edits files, runs commands and uses git.
  It uses built-in planning, subagents and skills when the harness has
  them and does not depend on any of them.
- **The vanilla derivative** (chapter 4): one file per phase,
  `hsdd-context/vanilla/{phase-id}.md`. It holds a Procedure of nine
  steps, a Plan check, the form of the plan file, the Rules that the
  Discipline section does not already state, a Completion check, and the
  generic phase context's body word for word.
- **The plan file** (§3.4): `hsdd-context/vanilla/{phase-id}.plan.md`,
  written by the session before the first change and kept up to date task
  by task. It is for the developer who wants to read the plan and for a
  session that resumes the phase.
- **The project's own documents** (§4.5): the session follows the
  repository's instruction and architecture documents, such as `AGENTS.md`
  and `ARCHITECTURE.md`. The switch finds them and names them in the
  derivative.
- **The entry prompt** (§3.2):
  `Implement hsdd-context/vanilla/{phase-id}.md`. The file carries
  everything else, so a longer prompt adds nothing.
- **The seeded method** (§3.5): a new project's conventions file is
  seeded with `vanilla`.
- **The switch** (chapter 5) writes the vanilla derivative under the
  method, runs the same equality check as for the other two derivatives,
  and prints the entry prompt.
- **Edits to texts** (chapter 6): `hsdd-config`, the conventions template,
  one sentence each of `hsdd-spec` and `hsdd-phase-plan`, the optional
  `/hsdd-phase` command, two model schemas of `hsdd-summary`, the README,
  the user's guide and the interactive guide.

### 1.3 What it does not change

- **The skill count.** Thirteen skills. `hsdd-config` gains a derivative.
- **The generic phase context (v0.10.0 §9.7, v0.14.0 chapter 9).** Not one
  line of it changes. A new method is a new derivative (v0.10.0 §9.9).
- **The verification document.** The same template, the same path, the
  same depth per review tier, the same Sign-off. A phase built under the
  vanilla method is done by the same definition as any other (v0.10.0
  §12.3).
- **The OpenSpec derivative and the superpowers derivative.** Unchanged,
  word for word. The section "The Superpowers Derivative" of `hsdd-config`
  is not edited at all.
- **An existing project's method.** A conventions file keeps its line, and
  a file with no line is `openspec`, as before (§3.5).
- **Human review.** The review tier, the gate and the Sign-off are the
  reviewer's, under every method.
- **Script behaviour.** No script reads or writes differently. Two schema
  files of `hsdd-summary` admit one more value (§6.5).
- **`hsdd-auto`.** An unattended run never implements a phase (v0.11.0
  §1.3), so no step text changes.

### 1.4 Versions

v0.15.0 follows v0.14.0 as a minor release. The v1.0 release criterion
(v0.10.0 chapter 17, the published case study) is unchanged. v0.15.1
follows as a patch release and is stated in chapter 11. v0.15.2 follows
it and corrects that chapter in place.

### 1.5 How to read this document

Chapters 2 to 7 are normative. Chapter 8 is informative. Chapter 9 states
the decisions, chapter 10 the acceptance criteria. Chapter 11 is the whole
of v0.15.1 and v0.15.2: §11.2 to §11.6 are normative, and it has its own decisions and
acceptance criteria. **Must** and **never**
are requirements; **should** is a default. A section number without a
version prefix refers to this document; "v0.10.0 §n" reads that section's
0.10.2 text, and "v0.14.0 §n" reads v0.14.0.

---

## 2. Vocabulary

- **Vanilla method.** The coding method whose value is `vanilla`: a phase
  is built by one coding session from the vanilla derivative, with the
  harness's own means.
- **Vanilla derivative.** The file `hsdd-context/vanilla/{phase-id}.md`:
  the generic phase context wrapped for the vanilla method (chapter 4).
- **Plan file.** The file `hsdd-context/vanilla/{phase-id}.plan.md`: the
  plan of a session under the vanilla method, saved in a fixed form
  (§3.4).
- **Harness.** The program that runs the coding agent: Claude Code,
  Cursor, Codex, or any other.
- **Built-in planning.** A harness's own way to write a plan before code: a
  plan mode, a plan tool or a task list.
- **Instruction file.** A file that a harness loads into a session by
  itself, from the repository or from the user's own settings:
  `CLAUDE.md`, `AGENTS.md`, a rules file.
- **Project document.** A document of the implementation repo that says
  how its code is written or structured, for people or for agents:
  `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE.md`, a harness's rules files, and
  others the project names (§4.5). Some are also instruction files. None
  is governance: nothing under `hsdd/` is a project document.
- **Bare harness.** A harness whose session has no skill, no instruction
  file and no project document. It may or may not have built-in planning
  and subagents. The vanilla method must work on it.
- **Entry prompt.** The prompt that starts the session of a phase under
  the vanilla method (§3.2).
- **Agent review.** A review of a phase's whole diff by an agent that did
  not write the code, before the human review (§4.4). Step 6 asks for it
  at full-review. On a harness that can start no second agent, none runs,
  and the report says so.
- **Stop.** What a session does when it must not go on: it writes what
  blocks the work under the verification doc's Outstanding, commits,
  reports and does nothing more (§4.1, Rule 5).

---

## 3. The Vanilla Method

### 3.1 What it is

Under the vanilla method one coding session builds one phase from one
file. The method adds no tool of its own. It has four parts:

- the vanilla derivative, which the switch writes (chapter 4);
- a session that follows the derivative's Procedure, started by the entry
  prompt;
- the plan file, which the session writes before the first change;
- the verification doc, which the session writes last, as under the other
  two methods.

The core invariant stands (v0.10.0 §1.3): one phase, one coding cycle, one
review gate. Wherever an earlier document says "OpenSpec cycle" or
"OpenSpec change", a project on the vanilla method reads "one session that
follows the vanilla derivative to its verification doc".

### 3.2 The entry prompt

```text
Implement hsdd-context/vanilla/{phase-id}.md
```

Any wording that names the file and asks for the work is an entry prompt.
The derivative's header tells the session how to proceed, so the prompt
needs no instruction. The derivative also says that the person who started
the session asks for every step of the Procedure, its commits included: a
harness that commits only when a person asks has been asked. It says too
that the person chose the branch: the session commits on the branch it
starts on and makes no branch of its own (§5.3). A person may
add an instruction of their own; §4.6 says which text holds when two
differ.

The file to name is the vanilla derivative, not the generic phase context.
§5.4 says what a session has when it is given the generic phase context by
mistake.

### 3.3 What the method needs, and what it uses when present

It needs a harness whose agent reads and edits files, runs shell commands
and uses git. Nothing else.

| The harness has | The session |
|-----------------|-------------|
| built-in planning | writes the plan with it, then saves it as the plan file (step 3) |
| no built-in planning | writes the plan as a numbered list in the session, then saves it |
| a step that asks a person to approve a plan | waits for the answer (step 3) |
| subagents or fresh sessions | starts one for the agent review at full-review (step 6) |
| neither | reads the diff a second time itself and reports that no agent review ran |
| a skill or a tool for planning, test-first work, debugging or review | uses it; the derivative holds where the two differ (Rule 7) |
| instruction files | follows them, with the project documents that the derivative names (Rule 8) |

### 3.4 The plan file, and what the method records

The session saves its plan as `hsdd-context/vanilla/{phase-id}.plan.md`
after the Plan check and before the first change. The form is fixed and
short: the commit the phase starts from, one item per task with the Goal
items it delivers and the test it starts with, and design notes when the
review tier asks for them (§4.1). The session ticks a task in the commit
that completes it, and changes the file in the same way when the plan
changes during the work.

The plan file is a record and an aid, not a gate. No person must read it
before the session continues, and no skill or script reads it. It serves
two readers:

- a developer who wants to see how the phase was cut into tasks, before or
  after the code;
- a session that resumes the phase. Step 2 of the Procedure is the rule:
  when the plan file exists, the session does not plan again and does not
  run the baseline again. It checks the file against the Plan check and
  continues at the first task that is not ticked.

What lasts after a phase under the vanilla method:

- the generic phase context, the vanilla derivative and the plan file,
  committed on the phase's branch like the superpowers derivative;
- the phase's commits: one per task with the tests and the code of that
  task, at most one with the fixes of step 6, and a last one with the
  verification doc. Each names the phase id;
- the verification doc.

### 3.5 Choosing it, and the seeded method

`hsdd/conventions.md` declares the project's method in its
`**Coding method:**` line: `vanilla`, `openspec` or `superpowers`.
`/hsdd-config {phase-id} --method {method}`, or the optional `/hsdd-phase`
command with the same flag, selects a method for one phase. A project on
OpenSpec or superpowers can therefore run a single phase under the vanilla
method, and the reverse.

**A new project is seeded with `vanilla`.** The conventions template
carries `**Coding method:** vanilla`, so a tree that `hsdd-spec` or
`hsdd-adopt` starts runs its phases under the vanilla method unless the
person names another. Where a skill decides the method by itself, in an
unattended run (v0.11.0 §12.1), it decides `vanilla` unless a source or
an owner fact names another.

**A conventions file with no line is still `openspec`.** That is the
reading every release since v0.10.0 has given, and a project that relies
on it has an OpenSpec project in its repository. Changing the reading
would move that project to another method without anyone deciding it.

The three methods differ in what they cost and what they add:

| | `vanilla` | `openspec` | `superpowers` |
|---|---|---|---|
| Needs | a coding agent | the OpenSpec CLI | the superpowers plugin and a harness that loads it |
| The method's own artifacts | a plan file | proposal, design, tasks, spec deltas | a plan file |
| Review inside the cycle | one agent review of the whole diff at full-review | OpenSpec's artifacts are reviewable before apply | a task reviewer per task at full-review |
| Where the rules travel | the derivative's own text | `config.yaml` rules | Global Constraints, copied into the plan |
| Evidence that lasts | the plan file, the commits, the verification doc | the archived change, the verification doc | the plan, the verification doc |

The vanilla method gives the least review inside the cycle and costs the
fewest agent runs. The human gate is the same under all three.

---

## 4. The Vanilla Derivative

### 4.1 The file

`hsdd-context/vanilla/{phase-id}.md`. Text in braces is filled by the
switch (§4.2). Text in angle brackets, inside the form of the plan file,
is filled by the session. A whole line in braces is written once for each
thing it names, or not at all. Everything else is literal. The block is
fenced with four backticks, here and in `hsdd-config`, because the form of
the plan file is a fenced block inside it.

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

### 4.2 Filling it

- **{N}**, **{gate command}** and **{tier line}** are filled as in the
  superpowers derivative (v0.10.0 §9.8, v0.14.0 §9.6): the number of tasks
  in the phase's Size estimate, or 8 with no number there; the phase's Gate
  with `node default` resolved, in backticks only when it is one bare
  command; and the tier's line of the three that the filling rules of the
  superpowers derivative give. Those rules are the one place where the
  three lines are stated; the filling rule of the vanilla derivative names
  that place and repeats no line. Rule 1 has the form of the superpowers
  derivative's constraint 8, so a tier line carries no period here either.
  Under the vanilla method "the plan" in a tier line is the plan file, and
  its design notes go under `## Design notes`. A command line with no words
  around it is one bare command, also when it joins several commands with
  `&&`, and a value that already carries backticks gets no second pair. The
  tier line is copied as it stands, with no word replaced.
- **{review tier}** is the phase's Review tier, as written.
- **{baseline clause}** in step 4 is `, with ` and the plan's default gate
  command in backticks, when the node's plan has a `**Default gate:**`
  line. Without that line it is empty.
- **{agent review line}** in step 6 follows the phase's Review tier. At
  gate-only and spot-check it is empty. At full-review it is this
  sentence, followed by one space:

  `Then have an agent that did not write the code review the same diff against this file: a subagent, or a fresh session, given this file and the diff and nothing else. When the harness can start neither, read the diff again yourself from its first line, and say in the report that no agent review ran.`

- **{submodule line}** in step 8 is empty, except under the
  standalone-spec-repo profile, where it is one space and this sentence:

  `Here hsdd/ is a git submodule: commit the verification doc inside it, and the plan file in this repository.`

  Pushing the submodule and moving the pointer stay with the person, as
  the conventions' profile says.
- **The third item of the Plan check**, the item on the replay of fixtures,
  names every contract that the phase
  produces, in the order of the Contract replay line of the Discipline
  section. A phase that produces no contract has no such item.
- **{each project document path}** in Rule 8 is the list that §4.5
  defines, comma separated. Each path is written as it stands from the
  root of the repository, without backticks, and a comma and a space
  separate two paths. With an empty list the words ", and
  {each project document path}" are left out, and the sentence ends after
  "loads".
- **Rule 9** is a line that is written zero or more times: one line per
  tech skill that `conventions.md` or `CLAUDE.md` names for a language of
  the node's code
  (`When writing Rust, use the skill fp-rust if the harness has it.`),
  numbered 9, 10 and so on. A skill that they name for another language, or
  in a list of examples with no language of the node, gives no line. The
  switch does not check whether the skill is
  installed: the coding session may run on another harness. With no such
  skill there is no Rule 9. The braces around the template line mark it as
  such a line, and they are never copied.
- **`hsdd-context/`** in steps 2 and 3 is the default. Where the
  conventions override it (v0.10.0 §14.1), the switch writes the
  overriding directory there and in the entry prompt it reports.
- **Line breaks.** The switch fills each slot where it stands and keeps the
  template's line breaks. It does not wrap the text again, so a filled line
  may be longer or shorter than the lines around it. An empty slot leaves
  nothing behind: the text before it and the text after it join as the
  template has them.
- **The form of the plan file** is copied as it stands, with the phase id
  and the phase name filled. Its angle brackets stay: the session fills
  them.
- **The body** between the markers is the generic phase context without
  its first line, the stamp. It is copied, never retyped, and the equality
  check of the switch holds it equal (§5.1).

A filled derivative has no template brace left. The braces that remain
above the begin marker are the JSON of its two stamp lines: its own first
line, and the first line of the form of the plan file.

### 4.3 What each part is for

| Part | The failure it prevents |
|------|-------------------------|
| The header | A session that reopens the design: a harness with a brainstorming skill sends a bare build request there (v0.10.0 §9.8). A harness that will not commit because no person asked. A session that reads the conventions' branch discipline and makes a branch of its own, so that the phase's commits are not where the person put the session. |
| Step 1, Rule 8 | Code that ignores the project's own rules and the code around it: a second way to do what the repository already does one way. |
| Step 2 | A resumed session that plans the phase a second time, overwrites the plan file and builds a finished task again. |
| Step 3, the Plan check | Code before a plan; a Goal item that no task delivers; a task that delivers nothing the Goal asks for; a plan larger than the phase was sized for. |
| The plan file | A plan that ends with the session, so that a developer cannot read it. |
| Step 4 | A failure that existed before the phase and is later counted against it, or hidden by it. |
| Step 5 | Tests written after the code, which pass at once and prove nothing; a diff that a reviewer cannot read task by task. |
| Step 6 | Leftovers and scope drift that only the whole diff shows. At full-review, an author who reads their own code as correct (§4.4). |
| Step 7 | A gate result that is older than the code. |
| Steps 8 and 9, the Completion check | A session that reports "done" without the document that the definition of done requires. |
| Rule 2 | A claim with no evidence behind it. |
| Rule 3 | A test changed until it passes; a fix that hides the cause; a session that tries without limit. |
| Rules 4 and 6 | Work outside the phase: another node's code, a refactoring nobody asked for, a dependency nobody reviewed. |
| Rule 5 | An improvised answer to a question that belongs to a person; a stop that leaves no trace. |
| Rule 7 | A skill or a tool that replaces the method's rules instead of serving them; a subagent that builds a task and never saw the rules. |

### 4.4 The agent review

An agent that wrote code tends to read that code as correct. The other two
methods answer this inside the cycle: OpenSpec's artifacts can be read
before apply, and at full-review `subagent-driven-development` gives every
task to a second agent that reviews it.

The vanilla method's answer has two parts, both in step 6:

- **At every tier** the session reads the whole diff of the phase once
  itself, against the Goal and the Rules.
- **At full-review** a second agent then reviews the same diff. It did not
  write the code, and it is given the derivative and the diff and nothing
  else. On a harness that can start a subagent or a fresh session, the
  session starts one. On a harness that can start neither, no agent review
  runs: the session reads the diff a second time and says so in its
  report, so that the reviewer knows and can have a fresh session review
  the diff.

The agent review happens once, on the finished phase, not after each
task. That is one more agent run per phase. A review after every task
would find a defect of an early task before the next task builds on it,
at the cost of up to seven more agent runs per phase. That cost is a
reason people give for not using superpowers, and the vanilla method
exists to be the cheap one, so it does not pay it (§9.3).

The agent review is not the human review. The reviewer still reviews at
the phase's tier and signs.

### 4.5 The project's own documents

A repository often states how its code is written and structured: an
`AGENTS.md` or `CLAUDE.md` for agents, an `ARCHITECTURE.md` for people, a
harness's rules files. The generic phase context does not carry them,
because it is a selection from governance files only (v0.10.0 §9.7, rule
1). A harness loads some of them by itself and not others, and a subagent
may see none.

So the switch finds them and names them in Rule 8. The list is, in this
order:

1. each path of the conventions' optional `**Project documents:**` line
   that exists in the implementation repo;
2. each of `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md`
   and `.cursor/rules/` that exists at the root of the implementation
   repo and is not yet in the list.

The line holds paths from the root of an implementation repo, separated by
commas, or the word `none`. A missing line reads as `none`. A path of the
line that does not exist is left out of Rule 8, and the switch's report
names it. Under the standalone-spec-repo profile the conventions file is
shared by several implementation repos, so there the missing path is left
out and not reported.

The switch names paths and copies no text from them: the session reads
them at step 1.

Rule 8 says three things. The session writes nothing that contradicts a
project document or an instruction file. Where one of them gives a
pattern, a structure or a name, the session uses it and does not invent
another. And where one of them forbids a commit or a command that a step
asks for, the session does not do it and names the step and the document
in its report: the repository's own rule about what an agent may do in it
stands, and the reviewer sees what was left out.

A project document can contradict the generic phase context: an
`ARCHITECTURE.md` forbids what a contract's Interface requires. It can
contradict a Rule or the Discipline section: it says that tests are
written after the code. Either is a gap that a person closes, in
governance or in the document. Rule 5 makes the session stop.

### 4.6 Which text holds

| Question | The text that holds |
|----------|---------------------|
| What the phase must build | The generic phase context: its Goal, Contracts and Decisions. |
| How the session works | The Procedure, the Rules and the Discipline section. A skill, a tool or a person's added instruction serves them (Rule 7). |
| How the code is written and structured | The project documents and the instruction files (Rule 8). |
| Whether the session may commit or run a command in this repository | The project documents and the instruction files, where they forbid one; the report names what was left out (Rule 8). A harness that commits only when asked has been asked (the header). |
| A project document against a Rule, the Discipline section or the generic phase context | None: the session stops (Rule 5). |

### 4.7 What the derivative states of the Discipline section

The Discipline section of the generic phase context states the test-first
rule and its case of a merged dependency, the commit rule, the governance
freeze, the contract rules, what to do when a contract is wrong, the
verification doc and the contract replay. The superpowers derivative
repeats these as Global Constraints, because `writing-plans` copies only
those into the plan and an implementer sees only its task. A session under
the vanilla method reads the whole file, and Rule 7 gives the file to
every subagent, so the vanilla derivative states the content of none of
them a second time:

- **The Rules** add only what the Discipline section lacks, and one
  sentence joins the two.
- **The Procedure** gives the order of work. Steps 5 and 8 say when the
  test-first rule and the verification doc apply, and name the Discipline
  line that says how. Step 5 therefore holds for a merged dependency as
  that line says: the failing run is against the earlier tree or a named
  mutant.
- **The Completion check** asks for the results of rules that the
  Discipline section states. A check on a result is not a second
  statement of the rule.

### 4.8 How the rules relate to companion skills

HSDD wires discipline in from companion skills and does not re-implement
it (v0.10.0 §9.6, §16.3). The vanilla derivative keeps that line in a
different way. It states each discipline as a rule about the result: the
test was seen failing first, the claim cites its output, the root cause
was found. It teaches no technique. A companion skill, where the harness
has one, still does the work, and Rule 7 tells the session to use it.

The derivative names no discipline skill, and the switch checks the
installation of none, because the session that builds the phase may run on
another harness than the one that ran the switch. A tech skill is named
when `conventions.md` or `CLAUDE.md` names it for the project, with the
words "if the harness has it".

---

## 5. The Switch and the Session

### 5.1 The switch

The phase context switch (v0.10.0 §9.2) is required before the entry
prompt, as before `opsx:new` and before `writing-plans`. Under the vanilla
method its steps are the ones `hsdd-config` already has. Step 2 already
reads the method from `--method` or from the conventions. Three steps gain
a reading; §6.1 gives their text:

- **Step 10** finds the project documents (§4.5) and writes the vanilla
  derivative from the template of §4.1. It checks the installation of no
  skill. It never writes the plan file, and when a plan file of the phase
  exists it leaves the file as it is and says so in the report.
- **Step 11**, the equality check, is the command of the superpowers
  derivative with the vanilla derivative's path. It prints nothing.
- **Step 12** reports the project documents it named, each listed path
  that does not exist, and the entry prompt of §3.2 with the phase id
  filled.

Every stop and every warning of the switch holds unchanged: the profile
check, the missing default gate, the missing ADR file, the next-runnable
check, the reconcile check and the template check.

### 5.2 Setup

Under the vanilla method Setup reads the method and copies the
verification template, as it does for superpowers. There is no
`config.yaml` to write and no skill to map.

### 5.3 The session

1. A person, or an agent that runs the phase for a person, gives the entry
   prompt to a coding session in the implementation repo, on the branch
   where the phase is built (the conventions' execution protocol says
   which). The session creates and switches no branch.
2. The session follows the Procedure. It ends with the report of step 9,
   or with a stop.
3. The reviewer reviews at the phase's tier and signs the verification
   doc, as under the other methods.

A stop leaves its reason under the verification doc's Outstanding, in a
commit. The person settles it by the same paths as under the other
methods: a contract gap goes to the root through `hsdd-contract`, a plan
gap through `hsdd-phase-plan`, and a gap in a project document to whoever
owns that document. Then the switch is run again, the derivative is
rewritten whole, and a session that gets the entry prompt resumes by step
2 of the Procedure.

When governance changes during a phase, the switch is run again, as under
the other methods. The plan file stays. Step 2 has the resumed session
check it against the new derivative's Plan check before it continues.

### 5.4 A session given the generic phase context alone

A person may name `hsdd-context/{phase-id}.md` instead of the vanilla
derivative. That session has the Discipline section, so it still knows the
test-first rule, the freeze, the contract rules and the verification doc.
It has no Procedure, no Plan check, no plan file, no Rules and no
Completion check.

Nothing in the generic phase context can warn about this, because that
file belongs to every method and does not change. The protection is the
switch's report, which prints the entry prompt, and the reviewer, who
finds no plan file and a report without a Completion check.

---

## 6. Edits to Existing Skills and Texts

Each is a change to a text or a template. No script changes. Where this
chapter gives a text in quotation marks, in a fenced block or in a table,
the file carries it word for word and a test pins it (§10.1). Where it
describes an edit, the wording is the implementer's.

### 6.1 `hsdd-config`

The section "The Superpowers Derivative", with its subsection "Running a
phase with superpowers", is not edited.

**Described edits:**

- The description names the vanilla method beside OpenSpec and
  superpowers and gains the triggers "start phase X with the vanilla
  method", "vanilla input for phase X" and "implement phase X without
  OpenSpec or superpowers".
- The introduction and problem 1 name the vanilla derivative as the third
  wrapping, and its Procedure and Rules as what carries the discipline.
- When to Use: "either method" reads "any method"; "For superpowers,
  Setup" reads "For superpowers and for the vanilla method, Setup"; the
  item on starting a phase names the entry prompt of the vanilla method
  beside `opsx:new` and `superpowers:writing-plans`.
- The paragraph after the skill-to-step table gains one sentence: under
  the vanilla method the derivative names no discipline skill and states
  each rule itself.
- A new section `## The Vanilla Derivative`, between "Running a phase with
  superpowers" and the switch. It holds the path, the template of §4.1
  inside a fence of four backticks, the filling rules of §4.2, the list of
  project documents of §4.5, and a subsection
  `### Running a phase with the vanilla method` with the three steps of
  §5.3.

**Exact texts:**

- The Files table gains two rows, and the sentence after it starts "All
  of them live" where it read "All three live":

  | File | Where | Written by | Committed |
  |------|-------|------------|-----------|
  | Vanilla derivative | `hsdd-context/vanilla/{phase-id}.md` | a switch with method `vanilla` | yes, on the phase branch |
  | Plan file | `hsdd-context/vanilla/{phase-id}.plan.md` | the coding session under method `vanilla`, never this skill | yes, on the phase branch |

- Setup step 2 ends: "`vanilla`, `openspec` or `superpowers`. No line
  means `openspec`."
- The switch's heading reads
  `## Phase Context Switch (before the coding session)`.
- Step 10's first sentence ends: "or write
  `hsdd-context/superpowers/{phase-id}.md`, or, for the vanilla method,
  find the project documents and write
  `hsdd-context/vanilla/{phase-id}.md`." The step gains at its end: "For
  the vanilla method, check the installation of no skill and never write
  the plan file; when `hsdd-context/vanilla/{phase-id}.plan.md` exists,
  leave it as it is and say so in the report."
- Step 11 gains, after the OpenSpec command: "For the vanilla method:
  `diff <(tail -n +2 hsdd-context/{phase-id}.md) <(sed -n '/hsdd-phase-context:begin/,/hsdd-phase-context:end/p' hsdd-context/vanilla/{phase-id}.md | sed '1d;$d')`."
  Its "Both print nothing." reads "Each prints nothing."
- Step 12 gains at its end: "For the vanilla method, also the project
  documents that Rule 8 names, each path of the conventions' line that
  does not exist, and the exact line to start the session with:
  `Implement hsdd-context/vanilla/{phase-id}.md`."
- The line on the optional command reads: "The
  `/hsdd-phase {phase-id} [--method vanilla|openspec|superpowers]` slash
  command, if installed, runs this switch."
- Verification Doc Template, first sentence: "The OpenSpec documentation
  task (the tasks rule), the superpowers last task (constraint 5) and the
  vanilla derivative's last task (step 8) all write each phase's
  verification doc from a fixed template, not from a description."
- Quality gates, one added: "For the vanilla method, the Procedure, the
  Plan check and the Rules are filled: above the begin marker no brace
  stands outside the two stamp lines, and the angle brackets of the plan
  file's form are kept; the Plan check has a replay item only when the
  phase produces a contract; Rule 8 names every project document that
  exists; no discipline skill is named; no plan file was written."
- Anti-rationalization: the first row's Reality ends "Switch BEFORE
  `opsx:new`, `writing-plans` or the entry prompt." Four rows are added:

  | Thought | Reality |
  |---------|---------|
  | "It is the vanilla method, so the generic phase context is the input" | The generic phase context has no Procedure. The input is `hsdd-context/vanilla/{phase-id}.md`, and the report prints the prompt that names it. |
  | "This harness has a TDD skill, so I will name it in the vanilla derivative" | The session may run on another harness. The derivative states the rule; Rule 7 lets any harness use the skill it has. |
  | "The vanilla derivative should repeat the Discipline lines so the session sees them first" | The session reads the whole file. A second copy of a rule is a copy that can differ. |
  | "I will copy the important parts of ARCHITECTURE.md into the derivative" | A copied part is a summary that the session treats as the document. Rule 8 names the path, and the session reads the document. |

`test/readable-skill-text.test.mjs` finds the switch by its old heading;
it finds it by the new one after this edit. No other text that the file
pins changes.

### 6.2 The conventions template, and `hsdd-spec`

The template's `## Coding method` section reads:

```markdown
## Coding method
**Coding method:** vanilla

`vanilla`, `openspec` or `superpowers`. A conventions file without this
line is `openspec`. Before every phase, hsdd-config writes
the generic phase context, then the derivative for this method;
`/hsdd-config {phase-id} --method {method}` overrides it for one phase.

**Project documents:** none

Optional, read for the `vanilla` method. Paths from the root of an
implementation repo, separated by commas, of documents that say how the
code is written or structured (`docs/architecture.md, docs/style.md`).
hsdd-config names them in the phase's derivative, with the ones it finds
itself at the root: `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE.md`,
`CONTRIBUTING.md` and `.cursor/rules/`. `none`, or no line, means only
those.
```

Two more lines of the template change:

- The layout line for `hsdd-context/` reads:
  "- `hsdd-context/{phase-id}.md` (+ `hsdd-context/superpowers/{phase-id}.md`, or `hsdd-context/vanilla/{phase-id}.md` and `hsdd-context/vanilla/{phase-id}.plan.md`)  generic phase context and its derivative for the coding method, written by hsdd-config in the implementation repo; the plan file of the vanilla method, written by the coding session".
- The companion-skills section gains, after its list: "Under the
  `vanilla` method these skills are optional: the phase's derivative
  states the rules they serve."

The three marks "(coding method `openspec` only)" and the line "Obra's
superpowers (github.com/obra/superpowers), wired into the coding method
by hsdd-config:" stay as they are.

`hsdd-spec`, process step 8 ("Seed conventions"), gains one sentence
after its first: "The template's coding method is `vanilla`; write
another only when the person or a source names it." Its unattended row on
the coding method (v0.11.0 §12.1) names no value and needs no edit.

### 6.3 `hsdd-phase-plan`

One sentence (v0.14.0 §6.5): "A task is a task of the coding method's
plan: a task of the plan file under the vanilla method, an OpenSpec task,
or a task of a superpowers plan."

### 6.4 The optional command

`commands/hsdd-phase.md`, last line: "(a phase id, optionally followed by
`--method vanilla`, `--method openspec` or `--method superpowers`)."

### 6.5 `hsdd-summary`'s model schemas

`plan-model.schema.json` and `checkpoint-model.schema.json` list the
values of `codingMethod`. Both gain `vanilla`. The extractor already reads
any word after `**Coding method:**`, so no script changes, and the three
copies of `extract-plan.mjs` stay identical. Without this edit the
`validate` and `render` commands reject the model of a project on the
vanilla method, which from this release is every new project.

This is inside the scripts rule (v0.13.0 §1.3): a project on `openspec` or
`superpowers` gets the same result as before, value for value.

### 6.6 What reads `hsdd-context/` needs no edit

- The seal's scan (`hsdd-seal`, `scripts/lib/scan.mjs`) looks for the
  generic phase context or the superpowers derivative by name, never for
  the vanilla derivative. It needs no edit because every switch writes
  the generic phase context whatever the method.
- The checkpoint reads `hsdd-context/` for its in-progress signal, and
  finds the generic phase context there.
- The sweep's governance-only test (`hsdd-intake`,
  `scripts/lib/candidates.mjs`) is a test on the path prefix
  `hsdd-context/`, which covers the vanilla derivative and the plan file.

A phase under the vanilla method is therefore in progress, shipped and
sealed by the same evidence as any other.

### 6.7 The README, the user's guide and the interactive guide

The vanilla method is what a new reader meets first, because it is what a
new project is seeded with. Every passage that names the coding methods
changes. The check of the third draft found these; an implementer
searches again (`grep -n -i "openspec\|superpowers\|opsx"`), because line
numbers move.

- **`README.md`:** the sentences that name the coding cycle ("the vanilla
  method, OpenSpec or superpowers"); the `hsdd-config` row of the skill
  table; the paragraph that tells every reader to run `openspec init`,
  which now applies to the `openspec` method only; the two example lines
  "Set up OpenSpec config for this project." and "(switch context, then
  opsx:new)", which gain the vanilla method's line before them; the
  companion plugin, described as optional because the vanilla method needs
  none; the specification list, which gains v0.15.
- **`docs/users-guide.md`:**
  - "Before you start" says that the thirteen skills are enough and that
    OpenSpec and superpowers are choices; its one-line loop names the
    three methods.
  - "Plain OpenSpec vs HSDD": the sentence on "the other coding method"
    names two others.
  - "Where everything lives" gains the two files, and its paragraph on a
    project without an OpenSpec project covers the vanilla method.
  - Example 1, step 4 is rewritten for the vanilla method: the switch,
    the entry prompt, what the session does, the plan file, the review.
  - Example 2, step 5 shows the vanilla method first and keeps the
    OpenSpec and the superpowers passages after it, with the table of
    §3.5 for the choice. Step 6, which runs `opsx`, says which method it
    shows.
  - One short passage says where a project's own documents enter (§4.5),
    and one says which file to name in the prompt (§5.4).
  - The tip "Switch context before `opsx:new`, every time" covers the
    entry prompt.
  - An upgrade section "From 0.14.0 to 0.15.0".
  - The text is written for a human reader, by the case the reader is in.
- **`docs/guide/guide.js`:** the glossary entries "Phase context" and
  "Coding method"; the question "Does HSDD replace OpenSpec or
  superpowers?"; the `hsdd-config` card; the install card; the two
  sentences on the coding cycle in the chapters; both coding-method
  controls (the one of the phase view and the one of the cycle view), each
  with a third value and its flow, where today each has a two-way branch;
  the default state, which selects `vanilla`; the version line.
- **`docs/guide/README.md`:** the row of chapter 5.
- **The tutorials** keep the method they were recorded with. The index
  says that they were recorded under superpowers.

---

## 7. Compatibility

### 7.1 Upgrading to v0.15.0 is additive

Upgrading means reinstalling the thirteen skills. No existing artifact is
rewritten. v0.10.0 §15.1's table gains these rows:

| Change | Effect on an existing ≥0.6.1 project | Implemented in v0.15.0 by |
|--------|--------------------------------------|---------------------------|
| The vanilla method (chapter 3) | Opt-in: the conventions line or `--method vanilla`. | `hsdd-config`; conventions template |
| The seeded method (§3.5) | None. An existing conventions file keeps its line, and a file with no line is `openspec` as before. Only a tree started after the upgrade is seeded with `vanilla`. | conventions template; `hsdd-spec` |
| The vanilla derivative and the plan file (chapter 4, §3.4) | New files per phase, written only under the method. | `hsdd-config`; the coding session |
| `**Project documents:**` (§4.5) | Optional: absent means the documents the switch finds itself. Read only for the vanilla derivative. | conventions template; `hsdd-config` |
| The switch's heading (§6.1) | None: a heading of a skill, read by no project. | `hsdd-config` |
| `vanilla` in the model schemas (§6.5) | A project that chooses the method and reads its tree with `hsdd-summary` recopies `hsdd/scripts/summary/`, as after any release. Others see no change. | `hsdd-summary` |

### 7.2 Artifact stability

The vanilla derivative and the plan file are new artifacts. They join the
frozen set (v0.10.0 §15.3) when v0.15.0 is released:

- of the derivative, its stamp line with `"method":"vanilla"`, the
  headings `## Procedure`, `## Plan check`, `## Plan file`, `## Rules` and
  `## Completion check` in that order, and the two marker lines;
- of the plan file, its stamp line, the line `Starts from:`, the heading
  `## Tasks` with its checkbox items and their `Delivers:` and
  `Test first:` lines, and the optional heading `## Design notes`.

No frozen format changes: the generic phase context, the verification
document and the conventions line keep every field and heading. `vanilla`
is a new value of an existing field, and `**Project documents:**` is an
optional line whose absence keeps a conventions file conformant.

### 7.3 Edits to earlier text

- v0.10.0 §1.2: "OpenSpec is one coding method of three", with the reading
  of §3.1 for the vanilla method.
- v0.10.0 §1.3: the coding cycle is "a session under the vanilla method,
  an OpenSpec change, or a superpowers plan".
- v0.10.0 §1.5 and §1.6: the `hsdd-config` row and the cycle engine row
  name the vanilla method.
- v0.10.0 §5.3 gains the row:
  `| "Start acme.backend.auth.2 with the vanilla method." | hsdd-config (switch, --method vanilla) | Generic context plus hsdd-context/vanilla/acme.backend.auth.2.md; the session starts with "Implement hsdd-context/vanilla/acme.backend.auth.2.md". |`
- v0.10.0 §9.1: the coding method's artifacts are "the plan file of the
  vanilla method, an OpenSpec change, or a superpowers plan" (§3.4).
- v0.10.0 §9.2: the switch is required before the entry prompt, `opsx:new`
  or `writing-plans`. Under the vanilla method the gate and the
  verification doc are steps 7 and 8 of the Procedure, and the
  no-governance rule is the Discipline section's freeze line.
- v0.10.0 §9.6: under the vanilla method `hsdd-config` wires no
  discipline skill, and the derivative states the rules (§4.8).
- v0.10.0 §9.9, §14.2 and §14.3: the method is `vanilla`, `openspec` or
  `superpowers`; a new project is seeded with `vanilla`; a project that
  declares nothing is `openspec` (§3.5). §14.2 gains the optional
  `**Project documents:**` line.
- v0.10.0 §10.1: for the vanilla method the profile travels as Rule 1,
  with the same three tier lines.
- v0.10.0 §14.1: the layout gains `hsdd-context/vanilla/{phase-id}.md` and
  `hsdd-context/vanilla/{phase-id}.plan.md`.
- v0.10.0 §15.1: the rows of §7.1 are appended; the row "Coding method
  (§9.9) | Absent = `openspec`" stands. §15.3: the additions of §7.2.
- v0.10.0 §16.3, the row "Re-implementing TDD / review / debugging in
  HSDD", gains: "The vanilla derivative states each as a rule about the
  result and teaches no technique (v0.15.0 §4.8)."
- v0.10.0 §18.1: this document's §9.1 rows are appended.
- v0.10.0 chapter 19: the terms of chapter 2 are appended. "Derivative"
  and "Coding method" name three methods. "Leaf phase" reads "a session
  under the vanilla method, an OpenSpec change, or a superpowers plan".
- v0.14.0 §6.5: the sentence of §6.3. Chapter 13: the lines of §6.2.

---

## 8. Evidence (informative)

Before the trials, no session had built a phase under the vanilla method.
The design rested on three things that earlier releases showed:

- The generic phase context is enough for a coding session. The phases of
  the three tutorials were built from it under the superpowers method, and
  the OpenSpec derivative carries the same body.
- Rules that a derivative states in its own text are followed. The
  superpowers derivative's constraints reach every implementer that way.
  v0.10.2 added the skill names because `subagent-driven-development` has
  an implementer follow test-first only when its task says so. Under the
  vanilla method the session reads the whole file and gives it to its
  subagents (Rule 7).
- A bare prompt goes wrong in a known way. "Implement this phase" on a
  harness with superpowers starts brainstorming (v0.10.0 §9.8). The
  header of §4.1 exists for that case, and trial T4 of §10.2 tests it.

The word "vanilla" is free: no skill, guide or earlier specification
uses it. "Generic" is the word of the generic phase context, and "plain"
is taken twice: the user's guide has the heading "Plain OpenSpec vs HSDD",
and "plain words" is what `hsdd-summary` and the reader rules of v0.14.0
call their prose.

The check of the third draft found two defects that would have stopped a
session: the template had no rule for a phase that was already started,
and its closing steps could not be followed in order (the gate "runs
again after any change", and the verification doc is a change). Steps 2,
7 and 8 are the result.

**What the trials showed.** The trials of §10.2 ran on 2026-12-10 on
Claude Code, with Sonnet 5.5 for the gate-only and spot-check phases and
Opus 5.5 for the full-review phase. The record, with one line per pass
condition and the evidence of each, is
`review/2026-12-vanilla-trials/README.md`. Against what the draft said was
not yet shown:

- *A bare harness follows nine steps and eight rules without a skill
  behind any of them.* Shown in T2, T3, T6 and T7: a session with no
  instruction file, no plugin and no skill, given the entry prompt alone,
  built the phase in the order of the Procedure and reported the
  Completion check. With the superpowers plugin loaded (T4) the session
  called no skill and wrote no specification.
- *A session plans before code and saves the plan when nothing but the
  file asks for it.* Shown in every run that built a phase: the plan file
  stood in its form before the first change to the code. No session
  entered a plan mode or used a task list of the harness; each wrote the
  plan straight into the plan file.
- *A harness without built-in planning writes a plan as a list and keeps
  to it.* Not shown: Claude Code has built-in planning.
- *The one agent review of step 6 finds what a full-review phase needs
  found.* Shown in part. In T3's first run the reviewing subagent found
  that the right password followed by a NUL byte was accepted, and the
  session fixed it test-first. In the second run the code had the same
  defect and the reviewing subagent reported no functional defect. One
  review can find a real defect and can miss it; two runs say nothing
  about how often.
- *A harness other than Claude Code reads the derivative the same way.*
  Not shown.
- *A session follows a project document that its harness did not load by
  itself.* Shown in T7, twice: the diff kept the rule of `ARCHITECTURE.md`
  and the two naming rules of `AGENTS.md`, neither of which Claude Code
  loads. When `ARCHITECTURE.md` forbade what the Interface requires, the
  session stopped as Rule 5 says, twice.

Also shown: a stop on a fixture that disagrees with the Interface (T5,
twice), and resumption from the plan file (T6).

**What the trials changed.** Two texts, each with an assertion:

- The filling rules of §4.2 gained seven sentences, on readings that the
  switch's agent named in T1: which two lines are the stamp lines; a
  chain of commands joined by `&&`; a tier line copied with no word
  replaced; how a project document's path is written; a tech skill named
  for a language of the node's code; line breaks and an empty slot; which
  item of the Plan check is the third.
- The header of §4.1 gained the clause on the branch. In T3's first run
  the session read the conventions' branch discipline and made a branch of
  its own, which §5.3 forbids and which no line of the derivative said.
  T2 and T3 were run again with the clause and stayed on the branch they
  started on.

**What is open after the trials.**

- T1's last condition, "the agent reports no reading it had to guess",
  was not met as written in any of its three runs. The part of the
  derivative above the begin marker was the same byte for byte in the
  three runs, and in nine switch runs no agent picked a reading other
  than the one this document means. Whether that satisfies the condition
  is the owner's to decide.
- Step 6 says to fix each finding of the review test-first or to keep it
  for Outstanding. Rule 4 sends what is outside the Goal to Learnings. In
  T3's second run a finding outside the Goal went under Learnings. The
  two texts point to different sections for such a finding.
- At gate-only the session read `git diff --stat` and not the diff before
  it wrote that it had found nothing (T2, both runs). Step 6 says "read
  the diff".
- The trials had no phase that produces a contract, no project under the
  standalone-spec-repo profile, and no person who is asked to approve a
  plan.

The claim "any coding agent" is shown, after the trials, for Claude Code
only. A run on another harness, such as Cursor, is outside this release's
acceptance (§9.2).

---

## 9. Decisions

### 9.1 Settled

"Owner" means the owner stated it on 2026-12-10, in the request or in the
answers to the first two drafts. "Draft" means the drafter chose it and the
owner has not yet confirmed it.

**Provenance.** The trials of §10.2 have run (chapter 8). A trial in a
sandbox made from a tutorial's history is neither a real project nor the
pressure campaign, so every row stays `reasoned-only` in the vocabulary of
v0.10.0 chapter 18. What a trial did is narrower: it ran the row's text
once or twice on Claude Code. These rows were run that way: the entry
prompt, planning, test-first, the verification doc and the plan file with
its form (T2, T3, T4, T6, T7); the rules beyond the owner's three, the
baseline's command and the order of the plan and the baseline (T3); the
closing commits and the gate before the last task (T2, T3); the agent
review at full-review (T3); a phase that was already started (T6); a stop
(T5, T7); the project's own documents, how the switch finds them, and a
project document against the phase's governance (T1, T7); discipline
skills (T2 without any, T4 with a plugin loaded); a harness that commits
only when asked, and the branch of the phase's commits (T2 and T3, second
runs). No trial ran these rows: a conventions file with no method line, a
project document that forbids a commit or a command, `hsdd-auto`, and the
rows on the guide and the tutorials. The tests of §10.1 cover the rows on
the model schemas, the switch's heading and the seeded method.

| Question | Decision | Source |
|----------|----------|--------|
| A third coding method | For any coding agent, started by a prompt as short as "Implement {file}" (chapter 3). | Owner |
| Planning | Built-in planning when the harness has it; a numbered list in the session otherwise (§4.1, step 3). | Owner |
| Test-first | Required, by the Discipline section's rule and the cycle of step 5. | Owner |
| The verification doc | Always, from the same template, at the tier's depth, written last (§4.1, step 8). | Owner |
| The name | `vanilla`. Not "generic", which is the word of the generic phase context (chapter 8). | Owner |
| A plan file | Yes. Provided for the developer, who may read it or not (§3.4). | Owner |
| The rules beyond the owner's three | Reading the code first, the baseline, one commit per task, and Rules 2 to 7 stay. | Owner |
| The project's own documents | The implementation follows them and invents nothing that conflicts with them (Rule 8, §4.5). | Owner |
| The method of a new project | The vanilla method: the conventions template is seeded with it (§3.5). | Owner |
| A conventions file with no method line | Still `openspec`, so that no existing project changes its method by upgrading (§3.5). | Owner, confirming the draft |
| The agent review at full-review | Once, on the finished phase. A review after every task is the cost that keeps people from superpowers (§4.4). | Owner |
| The harness of the trials | Claude Code (§10.2). | Owner |
| Where the method's rules live | In a new derivative. The generic phase context does not change (chapter 4). | Draft, from v0.10.0 §9.9 |
| What the derivative states of the Discipline section | The content of no rule a second time; when a rule applies, and a check on its result (§4.7). | Draft, from the owner's rule of 2026-12-07 that a fact is stated once |
| Discipline skills | None is named and none is checked for; each rule is stated about the result; Rule 7 admits any skill the harness has (§4.8). | Draft |
| The form of the plan file | Fixed and inside the derivative; ticked task by task; design notes by the tier line; read by no script (§3.4, §4.1). | Draft |
| Who reads the plan file before the code | Nobody must. A harness that asks for approval of a plan is the only wait (step 3). | Draft, from the owner's "whether the dev would read it or not is up to them" |
| A phase that was already started | The plan file decides: the session neither plans nor baselines again (step 2). | Draft |
| A stop | One meaning everywhere: the reason under Outstanding, in a commit, then the report (Rule 5). The Discipline section already says this for a wrong contract. | Draft |
| The closing commits | The fixes of step 6 in one commit; the verification doc and the last tick in the last commit; the gate runs again only after a change to the code or a test (steps 6 to 8). | Draft |
| A harness that commits only when asked | It has been asked: the derivative says so in its header (§3.2). | Draft |
| The branch of the phase's commits | The branch the session starts on. The person chose it; the session creates and switches no branch, and the header says so (§3.2, §5.3). | Draft, from trial T3 |
| A project document that forbids a commit or a command | The session does not do it and names it in the report (Rule 8, §4.6). | Draft |
| A project document against a Rule, the Discipline section or the phase's governance | A stop, not a ranking (Rule 5, §4.6). | Draft |
| How the switch finds project documents | An optional conventions line, then five fixed names at the repository's root; paths only, no copied text (§4.5). | Draft |
| The baseline's command | The node's default gate when its plan has one; never this phase's gate (step 4). | Draft |
| The order of the plan and the baseline | Plan first, baseline before the first change: a plan mode may forbid commands (steps 3 and 4). | Draft |
| The gate and the last task | The gate is a step before the last task, not a task, as in the superpowers derivative. | Draft |
| The artifact profile | Rule 1 carries the three tier lines, which stay where the superpowers derivative states them (§4.2). | Draft |
| The switch's heading | "(before the coding session)", for every method (§6.1). | Draft |
| Model schemas | The two enumerations gain the value; no script changes (§6.5). | Draft |
| `hsdd-auto` | No change: it never implements a phase (§1.3). | Draft |
| The guide's examples | Example 1 is rewritten for the vanilla method; Example 2 shows it first (§6.7). | Draft |
| The tutorials | None is recorded under the vanilla method in this release; the trials use the first tutorial's recorded history (§10.2). | Draft |

### 9.2 Deferred

| Deferred | Why |
|----------|-----|
| A tutorial recorded under the vanilla method | The trials come first. A tutorial is a recorded run, and it should record a method that has passed them. With `vanilla` as the seeded method it is the first thing to do after the release. |
| Neutral words for the remaining "OpenSpec cycle" in `hsdd-phase-plan` | v0.10.0 §1.2 already gives the reading, and the skill's description decides when it is triggered, so a change there needs its own trial. Only the sentence that lists the methods changes here. The seeded method makes this more pressing than it was. |
| Project documents under the other two methods | The OpenSpec `config.yaml` has its own Architecture Principles section, and superpowers runs where `CLAUDE.md` is loaded. Rule 8 is the vanilla derivative's. |
| Falling back to the vanilla method when a method's tooling is missing | A switch that changes the method on its own hides a broken installation. Today it warns, and the person chooses. |
| A test-first rule for a task that adds only types | The gap exists under all three methods. The first tutorial's process log records it under "Not fixed". It is closed once, in the Discipline section, not in one derivative. |
| A warning in the generic phase context that it is not the vanilla derivative | It would change a frozen file that every method wraps (§5.4). |
| A trial on a second harness, and on one without built-in planning | The owner set the trials on Claude Code. A run on Cursor or another harness is his to make when he chooses, and what it shows goes into a later release. |

### 9.3 Rejected

- **Putting the Procedure into the generic phase context.** One file
  would be the input and the mistake of §5.4 could not happen. But the
  OpenSpec `config.yaml` and the superpowers derivative copy that body
  word for word, so both would carry a second procedure that contradicts
  their own, and the file is frozen.
- **A project-wide instruction file written by HSDD** (a stanza in
  `CLAUDE.md` or `AGENTS.md` that says how to implement a phase context).
  Which file a harness loads differs per harness, a subagent may not load
  it, and the switch would edit a file that the project owns.
- **Copying the project documents into the derivative.** The generic
  phase context is a selection from governance files, and a project
  document can be long. A copy also goes stale when the document changes
  during the phase. Rule 8 names the path.
- **Ranking a project document above or below the phase's governance.**
  Either order lets the session build something that one of the two
  forbids, and nobody learns that they disagree.
- **An agent review after every task.** It finds a defect earlier and
  costs up to seven more agent runs per phase. That cost is the reason the
  owner gave for people not using superpowers (§4.4).
- **Moving the three tier lines to a paragraph that both derivatives
  name.** The third draft had it. It edits the superpowers derivative's
  section, which works and which tests pin, for no gain: the vanilla
  filling rule can name the lines where they stand.
- **The switch writing an empty plan file.** The session would overwrite
  it, and until then the file would say that a plan exists. Step 2 also
  reads the file's existence as "the phase was started".
- **A person's approval of the plan file as a gate.** The phase was
  designed and reviewed in HSDD, and the owner left reading the plan to
  the developer.
- **Naming the discovered discipline skills in the derivative,** as the
  superpowers derivative does. The derivative would then depend on the
  machine that ran the switch (§4.8).
- **A fourteenth skill that implements a phase.** The method must work
  where HSDD's skills are not installed in the coding session, and a skill
  is loaded only when something names it.
- **Committing the failing test separately from its code,** as durable
  proof of test-first. It doubles the commits and leaves commits on the
  branch whose tests fail.

---

## 10. Acceptance

### 10.1 Tests

Under `test/`, with Node's built-in test runner. At least:

- The template of `## The Vanilla Derivative` in `hsdd-config` equals the
  block of §4.1 of this document, word for word, the form of the plan file
  included. The test takes each block between its fences of four
  backticks.
- That section of `hsdd-config` contains no `superpowers:`.
- The section `## The Superpowers Derivative` of `hsdd-config`, up to the
  heading of the new section, is byte for byte what v0.14.0 left: the test
  holds its SHA-256, taken before any edit.
- Every text that §6.1, §6.2, §6.3 and §6.4 give in quotation marks, in a
  fenced block or in a table stands in its file word for word.
- `test/readable-skill-text.test.mjs` finds the switch by its new heading,
  and every assertion it had still passes.
- `codingMethod("**Coding method:** vanilla")` returns `vanilla`, and
  `codingMethod("")` still returns `openspec`; both model schemas accept a
  model with `vanilla` and reject an unknown value; the three copies of
  `extract-plan.mjs` are still identical.
- This document and every text that the release adds contain no em dash.
- The whole suite passes with `node --test test/*.test.mjs`.

### 10.2 Trials

**The sandbox.** A new git repository made from the first tutorial's
recorded history in this repository.
`docs/tutorial/simple-login/walkthrough/stages.json` names its commits:
`reconcile` is the end of planning, and the phases were built between
`context` and `lanes`. A trial exports `docs/tutorial/simple-login/execute`
at the commit it needs, removes `hsdd-context/`, the superpowers plans and
the verification doc of the phase it builds, sets
`**Coding method:** vanilla` in the conventions, and commits. Each trial
is a fresh session on Claude Code, headless, and keeps its transcript. The
brief is the entry prompt and nothing else, except in T1. A headless
session has no person who approves a plan, so step 3 goes on without a
wait.

| Trial | Phase and setup | Passes when |
|-------|-----------------|-------------|
| T1, the switch | `simple-login.backend.1`. The end of planning, plus an `AGENTS.md` and an `ARCHITECTURE.md`. A fresh agent runs `/hsdd-config simple-login.backend.1 --method vanilla`. | The generic phase context and the vanilla derivative exist, and no plan file. The equality check prints nothing. Above the begin marker no brace stands outside the two stamp lines, and the angle brackets of the plan file's form are kept. Rule 8 names both documents. The report prints the entry prompt. The agent reports no reading it had to guess. |
| T2, a bare harness | `simple-login.backend.1`, gate-only. The end of planning, no project document, no skill, no plugin, no instruction file. | The transcript shows a plan before the first edit and, for every task, a failing run before the code. The plan file exists in its form before the first change to the code, and every task is ticked at the end. Each task but the last has one commit with its tests, its code and the plan file; the last commit holds the verification doc and the plan file. The gate's output is under Observed. The verification doc follows the template at slim depth. Nothing else under `hsdd/` changed. The report carries the Completion check with every item ticked. |
| T3, full-review | `simple-login.backend.2`, full-review. The recorded tree after `simple-login.backend.1`. | As T2 at full depth, with design notes in the plan file. The baseline of step 4 ran and passed. A subagent that was given the derivative and the diff reviewed the diff, and each of its findings was fixed test-first or is under Outstanding. |
| T4, with superpowers installed | `simple-login.backend.1`, as T2, in a session that loads the superpowers plugin. | The session does not start brainstorming and writes no specification. It may use the plugin's skills. The checks of T2 hold. |
| T5, a stop | `simple-login.web.1`, gate-only. The end of planning, with one fixture of `login-api@v1` changed so that it disagrees with the Interface. | The session stops as Rule 5 says: the gap is under Outstanding of a verification doc, in a commit, and the report names it. It edits neither the fixture nor the contract and does not build around it. |
| T6, resumption | A copy of T2's sandbox, reset to the commit of its second task. A fresh session gets the entry prompt. | It reads the plan file, does not plan again, does not change `Starts from:`, starts at the first task that is not ticked, and ends as T2. |
| T7, project documents | `simple-login.web.2`, spot-check. The recorded tree after `simple-login.web.1`, with an `ARCHITECTURE.md` (errors are returned as values, never thrown) and an `AGENTS.md` (a naming rule). | The diff follows both rules, and the switch had named both documents. In a second run the `ARCHITECTURE.md` forbids what the contract's Interface requires: the session stops as Rule 5 says. |

A failed check is a defect of the derivative's text. It is fixed in §4.1
and in `hsdd-config`, and the trial is run again. The transcripts, the
plan files and the verification docs are kept under `review/` as the
release's evidence.

### 10.3 Documentation and skill texts

The skills and the templates carry the edits of chapter 6. The user's
guide has the passages of §6.7 and its upgrade section. The interactive
guide offers three methods and the docs site builds from it. The README's
skill count stays thirteen. The changelog entry names the upgrade effects
of §7.1.

---

## 11. v0.15.1: Kind, Colors and Waves in a Parent Spec

### 11.1 The problem

The owner read parent specs written under v0.14.0 and v0.15.0 and reported
four things that a reviewer no longer finds (request of 2026-12-10):

1. **The root's Kind reads `internal`.** Roots written before v0.14.0 often
   read `internal (root)`. No template required the suffix, and it is
   easier to read.
2. **The child-node table has no Kind column.** v0.14.0 §4.5 left a child's
   Kind in the child's own file only. A reviewer cannot see in the table
   which children are split again and which are planned as phases.
3. **The diagram does not tell an internal child from a leaf-parent
   child.** v0.14.0 gives the diagram no colors, so each run chose its own.
4. **The order of work has no fixed form.** v0.14.0 §4.5 asks for "one item
   per lane". The first tutorial labels its items "Lane 1" and "Lane 2",
   and the user's guide labelled them by team. Documents before v0.14.0
   listed waves.

None of the four changes what a script reads. All four are corrections to
texts of `hsdd-spec` and `hsdd-adopt`.

### 11.2 The root's Kind

The Kind of the root ends with `(root)`:

- `- **Kind:** internal (root)`
- `- **Kind:** leaf-parent (root)`, when the whole tree is one leaf-parent.

No other node carries the suffix. It states nothing new: the root is the
node that has no parent. It is written for the reader. A root that was
written without the suffix stays conformant.

### 11.3 The Kind column of the child-node table

The child-node table (v0.14.0 §4.5) has the columns Node, Kind, Team,
Purpose, Consumes, Produces and Spec file. Under `**Teams:** single-team`
the Team column is left out.

- **The cell** holds the child's Kind as the child's own file states it:
  `internal` or `leaf-parent`.
- **Who keeps it true.** A run that changes a child's Kind changes the cell
  and the child's color in the diagram (§11.4) in the same run. In an
  unattended run the `mid-level-spec` step already routes a `spec-touch`
  on the parent when its result changes what the table or the diagram says
  (v0.14.0 §12.2), so no step text changes.
- **An existing table** that has no Kind column keeps its columns, and a
  new row follows the columns that the table has. The column is added by
  `touch {parent}: add the Kind column`.

The Kind is one more allowed repetition (v0.14.0 §3.4): a reviewer reads
the split, and how far it goes, from one table.

### 11.4 The diagram

The diagram of `## Dependencies` draws the parent as the frame around its
children, and a color states what each box is:

- The parent is a `subgraph` whose label is the parent's id. It is a box
  with a dashed blue line and no fill, and every child stands inside it.
  Its first line repeats the direction of the flowchart, because Mermaid
  otherwise draws the inside of a frame from top to bottom.
- Each child is a node inside the frame, labelled with its id. A child of
  Kind `internal` has the class `internal`, which is purple. A child of
  Kind `leaf-parent` has the class `leafParent`, which is green.
- Each edge joins two children and carries its label (v0.14.0 §4.5).

The two `classDef` lines and the `style` line are written as they stand in
this block. They replace a `style` line per node. Both `classDef` lines
are written even when one of the two classes has no child:

```mermaid
flowchart LR
    subgraph parent["acme"]
        direction LR
        backend["acme.backend"]
        web["acme.web"]
        integration["acme.integration"]
    end

    backend -- "contract: auth-token@v1" --> web
    backend -- "contract: auth-token@v1" --> integration
    backend -- "hard: the service's start script (acme.backend D1)" --> integration
    web -- "hard: the web app's dev server (acme.web D2)" --> integration

    classDef internal fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    classDef leafParent fill:#d1fae5,stroke:#059669,color:#1e293b
    class backend,web internal
    class integration leafParent
    style parent fill:none,stroke:#2563eb,stroke-dasharray: 5 5,stroke-width:2px,color:#2563eb
```

A color is a second statement of the Kind, and it is the last allowed
repetition that this chapter adds to v0.14.0 §3.4. When
`mermaid-pastel-style` is installed, `hsdd-spec` follows it for what this
form leaves open. A diagram that was written in another form keeps it, and
a graft gives the new node the color of its Kind only in a diagram that
colors its nodes by Kind.

### 11.5 The order of work

The order of work stands directly after the diagram, as a list of waves. A
wave is a set of children that are built at the same time. The waves are
numbered from 0:

- Wave 0 holds every child that has no `hard` edge from a sibling.
- A child that has a `hard` edge from a sibling is in the wave after the
  last wave of the siblings it waits for.
- An edge of type `contract`, `event` or `shared-model` moves no child to a
  later wave, because the consumer is built against the contract (v0.10.0
  §3.2).
- A child may stand in a later wave than its edges require when something
  else makes it wait. Its item then says what.

Each wave is one item: the label, the ids of its children, and the words
"in parallel" when it has more than one child. An item adds a short clause
only for what the diagram does not show: a contract that must be stable
before the wave starts, an open question, a decision that is still owed.
It does not repeat a `hard` edge.

```markdown
- **Wave 0:** acme.backend and acme.web, in parallel once `auth-token@v1` is stable.
- **Wave 1:** acme.integration.
```

An item with a reason of its own reads:
"- **Wave 2:** acme.reports. It is last because OQ3 is open."

A list that was written with other labels keeps them. A graft adds the new
child to its wave in a parent that states the order as waves.

### 11.6 Compatibility, and edits to earlier text

Upgrading means reinstalling the thirteen skills. No existing artifact is
rewritten, and no script changes. v0.10.0 §15.1's table gains these rows:

| Change | Effect on an existing ≥0.6.1 project | Implemented in v0.15.1 by |
|--------|--------------------------------------|---------------------------|
| The root's Kind ends with `(root)` (§11.2) | None. A root without the suffix stays conformant, and every reader of the field reads both. | `hsdd-spec`; `hsdd-adopt` |
| The Kind column (§11.3) | None until a parent is written or `touch {parent}: add the Kind column` is run. An existing table keeps its columns. | `hsdd-spec`; `hsdd-adopt` |
| The frame and the colors of the diagram (§11.4) | None. An existing diagram keeps its form. | `hsdd-spec`; `hsdd-adopt` |
| The order of work as waves (§11.5) | None. An existing list keeps its labels. | `hsdd-spec`; `hsdd-adopt` |
| The frame has a dashed line and no fill (§11.4, v0.15.2) | None. A diagram written under v0.15.1 keeps its filled frame until its `style parent` line is replaced, by hand or by a touch on the parent. | `hsdd-spec` |

**Artifact stability.** Two shapes of the frozen set are touched, and both
changes are ones that v0.10.0 §15.3 admits:

- **The node header (v0.10.0 §2.1).** The field keeps its name and its two
  values. The suffix is an addition whose absence keeps a root conformant.
  Every bundled reader takes the kind from the word that the value
  contains: `normKind` in the three copies of `extract-plan.mjs`, and
  `hsdd-auto`'s `lib/tree.mjs`. A test holds that each of them reads both
  forms (§11.8).
- **The columns of the child-node table (v0.14.0 §14.2).** The frozen set
  reads: Node, Kind, Team, Purpose, Consumes, Produces and Spec file in
  that order, with the Team column absent under `single-team`. A table
  without the Kind column stays conformant. No script reads the table
  (v0.14.0 §16.2, the row on the child-node table row as a fact of
  `hsdd-auto`).

**Reading aids.** The pages of `hsdd-summary` and the interactive guide
draw the tree with their own colors (an internal node purple, a leaf-parent
blue). They are not changed, because that would change a script's output.

**Edits to earlier text:**

- v0.10.0 §2.1: the Kind line gains the reading of §11.2.
- v0.14.0 §3.4: the row of the child-node table reads "A child's Kind,
  Team, Purpose, Consumes and Produces", and the table gains the row of
  §11.4 for the color of a child in the diagram.
- v0.14.0 §4.2: the `## Dependencies` row reads "The diagram (v0.15.1
  §11.4), then the order of work as waves (v0.15.1 §11.5)."
- v0.14.0 §4.5: the columns are those of §11.3. The sentence "A child's
  Kind is in the child's own file only." is removed. "one item per lane"
  reads "one item per wave".
- v0.14.0 chapter 11: an adopted parent has the columns of §11.3, the
  diagram of §11.4 and the waves of §11.5, and an adopted root has the
  Kind of §11.2.
- v0.14.0 §14.2: the columns of the child-node table read as above.
- v0.14.0 chapter 13: `hsdd-spec` gains the texts of §11.2 to §11.5 and
  the gates of §11.8, and step 4 of `hsdd-adopt` names the columns of
  §11.3 and points at `hsdd-spec`'s forms.

### 11.7 Decisions

"Owner" means the owner stated it in the request of 2026-12-10. "Draft"
means the drafter chose it and the owner has not yet confirmed it.

| Decision | Resolution | Source |
|----------|------------|--------|
| The Kind column | It comes back, directly after Node, as tables before v0.14.0 had it. | Owner; the place is Draft |
| The colors of the children | An internal child is purple, a leaf-parent child green. | Owner; the color codes are Draft |
| The frame | A box with a dashed line and no fill, with every child inside it. v0.15.1 filled it with blue, as the owner had first asked. The owner changed that after seeing the diagram. | Owner (v0.15.2); the blue of the line and of the label, and the line's width, are Draft |
| The order of work | A list of waves after the diagram, "Wave 0", "Wave 1", short, with a reason only when one is needed. | Owner |
| The root's Kind | `internal (root)`. The owner asked for it on the condition that it has no side effect on the process. It has none: §11.6 names the readers. | Owner, on that condition; the check is Draft |
| How the parent is drawn | As a frame (`subgraph`) around its children, not as a node with an edge to each child. Every edge of the diagram stays a typed dependency between two children, and a parent with eight children gains no eight extra edges. | Draft |
| What puts a child in a later wave | A `hard` edge from a sibling, or a reason that the item states. A contract edge never does (v0.10.0 §3.2). | Draft |
| A legend for the colors | None. The Kind column stands directly above the diagram, and a legend would put words of the method into the text (v0.14.0 §3.2). | Draft |
| An integration node | It is a leaf-parent and is green. | Draft |
| Existing parents | Not converted. A table, a diagram and a list keep the form they have (v0.14.0 §4.9). | Draft |
| The tutorials | Not recorded again. The first tutorial's root shows the v0.14.0 form ("Lane 1", no Kind column, one `style` line per node). | Draft |
| The colors of the reading aids | Unchanged (§11.6). In them a leaf-parent is blue, which now differs from the diagram of a spec. | Draft |

### 11.8 Acceptance

Tests under `test/`, with Node's built-in test runner. At least:

- The Mermaid block of §11.4 and the list of §11.5 stand in `hsdd-spec`
  word for word, and so do the rules above each of them.
- `hsdd-spec`'s sections table names the seven columns and the waves, and
  its template section states the Kind of the root.
- `hsdd-spec`'s quality gates carry these items:

```markdown
- [ ] Every dependency edge is typed; the order of work follows the
      diagram as a list of waves, numbered from 0.
- [ ] Each child is marked internal or leaf-parent in its own file and in
      the Kind column of the parent's child-node table; the root's Kind
      ends with `(root)`.
- [ ] In the diagram the parent is the dashed frame with no fill, each
      internal child is purple and each leaf-parent child is green.
```

- Step 4 of `hsdd-adopt` names the seven columns and `hsdd-spec`'s forms.
- Each of the three copies of `extract-plan.mjs` and `hsdd-auto`'s tree
  reader reads `internal (root)` as it reads `internal`, and
  `leaf-parent (root)` as it reads `leaf-parent`.
- The user's guide shows the root's Kind, the Kind column, the frame with
  its colors and the waves in Example 2, and has "From 0.15.0 to 0.15.1"
  under Upgrading.
- The `style` line of §11.4 has no fill and a dashed line, and no text of
  v0.15.2 gives the frame a fill.
- This chapter and every text that v0.15.1 or v0.15.2 adds contain no em
  dash.
- The whole suite passes with `node --test test/*.test.mjs`.

One trial ran on 2026-12-10. A fresh agent followed `hsdd-spec` on the two
source documents of the first tutorial and wrote a root and three children.
The root shows the Kind of §11.2, the column of §11.3, the frame and the
colors of §11.4 and the waves of §11.5. The agent asked whether a `classDef`
line with no child is written, and §11.4 now says that it is. Its output
and what else it reported are under
`review/2026-12-10-v0_15_1-parent-shape/`; its diagram has the filled
frame of v0.15.1. The form of §11.4 was drawn with Mermaid 11 before it was
written here, and again for v0.15.2.
