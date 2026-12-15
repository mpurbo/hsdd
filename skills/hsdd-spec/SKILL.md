---
name: hsdd-spec
description: >
  Use when turning a brain-dump or product idea into a high-level spec, or
  decomposing an existing spec node into child nodes (subsystems), NOT into
  implementation phases. Triggers: "write a high-level system spec", "break down
  @hsdd/spec/foo.md into backend and frontend", "decompose X into subsystems", "break
  X into parts or pieces", "identify subsystems", "contract boundaries",
  "subsystem dependencies", "dependency map", "parallel development order",
  "multi-level spec". Also "promote X", "graft a child under X", "retire node
  X" (promotion, graft and retirement modes). This is the recursive
  decomposition step of HSDD, at the root or any internal level. To break a
  node that is ALREADY a leaf-parent into implementation phases use
  hsdd-phase-plan; to author contract bodies use hsdd-contract.
---

# HSDD Spec: Recursive Node Decomposition

Decompose a system into a tree of **spec nodes**. The same operation runs at the
root (a brain-dump becomes a high-level spec) and at any internal level (a node
splits into child nodes). This is the front-end of Hierarchical Spec-Driven
Development (HSDD).

**Core principle:** Each node is a function with typed inputs and outputs (the
contracts it consumes and produces); the dependency DAG is the composition.
Internals are private. A node is developed against contract values, never against
the live implementations behind them. This is dependency rejection at the
architecture level.

## When to Use

- **Root:** a brain-dump, product idea, or "write a high-level spec" request.
- **Internal node:** "break down @hsdd/spec/{node}.md into ..." or "decompose {node}
  into ...". Treat the named node as the parent and emit one child node spec each.
- **Multi-level:** repeat at each level until a node is small enough to phase.

**Use with `superpowers:brainstorming`** when available: let it explore intent and
alternatives; use this skill to produce the node spec.

**Do NOT use for:**
- Breaking a leaf-parent into implementation phases. Use `hsdd-phase-plan`.
- Authoring the contract files themselves. Use `hsdd-contract`.
- Writing ADR files. Propose them here; materialize them with `hsdd-adr`.
- OpenSpec artifacts. Those come later, one cycle per phase.

**Ambiguous request ("break X into pieces/parts")?** Decide by node kind: if X
still contains subsystems it is an internal node, so decompose it here; if X is
already a leaf-parent (ready to implement), it belongs to `hsdd-phase-plan`. If
you cannot tell, ask one question before proceeding.

## The Node Model

Every node has the same shape regardless of level. Node kinds:

- **internal** node: decomposes into child nodes.
- **leaf-parent** node: small enough that its children are phases, not sub-nodes.
  This skill does not phase it; it hands off to `hsdd-phase-plan`.

**Identity** is the dotted path of slugs from the root, leaf phases numbered:
`acme` -> `acme.backend` -> `acme.backend.auth` -> phase `acme.backend.auth.3`.

**Stop recursing (mark a node leaf-parent) when both hold:**
- one owner or pair can hold its full scope in their head, and
- it splits into phases that each fit one review window (target ~5h: AI run plus
  human review and manual verification).

If a node is too big to phase but a flat split feels arbitrary, insert an
intermediate internal node (a "feature") rather than forcing a fixed tier.

## Process

