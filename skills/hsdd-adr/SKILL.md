---
name: hsdd-adr
description: >
  Use when recording, authoring, accepting, updating, or superseding a
  cross-cutting Architecture Decision Record (ADR) in an HSDD project. Triggers:
  "write an ADR", "record this decision", "why did we choose X", "ADR for the
  auth provider", "materialize the ADR hsdd-spec proposed", "accept the proposed
  ADR", "supersede ADR-002", "ADR status", "hsdd/adr/INDEX.md", "Governed by". ADRs
  are first-class versioned files in hsdd/adr/. Do NOT use for node-local design
  choices (keep those as D{n} in the node spec), node decomposition (use
  hsdd-spec), or contract bodies (use hsdd-contract).
---

# HSDD ADR: First-Class Architecture Decision Records

An ADR is the durable record of a decision that spans more than one node or must
outlive the node that introduced it. Like a contract, it is a standalone,
registry-tracked file, not prose buried in a node spec.

**Core principle:** An ADR has two parts with two jobs, exactly like a contract.
The YAML frontmatter is machine-readable metadata projected into the registry.
The body carries the decision. A consuming phase reads only the Decision and
Consequences, never the Context or the alternatives behind them.

## When to Use

- `hsdd-spec` proposed an `ADR-{nnn}` during decomposition and the human accepted
  it. Materialize it as a file here.
- A cross-cutting decision surfaces (auth provider, event bus, cache strategy,
  error model, data-residency rule) that affects multiple nodes or contracts.
- An ADR must change status: accept a proposal, or supersede/deprecate an old one.
- `hsdd/adr/INDEX.md` needs regenerating after a change.

**Do NOT use for** node decomposition (`hsdd-spec`), contract bodies
(`hsdd-contract`), or phase planning (`hsdd-phase-plan`).

### ADR or node-local `D{n}`?

| The decision... | Record it as |
|-----------------|--------------|
| constrains how more than one node or contract is built | ADR (file) |
| must outlive the node that introduced it | ADR (file) |
| is internal to one node and dies with it | `D{n}` in that node spec, not a file |
| is the node's own choice about its own surface, which a sibling reads over a `hard` edge | `D{n}` in that node spec, not a file |

When unsure, prefer `D{n}`. ADRs stay few on purpose; a directory full of ADRs is
a smell. Promote a `D{n}` to an ADR later if a second node comes to be
constrained by it.

An ADR records the *decision*. If the decision also creates an interface between
nodes (an API, an event schema, a shared type), author that interface separately
as a contract (`hsdd-contract`) and list its id in `affects`. The ADR says why;
the contract says what.

## The ADR Artifact

Write to `hsdd/adr/{nnn}-{title}.md`. The frontmatter mirrors a contract so the same
generator projects it into `hsdd/adr/INDEX.md`:

```markdown
---
id: ADR-001
status: accepted            # proposed | accepted | superseded | deprecated
affects: [acme.backend.auth, auth-token@v1]
date: 2026-07-02
supersedes: []              # optional, e.g. [ADR-000]
superseded_by: []           # optional, set when a later ADR replaces this one
---

# ADR-001: Auth provider

## Context
Forces and constraints that make this decision necessary.

## Decision
Use provider X with rotating asymmetric keys.

## Consequences
- token verification needs the public JWKS endpoint
- key rotation is a hard dependency for acme.backend.auth.2

## Alternatives considered            # optional
- Provider Y: rejected because ...
```

Keep `## Decision` and `## Consequences` clean and self-contained: `hsdd-config`
injects only those two sections into a phase context. Deliberation belongs in
`## Context` and `## Alternatives considered`, which are never injected.

**Shape of the sections.** `## Context` is one short paragraph: the
problem, and the constraint that forces a decision. It may say what the
answer determines. It does not list the nodes and contracts that the
decision affects: the frontmatter's `affects` is the one place for them. In
an unattended run the decision ids follow the paragraph as a list, one per
item, each saying what it covers.

In `## Decision`:

- A decision with one part is one sentence.
- A decision with several parts opens with one sentence that names the
  choice. The parts follow as a numbered list, one rule per item. No item
  states again what the opening sentence says.

`## Consequences` is a list, one consequence per item.

**A project word is introduced at its first use in `## Decision`,** even
when `## Context` has introduced it. `hsdd-config` copies Decision and
Consequences into a phase context without Context, and a reviewer often
reads the decision alone. This is the one place where the document
introduces a word twice.

`id`, `status`, `affects`, and `date` are always present. Omit `supersedes` /
`superseded_by` (and `## Alternatives considered`) when empty.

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

## Numbering and Filename

