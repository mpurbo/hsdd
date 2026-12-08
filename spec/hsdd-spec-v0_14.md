# HSDD: Hierarchical Spec-Driven Development (v0.14 delta: documents an engineer can read)

> Delta specification. It changes how the skills that author a document for
> people write it. `hsdd-spec`, `hsdd-phase-plan`, `hsdd-adr`,
> `hsdd-contract` and `hsdd-adopt` write for a named reader under six rules,
> and the node spec, the phase record, the ADR and the contract change shape
> so that each fact is stated once. It adds one rule of method: what a node
> needs from a sibling without a contract is stated before either node is
> planned. No existing artifact is rewritten, and no script changes its
> behaviour. Read it against v0.10.2, v0.11.0, v0.12.0 and v0.13.1; only the
> changes are stated here. Everything in those documents not touched below
> still stands.

**Version:** 0.14.0
**Status:** For review
**Date:** 2026-12-08
**Owner:** Purbo Mohamad
**Drafted from:** the reviews that the owner passed on 2026-12-07, written by
engineers who read the generated documents of the third tutorial; the
owner's rulings of 2026-12-07 and 2026-12-08; three samples of the first
tutorial's planning, written with the changed skills (chapter 15); and the
gaps that the agents of those samples reported in the skills. No project
has used the changed skills, and the reviewers have not read the third
sample; chapter 16 marks every decision accordingly. This document,
v0.10.2, v0.11.0, v0.12.0 and v0.13.1 are the whole input for implementing
the release.
**Supersedes (in part):** v0.10.0 §2.1, §2.5 and §14.5 (field values; the
Team field of a parent), §2.6 (the form and the place of the root's Sources
section), §2.7 (a parent embeds each child's header block), §3.1 (the
template text of the Versioning and Validation sections; what a node may
know about another), §3.4 (the shape of an example payload; who changes the
schema and the fixtures), §3.5 (where the current version is named), §4.1 (a
decision that a sibling reads), §4.2 (the shape of an ADR's sections), §4.3
(the link gate), §4.4 (the heading of an open question's detail subsection;
who marks a row resolved), §6.1 (the adopted parent), §7.1 (the phase
record's Scope, Size estimate and Dependencies), §7.2 (the word for a task;
the line on two phases kept separate), §7.4 (a plan of one phase), §7.5 (the
summary table's ids; the heading of the graph), §7.6 (what a Scope repeats),
§8.2 (the `needs from` note; the stamp), §8.3 (what a planner reads of a
sibling), §8.4 (the targets of the version ripple; what an amend writes),
§9.7 (the `## Node` heading; Source lines; a sibling's decision), §9.8
(constraints 4, 8 and 11), §11.4 (what a graft adds to the parent), §14.2
(the conventions template), §15.1 (rows added), §15.3 (the changes of §14.2
here), chapter 18 (rows added; one row reworded) and chapter 19 (terms
added); v0.11.0 §7.1 and §12.4 (the Defines line in a citation touch), §7.3
(the purpose stated for one write set), §7.6 (`source_separator`), §12.1
(rows added to four unattended tables; the Touch paragraph), §12.5 (two
places that kept the em dash), appendix C.2a (one row) and appendix C.3 (the
texts of `root-spec`, `mid-level-spec`, `graft`, `citation-touch` and
`phase-plan`); v0.13.0 chapter 8 (lines added to the conventions template).
All other provisions are unchanged.

---

## 1. What 0.14 Changes and Why

### 1.1 The problem

The people who review a generated spec, ADR, contract or phase plan are
engineers who break work into tickets by hand. Many of them read English as
a second language. They reported five defects:

- statements of the obvious, such as a "Decomposition axis" section for a
  split that follows the teams;
- words of the method in the text ("axis", "Where it sits");
- compressed sentences ("no token shows Login, a token shows Home");
- references with no place ("see D5");
- a phase's Scope written as one block.

Two causes sit behind them. The skills said what a document must contain
and never said who reads it, so an agent wrote for a reader who already
knew the method and the sources. And the templates asked for one fact in
several places: a parent spec carried each child's field block, a
child-node table, an edge table and a contract matrix, all stating the same
edges.

A first set of rules asked only for clarity. The documents became clear and
three times as long (§15.1), and a long document is not read either. The
rules of this release therefore fix both: who the reader is and how a
sentence is written, and where each fact is stated so that it is stated
once.

Shorter documents exposed one more defect. The plans of sibling nodes
stopped agreeing on small facts that no contract carries: a script name, a
base URL, the names a module reports its results by (§15.3). The old, long
Scopes had hidden this by repeating such facts in both plans. Reconcile may
report such a gap and may not edit a plan to close it, so the fact must
exist before planning starts.

### 1.2 What this release changes

- **Writing for the Reader** (chapter 3): one section, word for word the
  same in five skills, that names the reader and gives six rules. Each of
  the five gates on it.
- **The node spec document** (chapter 4): a fixed order of sections, an
  Overview that is a list of labelled items, a test for whether a rule
  belongs in the Overview or in a decision, and a root `## Sources` that
  names the ids each source defines.
- **The parent** (§4.5): one child-node table and one `## Dependencies`
  section. A new parent holds no copy of a child's field block, no edge
  table and no contract matrix.
- **What a node needs from a sibling** (chapter 5): a fact that an edge
  carries without a contract is written in a decision of the node that
  provides it, or in an ADR, before either node is planned.
- **The phase plan** (chapter 6): a Scope is a short list of deliverables;
  the rules for the first phase, for Dependencies and for the summary table
  are stated so that a plan of one phase and a dependency on another node
  both fit.
- **The ADR and the contract** (chapters 7 and 8): the shape of each
  section, and a `## Validation` that states the shape of an example
  payload and how a test replays it.
- **The phase context** (chapter 9): the heading `## Node`, one Source line
  per source document, a sibling's decision inlined when the phase cites
  it, and the readings that each context writer had to be told.
- **Reconcile, adoption and unattended runs** (chapters 10 to 12) follow
  the new shapes.

### 1.3 What it does not change

- **The skill count.** Thirteen skills.
- **Script behaviour.** No script reads or writes differently. Two files of
  `hsdd-auto` change the words of text that they print (§12.3). The plan
  extractor, the field-block readers, the sweep, the seal and the unattended
  tree reader already read both the old and the new shapes (§14.1).
- **Existing artifacts.** Nothing is rewritten. A document written before
  this release keeps its sections, and the skills keep them true when they
  touch it (§4.9).
- **Field names and the wire formats.** The node header, the phase record,
  the contract and ADR front matter, and the pending-governance entries
  keep every field and every entry type. §14.2 lists the three changes to a
  frozen format and says why each is safe.
- **The core invariant (v0.10.0 §1.3)**, the governance freeze, and the
  isolation of sibling plans. A planner still never opens another node's
  `## Phase Plan` (§5.3).
- **The contract as the default seam.** Anything a consumer builds against
  before its producer ships is a contract. The decision of chapter 5 covers
  only what an edge carries without one.
- **The rules of the phase context (v0.10.0 §9.7).** It stays a selection
  of verbatim excerpts, complete and self-contained. It is configuration
  for the coding agent, and its readability is not a goal of this release.
- **`hsdd-intake`, `hsdd-checkpoint`, `hsdd-milestone`, `hsdd-seal` and
  `hsdd-summary`.** Their documents wait for a complaint (§16.2).

### 1.4 Versions

v0.14.0 follows v0.13.1 as a minor release: templates change shape, and no
existing artifact is rewritten. The v1.0 release criterion (v0.10.0 chapter
17) is unchanged.

### 1.5 How to read this document

Chapters 2 to 14 are normative. Chapter 15 is the evidence the design rests
on and is informative. Chapter 16 states the decisions and what is
deferred, chapter 17 the acceptance criteria. **Must** and **never** are
requirements; **should** is a default. A section number without a version
prefix refers to this document; "v0.10.0 §n" reads that section's 0.10.2
text, "v0.11.0 §n" reads v0.11.0, "v0.12.0 §n" reads v0.12.0, and
"v0.13.0 §n" reads that section's 0.13.1 text.

---

## 2. Vocabulary

- **Reader.** The engineer who reviews an authored document before anything
  is built from it (§3.2). The coding agent is the second reader and is not
  the one the text is written for.
- **Authored document.** A node spec with its phase plan, an ADR or a
  contract: a document that an agent writes in its own sentences and a
  person reviews. A phase context is not one (chapter 9).
- **Property.** Something the system has, lacks or is limited to. It may be
  written as a fragment: "No database."
- **Behaviour.** Something acts, or a result depends on a condition. It is
  written as a full sentence that names who acts and on what condition.
- **Project word.** A word that gets its meaning from the project ("the
  session token"). It is introduced on its first use. A general word
  (database, endpoint) is not.
- **Labelled item.** A list item that opens with a bold label and a colon:
  `- **Hard constraints:** ...`.
- **Source id.** An id that a source document defines: a user story, an
  acceptance criterion, a section number (`US-1`, `AC-2.3`, `RFC §4`).
- **Child-node table.** The one table of a parent spec that lists its
  children (§4.5).
- **Embedded child block.** A copy of a child's field block under a `###`
  heading inside its parent's spec, as v0.10.0 §2.7 required. A parent
  written from this release on has none.
- **Sibling need.** A fact that one node relies on from a sibling and that
  no contract states: a script name, a port, the path and the exported
  names of a module (chapter 5).
- **Example payload.** A fixture of a contract of kind `api` or `event`:
  one file for one case of the interface (§8.3).
- **Allowed repetition.** One of the places where a fact is stated a second
  time on purpose (§3.4).

---

## 3. Writing for the Reader

### 3.1 Which skills carry it

`hsdd-spec`, `hsdd-phase-plan`, `hsdd-adr`, `hsdd-contract` and
`hsdd-adopt` each carry the section `## Writing for the Reader`, with the
text of §3.2 word for word. No harness that HSDD installs on resolves an
include between skills, so the copies stay inline and a test holds them
equal (§17.1). The section stands directly before `## Node Spec Template`,
`## Phase Summary Table`, `## Numbering and Filename`,
`## Provisional Phase Ids and the Writer Rule` and, in `hsdd-adopt`, the
section on the Observed surface.

### 3.2 The text

The block below is the section, heading included. A skill carries it without
any change.

````markdown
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
````

### 3.3 The gate

Each of the five skills carries this item in its quality gates (in
`hsdd-phase-plan`, in its Phase Design Checklist):

```markdown
- [ ] The text follows Writing for the Reader: each fact once, facts as short
      labelled items, behaviour as full sentences, the project's own words
      introduced, and ids bare.
```

### 3.4 Allowed repetitions

The first rule is a hard rule. These are the only places where a fact is
stated a second time, and each exists for a named reason:

| Where | What is repeated | Why |
|-------|------------------|-----|
| The child-node table (§4.5) | A child's Team, Purpose, Consumes and Produces | A reviewer reads the split from one table. `hsdd-reconcile`'s ripple keeps Consumes and Produces equal to the child's field block, and a touch that changes a child's Team or Purpose changes the row with it. |
| An edge label of the parent's diagram (§4.5) | The contract id that the table's Consumes and Produces columns name | The label says what the edge carries. The edge's type is stated nowhere else. |
| The root's `Sources` field (§4.8) | The paths of the governing sources that `## Sources` describes | The field is what scripts and the next skill read. The section says what each document is. |
| A proposed ADR's entry in a node spec (§4.6) | The ADR's id and title | It is the node's list of the decisions it proposed. |
| A Scope item (§6.2) | A rule that only a source document or the node's Overview states | The phase context carries neither, and a phase must be complete on its own. |
| An ADR's `## Decision` (§7.2) | The introduction of a project word that `## Context` already introduced | Decision and Consequences are copied into a phase context without Context. |
| The phase summary table (v0.10.0 §7.5) | A phase's name, tier, size and dependencies | It is the index of the plan. |

A link by id in both directions (`affects` and `Governed by`, `produced_by`
and `Produces`) and a generated registry are structure, not repetition. So
is a phase context, which is a copy by design. An entry of the pending
section is a message to `hsdd-reconcile` and is gone once it is drained.

The rule counts the documents of the tree. A source document is an input:
a spec that states what a source requires, with the source id, is doing its
work.

### 3.5 Where the rules do not apply

- The phase context and its derivatives (`hsdd-config`): every line is an
  excerpt or fixed text.
- `## Observed surface`, except its `unknown:` lines: the extractor renders
  the rest.
- `hsdd/conventions.md`: a copied template.
- Verification docs, which a coding session writes.
- Management documents, intake records and sweep records (§16.2).
- The user's guide. It follows its own rule, plain words and full
  sentences, and it never describes its reader as someone who reads English
  as a second language.

---

## 4. The Node Spec Document

### 4.1 Field values

The node header (v0.10.0 §2.1) keeps its fields. Their values follow these
rules:

- **Purpose** is one sentence of at most 25 words: what the node does for
  whoever uses it.
- **Owns** and **Does not own** are lists of noun phrases separated by
  commas.
- **Isolation strategy** is one or two sentences. When it needs more, it is
  a nested list under the field, one rule per item, each item on one line
  of the file.
- **Team.** Under `**Teams:** multi-team`, a node whose children belong to
  more than one team carries no `Team` line: the Team column of its
  child-node table states the teams. A child of such a node always carries
  the line. Every other rule of v0.10.0 §14.5 stands.
- **Governed by** stands directly after `Produces`, where the template of
  v0.10.0 §2.1 has it.
- Detail that does not fit a field goes to the Overview.

### 4.2 Sections and their order

A node spec document has these sections, in this order after the field
block. A section is written only when its last column holds.

| Section | Holds | Written when |
|---------|-------|--------------|
| `## Overview` | A list of labelled items with no paragraph before it (§4.3). | always, in a document that `hsdd-spec` writes |
| `## Decomposition strategy` | The split that was chosen, the split that was rejected, and the reason, in at most three sentences. | the split is not one child per team or deploy target that the sources name, or a second split was considered |
| `## Child nodes` | The child-node table (§4.5). | the node is internal |
| `## Dependencies` | The diagram, then the order of work (§4.5). | the node is internal |
| `## Decisions` | ADRs by id, and node decisions `D{n}` (§4.6). | any exist |
| `## Open questions` | The table and the detail subsections (§4.7). | any exist |
| `## Observed surface` | What the extractor saw (v0.10.0 §6.2). | the node is adopted |
| `## Phase Plan` | The plan of chapter 6. Its last subsection is the graph (§6.6). | the node is a leaf-parent that has been planned |
| `## Governance updates (pending reconcile)` | The pending section (v0.10.0 §8.2). | with the plan |
| `## Sources` | The source inventory (§4.8). | at the root, when the input has source documents |

A split that follows the teams or the deploy targets that the sources name
needs no `## Decomposition strategy`: the child-node table already states
it. An integration node needs none either.

### 4.3 The Overview

The Overview is a list of labelled items. No paragraph comes before the
list. At the root the labels are Primary flows, Hard constraints, Success
criteria and Assumptions. In any other node the writer chooses the labels
that fit, for example Screens, Rules and Limits. A label with nothing to
say is left out. A flow is named with the id of its user story and is not
described again: the source document and the child node that owns it hold
the detail. The list is at most about 150 words at the root and about 120
words in any other node. When a node has more rules that a source requires
than the count allows, the rules stay and the other items are shortened.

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

### 4.4 Where a rule lives: the Overview or a decision

A rule about what a node does is stated in one of two sections, by this
test: **would the rule exist if the node had made no choice?**

- **Yes: the Overview.** The rule is behaviour that a source requires of
  the node. The item states it as a full sentence and names the source id:
  "If `POST /api/login` answers 401, Login shows 'Incorrect username or
  password.' (AC-1.2)".
- **No: a decision `D{n}`.** The rule is a choice that the sources leave
  open, or one that the node settled among alternatives: a stack that no
  source fixes, where a value is stored, an answer to a case the PRD does
  not state. The entry
  states its rule in full, with any text it takes from a source document,
  because `hsdd-config` copies the entry into phase contexts, which do not
  carry the sources.

One kind of rule goes in neither section. What an interface answers (a
status, a field and its type, an error code) is stated by its contract
(v0.10.0 §3.1). When such a fact is settled during decomposition,
`hsdd-spec` writes no `D{n}` for it and names it in its report as a fact
for `hsdd-contract`.

A phase reaches the two differently. It cites a decision by its id, and the
phase context then carries the decision's text. It states an Overview rule
in its own Scope item with the source id (§6.2), because the phase context
does not carry the Overview. An Overview is therefore not thinned by moving
required behaviour into decisions, and a decision is not written for
behaviour that a source already fixes.

### 4.5 The parent: one table and one Dependencies section

**A parent states each fact about its children once.** A parent written
from this release on has:

- `## Child nodes`: one table with a row per child and the columns Node,
  Team, Purpose, Consumes, Produces and Spec file. Under
  `**Teams:** single-team` the Team column is left out. A child's Kind is
  in the child's own file only.
- `## Dependencies`: the Mermaid diagram, each edge labelled with its type
  (v0.10.0 §3.2) and what it carries, then the order of work as a list,
  one item per lane: which nodes run in parallel and which wait.

It holds no copy of a child's field block, no edge table and no contract
matrix. The table and the diagram state the edges, the child's own file
holds its field block, and `hsdd/contract/INDEX.md` lists each contract
with its producer and its consumers.

An edge that carries a contract is labelled `{type}: {contract-id}@{version}`
and matches the Consumes and Produces columns. An edge that carries no
contract says in its label what it carries and names the decision or the
ADR that states it (§5.1): `hard: the web app's API client (acme.web D4)`.

Graft mode (v0.10.0 §11.4) adds the new child to the table and the diagram.
Retirement (v0.10.0 §11.6) marks the child's own file and, in a parent
that has one, its embedded child block. The parent's row stays, so that the
id still resolves, and the atlas shows which nodes are active.

### 4.6 Decisions

`## Decisions` holds node decisions and, in the node that proposed them,
ADRs.

- A node decision is `- **D{n}: {Title}.** {the rule, in full}`. A rule
  with several parts is a nested list under the entry.
- An ADR that the node proposes and that has no file yet is one entry: the
  id, a title, and one or two sentences on what must be decided and why it
  spans more than one node. When the owner has already decided it, the
  first sentence states the decision. `hsdd-spec` writes no `Governed by`
  line for an ADR that has no file: `hsdd-adr` sets the links.
- When `hsdd-adr` writes the ADR's file, it reduces that entry to the id
  and the title: `- **ADR-001: Session model.**` The decision, its status
  and what it affects are then stated in the ADR file and nowhere in the
  node spec. The entry stays as the node's list of the decisions it
  proposed.

### 4.7 Open questions

The format of v0.10.0 §4.4 stands, with one form fixed: the heading of a
detail subsection is `### {ID}: {title}`, with a colon, as a node, a phase
and an ADR are headed. v0.11.0 §15.3 already admits the colon and every
bundled parser reads it. An existing heading in another admitted form stays.

A question that the authoring of a contract or an ADR settles is marked in
its owning spec by the skill that lands the answer (§8.5; `hsdd-adr`
already does so): the row's Status becomes `RESOLVED (date)`, its Waits on
cell names the artifact that holds the answer, and the detail subsection
gains one paragraph that opens "Resolved on {date}" and says who decided
and where the answer is. The answer itself is stated in the artifact only.
The sweep of citations stays `hsdd-reconcile`'s (v0.10.0 §8.4).

### 4.8 Sources

`## Sources` is the last section of the root spec. Each source is one list
item: the path or URL in backticks, then three labelled items.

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

- **Authority** takes the values of v0.10.0 §2.6 and §11.2: accepted RFC,
  approved PRD, draft, braindump, ticket or incident.
- **Governs** is one line on what the document governs.
- **Defines** names the ids that the document defines. It is the one place
  in the tree that says where a source id is defined, which is why no
  document carries a list of references. It is left out for a document that
  defines no ids.
- A source that no node's `Sources` field names is marked on its Authority
  line with the words "informative only, not decomposed" and a reason, and
  has no Governs line. The gate of v0.10.0 §2.6 is matched on those words,
  whatever stands between them.
- The root's `Sources` field lists the paths of the sources that govern the
  tree, without the informative ones. A node below the root
  has no `## Sources` section: its `Sources` field names the documents, or
  the sections of them, that govern it.
- When a source document moves to a new version, the citation touch on the
  root (v0.11.0 §12.4) moves the entry's path and brings its Defines line
  up to the ids that the new version defines.
- A root that already lists each source on one line keeps that form, and a
  new entry follows the form that the section has. `hsdd-reconcile` adds a
  change request to the section in that form (§10.1).
- When `hsdd-phase-plan` plans a root that is one leaf-parent, it writes
  the plan's sections before `## Sources`.

### 4.9 Existing documents

The order and the shapes of this chapter bind a document written from this
release on. A document written before it keeps the sections it has, in the
place they have. A skill that touches such a document keeps every section
true (an embedded child block, an edge table and a contract matrix
included) and adds none of them. No skill converts a document from the old
shape to the new one.

---

## 5. What a Node Needs from a Sibling

### 5.1 The rule

A contract is still the only thing a node builds against before its
producer ships. Some edges carry something else: an integration node runs
the real components of its siblings (v0.10.0 §3.7), and to do so it must
know a script name, a port, or the path of a module and the names it
exports. Such a fact is a **sibling need**.

**A sibling need is stated before either node is planned**, in one of two
places:

| The fact | Is written in |
|----------|---------------|
| is the providing node's own choice about its own surface (the name of its script, the path and the exports of its module, its port), and a sibling only reads it | a decision `D{n}` of the node that provides it |
| constrains how more than one node is built (one origin for two packages, a shared layout), or must outlive the node that provides it | an ADR (v0.10.0 §4.1) |

The first row narrows v0.10.0 §4.1, which gives an ADR to a decision that
spans more than one node, and the sentence of `hsdd-adr` that promotes a
`D{n}` once a second node depends on it. A decision that a sibling reads
over a `hard`
edge stays a `D{n}`: the node that owns the surface decides it alone, and
the edge label makes it findable. ADRs stay few.

The entry is concrete: the name, the path, the exported names and what
each reports, the port, the script and what it does. "The web app exposes
an API client" is not a sibling need; "`web/src/api.ts` exports
`signIn(username, password)` and `fetchProfile(token)`, takes a base URL,
and reports a failure by the `code` of `login-api@v1`" is.

Two limits keep the rule narrow:

- It applies to an edge of type `hard` only. What an edge of type
  `contract`, `event` or `shared-model` carries is a contract.
- If the consumer tests against the thing with fixtures, or could be built
  in parallel against it, the thing is an interface and gets a contract
  through `hsdd-contract`. A decision is for what the consumer only needs
  to find and run.

### 5.2 Who writes it, and when

`hsdd-spec` writes it at decomposition, when it draws an edge that carries
no contract: it adds the decision to the providing child's file (or
proposes the ADR), and the edge label names it (§4.5). A need that surfaces
later is added the same way, by `hsdd-spec`'s Touch on the providing node
or by `hsdd-adr`.

The providing node then owes the fact. Its planner reads the node's own
decisions as it always has, and the phase that delivers the fact cites the
`D{n}` in its Scope.

### 5.3 What a planner reads

v0.10.0 §8.3 stands: a planner never opens a sibling's `## Phase Plan`, its
pending section or its worktree. A sibling's spec as `hsdd-spec` wrote it
is a shared artifact, and that includes its `## Decisions`. The edges of a
node are in its parent's `## Dependencies`, so `hsdd-phase-plan` reads that
section of the parent's spec. For each edge of its node that carries no
contract, it reads the decision or the ADR that the edge label names.

A phase that relies on a sibling's decision cites it with the node id in
front: `acme.web D4`. `hsdd-config` then copies that decision into the
phase context (§9.3), so the Scope does not state the fact again.

### 5.4 A need found during planning

When a planner finds that its node needs a fact from a sibling that no
contract, ADR or decision states, the two-tier rule of v0.10.0 §8.3
applies:

- If the answer changes which phases exist or what they produce, the
  planner stops and asks.
- Otherwise it writes its assumption in the Scope item that depends on it
  and emits one entry in the pending section:

  ```markdown
  - note: needs from `{node-id}`: {the fact, as this plan assumes it}
  ```

`note` is an existing entry type (v0.10.0 §8.2), so the wire format is
unchanged. `hsdd-reconcile` checks such a note before it drops it (§10.3).

### 5.5 What this does not do

No step compares one plan with another in general. The rule removes the
cause that the samples showed, a missing fact, and the `needs from` note
catches the facts that a planner knew it was assuming. An assumption that a
planner made without noticing is still found only at the integration phase.

---

## 6. The Phase Plan

### 6.1 Scope is a list of deliverables

The phase record (v0.10.0 §7.1) keeps its fields. `Scope` is a nested list:

```markdown
- **Scope:**
  - {one deliverable, as a full sentence that starts with a verb}
  - {the next deliverable}
```

Each item is a concrete, verifiable deliverable: "Create the `web/` package
with React 19, TypeScript and Vite." A rule about the deliverable is a
second sentence in the same item. A phase with one deliverable has one
item. Each item stays on one line of the file, so that the plan page shows
the list as a list. When the Scope must name an intake record, a finding
id or a sweep record (v0.10.0 §11.3, v0.13.0 §6.1), that is the last item.
A retro phase from a sweep record has one item per commit, with its sha and
the claim it staled, and then that last item.
A Scope written on one line before this release stays as written, and a
plan appended to such a node writes only its new phases as lists.

### 6.2 A Scope is short, and what it repeats

A Scope has about as many items as the phase has tasks. An item is one
sentence, or two when the deliverable has a rule. It names what is
delivered, not how the code is written.

- What a contract, an ADR or a node decision states is cited by its id and
  not written again: the phase context carries those texts. The item still
  says in one sentence what this phase does with the cited text: which
  screen or function, and in which case. The id carries the rule itself.
- What only a source document or the node's Overview states is written in
  the item, with the source id, because the phase context carries neither
  (v0.10.0 §7.6). This is an allowed repetition (§3.4).
- A rule is stated in the phase that implements it. Under
  `interfaces-first`, the first phase names a type or an interface and what
  it is for; the phase that implements the behaviour states the rule of the
  behaviour. One rule is never stated in two phases.

### 6.3 An assumption on an open question

A plan that proceeds on an assumed answer to an open question that is not a
gap in a contract writes the assumption in the Scope item that depends on
it and marks it `(assumed, {OQ-id})`. The id makes the item a citation, so
the resolved-question sweep of `hsdd-reconcile` finds it. When the answer
differs from the assumption, the sweep routes the item to `hsdd-phase-plan`
(a rewrite of an unshipped phase, or a new phase after a shipped one). A
phase that must not start before the answer is still a contingent phase
(v0.10.0 §7.1).

### 6.4 The first phase, and a plan of one phase

The ordering policies of v0.10.0 §7.4 describe a plan of two or more
phases. In such a plan a first phase that holds only types, interfaces and
scaffolding is `gate-only`. A plan may have one phase: an integration node
often does. That phase takes the tier that its content earns, and the line
that names the ordering policy says that the node has one phase and why.

### 6.5 Size estimate, Gate and Dependencies

```markdown
- **Size estimate:** ~N files (~N lines), <= 8 tasks
- **Gate:** exact command, or "node default"
- **Dependencies:** {earlier phases of this node and what this phase takes
  from each; for another node, the contract or the decision this phase
  relies on and what that node must have shipped; or "none"}
```

- A **task** is a task of the coding method's plan: an OpenSpec task or a
  task of a superpowers plan. The template, the sizing rule (v0.10.0 §7.2)
  and the checklist say "tasks". A Size estimate that says "OpenSpec tasks"
  stays valid and is read the same way.
- A producing phase whose gate is the node default reads
  ``node default plus contract replay for {slug}: `{command}` ``. The
  replay command may run inside the test process: it reproduces every
  fixture, including a case that the contract's Replay marks as not
  replayable in another process. `Produces` goes on the phase whose real
  output the fixtures are replayed against, not on an earlier phase that
  only declares the types.
- **Dependencies** names earlier phases of the same node by phase id, and
  another node by what the phase relies on from it. Phases of one node
  depend on each other without a contract, so the field is not limited to
  contracts. The field names a phase that this phase takes something from
  directly, and not one that it reaches only through another phase.

### 6.6 The summary table and the graph

- The Phase column, the Depends on column and the Collides with column use
  the id form of the phase section headings. The skill writes the full
  dotted id. The short form stays valid in a plan that already uses it, and
  append mode keeps the form that the plan has.
- **Depends on names phase ids only**, or `none`. A dependency on another
  node is stated in the phase's Dependencies field and drawn as a dashed
  edge of the graph (v0.10.0 §7.5). The phase id of another node is named
  in the cell only when a contract's `produced_by` gives it with
  `phase_ids: final`. A node id is never written there: the plan extractor
  reads the cell as a list of phases and reports anything else as not
  parsed.
- An empty cell reads `none`. A cell that holds the dash of the earlier
  template stays valid and is read as empty.
- A node draws what its own phases wait for, and no edge to a node that
  consumes from it. A dashed edge is labelled with the contract id and its
  version, or with the id of the decision or ADR that a `hard` edge names.
- The far end of a dashed edge is labelled with the other node's id, or
  with the id of its producing phase when `produced_by` gives it with
  `phase_ids: final`.
- The graph stands under the heading `### Phase dependency graph`, the last
  subsection of `## Phase Plan`, after the last phase section. The
  published plans already have it there. Append mode adds phase sections
  before that heading and nodes to the graph.

### 6.7 The checklist

Five items of the Phase Design Checklist read as below. The first three
replace, in order, the items that open "Phase 1 defines", "Phases 2..N-1
are" and "Each phase has <= 8". The fourth replaces the item that opens
"Phase N is testable". The fifth is new and follows the item on the
dependency graph.

```markdown
- [ ] In a plan of two or more phases, phase 1 defines the shared types and
      the contract-bounded interfaces.
- [ ] In a plan of three or more phases, the phases between the first and
      the last are as independent of each other as the work allows.
- [ ] Each phase has <= 8 tasks (split if more; a retro phase is exempt,
      since it records work already done).
- [ ] A phase that consumes another node's contract is testable against
      that contract's fixtures before the producing node ships, unless a
      `hard` edge to that node makes the phase wait for it. A phase that
      depends on an earlier phase of its own node, or on a `hard` edge,
      names it in Dependencies.
- [ ] The summary table's Depends on cells name phase ids or `none`, and
      every dependency on another node is in a Dependencies field and on a
      dashed edge of the graph.
```

The checklist also carries the items on the Scope as a list, on its
length and on `## Sources` staying last, and the gate of §3.3. Every other
item stands.

### 6.8 A pair of phases kept separate

The line of v0.10.0 §7.2 that records why two merge candidates stay
separate names the two phases, says that they stay separate, and gives the
reason in the reviewer's words: "Phases 6 and 7 stay separate. Phase 7
changes how passwords are stored, and that change is reviewed on its own."
It describes the plan as it is, not the drafts that led to it. A pair that
together would not fit one review is not a merge candidate and gets no
line.

### 6.9 A rewrite of an unshipped phase

Append mode may rewrite an unshipped phase in place when the invocation
names it (v0.11.0 §12.1). Its readings:

- The rules of the skill apply to the rewritten phase as they apply to an
  appended phase: its size, its Scope and the checklist.
- A rewrite that changes no contract, ADR or convention writes the emission
  line with the words `No governance changes.` and no entry below it:
  `> Emitted by hsdd-phase-plan on {YYYY-MM-DD}: rewrite of the unshipped phase {phase-id} for {the reason}. No governance changes.`
  The reason names what asked for the rewrite: an intake record, an open
  question, or the Learning of a verification doc with that doc's path. The
  switch's reconcile check (v0.10.0 §9.2) does not warn for such a line.
- A line `Reconciled ... by hsdd-reconcile` that the section already holds
  stays, and the new emission line goes below it.
- A phase that is at the task limit of one phase (8 tasks) takes a new
  behaviour into the existing Scope items that it changes. A phase below
  that limit may gain a Scope item, and its Size estimate is raised. If
  the phase then needs more tasks than the limit allows, the skill stops
  and says so; the phase is split by an append.

---

## 7. The ADR

### 7.1 Context

`## Context` is one short paragraph: the problem, and the constraint that
forces a decision. It may say what the answer determines. It does not list
the nodes and contracts that the decision affects: the front matter's
`affects` is the one place for them. In an unattended run the Context also
cites the decision ids (v0.11.0 §12.1): they follow the paragraph as a
list, one per item, each saying what it covers.

### 7.2 Decision and Consequences

- A decision with one part is one sentence.
- A decision with several parts opens with one sentence that names the
  choice. The parts follow as a numbered list, one rule per item. No item
  states again what the opening sentence says.
- `## Consequences` is a list, one consequence per item.
- **A project word is introduced at its first use in `## Decision`,** even
  when `## Context` has introduced it. `hsdd-config` copies Decision and
  Consequences into a phase context without Context, and a reviewer often
  reads the decision alone. This is an allowed repetition (§3.4).

### 7.3 Links

- The gate on links reads: every id in `affects` that has a file carries
  the matching link (`Governed by` in a node or a phase, `governed_by` in a
  contract). An id with no file yet is a forward reference, as the skill's
  linking rule already allows, and the run's report names it.
- When `hsdd-adr` writes an ADR that a node spec proposed, it reduces the
  proposal's entry in that spec to the id and the title (§4.6).

---

## 8. The Contract

### 8.1 Versioning

`## Versioning` holds the `Breaking:` line, a `Not breaking:` line when the
contract needs one, and, in a version after the first, the migration note
with its mode (v0.10.0 §3.5). No line states the version or the status
again: the front matter has them.

### 8.2 Validation

`## Validation` opens with the two path lines, unchanged, since scripts and
`hsdd-reconcile` read them. Labelled items follow, each written only when
it has something to say:

```markdown
## Validation

- schema: hsdd/contract/schema/{slug}.schema.json
- fixture: hsdd/contract/fixture/{slug}/
- **Schema format:** {the dialect, what the root of the schema describes,
  and which part of the schema a real output is checked against}
- **Example payload:** {the fields of one fixture file}
- **Replay:** {how a test compares a real output with a fixture: the values
  that differ at every run, the state a case needs and how a test sets it
  up, and any case that a test in another process cannot replay}
- **Shared code:** {the path and the owning phase of a code-level artifact
  that both sides consume}
```

No label is `schema`, `fixture` or `fixtures` alone. `hsdd-auto`'s reader
takes a list item that opens with one of those words and a colon as a path
line, with or without bold marks.

The schema and the fixtures need no owner line. Their writer is fixed by
the method: `hsdd-contract`, or `hsdd-reconcile` when it applies an amend
or the answer to a request (§10.2), at the root, and never a phase.
The gate that asked for an owner now reads: every code-level artifact that
both sides consume and a phase writes (a types file, a shared package)
names its path and its owning phase under **Shared code**.

### 8.3 The shape of an example payload

A contract of kind `api` or `event` **must** state under **Example
payload** and **Replay** what one fixture file holds and how it is
replayed, because the producer's gate, the consumers' tests and the
integration phase are written from that text by three planners who do not
read each other's plans.

The default shape, which the skill's template gives and a contract
**should** use unless its Validation states another:

- One JSON file per case, named `{case}.json`.
- `case`: the file name without `.json`.
- `given`: the state that the case needs before it runs. Its values are
  defined under **Replay**. A case that needs none says so with a value
  that Replay defines.
- For kind `api`: `request` (`method` and `path`, with `headers` and `body`
  when the request has them) and `response` (`status` and `body`).
- For kind `event`: `message`, the payload as it is emitted.
- `guarantees`: the ids of the guarantees that the case proves. Optional.

**Replay** then states four things:

- which values differ at every run (a token, a timestamp), that the
  fixture holds an example value there, and that a test checks those
  against the schema only;
- for each value of `given`, how a test brings the producer into that
  state;
- how a request carries a value that exists only at run time (a token that
  `given` provides): the placeholder that stands for it;
- which cases a test in another process cannot replay, and why.

The other kinds keep the fixtures of v0.10.0 §3.4 (edge cases, a sample
tree, recorded invocations). An adopted `v0` contract keeps the fixtures
that adoption lifted, in the shape they have.

### 8.4 The rest of the body

The Interface and the Guarantees follow chapter 3: a table or a labelled
item for a field, a full sentence for what the producer answers on which
condition. A guarantee keeps its `G{n}:` opening.

### 8.5 Closing an open question

When authoring a contract settles an open question, `hsdd-contract` lands
the answer in the contract and marks the question resolved in its owning
spec as §4.7 says: the row and one paragraph in the detail subsection,
nothing else in that file. Its report names `hsdd-reconcile`'s sweep as
the next step. This is the edit that `hsdd-adr` already makes for an ADR.

---

## 9. The Phase Context

The generic phase context (v0.10.0 §9.7) is configuration for the coding
agent. This chapter changes one heading, adds two kinds of line and fixes
the readings that the skill left open. Rule 1 stands: selection, never
authorship.

### 9.1 The heading `## Node`

The second section is headed `## Node`. It was headed with words of the
method that no reader used. Nothing parses the heading (§14.2).

### 9.2 Goal and node fields

A Scope that is a list is copied into `## Goal` as a list that starts at
the left margin, each item verbatim. A node field whose value is a nested
list keeps its items as a nested list under its line in `## Node`.

### 9.3 Decisions

After the ADRs, `## Decisions` carries every node decision that the Phase
block cites: a bare `D{n}` from the phase's own node, and a decision cited
with a node id in front (`acme.web D4`, §5.3) from that node's spec. Each
is headed `### {node-id} {D-id} · node decision`, own node first, then
other nodes in the order the Phase block first names each node, in number
order within a node.

The ADRs of the section (v0.10.0 §9.7) also include every ADR that an
inlined ADR or an inlined node decision names, so that rule 2 holds. A
contract names its ADRs in its `governed_by` front matter.

### 9.4 Open questions

The section lists every open-question id that the file names: in the Phase
block, in an inlined contract, in an inlined ADR or in an inlined node
decision. The lines stand in the order in which the file first names each
id, from the top.

### 9.5 Source lines

After its fixed lines, `## Links` carries one line for each document that
the node's `Sources` field names:

```markdown
- Source: {path}, defines {the ids of its Defines line}
```

The path stands alone, without the section notes that the field puts after
it. The ids are copied from the document's entry in the root's `## Sources`
without the closing period. When the entry names no ids, or the root lists
its sources on one line each, the line is the path alone. The lines are
left out when the node has no `Sources` field. They say where the source
ids in the copied text are defined, so that every id in the file has its
text or its place in the file.

### 9.6 Readings

- **Blank lines.** Every copied body and every bold label line
  (`**Interface**`, `**Decision**`) has one blank line before it and one
  after it. Without them a label that follows a list renders as part of
  the list.
- **Guarantees.** The label is `**Guarantees**`. Its body is the body of
  the contract section whose heading starts with `## Guarantees`.
- **A contract's own headings** are copied as written, at the level they
  have. A contract subsection of the context is told from them by the ` · `
  in its heading.
- **The Links line of the phase section** quotes the heading line as
  written, with its `###` marks.
- **Gate.** The words `node default` are replaced by the plan's default
  gate command in backticks, and the rest of the line stays as written.
- **Constraint 4** of the superpowers derivative takes the resolved Gate
  value. The template's backticks are written only when that value is one
  bare command. A value that already carries backticks is written as it
  is, never with a second pair.
- **Constraint 8** ends with one period: the three tier lines carry none.
- **Constraint 11.** With no tech skill installed there is no constraint
  11, and `{last}` is 10. The braces of the template line are never copied.
- **`{N}`** is the number of tasks in the Size estimate, whichever word
  follows it.
- **Dependency phase.** A phase id that the phase's Dependencies field or
  its Depends on cell names. When Dependencies names a node that this phase
  waits for, the dependency phases are every phase of that node over a
  `hard` edge, and otherwise the phases of that node in the `produced_by`
  of each contract that this phase consumes from it. The edges between two
  nodes are the ones the Dependencies section of their parent's spec
  declares. A node that the field
  names only to say that it need not have shipped is not a dependency. That
  holds when the field says so for the gate, even if the Verification line
  uses that node once it has shipped. A merged branch is a branch of the
  dependency phase merged into the main line; where phases are built on the
  main line itself, the verification doc alone decides.
- **The profile line.** The profile is declared by a line that starts with
  `Profile: standalone-spec-repo`, with or without bold marks. The same
  words inside a sentence declare nothing.

---

## 10. Reconcile

### 10.1 The version ripple

For every node whose pending section a run drains, the ripple of v0.10.0
§8.4 makes every spec above the node match its header. In a tree of the new
shape the targets are the parent's child-node table (Consumes, Produces)
and the edge labels of its diagram. In a tree that has them, the targets
are also the parent's embedded child block (`Produces`, `Consumes`,
`Sources`), its edge table and the root's contract matrix. A change request
that a node's `Sources` gained joins the root's `## Sources` in the form
that the section has: as a labelled item with Authority and Governs, and
with Defines when the request defines ids, or on one line.

### 10.2 An amend that changes the schema or the fixtures

When an `amend`, or the answer to a `request`, changes what the schema or a
fixture states, `hsdd-reconcile` applies it to the contract's body, its
schema and its fixtures in the same change, under `hsdd-contract`'s rules.
A body that disagrees with its schema between two runs is the worse state,
and contract files are written at the root in a session of either skill
(v0.10.0 §8.4). Creating a validation artifact that is missing stays
`hsdd-contract`'s step (v0.10.0 §3.4, v0.11.0 §12.1).

Three readings of v0.10.0 §8.4 go into the skill with it. A node's
`confirm` replaces the provisional ids of that node and leaves the ids of
other nodes as they are. An amend to a contract whose `status` is `draft`
is applied in place and bumps no version, since no consumer has shipped
against a draft. When an amend adds a guarantee that no fixture proves,
the report says so and names `hsdd-contract` as the step that adds the
case.

### 10.3 A `needs from` note

A note that opens `needs from` (§5.4) is checked against the spec of the
node it names, the ADRs, and that node's plan:

| What they state | Reconcile |
|-----------------|-----------|
| the same fact | drops the note |
| a different fact | treats it as a collision (v0.10.0 §8.4): both sides quoted, the human decides, the losing plan is updated to match |
| nothing | asks the human for the fact, names the step that records it (`hsdd-spec`'s Touch on the providing node, or `hsdd-adr`), and updates the phases that assumed otherwise as after a collision |

A fact that follows from what the node states counts as the same fact, and
the report names the lines it follows from. A part of the note that is
neither stated nor follows is treated as "nothing".

### 10.4 The stamp

Draining a pending section replaces its "Emitted by" lines and its entries
with one stamp line. A later append writes a new "Emitted by" block and its
entries below the stamp, and the next drain replaces those with a second
stamp line. The section therefore holds one stamp per drain, oldest first,
and then either an undrained block or nothing.

---

## 11. Adoption

`hsdd-adopt` describes its own documents and takes `hsdd-spec`'s header
template. It gains the section of chapter 3 and the gate of §3.3, and these
rules:

- An adopted parent has the child-node table and the `## Dependencies`
  section of §4.5 and no embedded child block. Its edges come from the
  seams that the extractor found.
- An as-built node's `Purpose`, `Owns`, `Does not own` and
  `Isolation strategy` follow §4.1. An as-built spec has no Overview: its
  header and its `## Observed surface` are all that the run knows.
- The section of chapter 3 governs what the run writes in its own words:
  the header's field values, the `unknown:` lines and the bodies of the
  adopted contracts.
- `## Observed surface` and `## Observed completeness` keep their formats
  (v0.10.0 §6.2, §6.3), and an adopted contract's Validation follows §8.2
  with the fixtures in the shape they were lifted in.

---

## 12. Unattended Runs

### 12.1 The unattended tables

v0.11.0 §12.1's tables gain the rows below, after the rows they have. A
skill carries each row word for word. In this chapter "decide" and "record"
are the unattended run's (v0.11.0 §6.2); a node decision is always written
`D{n}`.

**`hsdd-spec`**

| Ask point | Disposition | Class |
|-----------|-------------|-------|
| A fact that a sibling needs over an edge with no contract (a script name, a port, a module's path and exports) and that no source states | decide | `judgement` when a careful engineer would ask |

**`hsdd-phase-plan`**

| Ask point | Disposition | Class |
|-----------|-------------|-------|
| A fact that the node needs from a sibling, stated by no contract, ADR or node decision, that changes which phases exist or what they produce | return | `shape` |
| Such a fact that does not change the plan's shape | decide: write the assumption in the Scope and emit a `note` that opens `needs from` | none |

**`hsdd-contract`**

| Ask point | Disposition | Class |
|-----------|-------------|-------|
| An open question that the contract settles | land the answer in the contract, and route an `insert-step` of kind `spec-touch` on the owning node to mark the question resolved; never edit the spec yourself | `judgement` or `upstream` |

**`hsdd-reconcile`**

| Ask point | Disposition | Class |
|-----------|-------------|-------|
| A `needs from` note whose fact the named node's spec, an ADR or its plan states differently | return | `collision` |
| A `needs from` note whose fact nothing states | decide the fact, and route an `insert-step` of kind `spec-touch` on the providing node, or of kind `adr`, to record it, and of kind `phase-plan-append` on each node whose unshipped phase assumed otherwise | `judgement` |

`hsdd-spec`'s **Touch** paragraph (v0.11.0 §12.1) reads: "Invoked as
`touch {node}: {reason}`, change only what the invocation and the routed
items name, in the node's own file and, when named, the parent's copy of
its lines: its row of the child-node table, the labels of its edges, and
its embedded child block in a parent that has one. Never edit the node's
`## Phase Plan`, except under the Citation touch paragraph; keep every id,
the heading rule and the section order; record each change as a decision."

The contract step keeps its write set (v0.11.0 §7.3), which is why it
routes the edit of §8.5 instead of making it. The purpose that §7.3 states
for the `adr` and `adr-update` write set gains "and reduce the proposal's
entry" (§4.6); the paths are unchanged.

### 12.2 Step texts

These five texts replace their paragraphs in v0.11.0 appendix C.3. The
other ten stand. `templates/steps/{kind}.md` carries each as C.1
prescribes.

**`root-spec`** (`hsdd-spec`, root). Default invocation: "Decompose the
system into its root node, `{target}`, from the normative sources and the
owner facts." What to do: follow `hsdd-spec` at the root. Write the root
spec and one spec file per child. Name every contract on an edge by id, and
for an edge that carries no contract write the decision, or propose the
ADR, that states what it carries; propose ADRs for cross-cutting decisions; mint open questions in
the node that owns them. Seed `conventions.md` with the coding method,
ordering policy and teams lines the owner facts give. List every source in
`## Sources`, the last section, in the skill's form, with the authority
`run.yaml` gives it, deciding and recording one where it is absent, and
with the ids it defines, and mark each informative source with the skill's
phrase "informative only, not decomposed". Done when: the root spec and
every child's file exist; `conventions.md` exists; every edge names its
contract id, or the decision or ADR that states what it carries.

**`mid-level-spec`** (`hsdd-spec`). Default invocation: "Decompose
`{target}`." What to do: apply `hsdd-spec`'s rule for when to stop
recursing; either decompose into children with one file each, or mark the
node `leaf-parent` and say why. When the result changes what the parent's
child-node table or dependency diagram says, or its embedded child block
of the node in a parent that has one, route an `insert-step` for a `spec-touch` on
the parent. Done when: the node's Kind is final and every child it names
has a file.

**`graft`** (`hsdd-spec`, graft mode). Default invocation: "Graft under
`{target}` the child this step's routed item or handoff names: {reason}."
What to do: follow graft mode (v0.10.0 §11.4): the new child takes the next
slug; the parent's child-node table and dependency diagram gain it, and so
do its embedded child blocks in a parent that has them; contracts it
consumes from siblings are left to the child's phase plan's `request`
entries. Done when: the child's file exists and the parent names it.

**`citation-touch`** (`hsdd-contract`, `hsdd-adr` or `hsdd-spec`). Default
invocation: "Citation touch {target_file}: move its citations to the
current versions." What to do: apply §12.4's citation-touch rule exactly:
never move a contract version in a node header's `Produces` or `Consumes`
line, a copy of it above the node, or an ADR's `affects`; leave every
citation of a live earlier version (`coexisting`) and route a `consider`
item for it; move the source citations in this file's copies of a child
node's lines (a child-node table or diagram, and an embedded child block in
a parent that has one), matching the child's own `Sources` entry when that
has already moved. On the root, move the path of a moved source in
`## Sources` and bring its Defines line up to the ids the new version
defines. On a child node, change only its own file: the copy of its lines
in the parent's spec is the parent's touch's (§12.4). Report the counts
moved and kept in `notes`. Done when: no citation the rule moves names a
superseded string, and every sentence that restates another artifact is
true against its current text.

**`phase-plan`** (`hsdd-phase-plan`). Default invocation: "Plan the phases
of `{target}`." What to do: follow the skill's phase record and plan
document templates exactly; they are the format. Read the node's own spec,
its contracts, its ADRs and `conventions.md`, and, for each edge of the
node in its parent's `## Dependencies` that carries no contract, the
decision or ADR that the edge label names. **Do not open another node's
`## Phase Plan` or pending section**, for format or anything else (v0.10.0
§8.3). Every gate of a producing phase replays the contracts it produces.
Emit `confirm`, `amend` and `request` entries in the pending section, and a
`note` that opens `needs from` for a fact of a sibling that nothing states.
A gap in a consumed contract, or such a fact, that changes which phases
exist is a `shape` stop. Done when: the plan has its summary table,
dependency graph and pending section.

In the `citation-touch` text, "§12.4" is v0.11.0 §12.4, as in the text it
replaces. The `phase-plan-append` text stands: it opens "as `phase-plan`",
so it takes the new reading with it.

### 12.3 Facts and tokens

- v0.11.0 appendix C.2a, the row of `mid-level-spec`, `graft`, `promote`
  and `spec-touch`: "the parent's embedded summary of it" reads "the
  parent's embedded child block of it when the parent has one, otherwise a
  line
  that names the parent's `## Child nodes` table as the place of its row".
- `lib/facts.mjs` prints that line. For a parent with no embedded child
  block of the node it reads: "Parent `{parent}` names `{node}` in
  **Decomposes into:** and holds no embedded child block of it: its row is
  in the parent's `## Child nodes` table". For the root it reads: "`{node}` is the root: it
  has no parent". The script's reading of the tree is unchanged; quoting
  the table row as a fact is deferred (§16.2).
- v0.11.0 §7.6: `source_separator` stands "between the path, authority and
  scope of a one-line entry of a root `## Sources`". A root whose entries
  are labelled items (§4.8) has no such separator and does not use the
  token. `dispatch.mjs` prints that description. The key, the schema and
  the admitted forms are unchanged.
- The template now writes a colon between an open question's id and its
  title (§4.7) and a comma in the informative mark (§4.8), so
  `id_separator` and `source_separator` (v0.11.0 §7.6) have no token left
  to replace in a root written from this release on. v0.11.0 §12.5's "they
  keep the em dash" no longer holds for those two places.

---

## 13. Edits to Existing Skills

Each is a change to the skill's text or to a template. The chapter that
states the rule is named; this list says where the text goes.

- **`hsdd-spec`.** The section of §3.2 and its gate. Process step 1
  (Sources, §4.8), step 4 (an edge without a contract, §5.2) and step 7
  (the parent, §4.5). The Team rule and the field values (§4.1). The
  sections table and the Overview (§4.2, §4.3). The test of §4.4. The
  entry of a proposed ADR (§4.6). The heading of an open question (§4.7),
  in the Open Questions section and in the quality gate, with the
  informative mark written "informative only, not decomposed", and with
  the form of the resolved mark (§8.5), since a routed `spec-touch` writes
  it. Graft mode and Retiring a Node name the child-node table, and the
  Touch paragraph reads as §12.1 gives it. In graft mode an edge of the
  new child that carries no contract names its decision or ADR, and when
  an existing sibling provides the fact, a Touch on that sibling adds the
  decision (§5.2). An integration node also gets a `hard` edge to a
  sibling that produces no contract when it runs that sibling's code, and
  a pair that has both a contract and a `hard` dependency has two edges
  in the diagram. One paragraph after the Citation touch list states the
  Defines line of §4.8; the list itself is shared with `hsdd-adr` and
  `hsdd-contract`, stays as v0.11.0 §12.4 gives it, and its "embedded
  summary" is the embedded child block of chapter 2. New quality gates:
  the diagram matches the table; an edge without a contract names its
  decision or ADR; a new parent holds no embedded child block, edge table
  or contract matrix; `## Sources` is last and names the ids. The
  unattended row of §12.1.
- **`hsdd-spec`'s `conventions.md` template.** The sizing line says
  "tasks". The heading `## OpenSpec init` gains "(coding method `openspec`
  only)", and so do the two items of the execution protocol that hold only
  under that method: the ephemeral `config.yaml` and capability naming.
  The protocol's own heading reads "(per-phase coding cycles)", and the
  companion-skills line reads "wired into the coding method by
  hsdd-config". In the parallel development protocol the last clause reads
  "contracts, and the decision that a `hard` edge names, are the only
  inter-node knowledge" (§5.1), and the entry types gain the `needs from`
  form of a note (§5.4). The open-question format line names the heading
  `### {ID}: {title}` (§4.7). The `## Teams` paragraph gains "A parent whose
  children belong to several teams has no `Team` line: the Team column of
  its child-node table names them." (§4.1). A conventions file already in a
  project is not rewritten.
- **`hsdd-phase-plan`.** The section of §3.2 and its gate. Process step 2
  and the sibling-isolation paragraph read the parent's `## Dependencies`
  and the decisions that the node's edges name (§5.3). The unattended rows
  of §12.1. The phase template
  and the paragraphs of §6.1 to §6.6, §6.8 and §6.9. The checklist of §6.7. The
  `needs from` note in the pending-section template (§5.4). The Review
  Tiers and Sizing sections say "tasks" and state the first-phase rule of
  §6.4. The summary table's example uses full ids and `none`.
- **`hsdd-adr`.** The section of §3.2 and its gate. The shape of the
  sections (§7.1, §7.2), the link gate and the proposal's entry (§7.3). In
  the table "ADR or node-local `D{n}`?", the first row reads "constrains
  how more than one node or contract is built", and a row is added: "is the
  node's own choice about its own surface, which a sibling reads over a
  `hard` edge" is a `D{n}` in that node spec. The sentence on promoting a
  `D{n}` reads "if a second node comes to be constrained by it". The skill
  writes `Governed by` directly after `Produces` (§4.1), and a gate holds
  the reduced entry of §7.3.
- **`hsdd-contract`.** The section of §3.2 and its gate. The Versioning and
  Validation templates (§8.1, §8.2), the example payload (§8.3), the gate on
  shared code (§8.2), a gate on the two labels that §8.3 requires, closing
  an open question (§8.5), the unattended row of §12.1, and the opening
  sentence as §14.3 rewords it.
- **`hsdd-config`.** Chapter 9: the template with `## Node`, the blank
  lines and the Source line; the filling rules for Goal, Decisions, Open
  questions and Links; the readings of §9.6 in the places they belong to
  (the switch's steps 1, 3 and 5, the superpowers derivative's filling
  rules); the self-contained gate lists a decision cited with a node id.
- **`hsdd-reconcile`.** Step 4 (§10.1), steps 5 and 6 (§10.2), step 10 and
  step 3 (§10.3), step 11 (§10.4), step 13 (the sweep routes an assumed
  item to `hsdd-phase-plan` and does not rewrite a Scope, §6.3), the Entry Handling table's `note` row,
  two quality gates (the copies above a drained node, by shape; no note
  that opens `needs from` dropped unchecked), and the unattended rows of §12.1.
- **`hsdd-adopt`.** Chapter 11.
- **`hsdd-auto`.** The five step templates, the two printed texts and the
  token description of chapter 12. `test/auto-render.test.mjs` reads the
  five kinds from this document and the other ten from v0.11.0.

**The user's guide** shows the new shapes wherever it shows a document: the
single-level and multi-level examples (spec, contracts and a decision, the
phase plan, the phase context), the as-built steps, and the reading aids.
It gains "From 0.13.1 to 0.14.0" under Upgrading, with the effects of
§14.1. It carries no section on how the documents are written: those rules
live in the skills. The interactive guide shows a root spec in the new
shape and labels its controls in plain words; the word "axis" is not a
label.

**The tutorials.** The first tutorial, simple-login, is recorded again with
the changed skills as a new run, one commit per stage, with the owner's
answers in the place of the proxy's. The tutorial index says which release
each tutorial was recorded with. The second and third tutorials follow in
0.14.1 (§16.2).

**README and `commands/`.** The README's description of what the skills
write names the reader in one sentence. No command changes.

---

## 14. Compatibility

### 14.1 Upgrading to v0.14.0 is additive

Upgrading means reinstalling the thirteen skills. No existing artifact is
rewritten. v0.10.0 §15.1's table gains these rows:

| Change | Effect on an existing ≥0.6.1 project | Implemented in v0.14.0 by |
|--------|--------------------------------------|---------------------------|
| Writing for the Reader (chapter 3) | From the next authored document. Documents already written stay. | the five authoring skills |
| The sections of a node spec and the Overview (§4.2, §4.3) | A node spec written from now on. A touch keeps an existing document's sections. | `hsdd-spec` |
| The parent's shape (§4.5) | A new parent has no embedded child block, edge table or contract matrix. An existing parent keeps them, and the skills keep them true. The scripts read a child's own file first, so both shapes parse. | `hsdd-spec`, `hsdd-reconcile`, `hsdd-adopt` |
| Root `## Sources` as labelled items, last (§4.8) | A new root. A root with one-line entries keeps that form and its place. | `hsdd-spec`, `hsdd-reconcile` |
| Sibling needs (chapter 5) | From the next decomposition or graft. An existing tree gains a decision only when a planner emits a `needs from` note. | `hsdd-spec`, `hsdd-phase-plan`, `hsdd-reconcile` |
| Scope as a list (§6.1) | New phases only. A plan appended to an existing node writes its new phases as lists; phases already in the plan keep their Scope. | `hsdd-phase-plan` |
| Depends on names phase ids (§6.6) | New plans. An existing cell that names a node is still reported as not parsed, as before. | `hsdd-phase-plan` |
| ADR and contract shapes (chapters 7, 8) | A new ADR, contract or version. An existing file changes only when its owning skill edits it for another reason, and then only in the lines it edits. | `hsdd-adr`, `hsdd-contract` |
| The phase context (chapter 9) | From the next switch. A context already written is a record. | `hsdd-config` |
| The stamp (§10.4) | None: it states what reconcile already did. | `hsdd-reconcile` |
| `hsdd-auto`'s step texts (§12.2) | From the next rendered step. A project recopies `hsdd/scripts/auto/` as after any release (v0.11.0 §4.3). | `hsdd-auto` |

### 14.2 Artifact stability

v0.10.0 §15.3 freezes the formats for the 1.0 line: no later release
renames a field, changes a heading or moves a section. This release makes
three changes of that kind and states why each breaks nothing. §15.3 reads
with them as its exceptions.

| Change | Why it is safe |
|--------|----------------|
| The phase context's second heading reads `## Node` (§9.1). | No script, reading aid or skill reads that heading. A context is rewritten whole at every switch, and a written one is a record that nothing reads back. |
| A phase's `Scope` may be a nested list (§6.1). | The field keeps its name. Every copy of the field-block reader (summary, intake, seal, auto) already reads a nested list as the field's value, and a test holds that (§17.1). A Scope on one line stays conformant. |
| A node's `Isolation strategy` may be a nested list (§4.1). | As for Scope: the same readers read the node header, and the phase context copies the list under its line (§9.2). |

Everything else is inside what §15.3 admits or outside the frozen set:

- The order of a node spec's sections, the place and the entry form of the
  root's `## Sources`, and the child-node table were never frozen: §15.3
  names the node header, not the node spec document. The embedded child
  block of v0.10.0 §2.7 is no longer written and is still read.
- `- Source:` lines (§9.5), the labelled items of `## Validation` (§8.2)
  and the `needs from` form of a `note` entry (§5.4) are additions whose
  absence keeps an artifact conformant.
- The colon in an open question's heading (§4.7) is a form that v0.11.0
  §15.3 admits.

The shapes of chapters 4 to 9 join the frozen set when v0.14.0 is released:
the columns of the child-node table in their order (six, or five under
`single-team`), the labels Authority, Governs and Defines, the heading
`### Phase dependency graph`, the labels of `## Validation`, the default
fields of an example payload, the heading `## Node`, and the `- Source:`
line.

### 14.3 Edits to earlier text

- v0.10.0 §2.1, §2.5 and §14.5: the field values and the Team rule of §4.1.
  The answer to "who builds what?" lands in the `Team` field or, for a
  parent whose children belong to several teams, in the Team column of its
  child-node table.
- v0.10.0 §2.6: the root's `## Sources` reads as §4.8. The mark reads
  "informative only, not decomposed".
- v0.10.0 §2.7: "The decomposed parent's document embeds each child's
  header block (the `###` form) as a summary" reads "The decomposed
  parent's document lists each child in its child-node table (v0.14.0
  §4.5); a parent written before v0.14.0 may embed each child's header
  block".
- v0.10.0 §3.1 and §3.4: the `## Versioning` and `## Validation` templates
  read as §8.1 and §8.2, and §3.4 gains §8.3. §3.4's "`hsdd-contract`
  writes these artifacts" gains "and `hsdd-reconcile` changes them with the
  body when it applies an amend or the answer to a request" (§10.2). §3.5:
  the current version is named by the front matter, not by a line of
  `## Versioning`.
- v0.10.0 §3.1, §8.3 and §18.1: "the only thing one node may know about
  another" and "contracts are the only inter-node knowledge" read: a
  contract is the only thing a node builds against before its producer
  ships, and over a `hard` edge a node also reads the decision or the ADR
  that the edge names (chapter 5).
- v0.10.0 §4.1: a decision that a sibling reads over a `hard` edge stays a
  `D{n}` (§5.1). §4.2: the shape of §7.1 and §7.2. §4.3: the link gate of
  §7.3.
- v0.10.0 §4.4: the heading form of §4.7, and `hsdd-contract` marks a row
  resolved as `hsdd-adr` does.
- v0.10.0 §6.1: the adopted parent of chapter 11.
- v0.10.0 §7.1: the phase record's Scope, Size estimate and Dependencies
  read as §6.1 and §6.5. §7.2: "tasks" for "OpenSpec tasks", and the line
  of §6.8. §7.4: a plan of one phase (§6.4). §7.5: §6.6. §7.6: the
  repetition rule of §6.2.
- v0.10.0 §8.2: the `needs from` note (§5.4) and the stamp (§10.4). §8.3:
  a planner reads a sibling's decisions (§5.3). §8.4: the ripple's targets
  (§10.1) and the amend (§10.2).
- v0.10.0 §9.7: the heading list reads `## Node` where it read the old
  heading; rule 2 also covers a decision cited with a node id (§9.3) and
  the Source lines (§9.5). §9.8: the readings of §9.6.
- v0.10.0 §11.4: a graft adds the child to the parent's child-node table
  and diagram (§4.5).
- v0.10.0 §14.2: the conventions template of chapter 13.
- v0.10.0 §15.1: the rows of §14.1 are appended.
- v0.10.0 §15.3: the exceptions and the additions of §14.2.
- v0.10.0 §18.1: this document's §16.1 rows are appended.
- v0.10.0 chapter 19: this document's §14.4 terms are appended.
- v0.11.0 §7.1 and §12.4: a citation touch on the root also brings a moved
  source's Defines line up to date (§4.8).
- v0.11.0 §7.3, §7.6, §12.1 (the rows and the Touch paragraph), §12.5 (the
  two places that no longer use the em dash), appendix C.2a and appendix
  C.3: as chapter 12 says.
- v0.13.0 chapter 8: the conventions template also carries the edits of
  chapter 13.

### 14.4 Glossary additions

Reader, authored document, property, behaviour, project word, labelled
item, source id, child-node table, embedded child block, sibling need,
example payload, allowed repetition: each as chapter 2 defines them.

---

## 15. Evidence (informative)

### 15.1 The three samples

The planning of the first tutorial (its steps 1 to 7: the root spec, the
ADRs, the contract, three phase plans in parallel, reconcile, setup and one
context per phase) was run three times from the tutorial's two inputs. Each
step ran in a fresh agent session that read one skill. No code was written,
and no file was edited by hand.

| Sample | Rules | Result |
|--------|-------|--------|
| First (commit `e59c24d`) | The reader and the sentence rules only. | Clear, and about three times as long as the published documents. The owner: length is a defect too. |
| Second (commit `59d4b3b`) | Each fact once; the Overview as a labelled list; ids bare, with a list of references per document. | Near the published length. The owner: the reference list repeats what `## Sources` and the fixed places of the method already say. |
| Third (`review/2026-12-07-readable-simple-login/`) | The rules of this document, without chapter 5 and without the readings that the agents reported. | The owner accepted the structure on 2026-12-08. |

Lengths in words:

| Document | Published | Second | Third |
|----------|-----------|--------|-------|
| Root spec | 1,172 | 1,113 | 960 |
| Backend spec with its plan | 942 | 1,147 | 1,126 |
| Web spec with its plan | 1,071 | 1,484 | 1,621 |
| Integration spec with its plan | 517 | 1,040 | 785 |
| Contracts | 924 (two) | 1,016 (one) | 874 (one) |
| Phases | 6 | 9 | 8 |

The leaf specs are longer than the published ones mostly because the runs
planned more phases.

### 15.2 What the agents reported

Each agent was asked to report anything in its skill that was unclear or
that contradicted another part. Their reports are the source of §4.1's
Team rule, §4.4, §4.6, §4.7, chapter 7, §8.1 to §8.3, §8.5, §6.3 to §6.7,
chapter 9's readings, and §10.2 to §10.4.

### 15.3 What the third sample showed about sibling plans

Reconcile reported four gaps between the three plans and could close none:

| Gap | Rule that answers it |
|-----|----------------------|
| The integration phase sends the web app's API client to a base URL. The web plan gives the client none. | §5.1: the client's path, exports and base URL are a decision of the web node. |
| The integration phase expects the client to report two results by name. The web plan says "one result for each answer". | §5.1, the same decision. |
| The integration plan's `dev` script needs a script that starts the web app's dev server. The web plan names only `check`. | §5.1: script names are a decision of the node that owns each package. |
| The integration plan's Depends on names sibling nodes, and the plan page reports the line as not parsed. | §6.6. |

### 15.4 What has not been shown

- One model (Claude Fable 5.2) wrote all three samples, in sessions that
  also loaded the owner's personal writing rules. Whether another model
  writes as plainly from the skills alone is the portability trial of
  §17.2.
- The reviewers who raised the defects have not read the third sample. The
  owner accepted it for them.
- No code has been built from documents of the new shape. The regenerated
  tutorial is the first such run.
- Chapter 5 has not been run. The third sample predates it.
- The length limits ("about 150 words") were met by one model on one small
  system.

---

## 16. Decisions

### 16.1 Settled

Provenance as v0.10.0 chapter 18 defines it. "Sample" means the third
sample of §15.1 followed the rule; it is not a field test.

| Question | Decision | Provenance |
|----------|----------|------------|
| How documents become readable | Two methods together: the shape of the documents in the templates, and a described reader in the skills. No list of forbidden words (chapter 3). | reasoned-only (sample) |
| Repetition | Each fact is stated once; the allowed repetitions are a closed list (§3.4). | reasoned-only (sample) |
| Length | Near the published documents: about 150 words for a root Overview, 120 for any other (§4.3). | reasoned-only (sample) |
| Fragment or sentence | A property may be a fragment; behaviour is a full sentence (§3.2). | reasoned-only (sample) |
| A list of references | None, in any document. Each kind of id has one place, and the root's `## Sources` names the ids of each source (§4.8). | reasoned-only (sample) |
| One shared skill for the reader section | Inline copies held equal by a test: no harness resolves an include between skills (§3.1). | reasoned-only |
| The parent's shape | One child-node table and one `## Dependencies` section; no embedded child block, edge table or contract matrix (§4.5). | reasoned-only (sample) |
| Existing parents | Kept as they are and kept true; never converted (§4.9). | reasoned-only |
| The Team of a parent with children of several teams | No `Team` line; the table's column states them (§4.1). | reasoned-only (sample) |
| The root's `Sources` field beside `## Sources` | Both stay: the field lists the paths that tools read, the section describes them (§4.8). | reasoned-only |
| Where a rule lives | The Overview for behaviour a source requires; a `D{n}` for a choice. A phase states the first in its Scope and cites the second (§4.4). | reasoned-only (sample) |
| A proposed ADR after its file exists | The node spec keeps the id and the title only (§4.6). | reasoned-only |
| The heading of an open question, and the informative mark | A colon; "informative only, not decomposed" (§4.7, §4.8). | reasoned-only |
| The conventions template under another coding method | One template: neutral words, and method-specific sections marked in their heading (chapter 13). | reasoned-only |
| What a node needs from a sibling without a contract | Stated before planning; `hard` edges only (chapter 5). | reasoned-only |
| A decision or an ADR for a sibling need | A `D{n}` of the providing node when that node decides alone about its own surface; an ADR when the fact constrains how more than one node is built (§5.1). | reasoned-only |
| How a consumer's phase gets a sibling's decision | It cites `{node-id} D{n}`, and the phase context carries the text (§5.3, §9.3). | reasoned-only |
| A sibling need found during planning | A `note` entry that opens `needs from`; reconcile checks it before it drops it (§5.4, §10.3). | reasoned-only |
| The heading of the phase graph | `### Phase dependency graph`, the last subsection of `## Phase Plan` (§6.6). | field-tested (the published tutorials have it) |
| An assumption on an open question | In the Scope item, marked `(assumed, {OQ-id})`; no new entry type (§6.3). | reasoned-only |
| A plan of one phase | Allowed; the first-phase rules describe plans of two or more (§6.4). | reasoned-only (sample) |
| The word for a unit of work in a Size estimate | "tasks", under any coding method (§6.5). | reasoned-only |
| Depends on, for another node | Phase ids only; the other node is in Dependencies and on a dashed edge (§6.6). | reasoned-only |
| One rule in two phases under `interfaces-first` | The phase that implements the behaviour states it; the first phase names the type (§6.2). | reasoned-only |
| What an ADR's Context says about what is affected | Nothing by id: `affects` has it (§7.1). | reasoned-only |
| The opening sentence of a Decision | It names the choice, and no item repeats it (§7.2). | reasoned-only (sample) |
| A project word in an ADR | Introduced in Decision even when Context introduced it (§7.2). | reasoned-only (sample) |
| The shape of an example payload | Stated in the contract's Validation; a default shape for `api` and `event` (§8.3). | reasoned-only (sample) |
| The owner of the schema and the fixtures | Fixed by the method, so no line; the gate covers shared code only (§8.2). | reasoned-only |
| Who marks a question that a contract settles | `hsdd-contract`, the row and one paragraph; a routed `spec-touch` in an unattended run (§8.5, §12.1). | reasoned-only |
| Who writes the schema and fixture change of an amend | `hsdd-reconcile`, with the body, in one change (§10.2). | reasoned-only (sample) |
| The phase context's readability | Not a goal. It is complete, self-contained and verbatim (chapter 9). | reasoned-only |
| Headings and links copied into a context | As written: a contract's own headings at their level, the phase heading with its marks (§9.6). | field-tested (the published tutorials' contexts already do) |
| The frozen formats | Three stated exceptions, each read by no parser or by every parser (§14.2). | reasoned-only |
| `hsdd-auto`'s texts | Five step texts and two printed lines change words; no script reads differently (chapter 12). | reasoned-only |
| The labels of a contract's Validation | None is `schema`, `fixture` or `fixtures` alone, which `hsdd-auto` reads as a path line (§8.2). | reasoned-only (the reader's code was run on the template) |
| Which skills carry the reader section | The four that author a spec, a plan, an ADR or a contract, and `hsdd-adopt` (§3.1, chapter 11). | reasoned-only |
| The tutorials | simple-login is recorded again in this release; the index names each tutorial's release (chapter 13). | reasoned-only |

