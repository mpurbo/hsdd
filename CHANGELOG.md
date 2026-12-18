# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.19.0] - 2026-12-17

The four management files are written for the people who read them. The
progress report, the execution plan and the milestone document are written
from template files that hold the text that is the same in every document,
so a model writes only the parts that need judgement, and a document no
longer explains the method to a reader who knows it. A script writes the
atlas, and no model writes any part of it. The header of each file is a
list, so a renderer shows one field on each line. A document generated from
this release on says that a phase "waits on" an open question. Every script
that reads these files reads the form that a document had before this
release and the new form, and an upgrade rewrites no existing document.
`hsdd-auto` is unchanged.

Specification: `spec/hsdd-spec-v0_19.md`. Design record:
`docs/superpowers/specs/2026-12-17-readable-management-files-design.md`.

### Upgrading from 0.18.0

Reinstall the fourteen skills. Copy `hsdd-checkpoint`'s `scripts/` directory
to `hsdd/scripts/checkpoint/` once; when the directory is missing, the first
checkpoint after the upgrade makes the copy and commits it with its
documents. As after any release, copy again each scripts directory that the
project has: `hsdd/scripts/summary/`, `hsdd/scripts/seal/`,
`hsdd/scripts/sweep/` and `hsdd/scripts/jira/`. Each holds a file that this
release changes. No existing artifact is rewritten. A management file
written before this release keeps its header and its sections, and every
reader still reads it. A phase plan written before this release keeps its
marker of a waiting phase; a new plan writes `waits on OQ-B7`, and both
markers are read. The next checkpoint overwrites `hsdd/management/atlas.md`
with the script's output.

### Added

- **Three templates.** `skills/hsdd-checkpoint/templates/progress.md`,
  `skills/hsdd-checkpoint/templates/execution-plan.md` and
  `skills/hsdd-milestone/templates/milestones.md` hold the shape of each
  written document: its fixed text, a slot for each value that the tree
  gives, and a note for each part that the model writes. Each skill reads
  its template before it writes.
- **The atlas script.** `node hsdd/scripts/checkpoint/atlas.mjs --date
  YYYY-MM-DD [--repo PATH]...` writes `hsdd/management/atlas.md` whole: the
  tree with the status of each phase (`planned`, `in progress`, `done`,
  `waits on {OQ-id}` or `dropped`), the contracts, and the ADR coverage
  from each ADR's `affects`. The same tree, repositories and date give the
  same bytes. It reads the spec repo's main branch through git and makes no
  network call. `hsdd-checkpoint` copies it in a new Setup, fetches the
  main branch, runs it at step 5 and never edits its output. Something in
  the atlas that looks wrong is a finding, and its fix goes in the tree.
- **`## Writing a Management File`** in `hsdd-checkpoint` and
  `hsdd-milestone`: the rules for the parts that a model writes. A document
  adds nothing about the method, states a fact once, keeps each written
  part inside its note, and uses the words "waits on", "cannot be checked"
  and "need a new plan". One quality gate in each skill checks that each
  document is its template.
- **A condition and several prompts in a step detail.** A step that does
  not run as soon as its Depends cell is met opens its detail block with a
  `**When:**` line, one sentence that states the condition. A step that
  needs more than one prompt holds them in one code block, one prompt on
  each line, in the order to run them. A condition is never written in an
  Unblocks line, in an Action cell or after the prompt.
- **Tests**: each template equal to its block of the specification; the
  atlas script against a golden file; the checkpoint page over a progress
  report and an execution plan in each form; and a guard that the skills,
  the templates and the text that the scripts print no longer hold the word
  that "waits on" replaces. The scripts keep the names of their own
  identifiers that hold it.

### Changed

- **The header of a management file is a list**, one field per item.
  `Repo baselines` and the atlas's `Baselines` hold one repository per
  item. A seal adds `Sealed` as the last item. A header written before this
  release stays as it is, and the chain integrity check accepts both forms.
- **The progress report.** `Method` is `Mode`. The Bottom line opens with
  one sentence, then a table of ten rows with fixed labels. The gate status
  table lists only the items that are not met, and the section ends with
  two lines, `Late for two reports in a row` and `Dates need a new plan`. A
  milestone is late when it missed its target date by more than the slip
  tolerance. The dates need a new plan when a milestone is late in two
  reports in a row (the slip trigger) or when the phase totals moved (the
  scope trigger). The phase totals moved when the gates of the milestone
  document no longer hold the plan: a planned phase of a node that the
  gates name is in no gate, or a gate names a phase that is dropped. The
  section `What is done` opens with the rule: A phase is done when its
  verification document is merged to the main branch with a sign-off.
- **The execution plan** opens with a Legend: a table of the codes that the
  plan uses and where each is defined, then the three ways to run a step.
  The Legend replaces the operating-model preamble. The plan no longer has
  a paragraph on which team works on which nodes, because the Ownership
  split shows it, or on where a prompt is run. The Owner column of each
  step table still names who runs the step.
- **The milestone document.** A `Rate` item gives the rate used for
  planning, which the dates come from. `## Launch window` holds the launch
  gate, the slip tolerance and the optimistic, base and pessimistic cases.
  One fixed sentence says that a box is ticked when the verification document of its phase is
  merged to the main branch. A gate may also hold a decision line, for a
  decision of the project's own organisation that a phase of the gate waits
  on; its box is ticked when its open question is resolved. The section
  for the phases that wait on an external answer is
  `## Waiting on an external answer`, with fixed columns. `Audience`,
  `Execution detail`, `## How to read this`, `## Tracking` and the
  overview diagram are gone; the user's guide
  explains what they said.
- **"Waits on."** A phase plan marks a waiting phase `waits on OQ-B7`, and
  a `request` entry lists its phases under `waiting phases:`.
  `hsdd-phase-plan`, `hsdd-reconcile`, `hsdd-config`, `hsdd-milestone`,
  `hsdd-checkpoint` and `hsdd-summary` write the new words, and the plan
  page shows "Waits on". `extract-plan.mjs` reads both markers and gives
  the same model.
- **The checkpoint page** reads both forms of every management file: a list
  header, the new atlas table and the `Reason` column of the waivers. A
  decision's options show as a list, and a reached milestone with no items
  says `Every gate item is met.`
- **The checkpoint page reads a decision id of any letter**: one or two
  capital letters, a hyphen and a number, such as `A-1` in a plan that
  `hsdd-auto` started. `extract-checkpoint.mjs` reads such a decision in the
  Agenda of its sync, `graph.mjs` reads a Depends cell that names it, and
  the schema of the checkpoint model accepts it. Before, only `D-n` was
  read, so such a sync showed an empty agenda and each Depends cell that
  named one of its decisions was an unresolved reference.
- **The tutorials.** On the owner's request, the progress reports,
  execution plans and atlases of the `simple-login-update` and
  `meeting-rooms` tutorials are written again in the new form. Each keeps
  its date, its IDs, its facts, its ticks and its links, and each atlas is
  the script's output. The specs, the phase plans and the records of the
  runs stay as recorded.
- **`hsdd-seal`** adds the `Sealed` line as the last item of a list header.
  Under an older header it adds the line as before.
- **The user's guide** explains what the milestone document no longer says
  about itself, shows a milestone document and the header of a progress
  report, says that a script writes the atlas, and has the note "From
  0.18.0 to 0.19.0". The README and the interactive guide use the new
  words.

## [0.18.0] - 2026-12-15

A fourteenth skill, `hsdd-jira`, publishes the open phases of a spec tree
to JIRA Cloud by script: one Epic, one Story per phase, a Blocks link for
each dependency, and the phase's context file as an attachment when the
file exists. You see the writes in a dry run before anything is written,
and a second run creates nothing twice. `apply` computes the plan again and
does not compare it with the plan you saw, so run it right after its plan.
The skill only runs the script, and it helps with one thing: the JIRA
connection on the first run. No existing skill or script changes, and
`hsdd-auto` is unchanged.

One run against a real JIRA Cloud project passed on 2026-12-16, with the
code at `3777bdf`. Its report, `review/2026-12-15-v0_18-jira/live-probe.md`,
says what it confirmed and what it did not cover. The tests run against an
in-process fake of JIRA written from Atlassian's published OpenAPI file.

Specification: `spec/hsdd-spec-v0_18.md`. Design record:
`docs/superpowers/specs/2026-12-15-hsdd-jira-design.md`.

### Upgrading from 0.17.0

Reinstall the fourteen skills. No existing artifact is rewritten, and a
project that never runs `hsdd-jira` sees no change. The first run copies the
skill's scripts to `hsdd/scripts/jira/`. `login` writes the site and the
project to `hsdd/jira/config.json`, and the first `apply` writes the sidecar
`hsdd/jira/tickets.json`; commit both. The token is stored outside the
repository, in the credentials file: `~/.config/hsdd/jira-credentials.json`
on macOS and Linux, under the user profile on Windows, or under
`XDG_CONFIG_HOME` when that variable is set. On macOS and Linux the file has
mode 600; on Windows it relies on the protection of the user profile. When
no home directory can be found, the script stops with `credentials-path` and
writes nothing.

### Added

- **`hsdd-jira`**, the fourteenth skill, and its command `/hsdd-jira`. The
  skill maps the request to flags, runs `plan`, shows the plan as printed,
  and runs `apply` with the same flags only after the operator said yes in
  the same session. On exit code 3 it asks for the missing values and runs
  the login. After any other stop or error it shows the message and waits,
  and it runs no command again on its own. It never asks for the token,
  never edits the sidecar, and never changes a spec to make a run pass.
- **`jira.mjs login`** stores the connection. The token comes from a native
  dialog (`--dialog`, the route an agent uses), a hidden prompt on a
  terminal, or `JIRA_API_TOKEN`, and never from a flag. The token is
  checked against JIRA before anything is written, and it goes only to the
  host it was stored for.
- **`jira.mjs plan`** is the dry run: the Epic, the Epics whose description
  is rewritten, the Stories to create and to edit, the links, the
  attachments with their sizes, and the phases skipped and why. It reads
  JIRA and writes nothing.
- **`jira.mjs apply`** creates the Epic, the Stories in dependency order,
  the Blocks links and the attachments, then edits what changed, and saves
  the sidecar after every call. A rerun after a crash resumes: a pending
  entry, the label `hsdd-{root id}` and the summary `{phase-id}: {name}`
  find what an earlier run created, and the run stops with
  `create-unconfirmed` rather than create a ticket twice.