1. **Normalize the input.** Extract purpose, primary usage flows, hard
   constraints, success criteria, open questions. Ask at most one clarifying
   question, and only if the answer changes the decomposition. Otherwise
   state assumptions and proceed — with one exception: when the input does
   not state the team structure and the system plausibly spans stacks, do
   not choose an axis. Ask **"who builds what?"** and stop until it is
   answered. That is the one clarifying question this step allows, and
   there it is mandatory — an axis guessed wrong reworks every node beneath
   it. Stating an assumption and proceeding covers details; it is not an
   alternative for the decomposition's shape.

   **Inventory the sources.** When the input includes or references
   documents (PRD, RFC, design doc, ticket), list each in a `## Sources`
   section, the last section of the root spec. Each source is one list
   item: the path or URL in backticks, then three labelled items, in the
   form below. **Authority** takes one of these values (accepted RFC |
   approved PRD | draft | braindump | ticket | incident). **Governs** is
   one line on what the document governs.
   **Defines** names the ids that the document defines (its user stories,
   its acceptance criteria, its section numbers). It is the one place in
   the tree that says where such an id is defined. Leave Defines out for a
   document that defines no ids:

   ```markdown
   ## Sources

   - `docs/rfc-042-ingestion-api.md`
     - **Authority:** accepted RFC.
     - **Governs:** ingestion API: batch endpoint, idempotency, pagination,
       error envelope, rate limits, retention.
     - **Defines:** RFC §1 to §9.
   - `docs/prd-fieldlog.md`
     - **Authority:** approved PRD.
     - **Governs:** product scope, teams, v1 features.
     - **Defines:** US-1 to US-6, AC-1.1 to AC-6.3.
   - `docs/notes-2026-03.md`
     - **Authority:** braindump, informative only, not decomposed: it repeats
       the PRD.
   ```

   A source that no node's `Sources` field names is marked on its Authority
   line with the words "informative only, not decomposed" and a reason, and
   has no Governs line. The root's `Sources` field lists the paths of the
   sources that govern the tree, without the informative ones.

   A root that already lists each source on one line keeps that form, and a
   new entry follows the form the section has.

   Sources trickle down: when a node is split, each child's `Sources` field
   lists the subset of the parent's sources (or named sections of them)
   that govern that child. The summary indexes the source; it never
   replaces it — restatement thins at each level, the pointer does not.
2. **Identify child nodes by contract boundary.** A good node owns one coherent
   responsibility, has stable input/output contracts, and can be tested in
   isolation with fixtures, mocks, or schemas.

   > **Choose the decomposition axis by ownership, not elegance.** At each
   > level, first split along the boundaries where different teams, owners, or
   > deploy targets hold different parts of the stack — backend vs frontend vs
   > mobile. Those boundaries come with their natural contract (the API, the
   > event stream) and match how work is actually assigned; Conway's law is a
   > constraint to design with, not a smell to fight. Within one owner's
   > territory, prefer capability slices (auth, billing) over technology
   > buckets (controllers, models, ui): that rule rejects layer buckets inside
   > one codebase, never stack splits across teams.
   >
   > A capability that spans the stack does not disappear; it returns one level
   > down as a node per side — `{sys}.backend.auth` and `{sys}.frontend.auth` —
   > joined by a contract, with the pairing visible in the dependency DAG.
   >
   > Vertical end-to-end slices remain correct when one owner genuinely holds
   > the whole stack (a solo developer, one full-stack squad): there the
   > feature boundary *is* the ownership boundary.

   **Integration nodes.** Node-local wiring exercises nothing across
   siblings. When an internal node's children exchange contracts, add a
   child leaf-parent named `{node}.integration` with `hard` edges to each
   producing sibling; its phases replay contract fixtures against live
   components and run end-to-end slices of the primary flows, and default to
   `full-review`. Because its edges are `hard`, the DAG schedules it after
   the producers ship. It also gets a `hard` edge to a sibling that produces
   no contract when it runs that sibling's code. When it consumes the
   contract of a sibling that it also runs, the pair has two edges in the
   diagram: the `contract` edge and the `hard` edge. A tree that is one leaf-parent needs none; its final
   composition phase already covers it. An integration node spanning two
   teams' outputs still has exactly one owning team: whoever owns the
   composed, user-facing behavior.

   Split when too broad; merge (or add a shared contract node) when two nodes
   cannot be tested independently.
3. **Name contracts by id.** Each node lists `Consumes` and `Produces` as
   contract ids (`auth-token@v1`), never inline copies. Defer the contract bodies
   to `hsdd-contract`.
4. **Map the typed dependency DAG and dev flow.** Tag every edge `hard`,
   `contract`, `event`, or `shared-model` (see table). Call out which nodes can
   proceed in parallel and which must wait, as the waves of the order of
   work (see "The order of work" below). Minimize `hard` edges; they are the
   critical path. An edge that carries a contract is labelled
   `{type}: {contract-id}@{version}` and matches the Consumes and Produces
   columns of the child-node table.

   **An edge that carries no contract.** A contract is the only thing a
   node builds against before its producer ships. A `hard` edge can carry
   something else: an integration node runs the real components of its
   siblings, and to do so it must know a script name, a port, or the path
   of a module and the names it exports. State each such fact now, before
   either node is planned:

   | The fact | Write it in |
   |----------|-------------|
   | is the providing node's own choice about its own surface (the name of its script, the path and the exports of its module, its port), and a sibling only reads it | a decision `D{n}` in the providing child's file |
   | constrains how more than one node is built (one origin for two packages, a shared layout), or must outlive the node that provides it | an ADR, proposed as step 6 says |

   The entry is concrete: the name, the path, the exported names and what
   each reports, the port, the script and what it does. "The web app
   exposes an API client" is not enough. "`web/src/api.ts` exports
   `signIn(username, password)` and `fetchProfile(token)`, takes a base
   URL, and reports a failure by the `code` of `login-api@v1`" is. The edge
   label says what the edge carries and names the entry:
   `hard: the web app's API client (acme.web D4)`.

   This applies to an edge of type `hard` only: what an edge of type
   `contract`, `event` or `shared-model` carries is a contract. If the
   consumer tests against the thing with fixtures, or could be built in
   parallel against it, the thing is an interface and gets a contract
   (step 3). A decision is for what the consumer only needs to find and
   run. A fact that surfaces after the decomposition is added the same
   way, by a Touch on the providing node or by `hsdd-adr`.
