# HSDD: Hierarchical Spec-Driven Development (v0.17 delta: a tree that starts with some code)

> Delta specification. It lets a new tree take in a small amount of code
> that was written before the tree existed. The tree is still planned from
> the sources, as for a new project. The conventions record the commit the
> tree started from, each node that owns some of that code says so in one
> decision, and the first plan of such a node opens with one retro phase
> that records what the code already does. The retro phase gets a
> verification doc from one gate run, so the code that exists counts as
> done and is not built again. Read it against v0.10.2, v0.11.0, v0.12.0,
> v0.13.1, v0.14.0 and v0.15.2; only the changes are stated here.
> Everything in those documents not touched below still stands.

**Version:** 0.17.0
**Status:** For review
**Date:** 2026-12-14
**Owner:** Purbo Mohamad
**Drafted from:** the owner's question of 2026-12-14 (a repository that is
mostly new, with a PRD and other documents, where less than about 5% of the
initiative is already merged; the tree is to be planned as for a new
project, and the merged code is to appear as phases that count as done);
the owner's choice of the same day among three answers (a convention only,
retro phases in a first plan, a new skill), which is the second, because
the case is too rare to earn a skill; and the retro phase as v0.10.0 §11.8
and v0.13.1 §6.1 define it. No project has run this yet; chapter 9 marks
every decision accordingly. This document and the six named above are the
whole input for implementing the release.
**Supersedes (in part):** v0.10.0 §7.2 and §7.4 (the ceiling and the ordering
policy do not reach a retro phase at the tree start), §11.8 (a retro phase
has a fourth origin), §12.7 (the code-vs-plan pass and the velocity), §14.2
(one optional line of the conventions file) and chapter 19 (terms added);
v0.13.1 §6.1 (where a retro phase may be planned). All other provisions are
unchanged.

---

## 1. What 0.17 Changes and Why

### 1.1 The problem

The method has two ways in. A new project starts with `hsdd-spec` at the
root, and every phase is planned before its code. An existing system starts
with `hsdd-adopt`, which gives the system a tree that fits its code.

A third case sits between them: a project that is almost new, where a few
merge requests landed before anybody ran `hsdd-spec`. Neither way in fits
it:

- **Adoption** makes the tree fit the code. A twentieth of the code would
  then set the shape of the whole tree. Its contracts are `v0` and describe
  what was observed, each node needs a promotion before it takes a phase,
  and the PRD, which governs the existing code and the code to come alike,
  would have to be cut in two.
- **A plain root run** plans every phase as work to do. The code that
  exists is then built a second time, or the first phases are run as empty
  cycles.

A retro phase already records code that was written with no phase
(v0.10.0 §11.8). It may be planned only in append mode, and it must cite a
backfill finding, a sweep record or an intake record of authority `commit`.
All three exist only after launch. A first plan has no form for "the code of
this phase exists".

### 1.2 What this release adds

- **The tree start** (chapter 3): one optional line of
  `hsdd/conventions.md`, `**Tree start:** {repo}@{sha}`, written by
  `hsdd-spec` at the root when the input says that the repository already
  holds code that stays.
- **The `Existing code` entry** (§3.3): a node decision with that title, in
  the root and in every node that owns some of the code. In a parent it
  maps each existing path to a child. In a leaf-parent it names the paths
  and says what the code does.
- **A retro phase in a first plan** (chapter 4): the first plan of a
  leaf-parent that has the entry opens with one retro phase. It records what
  the code does at the tree start, produces no contract, and stands outside
  the ordering policy and the sizing rules.
- **Its verification doc** (§4.4): the retroactive doc of v0.13.1 §6.1,
  written from one run of the phase's gate, by a prompt that the skill
  states.
- **The checkpoint** (chapter 5) counts such a phase as done and leaves it
  out of the observed velocity.

### 1.3 What it does not change