- **One Epic per run.** With no flag, the current Epic; `--epic new` with a
  `--title` starts a later campaign in its own Epic; `--epic KEY` puts the
  run's Stories under an existing Epic, and that run does not edit it;
  `--only` restricts the run to some phases or nodes. `--title` names a new
  Epic only, and it is a usage error when the run would use an existing
  Epic. The script never edits an Epic that it did not create.
- **Only open phases get a Story.** A done phase, a dropped phase, a phase
  of a retired node and a retro phase get none, and the plan says why.
- **Only a regular file inside the repository is attached.** A context
  file that is a symbolic link, is not a regular file, or lies outside the
  repository is not uploaded, and the run warns with `context-refused`.
- **Tests**: the pure modules with data, the CLI against the fake, the
  skill's text, the vendored copies of `md.mjs` and `extract-plan.mjs`, and
  a live suite that is skipped unless `HSDD_TEST_JIRA_PROJECT` is set.
- **The user's guide** has the chapter "Publishing the phases to JIRA". The
  README and the interactive guide's skill map list the skill.

## [0.17.0] - 2026-12-14

A new project can start its tree when a little code is already merged. The
tree is planned from the sources, as for any new project. The code that
exists is recorded as one retro phase in each leaf-parent that owns some of
it, and that phase counts as done after one run of its gate. Nothing is
built a second time, and nothing is adopted. No script changes, and
`hsdd-auto` is unchanged.

Specification: `spec/hsdd-spec-v0_17.md`.

### Upgrading from 0.16.0

Reinstall the thirteen skills. No existing artifact is rewritten. A project
that already has a tree sees no change: every rule of this release applies
only when `hsdd/conventions.md` has a `**Tree start:**` line, and that line
is written only when a root spec is first written.

### Added

- **The tree start.** When the input says that the repository already holds
  code that stays, `hsdd-spec` writes `**Tree start:** {repo}@{sha}` and one
  paragraph under `## Phase design` of the seeded conventions. The skill
  never infers the case from the files it finds, and it adds no question.
- **The `Existing code` decision.** A node that owns some of that code has
  a decision with this title. In a parent it maps each existing path to one
  child, or to `no node` with a reason. In a leaf-parent it names the
  paths, the merge requests, what the code does, what its interfaces answer
  today and which command runs its tests. The decomposition itself is
  unchanged: no child is shaped to fit a path.
- **A retro phase in a first plan.** `hsdd-phase-plan` opens the first plan
  of a leaf-parent that has the decision with one retro phase. Its Scope
  states only what the code does at the tree start, its Produces and
  Consumes are `none`, its Gate is an exact command that runs on the code
  as it stands, and its review tier is `gate-only`. The ordering policy,
  the task limit and the sizing floor do not apply to it. For each
  contract, the first later phase whose real output the fixtures are
  replayed against adds the contract replay and produces the contract.
- **The verification prompt.** `hsdd-phase-plan` states one prompt that
  writes the retroactive verification doc of every such phase from a run of
  its gate, with a delegated sign-off. The doc says whether the code changed
  since the tree start and which Scope items no test checks. A phase whose
  gate fails gets no doc and is rewritten as an ordinary phase.
- **Three trials** on a synthetic repository, one per step, are recorded in
  `review/2026-12-14-v0_17-tree-start/` with what the agents wrote and the
  readings that changed the texts.
- **The user's guide** has the section "Starting a tree when some code
  already exists", with the steps and the prompts, under "Outside the
  loop".

### Changed

- **`hsdd-checkpoint`** counts a retro phase at the tree start as done and
  leaves it out of the observed and the calibrated velocity. A path that
  the root's `Existing code` decision marks `no node` is not code with no
  phase, and a path that no such decision names is a finding.

## [0.16.0] - 2026-12-12

`hsdd-summary` gains an `estimate` mode. After `hsdd-auto` has planned the
tree, or whenever some leaf-parents are planned, one script counts the effort
from the specs and writes `hsdd/summary/estimate.md`. It spends no model
tokens on counting, and it does not guess the nodes that have no plan.

### Upgrading from 0.15.2

Reinstall the thirteen skills and recopy `skills/hsdd-summary/scripts/` to
`hsdd/scripts/summary/`. No existing artifact is rewritten.

### Added

- **`summary.mjs estimate [--rate PE/manday] [-o path]`** counts Phase
  Equivalents by leaf-parent, review tier and team, sums the tasks and lines
  of the phase plans, lists the phases at the task cap, finds the longest
  chain of remaining phases inside one plan (a wait between two nodes is not
  followed), and counts a phase as shipped when its
  verification doc is in the working tree. It refuses, and writes nothing,
  when the plan model has unparsed entries or fails its cross-checks.
- **"Not counted" list.** A leaf-parent with no plan, a child that the
  child-node table names but that has no spec file, and a phase that the
  summary table names but that has no phase section, are listed and never
  counted as zero.
- **Sections not read as phases.** A heading in a phase plan with no number,
  such as "Decisions", no longer blocks the estimate. The file lists it.
- **Teams** are inherited: a node with no Team line counts under the team of
  its nearest parent that has one.
- **`summary.mjs check`** reports `estimate.md` fresh or stale, by the hashes
  of the specs and the verification docs it was built from.
- **The user's guide** says when to use the mode and when to use the PRD
  recipe.

## [0.15.2] - 2026-12-10

The frame that stands for the parent in the diagram of a parent spec has a
dashed line and no fill. 0.15.1 filled it with blue. One line of
`hsdd-spec` changes. No script changes.

Specification: `spec/hsdd-spec-v0_15.md`, chapter 11, corrected in place.

### Upgrading from 0.15.1

Reinstall the thirteen skills. No existing artifact is rewritten. A diagram
that was written under 0.15.1 keeps its filled frame. To change it, replace
its `style parent` line with the line that the user's guide gives under
"From 0.15.1 to 0.15.2".

### Changed

- **The frame of the diagram of `## Dependencies`** is a box with a dashed
  blue line and no fill, and every child stands inside it. An internal
  child is still purple and a leaf-parent child is still green.
- **The user's guide and the interactive guide** show the new frame.

## [0.15.1] - 2026-12-10

A parent spec says again what kind each child is, and in which order the
children are built. Four things that a reviewer no longer found in a parent
written under 0.14.0 or 0.15.0 are back. All four are texts of `hsdd-spec`
and `hsdd-adopt`. No script changes.

Specification: `spec/hsdd-spec-v0_15.md`, chapter 11.

### Upgrading from 0.15.0

Reinstall the thirteen skills. No existing artifact is rewritten. A parent
that is already written keeps its table, its diagram and its list. To add
the Kind column to an existing table, run
`/hsdd-spec touch {parent}: add the Kind column`.

### Changed

- **The root's Kind** ends with `(root)`: `- **Kind:** internal (root)`.
  Every reader of the field reads a root with the suffix and a root
  without it, and a test holds that.
- **The child-node table** has a Kind column directly after Node.
- **The diagram of `## Dependencies`** draws the parent as a blue frame
  around its children. An internal child is purple and a leaf-parent child
  is green.
- **The order of work** is a list of waves after the diagram, numbered
  from 0: "Wave 0", "Wave 1". A `hard` edge from a sibling puts a child in
  a later wave. An item gives a reason only for what the diagram does not
  show.
- **The user's guide** shows the four changes in its examples and has
  "From 0.15.0 to 0.15.1" under Upgrading. The interactive guide shows them
  in its root spec.

### Not changed

- **The tutorials** are records of earlier runs. The first tutorial's root
  still shows the 0.14.0 form.
- **The reading aids.** The pages of `hsdd-summary` and the interactive
  guide's tree keep their own colors, in which a leaf-parent is blue.

## [0.15.0] - 2026-12-10

A third coding method, `vanilla`, beside `openspec` and `superpowers`. The
vanilla method needs no CLI and no plugin, only a coding agent. `hsdd-config`
writes a vanilla derivative and the session writes a plan file; the entry
prompt is `Implement hsdd-context/vanilla/{phase-id}.md`. Inside the cycle
there is one agent review of the whole diff at full-review. The human gate
is the same under all three methods. New projects are seeded with `vanilla`.

Specification: `spec/hsdd-spec-v0_15.md`, a delta; read it with v0.10.2
to v0.14.0.

The method was tried on Claude Code only (trials T1 to T7, evidence under
`review/2026-12-vanilla-trials/`). T2 to T7 passed. T1, the switch, passed
except for one condition that is open. In the full-review trial the agent
review found a real defect in one run and missed the same defect in the
other. No tutorial is recorded under the method yet.

### Upgrading from 0.14.0

Reinstall the thirteen skills. No existing artifact is rewritten. What a
project sees:

- **The vanilla method** is opt-in for an existing project: set the
  conventions line `**Coding method:** vanilla`, or pass `--method vanilla`
  to `hsdd-config` for one phase.
- **The seeded method.** An existing conventions file keeps its method, and
  a file with no line is still `openspec`. Only a tree started after the
  upgrade is seeded with `vanilla`.
- **The vanilla derivative and the plan file** are new files per phase,
  written only under the method.
- **`**Project documents:**`** is an optional line of the conventions file.
  When it is absent, the switch finds the documents itself. It is read only
  for the vanilla derivative.
- **The switch's heading** changes in the skill. No project reads it.
- **`hsdd-summary`**: a project that chooses `vanilla` and reads its tree
  with `hsdd-summary` copies `hsdd/scripts/summary/` again, because the two
  model schemas gained the value. Other projects see no change.

### Added

- **The vanilla method** (`hsdd-config`): the vanilla derivative
  `hsdd-context/vanilla/{phase-id}.md`, the plan file
  `hsdd-context/vanilla/{phase-id}.plan.md`, and the rules of the method
  stated in the derivative's own text.
- **`**Project documents:**`**, an optional line in the conventions file
  that names a project's own documents for the vanilla derivative.
- **`vanilla` in the two model schemas of `hsdd-summary`.**
- **The README** names the vanilla method wherever it names the coding
  cycle, and lists the v0.15 specification.

### Changed