5. **Decide recursion per child.** Mark each child `internal` (recurse later) or
   `leaf-parent` (ready for `hsdd-phase-plan`). Write the kind in the child's
   own file and in the Kind column of the parent's child-node table.
6. **Record cross-cutting decisions as ADRs.** When a decision spans more than one
   node or must outlive its node, propose an `ADR-{nnn}` and let the human accept
   or edit it. Once accepted, hand off to `hsdd-adr`, which writes it as
   `hsdd/adr/{nnn}-{title}.md` (frontmatter + Decision + Consequences) and sets
   `Governed by: [ADR-NNN]` on each affected node and contract. This skill
   writes no `Governed by` line for an ADR that has no file. Do NOT leave an
   ADR as inline prose in the node spec: the registry and `hsdd-config` resolve
   ADRs by file. Keep ADRs few; node-local choices stay as `D{n}` in the node spec.
   A node's own choice about its own surface, which a sibling only reads
   over a `hard` edge, stays a `D{n}` in that node's spec (step 4).
7. **Write one spec file per node.** The decomposed parent's spec goes to
   `hsdd/spec/{node-id}.md`, and every child — internal or leaf-parent —
   gets its own `hsdd/spec/{child-id}.md` at decomposition time. The parent
   document lists each child in its child-node table and does not copy the
   child's header block; the child's file is the authoritative node spec:
   `hsdd-phase-plan` appends the phase plan to it, and a later `hsdd-spec`
   run decomposes it in place. Follow the standalone-file heading rule in
   every file (one `#` title, `##` sections, no repeated `###` title).
   Include a Mermaid dependency diagram in the parent, in the form that
   "The diagram of `## Dependencies`" below gives. If `mermaid-pastel-style`
   is installed, follow it for what that form leaves open.
8. **Seed conventions.** At the root, create `hsdd/conventions.md` from the
   bundled template (`templates/conventions.md`): default layout, id scheme,
   companion-skill recommendation. The template's coding method is
   `vanilla`; write another only when the person or a source names it.
   (`hsdd-adopt` seeds it from the same template when adoption creates the
   tree.) At deeper levels, refresh it
   only for genuinely new conventions (layout, naming, protocol); contracts
   are indexed by the generated `hsdd/contract/INDEX.md`, never listed
   here. When the tree starts with some code, the seeded file also takes
   the `**Tree start:**` line (next section).

## A Tree That Starts With Some Code

This section applies in one case only: the root spec is being written for
the first time, and the input says that the repository already holds code
that stays. The input is the person's prompt, or an owner fact of an
unattended run. Never infer the case from the files you find, and add no
question about it. It is meant for a small share of the work. A system that
runs in production, or one whose shape should decide the tree, is adopted
with `hsdd-adopt`.

**The decomposition is unchanged.** Run steps 1 to 6 from the sources. The
existing code does not choose the axis or the nodes. Map it after the
children are chosen, and never create, merge or split a child so that a
path fits it.

**The tree start.** When you seed `hsdd/conventions.md` (step 8), write
this line and this paragraph under `## Phase design`, after the paragraph
on the ordering policy:

```markdown
**Tree start:** shop@4f2a9c1

The repository held code at this commit when the tree was first written.
Each node that owns some of that code names it in a decision titled
`Existing code`. The first plan of such a leaf-parent opens with one retro
phase that records it.
```