- **How the tree is decomposed.** The sources and the ownership axis decide
  the nodes. The existing code decides nothing about the shape.
- **Any project without the line.** Every rule below applies only when the
  conventions carry `**Tree start:**`. A tree without it is planned and
  checked exactly as before.
- **Scripts.** No script is added or changed. `hsdd-auto` is unchanged: its
  owner facts carry the input (chapter 6).
- **Adoption, intake, the sweep and the seal.** An existing system is still
  adopted. A change after launch still goes through `hsdd-intake`. A
  released tree that went stale is still sealed.
- **The contracts.** `hsdd-contract` writes them from the sources, as
  before. A retro phase at the tree start produces none (§4.2).

### 1.4 Versions

The release is 0.17.0. It is additive: reinstalling the skills is the whole
upgrade, and no existing artifact is rewritten.

---

## 2. Vocabulary

| Term | Meaning |
|------|---------|
| **Tree start** | The commit of an implementation repository whose code existed when the root spec was first written. Recorded on the `**Tree start:**` line of `hsdd/conventions.md`. |
| **Existing code** | The code at the tree start that the tree keeps. Code that is to be thrown away is not existing code. |
| **`Existing code` entry** | The node decision titled `Existing code` (§3.3). |
| **Retro phase at the tree start** | A retro phase planned in the first plan of a leaf-parent, whose Scope cites the tree start. The other retro phases, those of v0.10.0 §11.8 and v0.13.1 §6.1, are unchanged. |

The word "baseline" is not used for the tree start: in `hsdd-auto`'s
`run.yaml` a `baseline` source is a superseded version of a source document
(v0.11.0).

---

## 3. The Tree Start

### 3.1 When it applies

`hsdd-spec` writes the tree start in one case only: the root spec is being
written for the first time, and the input says that the repository already
holds code that stays. The input is the person's prompt, or an owner fact of
an `hsdd-auto` run. The skill never infers the case from the files it
finds, and it adds no question about it.

The case is meant for a small share of the initiative. When the existing
code is a system that runs in production, or when its shape should decide
the tree, the way in is `hsdd-adopt`.

### 3.2 The conventions line

When it seeds `hsdd/conventions.md`, `hsdd-spec` writes one line and one
paragraph under `## Phase design`, after the ordering policy's paragraph:

```markdown
**Tree start:** shop@4f2a9c1

The repository held code at this commit when the tree was first written.
Each node that owns some of that code names it in a decision titled
`Existing code`. The first plan of such a leaf-parent opens with one retro
phase that records it.
```

The paragraph is how the rule reaches every skill and every reader of the
file (v0.10.0 §14.2). The bundled template is unchanged and holds neither:
a seeded file that carried the words would read as a tree that has a start.
A skill finds the case by a line that starts with `**Tree start:**`.

- `{repo}` is the name of the implementation repository: the last path
  segment of its `origin` remote, or the name of its directory when it has
  no remote.
- `{sha}` is the commit that the person names. When the person names none,
  it is the head of the repository's main line when the root is written,
  read with `git rev-parse` and never typed from memory. At least seven
  characters.
- Under the standalone-spec-repo profile, the line names one
  `{repo}@{sha}` for each implementation repository that holds existing
  code, separated by commas.

The line is written once and never moved. A commit after the tree start is
the work of a phase, or after launch the business of the sweep.

### 3.3 The `Existing code` entry

A node that owns existing code carries one entry in `## Decisions`, titled
`Existing code`. It is a node decision in the form of v0.14.0 §4.6, and it takes
the next free number of its node.

**In a parent** (the root included), the entry maps each existing path to
the child that owns it:

```markdown
- **D2: Existing code.** At the tree start (`shop@4f2a9c1`):
  - `services/auth/`: shop.backend.
  - `web/src/login/`: shop.web.
  - `ci/`, `README.md`: no node. They belong to the repository, not to a
    capability.
```

