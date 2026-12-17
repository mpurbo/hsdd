---
name: hsdd-phase-plan
description: >
  Use when breaking a node that is ALREADY a leaf-parent (no subsystems left)
  into ordered, independently implementable phases before the OpenSpec cycle.
  Triggers: "write the phase plan for X", "break X into phases", "implementation
  phases", "phase breakdown", "this node is small enough to phase", "phase
  dependency graph", "review tiers", "gate command", "size estimate per phase".
  Also "append a phase to X", "add a retro phase", "the plan needs another phase"
  (append mode). Each phase becomes one OpenSpec change and fits one review
  window. If the node still contains subsystems, decompose it with hsdd-spec
  FIRST. Do NOT use for OpenSpec artifacts (use openspec directly).
---

# HSDD Phase Plan: Leaf-Parent to Ordered Phases

Take one leaf-parent node and produce an implementation-ready set of phases. Each
phase is the atomic unit of HSDD: it drives exactly one OpenSpec cycle and is
sized so the AI run plus human review and manual verification fit one Claude Code
rolling window (target ~5h).

**Core principle:** Define contracts and phases before any code. Each phase is
independently testable, contract-bounded, and ordered by the project's named
ordering policy (below).

## When to Use

- A node spec (`hsdd-spec`) marked a node `leaf-parent`.
- You are ready to deep-dive one node before starting OpenSpec.

**Do NOT use for** decomposing into sub-nodes (`hsdd-spec`) or OpenSpec artifacts
(proposal/design/tasks belong to the OpenSpec cycle, configured by `hsdd-config`).

**Precondition:** the node must already be a leaf-parent. If a request like
"break X into pieces" is ambiguous and X still contains subsystems, hand back to
`hsdd-spec` to decompose first, then return here for the leaf-parent.

## Process

1. **Load conventions.** Read `hsdd/conventions.md` (single source of truth for
   naming, layout, and the parallel development protocol). Do not
   re-scan every prior spec.
2. **Reference the node spec.** Load `hsdd/spec/{node-id}.md`: purpose,
   consumed/produced contract ids, governing ADRs, isolation strategy. Reference
   ADRs by id (`Governed by: [ADR-NNN]`); they are authored as files by
   `hsdd-adr`, never inline here. Read the node's **Sources** — the
   referenced documents or sections, not just the node spec's summary of
   them — before phasing. A binding detail found only in a source must land
   where execution will see it: in a phase's Scope or Verification line, or
   in a contract `request`/`amend` entry so the contract body carries it.
   Phases do not carry a Sources field; the phase plan is written by
   someone who read the sources. The phase context carries the phase's own
   lines, its contracts, ADRs and open questions, and the node decisions
   (`D{n}`) its lines cite, and nothing else from the tree or the sources:
   a line that says only "per the request's Screen" or "per the PRD
   wireframe" reaches the session as those words. Write the binding detail
   itself (the rows, the copy, the values) into the line; a pointer may
   follow it as provenance.

   Read the parent's `## Dependencies` section for the edges of this node.
   For each edge that carries no contract, read the decision or the ADR
   that the edge label names: a sibling's `## Decisions`, as `hsdd-spec`
   wrote them, are shared. A phase that relies on a sibling's decision
   cites it with the node id in front (`acme.web D4`). `hsdd-config` then
   copies that decision into the phase context, so the Scope does not
   state the fact again. A decision of this node that a sibling reads over
   a `hard` edge is a fact this node owes: the phase that delivers it cites
   the `D{n}` in its Scope.
3. **Define phases** using the template below, applying the project's
   ordering policy (Phase Ordering, below) and the sizing rule. Reference
   contracts by id (`hsdd-contract` owns the bodies).
   Open the `## Phase Plan` section with the phase summary table (one row
   per phase), then the detailed phase sections. When
   `hsdd/conventions.md` has a line that starts with `**Tree start:**` and
   the node spec has a decision titled `Existing code`, the plan opens with
   one retro phase (A Retro Phase in a First Plan, below).
4. **Draw the phase dependency graph** as a Mermaid flowchart, showing
   parallel lanes and cross-node dependencies, under the heading
   `### Phase dependency graph`, after the last phase section.
5. **Assign a review tier** per phase.
6. **Emit governance updates.** Append the
   `## Governance updates (pending reconcile)` section (template below) to this
   node's plan file. Never edit `hsdd/contract/`, `hsdd/adr/`,
   `hsdd/conventions.md`, or any `INDEX.md`: they are frozen inputs, applied
   later by `hsdd-reconcile` at the root.

## Governance Freeze (Read-Only Inputs)

Phase planning reads governance files; it never writes them. `hsdd/contract/*`,
`hsdd/adr/*`, `hsdd/conventions.md`, and both `INDEX.md` registries are a frozen
snapshot, whether you run at the repo root or in a worktree, serial or
parallel. Every intended change is emitted as data in the node's own plan file
and applied once, at the root, by `hsdd-reconcile`.

Append this section to `hsdd/spec/{node-id}.md`:

```markdown
## Governance updates (pending reconcile)

> Emitted by hsdd-phase-plan on {YYYY-MM-DD}. Drained by hsdd-reconcile;
> do not apply by hand.

- confirm `{contract-id}@v{n}` {produced_by|consumers}: [{phase-ids}]
- note: {conventions-worthy fact: a new package, a shared artifact created
  by an owned phase}
- note: needs from `{node-id}`: {the fact, as this plan assumes it}
- amend `{contract-id}@v{n}`: {a guarantee or semantic this plan settled for
  a contract this node owns, that consumers may rely on}
- request `{contract-id}@v{n}`: {the gap, phrased as a question}
  - assumption: {what this plan assumes while the gap is open}
  - waiting phases: {phase ids that must not start until resolved, or
    none} — each names the owning open question: `{phase-id} (OQ-…)`
```

Any entry may carry short rationale sub-bullets; `hsdd-reconcile` reads them.

**Contract gaps (two-tier rule).** If a gap in a consumed contract changes the
shape of the plan (which phases exist, what they produce), stop and ask the
human now; a wrong structural assumption poisons every downstream phase.
Otherwise proceed conservatively and record a `request` entry with the
assumption stated and the waiting phases listed.

**A fact needed from a sibling (the same two tiers).** When this node
needs a fact from a sibling that no contract, ADR or node decision states
(a script name, a port, the path of a module and the names it exports): if
the answer changes which phases exist or what they produce, stop and ask
the human now. Otherwise write the assumption in the Scope item that
depends on it and emit a `note` entry that opens `needs from`, as the
template above shows. `hsdd-reconcile` checks that note before it drops
it, against the sibling's spec, the ADRs and the sibling's plan.

**Producer-side discoveries (`amend`).** Planning often settles semantics of a
contract this node owns (an error mapping, an ordering guarantee) that would
otherwise hide as a node-local decision consumers never see. If a consumer
could reasonably depend on it, emit an `amend` entry so `hsdd-reconcile` folds
it into the contract body; keep it node-local only when it is invisible across
the boundary. If the amendment could break an existing consumer, say so in the
entry; reconcile takes breaking amends to the human.

**A wait names its question (stop).** A phase whose start waits on an
unresolved question cites the OQ id in its phase section (Scope or
Dependencies line, e.g. `waits on OQ-B7`) and in any `request` entry's
`waiting phases:` list. A phase that waits on several open questions names
them after the one `waits on`, separated by commas: `waits on OQ-B7, OQ-B9`.
If the question has no minted ID, **stop**: the owning spec mints it
(`hsdd-spec` owns the format) before this plan builds on it. An unnamed wait
is invisible to the checkpoint's health pass and to the milestone
document's `Waiting on an external answer` section.

> **Adopting on a v0.6.1 project.** The stop binds the waits that *this run*
> authors. A pre-existing unnamed wait inherited from an earlier plan is
> reported, not blocked: list it with the question it implies so the owning spec
> can mint an ID, and carry on. Upgrading the skills never blocks work already
> in flight.

In a phase plan written before v0.19 another word stands before the id of
the open question. A Dependencies entry that names an open-question id is a
wait, whichever word stands before the id.

In a `request` entry written before v0.19 the sub-item that lists the
phases has another label. Read the sub-item that lists phase ids as
`waiting phases:`, whichever label it has.

**Sibling isolation.** Never open another node's `## Phase Plan`, its
pending section or its worktree: a sibling's half-written plan on the same
disk is not a contract. A contract is the only thing this node builds
against before its producer ships. A sibling's node spec as `hsdd-spec`
wrote it (purpose, contracts, `## Decisions`) is a shared decomposition
artifact and fine to read. The edges of this node are in its parent's
`## Dependencies`; for each edge that carries no contract, read the
decision or the ADR that the edge label names.

## Phase Ordering (a named policy)

Read the `**Ordering policy:**` line in `hsdd/conventions.md`. Absent means
`interfaces-first`, except that a conventions file whose Phase design
section still carries the pre-v0.10 `FP ordering:` bullet reads as
`fp-progression`; say so in the plan and recommend adding the line.
Sizing, tiers, gates, the summary table and the floor do not depend on the
policy; only the order does.

**`interfaces-first` (default).**
1. **First phase:** the stable interfaces: domain types, the
   contract-bounded surfaces this node produces, scaffolding. No business
   logic.
2. **Early phases (parallel-safe):** independent modules that consume the
   first phase's types; effects stay behind the interfaces they implement.
3. **Middle phases:** the logic behind each interface, pure where the
   design allows, with IO at the boundaries.
4. **Final phase:** composition: integration wiring, entry point,
   dependency assembly.

**`fp-progression`.** The stricter variant: types, then pure functions,
then effects, then composition, as four ordered bands. Phase 1 is the
type-level skeleton; pure-core phases precede every effect phase; the
final phase is the imperative shell.

**Project-defined.** Named on the conventions line and described in the
conventions body; follow it as written and cite it in the plan's first
line after the summary table.