`{repo}` is the name of the implementation repository: the last path
segment of its `origin` remote, or the name of its directory when it has no
remote. `{sha}` is the commit that the person names. When the person names none, it is the head
of the repository's main line now: read it with `git rev-parse`, at least
seven characters, never typed from memory. Under the standalone-spec-repo
profile the line names one `{repo}@{sha}` for each implementation
repository that holds existing code, separated by commas. The line is
written once and never moved.

**The `Existing code` entry.** A node that owns existing code carries one
entry in `## Decisions`, titled `Existing code`, with the next free number
of its node. A node that owns none has no entry.

In a parent, the root included, the entry maps each existing path to the
child that owns it:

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
  folder is called. The names in these examples are examples.
- A path is as fine as the split needs. When two children share a
  directory, name its files.
- A `no node` path (a workspace list, a CI script) may be edited by a phase
  of any node whose work needs it. The phase names the path in its Scope.
- The child is a direct child. A parent further down maps only the paths
  that its parent's entry gave it, to its own children.

In a leaf-parent, the entry names the paths and the merge requests or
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
`hsdd-phase-plan` read it. It is not a contract: the contract states what
the interface must answer, from the sources, and a phase closes the
difference. What the sources ask goes in the Overview, as for any node.

`hsdd-phase-plan` reads the leaf-parent's entry and opens the node's first
plan with one retro phase. This skill plans no phase.

## Promotion Mode (an as-built node gets its first change)

Promotion is the recurring operation that turns an adopted stub into a
governed node, one node at a time, when a change actually lands on it
(`hsdd-intake` hands it here). It recurs for the life of the system.

1. Take the node's `## Observed surface` as a **primary source** alongside
   the change request; both go into the promoted spec's `Sources`.
2. Decompose it as this skill always does: children or phases, contracts by
   id, the typed DAG. The adopted `v0` contracts on its seams stay `v0`;
   only a genuine redesign bumps one, through `hsdd-contract`.
3. **Stop for the human's confirmation** before the promoted spec is
   authoritative, the same shape as the "who builds what?" stop. Show the
   as-built header, the proposed decomposition and every `unknown:` line
   the decomposition resolves or leaves open.
   The question is always this one: "Promote `{node}` from as-built to
   governed with this decomposition?"
4. After confirmation, set `- **Adopted:** promoted`. **Keep the
   `## Observed surface` section** as provenance; never delete it.
5. Promotion happens once and is shared: a second change needing the same
   node consumes the promoted spec; it never re-promotes.

The confirmation stop keeps the validated fraction at 100%: a node spec is
only generated when someone is about to work on it and therefore reads it.

## Graft Mode (adding a child to an already-decomposed node)

When a change needs a node that does not exist, graft it onto the existing
parent; never start a second tree, and never give a change request a spec
of its own. Rules:

- Existing children's ids are stable; the new child takes the next slug.
- The parent's child-node table and its dependency diagram gain the new
  node, and so do its embedded child blocks in a parent that has them;
  nothing else in the parent is rewritten.
- The new child joins its wave in the parent's order of work, in a parent
  that states the order as waves. The new row has the columns that the
  table has, and the new node has the color of its Kind in a diagram that
  colors its nodes by Kind.
- An edge of the new child that carries no contract names its decision or
  its ADR, as step 4 says. When an existing sibling provides the fact, a
  Touch on that sibling adds the decision; the graft does not edit the
  sibling's file.
- The new child's `Sources` names the change request that caused it.
- Any contract the new child consumes from a sibling goes through the normal
  `request` path at phase planning and the governance freeze; grafting does
  not bypass it.

## Retiring a Node

Features get deleted. A retired node takes `- **Status:** retired` in its
own spec, and in the parent's embedded block of it when the parent has one.
Its row in the parent's child-node table stays, so that the id still
resolves.
The file is **kept in place** so ids stay resolvable for history; `hsdd-checkpoint` excludes it
from the atlas's active view. Contracts the node solely produced go to
`retired` through `hsdd-reconcile`, where the live-consumer rule applies
(a version with a remaining consumer is a checkpoint finding, not a
retirement). Never delete the spec file, and never reuse its id.

## Touch and Citation Touch

**Touch.** Invoked as `touch {node}: {reason}`, change only what the
invocation and the routed items name, in the node's own file and, when named,
the parent's copy of its lines: its row of the child-node table, the labels
of its edges, and its embedded child block in a parent that has one. Never
edit the node's `## Phase Plan`, except under the Citation touch paragraph;
keep every id, the heading rule and the section order; record each change as
a decision.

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