### 16.2 Deferred

| Deferred | Why |
|----------|-----|
| The reader section in `hsdd-intake`, `hsdd-checkpoint` and `hsdd-milestone` | Nobody has complained about their documents. They are written for a lead, and their shapes are frozen tables. |
| The second and third tutorials recorded again (0.14.1) | They build on the first tutorial's tree. The reviewers read the first one before the other two are spent. |
| A pending-section entry type for an assumption on an open question | Three parsers read the entry types. The mark of §6.3 is found by the existing sweep; a field run should show whether that is enough. |
| A pass that compares one plan with another | Chapter 5 removes the cause the samples showed. A general comparison needs a definition of what two plans must agree on, which no run has given. |
| The child-node table row quoted as a fact by `hsdd-auto` | It needs the unattended tree reader to parse the table, a behaviour change in a script. The printed line names the table instead (§12.3). |
| Converting an existing parent to the new shape | No reader asked for it, and a conversion rewrites documents that people have already reviewed. |
| The other template tokens that are an em dash (an empty Consumes or Produces line of the phase template, the reason after Collides with) | v0.11.0 §7.6 already admits other forms, and no reviewer named them. This release fixes only the two forms that the sample agents had to decide. |
| One payload format for every kind | Kinds and toolchains differ. §8.3 fixes where the shape is stated and gives a default for two kinds. |
| A measured length limit | "About 150 words" is checked by a person. A count in a script would count tables and ids as prose. |