- Every path that the tree start commit tracks appears once: with one
  child, or with `no node` and a reason. The source documents that
  `## Sources` lists need no row.
- A path maps to the child whose responsibility covers it, whatever the
  folder is called.
- A path is as fine as the split needs. When two children share a
  directory, the entry names its files.
- A `no node` path (a workspace list, a CI script) may be edited by a phase
  of any node whose work needs it. The phase names the path in its Scope.
- The child is a direct child. A parent further down maps only the paths
  that its parent's entry gave it, to its own children.

**In a leaf-parent,** the entry names the paths and the merge requests or
commits that brought them. It says in one or two sentences what the code
does, then what each existing interface answers today, then which command
runs its tests, or "It has no tests.":

```markdown
- **D1: Existing code.** At the tree start (`shop@4f2a9c1`),
  `services/auth/` holds this node's code (MR !12, MR !15). It checks a
  username and a password and stores sessions in memory, with no expiry.
  - **Answers today:** the login handler answers 200 with `{ token }`, and
    401 with `{ message }`.
  - **Tests:** `npm test -w services/auth`.
```

The entry states what exists today and nothing else. It is the one place
where the tree says what the existing code answers, so `hsdd-contract` and
`hsdd-phase-plan` read it. This limits v0.14.0 §4.4, which keeps what an
interface answers out of a node decision: that rule is about what the
interface must answer, which the contract states from the sources. What the
code answers today is an observation, and a phase closes the difference
(§4.2). What the sources ask is in the Overview and the phases, as for any
node.

A node that owns no existing code has no entry.

### 3.4 The decomposition is unchanged

The nodes, the axis and the contracts come from the sources, as steps 1 to
6 of `hsdd-spec` have them. The mapping of §3.3 is made after the children
are chosen. A child is never created, merged or split so that a path fits
it. When the existing code cuts across two children, each takes its part,
and the entry names the files.

---

## 4. The Retro Phase in a First Plan

### 4.1 When it is planned

`hsdd-phase-plan`, planning a node that has no phases, plans a retro phase
when both hold: `hsdd/conventions.md` carries `**Tree start:**`, and the
node spec has an `Existing code` entry. It reads the code under the entry's
paths as it stands at the tree start, and the merge requests or commits the
entry names.

There is one such phase per node, however many merge requests the entry
names. It is the node's first phase.

### 4.2 Its fields

```markdown
### shop.backend.auth.1: Login endpoint as merged (retro)

- **Consumes:** none
- **Produces:** none
- **Scope:**
  - Record the `POST /api/login` handler, which answers a session token for a known user and 401 otherwise (MR !12).
  - Record the in-memory session store and its unit tests (MR !15).
  - This phase records the code at `shop@4f2a9c1`, the tree start (D1).
- **Size estimate:** ~9 files (~520 lines)
- **Gate:** `npm test -w services/auth`
- **Verification:** A known user receives a session token from `POST /api/login`, and an unknown user receives 401.
- **Review tier:** gate-only
- **Dependencies:** none
```

- **Name.** It ends with `(retro)`.
- **Scope.** One item per deliverable that the code already has, as a full
  sentence that starts with a verb, with its merge request or its sha at
  the end. The last item names the tree start and the `Existing code`
  entry. The Scope plans nothing that the code does not do.
- **Verification.** The behaviour as the code has it at the tree start.
- **Produces and Consumes.** Both `none`. A contract is produced by the
  phase whose real output its fixtures are replayed against (v0.14.0
  §6.5), and no code at the tree start replays fixtures that were written
  after it. For each contract that the node produces, a later phase is the
  producer: the first phase whose real output the fixtures of that contract
  are replayed against. It adds the replay, closes any difference between
  the code and the contract, and produces the contract. A phase that only
  declares a route or a type is not that phase. The plan's `confirm` entry
  names the producer, which replaces the provisional phase id that
  `hsdd-contract` wrote (v0.10.0 §3.1 and §8.2).