Whatever the policy, a phase that produces a contract comes before any
phase that consumes it, and the plan's first line after the summary table
names the policy it followed.

**A retro phase at the tree start stands outside the policy.** The policy
runs over the phases that are not retro, and its "first phase" is the first
phase after the retro phase (A Retro Phase in a First Plan, below).

**A plan of one phase.** The policies above describe a plan of two or more
phases. A plan may have one phase: an integration node often does. That
phase takes the review tier that its content earns, and the line that
names the ordering policy says that the node has one phase and why.


## Writing for the Reader

Two readers use this document. An agent builds from it. An engineer reviews
it first, and you write for the engineer. That engineer breaks work into
tickets by hand, may read English as a second language, and has not read
this skill, the source documents, or the conversation that produced the
document. The engineer must understand each line on the first reading, and
must not read the same fact twice. Short, plain and boring is the goal.

- **State each fact once.** This is a hard rule. A section has no opening
  paragraph that its list then repeats, and no closing summary. No sentence
  repeats a field, a table, a diagram or another section. A fact also has
  one document: a parent names a flow, the child node that owns the screen
  describes the screen, and the contract states what the API answers. A
  second place that needs the fact cites its id.
- **Leave out what the reader already has.** Test each line: does the
  engineer learn something that ordinary engineering practice does not
  already tell them? Delete a line that fails the test. Leave out a section
  that a template marks as conditional when nothing in it passes the test.
- **Write a fact as a short labelled item.** A thing that the system has,
  lacks or is limited to needs no verb: "No database.", "Exactly two
  endpoints (`POST /api/login`, `GET /api/me`).", "Local laptop only."
  Several facts of one kind go under one label as a nested list.
- **Write behaviour as a full sentence.** When something acts, or a result
  depends on a condition, the sentence names who acts, what they do and the
  condition: "If the app holds no session token, it shows Login." Never
  shorten that to "no token shows Login". Cases and steps go in a list, one
  sentence per item. A deliverable or a step starts with its verb: "Create
  the `web/` package."
- **Use common words, and introduce the project's own words.** Choose the
  word an engineer writes in a ticket: "when the backend is unreachable",
  "use", "because". A word that every engineer knows (database, endpoint,
  port) needs no introduction. A word that gets its meaning from this
  project (token, session, slot) says on its first use in the document what
  it is and where it comes from: "the session token that `POST /api/login`
  returns". A term of this method (axis, leaf-parent, sizing floor, merge
  candidate, append mode) appears only where a template puts it: as a field
  name, a field value or a section heading.
- **Write an id bare.** In the text an id stands alone: "(US-1)", "D3",
  "ADR-002". No document carries a list of where its ids are defined,
  because each kind of id has one place. A decision (`D3`) is defined in the
  node spec that cites it, a decision of another node carries that node's id
  (`acme.web D4`), and a phase id carries the id of its node. An ADR is a
  file in `hsdd/adr/`, and a contract is a file in `hsdd/contract/`.
  `## Sources` of the root spec names the ids that each source document
  defines (`US-1`, `AC-2.3`, `RFC §4`).

Before:

> The page has two views and no router: the page is a function of the cart
> value (an empty cart shows Catalog, a filled cart shows Checkout, except
> while stock cannot be read: see D3).

After:

> - **Views:** Catalog and Checkout. No router.
> - **Which view is shown:**
>   - If the cart is empty, the page shows Catalog.
>   - If the cart has items, the page shows Checkout.
>   - If the stock service is unreachable, the page shows Catalog with an
>     error message (D3, ADR-002).

## Phase Summary Table

The `## Phase Plan` section of the node spec opens with a summary table, one
row per phase:

```markdown
| Phase | Name | Tier | Size | Depends on | Collides with |
|------:|------|------|------|------------|---------------|
| acme.web.1 | Skeleton and test rig | gate-only | ~400 loc, ≤7 tasks | none | acme.web.2 |
| acme.web.2 | Visual composition | spot-check | ~250 loc, ≤6 tasks | acme.web.1 | acme.web.1 |
```

The table is the human index; the bullet sections remain the machine-consumed
detail (`hsdd-config` injects only the detailed phase section, so per-phase
context cost is unchanged). Omit the *Collides with* column when no phase
collides.

`## Phase Plan` begins with the `**Default gate:**` line (when present)
followed immediately by the summary table; prose commentary comes after the
table, not before.

The Phase, Depends on and Collides with columns use the id form of the
phase section headings. Write the full dotted id (`acme.web.2`). A plan
that already uses the short form keeps it, and append mode keeps the form
that the plan has.

**Depends on names phase ids only**, or `none`. A dependency on another
node is stated in the phase's Dependencies field and drawn as a dashed edge
of the graph. Name a phase id of another node in the cell only when a
contract's `produced_by` gives it with `phase_ids: final`. Never write a
node id there: the plan extractor reads the cell as a list of phases and
reports anything else as not parsed. An empty cell reads `none`.

## Phase Template