- **The conventions template is seeded with `vanilla`.**
- **`hsdd-config`** writes the vanilla derivative and accepts
  `--method vanilla`.
- **`openspec init`** is a step of the `openspec` method only.
- **The superpowers plugin** is an optional companion, because the vanilla
  method needs none.
- **The tutorials** were recorded under the superpowers method. None is
  recorded under the vanilla method yet.

## [0.14.0] - Unreleased

Documents an engineer can read. Reviewers of generated specs, phase plans
and phase contexts reported statements of the obvious, compressed sentences,
references that did not say where they were defined, words of the method in
the text, and a phase's Scope written as one block. The skills said what a
document must contain and never said who reads it, and the templates asked
for the same fact in several places. This release names the reader, says
where each fact is stated once, and changes the templates to match. No script reads
differently.

Specification: `spec/hsdd-spec-v0_14.md`, a delta; read it with v0.10.2,
v0.11.0, v0.12.0 and v0.13.1.

### Upgrading from 0.13.1

Reinstall the thirteen skills. No existing artifact is rewritten, and no
skill converts a document from the old shape to the new one. What a project
sees:

- **Writing for the Reader** applies from the next document an authoring
  skill writes. Documents already written stay as they are.
- **A node spec** written from now on has the new order of sections and an
  Overview of labelled items. A touch on an existing spec keeps the sections
  it has.
- **A parent** written from now on has one child-node table and one
  `## Dependencies` section, and no copy of a child's field block, no edge
  table and no contract matrix. An existing parent keeps them, and the
  skills keep them true. The scripts read a child's own file first, so both
  forms parse.
- **A root's `## Sources`** is a list of labelled items in the last section
  of a new root. A root that lists each source on one line keeps that form
  and its place.
- **Sibling needs** apply from the next decomposition or graft. An existing
  tree gains a decision only when a planner emits a `needs from` note.
- **A phase's Scope** is a list in new phases. A plan appended to an
  existing node writes its new phases as lists, and phases already in the
  plan keep their Scope. A Depends on cell names phase ids in new plans.
- **A new ADR, contract or contract version** has the new section shapes. An
  existing file changes only when its owning skill edits it for another
  reason, and then only in the lines it edits.
- **A phase context** is written from the next phase switch with `## Node`
  where it had `## Where it sits`. A context already written is a record.
- **`hsdd-auto`**: recopy `hsdd/scripts/auto/` as after any release.

### Added

- **Writing for the Reader**, one section carried word for word by
  `hsdd-spec`, `hsdd-phase-plan`, `hsdd-adr`, `hsdd-contract` and
  `hsdd-adopt`, each of which gates on it. It names the reader (an engineer
  who breaks work into tickets by hand, may read English as a second
  language, and has not read the skill, the sources or the conversation) and
  gives six rules:
  - Each fact is stated once, in one section of one document.
  - What ordinary engineering practice already tells the reader is left out.
  - A fact is a short labelled item and needs no verb ("No database.").
  - Behaviour is a full sentence with who acts and on what condition.
  - Words are common, and a word that gets its meaning from the project is
    introduced on its first use.
  - An id is written bare. Each kind of id has one place: a decision in its
    node spec, an ADR in `hsdd/adr/`, a contract in `hsdd/contract/`, and a
    source id in the document that `## Sources` of the root names for it.
- **What a node needs from a sibling when no contract carries it.** A
  contract is still the only thing a node builds against before its
  producer ships. Some edges carry something else, such as a script name, a
  port, or the path of a module and the names it exports. That fact is now
  written before either node is planned: in a decision of the node that
  provides it when it is that node's own choice, or in an ADR when it
  constrains more than one node or must outlive the node that provides it.
  Reconcile may report a gap and still may not edit a plan to close it.
- **The user's guide has an upgrade section**, "From 0.13.1 to 0.14.0",
  which says what a project sees, and its examples show the new shapes.

### Changed

- **A node spec's sections have a fixed order** (`hsdd-spec`), and the
  Overview is a list of labelled items. `## Decomposition strategy` is
  written only when the split is not one child per team or deploy target
  that the sources name, or when a second split was considered.
- **A parent states each fact about its children once** (`hsdd-spec`): a
  child-node table with the columns Node, Team, Purpose, Consumes, Produces
  and Spec file, and a `## Dependencies` section with the diagram and the
  dev flow. `hsdd-reconcile`'s version ripple and `hsdd-adopt` cover both
  forms.
- **A phase's Scope is a list of deliverables** (`hsdd-phase-plan`), each
  item a full sentence that starts with a verb, on one line of the file.
- **An ADR and a contract have shaped sections** (`hsdd-adr`,
  `hsdd-contract`), and a contract's `## Validation` states the shape of an
  example payload and how a test replays it.
- **The phase context** (`hsdd-config`): the node's section is headed
  `## Node`, a Scope written as a list is copied into Goal as a list, Links
  carries one Source line for each source document of the node with the ids
  it defines, and a sibling's decision is copied in when the phase cites it.
  A node decision states its rule in full, because the phase context
  carries the decision and not the source.
- **A rewrite of an unshipped phase** (`hsdd-phase-plan`) follows the
  rules of an appended phase. Its emission line names the reason for the
  rewrite, and reads `No governance changes.` when no contract, ADR or
  convention changes.
- **`hsdd-auto`**: five step texts (the root spec, the mid-level spec, the
  graft, the citation touch and the phase plan) follow the new shapes, and
  two lines that the scripts print change their words. The tokens, the schema
  and the gates are unchanged.
- **The tutorial**: simple-login is recorded again with this release. The
  other two tutorials follow in 0.14.1.

## [0.13.1] - Unreleased

A sweep tells the work of a phase from a small fix. Under 0.13.0 the only link
from a commit to its phase was a phase id in the message or a sha in a Scope,
and nothing told a phase cycle to write one, so a sweep read unmarked phase
work as small fixes and the checkpoint read it as a backfill. The user's guide
section on small fixes is rewritten for the developer who returns to it.

Specification: `spec/hsdd-spec-v0_13.md`, corrected in place.

### Upgrading from 0.13.0

- Reinstall the thirteen skills. No existing artifact is rewritten.
- The `phase` class applies from the next sweep. Records already written
  stand. A first change-log line with no phase count reads as zero.
- The checkpoint attributes phase work from the next checkpoint. A backfill
  finding that named only phase work closes without a sweep, and that is all
  a project that never sweeps sees of this release.
- Every commit of a phase now names its phase id, forward-only. A phase
  context already written is a record and is not rewritten.

### Added

- **The phase test and the `phase` class** (spec v0.13 §4.3, §6.4): the agent
  asks of every candidate whether the diff lies within the Scope of a phase of
  its owning node, not dropped, and the commit is no later than that phase's
  sign-off. A
  `phase` row names the phase and needs no handoff. It may stand in for a
  surface move the phase accounts for, and never for a commit that spans two
  nodes. `check` refuses a reason that is no phase of the row's node and a
  dropped phase.
- **A commit-message rule:** `hsdd-config`'s Discipline and the conventions
  template say every commit of a phase names its phase id.

### Changed

- `hsdd-checkpoint` attributes phase work again, as it did before 0.13.0
  turned its judgment into a closed list.
- The user's guide's "Small fixes and small requests on a launched system" is
  rewritten: how `hsdd-intake` works first, then one subsection per case,
  including several developers committing at once.
- `sweep.md` may run to 240 lines, and the phase test takes the room.

### Fixed

- The interactive guide no longer says only a `retro` row earns a retro phase;
  an `intake` row's phases are retro phases too.

## [0.13.0] - Unreleased

Small changes after launch. `hsdd-intake` handles a change before the code
exists and after it shipped: a
request below the line gets a node and a commit trailer and no record, and a
sweep attributes shipped commits in a dated record, one row per commit,
handing off only what earned a phase or an intake. The skill count stays
thirteen.

Specification: `spec/hsdd-spec-v0_13.md`.

### Upgrading from 0.12.0

- Reinstall the thirteen skills. No existing artifact is rewritten.
- The `manual` class applies from the next request forward. No record is
  written for it, so nothing existing changes.
- Sweep mode and `hsdd/scripts/sweep/` are opt-in. A project that never
  sweeps is unaffected: its post-launch commits with no phase are backfill
  findings as before, and the finding's step now names a sweep.
- The sweep record is a new management document outside the chain rules, and
  the reading aids ignore it by its slug.
- The `commit` authority is a new value of an existing field; existing
  records are unchanged.
- A retro phase over several commits is forward-only: retro phases already
  planned stand.
- A commit whose retro phase cites it by sha is attributed. A retro phase
  that cites only a finding id attributes nothing, so start the first sweep
  after such commits.
- The amended scripts rule changes nothing on a project: request mode runs
  no script.
- A project that adopted the manual lane from the 0.12 user's guide is
  conformant: its trailers are read as hints, its same-day retro phases
  stand, and its first sweep names its own `--from`. Remove the
  `## Manual lane` paragraph from `hsdd/conventions.md` if you added it. It
  conflicts with the checkpoint's attribution rule, and the first checkpoint
  after the upgrade files it as a finding whose step removes it.

### Added

- **The `manual` class** of `hsdd-intake` (spec v0.13 chapter 3): after
  launch, a request that, as described, moves no route, schema, topic or
  table, stales no claim of the owning node's closure, and lands inside one
  node. The answer is the node and the commit trailer
  `HSDD-Node: {node-id}`, no record; the change ships on the implementation
  repository's main line and the sweep attributes it. When the description
  does not let the skill tell, the class is another one. `manual` is not an
  unattended class: under `hsdd-auto` such a request is routed `local` and
  the decision recorded.
- **Sweep mode** of `hsdd-intake` (chapters 4, 6 and 7): `/hsdd-intake sweep`
  reads one contiguous range of an implementation repository's main line,
  from the end of the previous sweep to the head. `sweep.mjs` sets aside
  merges, governance-only commits and attributed commits, applies the
  surface test to the rest and proposes a node for each. The agent applies
  the claim test, whether the diff makes a claim of the owning node's
  closure false or stale. A row's class is `log`, `retro`, `intake` or
  `unplaced`. `draft` writes the record, `check` reads it back against a
  fresh draft, and `commit` commits it alone and never pushes; `check` and
  `commit` gate first publication. The procedure is
  `skills/hsdd-intake/sweep.md`, read in sweep mode only. The scripts are
  copied verbatim to `hsdd/scripts/sweep/`; eight of them are copies of
  `hsdd-adopt`'s and `hsdd-summary`'s, kept identical by a test.