### 16.3 Rejected

- **A list of forbidden words.** The defects were compression and the
  method's vocabulary. A word list fixes neither and grows without end.
- **A `## References` section.** Two samples carried one, as a subsection
  and as a last section. It restated what `## Sources` and the fixed places
  of ADRs, contracts and decisions already say.
- **Detailed subsections in the Overview.** The first sample had them and
  was three times as long.
- **One shared prose skill.** No harness resolves a dependency between
  skills, and a skill that invokes another does so at the model's choice.
- **Copying the Overview into the phase context.** It would remove the
  allowed repetition of §6.2, and it would give every phase of a node all
  of the node's behaviour, so a phase could no longer be scoped by what its
  Scope names.
- **A contract for every sibling need.** A script name or a port has no
  shape to validate, and a contract with no schema and no fixtures cannot
  be `stable` (v0.10.0 §3.4).
- **Letting reconcile edit a plan to close a gap between two plans.** It
  would decide for a node what its planner did not, outside a collision
  that a person arbitrated.
- **Dropping the root's `Sources` field.** v0.10.0 §2.6 requires the field
  wherever the section exists, and the unattended facts and the Source
  lines of a root planned as one node read it.
- **Rewriting the published tutorials in place.** A tutorial is a recorded
  run, one commit per stage. An edit would show documents that no run
  produced.