```markdown
### {phase-id}: {Phase Name}

- **Consumes:** [contract-id@version, ...] — prior-phase or cross-node
  contracts, or "none"
- **Produces:** [contract-id@version, ...], or "none"
- **Governed by:** [ADR-NNN, ...]            (omit when empty)
- **Scope:**
  - {one deliverable, as a full sentence that starts with a verb}
  - {the next deliverable}
- **Size estimate:** ~N files (~N lines), <= 8 tasks
- **Gate:** exact command, or "node default"
- **Verification:** 1-3 lines of intent: what a human should confirm works
  beyond the gate (observable behavior, not commands)
- **Review tier:** gate-only | spot-check | full-review
- **Collides with:** [phase-ids]             (omit when none)
- **Dependencies:** {earlier phases of this node and what this phase takes
  from each; for another node, the contract or the decision this phase
  relies on and what that node must have shipped; or "none"}
```

**Scope is a list of deliverables.** Each item is a concrete, verifiable
deliverable, written as a full sentence that starts with a verb: "Create the
`web/` package with React 19, TypeScript and Vite." "Add the API client with
`signIn(username, password)` and `fetchProfile(token)`." A rule about a
deliverable is a second sentence in the same item: "The client decides its
result by the status and `error.code`, never by the message." A phase with
one deliverable has one item. Each item stays on one line of the file, not
wrapped, so that the summary page shows the list as a list. When the Scope
must name an intake record, a finding id or a sweep record (Change Requests
and Append Mode, below), that is the last item: "This phase is planned per
hsdd/management/2026-10-10-intake-payout-scheduling.md." A retro phase from
a sweep record has one item per commit, with its sha and the claim it
staled, and then that last item. A Scope written on one line before
v0.14.0 stays as written, and a plan appended to such a node writes only
its new phases as lists.

**A Scope is short.** It has about as many items as the phase has tasks,
and an item is one sentence, or two when the deliverable has a rule. An
item names what is delivered, not how the code is written.

- What a contract, an ADR or a node decision states is cited by its id and not
  written again: `hsdd-config` copies those texts into the phase context. A
  decision of a sibling is cited with the node id in front (`acme.web D4`).
  The item still says in one sentence what this phase does with the cited
  text: which screen or function, and in which case. The id carries the rule
  itself.
- What only a source document or the node's Overview states is written in
  the item, with the source id, because the phase context carries neither.
  This repetition is allowed: a phase must be complete on its own.
- A rule is stated in the phase that implements it. Under
  `interfaces-first`, the first phase names a type or an interface and
  what it is for; the phase that implements the behaviour states the rule
  of the behaviour. One rule is never stated in two phases.

**An assumption on an open question.** A plan that proceeds on an assumed
answer to an open question that is not a gap in a contract writes the
assumption in the Scope item that depends on it and marks it
`(assumed, {OQ-id})`. The id makes the item a citation, so the
resolved-question sweep of `hsdd-reconcile` finds it. When the answer
differs from the assumption, that sweep routes the item back to this
skill: a rewrite of an unshipped phase, or a new phase after a shipped
one. A phase that must not start before the answer is still a waiting
phase (Governance Freeze, above).

**Size estimate counts tasks.** A task is a task of the coding method's
plan: a task of the plan file under the vanilla method, an OpenSpec task,
or a task of a superpowers plan. A Size estimate that says "OpenSpec
tasks" stays valid and is read the same way.

**Dependencies names what the phase waits for.** An earlier phase of the
same node is named by its phase id, with what this phase takes from it.
Another node is named by what the phase relies on from it (a contract, or
the decision that a `hard` edge names) and what that node must have
shipped. Phases of one node depend on each other without a contract, so
the field is not limited to contracts. The field names a phase that this
phase takes something from directly, and not one that it reaches only
through another phase.

**`## Sources` stays last.** When the node spec has a `## Sources` section
(a root that is planned as one node), write the plan's sections before it.

**Verification is a description, not a document.** The plan's only output is
the phase sections in `hsdd/spec/{node-id}.md`. Never create files under
`hsdd/verify/` during planning: the verification doc
(`hsdd/verify/{phase-id}.verification.md`, with exact commands, expected
output, what to inspect) is written during the OpenSpec cycle at apply, by the
documentation task that `hsdd-config` injects, once the implementation details
exist. The human uses that doc to manually verify the completed change before
archive. The plan's Verification line is the intent that task expands on.

**Rendering rule.** Field blocks are bullet lists (or tables); never bare
`**Field:** value` lines separated by soft line breaks — every compliant
markdown renderer collapses those into one paragraph. Empty lists render
"none", not `[]`.

**`Collides with` marks textual contention** — phases editing the same
files. It never reshapes logical dependencies: colliding phases execute
serially on the node's integration branch; spawn parallel worktrees only for
phases with no collision between them. Entries use the same id form as
Dependencies; a one-line reason may follow an em dash:
`- **Collides with:** [{ids}] — same file (src/channels/registry.ts)`.

**Node-level default gate.** A phase plan may state one default gate above
the summary table — ``**Default gate:** `<command>` `` — and a phase's
`- **Gate:**` field then reads `node default` unless it overrides.

