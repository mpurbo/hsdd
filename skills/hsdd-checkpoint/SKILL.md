---
name: hsdd-checkpoint
description: >
  Use when reviewing an HSDD project's real state and compiling it into the
  management documents: one evidence pass across the spec repo and every
  implementation repo, emitting a progress report, a revised execution plan, a
  regenerated atlas, and milestone gate ticks. Triggers: "run a checkpoint",
  "weekly review", "comprehensive review of the project", "new context landed
  in commit X", "make sure the specs are consistent with this incoming
  context", "write an execution plan for the upcoming week", "progress
  report", "how far along are we", "what's our velocity", "regenerate the
  atlas". Do NOT use for generating or re-baselining the milestone document
  (hsdd-milestone), fixing the defects it finds (hsdd-reconcile,
  hsdd-contract, hsdd-adr own the fixes), or phase planning (hsdd-phase-plan).
---

# HSDD Checkpoint: One Evidence Pass, Four Views

Review what is actually true across the project's repos, then compile it into
the management layer: the progress report (evidence), the revised execution
plan (operations), the atlas (bird's-eye), and milestone gate ticks
(stakeholders). The four outputs are views over one evidence pass — run it
once, emit them all.

**Core principle:** management documents **cite, never define**. Nothing in
`management/` is normative; a decision minuted in a plan must land in its
governance artifact (spec `D{n}`, ADR, contract) or it does not exist. And a
review that does not end in a plan is confusion with a date on it — every
checkpoint ends in a revised execution plan.

## When to Use

- **Weekly (full mode):** before the team sync, so the sync works from a
  fresh plan. The cadence is a convention — nothing schedules it for you.
- **On a context drop (scoped mode):** a PRD revision, design drop, or
  decision landed ("new context in commit X and commit Y") and the specs
  must be re-checked against it.
- **First run on an existing project, or the first run after upgrading
  HSDD (the newest progress report's Bottom line has no
  grandfathered-contracts row):** same pass, with the adoption behaviors
  below.

**Do NOT use for** milestone generation or re-baselining (`hsdd-milestone`;
a checkpoint only *ticks* existing gates), authoring fixes (route findings to
`hsdd-reconcile` / `hsdd-contract` / `hsdd-adr`), or phase planning.

## The Management Layer

`management/` sits beside `spec/`, `contract/`, `adr/` at the HSDD root, so
from a session's working directory it is `hsdd/management/` — in a
single-repo project and under the standalone-spec-repo profile alike (there
the submodule mounts at `hsdd/`, which is why no path changes).
Point-in-time documents are dated and chained; the atlas is living:

- `hsdd/management/YYYY-MM-DD-progress.md`: step 3 writes it
- `hsdd/management/YYYY-MM-DD-execution-plan.md`: step 4 writes it
- `hsdd/management/YYYY-MM-DD-milestones.md`: `hsdd-milestone` writes it;
  step 6 ticks its gates
- `hsdd/management/atlas.md`: the atlas script writes it whole at step 5
- `hsdd/management/YYYY-MM-DD-intake-{slug}.md`: `hsdd-intake` writes it;
  dated, never superseded, outside the chain rules below; this skill only
  appends phase ids to its `## Produced` and closes it
- `hsdd/management/YYYY-MM-DD-seal-plan.json` and `.md`: `hsdd-seal` writes
  them (spec v0.12 §4.3); outside the chain rules below, like intake
  records; this skill reads the `.md`'s `## Result` after a seal and edits
  neither
- `hsdd/management/YYYY-MM-DD-sweep-{repo}-{to7}.md`: `hsdd-intake`'s
  sweep mode writes it (spec v0.13 chapter 5); outside the chain rules
  below, like intake records; this skill only appends to its `## Produced`,
  ticks its `**Status:**` and appends to its change log

Chain rules (enforced here, checked every pass):

- The header of a dated document is the list under its title, one field
  per item. `- **Supersedes:**` links the previous document of its kind
  **by exact filename**, or reads `none` in the first document of a chain.
  A milestone document carries `Supersedes` only when it replaces an older
  one. `- **Companion docs:**` links the same-date siblings. The progress
  report and the execution plan, the documents of an evidence pass, also
  carry `- **Repo baselines:**`, a nested list with one repository per
  item: the spec repo and every implementation repo, each with its SHA.
  When `hsdd/` is a plain directory of the project's one repository, that
  repository is both, and the list has one item. Under the
  standalone-spec-repo profile, the item of a repository that holds
  `hsdd/` as a submodule also gives the submodule's SHA, in the form the
  template's comment gives. A milestone
  document instead names the progress report it drew its numbers from in
  `- **Basis:**`; it reviews no repo, so it states no SHAs of its own. Every
  dated document carries a `## Change log`.
- A document written before v0.19 may hold its header as `**Field:** value`
  lines. That header is valid and is never rewritten: the chain integrity
  check of step 2 accepts it, and a `Supersedes` item may link such a
  document.
- A document is published when the run commits it (step 9). Until then
  the later steps of the same run complete it. After publication a dated
  doc accepts exactly two in-place edits: ticking its own checkboxes and
  appending to its change log. Anything more is a new superseding
  document. **Historical documents are never rewritten.**

## Where This Runs, and What It Needs

Run from an **implementation repo** — governance is at `hsdd/`, and the
code-vs-plan pass needs the code, `openspec/`, `hsdd-context/`, and the gates. Under the
standalone-spec-repo profile this is a rule, not a preference: never run
from a standalone clone of the spec repo (see conventions.md).

The evidence pass spans **every** implementation repo, and only one of them
is your working directory. **Take the sibling repos' paths from the
invoking prompt; if they are absent, ask for them and stop** — repo
locations differ per machine, so they are session input, never a
checked-in list. A pass that silently reviews only the repo it happens to
be standing in produces a progress report that undercounts the project.

## Setup (first run in a project)

Copy this skill's `scripts/` directory **verbatim** to
`hsdd/scripts/checkpoint/` (this skill's base directory is printed when the
skill loads). Never retype a file: the copy is the code the tests cover.
Node 20 or later. Every command runs from the project root, the directory
that holds `hsdd/`.

## Process

1. **Pin the baselines.** Record the spec repo SHA and every implementation
   repo SHA. A project whose `hsdd/` is a plain directory of its one
   repository has one baseline. **Main**, here and in every rule below, is
   the spec repo's main line: the branch the conventions' `**Main line:**`
   names, `main` when the line is absent. Under the standalone-spec-repo
   profile, record
   each repo's submodule pointer; a pointer that is not a spec-repo main
   commit is a finding *now*, before any content review — every conclusion
   drawn through a forked submodule is suspect.
2. **Run the evidence pass.**
   - *Governance integrity (spec repo):* registry consistency (INDEX files
     match artifact files); dangling references (files, anchors, IDs);
     open-question health (every cited OQ id defined exactly once in its
     owning spec, table + detail subsection present, statuses coherent, no
     prose still treating a `RESOLVED` question as pending); undrained
     `## Governance updates (pending reconcile)` sections; verification-doc
     audit (every claimed-done phase has its doc on main, sign-off fields
     filled, no template residue, and a Reviewer who names a person: a
     sign-off delegated to an agent, `{agent} for {person}` or for a role
     only one person holds such as the owner, counts as done, and the
     delegated sign-offs since the last checkpoint form one finding whose
     plan step has that person ratify them or re-run the gate; a Reviewer
     who names no person leaves the phase a claim, and is a finding, except
     that a phase an earlier progress report already counted done keeps
     that status and the finding asks for the person's sign-off);
     management chain integrity (supersedes
     links resolve by exact filename; baselines present on the progress
     report and execution plan; a milestone document names its Basis; the
     grandfather set's source resolves to a plan step, or reads `empty`);
     and
     any unresolved conformance finding parked in the milestone document's
     change log since the last checkpoint — `hsdd-milestone` has no plan of
     its own to write into, so it leaves findings there for this pass to
     fold into the register.
     Also: the **grandfather audit**, a membership check against the
     **grandfather set**, the contracts the upgrade run's marking step
     names. Read the set through the set source the previous report's
     Bottom line row cites; `empty` reads as the empty set, and any other
     source that does not resolve is a management chain integrity
     finding. A contract carrying
     `validation: grandfathered` that the set does not name is a High
     finding (the set is closed), routed to `hsdd-contract` to write its
     artifact; once the artifact exists it is a discharge finding like any
     other. A set member that is `stable`, has no artifact at its
     Validation paths and no `validation:` key, and whose file history
     never carried the key (inside the spec repo,
     `git -C hsdd log -G 'validation: grandfathered' -- contract/{file}`
     prints nothing; in a shallow clone, fetch the full history first, and
     history that cannot be read is a finding, never "never carried") is
     still waiting for the marking step. Carry that step
     forward: a finding whose plan step repeats the original prompt for
     those members, with the same baseline SHA. Never route them afresh.
     Any other `stable` contract with neither an artifact nor the key
     (created or flipped after the upgrade, or one that has lost its
     artifact since) is a finding routed to `hsdd-contract` to write its
     artifact. A contract carrying `validation: grandfathered` whose
     Validation paths now hold an artifact is a discharge finding; its plan
     step asks `hsdd-reconcile` to discharge the mark. The **remaining
     count** is the set's members that still carry the mark or are still
     waiting for the marking step; it can only fall, and it is a trend,
     not the closure check. A `draft` contract with `phase_ids: final`, no open
     `request`, and an artifact at its Validation paths is a finding; its
     plan step asks `hsdd-reconcile` to finalize it (step 7). And
     **retirement health**: a
     contract version at `retired` that a consumer or an `external_consumers`
     entry still names, and a node at `- **Status:** retired` whose
     solely-produced contracts are not retired, are findings. And
     **migration health**, by `hsdd-contract`'s live-consumer rule: a
     version's `consumers` naming a shipped phase that has migrated is a
     finding whose plan step asks `hsdd-reconcile` to move it to
     `former_consumers`; a `deprecated` version past its sunset is a
     finding whose plan step asks `hsdd-reconcile` to retire it, or, while a
     live consumer remains, a finding naming that consumer; a `stable`
     version that nothing serves any more (the newest shipped phase of its
     owning node that produces the contract produces a later version and
     not this one) is a finding routed to `hsdd-contract` to deprecate it.
   - *Code vs plan (each implementation repo):* which phases the code
     actually completes versus what plans and the prior progress report
     claim; contract-surface drift in both directions (code behavior the
     contract does not promise, contract promises the code abandoned);
     scope creep (code with no phase). When `hsdd/conventions.md` has a
     line that starts with `**Tree start:**`, the tree started with some
     code (spec v0.17): a path that the root's `Existing code` decision
     marks `no node` is not code with no phase, and a path that the
     commit tracks, outside the source documents, and that no `Existing
     code` decision names is a finding whose step is a Touch on the root
     through `hsdd-spec`. Read
     every sweep record of each implementation repository. After launch, among the commits
     reachable from the head of the repository's own main branch, as the
     record's `**Repository:**` line names it, side branches included, a
     commit that is a merge, is governance-only, names a phase id, is cited
     by a phase's Scope, is phase work by the phase test (spec v0.13 §4.3:
     the diff lies within the
     Scope of a phase of its owning node, not dropped; the commit's author
     date is no later than that phase's sign-off; and the phase's Scope or
     Produces accounts for any surface move), or is a row in a sweep record
     is attributed; a `log` or `phase` row needs
     nothing further, and a commit trailer attributes
     nothing on its own. Every
     other commit since the newest record's `{to}`, or since launch when
     there is none, is one **backfill** finding per repository naming the
     unswept range, whose plan step is `/hsdd-intake sweep --from {sha}`,
     never a retro phase per commit. `{sha}` is the newest record's `{to}`,
     or with no record the last commit of the launch, which the step's
     owner names, since `{from}` itself is not swept. A backfill unclosed across two
     consecutive checkpoints escalates in the register, the same shape as
     a milestone late in two reports in a row. Also audit the profile's history
     rules: a branch pair spanning this repo and the spec repo that landed
     (or was deleted) on one side only, and any multi-phase epic
     squash-merged into a single commit — the latter destroys the per-phase
     history the velocity numbers are computed from, so flag it the week it
     happens, when the branch may still exist.
   - *As-built drift (only when the tree contains a node with an
     `## Observed surface` section; a tree with none never runs this
     script):* for each such node, run
     `node hsdd/scripts/seams/extract-seams.mjs diff hsdd/spec/{node-id}.md --root {implementation repo}`
     and record each printed difference as a finding (`routes.count changed
     2 -> 3`, `tables added payout_batches`); `nothing changed` is a pass.
     Under the profile, run each node's diff with `--root` set to the
     implementation repo whose history contains the node's recorded sha
     (`git -C {repo} cat-file -e {sha}^{commit}`, the sha without any
     `-dirty` suffix); a sha no repo contains is a finding.
     A node whose recorded surface names no modules prints `nothing
     compared: the recorded surface names no modules`; record that as a
     finding that its surface cannot be checked.
     A difference is a finding, not an error, and the fix is a plan step:
     on an as-built node, drift resolves by a reviewed re-render
     (`hsdd-adopt`, "Re-render a node's surface"); on a promoted or
     governed node, code with no phase is a backfill, and a difference that
     shipped phases explain resolves by the same reviewed re-render.
     If `hsdd/scripts/seams/` is missing in a tree that has such nodes,
     that is itself a finding (run `hsdd-adopt`'s Setup). Also the
     **stale-caveat check**: a `v0` contract whose
     `hsdd/contract/fixture/{slug}/` gained files (git log) after the last
     change to its `## Observed completeness` block is a finding.
   - *Intake records:* read every `hsdd/management/*-intake-*.md`. For each
     open record, find the phase sections whose Scope cites the record's
     path, append any missing phase ids to its `## Produced`, and tick it
     `closed (date)` when the list names at least one phase and every listed
     phase is done (step 3's admissible done, so a claim keeps the record
     open): set
     `**Status:** closed (YYYY-MM-DD)` and append to the record's change log
     (management-document edits, within this skill's write scope). A record
     whose listed phases are **all dropped** (each record carries
     `- **Status:** dropped`, spec v0.12 §3) closes as
     `**Status:** closed (YYYY-MM-DD, dropped)` with a change-log line saying
     its request was not delivered; a record with done and dropped phases
     mixed stays open until every phase that is not dropped is done. Give
     the counts of open and closed intakes in the closing report (step 8);
     an open intake whose
     `## Produced` is still empty two checkpoints after its date is a
     finding (the handoff never landed).
   - *Sweep records:* read every `hsdd/management/YYYY-MM-DD-sweep-*.md`.
     A row's class is the last `- YYYY-MM-DD: raised {sha7} from {class} to
     {class} by {person}: {reason}` change-log line's, over its cell. For
     each open record, append to `## Produced`, one per line as
     `- H{n}: {product}` replacing `none`, the phase ids whose Scope cites
     the record and the intake records whose `**Request:**` names any of
     its shas. By spec v0.13 §5.4 the record closes when every `retro` and
     `intake` row, its class read as above, has its product named in
     `## Produced` (a phase id whose Scope cites the record and lists the
     sha; an intake record whose `**Request:**` names the sha) and no
     `unplaced` row remains. Closure means the commits are attributed, not
     that the retro phases are done. Tick it by setting `**Status:**
     closed (YYYY-MM-DD)` and appending to the record's change log. File as
     findings an `unplaced` row (plan step: `hsdd-adopt` on the paths, or a
     person placing it), a record still open two checkpoints after its date
     with a handoff not landed, a sha two records both classify, and two
     consecutive records of one repository whose ranges leave a gap. Sweep
     records run by delegation since the last checkpoint join the
     delegated sign-offs' finding. Where `conventions.md` still carries the
     user's guide's `## Manual lane (project convention)` paragraph, the
     attribution rule of *Code vs plan* takes precedence over it, and the
     paragraph is filed as a finding whose step removes it.
3. **Emit the progress report** from `templates/progress.md`. The only
   admissible "done" is: implemented, gate command green, verification doc
   merged to the spec repo's main branch, its Reviewer naming a person or an
   agent signing for one, or the phase already counted done by an earlier
   progress report (the audit above). Claims without a verification doc, or
   with a Reviewer who names no person, are reported as claims. A phase
   whose record carries `- **Status:** dropped` (spec v0.12 §3) is out of
   every count: neither done, nor remaining, nor a claim; the Bottom line's
   `Dropped` row lists them.

   If `hsdd/summary/` exists, run `node hsdd/scripts/summary/summary.mjs
   check` and list the plan page, if it is stale, and the plan page's stale
   prose entries in the report's `Stale summaries` header item (`none`
   when they are fresh). Leave the checkpoint page and its prose out of the
   item: this run re-renders them at step 7. If `hsdd/scripts/summary/` is
   missing, run `hsdd-summary`'s Setup first. They are information only:
   never a findings-register entry, never a plan step, never a gate.
4. **Revise the execution plan** from `templates/execution-plan.md`: a new
   dated file superseding the previous plan, current-state delta computed
   from the evidence pass, every findings-register row compiled into a step
   or explicitly waived (see the loop rule), and guardrail candidates from
   the week's lessons, each one only proposed: the sync accepts or rejects
   it.
5. **Write the atlas with the script.** If
   `hsdd/scripts/checkpoint/atlas.mjs` is missing, run Setup first. Fetch
   the spec repository's main branch: `git -C hsdd fetch origin {main}`,
   where `{main}` is the branch step 1 names. The script never fetches. It
   reads `origin/{main}` when that ref exists and the local `{main}`
   otherwise, so in a project with no remote there is nothing to fetch and
   the step goes on. Run the script with this run's date and one `--repo`
   for each other implementation repository, at the path the invoking
   prompt gave:

   ```
   node hsdd/scripts/checkpoint/atlas.mjs --date {YYYY-MM-DD} --repo {path}
   ```

   With no other implementation repository, leave out `--repo`. The script
   writes `hsdd/management/atlas.md` whole and exits 0. On any other exit
   code, report the script's message and stop the run. The progress report
   and the plan of steps 3 and 4 then stay written and uncommitted, and the
   closing report says so. Never edit the file the script wrote. Something
   in the atlas that looks wrong, a warning the script printed, or a remark
   about the tree (an ADR whose `affects` and `Governed by` disagree) is a
   finding of this run, with its step in the plan; the fix is in the tree,
   never in the atlas.
6. **Tick the milestone gates** in the current, unsealed milestone document
   (a document with a `- **Sealed:**` line, or any file under
   `hsdd/management/archive/`, is a closed campaign: never ticked; no
   current document is normal at adoption and before `hsdd-milestone` has
   run, and is not a finding). Tick a document in the header form it has;
   never move it to the list form. Tick a decision line of a gate when its
   open question is `RESOLVED` in its spec.

   Write the result in the progress report's `## Milestone gate status`,
   with the section's two fixed lines in the words of the template. Compare
   with the previous report's section, which may be in the older form that
   also lists the met items and may have a Movement column. A milestone is
   late when it missed its target date by more than the slip tolerance of
   the milestone document. The `Late for two reports in a row` line lists
   the milestones that were late in this report and in the previous one.
   Until two progress reports, this one included, have evaluated the
   current milestone document, that line takes the template's wording
   `cannot be checked before the second report`. A previous report whose
   section says that there is no milestone document does not count.
   Evaluate the two re-baseline triggers. The **slip trigger** fires when a
   milestone is on that line. The **scope trigger** fires when the phase
   totals moved. The phase totals moved when the gates of the milestone
   document no longer hold the plan: a planned phase of a node that the
   gates name is in no gate, or a gate names a phase that is dropped. When
   a trigger fires, the `Dates need a new plan` line reads `yes`
   with its reason, the closing report says so first, and the run hands off
   to `hsdd-milestone`; do not re-baseline here. With no current document
   (after a seal, or before any milestone document exists), the section
   holds the one line the template gives.

   **Sealing:** when this tick turns the last gate green, add
   `- **Sealed:** {YYYY-MM-DD}` as the last item of the document's header
   list, with no blank line before it (under a header of
   `**Field:** value` lines, after a blank line, before the first `##`
   heading), append a change-log line, and move the file to
   `hsdd/management/archive/` with `git mv`. The progress report's Bottom
   line sentence says that the campaign closed. The closing report
   recommends `hsdd-milestone` to open the next campaign's document.
   Admissibility is the existing rule: every phase in scope is done (step
   3); a seal is evidence-backed, never declared. A dropped phase is out of
   scope: a gate that names it is satisfied for that phase, and the
   document's change log records the absorb. A document that `hsdd-seal`
   sealed and moved to the archive is a closed campaign like any other. The
   first checkpoint after a seal is scoped to the seal's commits, takes the
   seal plan's `## Result` as a named input for the verification-doc audit,
   re-audits the ticks and closures against the signed docs and the dropped
   lines, and lists the seal's delegated sign-offs in one finding (spec
   v0.12 §4.11).
7. **Render the checkpoint page (only when `hsdd/summary/` exists).** Invoke
   `hsdd-summary` and follow its Process (checkpoint page) over the documents
   this run just wrote. If the page reports a Plan integrity finding (a
   finding with no step and no waiver, a step with no detail block, a
   Depends entry that resolves to nothing, a decision defined twice), this
   run's own quality gate failed: fix the new plan, then render again. A
   project without `hsdd/summary/` skips this step entirely and runs no
   `hsdd-summary` script.
8. **Report** with the same discipline the pass audits: what was written,
   what could not be verified, and where the decisions are recorded. Never a
   silent green.

   **Decisions are written, not asked.** Every choice this pass surfaced
   belongs in the execution plan as a step with an owner and the sync that
   will settle it (proposed guardrails marked *proposed*, contested findings
   marked as decisions). The closing report *points at* those steps — it does
   not open a decision queue in the session. A checkpoint is run days before
   the sync precisely so a human can take the plan to the team and decide
   there, with the people affected. Ending the run by asking the operator to
   adjudicate findings converts a written agenda back into an interactive
   interrogation, and whatever they answer alone is a decision the team never
   saw.
9. **Land the output.** Commit the `hsdd/management/` changes,
   `hsdd/summary/` when step 7 ran, and `hsdd/scripts/checkpoint/` when
   Setup copied it, in the same commit. Under the
   standalone-spec-repo profile, commit and push them **inside the submodule**
   to spec-repo main, then bump every implementation repo's pointer to that
   commit — including the repos you did not run from. Skipping the bump for the
   other repos is precisely how step 1's finding gets manufactured; do it now,
   not next week.

## The Findings→Plan Loop

> **Every row of the progress report's findings register lands in the
> execution plan as a step — or is explicitly waived in the plan with a
> reason.** No third state. The plan step cites the finding, so register
> and plan can be diffed with nothing orphaned. A finding appearing in two
> consecutive progress reports without a landed step is itself a finding,
> one level up.

## Two Modes

- **Full** (default): the whole sequence above.
- **Scoped** (named inputs — commit IDs, document paths, a described
  context drop): the evidence pass narrows to the artifacts the new
  context touches **plus their closure** (consumers of touched contracts,
  phase plans of touched nodes); code-vs-plan runs only where the closure
  reaches. Output is still all four views, and a scoped run still
  supersedes the plan, but it may carry forward the previous progress
  report's numbers where the scope did not touch them. Its `Mode` item
  then takes the scoped form of the template's comment, which says so.

A scoped run answers "new context arrived — what does it break and what do
we do"; a full run answers "what is true — and what do we do".

**Maintenance mode** is the steady-state inflection, not a third mode:
after launch the drift question inverts from "is the code behind the plan?"
to "is the plan behind the code?", and the code-vs-plan pass reads in both
directions across phases, contract surfaces, and `## Observed surface`
sections. A project is launched once its system runs in production: an
adopted tree from adoption, a greenfield tree from the sealing of the
campaign whose gate includes launch. Backfill findings apply from then on.

## Adoption Run (first checkpoint on an existing project, or after upgrading HSDD)

- **Nonconformances are findings, not errors.** Pre-convention OQ formats,
  a missing atlas, broken supersedes links, blank sign-offs: each becomes
  a findings-register row and a migration step in the emitted plan. Never
  hard-fail on the state this run exists to repair.
- **Existing documents are adopted, not replaced.** Pre-existing management
  docs become the head of the supersedes chain (the new plan supersedes
  the latest old plan by exact filename, whatever its naming scheme);
  existing numbered guardrails are imported under their numbers, not
  restarted from 1. Historical docs are never rewritten; conformance
  applies from the next document forward.
- **The script writes the first atlas** whatever state the tree is in: an
  atlas of a messy tree is the map the cleanup needs.
- **A missing milestone document is normal at adoption**, not a finding.
  The run ticks nothing, and the Milestone gate status section holds the
  one line the template gives. The closing report (step 8) recommends
  `hsdd-milestone` once every leaf-parent in the campaign's scope is
  phase-planned.
- **Grandfather enumeration.** List every contract that is `stable`, has no
  artifact at its Validation paths, and has no `validation:` key. Emit one
  🤖 plan step whose prompt asks `hsdd-reconcile` to mark exactly those
  contracts (by id and version) and gives the spec repo's baseline SHA from
  this report's Repo baselines header, with a *Validate:* line that greps for
  the key. That step's list is the **grandfather set**, closed from here on.
  Record its size in the progress report as the remaining count, with the
  set source: this plan's filename and the step's ID. When the list is
  empty, emit no step and record the set source as `empty`. Every later
  report copies the set source verbatim. A contract already carrying the
  mark when this run starts is outside the set: a High finding, as in the
  audit. This run writes no contract file.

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

## Document Shapes

A document that you write has a template in this skill's `templates/`
directory. Read the template before you write. Copy the fixed text word for
word, fill each `{slot}`, write each `«write: ...»` part within its note,
and copy no comment. `## Writing a Management File` above gives the rules.

`{project}` is the id of the root node. `{main-branch}` is the branch that
step 1 names.

### Progress report (`hsdd/management/YYYY-MM-DD-progress.md`)

The template is `templates/progress.md`.

**Bottom line.** Each row of the table counts this:

| Row | What it counts |
|-----|----------------|
| Phases planned | Every phase that is not dropped. |
| Phases done | The phases that meet the rule for done in step 3. |
| Phases remaining | Planned minus done. It includes the phases that are in progress, waiting or claimed. |
| Waiting on an external answer | Of the remaining phases, those that wait on an open question that carries `ext:` in its `Waits on` column and is not `RESOLVED`. |
| Claimed, not verified | Of the remaining phases, those that are reported done and do not meet the rule for done. |
| Dropped | The number and the ids of the dropped phases. They are in no other row. |
| Observed rate, Remaining effort, Expected finish | The observed rate of each lane in PE per manday, the calibrated remaining effort, and the calendar outlook. |
| Grandfathered contracts | The remaining count of the grandfather audit (step 2), the previous report's count, and the set source copied from the previous report. At the upgrade run, the count and the set source come from the grandfather enumeration of Adoption Run, and the previous count is `none`. |

In a phase plan written before v0.19 another word stands before the id of
the open question. A Dependencies entry that names an open-question id is a
wait, whichever word stands before the id.

**Milestone gate status.** The next report compares its gate status with
this section (step 6), so the table lists every unmet item of every
milestone in the current milestone document.

**Velocity.** The rate used for planning is calibrated from the observed
rate, assumes no more people than the lanes have now, and supersedes any
earlier estimate. A retro phase whose Scope cites the tree start (spec
v0.17) counts as done once its doc is on the main line, and it is counted
among the phases planned and done, but it is left out of the observed and
the calibrated rate: its work was done before the tree. Say how many phases
were left out. The `Left out of the rate` line holds that number.

**Findings register.** Every defect the pass found is a row, with severity
High, Medium or Low. The loop rule above lands each one in the plan.

### Execution plan (`hsdd/management/YYYY-MM-DD-execution-plan.md`)

The template is `templates/execution-plan.md`.

- **Legend.** A row of the code table is written only for a code that the
  plan uses.
- **Ownership split.** A contract is listed under one lane only, the lane
  that writes it.
- **Sync sections.** A sync gets a section when a step, a decision or the
  start of a lane waits on it. The weekly sync gets none: it has a rhythm,
  not a gate. A step's Depends cell names a sync only if that sync has a
  section. An Unblocks line lists only the steps that wait on nothing but
  the sync. A step that also waits on another step is left out of the
  line, and its Depends cell names both.
- **Decisions.** A decision is defined once, in the Agenda of its sync,
  with the artifact that its answer lands in. Steps, tracks and other syncs
  cite it by its ID. The answer is written in that artifact, never in the
  plan. A decision carried from the previous plan keeps its ID, and a new
  decision takes the next free number in the form the previous plan uses,
  `D-n` in a first plan. When the previous plan names a decision by the
  letter of its sync (`A-n` in Sync A), a new decision takes the letter of
  its own sync.
- **Step tables.** A step keeps its ID from plan to plan, and an ID is
  never reused. The prefix of a new step is never a letter that the Legend
  gives to another code: a letter that the plan's decisions use (`D` in a
  first plan), `E`, `F` or `M`. A step carried from an older plan keeps
  its ID even when its prefix is one of those; its Legend row then lists
  the IDs one by one (`F-1`), not as `F-n`. An Action cell holds one
  sentence. Content that needs a second sentence, a list or more than two
  citations goes into the step's detail block.
- **Step details.** Every step in every step table has exactly one detail
  block: a prompt and a Validate line for a 🤖 or 🤝 step, a Why, Do and
  Done when briefing for a 👤 step. A step that does not run as soon as
  its Depends cell is met opens its block with a `When` line, one sentence
  that states the condition. A condition is never written in the Unblocks
  line of a sync, in the Action cell or after the prompt. A step that needs
  more than one prompt holds them in one code block, one prompt on each
  line, in the order to run them.
- **Plan graph.** Draw it from the step tables and the sync sections: one
  node per sync that has a section, one node per batch of steps inside its
  lane's subgraph, never one node per phase; edges from the Depends cells
  and the Unblocks lines; at most 20 nodes. When the graph and the tables
  disagree, the tables are right. A scoped run draws it too. If
  `mermaid-pastel-style` is installed, follow it.
- **Timeline.** Its dates agree with the milestone document, and its week
  numbers are the ones of that document; with no milestone document, week 1
  is the week that holds the plan's Date.
- **Guardrails.** An accepted rule of the previous plan keeps its number
  and is never deleted. A proposal that the sync
  accepted is copied without its `Proposed:` prefix, under the next free
  number. A proposal that the sync rejected is left out, and the Change log
  says so. A rule that this run proposes starts with `Proposed:`. A
  proposal has no number of its own until it is accepted; number the list
  in order, accepted rules first. An accepted rule never changes its
  number.

### Atlas (`hsdd/management/atlas.md`)

The atlas script writes this file at step 5. The file has no date in its
name, and git keeps its history (`git log -p -- hsdd/management/atlas.md`).
The script gives each phase the first of these statuses that applies:

1. `dropped`: its record carries `- **Status:** dropped`. It is in no
   count.
2. `done`: its verification document is on main. The script does not read
   the sign-off, so the atlas may count a phase done that the progress
   report lists as claimed.
3. `in progress`: an implementation repository holds its `hsdd-context/`
   file, or an `openspec/changes/` entry for it that is not archived, or its
   verification document is in the working tree and not on main.
4. `waits on {OQ-id}`: it waits on an open question that is not
   `RESOLVED`.
5. `planned`: every other phase.

## Read-Only Toward Governance

Checkpoint *finds* the stale ADR note, the undrained reconcile section,
the contract drift — it does not fix them. The grandfather mark is a governance write, so even the upgrade run routes it to `hsdd-reconcile` as a plan step rather than editing a contract. Fixes become plan steps routed
to the owning skill and the owning human. The only files this skill
writes live under `hsdd/management/`, plus `hsdd/summary/` through
`hsdd-summary` when that directory exists (step 7), and
`hsdd/scripts/checkpoint/` at Setup.

## Quality Gates

- [ ] Baselines pinned before any content conclusion; submodule pointers
      audited under the profile.
- [ ] Every findings-register row has a plan step or an explicit waiver —
      diff register against plan, nothing orphaned.
- [ ] "Done" claims verified against verification docs on main; claims
      without docs reported as claims.
- [ ] Every sign-off names a person; the delegated ones are one finding for
      the person they name; one that names no person left its phase a claim.
- [ ] Migrated consumers, `deprecated` versions past their sunset, and
      `stable` versions nothing serves are findings with plan steps.
- [ ] In-progress read from both `openspec/changes/` and `hsdd-context/` in
      every implementation repo; a phase with either and no verification
      doc on main is in-progress, never done.
- [ ] New plan supersedes the previous plan by exact filename; the header
      of the progress report and of the plan is a list, with its
      `Repo baselines` and `Companion docs` items.
- [ ] Each document is its template: the fixed text word for word, every
      slot filled, every written part inside its note, no mark, note or
      comment of the template left, and nothing added about the method.
- [ ] Accepted guardrails copied with their numbers, none renumbered or
      deleted; rejected proposals left out with a change-log line; each new
      proposal starts with `Proposed:`.
- [ ] Every step in every step table has exactly one detail block — a
      prompt + *Validate:* for 🤖/🤝, a *Why / Do / Done when* briefing
      for 👤. No step's content lives only in its table cell.
- [ ] No Action cell in a step table carries more than one sentence.
- [ ] Plan graph present and consistent with the tables: every sync that
      has a section and every step batch appears exactly once, every edge
      traces to a Depends entry or an *Unblocks* line, and the graph has at
      most 20 nodes.
- [ ] Every sync that a step, a decision or the start of a lane waits on
      has a section with Entry, Agenda, Exit and Unblocks; no step depends
      on a sync that has no section.
- [ ] Every decision queued for a sync is defined once, in that sync's
      Agenda, and only cited everywhere else.
- [ ] The atlas is the script's output, unedited.
- [ ] Milestone gates ticked; both re-baseline triggers evaluated and reported.
- [ ] No file outside `hsdd/management/` modified, except `hsdd/summary/`
      through step 7 and `hsdd/scripts/checkpoint/` at Setup.
- [ ] When `hsdd/summary/` exists: the Stale summaries item is filled, the
      checkpoint page rendered with no Plan integrity finding, and it landed
      with the management documents. When it does not exist: no
      `hsdd-summary` script ran.
- [ ] Every implementation repo was reviewed — paths taken from the prompt,
      or asked for when absent; none silently skipped.
- [ ] Every decision this pass surfaced is a plan step with an owner and a
      sync — not a question put to the operator at the end of the run.
- [ ] OQ health verified: every cited id defined exactly once, statuses
      coherent, no stale pending-prose on resolved questions.
- [ ] Profile history rules audited: no one-sided branch pair, no
      squash-merged multi-phase epic (or both reported as findings).
- [ ] Output landed: management changes committed (and, under the profile,
      pushed inside the submodule with every repo's pointer bumped).
- [ ] Grandfather set read through the previous report's set source, and
      the source copied forward; a marked contract the set does not name is
      a High finding; set members still waiting for the marking step carry
      it forward with its baseline SHA; other fixtureless `stable` contracts
      without the key are routed to `hsdd-contract`; a grandfathered
      contract whose artifact now exists is a discharge finding routed to
      reconcile; the remaining count reported with the previous count.
- [ ] Under a `**Tree start:**` line: retro phases that cite the tree
      start are counted done and left out of the velocity, with their
      number stated; a path marked `no node` raised no finding.
- [ ] Post-launch code with no phase and no sweep row is one backfill
      finding per repository whose plan step is a sweep over the unswept
      range; a backfill carried two reports escalates.
- [ ] Retired versions with live consumers reported.
- [ ] Sealing performed only when this run's tick turned the last gate
      green, with the Sealed line, the change-log entry and the move to
      `archive/`; no sealed document ticked.
- [ ] As-built drift run for every node with an `## Observed surface`, and
      for none when the tree has no such node (no `extract-seams.mjs` run);
      each difference is a finding with a plan step.
- [ ] Intake records read; phases citing each open record appended to its
      `## Produced`; closable ones closed with a change-log line; counts
      given in the closing report.

## Anti-Rationalization

| Thought | Reality |
|---------|---------|
| "The repos are probably in sync, skip the baseline pinning" | Every conclusion drawn through a forked submodule is suspect. Pin first; a stale pointer is finding number one. |
| "This finding is minor — note it in the report only" | Every register row lands as a plan step or an explicit waiver. No third state; unlanded findings are how confusion compounds. |
| "I'll fix the stale ADR note while I'm here" | Checkpoint is read-only toward governance. Route the fix to the owning skill as a plan step; a checkpoint that edits specs destroys its own evidence. |
| "The code looks done, the developer said it's done" | Done = verification doc merged to spec-repo main. Everything else is a claim, and the report says so. |
| "The Sign-off fields are filled, so the gate passed" | Filled is not signed. A sign-off counts when it names the person the gate answers to; a delegated one also goes to that person, in one finding, to ratify. |
| "v1 is `stable` and nothing is wrong with it" | A stable version that nothing serves misleads every reader of the registry. If the producer's newest phase serves only a later version, deprecate it through `hsdd-contract`. |
| "The old plan's link is broken — I'll fix the old file" | Historical docs are never rewritten. Record the finding; conformance applies from the next document forward. |
| "The atlas from last week mostly holds, patch it" | Run the script. The atlas is its output, and a patched atlas mixes last week's tree with this week's where nobody can see the seam. |
| "The script failed; I'll write the atlas by hand this once" | Report the script's message and stop the run. A hand-written atlas is the file that could not be trusted before the script existed. |
| "Little changed; copy last week's numbers" | Carrying numbers forward is a scoped-mode privilege, and the `Mode` item states it. In full mode, count. |
| "I found something contested — I'll ask the operator to decide before I finish" | The plan is the decision's home and the sync is its venue. Write the step, name the owner, and point at it. A decision extracted from whoever happened to run the checkpoint is one the team never saw. |
| "The other repo's path wasn't given; I'll review what I can see" | A report that counts one lane of a two-lane project is wrong, not partial. Ask for the paths and stop until you have them. |
| "I'll run this in the spec repo — that's where the documents go" | The spec repo has no code, no openspec, no gates, and editing a standalone clone strands every submodule pointer. Run from an implementation repo; the tree is at `hsdd/`. |
| "The milestone is late again; I'll adjust the dates" | A milestone late in two reports in a row fires the slip trigger, which belongs to hsdd-milestone and the stakeholders. Tick, report, hand off. |
| "The table cell already says everything the briefing would" | Then the cell is unreadable, which is the defect. The agent running a 🤖 step can be re-prompted mid-task; the human running a 👤 step has only what the plan gave them. The cell indexes, the block instructs. |
| "The Depends column already encodes the graph" | Rows are read one at a time; parallelism and funnels are shapes, invisible until drawn. The first thing the field asked for back was the diagram. Derive it from the tables and draw it. |
| "The sync has an agenda row in the table — that's the checklist" | An agenda names topics; a gate needs entry criteria, exit criteria, and what they unblock. Steps depend on this sync: if nothing defines its discharge, every one of them inherits an undefined dependency. |
| "The checkpoint page shows a Plan integrity finding; I'll mention it in the report" | It is this run's own quality gate failing, read back by a script. Fix the plan, render again, then land. |
| "Every gate is green; I'll leave the document where it is for the next sync" | A green document that is never sealed gets ticked forever and blocks the next campaign's generation. Seal it now: the evidence is this run's. |
| "I'll add the grandfathered key myself while I have the contract open" | Checkpoint is read-only toward governance. Emit the plan step; reconcile writes the key. |
| "Nobody ran the marking step yet; I'll route these contracts to reconcile as new findings" | Carry the upgrade step forward with its list and baseline SHA. A fresh routing drops the SHA reconcile checks against, and a fresh list is how the set drifts from the one decided at upgrade. |