- **Polishing the phase context for a human reader.** The person reviews
  the phase in the plan. The context is what the agent is given.

---

## 17. Acceptance

### 17.1 Tests

Under `test/`, with Node's built-in test runner. At least:

- The section `## Writing for the Reader` is the same, word for word, in
  the five skills of §3.1, and equals the block of §3.2 of this document.
  Each of the five carries the gate of §3.3.
- No skill among the five, `hsdd-config` and `hsdd-reconcile` contains the
  word "References" (§16.3).
- `hsdd-spec`: the sections table of §4.2 with `## Sources` as its last
  row; the Overview's shape and its example; the test of §4.4; the field
  values of §4.1 (a Purpose of at most 25 words, Owns as comma lists,
  Isolation strategy as a list when it has parts, the place of Governed
  by); the columns of the child-node table; the Sources example with
  Authority, Governs and Defines, and the root field without the
  informative sources; the Team rule; the entry of a proposed ADR; the
  colon heading; the Touch paragraph of §12.1; the gates of chapter 13;
  the unattended row of §12.1, word for word.
- `hsdd-spec`'s conventions template: "tasks" in the sizing line, the
  three marks "(coding method `openspec` only)", and the two lines on
  sibling needs.
- `hsdd-phase-plan`: the Scope template as a nested list; the mark
  `(assumed, {OQ-id})` of §6.3; the first-phase rule and the plan of one
  phase (§6.4); the template lines of §6.5; the five checklist items of
  §6.7, verbatim, and none of the four items they replace; the heading
  `### Phase dependency graph`; the line of §6.8; the parent's
  `## Dependencies` in process step 2; the `needs from` line in the
  pending template; no "OpenSpec tasks" in the template, the sizing rule
  or the checklist; the unattended rows of §12.1, word for word.