- **Gate.** The exact command that runs on the code as it stands at the
  tree start: its tests, or a build when it has no tests. Never
  `node default`: the default gate grows as the plan is built, and the
  retro phase is checked against what existed.
- **Review tier.** `gate-only`, unless the prompt names another.
- **Size estimate.** The files and lines that exist. It names no task
  count: the ceiling of v0.10.0 §7.2 does not apply to a retro phase
  (v0.13.1 §6.1). Its Size cell in the summary table reads `~{n} loc`.

No phase context is written for the phase, and `hsdd-config` is never
switched to it: the code exists.

**Code with no command to run.** When no command runs on the existing code
(no test, no build), no retro phase is planned. The `Existing code` entry
stays as the record, and the first phase of the plan puts that code under
the node's gate as its first Scope item.

### 4.3 The phases after it

- The ordering policy (v0.10.0 §7.4) runs over the phases that are not
  retro. Its "first phase" is the first phase after the retro phase, and
  the line that names the policy says which phase is outside it.
- What the retro phase records is not planned again. A phase that extends
  or changes the existing code says so in its Scope and names the retro
  phase in its Dependencies. A phase that only follows a form that the
  existing code set does not depend on it.
- A retro phase is never a merge partner under the sizing floor.
- Code that a source contradicts is recorded as it is, and a later phase
  changes it. The retro phase never states the behaviour that the source
  asks for.

### 4.4 The verification doc

The retro phase is done when its verification doc is on the main line and
signed, as every phase is. Planning writes no doc. After the plan is
reconciled and on the main line, the docs of all retro phases at the tree
start are written by one prompt, which `hsdd-phase-plan` states and prints
in its report:

```text
For each phase named "(retro)" whose Scope cites the tree start, write
hsdd/verify/{phase-id}.verification.md from hsdd/templates/verification.md.
If that template is missing, copy it first from the templates/ directory of
the hsdd-config skill, without changing it.
Commands to run: the phase's Gate. Observed: run it now, dated, and open
with "Retroactive: written for code at {repo}@{sha}, the tree start". Say
whether the phase's paths changed since that commit (git diff), and list
each Scope item that no test of the gate checks as read in the code, not
tested.
Outstanding and Learnings per the template. Sign-off: {agent} for {person}
(delegated), tier gate-only. Run the commands; do not invent an
observation. If a gate fails, write no doc for that phase and report its
output.
```

`{person}` is the person who asked for the tree. The sign-off is delegated
(v0.10.2 §10.2), so the next checkpoint lists it for that person to ratify.
The person may sign instead.

The doc says whether the code changed since the tree start, because the
gate is run on the main line as it is now. It also lists what the Scope
records and no test checks: a gate that passes seldom covers every
sentence of a Scope that was written after the code.

The doc is evidence from a run, never a statement that the code was merged.
A merge shows that the code was reviewed. It does not show that the code
does what the phase's Verification line now says.

### 4.5 When the gate fails

A retro phase whose gate fails gets no doc, and it is not a record of
working code. `hsdd-phase-plan` in append mode rewrites it in place as an
unshipped phase (v0.14.0 §6.9), without `(retro)` in its name: its Scope keeps
what the code does and plans the fix, and the rules of an ordinary phase
apply to it again.

---

## 5. The Checkpoint

`hsdd-checkpoint` reads the line and the entries in two passes of v0.10.0
§12.7:

- **Velocity.** A retro phase at the tree start counts as done when its doc
  is on the main line, and it is counted in the phases planned and done. It
  is left out of the observed velocity and of the calibrated rate, because
  the work was done before the tree and no agent run or review sitting is
  behind it. The Velocity section says how many phases were left out.
- **Code vs plan.** A path that the root's `Existing code` entry marks
  `no node` is not code with no phase. A path that the tree start commit
  tracks, outside the source documents, and that no entry names is a
  finding, and its step is a Touch on the root through `hsdd-spec`.