- Numbers are global across the whole tree, not per node: `ADR-001`, `ADR-002`.
- Next number = highest existing `ADR-{nnn}` plus one. Scan `hsdd/adr/` first.
- Filename is `hsdd/adr/{nnn}-{title-slug}.md`; frontmatter `id` is the display id
  `ADR-{nnn}`. This mirrors contracts (`{slug}.md` with `id: {slug}`). The slug is
  a short kebab-case of the decision topic (2-4 words); include a vendor name only
  when the vendor is the decision. Zero-pad the number to three digits.

## Status Lifecycle

Create the ADR in the state that matches reality: `accepted` when the decision is
already made (a human said "we've decided"), `proposed` only when it is still open
for sign-off (typically an `hsdd-spec` seed awaiting the human). If you are
materializing an ADR whose decision the human has not actually stated (for
example, resolving a dangling `Governed by` reference), do NOT invent one: create
it `proposed` with the Decision as an explicit `TODO`. Never write invented
content as `accepted`, because an `accepted` ADR is injected into phase contexts
as binding.

| Transition | What to do |
|------------|-----------|
| propose | new file, `status: proposed`. Usually seeded by `hsdd-spec`. |
| accept | flip `status: accepted`. This is the binding state consumers rely on. |
| supersede | new ADR with `supersedes: [ADR-old]`; set the old one to `status: superseded`, `superseded_by: [ADR-new]`. Keep both files. |
| deprecate | decision no longer applies and nothing replaces it: `status: deprecated`. |

Never delete a superseded ADR; the history is the point. Only `accepted` ADRs are
injected into phase contexts as binding decisions.

## Bidirectional Linking

The link between an ADR and what it governs is by id, both ways:

- The ADR lists every affected node and contract in frontmatter `affects`.
- Each affected node, phase, and contract lists `Governed by: [ADR-NNN]` in its
  header (the node/phase shape). Add or update these when you author the ADR.
  In a node or a phase the line stands directly after `Produces`.

Keep both sides consistent: if `affects` names a node, that node's spec must carry
the matching `Governed by`. Add `Governed by` when the affected node, phase, or
contract spec is written or updated; if it does not exist yet, the id in `affects`
is the forward reference until it does. Name each forward reference in the
run's report. A contract carries the link as the
front-matter field `governed_by: [ADR-NNN, ...]`.

**The proposal's entry.** When you write an ADR that a node spec proposed,
reduce the proposal's entry in that spec's `## Decisions` to the id and the
title: `- **ADR-001: Session model.**` The decision, its status and what it
affects are then stated in the ADR file and nowhere in the node spec. The
entry stays as the node's list of the decisions it proposed.

**Amendments.** An in-place change that keeps the decision adds an entry
`- {YYYY-MM-DD}: {what changed and why}` under `## Amendments` at the end of
the file; `status`, `date` and the numbering of items are unchanged. A changed
decision supersedes instead.

**Citation touch.** When a source document moves to a new version, or a
contract version is superseded, every artifact that cites the old version is
touched once, by its owning skill. A contract version is superseded once its
file is `deprecated` or `retired` (`lockstep` deprecates it in the run that
drafts the next version), or when it has no file of its own (a bump in
place, before 0.10.2). Invoked as
`citation touch {file}: move its citations to the current versions`, change
only citations and the sentences they sit in:

- A **live** citation of a superseded version moves to the current one: an
  unshipped phase's boundary or delivery line, a guarantee citation, a
  fixture header comment, a node's `Sources` entry for a source document,
  any sentence that states what holds now.