**Producer gate replays the contract.** For every phase whose `Produces`
is not `none`, the `Gate` line includes the contract replay: the command
that validates the phase's real output against
`hsdd/contract/schema/{slug}.schema.json` and reproduces
`hsdd/contract/fixture/{slug}/` for each produced contract (`{slug}.v{n}`
for a later version, as its Validation section names). When the
project has no such command yet, the phase's Scope includes creating it and
the Gate names it. A `Gate` of `node default` on a producing phase reads
``node default plus contract replay for {slug}: `{command}` ``. The replay
command may run inside the test process: it reproduces every fixture,
including a case that the contract's Replay marks as not replayable in
another process. `Produces` goes on the phase whose real output the
fixtures are replayed against, not on an earlier phase that only declares
the types. Consuming phases test
against those fixtures, never against hand-rolled mocks. A phase that works
with a contract it neither consumes nor produces (a replay rig built ahead
of the producing phase) names it as `{contract-id}@{version}` in its Scope;
`hsdd-config` then gives that phase the contract's text as `referenced`.

## Review Tiers

| Tier | For | At the gate |
|------|-----|-------------|
| gate-only | scaffolding, types, boilerplate | gate passes, auto-proceed, human notified |
| spot-check | well-constrained phases with clear contracts | glance at diff, confirm gate, proceed |
| full-review | orchestration, business logic, integrations, security | read diff, run verification, consider edge cases |

**Review tier sets the artifact profile.** The tier also sets the artifact
profile of the phase's OpenSpec cycle — gate-only: no `design.md`, slim
verification doc; spot-check: `design.md` only if the phase settles a real
design decision, short verification doc; full-review: the full set.
gate-only and spot-check phases also keep the proposal brief (a few lines:
what and why); only full-review phases get a full proposal. `tasks.md` and
the requirement/scenario deltas never scale (they drive TDD at every tier),
and every phase still produces a verification doc. `hsdd-config`'s rules
enforce this.

In a plan of two or more phases, a first phase that holds only types,
interfaces and scaffolding is gate-only. Pure utilities are spot-check.
External integrations and orchestration are full-review. The phase of a
plan of one phase takes the tier that its content earns.

## Sizing: the Phase Equivalent

One **Phase Equivalent (PE)** is the largest change one reviewer can
genuinely review and manually verify in one sitting, plus the agent run
that produced it: roughly <= 400 changed lines of non-generated code, <= 8
tasks, about half a working day end to end. The ~5h window is
calibration for that; the review sitting is the invariant. Each phase is
one PE: `[AI: plan -> implement -> verify]` plus `[human: review specs +
read diff + run manual verification]`, with the review tier modulating the
human half. If a phase cannot fit, it is too big: split it. Phase sizing is
the control knob for context, tokens, time, and quality.


> **Sizing floor.** A phase must be big enough to earn its cycle. Two
> adjacent phases are merge candidates when all hold: (i) same review tier,
> (ii) same consumed contracts, (iii) no third phase depends on one without
> the other, (iv) the merged phase still fits the review window with <= 8
> tasks. Textual contention strengthens the case: phases that would
> serialize anyway (same file, same owner) have a lower bar to merge. Keep a
> small phase separate only for a reason you can name: a tier boundary, a
> parallel lane assigned to another owner, or a risk you want reviewed in
> isolation. Smell: if a phase's predicted process artifacts (proposal +
> design + spec deltas + tasks + verification doc) exceed its predicted
> diff, it is a merge candidate by default.

When a merge-candidate pair is kept split, record the reason in one line —
in the kept phase's section or a short note under the summary table. A plan
with no merge-candidate pairs records nothing. The line names the two
phases, says that they stay separate, and gives the reason in the reviewer's
words: "Phases 6 and 7 stay separate. Phase 7 changes how passwords are
stored, and that change is reviewed on its own." It describes the plan as
it is, not the drafts that led to it.

## Change Requests

When the invoking prompt names an intake record, every phase planned for
that request, in a new plan or an appended one, names the record in its
Scope (`per hsdd/management/2026-10-10-intake-payout-scheduling.md`), so
the checkpoint can append it to the record's `## Produced` and close the
record when the phase ships. The change request's own path (the record's
`**Request:**` line, not the record) joins the node's `- **Sources:**`
field with the sections that govern this node (appended, never replacing
an entry).

## Append Mode (a plan that already has phases)

A change routed to this node, or a sweep's `retro` handoff, appends phases
to an existing plan. Rules:

- Continue numbering from the highest existing phase id. **Never renumber.
  Never rewrite a shipped phase.** A shipped phase is one whose verification
  doc is on the spec repo's main line (the branch the conventions'
  `**Main line:**` names, `main` when absent); shipped-ness is read from
  `hsdd/verify/`, never authored here.
- The summary table is a permanent ledger: shipped phases keep their rows;
  new rows are appended.