The delegated sign-offs of the retro docs join the one finding of v0.10.2
§10.2, like any other.

---

## 6. Under `hsdd-auto`

Nothing in `hsdd-auto` changes. The owner states the case as owner facts
at the first run, and `dispatch.mjs` writes them into every step's prompt:

```yaml
owner_facts:
  - "The repository already holds code that stays. Treat shop@4f2a9c1 as the tree start."
  - "Existing code: services/auth/ (MRs !12, !15), web/src/login/ (MR !18). ci/ and README.md belong to no node."
```

The second fact is optional. Without it, the root step maps the paths
itself and the owner reads the mapping in the root's entry. The mapping is
the skill's ordinary work and is not an ask point, so no table of v0.11.0
§12.1 gains a row. A run never writes a verification doc; the prompt of
§4.4 is run by the owner after the run's branch is merged.

---

## 7. Edits to Existing Skills and Texts

| File | Edit |
|------|------|
| `skills/hsdd-spec/SKILL.md` | A section "A Tree That Starts With Some Code" with §3.1 to §3.4; step 8 names the line; one quality gate. |
| `skills/hsdd-phase-plan/SKILL.md` | A section "A Retro Phase in a First Plan" with chapter 4; the retro bullet of append mode names the fourth origin; the ordering policy names the exception; one checklist item added, which also says how the items of v0.14.0 §6.7 read such a plan. |
| `skills/hsdd-checkpoint/SKILL.md` | The two passes of chapter 5. |
| `docs/users-guide.md` | A section "Starting a tree when some code already exists" under "Outside the loop", a row of the reading map, and "From 0.16.0 to 0.17.0". |
| `README.md`, `CHANGELOG.md` | The release. |

---

## 8. Compatibility

### 8.1 Upgrading to v0.17.0 is additive

| Change | Effect on an existing project | Implemented by |
|--------|-------------------------------|----------------|
| The `**Tree start:**` line (§3.2) | None. The line is written only when a root is first written, and a tree without it follows no rule of this document. | `hsdd-spec` |
| The `Existing code` entry (§3.3) | None. An existing decision that happens to carry the title is read as the entry only under a `**Tree start:**` line. | `hsdd-spec` |
| A retro phase in a first plan (chapter 4) | None on a planned node. A leaf-parent of an existing tree is planned as before, since its conventions carry no line. | `hsdd-phase-plan` |
| The velocity and the code-vs-plan pass (chapter 5) | None without the line. | `hsdd-checkpoint` |

### 8.2 Artifact stability

The `**Tree start:**` line and the title `Existing code` join the frozen set
of v0.10.0 §15.3 when v0.17.0 is released. The phase record is unchanged: a
retro phase at the tree start uses its fields as they are.

### 8.3 Edits to earlier text

- v0.10.0 §7.2 and §7.4: the ceiling, the floor and the ordering policy do
  not reach a retro phase at the tree start (§4.3).
- v0.10.0 §11.8 and v0.13.1 §6.1: a retro phase cites a backfill finding, a
  sweep record, an intake record of authority `commit`, or the tree start.
  Only the last may be planned in a first plan and before launch.
- v0.10.0 §12.7: the two passes read as chapter 5.
- v0.10.0 §14.2: the conventions file may carry `**Tree start:**`.
- v0.10.0 chapter 19: the terms of chapter 2 are appended.

---

## 9. Decisions

### 9.1 Settled

| Decision | By | Evidence |
|----------|----|----------|
| The case is answered inside the existing skills, not by a new skill. | The owner, 2026-12-14: the case is too rare to earn a skill. | reasoned-only |
| The tree is planned from the sources as for a new project, and the existing code appears as phases that count as done. | The owner, 2026-12-14. | reasoned-only |
| The user's guide carries the steps and the prompts. | The owner, 2026-12-14. | reasoned-only |