- **The sweep record** (chapter 5):
  `hsdd/management/YYYY-MM-DD-sweep-{repo}-{to7}.md`, one per repository per
  run, one row per candidate. A `log` row is the whole record of its commit.
  The `retro` rows hand off one phase per node per record, with its
  reconcile and a retroactive verification doc signed by delegation; each
  `intake` row hands off one run of request mode; `unplaced` rows are listed
  for the owner. The record closes when its handoffs have landed and no
  `unplaced` row remains.
- **The `commit` authority** (§6.2): a shipped commit given to request mode
  as `{repo}@{sha}`, one commit per request, never `manual`; the phases it
  produces are retro phases. It is an authority of request mode only:
  `hsdd-spec`'s root `## Sources` list and `hsdd-auto`'s `authority` enum
  are unchanged.
- README: a "Small changes after launch" section; the interactive guide's
  class table gains `manual` and its skill map describes both modes.

### Changed

- `hsdd-checkpoint`: the backfill step. The code-vs-plan pass reads every
  sweep record; a row in one attributes a commit, and a commit trailer
  attributes nothing on its own. Every other commit since the newest
  record's `{to}`, or since launch when there is none, is one backfill
  finding per repository naming the unswept range, whose plan step is
  `/hsdd-intake sweep --from {sha}`, never a retro phase per commit. The
  intake-record pass closes sweep records and files as findings an
  `unplaced` row, a record open two checkpoints after its date with a
  handoff not landed, a sha two records both classify, and two consecutive
  records whose ranges leave a gap. Sweep records run by delegation join the
  delegated sign-offs' finding, and a `## Manual lane` paragraph in
  `conventions.md` is filed as a finding whose step removes it.
- `hsdd-phase-plan`: append mode's retro phase may record several commits
  from one sweep record, one retro phase per node per record and never one
  per commit, review tier gate-only unless the prompt says otherwise. The
  phase sizing ceiling does not apply to a retro phase.
- The scripts rule (spec v0.10 §16.3, §18.1): "bundled with a new skill
  only; no script changes an existing skill's behavior" becomes "bundled
  with a new skill or a new mode of an existing skill; no script changes an
  existing mode's behavior".
- `hsdd-spec`'s conventions template: the layout names
  `hsdd/scripts/sweep/`, `hsdd/management/` names `hsdd-intake` as the writer
  of sweep records, and the profile section's repository list uses the names
  sweep records use.
- The user's guide: the small-fixes section is rewritten for both
  cases, its retro-phase prompts and the `## Manual lane` block are gone,
  and "Outside the loop" names `manual` and the sweep. `HSDD-Kind:` is read
  by nothing and the guide stops recommending it; a project that writes it
  loses nothing.

## [0.12.0] - Unreleased

Sealing a released tree. A system that shipped and that QA verified can
have its stale HSDD ledger closed by script, with no model in the loop, and
the method gains the one rule the seal needs: a `dropped` status for a phase
that was planned and never built.

Specification: `spec/hsdd-spec-v0_12.md`. Design record:
`docs/superpowers/specs/2026-11-03-hsdd-seal-design.md`.

### Upgrading from 0.11.0

- Reinstall the thirteen skills. Nothing is rewritten.
- The dropped phase status is recognized from the next checkpoint. A
  project that already carries the convention paragraph under
  `## Phase design` keeps it; it is now informative.
- An intake record whose produced phases were all dropped closes as
  `closed (date, dropped)` from the next checkpoint; existing closed records
  are unchanged.
- A project that never seals is otherwise unaffected.

### Added

- **`hsdd-seal`**, the thirteenth skill: seal a released tree whose HSDD
  artifacts went stale, by script and with no model in the loop. `plan`
  reads the tree and writes a seal plan with a default class per phase
  (`done`, `sign`, `drop`, `keep`, `skip`); the owner edits the class;
  `apply sign|drop|prune|close` writes retroactive verification docs by
  delegated sign-off, marks unbuilt phases `- **Status:** dropped` under a
  project convention appended to `hsdd/conventions.md`, removes OpenSpec
  change directories an earlier catch-up invented, closes intake records
  whose produced phases are done, ticks milestone gates and seals the
  campaign document into the archive; `report` appends the result and the
  list of what only the owner can do. Every write is a dry run until
  `--write`; `--commit` commits only the paths it touched and refuses a
  detached submodule. `plan` validates `--catchup` before reading anything
  and never overwrites an existing plan without `--force`; apply re-derives
  every path from the phase id or a fresh scan, so the owner's edit surface
  is the `class` field and nothing else. The scripts are copied
  verbatim to `hsdd/scripts/seal/`; `md.mjs` and `extract-plan.mjs` are
  copies of `hsdd-summary`'s, kept identical by a test.
- **The dropped phase status** (spec v0.12 §3): `- **Status:** dropped
  (date, reason)` on a phase record, after its review tier, takes the phase
  out of every scope and done count while keeping its id and its ledger
  row.
- README: a "Sealing a released tree" section; the user's guide's "Outside
  the loop" chapter seals by script; the interactive guide's skill map
  lists `hsdd-seal`.

### Changed

- `hsdd-checkpoint`: dropped phases are out of every count and listed in
  one line; an all-dropped intake record closes as `closed (date, dropped)`;
  a gate a dropped phase names is satisfied for that phase; seal plan files
  are outside the chain rules; the first checkpoint after a seal takes the
  seal plan's result as a named input and lists the seal's delegated
  sign-offs in one finding.
- `hsdd-milestone`: a dropped phase is out of a campaign's scope.
- `hsdd-phase-plan`: append mode never rewrites, renumbers or merges with a
  dropped phase.
- `hsdd-intake`: the record's Status field admits `closed (date, dropped)`.
- `hsdd-spec`'s conventions template: the layout names `hsdd/scripts/seal/`
  and `hsdd-seal` among the writers of `hsdd/management/`.

## [0.11.0] - Unreleased

Unattended planning runs. `hsdd-auto` runs HSDD's planning chain without the
owner at each ask point, one fresh subagent per skill invocation, and records
every decision for one review sitting afterwards.

Specification: `spec/hsdd-spec-v0_11.md`. Settled build decisions:
`docs/superpowers/plans/2026-10-22-hsdd-auto-decisions.md`. Acceptance:
`review/hsdd-v0_11-acceptance.md`.

### Upgrading from 0.10.2

- Reinstall the twelve skills. Nothing else changes unless `/hsdd-auto` runs.
- A project that never runs `/hsdd-auto` is unaffected: the new
  `## Unattended runs` sections are inert unless a skill is invoked with
  `--unattended`.
- A `hsdd/judgement/decisions.jsonl` written by a hand-built unattended run
  continues under `hsdd-auto`; its lines read as legacy lines, with one
  warning.

### Added

- **`hsdd-auto`**, the twelfth skill, with bundled zero-dependency scripts
  (`state`, `next`, `dispatch`, `decide`, `ledger`, `gate`, `commit`,
  `routed`, `report`, `adapter`) copied verbatim to `hsdd/scripts/auto/` by
  the first `setup` step. The scripts compute the next step, render its
  prompt, gate and commit it, mint and stamp every decision, and write the
  report; the orchestrator keeps the judgement.
- **Two modes.** `plan` plans an empty tree through reconcile. `intake`
  routes one change request through `hsdd-intake` and every handoff its
  record names.
- **A stop policy per segment.** `stop` ends the run with `hsdd/judgement/STOP.md`
  at a stop-set condition; `decide-and-record` decides it and records the
  decision with `would_have_asked: true`. A class can be decided in advance
  with `predecided`. `external` and four other hard stops end the run under
  either policy.