- A **dropped phase** (its record carries `- **Status:** dropped`, spec
  v0.12 §3) is never rewritten, renumbered or merged with; numbering
  continues past it, and a change that needs its capability plans a new
  phase. This skill never writes the Status line; `hsdd-seal` or a person
  at the root does.
- A **retro phase** (a backfill for code that shipped with no phase) is
  marked `(retro)` in its name, cites in its Scope the finding id, the
  sweep record, or the intake record of authority `commit` it came from,
  and its verification doc is written after the fact and marked
  retroactive. From a sweep record it lists each commit's sha with the
  claim it staled: one retro phase per node per record, never one per
  commit, review tier gate-only unless the prompt says otherwise, and the
  limit of one Phase Equivalent does not apply, since it records work
  already done (spec v0.13 §6.1). Never plan one on an as-built node. A
  fourth origin, the tree start, belongs to a first plan and not to append
  mode (next section).
- A phase appended for a change request follows Change Requests above.
- Append mode appends summary-table rows, phase sections, graph nodes, a
  pending-governance block and `- **Sources:**` entries. It does not edit
  the node header's `Produces` and `Consumes`: the `confirm` entry for a
  new version carries it, and `hsdd-reconcile` writes the header and the
  specs above it.
- The sizing floor runs over the appended phases only. A shipped phase is
  never a merge partner, so a lone appended phase records nothing about the
  floor.
- The dependency graph gains the new nodes; existing edges are not redrawn.
  New phase sections go before the heading `### Phase dependency graph`.
- The pending-governance section is appended to, with a new emission date
  line, and drained by `hsdd-reconcile` as usual.
- When the invoking prompt names an unshipped phase, append mode may rewrite
  it in place; the phase keeps its id, and the new emission date line of the
  pending section names the rewrite.
  - The rules of this skill apply to the rewritten phase as they apply to an
    appended phase: its size, its Scope and the checklist.
  - A rewrite that changes no contract, ADR or convention writes the
    emission line with the words `No governance changes.` and no entry
    below it:
    `> Emitted by hsdd-phase-plan on {YYYY-MM-DD}: rewrite of the unshipped phase {phase-id} for {the reason}. No governance changes.`
  - The reason names what asked for the rewrite: an intake record, an open
    question, or the Learning of a verification doc with that doc's path.
  - A line `Reconciled ... by hsdd-reconcile` that the section already
    holds stays, and the new emission line goes below it.
  - A phase that is at the task limit of one phase (8 tasks) takes a new
    behaviour into the existing Scope items that it changes. A phase below
    that limit may gain a Scope item, and its Size estimate is raised. If
    the phase then needs more tasks than the limit allows, stop and say so;
    the phase is split by an append.

## A Retro Phase in a First Plan

This section applies when both hold: `hsdd/conventions.md` has a line that
starts with `**Tree start:**`, and the node spec has a decision titled
`Existing code`. The node then owns code that was written before the tree
(`hsdd-spec`, "A Tree That Starts With Some Code"). Without the line or
without the entry, plan the node as any other.

Read the code under the entry's paths as it stands at the tree start
(`git show {sha}:{path}`, or the working tree when those paths have not
changed since), the merge requests or commits that the entry names, and
what the entry says the code answers today.
Plan **one** retro phase for it, however many merge requests there are. It
is the node's first phase:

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
- **Scope.** One item per deliverable that the code already has, with its
  merge request or its sha at the end. The last item names the tree start
  and the `Existing code` entry. Plan nothing that the code does not do.
- **Verification.** The behaviour as the code has it at the tree start.
- **Produces and Consumes.** Both `none`. No code at the tree start replays
  fixtures that were written after it. For each contract that the node
  produces, a later phase is the producer: the first phase whose real
  output the fixtures of that contract are replayed against. It adds the
  contract replay, closes any difference between the code and the
  contract, and names the contract in its Produces. A phase that only
  declares a route or a type is not that phase. The plan's `confirm` entry
  names the producer, which replaces the provisional phase id of the
  contract.
- **Gate.** The exact command that runs on the code as it stands at the
  tree start: its tests, or a build when it has no tests. Never
  `node default`: the default gate grows as the plan is built, and the
  retro phase is checked against what existed.
- **Review tier.** `gate-only`, unless the prompt names another.
- **Size estimate.** The files and lines that exist, with no task count.
  The limit of one Phase Equivalent does not apply to a retro phase. Its
  Size cell in the summary table reads `~{n} loc`.

**The phases after it.**

- What the retro phase records is not planned again. A phase that extends
  or changes the existing code says so in its Scope and names the retro
  phase in its Dependencies. A phase that only follows a form that the
  existing code set does not depend on it.
- The ordering policy and the sizing floor run over the phases that are not
  retro. A retro phase is never a merge partner. The line that names the
  ordering policy says which phase is outside it: "Ordering policy:
  interfaces-first, over the phases after shop.backend.auth.1."
- Code that a source contradicts is recorded as it is, and a later phase
  changes it. The retro phase never states the behaviour that the source
  asks for.