On the root, a citation touch that moves a source document also moves the
path of its entry in `## Sources` and brings the entry's Defines line up to
the ids that the new version defines.

## Dependency Types

| Type | Meaning | Consumer can start before producer ships? |
|------|---------|--------------------------------------------|
| hard | needs the producer's real output | no, producer first |
| contract | builds against the interface with mocks/fixtures | yes, once contract is stable |
| event | loose async coupling via emitted events | yes, against the event schema |
| shared-model | shares a value type (Money, Address) | yes, once the type exists |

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

## Node Spec Template

```markdown
### {node-id}: {Node Name}

- **Kind:** internal | leaf-parent
- **Purpose:** one coherent responsibility
- **Team:** {name}
- **Owns:** ...
- **Does not own:** ...
- **Consumes:** [contract-id@version, ...], or "none"
- **Produces:** [contract-id@version, ...], or "none"
- **Governed by:** [ADR-NNN, ...]            (omit when empty)
- **Sources:** [path-or-url (§section), ...], or "none"
- **Decomposes into:** child node ids, OR "phases (see hsdd-phase-plan)"
- **Isolation strategy:** how to build/test this node using only consumed contracts
```

**Kind field.** The value is `internal` or `leaf-parent`. The root of the
tree adds `(root)` after it: `- **Kind:** internal (root)`, or
`- **Kind:** leaf-parent (root)` when the whole tree is one leaf-parent. No
other node carries the suffix. A root that was written without the suffix
is still valid.

**Team field.** The durable answer to "who builds what?" (the axis
question). Record it when known. Under `**Teams:** multi-team` in
conventions, every node whose owning team differs from its parent's carries
it; under `single-team` it may be omitted everywhere. A node whose children
belong to more than one team carries no `Team` line: the Team column of its
child-node table states the teams, and each child of such a node carries
the line. An integration node
names exactly one owning team. `- **Adopted:** as-built` is written by `hsdd-adopt`; this skill writes
`promoted` in promotion mode (below) and never writes `as-built`.

**Status field.** An active node has no Status line. A retired node adds
`- **Status:** retired` directly after its Sources line (see Retiring a
Node). Template lines carry no trailing comments; never copy guidance text
into a spec's field values.

**Adopted field.** A greenfield node has no Adopted line. An adopted node
carries `- **Adopted:** as-built` (written by `hsdd-adopt`) or, after
promotion, `- **Adopted:** promoted` (written by this skill's promotion
mode), directly after its Sources line and before any Status line.

**Sources field.** Required whenever the root spec has a `## Sources`
section; omit it entirely only in a project with no source documents. List
only the sources (or named sections) that govern this node — the field is
context the next skill will read, not a bibliography.

**Field values.** **Purpose is one sentence** of at most 25 words: what the
node does for whoever uses it. `Owns` and `Does not own` are lists of noun
phrases separated by commas. `Isolation strategy` is one or two sentences;
when it needs more, write it as a nested list under the field, one rule per
item, each item on one line of the file. `Governed by` stands directly
after `Produces`, where the template has it. Detail that does not fit a
field goes to the Overview.

**Sections of a node spec document,** in this order after the field block.
Write a section only when its last column holds:

| Section | Holds | Written when |
|---------|-------|--------------|
| `## Overview` | A list of labelled items with no paragraph before it (shape below). | always |
| `## Decomposition strategy` | The split that was chosen, the split that was rejected, and the reason, in at most three sentences. | only when the split is not one child per team or deploy target that the sources name, or when a second split was considered |
| `## Child nodes` | One table with a row per child: Node, Kind, Team, Purpose, Consumes, Produces, Spec file. | the node is internal |
| `## Dependencies` | The Mermaid diagram, each edge labelled with its type and what it carries, the parent drawn as a frame and each child colored as below. Then the order of work as a list, one item per wave: which nodes run in parallel and which wait. | the node is internal |
| `## Decisions` | Proposed ADRs by id, and node-local `D{n}` entries. A `D{n}` entry states its rule in full, with any text it takes from a source document: `hsdd-config` copies the entry into phase contexts, which do not carry the sources. | any exist |
| `## Open questions` | The table and detail subsections (format below). | any exist |
| `## Observed surface` | What the extractor saw. `hsdd-adopt` writes it, and promotion keeps it. | the node is adopted |
| `## Phase Plan` | The plan that `hsdd-phase-plan` writes. Its last subsection is the phase dependency graph. | the node is a leaf-parent that has been planned |
| `## Governance updates (pending reconcile)` | The pending section that `hsdd-phase-plan` writes. | with the plan |
| `## Sources` | The source inventory of step 1. It is the last section. | at the root, when the input has source documents |