- Never move a contract version in a node header's `Produces` or `Consumes`
  line, or in a copy of that line above the node (a parent's embedded
  summary, child-node table or DAG, the root's contract matrix):
  `hsdd-reconcile`'s version ripple writes those, keeping every version the
  node's phases name. Never edit an ADR's `affects`: `hsdd-adr` adds the
  new version there.
- A copy of a child node's header lines in its parent's spec (the parent's
  embedded summary of the child, child-node table or DAG) is the parent's
  text: the citation touch on the parent moves the source citations in it,
  matching the child's own `Sources` entry when that has already moved, and
  a citation touch on the child changes only the child's own file.
- An earlier contract version that is neither `deprecated` nor `retired`
  stays live beside the new one (`coexisting`): leave every citation of it,
  and route one `consider` item, naming the new version, to the node whose
  plan would move to it (the node of the citing phase, or the producer or
  consumer the citing sentence is about), so that node's own planning
  decides when it moves.
- A **shipped phase** (one whose verification doc is on the spec repo's
  main line, the conventions' `**Main line:**`, `main` when absent) is
  history in full: nothing in it moves, and the touch reports each such
  reference as kept.
- **Historical** text keeps the version it describes: a dated amendment
  entry, a migration note, a "Corrected" paragraph, an account of what an
  earlier version did.
- When a moved citation sits in a sentence the new version makes false,
  restate the sentence to match the cited artifact's current text, and record
  one decision per sentence: what it said, what it says now, which part of
  the new version it follows. That is a compatible wording change in the
  touched file.
- Never change the touched artifact's own declarations, guarantees, cases or
  fixture behavior in a citation touch. When keeping a sentence true would
  need that, leave it, route it as a finding, and name the step it needs.
- Classify the touch against the touched artifact's own versioning rules
  (it normally stays at its version) and record that as one decision.
- Report how many citations moved and how many were kept, as history or
  as a live earlier version.

## The Registry (generated, never hand-edited)

`hsdd/adr/INDEX.md` is derived data: a pure projection over each ADR's frontmatter. It is
produced by the one generator that `hsdd-contract` bundles; that single script
projects both `hsdd/adr/INDEX.md` and `hsdd/contract/INDEX.md`:

```bash
node hsdd/scripts/gen-registry.mjs   # writes hsdd/adr/INDEX.md (and hsdd/contract/INDEX.md)
```

The generator ships **only** with `hsdd-contract`, and ADRs are frequently
materialized before the first contract, so `hsdd/scripts/gen-registry.mjs` may not
be in the project yet. If it is absent, copy it **verbatim** from the `hsdd-contract`
skill's `scripts/gen-registry.mjs` into the project's `hsdd/scripts/` directory
(that skill's base directory is printed when it
loads; on a standard install it is typically
`~/.claude/skills/hsdd-contract/scripts/gen-registry.mjs`). Do NOT reimplement it
from any description: a retyped copy silently mis-projects the registry.

The generator reads `id`, `status`, and `affects` from frontmatter. An ADR written
without frontmatter is silently skipped, so the frontmatter is mandatory.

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
| Materializing an ADR whose decision no human stated | decide: write it `accepted`, its `## Context` citing the decision id (the rule "never write invented content as `accepted`" gives way) | `judgement` |
| Superseding an `accepted` ADR | decide | `judgement` |

## Quality Gates

- [ ] Frontmatter has `id`, `status`, `affects`, `date`.
- [ ] The decision is genuinely cross-cutting; a node-local one stayed a `D{n}`.
- [ ] `## Decision` and `## Consequences` are self-contained (no reliance on Context).
- [ ] The text follows Writing for the Reader: each fact once, facts as short
      labelled items, behaviour as full sentences, the project's own words
      introduced, and ids bare.
- [ ] Every id in `affects` that has a file carries the matching link
      (`Governed by` in a node or a phase, `governed_by` in a contract). An
      id with no file yet is a forward reference, and the run's report
      names it.
- [ ] The entry of this ADR in the node spec that proposed it holds the id
      and the title only.
- [ ] A superseding ADR set both `supersedes` and the old ADR's `superseded_by`.
- [ ] No invented decision was written as `accepted`; an unknown decision is `proposed` with a TODO.
- [ ] The registry was regenerated.
- [ ] Open questions are cited by ID only; an ADR that resolves one names
      the ID in its Decision, and the owning spec's OQ row is updated to
      point at this ADR (RESOLVED (date)).

## Anti-Rationalization

| Thought | Reality |
|---------|---------|
| "I'll just write the decision as a section in the node spec" | Then the registry and `hsdd-config` cannot find it. ADRs are files with frontmatter. Materialize it. |
| "Bold **Status:** lines are fine, like the old example" | The generator reads frontmatter, not body fields. Body-only ADRs are skipped. Use YAML frontmatter. |
| "This decision is obvious, skip the ADR" | If it spans nodes or must outlive one, later phases need its Decision injected. Write it. |
| "It's minor, no need to bump status when replaced" | A stale `accepted` ADR gets injected as binding. Supersede it and link both ways. |
| "Every design choice deserves an ADR" | ADRs are for cross-cutting decisions. Node-local choices are `D{n}`. Keep ADRs few. |
| "I'll fill in a reasonable decision so the phase can start" | An invented `accepted` ADR is injected as binding. If the decision is unknown, `status: proposed` + TODO; let the human decide. |
| "The generator isn't here yet, I'll write one from this description" | It ships with `hsdd-contract`. Copy that file verbatim; never retype or reimplement it. A rewritten generator drifts and mis-projects the registry. |
| "I'll edit hsdd/adr/INDEX.md by hand" | It is derived. Hand edits drift. Run the generator. |