**Code with no command to run.** When no command runs on the existing code
(no test and no build), plan no retro phase. The `Existing code` entry
stays as the record, and the first phase of the plan puts that code under
the node's gate as its first Scope item.

**The verification doc.** Planning writes no file under `hsdd/verify/`,
and no phase context is ever written for a retro phase: the code exists.
The phase is done when its verification doc is signed on the main line, as
every phase is. That doc comes from one run of the gate, never from the
fact that the code was merged. State this prompt in your report, with
`{repo}@{sha}` filled in, for the person to run once the plan is
reconciled and on the main line:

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

**When the gate fails.** The phase gets no doc. Append mode then rewrites
it in place as an unshipped phase, without `(retro)` in its name: its Scope
keeps what the code does and plans the fix, and the rules of an ordinary
phase apply to it again.

## Phase Dependency Graph

The graph stands under the heading `### Phase dependency graph`, the last
subsection of `## Phase Plan`, after the last phase section. Append mode
adds phase sections before that heading and nodes to the graph.

The graph is a Mermaid flowchart: one node per phase labeled
`{phase-id}<br/>{short name}`; edges are logical dependencies only
(contention is carried by `Collides with`, not drawn); a node draws what
its own phases wait for and no edge to a node that consumes from it; cross-node
dependencies appear as **dashed** edges with the dependency named on the
edge label: the contract id with its version, or the id of the decision or
ADR that a `hard` edge names. The node at the other end of a dashed edge is labelled with
the other node's id, or with the producing phase's id when a contract's
`produced_by` gives it with `phase_ids: final`. If `mermaid-pastel-style`
is installed, follow it.

```mermaid
flowchart TD
    P1["{node}.1<br/>Types & contracts"]
    P2["{node}.2<br/>Component A"]
    P3["{node}.3<br/>Component B"]
    P4["{node}.4<br/>Orchestration"]
    P5["{node}.5<br/>Wiring"]
    X1["{producer}.2<br/>produces {contract}"]

    P1 --> P2
    P1 --> P3
    P2 --> P4
    P3 --> P4
    P4 --> P5
    X1 -. "{contract}@v1" .-> P5
```

## Unattended runs

When your arguments contain `--unattended {step}`, you run as step
`{step}` of an `hsdd-auto` run, and your dispatch file
`hsdd/auto/dispatch/{step}.md` names your report. Then:

1. At each ask point in the table below, act on its disposition.
   `return`: write your report with `status: "stopped"` and a `stop`
   object (the question verbatim, the rule of this skill that requires it,
   the stop class, the options with their consequences, your
   recommendation, what it blocks), leave your partial artifacts in place,
   and end your turn. Never answer it yourself. `decide`: take the decision
   and record it with `would_have_asked: true` and the class the table
   gives, or `false` where the table gives none, unless a careful engineer
   would have asked the owner first: then `true` with class `judgement`.
2. Record every decision when you take it, with
   `node hsdd/scripts/auto/decide.mjs --step {step} --stdin` and the
   decision as JSON in the shape your dispatch file shows. Never write a
   time or an id yourself.
3. Do not invoke interactive companion skills such as brainstorming; the
   run's decision policy replaces their dialogue.
4. Copy each of this skill's quality gates (for `hsdd-phase-plan`, the
   items of its Phase Design Checklist) verbatim into the report's
   `self_check`, with `pass`, `fail` or `n/a` and a note. A gate that
   requires a human act (the human confirmed, decided or stated) is `n/a`,
   and its note names the decision that stood in for that act. So is a
   gate that a give-way rule of the table below overrides, its note naming
   the decision that applied the rule, and a gate whose subject this step
   did not touch, its note reading `not exercised by this step`.
5. A predecided answer in your dispatch file for a class in the table
   replaces the `return` for that class: apply it, record your decision
   citing the predecided decision's id, and continue. The exception is a
   breaking change under `compatibility: frozen` or at `v0`, which you
   report as a run-stop candidate whatever the predecided answers say
   (§8.2).
6. Where the table says a rule of this skill gives way, the recorded
   decision replaces the human act that rule requires, and the owner's
   later review of that decision is the act.