A split that follows the teams or deploy targets the sources name needs no
explanation: the child-node table already states it. An integration node
needs none either.

**A parent states each fact about its children once.** It holds no copy of
a child's field block, no edge table and no contract matrix. The child-node
table and the diagram state the edges, the child's own file holds its field
block, and `hsdd/contract/INDEX.md` lists each contract with its producer
and its consumers. The table's Kind, Team, Purpose, Consumes and Produces
columns are the one copy that stays: a reviewer reads the split from the
table. `hsdd-reconcile` keeps Consumes and Produces equal to the child's
field block, and a touch that changes a child's Team or Purpose changes the
row with it. Under `**Teams:** single-team` the Team column is left out. A
parent written before this rule keeps the sections it has: keep them true
when you touch it, add none of them to it or to a new parent, and never
convert it to the new shape.

**The Kind column.** It stands directly after Node and holds the child's
Kind as the child's own file states it: `internal` or `leaf-parent`. A run
that changes a child's Kind changes the cell and the child's color in the
diagram in the same run. A table that was written without the column keeps
its columns, and a new row follows the columns that the table has. The
column is added by `touch {parent}: add the Kind column`.

**The diagram of `## Dependencies`.** The parent is the frame around its
children, and a color states what each box is:

- The parent is a `subgraph` whose label is the parent's id. It is a box
  with a dashed blue line and no fill, and every child stands inside it.
  Its first line repeats the direction of the flowchart, because Mermaid
  otherwise draws the inside of a frame from top to bottom.
- Each child is a node inside the frame, labelled with its id. A child of
  Kind `internal` has the class `internal`, which is purple. A child of
  Kind `leaf-parent` has the class `leafParent`, which is green.
- Each edge joins two children and carries its label.

Write the two `classDef` lines and the `style` line as they stand below.
They replace a `style` line per node. Write both `classDef` lines even when
one of the two classes has no child.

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

**The order of work.** It stands directly after the diagram, as a list of
waves. A wave is a set of children that are built at the same time. The
waves are numbered from 0:

- Wave 0 holds every child that has no `hard` edge from a sibling.
- A child that has a `hard` edge from a sibling is in the wave after the
  last wave of the siblings it waits for.
- An edge of type `contract`, `event` or `shared-model` moves no child to a
  later wave, because the consumer is built against the contract.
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

An item with a reason of its own:
"- **Wave 2:** acme.reports. It is last because OQ3 is open."

A list that was written with other labels keeps them.

**Entries of `## Decisions`.** A node decision is
`- **D{n}: {Title}.** {the rule, in full}`. A rule with several parts is a
nested list under the entry. An ADR that this node proposes
and that has no file yet is one entry: the id, a title, and one or two
sentences on what must be decided and why it spans more than one node.
When the owner has already decided it, the first sentence states the
decision. When `hsdd-adr` writes the ADR's file, it reduces that entry to the id and
the title: `- **ADR-001: Session model.**` The decision, its status and
what it affects are then stated in the ADR file and nowhere in the node
spec. The entry stays as the node's list of the decisions it proposed.

**Where a rule lives: the Overview or a decision.** A rule about what the
node does is stated in one of the two sections. Test it: would the rule
exist if the node had made no choice?

- **Yes: the Overview.** The rule is behaviour that a source requires of
  the node. State it as a full sentence and name the source id: "If
  `POST /api/login` answers 401, Login shows 'Incorrect username or
  password.' (AC-1.2)".
- **No: a decision `D{n}`.** The rule is a choice that the sources leave
  open, or one that the node settled among alternatives: a stack that no
  source fixes, where a value is stored, an answer to a case that the PRD
  does not state.

One kind of rule goes in neither section. What an interface answers (a
status, a field and its type, an error code) is stated by its contract. When
such a fact is settled during decomposition, write no `D{n}` for it: name
it in your report as a fact for `hsdd-contract`.

A phase cites a decision by its id, and the phase context then carries the
decision's text. The phase context does not carry the Overview, so a phase
states an Overview rule in its own Scope item, with the source id. Do not
thin an Overview by moving required behaviour into decisions, and do not
write a decision for behaviour that a source already fixes.