- `hsdd-adr`: the shape sentences of §7.1 and §7.2; the link gate of §7.3
  and the reduced entry of a proposal; the two rows and the sentence of
  the table "ADR or node-local `D{n}`?" (chapter 13).
- `hsdd-contract`: the Versioning template of §8.1 with no line for the
  version or the status; the Validation template of §8.2 with its four
  labels, none of which `hsdd-auto`'s contract reader takes as a path (the
  test runs the reader on the template); the default fields of §8.3; the
  gate on shared code; the paragraph of §8.5; the unattended row of §12.1,
  word for word.
- `hsdd-config`: `## Node` in the template and the old heading nowhere in
  the skill, the user's guide or the interactive guide; the Source line;
  the heading and the order of a decision cited with a node id (§9.3); the
  order of the open-question lines (§9.4); the readings of §9.6, one
  assertion each.
- `hsdd-reconcile`: the ripple's targets by shape (§10.1); the schema and
  fixtures changed with the body (§10.2); the three cases of §10.3; the
  stamp of §10.4; the unattended rows of §12.1, word for word.
- `hsdd-adopt`: the child-node table in step 4, and no instruction to embed
  a child's block.
- Every copy of the field-block reader (summary, intake, seal) reads a
  Scope written as a list; the plan page renders it as a list; a sweep
  still finds a sha in it; `hsdd-auto`'s tree reader reads the phase's
  contracts and ADRs around it.