- **Run records:** `hsdd/auto/` (the run configuration, the plan, the queue,
  every dispatch file, step reports, one report per segment) and
  `hsdd/judgement/` (the decision ledger, the run log, `STOP.md`, and the
  owner's `decision-reviews.jsonl`).
- **A Claude Code adapter** (`adapter.mjs install`, `adapter.mjs check`):
  permission deny rules and a Bash hook that keep a run inside its declared
  inputs.
- `docs/guide/`: chapter 10, "Run unattended", on handing planning to an
  agent and reviewing its decisions afterwards.
- `docs/tutorial/meeting-rooms/`: a third recorded run, the first planned
  by `hsdd-auto`. PRD version 2 grows simple-login into meeting-room
  booking for two offices in different time zones, with PostgreSQL in
  Docker; an intake segment plans it unattended (31 steps, 231 recorded
  decisions, no stop), the owner's review follows in one sitting over the
  ledger, twelve phases are built in a backend, a web and an integration
  lane, and a checkpoint closes the intake. The `template/`, the
  `execute/` repository with its full history, and an interactive
  `walkthrough/` with the process log, including the findings about HSDD
  the run surfaced.
- **Test coverage:** script tests for every script and
  `test/auto-e2e.test.mjs`, which drives the scripts through simulated plan,
  stop, procedural-stop, intake, rework and interruption runs.

### Changed

- `hsdd-spec`, `hsdd-adr`, `hsdd-contract`, `hsdd-phase-plan`,
  `hsdd-reconcile` and `hsdd-intake` each gain an `## Unattended runs`
  section: the skill's ask points as a table, a structured stop at an ask
  point instead of a question, and each decision recorded when it is taken.
- `hsdd-intake` gains an optional machine-readable handoff block in the
  intake record; existing records stay conformant.
- `hsdd-reconcile` gains a named align mode.
- `hsdd-contract`, `hsdd-adr` and `hsdd-spec` gain the citation-touch rule
  for moving citations when a source document or contract version changes.
- The contract file gains the optional front-matter field `governed_by`.
  Open-question and `Collides with` separators admit `:`, an en dash or
  ` - ` beside the em dash, and an empty cell admits `none` and `-`.

### Fixed

hsdd-auto was built against 0.10.0. Before the tutorial run, a check
against 0.10.1 and 0.10.2 found fifteen gaps (build decisions B-40 to
B-51), and the run itself showed six more defects (B-52 to B-57). All are
fixed here; the 775 tests the branch had grew to 815.

- Contracts are indexed by front-matter `id`, so a later version in its
  own file (`{slug}.v{n}.md`, 0.10.2) is the same contract: the gate's C4
  and C5, the facts a step receives, the target lines, C3 and the
  `## Produced` append all read the version a citation names.
- `approved-prd` is an authority, rendered in `hsdd-intake`'s words
  wherever it reaches a prompt or a record.
- A lower contract version counts as superseded only when it is
  `deprecated` or `retired`; citation touch and align never edit a node
  header's Produces or Consumes or an ADR's `affects`, so a `coexisting`
  version keeps its live citations.
- A bump's migration mode (`coexisting` or `lockstep`) has an unattended
  disposition under `breaking-amend`, and a predecided answer names it;
  hsdd-contract and hsdd-reconcile route the lockstep consumers' phases
  and the ADR `affects` update as inserted steps.
- "Shipped" reads the conventions' `**Main line:**`, not `origin/HEAD`.
- A baseline source's version matches only with its citation name, never
  as a bare token (`"1"` matched every `minLength: 1`).
- An item on a handoff waits for that handoff's own step instead of being
  handed to every earlier step on the same node.
- An inserted step's invocation carries its item's text; an accepted
  insert-step can be withdrawn while no step has run it.
- `## Produced` lists new contracts and proposed ADRs and drops its
  placeholder.
- The parent's citation touch owns its copies of a child's lines.
- v0.11 reads against v0.10.2; its "v0.10.0 §n" prefix names the v0_10
  document as of 0.10.2.

The tutorial's process log lists eleven further findings about HSDD
(hsdd-config's referenced-contract closure and self-contained check, the
verification template, the superpowers derivative, sizing, evidence),
left unchanged for the owner.

### Notes for the owner

The build found these errata in the specification and worked around them
without editing it. The decisions file records each.

- C.3 writes the contract step's `G{n}`, which section 13.2 reads as a slot
  named `n`; the template renders `G{n}` through `G{{n}}` (B-13).
- Section 11.1 appends `/**` to every deny rule, which never matches a file
  path; the adapter writes the path itself and the path with `/**` (B-22).
- D1 (prose rules) on `run.yaml` blocked every segment at level `error`,
  because the file lists the banned phrases and stores the owner's
  instruction verbatim; D1 exempts `run.yaml`, `owner-files.json`,
  `adapter.json` and the `orchestrator_files` (B-23).
- C5's literal reading passes a citation of a contract version that does not
  exist yet, because the Versioning line names the next version; C5 accepts
  only the current version or an older one the section names (B-7).

## [0.10.2] - 2026-10-31

The change flow's missing rules, found by the second tutorial run; the
superpowers derivative names the skills it relies on; the phase-switch
prompts in both tutorials. Specification: `spec/hsdd-spec-v0_10.md`, now at
0.10.2; its §15.1 states the upgrade. Acceptance:
`review/hsdd-v0_10-acceptance.md`, F1 to F7.

### Upgrading from 0.10.1

- Reinstall the skills. Changed: `hsdd-intake`, `hsdd-contract`,
  `hsdd-phase-plan`, `hsdd-reconcile`, `hsdd-config` and its verification
  template, `hsdd-checkpoint`, and `hsdd-spec`'s conventions template.
- The upgrade rewrites nothing under `hsdd/` and triggers no adoption run.
  Two optional additions: the contract key `former_consumers` (absent
  means none migrated) and the conventions line `**Main line:**` (absent
  means `main`). The registry generator is unchanged, and a project's copy
  passes the new key through.
- Forward-only: contract versions drafted, plans written and phases
  switched after the upgrade follow the new rules. A phase context already
  written is a record. A superpowers plan in progress copied the old
  constraints; re-running its switch rewrites the derivative, and the next
  plan copies the new ones.
- The next checkpoint applies the new audits to the whole tree: a `stable`
  version that nothing serves, migrated consumers still in `consumers`,
  and delegated sign-offs each become findings with plan steps. A phase an
  earlier progress report counted done is never downgraded.
- A project's `hsdd/templates/verification.md` is kept; the switch reports
  that it differs from the skill's.

### Added

- `docs/tutorial/simple-login-update/`: a second recorded run, one change
  to the finished simple-login project (the user's phone number on Home)
  taken through HSDD's change flow with the v0.10.1 skills: hsdd-intake,
  a breaking contract change minting `profile-api@v2` beside v1, phases
  appended on three nodes, reconcile, two parallel superpowers lanes and an
  integration phase, and the first hsdd-checkpoint closing the intake
  record. The `template/` (the finished project plus the change request),
  the `execute/` repository after the change, and an interactive
  `walkthrough/` with a diff against the template and a full process log,
  including twelve findings about the change flow.

### Changed

- `hsdd-config`: the superpowers derivative names the skills its rules
  rely on, not only the behavior, because a skill's rules load only when
  something names it and `subagent-driven-development` has an implementer
  follow TDD only "if task says to". Constraint 1 names
  `test-driven-development`; new constraints 9 and 10 name
  `verification-before-completion` and `systematic-debugging`, so tech
  skills now start at 11. The header and a Plan check box name the
  execution skill by review tier: `executing-plans` at gate-only and
  spot-check, `subagent-driven-development` at full-review. The switch
  warns for a named skill that is not installed.

### Fixed

The twelve findings about the change flow in
`docs/tutorial/simple-login-update/walkthrough/process-log.md` ("Findings
about HSDD's change flow"), and the first run's finding 3, which is the
same defect as finding 7. Finding 10 (`referenced` text lengthens a
migration phase's context) stays as it is.

- `hsdd-intake`: `approved PRD` is an authority value (finding 1). The
  change request's own path, not the intake record's, joins each node's
  Sources (finding 6). A record closes when its phases are done, so a
  claim keeps it open (finding 12).
- `hsdd-contract`: a later version is a new file beside the first,
  `{slug}.v{n}.md`, with its schema and fixtures, and nothing is renamed
  (finding 2). A breaking change's migration note names its mode:
  `coexisting` keeps the window; `lockstep`, for one surface with one
  shape, deprecates the old version in the same run, its sunset when the
  new version's first producer ships (finding 4). `consumers` means live: a
  phase whose node's newest shipped phase consumes a later version has
  migrated and moves to the new `former_consumers` key (finding 5). The
  bump also amends other contracts that name the old version and adds the
  new one to ADR `affects` (finding 3). A new version starts `draft`, and
  the `additive-only` fixture test applies to changes within a version.
- `hsdd-reconcile`: writes the version ripple, a newly confirmed version
  into the node header's `Produces`/`Consumes`, the parent's child table,
  summary (with the `Sources` append mode extended) and DAG, the root's
  contract matrix, and a new change request into the root's `## Sources`
  (finding 3). On a
  checkpoint's plan step it moves migrated consumers and retires a
  `deprecated` version past its sunset.
- `hsdd-phase-plan`: append mode leaves the node header to reconcile
  (finding 3) and runs the sizing floor over the appended phases only
  (finding 8). A phase line carries the binding detail itself, never only a
  pointer to a source, and the checklist checks it (finding 7).
- `hsdd-config`: the phase context carries every node decision (`D{n}`)
  the Phase block cites, under Decisions, and the self-contained gate
  checks them (finding 7; first run, finding 3). The Discipline test-first
  line and superpowers constraint 1 say what a test fails against when a
  dependency phase has already merged: the commit before that phase, or a
  named mutant (finding 11). Contracts are found by frontmatter `id` and
  `version`. Rule 2 no longer contradicts rule 1 when a Scope names
  another phase: the Scope is copied verbatim, ids and all.
- `hsdd-checkpoint`: a sign-off delegated to an agent names the person it
  answers to, counts as done, and goes into one finding for that person to
  ratify; a Reviewer who names no person leaves the phase a claim (finding
  12); intake closure and milestone sealing count only done phases.
  Migration health: migrated consumers, `deprecated` versions past
  their sunset, and `stable` versions nothing serves are findings with plan
  steps (findings 4 and 5). "Main" is the conventions' `**Main line:**`
  (finding 9), as it is in `hsdd-config`'s pointer and next-runnable checks
  and in `hsdd-contract`'s shipped phase.
- Verification template: the Reviewer line and the footer name delegated
  sign-offs (finding 12).
- Conventions template: the `**Main line:**` line (finding 9); the layout
  names later contract versions; the switch is named `/hsdd-config`, the
  installed skill, instead of the optional `/hsdd-phase` command.
- Both tutorials: every `/hsdd-phase` prompt is now `/hsdd-config`, since
  their setup installs only the skills, and so is each tree's conventions
  file. Each finding fixed here is marked in the process logs and the
  walkthroughs; the walkthroughs' embedded snapshots (`data.js`) keep the
  text the runs recorded. Each README names the skill version its run was
  recorded with, and the walkthroughs and the first process log note where
  the superpowers derivative now differs.
- `spec/hsdd-spec-v0_10.md` states the same in place (§2.6, §3.1, §3.4,
  §3.5, §3.6, §7.6, §8.2, §8.4, §9.2, §9.7, §9.8, §9.9, §10.2, §10.3,
  §11.2, §11.3, §12.7, §14.1, §14.2, glossary), with the upgrade in §15.1
  and nine rows in §18.1. The users-guide and the HTML guide agree.

## [0.10.1] - 2026-10-30

Two phase-context corrections, found by the simple-login tutorial run, and
the documentation added since 0.10.0. Specification:
`spec/hsdd-spec-v0_10.md`, now at 0.10.1; its §15.1 states the upgrade.
Acceptance: `review/hsdd-v0_10-acceptance.md`, A6 and A7.

### Upgrading from 0.10.0

- Reinstall the skills. Only `hsdd-config` and `hsdd-phase-plan` changed.
- Nothing under `hsdd/` changes, and the upgrade triggers no adoption run:
  a 0.10.0 project's newest progress report already has its
  grandfathered-contracts row.
- Forward-only: phases switched after the upgrade get the Validation
  blocks and `referenced` subsections. A phase context already written is a
  record and is not rewritten.
- A superpowers phase already in progress keeps the context it started
  with. Re-running its switch rewrites constraint 7, which its plan copied
  verbatim from the old derivative.

### Added

- `docs/tutorial/simple-login/`: a complete, recorded HSDD run on a small
  product (a two-endpoint login backend and a two-screen web app). The
  `template/` inputs (a PRD and an RFC), the `execute/` repository the run
  produced (tree, contracts, phase contexts, superpowers plans,
  verification docs, and the tested code), and an interactive
  `walkthrough/` with a presenter mode and a do-it-yourself mode, backed by
  a full process log.

- `docs/guide/`: an interactive, offline HTML guide for newcomers. A start
  page and nine short chapters, from the problem HSDD solves to running a
  project, using the user's guide's examples, with brownfield adoption and
  change intake as chapters of their own.

### Fixed

Two defects in the v0.10.0 phase context, found by the simple-login
tutorial run (`docs/tutorial/simple-login/walkthrough/process-log.md`,
"Findings about HSDD itself", 1 and 2) and reproduced on scratch copies of
its tree with the v0.10.0 skill before the fix.

- `hsdd-config` now copies each contract's `## Validation` section into
  its subsection, after Interface and Guarantees. The Discipline line and
  superpowers constraint 7 tell the session to test against the fixtures
  it names. Before, a consuming phase was told to test against fixtures
  its context never located, and a phase building the replay rig had no
  fixture format or placeholder rules.
- `hsdd-config` has a third direction, `referenced`, for a contract the
  file names that the phase neither consumes nor produces: named in the
  Phase block, or inside another contract's text. It gets the same
  subsection, is collected until no contract id lacks one, and is named in
  a Discipline line: use it only as the Scope says. Before, the Contracts
  rule (Consumes and Produces only) and the self-contained gate (every
  named id inline) contradicted each other, and rule 1 forbade inventing a
  label; both reproductions headed such contracts `consumes`, contradicting
  the Phase block.
- `hsdd-phase-plan`: a phase that works with a contract it neither
  consumes nor produces (a replay rig built ahead of the producing phase)
  names it as `{contract-id}@{version}` in its Scope, so the switch finds
  it.
- `spec/hsdd-spec-v0_10.md` states the same in place (§1.5, §1.6, §3.4,
  §3.6, §5.3, §9.2, §9.7, §9.8, §16.1, a glossary entry for referenced
  contract), with the upgrade in §15.1 and two rows in §18.1. The user's
  guide sample context, the README and the HTML guide agree.

## [0.10.0] - 2026-10-10

The release that follows 0.7.1. The 0.8.0 and 0.9.0 entries below describe
work that was never tagged; all of it ships here, with every rule
implemented by a skill.

Specification: `spec/hsdd-spec-v0_10.md`. Basis:
`review/2026-10-10-v0.9.0-review-fable-5.1.md` and
`review/2026-10-10-successor-direction-fable-5.1.md`. Acceptance:
`review/hsdd-v0_10-acceptance.md`.

### Upgrading from 0.7.1

- Reinstall the eleven skills.
- The first checkpoint after upgrading runs the upgrade behaviors: it
  enumerates the fixtureless `stable` contracts and emits the plan step
  that has `hsdd-reconcile` mark them `validation: grandfathered`.
- Add `**Ordering policy:** fp-progression` to `hsdd/conventions.md` to
  keep 0.7.1's ordering, or remove the old `FP ordering:` bullet to take
  `interfaces-first`. Until you do, the old bullet reads as
  `fp-progression`.
- The first phase switch replaces a verification template that has no
  `## Learnings`.
- `hsdd-adopt` and `hsdd-intake` do nothing until invoked.

### Added

- **The 0.8.0 rules the skills never received.** `hsdd-config`'s
  verification template gains `## Learnings` (one disposition per entry
  before sign-off) and `## Metrics`; `hsdd-contract` gains `compatibility`,
  `external_consumers`, the `retired` status, the executable-validation
  rule with canonical paths (it writes the schema and fixtures when it
  authors a contract or a new version; phases only replay them) and the
  `validation: grandfathered` key; `hsdd-spec` gains the `Team` and
  `Status` fields, integration nodes, graft mode and node retirement, and
  its conventions template the `**Ordering policy:**` and `**Teams:**`
  lines; `hsdd-phase-plan` gains the named ordering policy
  (`interfaces-first` default, `fp-progression`), the Phase Equivalent, the
  producer gate replay and append mode; `hsdd-reconcile` asserts an
  executable validation artifact at the `draft → stable` flip, marks
  grandfathered contracts and discharges each once `hsdd-contract` has
  written its artifact, and retires contracts; `hsdd-checkpoint` audits
  the grandfather set by membership against the upgrade checkpoint's
  marking step (carried forward until executed) and reports the remaining
  count, files backfill findings with retro phases,
  excludes retired nodes from the atlas's active view and seals a milestone
  document when its tick turns the last gate green; `hsdd-milestone` treats
  a sealed document as a closed campaign.
- **`hsdd-adopt`**, the brownfield entry point: a bundled, tested seam
  extractor (`hsdd/scripts/seams/`: manifests, routes, schemas, migrations and
  tables, topics, owners, co-change coupling; `render` writes the `## Observed
  surface` block, whose `modules:` line records the rendered prefixes, and
  `diff` re-extracts exactly those to detect drift), as-built node specs
  with required `unknown:` lines, `v0` contracts with
  `## Observed completeness`, a human confirmation of the tree before any
  node spec or contract is written, and never a refactoring proposal.
  Owners resolve by the last matching `CODEOWNERS` rule per file, read from
  the git top level; unreadable directories are skipped and reported.
- **`hsdd-intake`**: routes a change request into the existing tree
  (`local`, `cross-node`, `new-capability`, `structural`), reads every open
  intake first and serializes collisions, promotes an as-built landing
  first, and writes the dated, never-superseded intake record before any
  handoff. A PRD is never a root.
- **Promotion mode** in `hsdd-spec`; **as-built drift**, stale-caveat and
  intake-closure checks in `hsdd-checkpoint`, the drift check gated on the
  tree having an `## Observed surface`.
- **Chapter 15, rule by rule.** One table states, for every rule since
  0.7.1, its effect on an existing project and the skill that implements
  it. Nothing in the specification is specified without a skill.
- **§15.3 Artifact stability.** The artifact formats are frozen for the
  1.0 line; later changes are additive optional fields only.
- Everything 0.9.0 added (below): the generic phase context and its two
  derivatives, the coding method, `hsdd-summary` and chapter 13.

### Changed

- `hsdd-config`'s switch copies the verification template when it is missing,
  for either method, and replaces a pre-0.10 copy that has no `## Learnings`;
  a superpowers-only project previously never got it, and an upgrading project
  kept its old copy.
- The specification describes the phase context once: a session receives
  its phase, the Interface and Guarantees of the contracts it consumes and
  produces, and its ADRs' decisions (six places that still said "consumes
  only" were corrected).
- Ordering policy and teams mode are lines in the conventions body, not
  frontmatter.
- README leads with the review sitting as the rationale; bounded context is
  a consequence.
- Skills no longer mention pre-0.5 layouts; the specification supports
  0.6.1 and later.

### Removed

- The claim that 0.8.0's consolidation "ships for the first time" in 0.9.0.

## [0.9.0] - 2026-10-10 (never released; ships in 0.10.0)

Design:
`docs/superpowers/specs/2026-10-09-v0_9-phase-context-and-summaries-design.md`.

### Added

- **The generic phase context.** Before each phase, `hsdd-config` writes
  `hsdd-context/{phase-id}.md` in the implementation repo: the phase, the
  Interface and Guarantees of every contract it consumes and produces, the
  Decision and Consequences of its ADRs, its open questions, and pinned
  links. Every line is copied from a governance file or is fixed text.
- **Coding methods.** The phase context is wrapped, word for word, for
  OpenSpec (`openspec/config.yaml`) or for superpowers
  (`hsdd-context/superpowers/{phase-id}.md`, a spec for `writing-plans`
  whose Global Constraints carry test-first, the task cap, the gate and the
  verification doc). `**Coding method:**` in conventions sets the default;
  `/hsdd-phase {id} --method` overrides it.
- **`hsdd-summary`**, a new skill with zero-dependency scripts: the plan
  page and the checkpoint page, offline HTML reading aids with three
  audiences each, stamped against their inputs.
- **Chapter 13, Reading Aids**, in `spec/hsdd-spec-v0_9.md`.

### Changed

- `hsdd-config`: no longer OpenSpec-only. OpenSpec's phase block is now a
  superset of what earlier releases injected; `rules:` are unchanged.
- `hsdd-checkpoint`: `hsdd-context/` counts as in-progress evidence; when
  `hsdd/summary/` exists, its step 7 renders the checkpoint page.
- The invariant "one phase = one OpenSpec change" reads "one phase = one
  coding cycle"; the atlas non-goal is narrowed, not reversed.

### Removed

- The README and users guide no longer describe the brownfield entry point or
  change intake: their skills have not shipped. The specification still
  defines both (chapters 6 and 11); the skills and their walkthroughs arrive in
  v0.10.0.

## [0.8.0] - 2026-08-03 (never released; ships in 0.10.0)

A **consolidation, not a delta.** `spec/hsdd-spec-v0_8.md` is a single
standalone specification absorbing v0.3 through v0.7.1 and the tool-free half
of the shelved vNext exploration. The delta series remains in `spec/` as
history; nothing requires reading it. The delta format is retired for major
revisions.

Two new chapters carry the release's substance, both from one observation:
**the tree does not complete — phases complete, so after the first change
every project is brownfield.** Greenfield is a three-month bootstrap; the
rest of a system's life is the steady state.

Design: `docs/superpowers/specs/2026-07-29-v0_8-consolidation-brownfield-design.md`.
Acceptance record: `review/hsdd-v0_8-acceptance.md` (13/13 criteria PASS).

### Added

- **Chapter 6 — Entry B: Brownfield Adoption.** A codebase that already
  exists becomes a structural peer of the greenfield entry, not a special
  case. `hsdd-adopt` (forthcoming skill) extracts seams by bundled script,
  proposes a shallow tree on the seams that exist, and writes as-built node
  specs carrying an `## Observed surface` section stamped with the extraction
  SHA — with `unknown:` lines required, because a node with no unknowns is a
  node nobody looked at. It stops there: no decomposition below what the
  first change needs, and never a proposal to refactor the system into a
  nicer tree. Adoption cost scales with **seam count, not LOC**.
- **Chapter 11 — Steady State: Change Intake.** `hsdd-intake` (forthcoming
  skill) routes an incoming change request into the existing tree —
  `local` / `cross-node` / `new-capability` / `structural` — and writes the
  routing decision before the handoff. The load-bearing rule: **a PRD is
  never a root; there is one tree and it is the system's.** Intake records
  accumulate, dated and never superseded — the rule that replaces "wipe
  `hsdd/` and rebuild." Includes phase-plan append mode, spec graft mode,
  node retirement, collision serialization across open intakes, and a
  **legal bypass** for production incidents (hotfix → backfill finding →
  retro phase, escalating if unclosed across two checkpoints).
- **Chapter 14 (chapter 15 in the current specification) — Upgrading and Compatibility.** v0.8.0 is additive; the
  vehicle is checkpoint's existing adoption run. The one rule with teeth —
  `stable` contracts need executable validation — is **grandfathered and
  discharged on touch**: the set closes at upgrade, each contract gains
  fixtures only when a phase next touches it, and the remaining count is
  reported every checkpoint and can only fall.
- Adopted contracts start at **`v0`** with a required `## Observed
  completeness` caveat. `v0` is a permanent property, not a waypoint;
  `v0 → v1` is the contract-level adoption exit, taken only on redesign.
- Per-contract-version **`compatibility:` policy** — `additive-only` (the
  Protobuf discipline, claimable only if existing fixtures still pass),
  `versioned` (default), `frozen` — plus the `retired` status,
  `external_consumers`, and a live-consumer retirement finding.
- **Per-campaign milestone documents**, sealed when every gate is green and
  moved to `management/archive/`; sealing is evidence-backed, never declared.
- From vNext: executable validation for `stable`, both gates running the
  contract, integration nodes, the `## Learnings` loop dispositioned at the
  gate, mid-phase contract renegotiation, the unified **Phase Equivalent**,
  phase ordering as a named policy (`interfaces-first` default), the `Team`
  field, and the `## Metrics` block.

### Changed

- **Honest claims** (chapter 15, now chapter 16, mirrored in the README): context isolation
  is *probabilistic, not enforced* — the defense is prose and structure,
  pressure-tested and holding, not a mechanism. HSDD bounds per-session token
  cost; it *does not reduce the total*.
- The settled-decisions table gains a required **provenance column**
  (`field-tested` / `pressure-tested` / `reasoned-only`) so new material
  cannot inherit credibility from tested material. Most of what this release
  adds is `reasoned-only`, and the document says so.
- README and users guide: the reading path collapses to one specification,
  the skill table grows to ten, and the guide gains a brownfield walkthrough
  (adopt → intake → promote).

### Not included

- **No `hsdd` CLI.** No `context`, `lint`, `status`, `rename`, `check-scope`,
  or `template`. Mechanical invariants stay prose- and structure-enforced, on
  the 0.6.0 pressure-campaign evidence. Scripts are permitted only under one
  boundary: **bundled with a new skill, never changing how an existing skill
  behaves.** The mechanization line stays on the shelf as a later candidate.
- No `hsdd-review` skill, no multi-team enforcement, no back-application of
  v0.8.0 rules to existing artifacts, and no support for projects below
  0.6.1 (upgrade to 0.6.1 first).
- **Skill files are unchanged in this release.** `hsdd-adopt` and
  `hsdd-intake` and the amendments to the existing eight follow in a separate
  cycle, after this specification is approved.

## [0.7.1] - 2026-08-01

Driven by the first real-world `hsdd-checkpoint` run (the moka-microsite
adoption checkpoint of 2026-07-31) read against the hand-prompted 07-24 plan it
superseded, plus operator feedback of 2026-08-01. The emission conformed to
v0.7 §2.4's letter and was still harder for its human audience to execute:
every regression fell on the plan surface only humans consume, which §2.4
never made required. Delta spec: `spec/hsdd-spec-v0_7_1.md`.

### Changed

- `hsdd-checkpoint` execution-plan shape — three structural anchors for the
  human-facing surface, no new invariants:
  - "Copy-paste prompts with validation" generalizes to **Step details**:
    every step gets exactly one detail block. 🤖/🤝 steps keep the exact
    prompt + *Validate:* line; 👤 steps gain a **briefing** (*Why / Do /
    Done when*) — one checkbox per action, each naming its concrete target.
    Table cells shrink to a one-sentence summary: the cell indexes, the
    block instructs.
  - New required **Plan graph** section: one Mermaid flowchart (load-bearing
    syncs as junctions, step batches in lane subgraphs, edges from the
    Depends column), derived from the tables and regenerated whole — when
    graph and tables disagree, the tables win. ~20-node ceiling; no
    per-phase charting; applies in scoped mode too.
  - New required **Sync sections**: every load-bearing sync (one any step,
    decision, or lane start depends on) gets Entry / Agenda / Exit /
    Unblocks, with its decisions defined once in the Agenda (question,
    options, landing artifact) and only cited elsewhere. A step may depend
    only on a sectioned sync. The standing weekly stays a table row.
  - Five new quality gates and three new anti-rationalization rows anchor
    the above.
- Users guide: the weekly-checkpoint walkthrough describes the new plan
  surface and states the briefing rule's reason — the human is the one
  executor who cannot be re-prompted.

### Acceptance

- Re-tested per the delta's §7 against the microsite fixture, 2026-08-01: a
  clean-room re-emission of the 2026-07-31 execution plan from the same
  evidence (the updated skill text, the progress report, and the superseded
  plan — the prior emission withheld) produced all three previously missing
  behaviors: *Why / Do / Done when* briefings on every 👤 step, a 19-node
  plan graph consistent with the step tables, and sectioned syncs with
  their decisions defined once and cited by ID — with all 27 findings
  still landing as steps or explicit waivers. A loophole hunt over the
  three new anti-rationalization rows found no dodge the quality gates do
  not close.

## [0.7.0] - 2026-07-26

Driven by the moka-microsite field deployment (2026-07-10 → 07-24: three repos,
two developers, 89 phases under v0.6.1). Delta spec: `spec/hsdd-spec-v0_7.md`.

### Added

- The management layer: `management/` as a fourth artifact class (cite, never
  define) — dated progress reports, execution plans, and milestone documents
  chained by exact-filename supersedes links, plus a living, regenerated
  `atlas.md` (spec tree with phase status, contract graph, ADR coverage map).
- `hsdd-checkpoint` (+ `/hsdd-checkpoint`): one evidence pass across the spec
  repo and every implementation repo emitting all four views, in full or scoped
  mode; the findings→plan loop (every finding becomes a plan step or an explicit
  waiver); the first run on an existing project is an adoption run. Sibling repo
  paths come from the invoking prompt; the skill asks when they are absent.
- `hsdd-milestone` (+ `/hsdd-milestone`): the stakeholder milestone document — a
  demo and a gate per milestone, with a computed contingent tail excluded from
  the launch gate — generated once every leaf-parent is phase-planned, and
  re-baselined on the slip or scope trigger with both windows stated.
- Open-question convention: stable IDs (`OQ{n}` / `OQ-{prefix}{n}`), one
  definition home, the `| ID | Question | Status | Waits on | Affects |` table
  with `OPEN` / `PARTIAL` / `RESOLVED (date)`, anchored structurally in
  `hsdd-spec` (templates + minting), `hsdd-phase-plan` (a contingency must name
  its question — a stop), `hsdd-contract` / `hsdd-adr` (cite-only), and
  `hsdd-reconcile` (resolution citation sweep).
- Standalone-spec-repo profile for multi-repo projects: the HSDD tree is its own
  repo, mounted as a submodule **at `hsdd/`** — so every path is unchanged and no
  skill needs profile-specific resolution. Adds the run-location rule (skills run
  from an implementation repo, never from a standalone clone of the spec repo)
  and four incident-backed rules: pointers reference spec-repo main only, a phase
  is done when its verification doc is on spec-repo main, cross-repo branch pairs
  land or are discarded atomically, and multi-phase epics are never
  squash-merged.
- Users guide: a "Running the project" chapter covering the developer/lead role
  split, the weekly rhythm, milestones, open questions, the multi-repo profile,
  and adoption on a project already underway.

### Changed

- `hsdd-config` checks the submodule pointer as the **first** step of the phase
  context switch under the profile — it gates every later step, all of which read
  through `hsdd/`.
- The vNext mechanization draft renumbers from 0.7.0 candidate to 0.8 candidate.
  v0.7 is additive over v0.6.1 by contract (spec §7.1), with microsite-hsdd as
  the acceptance fixture (§7.3).

### Acceptance

- **Gate discharged (spec §7.3), 2026-07-26.** Both skills ran against the
  microsite reference project — a live v0.6.1 project mid-implementation — from
  an implementation repo in a cold-context session, and produced conforming
  documents without manual repair. The adoption run caught 7/7 seeded findings
  plus a High finding the expectations missed (a signed verification doc whose
  implementation exists nowhere in the repo), and all 26 register entries trace
  to a plan step or an explicit waiver. `hsdd-milestone` adopted the existing
  baseline and declined to generate. Four skill defects surfaced and were
  fixed: `hsdd-checkpoint` ended by asking the operator to adjudicate findings
  instead of pointing at the plan steps that already recorded them; and
  `hsdd-milestone` lacked a slip-trigger bootstrap rule, a home for
  internally-blocked work, and a route for its own findings into the
  findings→plan loop. Full record: `review/hsdd-v0_7-acceptance-microsite.md`.

## [0.6.1] - 2026-07-13

Driven by the v0.6.0 pressure-test campaign
(`review/hsdd-skills-v0_6_0-pressure-test-fable-xhigh.md`) and a field
observation on source-document provenance. Delta spec:
`spec/hsdd-spec-v0_6_1.md`.

### Added

- Source provenance: the root spec carries a `## Sources` section and every
  node a `Sources` field that trickles down at each decomposition level;
  quality gates ensure no source is silently dropped and none is listed on
  a node it does not govern. `hsdd-phase-plan` reads the node's sources and
  lands binding details in phase lines or contract entries; phase contexts
  are unchanged (sources are never injected).
- Sizing-floor checklist item in `hsdd-phase-plan` (the ceiling always had
  one), a one-line kept-split reason whenever a merge candidate stays
  separate, and an anti-enumeration-anchoring row.

### Changed

- The "who builds what?" clarifying question is a mandatory stop when the
  input does not state team structure and the system plausibly spans
  stacks; proceeding on an assumed axis is no longer allowed.
- `hsdd-spec` step 7 writes one spec file per node: every child gets its
  own `hsdd/spec/{child-id}.md` at decomposition time.
- Format clarifications in `hsdd-phase-plan`: the summary table opens the
  `## Phase Plan` section; phase ids in tables and `Collides with` match
  the section headers; `Collides with` may carry a one-line reason.

## [0.6.0] - 2026-07-13

Driven by the second field test (FT-2) and its review
(`review/hsdd-process-v0_5_1-review-fable-xhigh.md`). Delta spec:
`spec/hsdd-spec-v0_6.md`.

### Added

- Phase summary table: every phase plan opens with a per-phase overview
  (phase, name, tier, size, dependencies, collisions) for the human
  reviewer; `hsdd-config` still injects only the detailed section.
- Sizing floor in `hsdd-phase-plan`: adjacent phases with the same tier,
  the same contracts, and a clean dependency shape merge instead of each
  paying a full OpenSpec cycle; artifacts-exceed-diff is the default merge
  smell. The anti-merge anti-rationalization row is replaced by two
  motive-aware rows.
- Tier-scaled artifact profile: gate-only phases skip `design.md` and get a
  slim verification doc; spot-check skips design unless a real decision
  exists; full-review keeps the full set. Tasks and spec deltas never
  scale, and every phase still produces a verification doc.
- Execution protocol (conventions template, `hsdd-config`, users guide):
  `openspec/config.yaml`'s phase block is ephemeral (take either side on
  merge, re-run `/hsdd-phase`); one integration branch per node; plans and
  reconcile live on exactly one lineage; `Collides with:` marks textual
  contention and serializes execution; capabilities are named after stable
  feature areas, not phases.
- Ownership-first decomposition axis in `hsdd-spec`: split stack-first when
  different teams own different parts of the stack; capability slices apply
  within one owner's territory. "Who builds what?" is the canonical
  clarifying question.
- Bundled verification-doc template (`hsdd-config`, copied to
  `hsdd/templates/verification.md` at setup) with Outstanding and Sign-off
  sections; the review gate is not passed while an Outstanding item lacks a
  disposition.

### Changed

- Node and phase templates emit field blocks as bullet lists (bare
  `**Field:** value` lines collapse into one paragraph in every compliant
  renderer); empty contract lists render "none"; standalone node specs no
  longer duplicate their title as an inner heading.
- `hsdd-phase-plan`'s dependency graph is a Mermaid flowchart (pastel style
  if installed; cross-node dependencies dashed); the ASCII example is
  retired. A phase plan may declare a node-level default gate.
- `hsdd-config`'s compound tasks rule is split into three rules; the phase
  context switch warns when the requested phase is not next-runnable.
- Users guide: examples reformatted to the new templates, review-tier
  section updated, execution-stage walkthrough added (Step 8).

## [0.5.1] - 2026-07-06

- `hsdd-phase-plan` no longer implies it should create verification documents.
  The phase template's Verification field said the description "becomes the
  verification doc at hsdd/verify/{phase-id}.verification.md", which agents
  read as an instruction to write that file during planning. The field is now
  explicitly a 1-3 line statement of intent, with a rule that the plan's only
  output is the node's plan file: the verification doc is written at apply by
  the documentation task `hsdd-config` injects, once implementation details
  exist, for the human to verify the completed change before archive. Added a
  matching anti-rationalization entry.

## [0.5.0] - 2026-07-06

### Changed

- **Breaking:** every HSDD artifact now lives under one root directory,
  `hsdd/`, with singular directory names (`spec/hsdd-spec-v0_5.md`):
  - `docs/conventions.md` -> `hsdd/conventions.md`
  - `docs/spec/` -> `hsdd/spec/`
  - `docs/verify/` -> `hsdd/verify/`
  - `contracts/` -> `hsdd/contract/`
  - `adr/` -> `hsdd/adr/`
  - `scripts/gen-registry.mjs` -> `hsdd/scripts/gen-registry.mjs`

  `openspec/` is unchanged; OpenSpec owns that location. The layout stays a
  default: a project may override any path in its conventions file.
- `gen-registry.mjs` defaults: root is `./hsdd` (was cwd), scanning
  `contract/` and `adr/` under it. `--root <dir>` is unchanged. Standard
  invocation is now `node hsdd/scripts/gen-registry.mjs`.
- Skills that load conventions read `hsdd/conventions.md` first and fall back
  to `docs/conventions.md` for pre-0.5 projects, honoring the layout that
  file states and offering to migrate.
- README, users guide, and all six skills updated to the new paths, including
  trigger phrases (`hsdd/contract/INDEX.md`, `@hsdd/spec/foo.md`).

### Migration (existing projects)

```bash
mkdir -p hsdd/scripts
git mv docs/conventions.md hsdd/conventions.md
git mv docs/spec hsdd/spec
git mv docs/verify hsdd/verify        # if present
git mv contracts hsdd/contract
git mv adr hsdd/adr                   # if present
git mv scripts/gen-registry.mjs hsdd/scripts/gen-registry.mjs
```

Then update the layout section of `hsdd/conventions.md` (or re-seed it from
the template) and re-copy the bundled generator, since the old copy scans the
old paths. Keeping the old layout is also fine: state it in the conventions
file and the skills honor it.

## [0.4.2] - 2026-07-05

### Added

- `hsdd-reconcile` skill: drain the `## Governance updates (pending reconcile)`
  sections emitted by `hsdd-phase-plan`, resolve contract-gap requests with the
  human, finalize contract phase ids, and regenerate the registries. Runs at
  the repo root after (parallel) phase-plan branches merge.
- `/hsdd-reconcile` slash command.
- Governance freeze protocol (`spec/hsdd-spec-v0_4_2.md`): `contracts/`,
  `adr/`, `docs/conventions.md`, and the INDEX registries are read-only during
  phase planning; intended changes ride the node's own plan file as
  `confirm`/`note`/`amend`/`request` entries. Parallel phase planning in
  git worktrees becomes conflict-free by construction.
- Contract frontmatter field `phase_ids: provisional | final`, flipped only by
  `hsdd-reconcile`. No generator change: unknown fields are ignored by the
  projection. `status` flips `draft` to `stable` at the end of the same
  reconcile pass, once `phase_ids` is `final` and no unresolved `request`
  names the contract (interface-frozen semantics).

### Changed

- `hsdd-phase-plan` no longer updates `docs/conventions.md` (old process step
  6); it emits a pending-governance section, asks the human when a contract
  gap changes the plan's shape, and never reads sibling worktrees.
- `hsdd-contract`: contracts are written at the root only; prose "update the
  phase ids later" notes are replaced by the `phase_ids` field; a new quality
  gate requires naming the canonical path and owning phase of any code-level
  artifact both sides consume.
- `hsdd-config`: the tasks rule no longer instructs the apply step to update
  `docs/conventions.md`; the phase context switch warns when a consumed
  contract is still provisional and stops when the phase is contingent on an
  unresolved request.
- Conventions template: the hand-maintained `## Established contracts` list is
  replaced by a pointer to the generated `contracts/INDEX.md`, plus a new
  `## Parallel development protocol` section.
- Users guide: reconcile in the loop and the workflow diagram; a serial
  reconcile note in Example 1 and a parallel-worktrees walkthrough in
  Example 2.

## [0.4.1] - 2026-07-02

### Fixed

- `hsdd-contract` and `hsdd-adr` now require copying the bundled
  `scripts/gen-registry.mjs` verbatim and explicitly forbid reimplementing it from
  the skill description. A retyped generator silently mis-projects the registry (for
  example emitting the ADR `affects` column for contracts, which use
  `owner`/`consumers`), and a regenerate-and-diff check does not catch it.
- `hsdd-adr` closes a bootstrap gap: the registry generator ships only with
  `hsdd-contract`, but ADRs are frequently materialized before the first contract.
  The skill now says so and points to the `hsdd-contract` skill's bundled copy
  instead of implying the generator is already present.

## [0.4.0] - 2026-07-02

### Added

- `hsdd-adr` skill: author and maintain cross-cutting Architecture Decision
  Records as first-class files (`adr/{nnn}-{title}.md`) with registry-compatible
  frontmatter, a status lifecycle (proposed/accepted/superseded/deprecated), and
  bidirectional `Affects`/`Governed by` links.
- `/hsdd-adr` slash command.
- `spec/hsdd-spec-v0_4.md`: delta spec over v0.3.
- Documented where to run `openspec init` (once, at the repo root; one OpenSpec
  project per HSDD tree) in the spec, README, user's guide, and conventions template.

### Fixed

- Broken ADR handoff: `hsdd-spec` now hands accepted ADRs to `hsdd-adr` to
  materialize as files instead of leaving them as inline prose; `hsdd-config`
  stops and authors a referenced-but-missing ADR rather than fabricating or
  dropping it.
- Reconciled the ADR artifact with `gen-registry.mjs`: ADRs now carry YAML
  frontmatter (the generator reads `id`/`status`/`affects`), superseding the
  body-field example in v0.3 §12.4. No generator change required.

## [0.3.0] - 2026-07-01

### Added

- `hsdd-spec` skill: turn a brain-dump into a high-level spec and decompose nodes into subsystems.
- `hsdd-phase-plan` skill: break a leaf-parent node into ordered, independently implementable phases.
- `hsdd-contract` skill: define, version, and update first-class contracts between nodes.
- `hsdd-config` skill: set up/update OpenSpec `config.yaml` and switch phase context.
- Slash commands under `commands/`.
- Docs (`docs/`), specs (`spec/`), and review assets (`review/`).

[Unreleased]: https://github.com/OWNER/REPO/compare/v0.6.1...HEAD
[0.6.1]: https://github.com/OWNER/REPO/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/OWNER/REPO/compare/v0.5.1...v0.6.0
[0.5.1]: https://github.com/OWNER/REPO/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/OWNER/REPO/compare/v0.4.2...v0.5.0
[0.4.2]: https://github.com/OWNER/REPO/compare/v0.4.1...v0.4.2
[0.4.1]: https://github.com/OWNER/REPO/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/OWNER/REPO/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/OWNER/REPO/releases/tag/v0.3.0