**Shape of the Overview.** The Overview is a list of labelled items. No
paragraph comes before the list. At the root the labels are Primary flows,
Hard constraints, Success criteria and Assumptions. In any other node you
choose the labels that fit, for example Screens, Rules and Limits. Leave
out a label that has nothing to say. A flow is
named with the id of its user story and is not described again: the source
document and the child node that owns it hold the detail. The list is at
most about 150 words at the root and about 120 words in any other node.
When a node has more rules that a source requires than the count allows,
keep the rules and shorten the other items.

```markdown
## Overview

- **Primary flows:** A customer fills a cart (US-1), pays for it (US-2) and
  gets a receipt by email (US-3).
- **Hard constraints:**
  - No stored card data.
  - Exactly one payment provider.
  - Prices in one currency.
- **Success criteria:** A customer pays within 2 minutes of opening the cart.
- **Assumptions:** The catalog does not change during a checkout.
```

**`## Sources` ends the root.** It is the one place that says which
document defines a source id, so no node spec, ADR or contract carries a
list of references. A node below the root has no `## Sources` section: its
`Sources` field names the documents that govern it.

**Headings in a standalone node spec file:** one `#` title (`# {node-id}:
{Node Name}`), `##` for document sections; do not repeat the title as an
inner `###` heading. The `###` heading of the template above appears only
in a parent that was written with embedded child blocks.

**Rendering rule.** Field blocks are bullet lists, never bare `**Field:**
value` lines relying on soft line breaks; empty contract lists render
"none", not `[]`.

## Open Questions (OQ)

Decomposition surfaces questions nobody can answer yet. They are governance,
not margin notes — every spec carries a `## Open questions` section when any
exist (omit the section only when there are none):

- **Minting.** The root spec mints `OQ{n}`; node specs mint
  `OQ-{prefix}{n}`, prefixes declared in `conventions.md`. IDs are stable —
  never renumbered, never reused. Resolved entries keep their table row and
  detail subsection as audit trail; never delete them.
- **One definition home.** An OQ is defined exactly once, in the spec that
  owns the decision — the root for cross-cutting questions, the closest
  owning node otherwise. A child needing a local view mints its own ID
  marked `[inherits OQ{n}]`. Every other artifact — contracts, ADRs, phase
  plans, management documents — cites the ID only.
- **Format,** in the owning spec: a summary table
  `| ID | Question | Status | Waits on | Affects |`, then one
  `### {ID}: {title}` detail subsection per entry, with a colon, as a node,
  a phase and an ADR are headed, so `grep {ID}` lands on the definition. An
  existing heading in another form stays.
- **Status vocabulary:** `OPEN` · `PARTIAL` (residual named under *Waits
  on*) · `RESOLVED (date)` (row points at where the decision landed — an
  ADR, a contract, a spec `D{n}`). `ext:` under *Waits on* marks an
  external party.