- A fixture tree in the new shape (a parent with a child-node table and no
  embedded child block, a root with labelled Sources as its last section,
  leaf plans with Depends on cells of phase ids and `none`) goes through
  `summary.mjs extract plan` with every node and every phase read and
  nothing reported as not parsed.
- `test/auto-render.test.mjs`: the templates of `root-spec`,
  `mid-level-spec`, `graft`, `citation-touch` and `phase-plan` carry the
  texts of §12.2, and the other ten the texts of v0.11.0 appendix C.3. The
  two printed lines of §12.3 are asserted where `facts.mjs` and
  `dispatch.mjs` are tested.
- The README carries the sentence of chapter 13, the tutorial index names
  the release of each tutorial, and the interactive guide has no control
  labelled "axis".
- This document and every text that the release adds contain no em dash.
- The whole suite passes with `node --test test/*.test.mjs`.

### 17.2 Trials

A trial runs one skill in a fresh agent session against a sandbox: a new
git repository that holds only the first tutorial's two inputs. The brief
names the skill file, the sandbox and the user request from the tutorial's
process log. It tells the agent to do the work, to write only inside the
sandbox, and to report the files written, their word counts, and anything
in the skill that was unclear or contradictory.

- **After the skill edits:** one trial per changed area (`hsdd-spec` at the
  root, `hsdd-adr`, `hsdd-contract`, `hsdd-phase-plan` for the three nodes
  in parallel, `hsdd-reconcile`, `hsdd-config`). Each passes when the
  output follows the chapter it exercises and the agent reports no reading
  that it had to guess. A reported gap is fixed in the skill and the trial
  is run again.