### 9.2 The draft's choices

Each is open to the owner's review.

| Choice | Reason |
|--------|--------|
| The names `Tree start` and `Existing code`. | "Baseline" already means a superseded source in `run.yaml`. |
| The case is stated by the person and never inferred. | A rule that fires on what the skill finds in a repository would change root runs that work today. |
| The mapping is a node decision, not a header field. | A new header field touches the template, the parsers of `hsdd-summary` and `hsdd-auto`, and every reader of a node spec. A decision is already carried into phase contexts by its id. |
| One retro phase per node. | v0.13.1 §6.1 has one per node per record, and a retro phase is exempt from the ceiling. |
| A retro phase at the tree start produces no contract. | No signed doc may claim a contract that nothing replays. The phase after it adds the replay, which is work that the tree needs in any case. |
| The doc comes from one gate run, not from the merge. | An unbuilt behaviour that is signed makes the tree claim what the code lacks (v0.12.0 chapter 4 names this as the expensive error). One gate run per node is cheap. |
| Such a phase is left out of the velocity. | It would raise the rate of the first report, and `hsdd-milestone` calibrates from that rate. |
| No ask point and no script. | The mapping is reviewed in one entry of the root. The docs are one prompt. |

### 9.3 Deferred

| Item | Why not now |
|------|-------------|
| A rule of `hsdd-contract` that takes the shape of a contract from existing code where the sources are silent. | The owner fact or the prompt can say it today, the leaf-parent's entry says what the code answers, and the phase after the retro phase closes any difference. In the trial of §10.2 the agent took the field names from the code unprompted. One project should show how often it matters. |
| Adding a tree start to a tree that already has plans. | That is code written beside a tree, which the checkpoint, the sweep and adoption already answer. |
| A script that classifies planned phases against the code and writes the docs. | It is the new skill that the owner declined. |
| The reading aids marking a retro phase. | `hsdd-summary` reads the phase as any phase, and counts it as shipped when its doc exists. |

### 9.4 Rejected

| Alternative | Why |
|-------------|-----|
| `hsdd-adopt` for the existing code, then `hsdd-intake` for the PRD. | §1.1. |
| `hsdd-seal` to sign the phases. | Its fixed sentence names a release, and its default class marks every phase with no evidence as dropped. |
| A sign-off with no gate run, because the code is merged. | §4.4. |
| Phases that are run as ordinary cycles over code that exists. | Each costs a phase context and a cycle to record what one gate run shows. |

---

## 10. Acceptance

### 10.1 Tests

`test/tree-start-text.test.mjs` checks that:

- this document has its ten chapters and the version line;
- the conventions template is unchanged and does not hold the words
  `Tree start`;
- `hsdd-spec` carries §3.1 to §3.4 and the quality gate;
- `hsdd-phase-plan` carries chapter 4, the prompt of §4.4 word for word, and
  the added checklist item;
- `hsdd-checkpoint` carries the two passes of chapter 5;
- the user's guide has the section, the reading-map row and the upgrade
  note;
- a plan with a retro phase at the tree start, in the form of §4.2, is read
  by `hsdd-summary`'s plan extractor with nothing unparsed;
- no added text holds an em dash.

The whole suite passes.

### 10.2 Trials

Three trials on a synthetic repository, each by a fresh agent that was
given only the prompt an owner would type: a root run with the tree start
stated in the prompt, followed by the contracts; the first plan of a
leaf-parent that owns existing code; and the prompt of §4.4. All three
wrote what chapters 3 and 4 state. Their readings changed thirteen texts
of this release before it was closed, and those changes were not tried
again. The record, with what the agents wrote, is
`review/2026-12-14-v0_17-tree-start/`.

### 10.3 Live acceptance

The first project that starts this way is the live acceptance. Until then
every decision of chapter 9 is reasoned-only.