| Ask point | Disposition | Class |
|-----------|-------------|-------|
| A gap in a consumed contract that changes which phases exist or what they produce | return | `shape` |
| A wait on a question with no minted id | return | `procedural` |
| The node still contains subsystems (the skill's precondition) | return, routing an `insert-step` of kind `mid-level-spec` on the node | `procedural` |
| A gap that does not change the plan's shape | decide: record a `request` entry with its assumption | none |
| Tier, gate and sizing choices | decide | none |
| A fact that the node needs from a sibling, stated by no contract, ADR or node decision, that changes which phases exist or what they produce | return | `shape` |
| Such a fact that does not change the plan's shape | decide: write the assumption in the Scope and emit a `note` that opens `needs from` | none |

## Phase Design Checklist

- [ ] In a plan of two or more phases, phase 1 defines the shared types and
      the contract-bounded interfaces.
- [ ] In a plan of three or more phases, the phases between the first and
      the last are as independent of each other as the work allows.
- [ ] Each phase has <= 8 tasks (split if more; a retro phase is exempt,
      since it records work already done).
- [ ] Adjacent same-tier phases were checked against the sizing floor; every
      merge candidate kept separate names its reason (tier boundary,
      parallel lane, isolated risk).
- [ ] Contract ids are defined before the phase that implements them.
- [ ] A phase that consumes another node's contract is testable against
      that contract's fixtures before the producing node ships, unless a
      `hard` edge to that node makes the phase wait for it. A phase that
      depends on an earlier phase of its own node, or on a `hard` edge,
      names it in Dependencies.
- [ ] No phase couples to another phase's internals.
- [ ] Each phase has a concrete gate, a verification description, and a review tier.
- [ ] The phase dependency graph is included as a Mermaid flowchart and matches the Dependencies fields.
- [ ] The summary table's Depends on cells name phase ids or `none`, and
      every dependency on another node is in a Dependencies field and on a
      dashed edge of the graph.
- [ ] Summary table opens the section and matches the phase sections.
- [ ] Field blocks are bullet lists; empty lists say "none".
- [ ] Every Scope is a list of deliverables: each item a full sentence that
      starts with a verb, on one line of the file.
- [ ] A Scope has about as many items as the phase has tasks, and no item
      is longer than two sentences.
- [ ] When the node spec has a `## Sources` section, it is still the last
      section.
- [ ] The text follows Writing for the Reader: each fact once, facts as short
      labelled items, behaviour as full sentences, the project's own words
      introduced, and ids bare.
- [ ] Every waiting phase names the OQ id it waits on; no wait without a
      minted OQ.
- [ ] The plan names the ordering policy it followed, matching the
      conventions line (or `interfaces-first` when absent, `fp-progression`
      when only the pre-v0.10 `FP ordering:` bullet is present).
- [ ] Every producing phase's Gate includes the contract replay for each
      contract it produces.
- [ ] A retro phase at the tree start: one per node, the first phase,
      named `(retro)`, Produces and Consumes `none`, a Gate that is an exact
      command and runs on the code as it stands, a Scope that plans nothing the code does not
      do, and the verification prompt stated in the report. The items above
      on phase 1, on the phases between the first and the last, and on the
      sizing floor read the phase after it as the first.
- [ ] In append mode: no existing id changed, no shipped or dropped phase edited,
      numbering continued from the highest existing id, the node header
      untouched, the floor run over the appended phases only.
- [ ] No Scope or Verification line leans on a pointer to text the phase
      context does not carry (a source's section, another phase's text);
      the binding detail is in the line itself.

## Anti-Rationalization

| Thought | Reality |
|---------|---------|
| "I'll figure out phases during implementation" | Phases defined after coding starts are retrofitted, not designed. Contracts leak. |
| "Merge them so there's less to review" | Merging to dodge review defeats the tiers. Merge only under the sizing floor's conditions. |
| "Small phases are always a feature" | Small phases are a feature when they buy parallelism or isolated review. A phase below the floor buys neither and still costs a full cycle. |
| "The node spec already lists N pieces, so N phases" | A prose enumeration is not a phase plan. Run the floor over adjacent same-tier phases before accepting the count. |
| "This phase is a bit big but fine" | If it overflows the review window, the human becomes the bottleneck. Split it. |
| "The contract is obvious" | Explicit contracts enable mock testing and phase isolation. Reference the id. |
| "Skip the dependency graph" | Without it, phases are assumed sequential and parallel teams stall. |
| "The contract gap is obvious, I'll just fix the contract file" | Governance files are frozen during planning. Emit a `request`; `hsdd-reconcile` applies the answer at the root. |
| "I'll create the shared artifact locally; the merge will be trivial" | Two agents generating from the same prose are never byte-identical. Record a `request`; the contract must name one canonical owner. |
| "I'll peek at the sibling worktree's plan to coordinate" | A contract, and the decision that a `hard` edge names, are all this plan may know of a sibling. Peeking couples plans invisibly and races the sibling's edits. |
| "'Per the request's Screen' is enough; the request is in Sources" | The context carries the Scope, never the source. A pointer arrives as its own words. Write the rows, the copy and the values into the line. |
| "The new version belongs in the node header; I'll add it while I'm here" | Append mode edits the plan, not the header. The `confirm` entry carries the version, and reconcile writes the header and every copy above it, once. |
| "I'll write the verification doc now while the phase is fresh" | Planning cannot know the implementation. The doc is written at apply by an OpenSpec task; the plan carries only the one-line intent. |
| "The code is merged, so the retro phase needs no gate run" | A merge shows that the code was reviewed. It does not show that the code does what the Verification line now says. The doc comes from one run of the gate. |
| "The existing endpoint already matches the contract; the retro phase can produce it" | Nothing at the tree start replays fixtures that were written later. The phase after it adds the replay and produces the contract. |
| "The dependency is obvious, no need for an OQ id" | An unnamed wait can't be tracked, listed in the milestone document, or resolved. Name the OQ or stop and have the owning spec mint it. |