- **Chapter 5:** in the `hsdd-spec` trial, the edge from the web app to the
  integration node names a decision, and that decision states the client's
  path, exports and base URL. In the planning trial, reconcile reports none
  of the first three gaps of §15.3.
- **Portability:** the tutorial's steps 1 to 4 on Claude Sonnet 5.5, in a
  profile without the owner's writing rules. The result is compared with
  the third sample on these checks: the root Overview is a labelled list of
  at most 180 words (the limit of §4.3 with a fifth of slack) with no
  paragraph before it; no document has a
  list of references, an embedded child block, an edge table or a contract
  matrix; `## Sources` is last and has Defines lines; every Scope is a list
  and no item is longer than two sentences; every phase parses; no term of
  the method stands outside a field name, a field value or a heading; and a
  reader of the root, one leaf spec and one ADR finds no sentence that must
  be read twice. A failed check is a defect of the skill text, fixed there,
  and the trial is run again.

### 17.3 Documentation and skill texts

The skills carry the edits of chapter 13. The user's guide shows the new
shapes in every section that shows a document and has its upgrade section;
the headings that the interactive guide links to keep their text. The
interactive guide's root-spec cards show the new shape, and the docs site
builds from it. The README's skill count stays thirteen. The changelog
entry names the upgrade effects of §14.1.

### 17.4 The tutorial and the reviewers

The first tutorial is recorded again: planning by the trial method with the
owner's answers, execution by the project's coding method, one commit per
stage, the walkthrough data regenerated from that history. Its gates pass
and every phase has a signed verification doc. A sign-off by delegation
(v0.10.0 §10.2) counts, and the owner ratifies it at the next checkpoint.
A decision that the owner's answers cover is recorded as the owner's. A
decision that they do not cover is marked "owner proxy" in the process
log, so that the owner can check it.

After the release, the reviewers who raised the defects of §1.1 read the
regenerated tutorial. Each of the five defects is checked against it. A
defect that a reviewer still finds is recorded with the file and the line,
and decides what 0.14.1 changes before the other two tutorials are recorded
again.