- **Marking a question resolved.** The row's Status becomes
  `RESOLVED (date)`, its Waits on cell names the artifact that holds the
  answer, and the detail subsection gains one paragraph that opens
  "Resolved on {date}" and says who decided and where the answer is. The
  answer itself is stated in the artifact only. The skill that lands the
  answer makes this edit: `hsdd-adr` for an ADR, `hsdd-contract` for a
  contract, this skill for a `D{n}`.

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
| "Who builds what?" when no owner fact or `**Teams:**` line answers it | return; when `axis` is not in the run's stop set, decide (the rule "ownership stated by the human" gives way) | `axis` |
| A decomposition-changing unknown: two defensible shapes, nothing gives one a stated reason to lead (this covers the skill's one clarifying question) | return | `shape` |
| Promotion confirmation | return | `promotion` |
| Accepting a proposed ADR, the ordering policy, the coding method, teams mode, a decomposition the sources imply | decide | `judgement` when a careful engineer would ask |
| Resolving an open question; a resolution that changes a read-only source sets `would_upstream` | decide | `judgement` or `upstream` |
| A fact that a sibling needs over an edge with no contract (a script name, a port, a module's path and exports) and that no source states | decide | `judgement` when a careful engineer would ask |

Promotion mode's confirmation stop asks one fixed question, "Promote `{node}`
from as-built to governed with this decomposition?", which an unattended run
returns verbatim. The gate "informative only, not decomposed" is matched on
its words, whatever separator the project's prose rules put between them.

## Quality Gates

- [ ] The spec stays high-level; it is not an implementation plan.
- [ ] Every node has explicit consumed/produced contract ids.
- [ ] Every node is testable in isolation (fixtures, mocks, schemas).
- [ ] Every dependency edge is typed; the order of work follows the
      diagram as a list of waves, numbered from 0.
- [ ] Each child is marked internal or leaf-parent in its own file and in
      the Kind column of the parent's child-node table; the root's Kind
      ends with `(root)`.
- [ ] In the diagram the parent is the dashed frame with no fill, each
      internal child is purple and each leaf-parent child is green.
- [ ] Every edge of the diagram that carries a contract matches the Consumes
      and Produces columns of the child-node table.
- [ ] Every edge that carries no contract says in its label what it carries
      and names the decision or the ADR that states it.
- [ ] A new parent holds no copy of a child's field block, no edge table and
      no contract matrix.
- [ ] `## Sources` is the last section of the root, and each source names
      the ids it defines.
- [ ] `conventions.md` exists/updated at the root.
- [ ] A tree that starts with some code: the conventions carry the
      `**Tree start:**` line, every path that the commit tracks is mapped
      once in the root's `Existing code` entry, to one child or to
      `no node` with a reason, and no child was shaped to fit a path.
- [ ] The decomposition axis at each level matches ownership stated by the
      human, not assumed — no node is owned by two teams.
- [ ] Every child node has its own `hsdd/spec/{child-id}.md` file.
- [ ] Every input source appears in the Sources of at least one node, or is
      marked in the root `## Sources` as "informative only, not decomposed",
      with a reason.
- [ ] No node's Sources lists a document that does not govern it.
- [ ] Field blocks are bullet lists and empty lists say "none".
- [ ] The text follows Writing for the Reader: each fact once, facts as short
      labelled items, behaviour as full sentences, the project's own words
      introduced, and ids bare.
- [ ] Every open question is defined once, in its owning spec, with a table
      row and a `### {ID}: {title}` detail subsection; child views carry
      `[inherits …]`; no cited ID lacks a definition.
- [ ] OQ prefixes used by node specs are declared in `conventions.md`.
- [ ] Under `multi-team`, every node whose team differs from its parent's
      carries `- **Team:**`, and so does every child of a parent that
      carries none; no node is owned by two teams.
- [ ] Where children exchange contracts, an integration node exists or the
      decision not to add one is stated in the parent (one line).
- [ ] A graft kept every existing child id and touched only the new child's
      file, the parent's child-node table and the parent's diagram (and its
      embedded child blocks, in a parent that has them).
- [ ] A retired node's file is kept; its contracts' retirement went through
      `hsdd-reconcile`.
- [ ] Promotion: the human confirmed before `- **Adopted:** promoted` was
      written; `## Observed surface` kept; `v0` contracts unchanged unless
      redesigned.

## Anti-Rationalization

| Thought | Reality |
|---------|---------|
| "One big spec is simpler" | One big spec stops scaling at the context window. The tree lets only leaves drive code. |
| "I'll define contracts inline" | Inline contracts leak internals and block mock testing. Name ids; author bodies in hsdd-contract. |
| "All edges are just dependencies" | Untyped edges hide parallelism. Type every edge. |
| "This node is obviously a leaf" | Decide it explicitly. A wrong leaf-parent produces phases that overflow the review window. |
| "I'll add the dependency graph later" | Without the graph, phases are assumed sequential and parallel teams stall. |
| "I'll write the ADR as a section here" | Inline ADRs are invisible to the registry and hsdd-config. Materialize them as files via hsdd-adr. |
| "Auth end-to-end is one coherent capability" | Coherent for whom? If backend and frontend are different owners, the node has two owners and no isolation. Split at the ownership boundary; the capability comes back as a node pair joined by a contract. |
| "The axis is defensible either way, I'll pick a safe default" | Defensible-either-way is the definition of a decomposition-changing unknown. A flag at the bottom of a finished-looking tree does not get read. Ask and stop. |
| "The spec captures everything important from the RFC" | The spec is a summary; summaries thin at every level. Downstream skills read only the spec's closure — if the RFC is not in Sources, its details are unreachable, not just unmentioned. |
| "Some code exists, so the tree should follow its folders" | The tree follows the sources and the owners. The existing code is mapped onto the children afterwards, in the `Existing code` entry. A tree that must fit its code is an adoption. |
| "I'll reference OQ-B3; the reader will know what I mean" | An ID with no definition home is a phantom — ungreppable, unresolvable, unbudgetable. Mint it in the owning spec first, then cite it. |
