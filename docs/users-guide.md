# HSDD User's Guide

This guide shows HSDD on three worked examples, then covers running a
project week to week. Each example goes prompt by prompt: what you type,
which skill answers, and the files it writes. The rules behind every step
are in the [methodology specification](../spec/hsdd-spec-v0_10.md), the
single current spec, with the [v0.11 delta](../spec/hsdd-spec-v0_11.md)
for unattended runs; the superseded delta series remains in `spec/` as
history. The [interactive guide](guide/index.html) draws the same examples
step by step, and the [tutorials](tutorial/) are complete recorded runs on
a real repository.

| If you | Start with |
|--------|------------|
| are new to HSDD | [How HSDD works](#how-hsdd-works), then [Example 1](#example-1-a-simple-project-single-level) |
| are planning a system several teams build | [Example 2](#example-2-a-multi-level-system) |
| are bringing an existing codebase in | [Example 3](#example-3-a-brownfield-system-adopt-intake-promote) |
| are starting a new project that already has a little code | [Starting a tree when some code already exists](#starting-a-tree-when-some-code-already-exists) |
| lead the project once implementation starts | [Running the project](#running-the-project) |
| want the planning chain to run without you | [Unattended runs](#unattended-runs) |
| want the phases as tickets in JIRA | [Publishing the phases to JIRA](#publishing-the-phases-to-jira) |
| have a project that drifted outside the method | [Outside the loop](#outside-the-loop) |
| are upgrading a project to a newer release | [Upgrading](#upgrading) |

## Before you start

Install the fourteen skills (see the [README](../README.md)). They are all
you need. A new project builds each phase with the vanilla method, which
needs only a coding agent that can read and edit files, run commands and
use git. OpenSpec and superpowers are two other coding methods that you can
choose instead. OpenSpec needs the OpenSpec CLI. Superpowers needs
[Obra's superpowers](https://github.com/obra/superpowers) plugin; HSDD
composes with its test-driven development, verification and code-review
skills instead of re-implementing them.
[Example 2, Step 5](#step-5-configure-and-switch-phase-context) compares
the three. The HSDD loop, in one line:

> decompose -> contract -> phase-plan (parallel across leaf-parents) ->
> reconcile -> configure -> one coding cycle per phase (the vanilla method,
> OpenSpec or superpowers) -> human review -> repeat.

One principle is worth taking in early: **depth and ceremony are costs.**
Use exactly as many levels and artifacts as the system needs, and no more.
In Example 1 the root is its own leaf-parent; Example 2 needs two levels of
nodes under its root. Each is right for its system.

---

## How HSDD works

*In the interactive guide:* [Why HSDD](guide/index.html#why-1) · [Decompose](guide/index.html#tree-1)

### Plain OpenSpec vs HSDD

Plain OpenSpec drives the whole system from one spec through one cycle, so every
session carries the entire spec as context. HSDD decomposes the system into a tree
of nodes coupled by versioned contracts, then runs one isolated OpenSpec cycle per
leaf phase. Each cycle sees only its phase plus the contract interfaces it
consumes.

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TB
    subgraph os ["Plain OpenSpec: one spec, one cycle"]
        direction TB
        os_spec["Whole-system spec"]
        os_cycle["One OpenSpec cycle<br/>context: the entire spec"]
        os_sys["Whole system"]
        os_spec --> os_cycle --> os_sys
    end

    subgraph hs ["HSDD: tree of nodes, one cycle per leaf phase"]
        direction TB
        h_root["Root spec"]
        h_nodes["Recursive nodes<br/>+ versioned contracts"]
        h_leaves["Leaf phases"]
        h_cyc["One isolated OpenSpec cycle per phase<br/>context: one phase + consumed contracts"]
        h_sys["Integrated system"]
        h_root --> h_nodes --> h_leaves --> h_cyc --> h_sys
    end

    style os fill:none,stroke:#d97706,stroke-dasharray: 5 5,stroke-width:2px,color:#d97706
    style hs fill:none,stroke:#059669,stroke-dasharray: 5 5,stroke-width:2px,color:#059669
    style os_spec fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style os_cycle fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style os_sys fill:#d1fae5,stroke:#059669,color:#1e293b
    style h_root fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style h_nodes fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style h_leaves fill:#d1fae5,stroke:#059669,color:#1e293b
    style h_cyc fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style h_sys fill:#d1fae5,stroke:#059669,color:#1e293b
```

The OpenSpec cycle itself is unchanged. HSDD only decides what each cycle sees and
in what order cycles run. The same holds for the two other coding methods, the
vanilla method and superpowers: HSDD writes the phase context, and the method plans
and builds the phase. Under the vanilla method one coding session does it from one
file that HSDD writes ([Example 1, Step 4](#step-4-configure-run-review)); under
superpowers the method's own skills do it
([Example 2, Step 5](#step-5-configure-and-switch-phase-context)).

### The HSDD workflow

The one-line loop above, drawn out. Planning is done once per node and rarely
rewritten. Execution repeats once per phase: switch the context, run the cycle,
generate the verification doc, and pass a human review gate before moving on.

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    bd["Brain-dump / product idea"]

    subgraph plan ["Plan (intent): once per node"]
        direction TB
        decompose["hsdd-spec<br/>decompose into nodes (recursive)"]
        contracts["hsdd-contract<br/>versioned contracts + registry"]
        leaf{"Node small<br/>enough to phase?"}
        phaseplan["hsdd-phase-plan<br/>ordered phases, gates, review tiers"]
        reconcile["hsdd-reconcile<br/>drain pending governance updates"]
        decompose --> contracts --> leaf
        leaf -- "no: decompose further" --> decompose
        leaf -- yes --> phaseplan
        phaseplan --> reconcile
    end

    subgraph exec ["Execute (mechanism): one loop per phase"]
        direction TB
        config["hsdd-config<br/>inject phase + consumed contracts only"]
        cycle["Coding cycle<br/>vanilla, OpenSpec or superpowers"]
        verify["Verification doc<br/>hsdd/verify/{phase-id}.verification.md"]
        gate{"Human review<br/>+ manual verify"}
        config --> cycle --> verify --> gate
        gate -- changes --> cycle
    end

    more{"More phases<br/>or nodes?"}
    done["Integrated system"]

    bd --> decompose
    reconcile --> config
    gate -- approved --> more
    more -- "yes: next phase" --> config
    more -- all done --> done

    style plan fill:none,stroke:#7c3aed,stroke-dasharray: 5 5,stroke-width:2px,color:#7c3aed
    style exec fill:none,stroke:#2563eb,stroke-dasharray: 5 5,stroke-width:2px,color:#2563eb

    style bd fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style decompose fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style contracts fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style leaf fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style phaseplan fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style reconcile fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style config fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style cycle fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style verify fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style gate fill:#fef3c7,stroke:#d97706,color:#1e293b
    style more fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style done fill:#d1fae5,stroke:#059669,color:#1e293b
```

The single amber node is the human review gate. Every leaf phase ends there, at a
depth set by its review tier (`gate-only`, `spot-check`, or `full-review`).

### Review tiers

`hsdd-phase-plan` assigns one tier per phase, based on risk rather than size. The
tier sets how much attention the gate gets **and** the artifact profile of the
cycle: a `gate-only` phase skips `design.md` and gets a slim verification doc;
a `spot-check` phase skips `design.md` unless the phase settles a real design
decision, and gets a short verification doc; a `full-review` phase produces the
full set. Every phase still ends at the gate and still produces a verification
doc. Only the depth scales with the tier.

- **`gate-only`** is for scaffolding, types and boilerplate. A wrong turn here
  is cheap and mechanical to catch, so the automated gate (e.g. `cargo test`)
  passing is enough: you're notified and move on without reading the diff.
  Examples: `linkcheck.1` and `acme.backend.auth.1`, both "Types + contract"
  phases with no logic yet to get wrong.
- **`spot-check`** is for well-constrained phases with a clear contract, where
  the output's shape is easy to eyeball without tracing every line. Glance at
  the diff, confirm the gate passed, proceed. Examples: `linkcheck.2`, a pure
  `HTML -> [Url]` extractor, and `acme.backend.auth.3`, the session store,
  both narrow, single-purpose and easy to sanity-check at a glance.
- **`full-review`** is for orchestration, business logic, integrations and
  security, where mistakes are expensive and not obviously visible in a diff.
  Read the diff, run the manual verification steps from the phase's
  verification doc, and think through edge cases before approving. Examples:
  `linkcheck.3`, the HTTP checker with retries and timeouts, and
  `acme.backend.auth.2`, token issuance, whose manual verification runs
  before sign-off in Step 6 of Example 2.

See the [methodology spec](../spec/hsdd-spec-v0_10.md), chapter 7 for how the
tier interacts with the review sitting and the sizing floor, and chapter 10
for the tier-scaled artifact profile.

### Where everything lives

Every HSDD artifact lives under one root directory, `hsdd/`, with singular
directory names; only OpenSpec's own files, the per-phase contexts and the
plan files of the vanilla method stay outside it. This is the default
layout the skills emit (override it in `hsdd/conventions.md`; spec §14.1
has the full tree):

```text
hsdd/conventions.md                        naming, layout, and process conventions
hsdd/spec/{node-id}.md                     node specs and phase plans
hsdd/verify/{phase-id}.verification.md     per-phase verification docs
hsdd/contract/{slug}.md + INDEX.md         first-class contracts (registry generated)
hsdd/contract/schema/, hsdd/contract/fixture/  executable validation; a contract is stable only with one of these
hsdd/adr/{nnn}-{title}.md + INDEX.md       cross-cutting decisions (hsdd-adr, registry generated)
hsdd/scripts/gen-registry.mjs              registry generator (copied from hsdd-contract)
hsdd/scripts/seams/                        seam extractor (copied from hsdd-adopt; adopted trees only)
hsdd/scripts/summary/                      hsdd-summary's scripts (copied verbatim)
hsdd/scripts/checkpoint/                   atlas script (copied verbatim from hsdd-checkpoint; present after the first checkpoint)
hsdd/scripts/seal/                         seal scripts (copied verbatim from hsdd-seal; sealed trees only)
hsdd/scripts/sweep/                        sweep script (copied verbatim from hsdd-intake; swept trees only)
hsdd/scripts/auto/                         hsdd-auto's scripts (copied by its first setup step; unattended runs only)
hsdd/scripts/jira/                         hsdd-jira's scripts (copied verbatim by the skill)
hsdd/templates/verification.md             verification-doc template, copied from hsdd-config
hsdd/management/                           management layer (progress reports, execution plans, milestones, intake records, atlas), written only by hsdd-checkpoint, hsdd-milestone and hsdd-intake (intake records)
hsdd/management/archive/                   sealed milestone documents (closed campaigns)
hsdd/summary/                              optional reading aids (hsdd-summary): summary.html, checkpoint.html
hsdd/auto/, hsdd/judgement/                an unattended run's records and its decision ledger (hsdd-auto)
hsdd/jira/                                 the JIRA site and project key (config.json) and the sidecar (tickets.json) of hsdd-jira
openspec/                                  config.yaml + one change per phase (OpenSpec method)
hsdd-context/{phase-id}.md                 generic phase context, written by /hsdd-phase before each phase
hsdd-context/vanilla/{phase-id}.md         the same context with the Procedure and the Rules, for one coding session (vanilla method)
hsdd-context/vanilla/{phase-id}.plan.md    the plan file, written by the coding session and ticked task by task (vanilla method)
hsdd-context/superpowers/{phase-id}.md     the same context as a spec for superpowers' writing-plans (superpowers method)
```

The files under `hsdd-context/` live in the implementation repo and are
committed on the phase's branch. The plan file is the only one that the
coding session writes; the phase switch never writes it.

**Where to run `openspec init`:** only a project on the OpenSpec method runs
it, once, at the repo root (the directory that holds `hsdd/`). One HSDD tree
has one OpenSpec project. Every phase, across every node, is a change under
that single `openspec/changes/`; phases are kept apart by the per-phase
context switch (`hsdd-config`), not by separate projects. A project on the
vanilla method or the superpowers method has no OpenSpec project to
initialize: the vanilla method needs only a coding agent, and superpowers
needs its plugin.

When the code lives in several repositories, the tree still has one home.
The standalone-spec-repo profile keeps one HSDD tree in its own repo,
mounted at `hsdd/` in each implementation repo. On the OpenSpec method,
`openspec init` runs once per implementation repo. Never give a second
repo its own `hsdd/spec/`; one project has one tree (see
[Multi-repo projects](#multi-repo-projects)).

---

## Example 1: A simple project (single level)

*In the interactive guide:* [Decompose](guide/index.html#tree-1) · [Plan phases](guide/index.html#phases-1)

Sometimes the whole system is small enough that there is nothing to decompose:
the root node is already a leaf-parent, and you go straight to phases. HSDD does
not force a tree on you.

**The project:** `linkcheck`, a CLI that crawls a site and reports broken links.

### Step 1: Spec it

```text
You: "Write a high-level spec for linkcheck, a CLI that crawls a site and
      reports broken links."
```

`hsdd-spec` runs at the root. It recognizes the project is one coherent
responsibility that fits a handful of phases, so it marks the root a
**leaf-parent** rather than inventing sub-nodes.

Every document the skills write is written to be reviewed by an engineer
before anything is built from it. A node spec opens with a field block: one
line per field, with a Purpose of one sentence. The `## Overview` that
follows is a short list of labelled items with no paragraph before it. At
the root the labels are Primary flows, Hard constraints, Success criteria
and Assumptions, and a label with nothing to say is left out.
`hsdd/spec/linkcheck.md`:

```markdown
# linkcheck: Broken Link Checker CLI

- **Kind:** leaf-parent (root)
- **Purpose:** Crawls a site, checks every link it finds, and reports the broken ones.
- **Owns:** the crawler, the link checker, the report, the command line
- **Does not own:** fixing broken links
- **Consumes:** none
- **Produces:** [linkcheck-report@v1]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** HTML parsing and report formatting are pure and are tested with fixtures. The tests mock the HTTP checker.

## Overview

- **Primary flows:** A user runs `linkcheck` with a start URL. The tool
  crawls the site and prints a report of the broken links.
- **Hard constraints:**
  - Crawls only the host of the start URL.
  - If any link is broken, the tool exits with a non-zero code.
- **Success criteria:** A site of 1,000 pages is checked in under 5 minutes.
```

The input was a one-line prompt, so the spec has no `Sources` field and no
`## Sources` section. The phase plan of Step 3 is added to this same file,
after the Overview.

For a project this small there is just one outward contract (the report format).
The "contracts" between phases are simply the domain types defined in phase 1.

### Step 2: One contract

```text
You: "Define the linkcheck-report contract."
```

`hsdd-contract` writes `hsdd/contract/linkcheck-report.md` with frontmatter plus the
report schema (JSON shape and exit codes), and the contract's executable
validation artifact, `hsdd/contract/schema/linkcheck-report.schema.json`,
from that Interface. Then it regenerates the registry:

```bash
node hsdd/scripts/gen-registry.mjs
```

### Step 3: Phase-plan

```text
You: "Write the phase plan for linkcheck."
```

`hsdd-phase-plan` orders the phases by the project's ordering policy
(`interfaces-first` unless `hsdd/conventions.md` says otherwise), each one
PE (at most 8 tasks of the coding method's plan). It writes a
`## Phase Plan` section into `hsdd/spec/linkcheck.md`. The section opens
with the node's default gate, `` **Default gate:** `cargo test` ``, and the
phase summary table:

| Phase | Name | Tier | Size | Depends on |
|------:|------|------|------|------------|
| linkcheck.1 | Types + report contract | gate-only | small | none |
| linkcheck.2 | HTML link extractor | spot-check | small | linkcheck.1 |
| linkcheck.3 | HTTP checker | full-review | medium | linkcheck.1 |
| linkcheck.4 | Crawl + report + CLI | full-review | medium | linkcheck.2, linkcheck.3 |

The Depends on column names phases by their full ids, or `none`.

Each phase then has its own section. Its Scope is a list of what the phase
delivers, one full sentence per item, starting with a verb. A fact that a
contract, an ADR or a node decision already states is cited by its id and
not written again. The section of the first phase:

```markdown
### linkcheck.1: Types + report contract

- **Consumes:** none
- **Produces:** [linkcheck-report@v1]
- **Scope:**
  - Create the `linkcheck` crate with its test command.
  - Add the types `Link`, `LinkResult` and `Report`, as the schema of `linkcheck-report@v1` defines them.
  - Add a test that checks a report against the schema of `linkcheck-report@v1`.
- **Size estimate:** ~5 files (~150 lines), <= 4 tasks
- **Gate:** node default plus contract replay for linkcheck-report: `cargo test --test report_contract`
- **Verification:** A sample report that the types produce passes the schema check.
- **Review tier:** gate-only
- **Dependencies:** none
```

After the last phase section, under the heading
`### Phase dependency graph`, the plan draws the dependencies as a Mermaid
flowchart:

```mermaid
flowchart TD
    l1["linkcheck.1<br/>Types + report contract"]
    l2["linkcheck.2<br/>HTML link extractor"]
    l3["linkcheck.3<br/>HTTP checker"]
    l4["linkcheck.4<br/>Crawl + report + CLI"]

    l1 --> l2
    l1 --> l3
    l2 --> l4
    l3 --> l4
```

Phase 1 produces `linkcheck-report@v1`, so its Gate includes the contract
replay: the phase's real output must validate against the schema
`hsdd-contract` wrote in Step 2, and the contract can only become `stable`
because that artifact exists. Read the schema before you plan on it:

```bash
$EDITOR hsdd/contract/schema/linkcheck-report.schema.json   # the JSON shape the report emits
```

The contract's `## Validation` section names that path. A phase never
writes it; a schema that turns out wrong is caught by the replay and fixed
at the root through `hsdd-contract`.

The plan ends with a `## Governance updates (pending reconcile)` section
(confirming the `linkcheck-report@v1` phase ids). Even serial, finish planning
with a quick reconcile:

```text
You: "Drain the pending governance updates."
```

`hsdd-reconcile` applies the confirms, flips the contract to
`phase_ids: final` and `status: stable`, and regenerates the registry. With
one node this takes a minute; the same step is what makes parallel planning
safe in Example 2.

### Step 4: Configure, run, review

Each phase is built by one coding cycle, and the project's coding method
decides what that cycle is. A new project is seeded with the **vanilla
method**, so this example uses it. Under the vanilla method, one coding
session builds one phase from one file, with what the coding agent already
has: its planning, its tools, and its skills when it has some. The method
adds no tool of its own. It has four parts:

- the **vanilla derivative**, a file that the phase switch writes before
  the phase;
- a coding session that follows the derivative, started by a one-line
  **entry prompt**;
- the **plan file**, which the session writes before it changes any code;
- the **verification doc**, which the session writes last, as under the
  other methods.

```text
You: "Set up the vanilla method for this project."
You: "/hsdd-phase linkcheck.1"                          (switch context)
You: "Implement hsdd-context/vanilla/linkcheck.1.md"    (the entry prompt, in a coding session)
```

Setup runs once per project. Under the vanilla method it records the method
and copies the verification-doc template; there is no OpenSpec config to
write. The other two prompts are given once per phase.
[Example 2, Step 5](#step-5-configure-and-switch-phase-context) shows the
other two methods, OpenSpec and superpowers, and how to choose between the
three.

#### The switch writes the vanilla derivative

`/hsdd-phase linkcheck.1` runs the phase switch of `hsdd-config`. It writes
two files in the implementation repo: the generic phase context,
`hsdd-context/linkcheck.1.md`, and the vanilla derivative,
`hsdd-context/vanilla/linkcheck.1.md`. The derivative is the generic phase
context, word for word, with the order of work and the rules added before
it:

- a short header that tells the session how to proceed;
- a **Procedure** of nine steps, the order of work;
- a **Plan check**, which the session's plan must pass;
- the form of the **plan file**;
- the **Rules** that the phase context's Discipline section does not
  already state;
- a **Completion check**, which the session copies into its final report.

The switch checks that the copy of the phase context in the derivative is
equal to the generic file. Its report lists the files it wrote and prints
the entry prompt.

Here is part of a derivative from a real run. It is not from linkcheck: it
is the first backend phase of the [simple-login](tutorial/simple-login/)
project, a small login service in TypeScript, built again under the
vanilla method in a trial on Claude Code. The phase,
`simple-login.backend.1`, is `gate-only`, like `linkcheck.1`. The lines
with `...` are shortened:

```markdown
<!-- hsdd-derivative {"method":"vanilla","phase":"simple-login.backend.1","spec":"74616f0","date":"2026-12-10"} -->
# Current Phase: simple-login.backend.1 - Package, types and fixture rig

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
2. If hsdd-context/vanilla/simple-login.backend.1.plan.md exists, a session started
   this phase before. Do not plan again, and skip steps 3 and 4. ...
3. Write the plan before any code. ...
4. Before the first change to the code, write the commit the phase starts
   from into the plan file. ...
5. Build one task at a time. Write the task's test and run it. ...
6. Read the diff of the whole phase, from the commit of step 4, against
   the Goal and the Rules. ...
7. Run the gate `cd backend && npm run typecheck && npm test` and keep its output. ...
8. Do the last task. Write the verification doc that the Discipline
   section names: ...
9. Copy the Completion check below into the report and tick each item
   that holds. ...

## Plan check
...

## Plan file
...

## Rules

The Discipline section below holds together with these.

1. Review tier gate-only: no design discussion in the plan; slim verification doc.
...

## Completion check
...

<!-- hsdd-phase-context:begin -->
# Current Phase: simple-login.backend.1 - Package, types and fixture rig
...
<!-- hsdd-phase-context:end -->
```

The header is what lets the entry prompt be so short. It tells the session
not to reopen the design, that you ask for every step including the
commits, and that it commits on the branch it starts on and makes no branch
of its own.

#### Start the session with the entry prompt

Start a coding session in the implementation repo, on the branch where the
phase is built (the conventions' execution protocol says which), and give
it the entry prompt:

```text
Implement hsdd-context/vanilla/linkcheck.1.md
```

Any wording that names the file and asks for the work is an entry prompt.
The file carries everything else, so a longer prompt adds nothing. You may
add an instruction of your own. It serves the Procedure and the Rules; it
does not replace them.

**Name the vanilla derivative, not the generic phase context.** The prompt
names `hsdd-context/vanilla/{phase-id}.md`, never `hsdd-context/{phase-id}.md`.
A session that is given the generic phase context still has its Discipline
section, so it knows the test-first rule, the governance freeze, the
contract rules and the verification doc. But it has no Procedure, no Plan
check, no plan file, no Rules and no Completion check. Nothing in the
generic file can warn the session, because that file is the same for every
method. Two things protect you: the switch's report prints the right
prompt, so copy it from there; and at review, a phase with no plan file and
a report with no Completion check tells you that the session was given the
wrong file.

#### What the session does

The session follows the Procedure:

1. It reads the whole derivative, then the project documents that Rule 8
   names, and the code and the tests that the phase will change.
2. If the plan file already exists, an earlier session started this phase.
   The session does not plan again. It checks the plan file against the
   Plan check and continues at the first task that is not ticked.
3. It writes the plan before any code. It uses the harness's built-in
   planning (a plan mode, a plan tool or a task list) when there is one,
   and changes the plan until the Plan check holds. If the harness asks you
   to approve the plan, the session waits for your answer. Then it saves
   the plan file.
4. It writes the commit the phase starts from into the plan file and runs
   the tests that the node's code already has. If one fails, it stops: a
   phase starts from a passing tree.
5. It builds one task at a time. It writes the task's test, runs it and
   sees it fail, writes the least code that makes it pass, ticks the task
   in the plan file and commits. Each task is one commit.
6. It reads the diff of the whole phase against the Goal and the Rules. At
   `full-review` a second agent then reviews the same diff (the agent
   review, below). The session fixes each finding test-first, or keeps it
   for Outstanding in the verification doc, and commits the fixes in one
   commit.
7. It runs the gate and keeps the output.
8. It writes the verification doc, with the gate's output under Observed
   and the Sign-off left for you, and commits it with the plan file.
9. It reports. The report has the Completion check with each item ticked,
   the commits, the gate's output, the paths of the plan file and the
   verification doc, and every Outstanding item and Learning.

Every commit names the phase id. Every claim that a test passes or a task
is done cites the command that was run and the output it printed.

When the session must not go on, it **stops**: it writes what blocks the
work under Outstanding in the verification doc, commits, reports, and does
nothing more. It stops when a test fails before the first change, when the
derivative contradicts itself or the code, when a project document
contradicts the Rules or the phase context, when a Goal item cannot be
built inside the Rules, and after three failed fixes of one failure. It
never guesses. You settle a stop as under any method: a contract gap goes
to the root through `hsdd-contract`, a plan gap through `hsdd-phase-plan`,
and a gap in a project document to whoever owns that document. Then you
run the switch again and give the same entry prompt. The new session finds
the plan file and continues from it.

**The agent review.** At `full-review`, step 6 asks for an **agent
review**: a second agent, one that did not write the code, reviews the
whole diff of the phase once, against the derivative. The session starts
it as a subagent or as a fresh session, and gives it the derivative and the
diff and nothing else. An agent that wrote code tends to read that code as
correct; an agent that did not write it reads it fresh. The agent review
costs one more agent run per phase. It happens once, on the finished phase,
and not after every task. A review after every task would find a mistake
in an early task sooner, but it costs up to seven more agent runs per
phase. That cost is a reason people give for not using the superpowers
method, and the vanilla method is meant to be the cheap one. On a harness
that can start no second agent, no agent review runs: the session reads
the diff a second time itself and says so in its report, so that you know
and can have a fresh session review the diff. At `gate-only` and `spot-check` there
is no agent review, and step 6 is the session's own reading of the diff.
The agent review is not the human review: you still review the phase at
its tier and sign the verification doc.

In the real run, a Claude Code session was given the entry prompt alone,
with no other instruction. The backend had no code yet, so there were no
tests to run before the first change. The session wrote the plan file and
committed it, then built three tasks. Each task's test failed first because
the module it tests did not exist yet
(`Cannot find module '../src/fixtures.ts'`), and each task ended in its own
commit. The phase's commits, newest first:

```text
119f8f1 simple-login.backend.1: verification doc
8dfc5fc simple-login.backend.1: types and interfaces
4bb5ab1 simple-login.backend.1: schema check and fixture root test
d0a3726 simple-login.backend.1: backend package and fixture loader
142534e simple-login.backend.1: plan
```

#### The plan file

The session saves its plan as `hsdd-context/vanilla/{phase-id}.plan.md`,
after the Plan check passes and before the first change to the code. The
form is fixed and short: the commit the phase starts from, one item per
task with the Goal items it delivers and the test it starts with, and
design notes when the review tier asks for them. The session ticks a task
in the commit that completes it, and changes the file when the plan
changes during the work.

The plan file is a record and an aid, not a gate. You do not have to read
it before the session goes on, and no skill or script reads it. It serves
two readers: you, when you want to see how the phase was cut into tasks,
before or after the code; and a session that resumes the phase, which
continues from it instead of planning again.

The whole plan file of the real run, at the end of the phase:

```markdown
<!-- hsdd-plan {"method":"vanilla","phase":"simple-login.backend.1"} -->
# Plan: simple-login.backend.1 - Package, types and fixture rig

Starts from: 7f758da

## Tasks

- [x] 1. Create the `backend/` package (TypeScript, Node 24 type stripping, Fastify 5, Vitest, `typecheck` and `test` scripts) and the fixture loader that reads every case of `hsdd/contract/fixture/login-api/` in place.
  - Delivers: Goal 1 (package and scripts), Goal 5 (loading the fixture cases)
  - Test first: `test/fixtures.test.ts` expects `loadFixtures()` to return 20 cases, each with its `case` equal to its file name; fails because `src/fixtures.ts` does not exist.
- [x] 2. Add the schema check of a body against a named definition, and the root check of each fixture file.
  - Delivers: Goal 5 (checking a body against a definition), Goal 6 (each fixture matches the schema root)
  - Test first: `test/schema.test.ts` expects every fixture file to match the schema root, a fixture's 200 body to match `loginSuccess` / `profile`, and a wrong body to fail; fails because `src/schema.ts` does not exist.
- [x] 3. Define the answer-body types, `Account`, `Session`, the sign-in outcome union, `Clock`, `RandomSource`, `CredentialCheck` and `SessionStore`.
  - Delivers: Goal 2, Goal 3, Goal 4
  - Test first: `test/types.test.ts` uses `expectTypeOf` on the types; `npm run typecheck` fails because `src/types.ts` does not exist.
- [x] 4. Write the verification doc
```

It has no `## Design notes` section, because the phase is `gate-only` and
Rule 1 asks for no design discussion. A `full-review` phase has one;
Example 2, Step 5 shows two of its notes.

#### When your repository has its own rules

Many repositories already say how their code is written and structured:
an `AGENTS.md` or a `CLAUDE.md` for coding agents, an `ARCHITECTURE.md` or
a `CONTRIBUTING.md` for people, a harness's rules files. HSDD calls these
**project documents**. The phase context does not carry them, because it
copies only from the governance files under `hsdd/`, and a coding agent
loads some of them by itself and not others. So under the vanilla method
the switch finds them and names them in Rule 8 of the derivative:

- first, each path in the optional `**Project documents:**` line of
  `hsdd/conventions.md` that exists in the implementation repo;
- then each of `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE.md`,
  `CONTRIBUTING.md` and `.cursor/rules/` that exists at the root of the
  implementation repo.

Add the line when your documents live somewhere else:

```markdown
**Project documents:** docs/architecture.md, docs/style.md
```

`none`, or no line, means only the documents at the root. A path in the
line that does not exist is left out, and the switch's report names it.
(Under the standalone-spec-repo profile, where one conventions file serves
several implementation repos, the path is left out without a report.) The
switch copies no text from the documents: the session reads them at step 1.

The session follows them. It writes nothing that contradicts them, and
where they give a pattern, a structure or a name, it uses that and invents
no other. If one of them forbids a commit or a command that a step asks
for, the session does not do it, and names the step and the document in
its report. If a project document contradicts the Rules, the Discipline
section or the phase context, the session stops. For example, an
`ARCHITECTURE.md` forbids what a contract's Interface requires, or it says
that tests are written after the code. A person closes that gap, in
governance or in the document.

The repository of the real run had no project document, so its Rule 8
names only "every instruction file the harness loads": the files, such as
`CLAUDE.md`, that a coding agent loads into a session by itself.

#### Review the phase

The session's last commit holds the verification doc,
`hsdd/verify/{phase-id}.verification.md`, from the same template and at the
same depth as under any other method. The first sections of the one from
the real run (the test runner's line with a local path is shortened to
`...`):

````markdown
## Commands to run
```sh
cd backend && npm install && npm run typecheck && npm test
```

## Expected output
`typecheck` exits 0 with no diagnostics. `test` runs 3 files and 30 tests, all passing: 1 loads all 20 fixture cases, 25 check the fixture files and bodies against the schema, 4 are type tests.

## Observed
2026-12-10, gate `cd backend && npm run typecheck && npm test` after the last change:

```
> simple-login-backend@0.1.0 typecheck
> tsc --noEmit

> simple-login-backend@0.1.0 test
> vitest run

 ...

 Test Files  3 passed (3)
      Tests  30 passed (30)
   Start at  14:05:21
   Duration  153ms (import 63%, tests 18%, transform 12%, worker 6%)
```

Each test was seen failing first: `test/fixtures.test.ts` and `test/schema.test.ts` with `Cannot find module '../src/fixtures.ts'` / `'../src/schema.ts'` under `npm test`; `test/types.test.ts` with `error TS2307: Cannot find module '../src/types.ts'` under `npm run typecheck`.

Dependency not named by the phase file: `ajv` 8 (runtime dependency of `backend/`), because the rig must check a body against a draft-07 schema definition and Fastify exposes no supported API for that. Also installed: `typescript`, `vitest`, `@types/node` (dev), which the stack and D1 require.
````

Because phase 1 is `gate-only`, you confirm the gate passed and move on.
Phase 3 (the HTTP checker) is `full-review`: its session's agent review has
read the diff before you, and you still read the diff yourself and run the
manual verification before approving. Repeat for `.2`, `.3`, `.4`.

**That is the whole project.** No internal nodes, one contract, four phases. The
methodology stayed out of the way.

---

## Example 2: A multi-level system

*In the interactive guide:* [Decompose](guide/index.html#tree-1) · [Contracts](guide/index.html#contracts-1) · [Plan phases](guide/index.html#phases-1) · [Execute a phase](guide/index.html#execute-1)

**The project:** `acme`, a full-stack merchant onboarding platform with a
backend, a mobile app and a web console, built by separate teams. This one
needs the tree.

The root splits by stack because each stack has its own team. That is the
decomposition-axis rule ([spec §2.5](../spec/hsdd-spec-v0_10.md)): the axis
follows ownership, which is why `acme` does not decompose into
`auth-end-to-end` / `billing-end-to-end` slices spanning both stacks.

### Step 1: Decompose the root

```text
You: "Write a high-level spec for acme, the merchant onboarding platform in
      docs/onboarding-prd.md, with a backend, a mobile app, and a web console."
```

`hsdd-spec` splits the root into three internal nodes, one per team, and
names the contracts between them. It writes the root spec,
`hsdd/spec/acme.md`, and one file for each child.

A parent spec states each fact about its children once. After its field
block and its Overview, it has two sections that a leaf-parent does not
have. `## Child nodes` holds the child-node table, with a row per child:
its kind, its team, its purpose, the contracts it consumes and produces,
and its spec file. `## Dependencies` draws the edges between the children
and then gives the order of work. The parent holds no copy of a child's field block,
because the child's own file holds it. It also has no edge table and no
contract matrix. Parents written before 0.14.0 used those two tables to
list the edges and the producer and consumers of each contract. Now the
diagram shows the edges, and `hsdd/contract/INDEX.md` lists each contract
with its producer and its consumers. The top of
`hsdd/spec/acme.md`:

```markdown
# acme: Merchant Onboarding Platform

- **Kind:** internal (root)
- **Purpose:** Lets a merchant sign up, submit the business details for review, and follow the review on a phone or in a browser.
- **Owns:** the split into backend, mobile app and web console
- **Does not own:** payments, merchant support
- **Consumes:** none
- **Produces:** none
- **Sources:** [docs/onboarding-prd.md]
- **Decomposes into:** acme.backend, acme.mobile, acme.web
- **Isolation strategy:** Each child is built and tested against the contracts it consumes and their example payloads, without the other children.

## Overview

- **Primary flows:** A merchant signs up (US-1), submits the business
  details for review (US-2) and follows the review until it ends (US-3).
- **Hard constraints:**
  - One account per merchant for the mobile app and the web console.
  - No payment data.
- **Success criteria:** A merchant finishes sign-up in under 10 minutes.

## Child nodes

| Node | Kind | Team | Purpose | Consumes | Produces | Spec file |
|------|------|------|---------|----------|----------|-----------|
| acme.backend | internal | backend | Signs merchants in, keeps their profiles, and runs the review. | none | auth-token@v1, merchant-model@v1, onboarding-events@v1 | `hsdd/spec/acme.backend.md` |
| acme.mobile | internal | mobile | Lets a merchant sign up and follow the review on a phone. | auth-token@v1, onboarding-events@v1 | none | `hsdd/spec/acme.mobile.md` |
| acme.web | internal | web | Lets a merchant sign up and follow the review in the web console. | auth-token@v1, merchant-model@v1 | none | `hsdd/spec/acme.web.md` |
```

The root's Kind ends with `(root)`, and no other node has that suffix. The
Kind column says which children are split again (`internal`) and which are
planned as phases (`leaf-parent`). The root has no `Team` line, because its children belong to three teams
and the Team column of the table names them. The split follows those teams,
so the spec has no `## Decomposition strategy` section: the table already
shows the split. A split that does not follow the teams, or a choice
between two splits, gets that section, with the reason in at most three
sentences.

`## Dependencies` labels each edge with its type and what it carries. The
dashed frame is the parent. A purple box is an internal child, and a green
box is a leaf-parent child. All three children of `acme` are internal:

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart LR
    subgraph parent["acme"]
        direction LR
        be["acme.backend"]
        mo["acme.mobile"]
        we["acme.web"]
    end

    be -- "contract: auth-token@v1" --> mo
    be -- "contract: auth-token@v1" --> we
    be -- "shared-model: merchant-model@v1" --> we
    be -- "event: onboarding-events@v1" --> mo

    classDef internal fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    classDef leafParent fill:#d1fae5,stroke:#059669,color:#1e293b
    class be,mo,we internal
    style parent fill:none,stroke:#2563eb,stroke-dasharray: 5 5,stroke-width:2px,color:#2563eb
```

Then it gives the order of work as a list of waves. A wave is a set of
children that are built at the same time, and the waves are numbered from
0. A child waits for a later wave only when it has a `hard` edge from a
sibling, or when its item gives another reason, such as an open question.
The three children of `acme` are joined by contracts only, so they are one
wave:

```markdown
- **Wave 0:** acme.backend, acme.mobile and acme.web, in parallel once
  `auth-token@v1`, `merchant-model@v1` and `onboarding-events@v1` are
  stable.
```

Because the edges are `contract`, `shared-model`, and `event` (not `hard`), the
mobile and web teams can build against mocks as soon as the contracts are
`stable`. They do not wait for the backend implementation.

A contract is what a node builds against before its producer ships. A
`hard` edge means that the consumer waits until the producer has shipped,
and it can carry something that is not an interface. An integration node,
which runs the real components of its siblings together, must know a
script name, a port, or the path of a module and the names it exports.
`hsdd-spec` states such a fact before either node is planned. When the fact
is the providing node's own choice about its own surface, it is a decision
`D{n}` in that node's spec. When it constrains how more than one node is
built, it is an ADR. The edge label names it, for example
`hard: the web app's API client (acme.web D4)`. A planner reads the
contracts of its node's edges and, over a `hard` edge, also the decision or
the ADR that the edge names. It never reads a sibling's phase plan.

A parent with an integration node has a second wave, because the `hard`
edges make that node wait for its siblings:

```markdown
- **Wave 0:** shop.backend and shop.web, in parallel once `order-api@v1` is stable.
- **Wave 1:** shop.integration.
```

Because the input is a document, the root spec ends with a `## Sources`
section. Each source is a list item with three labelled items: its
authority, what it governs, and the ids it defines. This section is the one
place in the tree that says where an id such as `US-2` is defined:

```markdown
## Sources

- `docs/onboarding-prd.md`
  - **Authority:** approved PRD.
  - **Governs:** product scope, teams, onboarding flows, v1 features.
  - **Defines:** US-1 to US-3, AC-1.1 to AC-3.4.
```

Each node the PRD governs carries a `- **Sources:**` line that names it,
with the sections that govern that node:
`- **Sources:** [docs/onboarding-prd.md (US-1, Sign-in)]`. Sources trickle
down at every split, so a later phase planner reads the original instead of
trusting the summary ([spec §2.6](../spec/hsdd-spec-v0_10.md)).

### Step 2: Recurse into the backend

```text
You: "Break down @hsdd/spec/acme.backend.md into auth, billing, and catalog subsystems."
```

`hsdd-spec` runs again, now for an internal node, producing
`acme.backend.auth.md`, `acme.backend.billing.md`, `acme.backend.catalog.md`.
`hsdd/spec/acme.backend.md` gains the same two sections as the root: a
child-node table and `## Dependencies`. The `auth` node is small enough to
phase, so it is marked `leaf-parent`. If `billing`
were too big, you would recurse once more (insert an internal node) rather than
forcing a flat phase split.

### Step 3: Contracts and a decision

```text
You: "Define the auth-token contract: auth produces it, billing and mobile consume it."
```

`hsdd-contract` writes `hsdd/contract/auth-token.md`: the frontmatter, then
`## Interface`, `## Guarantees / invariants`, `## Versioning` and
`## Validation`. As in Example 1, it also writes the executable validation
artifact: `hsdd/contract/schema/auth-token.schema.json` from the Interface,
and example payloads under `hsdd/contract/fixture/auth-token/`, the fixtures
billing and mobile will build against. An example payload is one JSON file
for one case of the interface, such as a login that provider X rejects.

`## Versioning` says what counts as a breaking change. It does not repeat
the version or the status, because the frontmatter holds them.
`## Validation` opens with the two paths that scripts read. Labelled items
follow: how the schema is written, what one example payload holds, and how
a test replays it. The backend's gate, billing's tests and mobile's tests
are planned by three planners who do not read each other's plans, so each
of them takes these facts from the contract:

```markdown
## Versioning

- Breaking: removing or retyping a claim, or shortening `exp`.

## Validation

- schema: hsdd/contract/schema/auth-token.schema.json
- fixture: hsdd/contract/fixture/auth-token/
- **Schema format:** JSON Schema draft-07. The root describes one example
  payload.
- **Example payload:** `case`, `given`, `request` (`method`, `path` and
  `body`) and `response` (`status` and `body`).
- **Replay:** A test sends `request` to the backend, which runs against
  provider X's sandbox, and compares the answer with `response`. The token
  differs at every login, so a test checks it against the schema only.
  `given` is `none` in every case, because a login needs no earlier state.
```

The choice of auth provider affects more than one node and must outlive the
auth subsystem. So when `hsdd-spec` decomposed `acme.backend` in Step 2, it
proposed an ADR: one entry under `## Decisions` in
`hsdd/spec/acme.backend.md`, with the id, a title, and one or two sentences
on what must be decided and why it spans more than one node. You accept the
proposal and hand it to `hsdd-adr` to materialize:

```text
You: "Write the ADR for the auth provider decision."
```

`hsdd-adr` writes `hsdd/adr/001-auth-provider.md`. The frontmatter mirrors a
contract, so the same generator projects it into `hsdd/adr/INDEX.md`. Its
`affects` line is the one place that names the nodes and contracts the
decision affects. `## Context` is one short paragraph: the problem, and the
constraint that forces a decision. `## Decision` is one sentence, or, when
the decision has several parts, one sentence that names the choice followed
by a numbered list with one rule per item. `## Consequences` is a list:

```markdown
---
id: ADR-001
status: accepted
affects: [acme.backend.auth, auth-token@v1]
date: 2026-07-02
---

# ADR-001: Auth provider

## Context

Merchants sign in to the mobile app and the web console with one account,
and the security policy requires the keys that sign tokens to rotate. The
choice of provider sets how the backend signs a token and how other nodes
verify it.

## Decision

The backend signs merchants in through provider X and signs each token with
an asymmetric key that rotates.

1. Provider X checks the email and the password. The backend never stores
   a password.
2. The backend publishes its current public keys at a JWKS endpoint: a URL
   that lists the keys a verifier accepts.

## Consequences

- A node that verifies a token reads the public keys from the JWKS endpoint.
- Key rotation must work before acme.backend.auth.2 can pass its gate.
```

`hsdd-adr` also sets `Governed by: [ADR-001]` on `acme.backend.auth` and
`governed_by: [ADR-001]` on `auth-token@v1`, then regenerates the registry
(`node hsdd/scripts/gen-registry.mjs`). It reduces the proposal's entry in
`hsdd/spec/acme.backend.md` to the id and the title,
`- **ADR-001: Auth provider.**`, so the decision is stated in the ADR file
only. The ADR is a file, not a section in the node spec, so `hsdd-config`
can later inject only its Decision and Consequences into the `auth.2` phase
context.

### Step 4: Phase-plan the leaf-parent

```text
You: "acme.backend.auth is small enough to phase. Write its phase plan."
```

| Phase | Name | Tier | Size | Depends on | Collides with |
|------:|------|------|------|------------|---------------|
| acme.backend.auth.1 | Types + auth-token contract | gate-only | small | none | none |
| acme.backend.auth.2 | Token issuance (provider X) | full-review | medium | acme.backend.auth.1 | none |
| acme.backend.auth.3 | Session store | spot-check | small | acme.backend.auth.1 | acme.backend.auth.4 |
| acme.backend.auth.4 | Auth API + wiring | full-review | medium | acme.backend.auth.2, acme.backend.auth.3 | acme.backend.auth.3 |

The Depends on column names phases only. A dependency on another node is
written in the phase's own Dependencies field and drawn as a dashed edge of
the plan's graph. When billing is planned, for example, its phase that
consumes `auth-token@v1` names the contract in its Dependencies field, and
its Depends on cell names only billing's own earlier phases.

The plan ends with a pending-governance section; drain it with a quick
reconcile before configuring, as in Example 1. The contract can become
`stable` there because its schema and fixtures already exist (Step 3).

### Step 5: Configure and switch phase context

```text
You: "/hsdd-phase acme.backend.auth.2"
```

Before each phase, the phase switch (`hsdd-config`) writes what the coding
session for that phase reads. It injects only what `auth.2` needs. The
coding session for `auth.2` never sees the billing spec, the web spec, or
sibling phases. The phase context is configuration for the coding agent,
and every line in it is copied from a governance file. Each contract, ADR
and node decision that the phase names is copied in full, so a Scope item
can cite `D1` instead of repeating it. A source id such as `US-1` is not
copied: a Source line under `## Links` names the document that defines it.

The switch first writes the generic phase context,
`hsdd-context/acme.backend.auth.2.md`, which belongs to no coding method.
Then it writes the derivative for the project's coding method. Every
derivative holds the same text, word for word, between two marker lines,
and the switch checks that the two copies are equal. This is the text
between the markers:

```markdown
<!-- hsdd-phase-context:begin -->
# Current Phase: acme.backend.auth.2 - Token issuance (provider X)

## Goal

- Issue a JWT on login through provider X.
- Set the token's claims as auth-token@v1 defines them, with the lifetime of D1.
- Return the error of auth-token@v1 when provider X rejects the login (US-1).

## Node
- Node: acme.backend.auth · Signs merchants in and issues the tokens that other nodes verify.
- Owns: login, token issuance, sessions
- Does not own: merchant profiles, billing
- Isolation strategy: Tests run against provider X's sandbox and the example payloads of auth-token@v1.

## Phase

- **Consumes:** none
- **Produces:** [auth-token@v1]
- **Governed by:** [ADR-001]
- **Scope:**
  - Issue a JWT on login through provider X.
  - Set the token's claims as auth-token@v1 defines them, with the lifetime of D1.
  - Return the error of auth-token@v1 when provider X rejects the login (US-1).
- **Size estimate:** ~6 files (~400 lines), <= 6 tasks
- **Gate:** `cargo test` plus contract replay for auth-token: `cargo test --test auth_token_contract`
- **Verification:** A login in provider X's sandbox returns a token whose
  claims match auth-token@v1.
- **Review tier:** full-review
- **Dependencies:** acme.backend.auth.1 (the auth-token types)

## Contracts
### auth-token@v1 · produces · stable

**Interface**

- **Endpoint:** `POST /auth/login`, with the body
  `{ "email": string, "password": string }`.
- **Token:** a signed JWT with the claims `sub`, `exp`, `iat` and `scopes`.
- If provider X accepts the login, the backend answers 200 with
  `{ "token": string }`.
- If provider X rejects the login, the backend answers 401 with the error
  code `INVALID_CREDENTIALS`.

**Guarantees**

- G1: `exp` is always greater than `iat`.
- G2: `sub` never changes for a merchant.

**Validation**

- schema: hsdd/contract/schema/auth-token.schema.json
- fixture: hsdd/contract/fixture/auth-token/
- **Schema format:** JSON Schema draft-07. The root describes one example
  payload.
- **Example payload:** `case`, `given`, `request` (`method`, `path` and
  `body`) and `response` (`status` and `body`).
- **Replay:** A test sends `request` to the backend, which runs against
  provider X's sandbox, and compares the answer with `response`. The token
  differs at every login, so a test checks it against the schema only.
  `given` is `none` in every case, because a login needs no earlier state.

## Decisions
### ADR-001: Auth provider · accepted

**Decision**

The backend signs merchants in through provider X and signs each token with
an asymmetric key that rotates.

1. Provider X checks the email and the password. The backend never stores
   a password.
2. The backend publishes its current public keys at a JWKS endpoint: a URL
   that lists the keys a verifier accepts.

**Consequences**

- A node that verifies a token reads the public keys from the JWKS endpoint.
- Key rotation must work before acme.backend.auth.2 can pass its gate.

### acme.backend.auth D1 · node decision

- **D1: Token lifetime.** A token expires 15 minutes after the backend
  issues it.

## Discipline
- Test-first: write each behavior's failing test, and see it fail, before
  the code that makes it pass. A test of behavior that a merged dependency
  phase already delivered fails first against the tree before that phase,
  or against a named mutant; the verification doc's Observed says which.
- Commits: every commit of this phase names acme.backend.auth.2 in its
  message, so the checkpoint and a sweep can attribute it.
- Governance freeze: change nothing under hsdd/ except this phase's
  verification doc; contracts, ADRs, specs and conventions change only
  through hsdd-contract, hsdd-adr and hsdd-reconcile.
- Consume contracts only: build against the Interface and Guarantees of
  each contract above that this phase consumes or produces, test against
  the fixtures their Validation names, and never build against another
  node's internals.
- Contract wrong mid-phase: pause at a task boundary; write the gap, in
  request or amend wording, under the verification doc's Outstanding and
  stop; the human records it in the node's plan, renegotiates at the root
  through hsdd-contract, and propagates the change into this phase's branch;
  re-run the phase switch; resume. Never improvise around the contract.
- Verification doc: hsdd/verify/acme.backend.auth.2.verification.md from
  hsdd/templates/verification.md at full-review depth. Every Learning
  carries one disposition before sign-off; "- none" is valid, silence is not.
- Contract replay: the gate validates this phase's real output against the
  schema and reproduces the fixtures of auth-token@v1.

## Links (spec 4f2a9c1)
- Phase section: hsdd/spec/acme.backend.auth.md, heading "### acme.backend.auth.2: Token issuance (provider X)"
- Node spec: hsdd/spec/acme.backend.auth.md
- auth-token@v1: hsdd/contract/auth-token.md
- ADR-001: hsdd/adr/001-auth-provider.md
- Conventions: hsdd/conventions.md
- Verification template: hsdd/templates/verification.md
- Source: docs/onboarding-prd.md, defines US-1 to US-3, AC-1.1 to AC-3.4
<!-- hsdd-phase-context:end -->
```

The three coding methods differ in what they add around this text and in
how the coding session starts. The vanilla method comes first here,
because a new project is seeded with it.

#### Under the vanilla method

The conventions file of a new project says `**Coding method:** vanilla`, so
the command above writes the vanilla derivative,
`hsdd-context/vanilla/acme.backend.auth.2.md`, and the switch's report
prints the entry prompt. Start a coding session on the phase's branch with
it:

```text
You: "Implement hsdd-context/vanilla/acme.backend.auth.2.md"
```

The session works as [Example 1, Step 4](#step-4-configure-run-review)
describes. This phase is `full-review`, so its derivative differs from that
example's in three places:

- Step 6 of the Procedure asks for the agent review, in this sentence:
  "Then have an agent that did not write the code review the same diff
  against this file: a subagent, or a fresh session, given this file and
  the diff and nothing else. When the harness can start neither, read the
  diff again yourself from its first line, and say in the report that no
  agent review ran."
- Rule 1 gives the full-review line:
  `design rationale for every non-obvious choice; full verification doc`.
  The session writes that rationale under `## Design notes` in the plan
  file.
- The phase produces `auth-token@v1`, so the Plan check asks for a task
  that replays the fixtures of `auth-token@v1`.

What this looks like in a real run: the full-review phase
`simple-login.backend.2` (accounts, passwords and sessions), from the same
trial project as the derivative shown in Example 1. Its plan file has five
tasks and a `## Design notes` section. Two of its design notes:

```markdown
## Design notes

...
- **The expiry is exclusive.** G3 says "from `expiresAt` on", so a session
  resolves only while `now < expiresAt`.
...
- **A password that ends in NUL never matches.** `scrypt` keys HMAC-SHA256 with
  the password, and HMAC pads a key of up to 64 bytes with zeros, so a password
  and the same password with NULs after it share one hash. The check refuses
  such a password after the comparison has run, so the number of comparisons
  stays one. Found by the review of step 6.
...
```

The second note comes from the agent review. The reviewing agent found that
the right password followed by NUL bytes was accepted. The session wrote
tests for that case, saw them fail against the code as it was, fixed the
check, and committed the fixes in one commit. The phase's commits, newest
first:

```text
87bc0e4 simple-login.backend.2: verification doc
543b497 simple-login.backend.2: review fixes, a password with NULs after it is wrong
f5db442 simple-login.backend.2: the session store and the 30-minute expiry
94dd2dc simple-login.backend.2: a dummy scrypt comparison for an unknown username
649a94d simple-login.backend.2: salted scrypt hashes and the credential check
2e5d180 simple-login.backend.2: the demo accounts and the profile of a user id
```

The verification doc records the review under Observed:

```markdown
**Agent review.** A subagent that did not write the code got the phase file and
the diff. It reported three findings, all fixed in 543b497: the right password
with NULs after it was accepted (medium, G1); no test caught a trimmed password
(low); the expiry test never looked up an unused token (nit).
```

The same phase was built a second time, in a new run. The code of that run
had the same defect, and its reviewing agent reported no functional
defect. One agent review can find a real defect, and it can also miss one.
The agent review does not replace your review: the phase is `full-review`,
so you still read the diff and run the manual verification, as Step 6
describes.

#### Under OpenSpec

A project whose conventions say `**Coding method:** openspec` runs
`openspec init` once (see [Where everything lives](#where-everything-lives))
and Setup once. Then it switches before each phase:

```text
You: "Set up OpenSpec config for this project."
You: "/hsdd-phase acme.backend.auth.2"
```

The switch writes the text above between the same two markers in
`openspec/config.yaml`, with every line indented by two spaces. The
OpenSpec session for `auth.2` reads it there, and Step 6 runs the OpenSpec
cycle.

#### Under superpowers

A team on superpowers runs:

```text
You: "/hsdd-phase acme.backend.auth.2 --method superpowers"
```

and starts the phase's session with
`Use superpowers:writing-plans to plan hsdd-context/superpowers/acme.backend.auth.2.md`.
The file's header names the execution skill by review tier:
`subagent-driven-development` here, a full-review phase, and
`executing-plans` at gate-only and spot-check. Its Global Constraints carry
`test-driven-development`, the task cap, the gate, the verification doc,
`verification-before-completion` and `systematic-debugging` into every task
the plan runs.
Set `**Coding method:** superpowers` in `hsdd/conventions.md` to make it the
default.

#### Choosing a method

The `**Coding method:**` line of `hsdd/conventions.md` sets the project's
method: `vanilla`, `openspec` or `superpowers`. A new project is seeded
with `vanilla`. A conventions file with no such line is `openspec`. To use
another method for one phase, pass `--method` to the switch, as the
superpowers example above does. A project on OpenSpec or superpowers can
therefore run a single phase under the vanilla method, and the reverse.

The three methods differ in what they need, what they cost and what they
add:

| | `vanilla` | `openspec` | `superpowers` |
|---|---|---|---|
| Needs | a coding agent | the OpenSpec CLI | the superpowers plugin and a harness that loads it |
| The method's own artifacts | a plan file | proposal, design, tasks, spec deltas | a plan file |
| Review inside the cycle | one agent review of the whole diff at full-review | OpenSpec's artifacts are reviewable before apply | a task reviewer per task at full-review |
| Where the rules travel | the derivative's own text | `config.yaml` rules | Global Constraints, copied into the plan |
| Evidence that lasts | the plan file, the commits, the verification doc | the archived change, the verification doc | the plan, the verification doc |

The vanilla method gives the least review inside the cycle and costs the
fewest agent runs. The human gate is the same under all three. The vanilla
method is written for any coding agent, but so far it has been tried on
Claude Code only.

### Step 6: Run, verify, parallelize

This step shows the OpenSpec method. Under the vanilla method, the session
that Step 5 started is already running the phase, and it writes the
verification doc at step 8 of its Procedure. Under superpowers, the last
task of the plan writes it. From the verification doc on, the review is the
same under all three methods.

```text
You: "opsx: new ..."   (proposal -> design -> tasks -> apply -> archive)
```

`apply` writes `hsdd/verify/acme.backend.auth.2.verification.md`. The phase is
`full-review`, so you read the diff and run its manual verification before you
sign. The doc's `## Learnings` section carries anything the gate taught you
about the tree, each line with a disposition (`spec-updated`,
`contract-bumped`, `adr-proposed`, `dropped`), or `- none`; the gate is not
passed while a line lacks one.

Meanwhile, in a separate session or by another teammate, the web team starts
`acme.web.dashboard` against the `auth-token@v1` mock, and billing starts
against the same contract. Three teams, three small contexts, one shared
contract.

### Step 7: Parallel leaf-parents, worktrees, reconcile

When two leaf-parents are independent (their only edges are contracts), plan
them concurrently, one git worktree per node:

```bash
git worktree add ../acme-auth plan-auth
git worktree add ../acme-billing plan-billing
```

Run `hsdd-phase-plan` in each worktree. Under the governance freeze, neither
run edits `hsdd/contract/`, `hsdd/adr/`, or `hsdd/conventions.md`; each emits its
intended changes into its own plan file, so the branches touch disjoint files.
Billing's section might read:

```markdown
## Governance updates (pending reconcile)

> Emitted by hsdd-phase-plan on 2026-07-05. Drained by hsdd-reconcile;
> do not apply by hand.

- confirm `auth-token@v1` consumers: [acme.backend.billing.2]
- request `auth-token@v1`: which fixture do consumers mock against?
  - assumption: `hsdd/contract/fixture/auth-token/`
  - waiting phases: acme.backend.billing.2
```

A planner may find that its node relies on a fact from a sibling that no
contract, ADR or decision states, such as the name of a script the sibling
provides. If the answer changes which phases exist, the planner stops and
asks you. Otherwise it writes its assumption in the Scope item that depends
on it and adds a note to this section:
``- note: needs from `acme.backend.auth`: {the fact, as this plan assumes it}``.
`hsdd-reconcile` checks the note against the sibling's spec, the ADRs and
the sibling's plan before it drops it.

Merge both branches (clean by construction), then at the root:

```text
You: "Reconcile the worktrees."
```

`hsdd-reconcile` drains both sections: applies the `confirm` ids, resolves the
fixture `request` with you, flips `auth-token@v1` to `phase_ids: final` and
`status: stable`, and
regenerates the registry. Only then do billing's per-phase coding cycles start.

### Step 8: Execute phases on branches

Planning worktrees (Step 7) keep governance frozen while node specs are built.
Execution has its own branch discipline, one level down. Each node gets one
**integration branch**. The phase branches of `acme.backend.auth`,
`acme.backend.auth.1` through `.4`, merge into `integration/acme.backend.auth`
as each phase's coding cycle lands; `acme.backend.billing`'s phases merge
into their own `integration/acme.backend.billing` the same way. Node
integration branches then merge into the root branch. A node's plan file
(`hsdd/spec/acme.backend.auth.md`) is written on exactly one lineage and is
never re-planned or copied onto a diverged sibling lineage. `hsdd-reconcile`
runs once, at the root, after the node's integration branch lands there,
never per worktree or per phase.

```bash
git checkout -b integration/acme.backend.auth main
git merge acme.backend.auth.1
git merge acme.backend.auth.2
# ... one merge per phase, in dependency order
git checkout main
git merge integration/acme.backend.auth
```

The files under `hsdd-context/` never conflict, because each phase has its
own. On the OpenSpec method,
`openspec/config.yaml`'s `## Current Phase` block is rewritten by every
`/hsdd-phase` switch, so a merge conflict on it carries no information: take
either side and re-run `/hsdd-phase {next-phase}` before starting the next
cycle. If `acme.backend.auth.2` and `acme.backend.auth.3` land on
`integration/acme.backend.auth` in either order, do not hand-merge their two
`Current Phase` blocks; pick either one, then switch. Set
`openspec/config.yaml merge=ours` on integration branches in `.gitattributes`
to skip the conflict prompt entirely.

Not every pair of a node's phases parallelizes cleanly. If
`acme.backend.auth.3` (session store) and `acme.backend.auth.4` (auth API +
wiring) both touch the same router file, the phase plan says so with
`- **Collides with:** [acme.backend.auth.4]` on `.3`'s section, and the
summary table from Step 4 shows the column. Colliding phases execute serially
on the node's integration branch; spawn a worktree per phase only where the
table shows no collision between them, the same way Step 7 spawned one
worktree per non-colliding leaf-parent.

Finally, on the OpenSpec method, name the OpenSpec capability each phase's
proposal targets after a stable feature area of the node, such as `auth-sessions` or
`auth-token-issuance`, not after the phase (`acme-backend-auth-3`). A phase-named capability has nothing
left to say once that phase archives; a feature-area name keeps accumulating
requirements as later phases, or future changes, touch the same area. Accept
that phases sharing a capability serialize their archive; the phases that
collide on files usually collide on capability too.

### The resulting tree

```text
hsdd/
  conventions.md
  spec/
    acme.md  acme.backend.md  acme.mobile.md  acme.web.md
    acme.backend.auth.md  acme.backend.billing.md  acme.backend.catalog.md
  contract/
    INDEX.md  auth-token.md  merchant-model.md  onboarding-events.md
  adr/
    INDEX.md  001-auth-provider.md
  verify/
    acme.backend.auth.1.verification.md  ...  acme.backend.auth.4.verification.md
  scripts/
    gen-registry.mjs
  templates/
    verification.md
hsdd-context/
  acme.backend.auth.1.md  ...  acme.backend.auth.4.md
  vanilla/
    acme.backend.auth.1.md  acme.backend.auth.1.plan.md  ...
```

The tree shows a project on the vanilla method. A project on OpenSpec has
`openspec/` (`config.yaml` and one change per phase) in place of
`hsdd-context/vanilla/`, and a project on superpowers has
`hsdd-context/superpowers/`.

---

## Example 3: A brownfield system (adopt, intake, promote)

*In the interactive guide:* [Adopt a codebase](guide/index.html#adopt-1) · [Route every change](guide/index.html#change-1)

**The project:** `legacy-pay`, a production payments service built long
before HSDD: no specs, some tests, three teams in `CODEOWNERS` (payments,
treasury and platform). A PRD arrives: merchant payout scheduling. Instead of speccing the PRD as its
own project, adopt the system once, route the PRD into the tree, and promote
only the node the change lands on. Cost scales with the number of seams
(routes, topics, tables, owners), never with lines of code: the skill
extracts structure by script and reads nothing else.

This example adopts a whole repository. The same steps, scoped to named
modules, adopt the code around an already governed tree; see the end of the
example.

Adoption is for a system that exists. If your project is almost new and
only a few merge requests landed before the tree, do not adopt it. Plan it
as a new project and follow
[Starting a tree when some code already exists](#starting-a-tree-when-some-code-already-exists).

### Step 1: Extract the seams

```text
You: "Adopt this codebase into HSDD."
```

`hsdd-adopt` first copies its scripts verbatim into `hsdd/scripts/seams/`
(the same precedent as the registry generator) and adds `.hsdd-seams.json`
to `.gitignore` and commits that line, then runs the extractor:

```bash
node hsdd/scripts/seams/extract-seams.mjs extract -o .hsdd-seams.json
```

The model records what tooling can see, stamped with the commit it looked
at: manifests (`package.json`, `go.mod`), modules (`src/billing`,
`src/payouts`, `src/merchant`, `db`, `cmd/server`), route registrations
with their `file:line`, schemas (`src/payouts/openapi.yaml`,
`src/merchant/schema.graphql`), migrations and the tables they create,
topics produced and consumed, `CODEOWNERS`, and which directories change
together in git history. Routes and topics are regex candidates; the model
says where each came from. `.hsdd-seams.json` is scratch and is never
committed.

### Step 2: Confirm the tree before any node spec or contract is written

The skill proposes a shallow tree on the seams that exist and stops:

```text
legacy-pay                     (root, internal)
  legacy-pay.billing           leaf-parent, as-built   src/billing   @payments-team
  legacy-pay.payouts           leaf-parent, as-built   src/payouts   @payments-team (+ @treasury)
  legacy-pay.merchant          leaf-parent, as-built   src/merchant  (no CODEOWNERS entry)
  (db/ and cmd/server are shared infrastructure, folded into the nodes that own their tables and entry point; @platform owns cmd/)

unknowns so far: settlement retry logic (no tests); merchant has no owner line
```

`CODEOWNERS` answers "who builds what?", so the mandatory axis stop becomes
a confirmation. Treasury co-owns `src/payouts/` in `CODEOWNERS`, but a node
has exactly one owning team: payments owns it, treasury is recorded as a
stakeholder in the node's Purpose. You confirm, or move a module, and only
then does the skill write node specs and contracts. Depth is 1 to 2;
nothing below what the first change will need.

### Step 3: As-built node specs

The tree has no `hsdd/conventions.md` yet, so once you confirm, the skill
seeds it from `hsdd-spec`'s template and copies the registry generator. Then
one file per node. The root, `hsdd/spec/legacy-pay.md`, is a parent like the
root of Example 2: a child-node table with a row per node, and a
`## Dependencies` diagram whose edges come from the seams the extractor
found. Each node's own file has `hsdd-spec`'s field block, with a Purpose of
one sentence. An as-built spec has no `## Overview`: its header and its
`## Observed surface` are all that the run knows.
`hsdd/spec/legacy-pay.payouts.md`:

```markdown
# legacy-pay.payouts: Payouts (as built)

- **Kind:** leaf-parent
- **Purpose:** Schedules and settles merchant payouts as deployed today, and treasury signs off on each settlement run.
- **Team:** payments-team
- **Owns:** the payouts table, the payout_batches table, the settlement job, `GET /v1/payouts`, `POST /v1/payouts`
- **Does not own:** invoicing (legacy-pay.billing), merchant profiles (legacy-pay.merchant)
- **Consumes:** [kyc-verified-events@v0]
- **Produces:** [payouts-api@v0, payout-settled-events@v0]
- **Sources:** none
- **Adopted:** as-built
- **Decomposes into:** phases (only when this subtree changes)
- **Isolation strategy:** The tests in `tests/payouts/` and the staging environment exercise the node today. The settlement job has no tests.

## Observed surface

- extracted: 2026-10-10 @ 9f3c2ab  (hsdd/scripts/seams/extract-seams.mjs)
- modules: src/payouts/
- routes: 2  (GET /v1/payouts, POST /v1/payouts)
- tables: none found
- topics: produces payout.settled; consumes kyc.verified
- owners: @payments-team, @treasury
- unknown: The settlement job retries a failed payout, and no test or document says how.
- unknown: No document says which systems outside this repository consume payout.settled.
- unknown: The migrations in db/migrations create the payouts and payout_batches tables, outside this module, so the extractor did not attribute them to it.
```

The split is per section. The bullet header claims intent and is yours.
`## Observed surface` claims only what tooling saw: the skill pastes the
output of `node hsdd/scripts/seams/extract-seams.mjs render --prefix
src/payouts` verbatim and never edits a bullet by hand. Its `modules:` line
records that prefix, which is exactly what the checkpoint re-extracts later;
an unprefixed render records `./`, the whole repository. That is why `Owns`
names the two tables while the surface says `tables: none found`: the
migrations live under `db/`, outside the module, so the extractor
attributes no table to it, and the third `unknown:` line says so. The
`unknown:` lines are yours again, each one a full sentence about what
nobody can see yet, and they are required: a node with none is a node
nobody looked at. `Isolation strategy` says how the node is
tested today, not how you wish it were.

### Step 4: Contracts at v0, with what the fixtures do not reach

Each seam between two nodes becomes a contract at `version: v0`: the
interface as the system already implements it, warts included. The schema
comes from the code or the OpenAPI file; the fixtures are lifted from
existing tests or captured payloads, so the contract is `stable` from day
one and the code gains a validation harness it never had.
`hsdd/contract/payouts-api.md`:

```markdown
---
id: payouts-api
version: v0
status: stable
kind: api
owner: legacy-pay.payouts
compatibility: additive-only
produced_by: [legacy-pay.payouts]      # the as-built node; a phase id once promoted
consumers: [legacy-pay.merchant]
external_consumers: [treasury-ledger]
phase_ids: provisional
---

# Contract: payouts-api

## Interface

- `GET /v1/payouts?merchant_id={id}` answers 200 with the merchant's
  payouts, each `{ id, merchant_id, amount, status }`.
- `POST /v1/payouts` with `{ merchant_id, amount }` creates a payout and
  answers 201 with `{ id, status: "scheduled" }`.
- An error answer uses the envelope `{ error: { code, message } }` of
  `src/payouts/openapi.yaml`.

## Guarantees / invariants

- G1: A payout id is never reused.
- G2: A payout's `status` moves from `scheduled` to `settled` to `paid`,
  and never back.

## Versioning

- Breaking: removing a field, changing the type of a field, or adding a
  required field to a request.
- Not breaking: adding an optional field to a request or a response.

## Validation

- schema: hsdd/contract/schema/payouts-api.schema.json
- fixture: hsdd/contract/fixture/payouts-api/
- **Schema format:** JSON Schema draft-07, converted from
  `src/payouts/openapi.yaml`. The root describes one recorded exchange.
- **Example payload:** One JSON file per case, lifted from
  `tests/payouts/` in the shape those tests record: `request` and
  `response`.
- **Replay:** A test sends `request` and compares the status and the body
  of the answer with `response`. `id` differs at every run, so a test
  checks it against the schema only.

## Observed completeness
- covered by fixtures: happy path, 4xx envelope, pagination
- NOT exercised: partial-batch failure, idempotency-key replay
- inferred from code, never observed in traffic: retry-after semantics
```

Until promotion gives an adopted node phases, `produced_by` and
`consumers` name node ids and `phase_ids` stays `provisional`; the first
phase plan on each side confirms them through `hsdd-reconcile` as usual.
`## Observed completeness` is required on every `v0` contract and is
maintained: a fixture added later through `hsdd-contract` updates the
block in the same edit, and a block left stale while fixtures arrive is a
checkpoint finding. `v0` is permanent: extension under `additive-only`
never exits it; only a genuine redesign mints `v1`. The contract's
`## Validation` describes the fixtures in the shape they were lifted in;
adoption does not reshape them.

### Step 5: Prove the tree, and stop

```bash
node hsdd/scripts/gen-registry.mjs
```

The registry lists two `v0` contracts, and `kyc-verified-events@v0`
consumed from outside the tree; every other id in `Consumes` and
`Produces` resolves; every `## Observed surface` written from this
repository carries its sha. The skill stops here: no phases, no
decomposition below what the first change needs. What you review at the
stop: the tree shape (minutes, it mirrors the code you already know), the
`unknown:` lines, and each contract's `## Observed completeness`. Commit
`hsdd/`; `.hsdd-seams.json` stays uncommitted.

### Step 6: Route the PRD through intake

```text
You: "Here's the payout-scheduling PRD, docs/prd-payout-scheduling.md.
      Where does it go?"
```

`hsdd-intake` reads every open intake record first (none yet), reads the
tree, and finds the landing: `legacy-pay.payouts`, which is as-built. That
is not a routing class of its own; the node is promoted first (Step 7),
and the change is then `local` to it. The record is written before any
handoff, at `hsdd/management/2026-10-10-intake-payout-scheduling.md`:

```markdown
# Intake: Merchant payout scheduling

- **Date:** 2026-10-10
- **Request:** docs/prd-payout-scheduling.md (draft)
- **Class:** local
- **Lands on:** [legacy-pay.payouts] · **Contracts:** [payouts-api@v0]
- **Promotes:** [legacy-pay.payouts]
- **Collisions:** none
- **Status:** open

## Request
Merchants choose a payout schedule (daily, weekly, on a date). Payouts are
batched per schedule. Treasury wants a preview of tomorrow's batches.

## Routing
local, after promoting legacy-pay.payouts. The PRD lands in that node's
Sources. Handoff: "/hsdd-spec promote legacy-pay.payouts using
docs/prd-payout-scheduling.md", then "/hsdd-phase-plan legacy-pay.payouts per
hsdd/management/2026-10-10-intake-payout-scheduling.md".
payouts-api@v0 gains an optional schedule field (additive, no bump).

## Produced
(hsdd-checkpoint appends phases from Scope citations; grafts and bumps may
be appended by hand)

## Change log
- 2026-10-10: created, routed local
```

The PRD never becomes a root; the tree stays the system's. The record is
dated and never superseded; after five change requests there are five
records, and that is the rule that replaces "wipe `hsdd/` and rebuild".
A second request touching `payouts-api` would be serialized here, named
under `**Collisions:**` in both records.

### Step 7: Promote the node, then phase-plan it

`hsdd-spec` runs in promotion mode: the node's `## Observed surface` and
the PRD are both primary sources, the decomposition is drawn as in Example
2, and the skill stops for your confirmation before the promoted spec is
authoritative, the same shape as the "who builds what?" stop. After you
confirm, the header reads `- **Adopted:** promoted` and the
`## Observed surface` section stays as provenance. Promotion happens once:
a later change to the same node consumes the promoted spec.

Then `hsdd-phase-plan`, reconcile, phase context, cycles and gates, exactly
as Example 2. Phase 1 confirms `payouts-api@v0`'s `produced_by` as
`legacy-pay.payouts.1`; the contract keeps `v0`. Each phase names the
intake record in the last item of its Scope, and the PRD stays in the
node's Sources.
The weekly checkpoint finds those Scope citations and appends the phases to
the record's `## Produced` ledger; when every listed phase has its
verification doc on main, it ticks the record `**Status:** closed`.

### Step 8: Living with a mixed tree

`payouts` is promoted and governed; `billing` and `merchant` are still
as-built. That is normal and permanent, not a transitional embarrassment.
Every `/hsdd-checkpoint` on a tree that has an `## Observed surface`
re-runs the extractor per node and diffs it against what was recorded
(`node hsdd/scripts/seams/extract-seams.mjs diff hsdd/spec/legacy-pay.billing.md`);
a difference such as `routes.count changed 2 -> 3` is a finding with a plan
step, never an error. On an as-built node such as `billing` the step is a
reviewed re-render (`hsdd-adopt` renders the same prefixes again and keeps
the `unknown:` lines); on the promoted `payouts`, code that no phase covers
is a backfill. A `v0` contract whose fixtures grew while its
`## Observed completeness` stood still is a finding too. The atlas marks
each node `(as-built)` or `(promoted)`. A tree with no `## Observed surface`
never runs the extractor.

### The other way in: a governed tree with unadopted surroundings

A project built with HSDD from day one usually still has code around the
tree that was never in it. Run `/hsdd-adopt` naming those modules
(`"Adopt src/legacy and cmd/batch into the tree"`): the same eight steps,
scoped to those paths, graft as-built nodes beside the governed ones. Where
an as-built node and a governed node exchange a contract, that is exactly
where an integration node earns its place.

[Adopting on a project already underway](#adopting-on-a-project-already-underway),
under Running the project, is a different thing: the first checkpoint on a
project that already uses HSDD. It adopts documents, not code.

---

## Running the project

*In the interactive guide:* [Evidence and milestones](guide/index.html#manage-1)

Planning artifacts tell you what to build; the **management layer** tells you how
it is going. Once implementation starts and more than one person is involved, add
a weekly rhythm on top of the loop you already have.

### Two roles

HSDD work splits across two roles. The split is real but not clean. On a small
team one person wears both hats, and the handoffs matter more than the labels:

| | **Developer** | **Lead / manager** |
|---|---|---|
| **Plan** | drafts the decomposition, contracts, and phase plans (`hsdd-spec`, `hsdd-contract`, `hsdd-adr`, `hsdd-phase-plan`), often sitting *with* a lead for the axis call | **verifies** the result: is the ownership axis right, are contracts frozen where they must be, are phases sized to the window? Arbitrates `hsdd-reconcile` |
| **Execute** | owns it: phase context switch, coding cycle (the vanilla method, OpenSpec or superpowers), TDD, gate, verification doc | reviews at the tier the phase declares; full-review phases get real attention |
| **Manage** | supplies the evidence, because a phase is done only when its verification doc is merged to main | owns it: `hsdd-checkpoint` weekly, `hsdd-milestone` at generation and re-baseline; carries the stakeholder conversation |

The one hard rule in that table: **the lead verifies the decomposition before
phases open.** A wrong ownership axis reworks every node beneath it, and it is
cheapest to fix on the day it is drawn.

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TB
    bd["Brain-dump · PRD · RFCs"]

    subgraph plan ["1 · Plan · devs draft, often with a lead; the lead verifies"]
        direction TB
        spec["hsdd-spec<br/>decompose into nodes"]
        contract["hsdd-contract · hsdd-adr<br/>freeze interfaces + decisions"]
        pplan["hsdd-phase-plan<br/>ordered phases per leaf-parent"]
        rec["hsdd-reconcile<br/>drain governance updates"]
        gate{"Lead verifies:<br/>axis · contracts · sizing"}
        spec --> contract --> pplan --> rec --> gate
        gate -- "rework" --> spec
    end

    subgraph exec ["2 · Execute · devs build; the lead reviews at tier"]
        direction TB
        cfg["/hsdd-phase<br/>switch phase context"]
        cyc["Coding cycle<br/>TDD · gate command"]
        rev{"Review at the phase's tier<br/>dev + lead"}
        ver["verification doc<br/>merged to spec-repo main"]
        cfg --> cyc --> rev --> ver
    end

    subgraph mgmt ["3 · Manage · leads"]
        direction TB
        chk["/hsdd-checkpoint<br/>one evidence pass"]
        prog["progress report · atlas<br/>what is actually true"]
        xplan["execution plan<br/>steps · prompts · guardrails"]
        ms["/hsdd-milestone<br/>generate · re-baseline"]
        msdoc["milestones<br/>demo + gate + window"]
        chk --> prog --> xplan
        prog --> ms --> msdoc
    end

    bd --> spec
    gate -- "phases ready" --> cfg
    ver -- "evidence" --> chk
    xplan -- "this week's steps" --> cfg
    xplan -- "spec fixes" --> spec
    xplan -- "reconcile" --> rec
    msdoc --> stake["stakeholders"]

    style plan fill:none,stroke:#7c3aed,stroke-dasharray: 5 5,stroke-width:2px,color:#7c3aed
    style exec fill:none,stroke:#2563eb,stroke-dasharray: 5 5,stroke-width:2px,color:#2563eb
    style mgmt fill:none,stroke:#059669,stroke-dasharray: 5 5,stroke-width:2px,color:#059669

    style bd fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style spec fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style contract fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style pplan fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style rec fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style gate fill:#fef3c7,stroke:#d97706,color:#1e293b
    style cfg fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style cyc fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style rev fill:#fef3c7,stroke:#d97706,color:#1e293b
    style ver fill:#d1fae5,stroke:#059669,color:#1e293b
    style chk fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style ms fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style prog fill:#d1fae5,stroke:#059669,color:#1e293b
    style xplan fill:#d1fae5,stroke:#059669,color:#1e293b
    style msdoc fill:#d1fae5,stroke:#059669,color:#1e293b
    style stake fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
```

Read the two edges out of the management band as the loop that keeps the project
honest. Evidence flows **up**: a phase is done when its verification doc is on
main, and nothing else counts. Work flows **back down** as named steps, into
execution *and* into the spec tree when the review found drift.

### The weekly checkpoint

Before the team sync, the lead runs:

> `/hsdd-checkpoint` full checkpoint before Monday's sync. Repos:
> `~/git/acme-be`, `~/git/acme-fe`.

The skill makes one evidence pass over the spec repo and every implementation
repo, then writes four outputs:

- a dated **progress report**: what is actually done, velocity, ranked
  blockers, and a findings register;
- a dated **execution plan** that supersedes last week's: a legend of the
  codes the plan uses; a plan graph of the week's shape; a section for each
  sync the week depends on, with its entry criteria, the decisions it
  settles, its exit criteria and what it unblocks per lane; step tables
  where every step carries a detail block; external tracks; and append-only
  guardrails;
- the **atlas**, `hsdd/management/atlas.md`: the tree with the status of
  each phase, the contract graph and the ADR coverage;
- ticked **milestone gates**.

Pass the repo paths in the prompt. They differ per machine, and the skill asks
if you leave them out. Every finding becomes a plan step or an explicit
waiver: the review compiles into next week's work, it never just advises.

The progress report and the execution plan are written from templates in
the skill, as the milestone document is. Their headings, labels and fixed
sentences are the same every week, and the agent writes only the parts
that need judgment. The header of each file is a list, with one field on
each line. The header of a progress report names the report that it
supersedes and the commit of every repository that the pass reviewed. When
the tree lives in its own spec repo, the item of each implementation repo
also gives the commit that its `hsdd/` submodule points at:

```markdown
# acme · Progress report (2026-10-30)

- **Date:** 2026-10-30
- **Supersedes:** [2026-10-23-progress.md](2026-10-23-progress.md)
- **Mode:** full
- **Repo baselines:**
  - `acme-spec@4f2a9c1` (branch `main`)
  - `acme-be@b81d3e0` (branch `main`, `hsdd` at `4f2a9c1`)
  - `acme-fe@9c0e7a2` (branch `main`, `hsdd` at `4f2a9c1`)
- **Companion docs:** [2026-10-30-execution-plan.md](2026-10-30-execution-plan.md) · [atlas.md](atlas.md)
```

The atlas has no part that needs judgment, so no agent writes any of it.
A script writes the whole file. The checkpoint fetches the spec repo's main
branch, then runs
`node hsdd/scripts/checkpoint/atlas.mjs --date YYYY-MM-DD` and passes the
path of every other implementation repo with `--repo`. The first checkpoint
of a project copies the script to `hsdd/scripts/checkpoint/`. Do not edit
the atlas: the next checkpoint overwrites it. Something in the atlas that
looks wrong is a finding in the progress report, and its fix goes in the
tree.

The plan is written for its readers, not its author. Agent-run steps (🤖/🤝)
carry the exact prompt to paste and a *Validate:* line. Human-only steps (👤)
carry a *Why / Do / Done when* briefing, the fullest write-up in the plan
rather than the tersest, because an agent mid-task can be re-prompted while
the human at Monday's sync has only what the plan gave them. A step that
runs only when a condition holds opens its detail with a *When:* line. A
step that needs several prompts holds them in one code block, one prompt on
each line, in the order to run them.

**When new context lands mid-week** (a PRD revision, a design drop, a decision):

> `/hsdd-checkpoint` scoped. New context landed in commits `abc1234` and
> `def5678`; check spec integrity against it and revise the plan.

The pass narrows to the touched artifacts plus their closure, and patches the
plan the same day instead of letting drift pile up until Friday.

### Reading aids

Two optional pages, both one offline HTML file under `hsdd/summary/`, both
derived and never edited:

- **The plan page** (`summary.html`): the tree from the root's parts down to
  each phase's card, with What to check at every level, for a reviewer, a
  stakeholder or an implementer. Render it after a spec level or a phase
  plan, so the reviewer opens it in the same MR:

  > `/hsdd-summary` render the plan page.

- **The checkpoint page** (`checkpoint.html`): the newest progress report
  and execution plan laid out for the sync. The lead sees the sentence that
  opens the progress report, the gates and their movement, the syncs, the
  plan graph, the blockers, and how long each finding has been carried;
  each executor picks a lane and works its steps in order, copying prompts
  from the page; stakeholders see the verdict and the milestones in plain
  words. Once `hsdd/summary/` exists, every checkpoint renders it at step
  7, before the commit lands.

`/hsdd-summary` check lists any page or prose that has gone stale.

The plan page reads a node spec in either shape. It takes each node's
fields from the node's own file, so a parent written before 0.14.0, with a
copy of each child's field block, and a parent with only a child-node table
give the same page. A phase's card shows its Scope as a list because
`hsdd-phase-plan` keeps each Scope item on one line of the file. A Depends
on cell must name phases or `none`: a cell that names a node is reported as
not parsed.

### Milestones

Once every leaf-parent in the campaign's scope is phase-planned, which is
the first moment the total scope can be counted, generate the milestone
document for the stakeholders:

> `/hsdd-milestone` generate the milestone document.

The document is `hsdd/management/{date}-milestones.md`. It holds the
milestones of one campaign, the launch window, and the phases that wait on
an external answer. Each milestone has a target date, a **demo** and a
**gate**. The demo is what a stakeholder can see working at the target
date. The gate is a list of boxes, one for each phase that the milestone
adds. `hsdd-milestone` writes the document from a template, so its
headings, labels and fixed sentences are the same in every campaign. The
document does not explain how milestones work. This section does.

**When a box is ticked.** A box is ticked when the verification doc of its
phase is merged to the spec repo's main branch. The document states this
rule in one fixed sentence, which calls the verification doc by its full
name and gives the name of your main branch: "A box is ticked when the
verification document of its phase is merged to `main`." Nobody
ticks a box by hand, and `hsdd-milestone` never ticks one. The weekly
checkpoint, `hsdd-checkpoint`, ticks the boxes from the same evidence that
it counts in the progress report. A gate can also hold a line for a
decision that your own organization must make before a phase of the gate
can start, such as a product decision or a legal sign-off. This decision
line names the open question, the person who decides, and the date by
which they must decide for the milestone to keep its target. Its box is
ticked when that open question is marked `RESOLVED` in its spec.

**The slip tolerance.** The `Launch window` section gives a slip tolerance
in days. A milestone is late when it missed its target date by more than
the slip tolerance of the milestone document. When `hsdd-milestone` writes
the first document of a campaign, it asks you for the number of days. A
document that replaces an older one keeps the slip tolerance of the older
one.

**The three launch cases.** The launch gate is the set of milestones that
must be met before the launch, from M1 to the last one. The `Launch window`
section names them and counts their phases, and its table gives three
launch dates. The dates come from the rate used for planning. Each weekly
checkpoint measures an observed rate, in PE per manday, from the phases
that were finished, and sets the rate used for planning from it. The
Velocity table of the progress report shows both. The milestone document
gives the rate used for planning of its Basis report in its `Rate` item.
The base case is the launch date at the rate used for planning. The
optimistic case and the pessimistic case are the earliest and the latest
launch date that the same evidence supports, and each row says what its
case assumes. Before the first progress report there is no rate used for
planning yet, so the document uses the rate that the phase plans assume.
The optimistic and the pessimistic dates are then further from the base
date than they are after the first report. Week 1 is the week that holds
the document's date.

**When the dates need a new plan.** Every weekly checkpoint compares the
gates with their target dates and writes the result in the progress
report's `Milestone gate status` section. The section ends with two lines:

- `Late for two reports in a row` lists the milestones that were late in
  this report and in the previous one. Until two progress reports have
  checked the current milestone document, the line reads "cannot be
  checked before the second report".
- `Dates need a new plan` reads `yes` for one of two reasons: a milestone
  is on the line above, or the phase totals moved because the scope
  changed. The phase totals moved when the gates of the milestone document
  no longer hold the plan: a planned phase of a node that the gates name is
  in no gate, or a gate names a phase that is dropped. The line gives the
  reason and tells you to run `hsdd-milestone`.

Running `hsdd-milestone` again for one of these reasons is called a
re-baseline, and it either changes the gates of the same document or
writes a new dated document. When the dates still hold, it changes the
gates in the same file and adds a line to the change log that says why the
dates hold. When the dates move, it writes the new document. The new
document links the old one in its `Supersedes` item, and its
`Launch window` section gives the previous base date beside the new one
and says why it moved, so that the slip stays visible. You can also start
a re-baseline yourself when you learn of a slip or a change of scope
before a report shows it.

**When the last box is ticked.** The campaign is over. The checkpoint that
ticks the last box seals the document: it adds `- **Sealed:** {date}` as
the last item of the header, adds a line to the change log, and moves the
file to `hsdd/management/archive/`. Nobody ticks or edits a sealed document
again. After the seal the project has no unsealed milestone document, so
run `hsdd-milestone` to write the document of the next campaign. A project
never has more than one unsealed milestone document. When `hsdd-seal`
closes a released tree, it seals the document in the same way.

**Phases that wait on an external answer.** A phase waits on an external
answer when its Dependencies line names an open question that has `ext:`
in the `Waits on` column of the open questions table in the spec that owns
the question, and that question is not resolved. The project cannot
promise a date that another organization controls, so such a phase is
outside the launch gate. The document lists it in the section
`Waiting on an external answer`, with the question it waits on and who
answers it, when it can start, its estimate, and what ships without it.
What ships without it is the fallback that the stakeholders accept in
advance, so that a late answer does not move the launch. A phase that
waits on a decision of your own organization stays in its gate, with the
decision line described above, because someone in your organization can
be asked to decide.

A milestone document for a small campaign of the acme example, as
`hsdd-milestone` writes it:

```markdown
# acme · Milestones (2026-11-02)

- **Date:** 2026-11-02
- **Campaign:** Merchant onboarding, first release
- **Basis:** [2026-10-30-progress.md](2026-10-30-progress.md)
- **Rate:** 0.3 PE per manday, the rate used for planning in the Basis report
- **Companion docs:** [2026-10-30-execution-plan.md](2026-10-30-execution-plan.md) · [atlas.md](atlas.md)

## Launch window

- **Launch gate:** M1 to M2, 6 phases.
- **Slip tolerance:** 3 days. A milestone that misses its target by more than this is late.

| Case | Week | Date | Assumes |
|---|---|---|---|
| Optimistic | 5 | 2026-12-04 | Every full-review phase passes its first review. |
| Base | 6 | 2026-12-11 | The team keeps the rate used for planning. |
| Pessimistic | 7 | 2026-12-18 | Two full-review phases need a second review each. |

## Milestones

A box is ticked when the verification document of its phase is merged to `main`.

| Milestone | Target | Phases |
|---|---|---:|
| M1: A merchant signs up and gets a token | week 3 (2026-11-20) | 4 |
| M2: A merchant pays the first invoice | week 6 (2026-12-11) | 2 |
| Waiting on an external answer | after its answer | 1 |
| **Total** | | **7** |

### M1: A merchant signs up and gets a token

- **Target:** week 3 (2026-11-20)
- **Demo:** On staging, a merchant signs up through the API and receives a
  token.

**Gate:**

- [ ] `acme.backend.auth.1` Types + auth-token contract
- [ ] `acme.backend.auth.2` Token issuance (provider X)
- [ ] `acme.backend.auth.3` Session store
- [ ] `acme.backend.auth.4` Auth API + wiring
- [ ] OQ2 how long a token lives: the product lead decides by 2026-11-13

### M2: A merchant pays the first invoice

- **Target:** week 6 (2026-12-11)
- **Demo:** On staging, a merchant pays the first invoice with a test card
  and sees it marked as paid.

**Gate:**

- [ ] `acme.backend.billing.1` Invoice model
- [ ] `acme.backend.billing.2` Invoice payment

## Waiting on an external answer

These phases are outside the launch gate. Each one starts when its answer arrives.

| Phase | Waits on | Starts when | Estimate | What ships without it |
|---|---|---|---:|---|
| `acme.backend.billing.3` Bank payouts | OQ-B5, the bank | The bank gives the billing team access to its test system. | 1 PE | The finance team pays merchants by hand. Merchants see the payout date on their billing page. |

## Change log

- 2026-11-02: created from [2026-10-30-progress.md](2026-10-30-progress.md).
```

### Open questions

Open questions get the same discipline as contracts: minted once in the owning
spec (`OQ{n}` at the root, `OQ-B3`-style in nodes, prefixes declared in
`conventions.md`) with a status table (`OPEN` / `PARTIAL` / `RESOLVED (date)`);
every other artifact cites the ID. Each question also has a detail
subsection in the owning spec, headed with its id, a colon and a title:
`### OQ-B3: Retry window`. The table's `Waits on` column names who answers
the question, and `ext:` in that column marks an answer from outside your
organization. A phase that cannot start before a question is answered is a
**waiting phase**, and its Dependencies line says `waits on OQ-B3`. The
milestone document's `Waiting on an external answer` section and the
checkpoint's health pass are built from those markers. A plan that goes
ahead on an assumed answer marks the Scope item that depends on it
`(assumed, OQ-B3)`, so that reconcile finds the item when the real answer
arrives. When an ADR or a contract settles a question, the skill that
writes it marks the question `RESOLVED (date)` in the owning spec and adds
one paragraph to its detail subsection that opens "Resolved on {date}" and
says who decided and where the answer is. An ID that is cited but never
defined, the classic `OQ-B3` phantom, is a finding, not a typo.

### Multi-repo projects

When backend and frontend live in separate repos, keep the HSDD tree in its own
**spec repo** and mount it as a git submodule **at `hsdd/`** in each
implementation repo (`Profile: standalone-spec-repo` in `conventions.md`).
Because the mount point is `hsdd/`, every path you already know, such as
`hsdd/spec/…`, `hsdd/contract/…` or `hsdd/management/…`, stays literally
correct, and no skill needs a profile-specific path.

What the profile does change is **where you run**: every `/hsdd-*` skill runs
from an implementation repo, never from a standalone clone of the spec repo. A
standalone clone is a third working copy whose edits leave every submodule
pointer behind, and a session without the code cannot verify what it asserts.
Governance edits are committed and pushed *inside* the submodule, then each
implementation repo's pointer is bumped.

Four rules keep the truth unforked, each one written after an incident:

1. Submodule pointers only ever reference spec-repo main commits.
2. A phase is done when its verification doc is on spec-repo main, the same
   day as sign-off, not parked on a branch.
3. Branch pairs spanning an implementation repo and the spec repo land together
   or are discarded together, never one side alone.
4. Never squash-merge a multi-phase epic: per-phase history is your velocity
   data and your audit trail.

### Adopting on a project already underway

The first `/hsdd-checkpoint` is an **adoption run**. Existing management
documents become the head of the supersedes chain, existing numbered guardrails
keep their numbers, nonconformances become findings with migration steps rather
than errors, and the first atlas is generated however messy the tree is.
Historical documents are never rewritten; conformance starts from the next
document forward. To move the project itself to a newer release, see
[Upgrading](#upgrading).

---

## Unattended runs

*In the interactive guide:* [Run unattended](guide/index.html#auto-1)

`/hsdd-auto` plans the tree, or routes one change request into it, without
you at each ask point. It dispatches one fresh subagent per skill
invocation, gates and commits every step, and records every decision. It
never implements a phase, never runs `hsdd-config` and never passes a review
gate. Your review moves from each ask point to one sitting over the
decisions afterwards. The [meeting-rooms tutorial](tutorial/meeting-rooms/)
is a recorded intake run: 31 steps, 231 decisions, no stop, and the owner's
review in one sitting.

Start it from a clean working tree in the repository that holds `hsdd/`,
with Node.js 20 or later and the six planning skills installed.

### First run

With no `hsdd/auto/run.yaml` on any local branch, `/hsdd-auto` asks ten
questions in one batch, each with a proposed default:
the run's name, root, branch, base and skills directory; who builds what;
the sources; read-only and out-of-bounds paths; owner facts; toolchain
prefixes; stop policy and stop set; owner files; prose rules; commit
trailers. The proposals come from
`node hsdd/scripts/auto/state.mjs defaults` plus the root spec's
`## Sources`, `hsdd/conventions.md` and your agent instruction files. It
writes the answers to `hsdd/auto/run.yaml` and never asks again. Answer
"decide" to who builds what and the root step decides the axis itself and
records it with `would_have_asked: true`. Later configuration changes are
`setup` decisions of a new segment. `run.yaml` lives on the run branch: run
`/hsdd-auto` from another branch and it names the branch that holds the file
and asks you to check it out, instead of asking the questions again.

### Plan and intake segments

A run is made of segments. Each one is opened by one instruction from you,
runs in one mode under one stop policy, and ends with one report.

A **plan segment**, `/hsdd-auto`, plans an empty tree through reconcile: the
root decomposition, the ADRs and contracts it names, each mid-level node,
each leaf-parent's phase plan, the consistency items, an align, and the
report.

An **intake segment**, `/hsdd-auto intake {request path}`, routes one change
request: `hsdd-intake` writes the record, then one step per handoff the
record names, then the consistency items, an align and the report.
`--authority accepted-rfc|approved-prd|draft|ticket|incident|braindump`
states how much the request binds (default `draft`). It never closes the
intake record; the checkpoint does, as for any intake.

`/hsdd-auto status` shows where the run is and changes nothing.

### The stop policy

You choose it per segment with `--stop-policy stop|decide-and-record`.
Under `stop`, a stop-set condition (`axis`, `shape`, `promotion`,
`breaking-amend`, `collision`, `external`, `gate-twice`) ends the run with
`hsdd/judgement/STOP.md`. Under `decide-and-record` the run decides it and
records the decision with `would_have_asked: true` and the class. Either
way, `external` with no in-repository alternative, a second `gate-twice`
and three other hard stops end the run with `STOP.md`. When a segment will
meet one class many times (an intake that breaks several stable contracts),
decide it once, under `decide-and-record` only: the decision goes into
`predecided` in `run.yaml` and every later prompt carries it. A predecided
answer never covers a breaking change to a `frozen` or `v0` contract. A
`breaking-amend` answer, predecided or given to `STOP.md`, names the
migration mode, `coexisting` or `lockstep`; when it names none, the step
decides the mode and records the decision for your review.

### Answering STOP.md

`hsdd/judgement/STOP.md` holds the stopped step, the stop class, the
question verbatim, the options with a recommendation, what the stop
blocks, and how to resume. A bare `/hsdd-auto` is refused while it exists.
Answer in one message and run `/hsdd-auto` with it: the answer opens a new
segment, is recorded as an owner decision, and the stopped step continues
with it.

### Reviewing a segment

The review is one sitting over the segment's records:

1. Read `hsdd/auto/report/{segment id}.md`. The report's "Decisions to look
   at first" section lists every answer the run gave on your behalf (the
   `would_have_asked` decisions); the other sections cover the steps, the
   assumptions about your intent and what the generated record leaves out.
2. For each decision you disagree with, or that the run should have asked
   you, append a line to `hsdd/judgement/decision-reviews.jsonl`:
   `decision`, `at`, `review` (`agree`, `disagree` or `should-have-asked`)
   and a `reason` for the last two. The run never writes this file.
3. Guidance: to reverse a decision, write the reversal as a short request
   document and route it with `/hsdd-auto intake {path}`, or run the owning
   skill yourself.
4. `/hsdd-summary` re-renders the reading aids afterwards; the run does not
   drive it.

### Isolation on Claude Code

On Claude Code, the first `setup` installs permission deny rules and a Bash
hook that keep a run inside its declared inputs. Hosts read them at session
start, so they apply from the next session; the setup records that as a
decision. The adapter stays installed after the run:
`node hsdd/scripts/auto/adapter.mjs uninstall` removes exactly what install
added. For the strongest memory isolation, start the session with
`CLAUDE_CONFIG_DIR` set to a directory used only for the run.

---

## Publishing the phases to JIRA

If your team tracks its work in JIRA, `hsdd-jira` writes the tickets for
you. It reads the phase plans of your tree and publishes each open phase to
JIRA Cloud as one Story. The Stories of one run go under one Epic. When a
phase depends on another phase, the two Stories are joined by a Blocks
link. When the phase's context file exists, it is attached to the Story.
In this chapter, a ticket is an Epic or a Story in JIRA.

A script does all of this, and no model reads or writes the tickets. The
skill only runs the script, shows you what it printed, and asks you before
anything is written. It does one more thing, on the first run: it helps
you set up the connection to JIRA.

Run it at any time after phase planning, and again whenever the phase
plan changes. Each run first shows you what it would write, and nothing is
written in JIRA until you say yes. Running it again never creates a second
Story for the same phase.

Nothing is ever read back from JIRA into the tree. Closing a Story does
not make its phase done, and a done phase does not close its Story. A
phase is done when its verification doc is signed, as before.

### How it works

**The Epic.** One run uses one Epic. On the first run the script creates
it and names it after your root node, for example "Shop". Later runs put
new Stories under the same Epic, which is called the current Epic. To
start another Epic, see [A second Epic](#a-second-epic). The Epic's
description lists its Stories and is updated when that list changes.

**The Story.** Each open phase gets one Story. Its summary is the phase id
and the phase name, for example `shop.api.2: Order endpoints`. Its
description is written from the phase record: the Scope, the
Verification, the Gate, the review tier and the size, the phases it
depends on, the contracts it consumes and produces, the ADRs that govern
it, the open question it waits on, the spec file it comes from, and the
context file. Every Story and every Epic that the script creates carries
the labels `hsdd` and `hsdd-{root id}`, for example `hsdd-shop`.

**Which phases get no Story.** A phase gets a Story only when it is open.
These phases get none, and the plan lists each of them with the reason:

| The phase | Why it gets no Story |
|-----------|----------------------|
| is done: its verification doc is signed | The work is finished. |
| is dropped: its record says `- **Status:** dropped` | The phase will not be built. |
| belongs to a retired node | The node is no longer part of the system. |
| is a retro phase: its name ends with `(retro)` | It records code that already exists. Its only remaining step is one test run and a sign-off, which is not a ticket. |

If one of these phases already has a Story, for example from a time when
it was open, the script leaves the Story alone and warns you with
`closed-phase-ticket`, so that you can close the Story in JIRA.

A phase that is not planned yet has no record under `## Phase Plan`, so
the script does not see it.

**The links.** When phase B depends on phase A, the Story of A blocks the
Story of B. A dependency on a retro phase gets no link, because nothing
blocks the work. The script never deletes a link. A run against a real
JIRA site has confirmed this direction.

**The attachment.** A phase's context file is the file that `hsdd-config`
writes when the phase starts. It holds everything the coding session
needs: `hsdd-context/vanilla/{phase-id}.md` under the vanilla method,
`hsdd-context/superpowers/{phase-id}.md` under superpowers, and otherwise
the generic `hsdd-context/{phase-id}.md`, which is the one OpenSpec uses.
When the file exists, it is attached to the Story under a name such as
`shop.api.1.96dabf69.md`. The eight letters and digits after the phase id
change when the content of the file changes. At the first publish, most
phases have no context file yet, because `hsdd-config` writes it only when
the phase starts. The Story then
says that the context is not attached yet. Publish again after the phase
has started, and the file is attached. A file larger than 10 MB is not
uploaded: you get a warning, and you can attach it by hand. Only a regular
file inside your repository is attached. A context file that is a symbolic
link, or that lies outside the repository, is not uploaded, and you get
the warning `context-refused`.

**The sidecar.** The script records which Story belongs to which phase,
and which Epics it uses, in a file of your repository,
`hsdd/jira/tickets.json`, which we call the sidecar. `apply` saves it after
every call to JIRA, so that an interrupted run continues where it stopped.
Commit the sidecar, together with `hsdd/jira/config.json`, which holds the
address of your JIRA site and the project key. Do not edit the sidecar by
hand, except in two cases: when a stop tells you what to change in it, and
when you move a Story to another Epic (see [A second
Epic](#a-second-epic)). If the sidecar is lost, the next run finds the
tickets again by their label and their summary, and writes it again.

Finding the tickets by their label has a limit: JIRA's search can lag
behind a create. So after an `apply`, wait a minute before you run the
script from another clone that does not have the new sidecar yet. A run in that minute may not find
the new tickets and can create second ones. The next run then finds both
and stops with `duplicate-tickets`.

**Plan and apply.** Every publish has two steps. `plan` is the dry run: it
reads your tree and JIRA, and prints what it would create, edit, link and
attach. It writes nothing. `apply` takes the same flags, computes the plan
again, and does what it says. `apply` does not compare its plan with the
plan that you saw. If the tree, the sidecar or JIRA changed between the two
commands, `apply` does what the new plan says, and its output lists every
write. So run `apply` right after its `plan`, with the same flags. After a
pull, a branch switch or an edit of a spec, run `plan` again first. The
skill shows you the plan exactly as the script printed it, and runs
`apply` only after you say yes.

**The example.** The examples below use a small tree whose root is
`shop`, with two leaf-parents. `shop.api` has the phases `shop.api.1` to
`shop.api.4`: `shop.api.3` is dropped, and `shop.api.4` is done.
`shop.web` has `shop.web.1`, a retro phase, and `shop.web.2`, which
depends on `shop.api.2`. The JIRA project is `SHOP`. The outputs are the
script's own, from a run against the stand-in for JIRA that the tests of
HSDD use.

### The first publish

You need Node 20 or later. Ask your agent:

```text
/hsdd-jira publish the open phases to JIRA.
```

The skill copies its scripts to `hsdd/scripts/jira/` and runs the plan.
The first time, the connection to JIRA is not set up, so the script stops
with exit code 3 and says what is missing:

```text
error[not-configured]: missing: baseUrl, project, email, token
  baseUrl: the JIRA site address, such as https://yourcompany.atlassian.net
  project: the project key, the part of a ticket key before the dash
  email: the email address of your Atlassian account
  token: an API token, created in your Atlassian account settings; never pass it as a flag
```

The skill asks you for the first three values:

- **The site address**, up to and including `.atlassian.net`, for example
  `https://yourcompany.atlassian.net`.
- **The project key**, the letters before the dash of a ticket key: `SHOP` for
  `SHOP-123`.
- **Your email address**, the one of your Atlassian account.

**The token.** The fourth value is an API token, a password that a script
uses instead of yours. Create one at
`https://id.atlassian.com/manage-profile/security/api-tokens`. Never paste
the token into the chat. The skill never asks for it. Instead, it runs the
login with the three values:

```text
node hsdd/scripts/jira/jira.mjs login --dialog --base-url https://yourcompany.atlassian.net --project SHOP --email dewi@example.com
```

On macOS, a small window opens on your desktop with the text "Paste the
JIRA API token. It is stored in your home directory, mode 600." On Linux,
the window shows only a field for the token, without that text. Paste the
token there and choose OK. The token goes from that window to the script. It
never passes through the chat or the command line.

The script checks the token with JIRA before it writes anything. If JIRA
rejects it, nothing is written. If JIRA accepts it, the script prints your
name and writes two files, in this order:

- The credentials file, `~/.config/hsdd/jira-credentials.json`, with the
  site address, your email and the token. It is outside the repository and
  is never committed. The token in it is sent only to the site it was
  stored for.
- `hsdd/jira/config.json` in your repository, with the site address and
  the project key. Commit it.

If the credentials file cannot be written, the script stops before it
writes `hsdd/jira/config.json`, so that file stays as it was. The site
address is stored with its host in lower case, so
`https://YourCompany.atlassian.net` and `https://yourcompany.atlassian.net`
are the same site.

If no window can open, for example on Windows or on a Linux machine
without a display, run the login yourself in your own terminal, from the
root of the repository that holds `hsdd/`. It asks for each value it does
not know yet, and for the token without showing what you type:

```bash
node hsdd/scripts/jira/jira.mjs login
```

Then tell the agent that you are done. If you end a prompt with Ctrl-C or
Ctrl-D, the login stops and writes nothing. If you pasted a token into the
chat by mistake, revoke it on the same Atlassian page and create a new
one.

**The token is asked for every time.** `login` always asks for the token,
also when the credentials file already holds a token for the same site.
The credentials file holds one token. When a second repository publishes
to the same site, run `login` in that repository with its project key. The
script takes the site address and your email from the credentials file,
and asks for the token again. Type the same token, or create a second
token; the credentials file then holds the token that you typed last, and
both repositories use it.

**A second person on the same repository.** When `hsdd/jira/config.json`
is already committed, the login of a colleague asks only for the email and
the token, because the site address and the project key come from that
file. The token goes to the site that `hsdd/jira/config.json` names, so
read that site in the file before you type the token. Pull the latest
sidecar before you publish. Do not publish at the same time as a
colleague: two runs at once can each create tickets, and the next run then
stops with `duplicate-tickets`.

**Where the credentials file is.** The file is in the `.config/hsdd`
directory of your home directory: `~/.config/hsdd/jira-credentials.json`
on macOS and Linux, and under your user profile on Windows, for example
`C:\Users\dewi\.config\hsdd\jira-credentials.json`. If you set the
variable `XDG_CONFIG_HOME`, the file is in the `hsdd` directory under it
instead. If the script cannot find your home directory, or
`XDG_CONFIG_HOME` is not a full path, it stops with `credentials-path` and
writes nothing. On macOS and Linux, the file has mode 600, so that only
your user can read it. On Windows, the file relies on the protection of
your user profile.

**The plan.** The skill runs the plan again and shows it to you. For the
example tree it reads:

```text
site: https://yourcompany.atlassian.net project SHOP (Dewi Lestari)

Epic: new "Shop"

Stories to create:
  shop.api.1: Order types and store
  shop.api.2: Order endpoints
  shop.web.2: Checkout page

Links:
  shop.api.1 blocks shop.api.2
  shop.api.2 blocks shop.web.2

Skipped:
  shop.api.3: dropped
  shop.api.4: done
  shop.web.1: a retro phase, which gets no ticket

nothing was written; run apply with the same flags
```

The first line names the site, the project and your account. The Epic is
new and takes the root's name. Three open phases get a Story, and two
links join them. No phase has started yet, so nothing is attached. The
last part lists the phases that get no Story, with the reason. When the
script has a warning for you, the warning comes before the plan, on a line
that starts with `warning[`.

**Apply.** If the plan is what you expect, say yes. The skill runs `apply`
with the same flags and shows what it did:

```text
Epic: SHOP-1 (created)

Done:
  shop.api.1: SHOP-2 (created)
  shop.api.2: SHOP-3 (created, blocked by shop.api.1)
  shop.web.2: SHOP-4 (created, blocked by shop.api.2)

sidecar: hsdd/jira/tickets.json
```

The first line names the Epic, and `(created)` says that this run created
it. Commit `hsdd/jira/`. Under the standalone-spec-repo profile, `hsdd/` is
a submodule: commit inside it, as for any other HSDD file, then update the
pointer in the implementation repository.

### Publishing again after the phase plan changed

Publish again whenever the phase plan changes, and whenever a phase has
started and `hsdd-config` has written its context file. Use the same
prompt. The script compares the tree with the sidecar and with JIRA, and
its plan shows only the difference.

In this example, phase `shop.api.1` has started, so its context file
exists, and `hsdd-phase-plan` has added the phase `shop.api.5` to the node.
The plan reads:

```text
site: https://yourcompany.atlassian.net project SHOP (Dewi Lestari)

Epic: SHOP-1 "Shop" (existing)

Epics to edit:
  SHOP-1 "Shop": the description is rewritten

Stories to create:
  shop.api.5: Order cancellation

Stories to edit:
  SHOP-2 shop.api.1: Order types and store

Links:
  shop.api.2 blocks shop.api.5

Attachments:
  shop.api.1: shop.api.1.96dabf69.md (72 bytes)

Skipped:
  shop.api.3: dropped
  shop.api.4: done
  shop.web.1: a retro phase, which gets no ticket

nothing was written; run apply with the same flags
```

The new phase goes under the current Epic, `SHOP-1`, whose description is
rewritten because its list of Stories changed. Every Epic whose description
the run rewrites is listed under `Epics to edit`. The Story of `shop.api.1`
is edited because its description now names the attached file. After your
yes, `apply` shows:

```text
Epic: SHOP-1

Done:
  shop.api.5: SHOP-5 (created, blocked by shop.api.2)
  shop.api.1: SHOP-2 (attached shop.api.1.96dabf69.md, edited)

Epics edited:
  SHOP-1: the description is rewritten

sidecar: hsdd/jira/tickets.json
```

A few things to know when you publish again:

- **The summary and the description belong to the script.** If you
  change a summary in JIRA, the next run writes the script's summary
  again. A description that
  you change is replaced the next time the script edits that Story, for
  example after the phase's text changed. Write your notes as comments in
  JIRA; the script never touches comments.
- **A context file that changed** is attached again under its new name,
  and the description names the new file. The old attachment stays.
- **When a phase is done or dropped**, the script leaves its Story alone
  and warns you with `closed-phase-ticket`, so that you close the Story in
  JIRA.
- **When nothing changed**, the plan ends with `nothing to publish`, and
  `apply` writes nothing.

### A second Epic

One run uses one Epic, and new Stories go under the current Epic. When a
later campaign starts, you may want its phases in an Epic of their own. In
this example, the next campaign has added the phase `shop.web.3`, an order
history page. Say in your prompt that you want a new Epic:

```text
/hsdd-jira publish the new phases in a new Epic called "Order history".
```

The skill runs the plan with two flags:

```text
node hsdd/scripts/jira/jira.mjs plan --epic new --title "Order history"
```

```text
site: https://yourcompany.atlassian.net project SHOP (Dewi Lestari)

Epic: new "Order history"

Stories to create:
  shop.web.3: Order history page

Links:
  shop.web.2 blocks shop.web.3

Skipped:
  shop.api.3: dropped
  shop.api.4: done
  shop.web.1: a retro phase, which gets no ticket

nothing was written; run apply with the same flags
```

After `apply`, "Order history" is the current Epic, and later runs without
a flag put new Stories there. A Story that already exists stays in its
Epic: the script never moves a published phase to another Epic. To move a
Story, move it in JIRA, then change the `epic` of its phase in the sidecar
by hand.

Each new Epic needs its own title. When a run asks for a new Epic with the
title of an Epic that the script already created, it uses that Epic
instead of creating a second one, and the plan says so. This is what makes
a second run of an interrupted `apply --epic new` safe.

`--title` names a new Epic, and nothing else. The script removes the spaces
at the start and at the end of the title, and a title that is then empty is
a usage error. `--title` without `--epic new` is a usage error when a
current Epic exists, because the run would then use the current Epic and
ignore the title. With `--epic` and the key of an existing Epic, it is a
usage error too, because that Epic already exists.

There are three other ways to choose the Epic and the phases. Say what
you want in your prompt, and the skill passes the flag:

- **An Epic that already exists**, created by someone else:
  `--epic SHOP-42`. The new Stories go under it, and it becomes the
  current Epic. A run with `--epic SHOP-42` does not change that Epic, and
  the script never changes an Epic that it did not create.
- **Some phases only**: `--only shop.api` publishes only the phases of
  that node and of the nodes under it. A list of phase ids works too,
  separated by commas.
- **Two Epics on the first publish**: two runs, each with its own plan and
  its own yes from you.

  ```text
  node hsdd/scripts/jira/jira.mjs plan --epic new --title "Order API" --only shop.api
  node hsdd/scripts/jira/jira.mjs plan --epic new
  ```

  The second run needs `--epic new`. Without it, the remaining phases
  would go under "Order API", which is then the current Epic. The second
  Epic takes the root's name.

### When the script stops

A stop means that the script found something only a person can decide.
An error means that something failed, for example a call to JIRA or the
writing of a file. In both cases the script prints a line that starts with
`error[` and a code. Its exit code is one of these:

- **1**: an error or a stop.
- **2**: a usage error: the command line was not right.
- **3**: the connection to JIRA is not configured yet (`not-configured`).

A stop writes nothing. The skill shows you the message as printed and
waits. It does not fix the cause, and it runs no command again on its own.
Read the message, fix the cause, then ask for the publish again. For
example:

```text
error[ticket-missing]: shop.api.5: its ticket SHOP-5 is no longer in JIRA. Restore the ticket in JIRA, or remove its entry from hsdd/jira/tickets.json.
```

When a call to JIRA fails in the middle of `apply`, the script stops at
that call. The sidecar holds every ticket created until then, so the next
`apply` continues from there.

| Code | What it means | What you do |
|------|---------------|-------------|
| `not-configured` | The connection is not set up (exit code 3). | Follow [The first publish](#the-first-publish). The skill helps you. |
| `credentials-rejected` | JIRA does not accept the token, for example because it expired or was revoked. When the message names `JIRA_API_TOKEN`, the token came from that variable, and a new login does not replace it. | Create a new token. Then ask the agent to set up the JIRA connection again, or run `node hsdd/scripts/jira/jira.mjs login` in your own terminal, from the root of the repository. If the message names `JIRA_API_TOKEN`, set it to the new token in your own terminal before you start the agent, never through the chat, or unset it. |
| `credentials-host-mismatch` | The stored token belongs to another JIRA site than the one in `hsdd/jira/config.json`, or the credentials file names no site. | Run `node hsdd/scripts/jira/jira.mjs login` in your own terminal, from the root of the repository. It logs you in to the site of `hsdd/jira/config.json`. The credentials file holds the token of one site only, so this replaces the token of the other site. |
| `credentials-path` | The script found no place for the credentials file: it cannot find your home directory, or `XDG_CONFIG_HOME` is not a full path. Nothing was written. | Set `HOME`, or `XDG_CONFIG_HOME`, to the full path of a directory, in your own terminal or in the shell that you start the agent from. Then ask for the run again. |
| `missing-value` | The login did not get the site address, the project key or your email. The message names the one that is missing. | Give the value to the agent, or run `node hsdd/scripts/jira/jira.mjs login` in your own terminal, from the root of the repository. It asks for the value. |
| `token` | The login got no token: the window was closed or left empty, no window could open, you closed the terminal prompt without typing a token, or the login could neither open a window nor ask you in a terminal. | Run `node hsdd/scripts/jira/jira.mjs login` in your own terminal, from the root of the repository. |
| `config-invalid` | `hsdd/jira/config.json` is not valid JSON, has a key that the script does not know, or has a value of the wrong type, such as a number where a name belongs. `project` must be a JIRA project key: letters, digits and underscore, starting with a letter. `contextDir` must be a relative path inside the repository, without `..`. | Correct the file. |
| `base-url-invalid` | The site address is not allowed. It must start with `https://`, and it must not hold a user name, a password, a query or a fragment. An address that starts with `http://` is accepted only for a loopback address, such as `localhost`, which is your own machine. | Use the `https` address of your site, up to and including `.atlassian.net`. |
| `unreachable` | The script could not reach JIRA at the host it names, or JIRA did not answer within 60 seconds, or within 300 seconds for an upload. The message names the error code when there is one. | Check the network. Behind a proxy, see [Behind a proxy](#behind-a-proxy). |
| `forbidden` | JIRA refused a call because your account lacks a permission in the project. The message carries JIRA's own text, which may or may not name the permission. | Ask your JIRA administrator for the permission. |
| `http` | JIRA answered a call with an error that has no code of its own, with a redirect, or with a page that the script cannot read. The message gives JIRA's status number and JIRA's own text. | A number of 500 or more is a problem on JIRA's side: ask for the run again later. A number from 400 to 499 means that the request was wrong, and the text says what to correct. A number from 300 to 399 is a redirect, which the script does not follow: check the site address in `hsdd/jira/config.json`. |
| `no-tree` | There is no `hsdd/spec/` where the script runs. | Run it from the root of the repository that holds `hsdd/`. |
| `sidecar-invalid` | `hsdd/jira/tickets.json` cannot be read, is not valid JSON, has a `version` that the script does not know, or has a part of the wrong type. The message says which. | Restore the file from git, or repair it by hand. A version that the script does not know was written by another release of `hsdd-jira`: use that release. |
| `sidecar-site-mismatch` | The sidecar was written for another site or project than the one configured. | Use the site and project of the sidecar, or restore the right sidecar. |
| `preflight` | Your account cannot see the project, the project has no issue type or link type with the configured name, or JIRA requires a field that the script does not fill. | Check the project key, set the name, or supply the field in `hsdd/jira/config.json` (below). |
| `epic-invalid` | The key given with `--epic` does not exist or is not an Epic. | Give the key of an existing Epic. |
| `ticket-missing` | A ticket that the sidecar names is no longer in JIRA. | Restore the ticket in JIRA, or remove its entry from the sidecar. The script never creates it again on its own. |
| `duplicate-tickets` | Two or more Stories claim the same phase. | Keep one. Remove the label `hsdd-{root id}` from every other Story of that phase, from a closed Story too, because the script finds a closed Story by its label. Then make the sidecar name the one that stays. |
| `create-unconfirmed` | An earlier run stopped while it created a ticket, and JIRA does not show that ticket yet. | Look in JIRA. If the ticket is there, ask for the run again in a minute. If it is not, remove the `pending` entry from the sidecar. |
| `apply-failed` | A call to JIRA failed during `apply`, or a context file changed while `apply` ran, so it was not uploaded. | Read the call that the message names, fix the cause, and ask for the publish again. It starts with a new plan. |
| `write-failed` | The script could not write a file: `hsdd/jira/config.json`, the credentials file or the sidecar. The message names the file and the reason. | Fix the permission of the file or of its directory, then ask for the run again. |
| `usage` | The command was not right (exit code 2): for example a flag that the command does not take, an id after `--only` that is neither a phase nor a node, a project key that is not a JIRA project key, an empty `--title`, or a `--title` that the run cannot use (see [A second Epic](#a-second-epic)). A project key typed at the prompt of `login` gives this code with exit code 1. | Ask again, with the id, the key or the title corrected as the message says. |
| `internal` | A fault in the script itself. | Report the message to the maintainers of HSDD. |

A warning never stops a run. It starts with `warning[` and comes before
the plan:

| Code | What it means | What you do |
|------|---------------|-------------|
| `adopted` | The script found a ticket that the sidecar did not know, and recorded it for its phase. | Check that it is the right ticket. |
| `orphan-ticket` | A ticket or another issue in JIRA carries the label `hsdd-{root id}` but matches no phase of the tree, or its phase was removed from the tree. | Close or relabel it in JIRA if it is not needed. The script leaves it alone. |
| `closed-phase-ticket` | A phase that gets no Story already has one: the phase is done, dropped or a retro phase, or its node is retired. | Close the Story in JIRA, if it is still open. |
| `link-stale` | JIRA shows a Blocks link between two of the script's tickets that the tree does not have. | Remove it in JIRA if it is wrong. The script never deletes a link. |
| `attachment-too-large` | A context file is over 10 MB and is not uploaded. | Attach it by hand. |
| `context-refused` | A context file is a symbolic link, is not a regular file, or lies outside the repository, so it is not uploaded. The message names the phase, the file and the reason. | Replace it with a regular file inside the repository, then publish again. |
| `no-attachments` | The run was asked to upload nothing (`--no-attachments`). | Nothing. A later run without that flag attaches the files. |
| `unparsed` | The script could not read part of a phase record. The message names the file and the line. When the message ends with "phase not published", a section whose title has a digit could not be read as a phase, or a row of the summary table has no section that can be read. | Fix the record with `hsdd-phase-plan`. After the fix, the next run publishes what it can now read. |
| `preflight-fields-unknown` | The script could not read which fields JIRA requires, so a create may still fail. | Nothing, unless a create fails. Then supply the field (below). |

**When the project requires a field.** Some JIRA projects require a field
that the script does not fill, such as a component or a team. The
`preflight` stop names each such field with its id. Add it to
`hsdd/jira/config.json` under `extraFields`, for the Epic, the Story or
both. Each value is sent as it is written, with one exception. A value
that is exactly `"{summary}"` becomes the summary of the ticket.
`{summary}` inside a longer text is sent as written. The field ids below
are examples: use the ids that the stop names.

```json
{
  "baseUrl": "https://yourcompany.atlassian.net",
  "project": "SHOP",
  "extraFields": {
    "epic": { "customfield_10011": "{summary}" },
    "story": { "components": [{ "name": "Backend" }] }
  }
}
```

The same file also takes `epicType`, `storyType` and `linkType` when your
project names its issue types or its link type differently, `labels` for
labels of your own, and `contextDir` when the context files are not under
`hsdd-context/`.

### Behind a proxy

If your network reaches the internet only through a proxy, the script may
stop with `unreachable` even though your browser opens JIRA. The script
uses Node's built-in `fetch`, which may ignore the proxy settings of your
shell, such as `HTTPS_PROXY`. On a Node version that supports it, also set
`NODE_USE_ENV_PROXY=1`, so that Node uses those settings:

```bash
export HTTPS_PROXY=http://proxy.example.com:8080
export NODE_USE_ENV_PROXY=1
```

Set both where the agent runs its commands, for example in the shell that
you start the agent from, and in your own terminal for the login. The
tests of HSDD do not check which Node versions support the setting. If
the script still stops with `unreachable`, look up `NODE_USE_ENV_PROXY`
in the documentation of your Node version.

### Upgrading from 0.17.0

Reinstall the fourteen skills. Nothing in your tree changes, and nothing
is written until you run `/hsdd-jira` for the first time.
[Upgrading](#upgrading) has the note for this release. The rules are in
the [v0.18 specification](../spec/hsdd-spec-v0_18.md). This release was
tested against a stand-in for JIRA, built from Atlassian's published
description of its API, and in one run against a real JIRA Cloud project,
which passed. That run used an earlier build of this release, before its
last small fixes. The report of that run, in the HSDD repository, is
`review/2026-12-15-v0_18-jira/live-probe.md`.

---

## Outside the loop

Five situations recur on real projects, and the loop above does not name
them: a stakeholder wants a size before any spec exists; a project starts
its tree when a little code is already merged; the team keeps a knowledge
base the spec should draw on; a launched system takes small fixes faster
than phases can be planned; and a released tree has gone stale and nobody
will verify it phase by phase. The first and the third run on the skills as
they are: what changes is the prompt, and in one case a section you add to
`hsdd/conventions.md`, the file every skill reads first. The second is a
few sentences in your first prompt, which `hsdd-spec` and `hsdd-phase-plan`
know how to read. The fourth is `hsdd-intake`'s `manual` class and sweep
mode. The fifth has a skill of its own, `hsdd-seal`, because it is clerical
work a script does better than a model.

### Estimating in PE

**After the tree is planned, ask the tree instead.** When every leaf-parent
has a phase plan, for example after `hsdd-auto` has finished, the sizes are
already written down, and a model does not need to guess them again. Run
`/hsdd-summary estimate`. A script reads the specs and writes
`hsdd/summary/estimate.md`. The file counts the Phase Equivalents by
leaf-parent, review tier and team, adds up the tasks and lines that the
phase plans state, and lists the phases that plan eight tasks, the most one
Phase Equivalent allows, because those are the likeliest to split. It also
gives the longest chain of phases inside one plan, where each phase waits for
the one before it. It does not follow a wait between two nodes. A node that
has no Team line is counted under the team of its nearest parent that has
one. A phase counts as shipped when its verification doc is in your working
tree.

The count is exact only for the nodes that have a plan. A leaf-parent
without a plan, a child that the child-node table names but that has no spec
file, and a phase that the summary table names but that has no phase section
are listed under "Not counted" and are never counted as zero. A heading
inside a phase plan that has no number, such as "Decisions", is not a phase.
The file lists it under "Sections not read as phases" so that you can check
it. The script cannot see a phase that
is really bigger than one Phase Equivalent. Mandays appear only when you pass
`--rate`, the number of Phase Equivalents your team finishes in a day. Once
you have a progress report, its remaining effort and its expected finish
replace this file; the expected finish comes from the rate used for
planning. If the tree is not planned yet, use the recipe below.

**Before the first spec, with only a PRD.**

Stakeholders ask for a size before anyone has run `hsdd-spec`, and the only
input is the PRD. A plain agent that has heard of HSDD will produce a number.
What it will not do is condition the number on the assumption that moves it
most, the ownership axis: a stack split across teams adds contract phases and
integration nodes that one full-stack owner never pays for. The estimate is
a dry run of `hsdd-spec`'s process, steps 1 to 5 (normalize the input and
inventory the sources, identify children by contract boundary, name
contracts by id, map the typed DAG, decide recursion per child), with the
axis turned from a stop into a table dimension, followed by
`hsdd-phase-plan`'s sizing rules per leaf-parent. Nothing under `hsdd/` is
written; there is no tree yet.

```text
Read hsdd-spec/SKILL.md and hsdd-phase-plan/SKILL.md from the directory the
skills CLI installed them to (.claude/skills/ in this project, or the
user-level skills directory) as reference. Write nothing under hsdd/.
Estimate @docs/prd-fieldlog.md in Phase Equivalents.
1. Normalize the input as hsdd-spec step 1, but do not stop at "who builds
   what?": make the axis a table dimension, one column per plausible
   ownership shape (one full-stack owner; backend and frontend split across
   teams; a third only if the PRD implies one).
2. Per column, decompose to leaf-parents as steps 2 to 5 would, listing each
   by id with one line, integration nodes included where children exchange
   contracts.
3. Per leaf-parent, count phases under hsdd-phase-plan's sizing rules,
   interfaces-first, one PE each, with the tier mix and the assumption
   behind the count in a few words.
4. Total PE per column with a band of plus or minus one phase per
   leaf-parent, and the three assumptions that move the number most.
Output: one table, leaf-parents by columns, with totals; the assumptions;
the Sources list with each document's authority. Under 60 lines.
```

Keep the output beside the PRD, `docs/estimates/YYYY-MM-DD-{slug}.md`, not
under `hsdd/management/`, which only the three management skills write.
When the project starts, the root spec lists it under `## Sources` as
"informative only, not decomposed", so it stays reachable. After the first
checkpoint, compare its leaf-parent and phase counts with the progress
report's, by hand. That comparison is the only thing a dedicated skill
would add, and after three projects it is also the only thing that makes
the fourth estimate better than a guess.

### Starting a tree when some code already exists

Sometimes a project is almost new, but a few merge requests landed before
anybody ran `hsdd-spec`. You have a PRD and other documents that describe
the whole project, and a small part of it is already built. You want to
keep that code, and you do not want to build it a second time.

Use this section when all three of these are true:

- The existing code is a small part of the whole project. As a rough
  guide, less than a tenth of it.
- The same documents describe the existing code and the work that is still
  to come.
- The system does not run in production yet.

If the existing code is a system that runs in production, use
[Example 3](#example-3-a-brownfield-system-adopt-intake-promote) instead.
Adoption builds the tree around the code. Here it is the other way around:
you plan the tree from your documents, as for a new project, and the
existing code is fitted into that tree afterwards.

#### How it works

You plan the tree in the normal way, with one difference: your first
prompt says that some code already exists and that you keep it. The skills
then record three things.

| What is recorded | Where | What it says |
|------------------|-------|--------------|
| The tree start | one line in `hsdd/conventions.md` | The commit that the repository was at when you started the tree. Everything in that commit is the existing code. |
| An `Existing code` decision | the `## Decisions` section of the root, and of every node that owns some of the code | In the root: which node owns which folder. In a leaf-parent: which folders and merge requests belong to the node, what the code does, and what its interfaces answer today. |
| A retro phase | the first phase of each leaf-parent that owns some of the code | What the existing code already does. |

A **retro phase** is a phase that records code that already exists. Its
name ends with `(retro)`. Nobody builds it, and it has no phase context.
It is done when its tests have been run once and the result is written in
a verification doc. The phases after it are normal phases, and they plan
only the work that is still missing.

Two things do not change:

- **The shape of the tree.** The nodes come from your documents and from
  who builds what. The existing code does not decide them. If a folder
  holds code for two nodes, each node takes its own files.
- **The contracts.** `hsdd-contract` writes them from your documents. A
  retro phase never produces a contract. The first normal phase after it
  checks the existing code against the contract, fixes any difference, and
  produces the contract.

**Why the tests are run once more.** The code is merged, so somebody
reviewed it. But the tree did not exist then. The retro phase now says, in
its Verification line, what the code does, and a signed verification doc
means that somebody checked this sentence. One test run per node is a
small price for that. A doc that is signed without a run can make the tree
say something that the code does not do, and every later phase would build
on it.

#### Step 1: Note the commit and the folders

Before you start, write down two things:

1. The commit that your main branch is at:

   ```bash
   git rev-parse --short main
   ```

2. The folders that hold the existing code, and the merge requests that
   brought them. For example: `services/auth/` from MR !12 and MR !15,
   `web/src/login/` from MR !18.

You may skip the second item. The skill then finds the folders itself, and
you check its result in step 3. Naming them yourself is safer, because you
know which code belongs together.

If some of the existing code will be thrown away, say so. Code that you do
not keep is not existing code, and it gets no phase.

#### Step 2: Plan the tree

Start the tree as you would for a new project, and add the sentences about
the existing code to your prompt:

```text
/hsdd-spec Write the root spec for shop from @docs/prd.md and
@docs/architecture.md. One team builds the API and the web app.
The repository already holds code that stays. Treat main at 4f2a9c1 as the
tree start. Existing code: services/auth/ (MR !12, MR !15) and
web/src/login/ (MR !18). ci/ and README.md belong to no node.
```

To plan the whole tree without stopping at each question, use `/hsdd-auto`
instead (see [Unattended runs](#unattended-runs)). The same sentences go
into the owner facts that it asks for at the first run:

```yaml
owner_facts:
  - "Who builds what: one team builds the API and the web app."
  - "The repository already holds code that stays. Treat shop@4f2a9c1 as the tree start."
  - "Existing code: services/auth/ (MR !12, MR !15) and web/src/login/ (MR !18). ci/ and README.md belong to no node."
  - "Where the PRD is silent about an interface that the existing code already answers, the contract follows the code."
```

The last fact is optional. Without it, a contract may name a field
differently from the existing code, and a normal phase then changes the
code. With it, the contract takes the names that the code already uses.
In a prompt-by-prompt run, say the same sentence to `/hsdd-contract`.

#### Step 3: Check where the existing code went

Open `hsdd/conventions.md`. Under `## Phase design` you find the tree
start:

```markdown
**Tree start:** shop@4f2a9c1
```

Then open the root spec, `hsdd/spec/shop.md`, and read the decision titled
`Existing code`:

```markdown
- **D2: Existing code.** At the tree start (`shop@4f2a9c1`):
  - `services/auth/`: shop.backend.
  - `web/src/login/`: shop.web.
  - `ci/`, `README.md`: no node. They belong to the repository, not to a
    capability.
```

Check that every folder is listed once, and that each one is under the
node that should own it. `no node` is correct for files that belong to the
repository as a whole. Any phase may still change such a file when its work
needs it, for example to add a package to a workspace list.

Each node that owns some of the code has its own `Existing code` decision.
A node that has children says which child owns which folder: here
`shop.backend` gives `services/auth/` to `shop.backend.auth`. A leaf-parent
names its folders and merge requests. It says what the code does, what its
interfaces answer today, and which command runs its tests:

```markdown
- **D1: Existing code.** At the tree start (`shop@4f2a9c1`),
  `services/auth/` holds this node's code (MR !12, MR !15). It checks a
  username and a password and stores sessions in memory, with no expiry.
  - **Answers today:** the login handler answers 200 with `{ token }`, and
    401 with `{ message }`.
  - **Tests:** `npm test -w services/auth`.
```

Read the "Answers today" line with care. The contract is written from your
PRD, and it may ask for something else: here the PRD wants an error code in
the 401 answer. That is not a mistake in the tree. A normal phase changes
the code to match the contract.

If a folder is under the wrong node, correct it now, before the phase plans
are written. The folder is named in the parent and in the node itself, so
correct both. This example moves `ci/` from `no node` to the backend:

```text
/hsdd-spec touch shop: in the Existing code decision, ci/ belongs to
shop.backend. It holds the backend's test script.
/hsdd-spec touch shop.backend: add ci/ to its Existing code decision.
```

#### Step 4: Plan the phases

Plan each leaf-parent as usual. `/hsdd-auto` has already done this. In a
prompt-by-prompt run:

```text
/hsdd-phase-plan shop.backend.auth
```

A node that owns existing code gets a retro phase as its first phase:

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

There is one retro phase per node, even when several merge requests belong
to the node. It may be larger than a normal phase, because nobody has to
build or review it again.

The next phase, `shop.backend.auth.2`, is a normal phase. If the PRD asks
for more than the code does, this is where the missing work starts. If the
node produces a contract, one of the normal phases adds the test that
checks the existing endpoint against the contract, and that phase produces
the contract.

#### Step 5: Review the retro phases

This is the one review that is special to this way of starting. For each
retro phase, compare its Scope with the merge requests it names:

- Every Scope item describes something that the code really does today.
- No Scope item describes something that the PRD asks for but the code
  does not do yet. That work belongs to a normal phase.
- The Gate is a command that you can run today and that passes.

Then run `/hsdd-reconcile` and merge the plan into your main branch, as
for any tree. After `/hsdd-auto`, merge the run's branch.

#### Step 6: Write the verification docs

When the plan is on your main branch, give your agent this prompt once. It
covers all the retro phases. `hsdd-phase-plan` prints the same prompt in
its report, with your commit filled in:

```text
For each phase named "(retro)" whose Scope cites the tree start, write
hsdd/verify/{phase-id}.verification.md from hsdd/templates/verification.md.
If that template is missing, copy it first from the templates/ directory of
the hsdd-config skill, without changing it.
Commands to run: the phase's Gate. Observed: run it now, dated, and open
with "Retroactive: written for code at shop@4f2a9c1, the tree start". Say
whether the phase's paths changed since that commit (git diff), and list
each Scope item that no test of the gate checks as read in the code, not
tested.
Outstanding and Learnings per the template. Sign-off: Claude for Dewi
Lestari (delegated), tier gate-only. Run the commands; do not invent an
observation. If a gate fails, write no doc for that phase and report its
output.
```

The doc records the test run. It also says whether the code changed since
the tree start, and it lists what the retro phase states but no test
checks. Read that list: it shows how much of the existing code is really
covered by tests.

Put your own name in the sign-off. "Delegated" means that the agent signs
for you. The next `/hsdd-checkpoint` lists these sign-offs in one finding
and asks you to confirm them. You can also sign the docs yourself.

Commit the docs to your main branch. From now on the retro phases count as
done.

#### Step 7: If a gate fails

If the tests of a retro phase fail, the agent writes no doc for it. The
code is then not finished, so the phase is not a record of working code.
Turn it into a normal phase that fixes the problem:

```text
/hsdd-phase-plan shop.backend.auth: rewrite the unshipped phase
shop.backend.auth.1 as a normal phase, without "(retro)" in its name. Its
gate failed at the tree start (output below). Keep what the code already
does, and plan only the fix.
```

Then run `/hsdd-reconcile shop.backend.auth`.

#### Step 8: Continue as for a new project

Run `/hsdd-summary estimate` to see what is left. The retro phases are
counted as shipped, so the remaining effort does not include them. Then
start the first normal phase:

```text
/hsdd-config shop.backend.auth.2
```

At your first checkpoint, the retro phases are counted as done, but they
are left out of the velocity. They were built before the tree, so they say
nothing about how fast your team finishes a phase.

#### Cases you may meet

| Case | What to do |
|------|------------|
| One merge request touched two nodes. | Nothing special. Each node's retro phase names the merge request for its own files. |
| The existing code has no tests and no build command. | The node gets no retro phase. Its `Existing code` decision stays as the record, and its first normal phase starts by putting the code under tests. |
| The existing code does something that the PRD now describes differently. | The retro phase records the code as it is. A normal phase after it changes the code. |
| A folder with code appears in no `Existing code` decision. | The first checkpoint reports it. Add it with `/hsdd-spec touch {root}: ...`, as in step 3. |
| You started the tree some time ago, and it already has phase plans. | This section does not apply. Code written beside an existing tree is found by `/hsdd-checkpoint`, and after launch by `/hsdd-intake sweep`. |

The rules are in the [v0.17 specification](../spec/hsdd-spec-v0_17.md).

### A knowledge base beside the tree

Karpathy's [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
is a local git repository with immutable source documents under `raw/`,
pages an agent writes and maintains under `wiki/` with an `index.md` and a
`log.md`, and a `CLAUDE.md` that is the wiki's schema: how pages are
organized and how the three operations run, ingest, query and lint. In HSDD
terms a wiki page is a derived source: a synthesis of raw documents,
maintained by an agent, dated. The provenance model already has the slot. A
page enters `Sources` like any document, the raw documents it drew on enter
beside it under their own authority, and the rule that a summary indexes a
source and never replaces it applies to the page as to everything else.
What needs care is how the query runs, because the wiki's `CLAUDE.md` is
instructions for working in the wiki, the repo's `CLAUDE.md` is instructions
for working in the repo, and a session that loads both follows a mixture.

**Setup.** Clone the wiki outside every implementation repo. A submodule
inside the repo puts the wiki's `CLAUDE.md` where the harness loads it for
coding sessions, and the seam extractor would walk it. Allow the agent to
read the clone's path by rule rather than adding it as a second working
directory, for the same reason. Then declare it at the root, in
`hsdd/conventions.md`; every skill reads this file first, so the protocol
reaches every session without a skill change:

```markdown
## Knowledge base
**Knowledge base:** git@github.com:acme/wiki.git (schema: `CLAUDE.md`; raw
sources under `raw/`, pages under `wiki/`, filed answers under
`wiki/queries/`)

The knowledge base is upstream context, never an HSDD artifact. When the
invoking prompt names a local clone:
- Query only through a filed answer. A session working inside the clone
  runs the wiki's own query operation and files the answer under
  `wiki/queries/` with the raw documents it drew on. The HSDD session reads
  the filed page, never the wiki at large.
- A filed answer enters Sources as `{clone}/wiki/queries/{page}.md @ {wiki
  sha}` with authority `draft (LLM Wiki answer, derived)`; the raw documents
  it cites enter Sources beside it with their own authority.
- Never inline wiki text into a phase context. A coding session reads wiki
  text only through a Source named by section, like any other document.
- After reconcile or a checkpoint, ingest the changed ADRs, contracts and
  intake records back as pointer pages: a page about this system links the
  `hsdd/` path and never restates a decision, an interface or a phase.
```

**Query, then spec.** Before `hsdd-spec` at the root or in promotion mode,
run the query in a fresh session or subagent whose working directory is the
clone, so the wiki's `CLAUDE.md` governs it and nothing else does:

```text
You are working inside the LLM Wiki at this directory; follow its CLAUDE.md.
Run a query for an HSDD decomposition of the merchant onboarding platform
described in ~/git/acme/docs/prd-onboarding.md. Answer, each with the wiki
pages and raw documents you drew on:
1. Which existing systems, services or teams does this touch, and who owns
   each?
2. Which terms in the PRD already have a definition here, and what is it?
3. Which past decisions, incidents or constraints bear on it?
4. What does the wiki not know that the decomposition will need?
File the answer under wiki/queries/ per the wiki's conventions, with a
Sources section naming every raw/ document used. Reply with the filed
page's path, the wiki's commit sha and whether the tree is dirty, and the
raw documents with one line each on what it governs. Nothing else.
```

The reply is one bounded document. Hand it to `hsdd-spec` as a source, with
the raw documents beside it:

```text
Write a high-level spec for the merchant onboarding platform. Sources:
- docs/prd-onboarding.md (approved PRD): product scope, v1 features
- ~/wiki/wiki/queries/2026-11-02-onboarding-decomposition.md @ 3f9c2a1
  (draft; LLM Wiki answer, derived): systems touched, owners, prior
  decisions
- ~/wiki/raw/rfc-017-merchant-identity.md (accepted RFC): the identity
  model the platform consumes
- ~/wiki/raw/incident-2026-06-kyc-timeout.md (incident): the KYC vendor's
  timeout behavior
Who builds what: take the ownership the wiki answer records and show it to
me at the axis stop; I will confirm or correct it.
```

The axis stop stays a stop: the wiki supplies the fact, and you confirm it.
Promotion, intake and phase planning take the same shape. Run the query
with the question set that step needs (for intake, which services and
owners the request touches; for phase planning, which constraints and
incidents bear on this node), then name the filed page and its raw
documents in the prompt. The skills do the rest under the trickle-down
rule: the sources a node needs land in its `Sources`, and the phase context
later carries the sections the phase cites. Nothing reaches a coding
session by any other path.

**Ingest back.** After `hsdd-reconcile` or a checkpoint, run inside the
clone:

```text
You are working inside the LLM Wiki at this directory; follow its CLAUDE.md.
Ingest the HSDD governance that changed in ~/git/acme since 2026-10-26:
hsdd/adr/, hsdd/contract/ (contract files only, not fixtures) and the
intake records under hsdd/management/. Treat them as sources that live
outside this wiki: create or update entity pages for the system, its nodes
and its contracts as pointer pages, each saying what the artifact is and
linking its path, never restating a decision, an interface or a phase. If
the wiki's conventions require a copy under raw/, copy with the repo commit
sha in the filename and keep the pointer rule for the page. Update index.md
and log.md. Reply with the pages touched.
```

Three failure modes to watch. A wiki page can lag the raw document under
it; that is why the raw document sits in Sources too, where a version move
is a citation touch. A session that reads the wiki at large instead of a
filed answer pulls an unbounded amount of text into its context; the
filed-answer rule exists for that. And a public tree over a private wiki
leaks nothing as long as each Sources entry stays a pointer (a path, its
authority, and what it governs and defines), which is what the rule
already says.

### Small fixes and small requests on a launched system

After launch, most changes are small: a font size, a line of copy, a log
line, a null check. A full phase costs the same for a twenty-line fix as for
a feature, so HSDD gives these changes a cheaper path. Come back to this
section whenever you have a change and are not sure what to do with it.

Everything here applies only after launch. Before launch, a fix belongs to
the phase it fixes, on that phase's branch.

#### How `hsdd-intake` handles a change

`hsdd-intake` is the one skill you need for any change after launch. You do
not decide how big the change is: the skill does that for you. It has two
modes, and the mode depends on whether the code exists yet.

| Mode | Use it when | Command | Result |
|------|-------------|---------|--------|
| Request mode | the code does not exist yet | `/hsdd-intake route ...` | a class that says what the change needs |
| Sweep mode | the commits are already on the main branch | `/hsdd-intake sweep` | a sweep record with one row per commit |

Both modes ask the same two questions about a change:

1. **Does the change move the contract surface?** The surface is what other
   nodes can see: routes, schemas, topics and tables. A change that moves
   the surface is not small, however few lines it has. It needs an intake
   and a contract bump.
2. **Does the change make a claim in the tree false?** A claim is a sentence
   in the tree that the code can make false without moving the surface: a
   phase's Scope or Verification line, a Guarantee of a contract the node
   produces, or the Decision of an ADR that governs the node. Suppose a
   Verification line says "the preview shows the fee line", and you rename
   that line to "charge". The sentence is now false, so the change needs a
   phase, because the tree must not say something the code no longer does.

When both answers are no, no other node can see the change, and the tree
needs only one fact from it: which node it happened in. Before the code,
intake writes nothing. After the code, the sweep writes one table row. On an
as-built node the second question is not asked: only the surface
decides, and promotion waits for the first change that needs a phase.

Sweep mode asks one more question before these two, because it looks at
commits that already exist: is this commit the work of a phase? Many commits
on the main branch are. [When several developers commit at the same
time](#when-several-developers-commit-at-the-same-time) explains how it
decides.

The answers give the change a class.

**Classes in request mode:**

| Class | Means | What happens next |
|-------|-------|-------------------|
| `manual` | no surface moved, no claim made false, inside one node | Nothing is written. You get a node and a commit trailer, and you make the change. |
| `local` | fits inside one leaf-parent and needs a phase | A record, then a phase on that node. |
| `cross-node` | touches the surfaces of several nodes | A record, a contract bump or an ADR, then a phase on each node. |
| `new-capability` | needs a node that does not exist | A record, a new node under the existing parent, then its phases. |
| `structural` | the shape of the tree is wrong for this change | A record with the options written down, and a person decides. |

**Classes in sweep mode,** one per commit:

| Class | Means | What it costs |
|-------|-------|---------------|
| `log` | no surface moved, no claim made false | One row, which is the whole record of the commit. |
| `phase` | the commit is the work of a phase | One row that names the phase. The phase's own gate and verification doc cover the commit. |
| `retro` | no surface moved, and the diff makes the claim in the row false | One phase per node per record, however many commits it lists, with its reconcile and a retroactive verification doc signed by delegation. |
| `intake` | a surface moved, or the paths span two nodes | One run of request mode per row, with authority `commit`. The phases it produces are retro phases, and the contract bump it orders is the one the code already made. |
| `unplaced` | no node owns the paths and nobody placed the commit | No handoff. The report names the row, the next checkpoint files it as a finding whose step is `hsdd-adopt` on the paths, and the record stays open until a person places the row, which `hsdd-adopt` alone does not do. |

**Which node?** Both modes need to know which node owns the code. When you
do not know, ask:

```text
Read hsdd/management/atlas.md (hsdd/spec/ if there is no atlas). Which node
owns these paths: src/payouts/schedule.ts,
src/payouts/__tests__/schedule.test.ts? Use each node's Isolation strategy,
its phases' Scope lines, and any `modules:` line under an Observed surface.
Answer with one node id and the phases whose Scope names these files, or
say the paths span two nodes and name both. Write nothing.
```

Two nodes is the first sign the change is not small.

#### Before the code exists: ask `hsdd-intake` first

Route the request, however small it looks:

```text
/hsdd-intake route docs/tickets/PAY-431.md (ticket): add the merchant id to
the log line when a payout preview fails. Small, inside payouts.
```

**If the answer is `manual`.** Intake asks both questions about the request
as you described it. This request moves no surface and makes no claim false,
so it is class `manual`, and the skill writes nothing under `hsdd/`. Its
report:

```text
Class manual, no record.
Node: acme.backend.payouts
Trailer: HSDD-Node: acme.backend.payouts
Ship it on the main line. It is attributed by /hsdd-intake sweep after it
merges, by you or by a lead before the next checkpoint. If you find the
change moves a route, schema, topic or table, bring the request back through
request mode before it merges.
```

Put the trailer on the commit:

```text
payouts: merchant id in the preview failure log

HSDD-Node: acme.backend.payouts
```

There is no record, because the row the commit gets in the next sweep is the
audit trail. The trailer only tells the sweep which node the commit belongs
to. It does not attribute the commit on its own.

You get `manual` only when you run the skill yourself. An unattended run
(`/hsdd-auto intake`) never answers `manual`: it routes the same request as
`local` and records that decision, and the segment review then shows a phase
you did not need.

**If intake cannot tell.** When your description does not settle the two
questions, the class is not `manual`. A phase is the safe answer, and a sweep
can still find later that the diff was small.

**If the change needs a phase.** A product request is a different case.
PAY-412, "show the fee line in the payout preview", adds behavior the tree
must describe, so its class is `local`: a phase. It goes through intake as
usual. The saving is in asking the next skills for the smallest phase. Route
it:

> `/hsdd-intake` route `docs/tickets/PAY-412.md` (ticket): merchants want
> the payout preview to show the fee line. Small, inside payouts.

The record lands as class `local` with the handoff prompt written in it.
Run it, and ask for the smallest phase the rules allow:

```text
/hsdd-phase-plan acme.backend.payouts per
hsdd/management/2026-11-02-intake-pay-412.md: append the phases this ticket
needs. I expect one, review tier spot-check, gate "npm test -- payouts",
Verification: the preview shows the fee line for a scheduled payout. If you
need more than one phase or a contract change, say why before writing.
```

Then `/hsdd-reconcile acme.backend.payouts` drains the pending section. A
lone appended phase with no governance updates takes a few seconds.
`/hsdd-phase acme.backend.payouts.9` writes the context, and the fix runs as
a cycle or by hand. Either way, the phase is done when its verification doc
is on main:

```text
Write hsdd/verify/acme.backend.payouts.9.verification.md from
hsdd/templates/verification.md for the fix in commit 8c1e4f2: the commands
that prove it, what you observe when you run them now (dated), Outstanding
for anything you could not run here, Learnings or "- none". Sign-off:
Claude for {owner} (delegated), tier spot-check. Run the commands; do not
invent an observation.
```

The next checkpoint appends the phase to the record's `## Produced`, ticks
the record closed, and lists the delegated sign-off for the owner to
ratify. If you do not want to run these steps one by one, run the chain
unattended
and read its decisions afterwards in one sitting:

> `/hsdd-auto intake docs/tickets/PAY-412.md --authority ticket --stop-policy decide-and-record`

#### After the code is on the main branch: run a sweep

Run a sweep for a hotfix, for a QA finding you fixed on the spot, and for a
change that got a `manual` answer. The spec calls the first two the legal
bypass: ship the fix, then sweep it. From the implementation repository's
root, the directory that holds `hsdd/`:

```text
/hsdd-intake sweep --run-by "Dewi Lestari"
```

Your first sweep also needs a starting point: see
[The first sweep](#the-first-sweep). The first sweep also copies the script
into `hsdd/scripts/sweep/`. The script needs Node 20 or later.

**What a sweep does:**

1. The script reads every commit from the end of the previous sweep to the
   head of the main branch.
2. It sets aside the commits that need no row: merges, governance-only
   commits, commits whose message names a phase id, commits a phase's Scope
   cites, and commits an earlier record classified.
3. Every other commit gets a row. The script checks each one for a surface
   move and proposes a node, from the `HSDD-Node:` trailer or from the one
   `modules:` line that covers every path.
4. The agent asks whether the commit is the work of a phase, then whether it
   makes a claim false, and fills in the rest of the row. It asks you once
   about anything the tree cannot answer.

The result is a record such as
`hsdd/management/2026-11-12-sweep-acme-be-e91b2d4.md`:

| Commit | Node | Class | Reason | Subject |
|--------|------|-------|--------|---------|
| a4e19c7 | acme.backend.payouts | log | none | payouts: merchant id in the preview failure log |
| b81f3c2 | acme.backend.payouts | phase | acme.backend.payouts.10 | payouts: schedule preview shell |
| 5d2b9a0 | acme.backend.payouts | retro | acme.backend.payouts.9 Verification: "the preview shows the fee line" | payouts: the preview's fee line reads charge |
| c7d03be | acme.backend.payouts | intake | route added GET /payouts/fees | payouts: fee lookup endpoint |
| e91b2d4 | none | unplaced | src/legacy/report.ts | report: null check |

**What happens next.** The record's `## Routing` section holds the filled
prompts for the `retro` and `intake` rows. The agent runs them in order, or
hands them to whoever will. `log` and `phase` rows need nothing more, and a
record of only those rows is written closed by the sweep itself. The next
checkpoint closes any other record once every `retro` and `intake` row has
its product in `## Produced` and no `unplaced` row remains.

**Changing a class.** Raising a class means moving it toward more work, such
as from `log` to `retro`. The agent may raise a class but never lowers one.
You may lower any class before the record is committed, with a change-log line
that names you. After the record is published, nobody lowers a class.

**Committing the record.** `check` and `commit` guard the first commit of the
record.
`check` reads the record back against a fresh draft of its range and refuses
with the row named. `commit` commits the record alone and never pushes.
Under the standalone-spec-repo profile, push inside `hsdd/` first and the
implementation repository second, as with every governance edit. Otherwise
the submodule pointer names a commit that no other clone has. A later edit,
such as placing an `unplaced` row, is committed
with git directly.

##### The first sweep

On the first sweep, name the start with `--from`. The commit you name is not
swept itself, so give the last commit of the launch:

```text
/hsdd-intake sweep --from 3fa81c0 --run-by "Dewi Lestari"
```

Later sweeps start where the previous record ended. A `--from` later than the
previous record's end is refused, because it would leave commits no sweep
reads. An earlier one is accepted, and the overlap is set aside as
classified. A range with no candidates writes no record.

##### Who runs it, and how often

Anyone can run a sweep: a developer after merging, or a lead before a
checkpoint, with the same command and the same steps. The record's `Run by`
line names a person, who answers for the classification. A lead who sweeps
the week's commits does not answer for the code. When an agent runs the
sweep and no person reads the record before it is
committed, name the delegation:

```text
/hsdd-intake sweep --run-by "Claude for {person} (delegated)"
```

The next checkpoint lists a delegated sweep with the delegated sign-offs, for
that person to ratify.

You may wait for the checkpoint. Commits nobody swept become one backfill
finding per repository, whose plan step is `/hsdd-intake sweep --from {sha}`,
never a retro phase per commit. With sweeps in place, run `/hsdd-checkpoint`
scoped after a batch of fixes, naming the commits, and full only before a
release. Weekly is a convention, not a mechanism.

#### When several developers commit at the same time

On a team the main branch is a mix. Ana delivers a phase for one intake,
Budi delivers a phase for another, and Citra merges a small fix between
their commits. A sweep handles this, and nobody has to coordinate anything
first.

**One range for everyone.** A sweep reads one continuous range, from the end
of the previous sweep to the head, not one range per developer or per
problem. The author of a commit plays no part: each row lands on a node by
the paths it touched. If a colleague merged three commits after your hotfix,
the sweep classifies all four. One person can sweep everyone's commits.

**Put the phase id in every commit of a phase.** This is the one habit that
matters:

```text
acme.backend.payouts.10: schedule preview totals
```

A commit that names its phase needs no row, no question and no judgment.
`hsdd-config` writes this rule into every phase context, so an agent running
a phase follows it. Hand-written commits are the ones that forget.

**When a phase commit does not name its phase.** The agent reads the phases
of the owning node. The commit is the work of a phase when the diff lies
within what the phase's Scope says, and the commit is no later than the
phase's sign-off.
The row then gets class `phase`, with the phase id as its reason. Three rules
keep this honest:

- Sharing a node is not enough. A small fix on a node with an open phase is
  not that phase's work.
- A phase whose verification doc is signed does not take later commits. A fix
  after the sign-off is an ordinary row.
- A commit that touches two nodes stays `intake`, because a phase belongs to
  one node.

A phase often moves the surface on purpose, for example by adding a route it
planned. The script still marks that commit `intake`, and the agent changes
it to `phase` when the phase's Scope or Produces accounts for the move. When
the agent cannot tell, it asks you once. A commit nobody claims for a phase
goes on to the second question.

One week on `acme.backend.payouts`:

| Commit subject | Author | What the sweep does |
|----------------|--------|---------------------|
| `acme.backend.payouts.10: schedule preview totals` | Ana | sets it aside: the message names the phase |
| `payouts: schedule preview shell` | Ana | a `phase` row: the Scope of `acme.backend.payouts.10` describes it |
| `payouts: larger font on the total` | Citra | a `log` row: no phase describes it, and no claim is false |
| `acme.backend.ledger.7: release a hold` | Budi | sets it aside: the message names the phase |

**Two people sweeping.** A sweep starts where the newest record ends, so
pull before you sweep, and under the profile update `hsdd/` as well. When two
people sweep the same commits, both records list them, and the next
checkpoint files that as a finding. Nothing blocks it, so agree who sweeps.
The simplest answer is one person, such as a lead before a checkpoint.

**Work still on a branch.** A sweep reads only the main branch, so commits on
an unmerged branch wait. When the branch merges, the merge is set aside, and
the commits it brought in enter the next sweep's range like any others.

### Sealing a released tree

This is for a system that shipped, that QA verified, and whose tree then
went stale: verification docs unsigned, phases planned and never built,
intake records open, an execution plan full of syncs nobody will hold.
Rebuilding the history is the expensive path, one retro phase per manual
change, and reviewing what it generates is harder than the work it records.
Sealing costs one script run and spends your attention only where the next
change will look: which phases shipped, and the contracts and ADRs.

Everything the seal needs is already admissible. A sign-off an agent takes
for a named person counts as done, and the next checkpoint lists those
sign-offs in one finding for that person to ratify. An Outstanding item may
be waived with a reason. A verification doc written after the fact is the
retroactive doc the spec's bypass rule names. An intake record closes when
its produced phases are done. A campaign whose gates are all green is
sealed and archived. And a protocol stated in `conventions.md` reaches every
skill. Before v0.12 the method had no status for a phase that was planned
and never built; v0.12 §3 names one, `- **Status:** dropped (date, reason)`
on the phase record, mirroring node retirement. The seal writes it, and a
project on older skills restates in every checkpoint prompt that dropped
phases are out of scope.

Nothing in a seal needs judgment except which phases shipped, and that is
your knowledge, not a model's. So the seal is the `hsdd-seal` skill's
script: it computes a plan from the tree, you edit one field, it applies
the plan, and no model reads a file. On a project billed per token that is
the difference between a seal and a week of review. Copy the skill's
`scripts/` directory verbatim to `hsdd/scripts/seal/` (Node 20), then plan:

```bash
node hsdd/scripts/seal/seal.mjs plan --release 2.4.0 --date 2026-09-15 \
  --owner "Dewi Lestari" --evidence "QA regression 2.4.0, Jira PAY fix version 2.4.0" \
  --catchup a1b2c3d..f4e5d6c
```

`--catchup` names the commits an earlier catch-up attempt made (a revspec,
`since:YYYY-MM-DD`, or comma-separated shas), so the plan can tell which
verification docs and OpenSpec change directories were invented after the
fact. The value is checked before anything is read, and under the
standalone-spec-repo profile only `since:` reaches both the implementation
repo and the submodule. The command writes `hsdd/management/{today}-seal-plan.json`
and a markdown rendering, with a default class per phase: `done` (a signed
doc), `sign` (the newest progress report counts it done, its phase context
exists, an OpenSpec change names it, or a doc existed before the catch-up),
`drop` (nothing else), `skip` (already dropped, or a retired node). When
in doubt the default is `drop`: a built phase wrongly dropped is re-planned
by a later intake; an unbuilt phase wrongly signed makes the contracts
claim behavior the code lacks. Read the markdown once, edit the `class`
field in the JSON where the default is wrong, and leave everything else:
the script re-derives every path at apply time and refuses one that leaves
the project root. Then:

```bash
P=hsdd/management/2026-11-03-seal-plan.json
for step in sign drop prune close; do
  node hsdd/scripts/seal/seal.mjs apply $step --plan $P                   # dry run, read it
  node hsdd/scripts/seal/seal.mjs apply $step --plan $P --write --commit  # apply, commit "seal: $step"
done
node hsdd/scripts/seal/seal.mjs report --plan $P --write --commit
```

- `sign` writes a retroactive doc for every `sign` phase whose doc is
  missing or was added by the catch-up: Observed reads "Not observed by
  this run. Released in 2.4.0 on 2026-09-15. QA evidence: ... Retroactive
  (spec §11.8)", Sign-off reads `Claude for Dewi Lestari (delegated), {today}`,
  Outstanding is waived. A doc with a real run keeps its body and gets only
  its Sign-off rewritten; Learnings it already carries are sealed as
  `dropped (sealed at release 2.4.0; not actioned)` and the report lists
  the phase, because the seal never claims a disposition nobody made.
- `drop` adds the Status line after each dropped phase's `Review tier` and
  the convention paragraph under `## Phase design` in `hsdd/conventions.md`.
- `prune` deletes each `openspec/changes/` directory whose every file the
  catch-up added; they record cycles that never ran, and the retroactive
  docs carry the honest record. `openspec/specs/` is never touched.
- `close` re-scans, closes intake records whose produced phases are all
  done, closes one whose produced phases were all dropped as
  `closed (date, dropped)`, ticks every gate whose phases are done or dropped, records the
  dropped ones in the milestone's change log as an absorb, and when every
  gate is ticked adds `- **Sealed:** {today}` and moves the document to
  `hsdd/management/archive/`.
- `report` appends a `## Result` to the plan markdown with the counts and
  a **Needs the owner** list: `request` entries for `hsdd-reconcile`, gates
  still open, records still open, Learnings to read, catch-up docs left on
  dropped phases, unparsed items. That list is the whole of what you act
  on afterwards.

Every step is a dry run until `--write`, is idempotent, and with `--commit`
commits only the paths it touched (under the profile: inside the submodule,
then the pointer bump; it refuses to write while `hsdd/` has a detached
HEAD). One decision before you run it: everything in the campaign must end
up done or dropped, because `hsdd-milestone` keeps one unsealed document at
a time. Work you want to keep for later (`--keep`) holds its gate red and
belongs in a new campaign generated after the seal; the simpler path is to
drop it and let it re-enter through `hsdd-intake`.

What you have afterwards is a tree whose ledger is complete and honest:
every shipped phase has a doc that says it was not individually observed
and why that was accepted, every unbuilt phase says it was dropped, the
campaign is in the archive, and your remaining work is the Needs the owner
list. No checkpoint ran: the expensive evidence pass was paid for before the
seal and nothing in the code changed. The first checkpoint after it, scoped
to the seal commits, supersedes the pre-seal execution plan, lists the
seal's delegated sign-offs in one finding for you to ratify, and carries the
standing decision that every finding except a contract or ADR item is
waived "sealed at release 2.4.0". A reconcile runs when the first intake
needs one. New work enters through the lanes of the previous section; a
feature large enough for several phases enters through `hsdd-intake` and
opens a new campaign.

---

## Tips

- **Size to the window.** If a phase will not fit one ~5h review window (AI run
  plus your review and verification), it is too big. Ask `hsdd-phase-plan` to
  split it. Too small is also a smell: merge adjacent phases under the sizing
  floor's conditions (same tier, same consumed contracts, no third phase
  depends on one without the other, still fits the window) rather than paying
  a full cycle for a phase that will not earn it.
- **Switch context before the entry prompt or `opsx:new`, every time.** This
  is the one easy-to-forget step. `/hsdd-phase {phase-id}` exists for
  exactly this. Under the vanilla method, run it before you give a session
  the entry prompt `Implement hsdd-context/vanilla/{phase-id}.md`: its
  report prints that prompt, so copy it from there. Under superpowers,
  run it before `writing-plans`.
- **Config conflicts are noise.** On the OpenSpec method, a merge conflict on
  `openspec/config.yaml`'s `Current Phase` block carries no information,
  because the block is ephemeral per-session working state. Take either
  side and re-run `/hsdd-phase {next-phase}` before the next cycle.
- **Add a level, do not widen.** When a leaf-parent grows past a handful of
  phases, insert an internal node ("feature") instead of piling on phases.
- **Split where ownership splits.** Decompose along team, owner, or
  deploy-target boundaries first (backend vs. mobile vs. web); capability
  slicing over technology buckets applies only within one owner's territory.
- **Point at the doc, don't paste it.** When the spec is generated from PRDs
  or RFCs, the root's `## Sources` section and each node's `Sources` field
  keep them reachable. A summary thins at every level; the pointer does not.
  Phase planning reads the node's sources, not just the node spec.
- **Keep `hard` edges rare.** They are the critical path. Prefer `contract`,
  `event`, and `shared-model` edges so teams parallelize. A `hard` edge that
  carries no contract names, in its label, the decision or the ADR that
  states what it carries.
- **Plan against frozen governance.** `hsdd/contract/`, `hsdd/adr/`, and
  `hsdd/conventions.md` are read-only during phase planning, even at the root.
  Changes ride the plan's pending-governance section until `hsdd-reconcile`
  applies them; never resolve a contract gap by editing the contract mid-plan.
- **Regenerate the registry** after any contract or ADR change:
  `node hsdd/scripts/gen-registry.mjs`. Never hand-edit `INDEX.md`.
- **Materialize ADRs as files, not prose.** A cross-cutting decision belongs in
  `hsdd/adr/{nnn}-{title}.md` with frontmatter (via `hsdd-adr`), so the registry and
  the phase context can find it. A decision internal to one node stays a `D{n}` in
  that node's spec. So does a node's own choice about its own surface, such
  as a script name that a sibling reads over a `hard` edge.
- **Match review depth to risk.** Reserve `full-review` for orchestration,
  business logic, integrations, and security. Let scaffolding be `gate-only`.

---

## Upgrading

Upgrades are additive: reinstall the skills, and nothing already written is
rewritten. Each release's entry in the [changelog](../CHANGELOG.md) has the
full list of changes. The notes below say what changes for a project in
flight, newest release first.

### From 0.18.0 to 0.19.0

Reinstall the fourteen skills. No existing document is rewritten. The
release changes how the four management files are written: the progress
report, the execution plan and the milestone document come from templates,
a script writes the atlas, and the header of each file is a list. It also
changes the words for a phase that waits on an open question. Then copy
the scripts:

- Copy `hsdd-checkpoint`'s `scripts/` directory to
  `hsdd/scripts/checkpoint/`. It holds the script that writes the atlas. If
  you do not copy it, the first checkpoint after the upgrade copies it and
  commits it with its documents.
- As after any release, copy again each of these directories that your
  project has, from the skill it came from: `hsdd/scripts/summary/`,
  `hsdd/scripts/seal/`, `hsdd/scripts/sweep/` and `hsdd/scripts/jira/`.
  Each holds a file that this release changes.

What you already have stays as it is, and the skills and scripts still read
it:

- A management file written before 0.19.0 keeps its header of
  `**Field:** value` lines and its sections. The checkpoint page reads both
  forms, a new document may supersede an older one, and the checkpoint
  ticks and seals an older milestone document in the form it has.
- A phase plan written before 0.19.0 marks a waiting phase
  `contingent (OQ-id)`. A plan written from 0.19.0 on marks it
  `waits on OQ-id`. Both are read, and an older plan is not rewritten. The
  label in a `request` entry of the pending-governance section changes in
  the same way, from `contingent phases:` to `waiting phases:`, and both
  labels are read.

New documents use the new forms from the next checkpoint and the next run
of `hsdd-milestone`. The next checkpoint overwrites
`hsdd/management/atlas.md` with the script's output; do not edit it. In a
new milestone document, the phases that wait on an external answer are in
the section `Waiting on an external answer`.
[Milestones](#milestones) explains what the milestone document no longer
says about itself, and the
[v0.19 specification](../spec/hsdd-spec-v0_19.md) has the rules.

### From 0.17.0 to 0.18.0

Reinstall the fourteen skills. No existing document is rewritten, and a
project that never runs `hsdd-jira` sees no change. The release adds one
skill, `hsdd-jira`, which publishes the open phases of your tree to JIRA
Cloud. When you first run it:

- it copies its scripts to `hsdd/scripts/jira/`;
- the login writes your email and the token to the credentials file,
  outside the repository: `~/.config/hsdd/jira-credentials.json` on macOS
  and Linux, under your user profile on Windows, or under `XDG_CONFIG_HOME`
  when you set it; then it writes the site and the project to
  `hsdd/jira/config.json`;
- the first `apply` writes the sidecar, `hsdd/jira/tickets.json`.

Commit `hsdd/jira/`. The release was tested against a stand-in for JIRA,
and in one run against a real JIRA Cloud project, which passed. That run
used an earlier build of this release, before its last small fixes. Its
report is `review/2026-12-15-v0_18-jira/live-probe.md` in the HSDD
repository.
[Publishing the phases to JIRA](#publishing-the-phases-to-jira) has the
steps. The [v0.18 specification](../spec/hsdd-spec-v0_18.md) has the
rules.

### From 0.16.0 to 0.17.0

Reinstall the thirteen skills. No existing document is rewritten, and a
project that already has a tree sees no change. The release is for a new
project that starts its tree when a little code is already merged. Its
first prompt says so, and three things follow:

- `hsdd-spec` writes a `**Tree start:**` line into `hsdd/conventions.md`,
  and an `Existing code` decision into the root and into every node that
  owns some of that code.
- `hsdd-phase-plan` opens the first plan of such a leaf-parent with one
  retro phase that records what the code already does.
- `hsdd-checkpoint` counts those retro phases as done and leaves them out
  of the velocity.

[Starting a tree when some code already exists](#starting-a-tree-when-some-code-already-exists)
has the steps and the prompts. The
[v0.17 specification](../spec/hsdd-spec-v0_17.md) has the rules.

### From 0.15.1 to 0.15.2

Reinstall the thirteen skills. No existing document is rewritten. One line
of the diagram in a parent spec changes: the frame that stands for the
parent has a dashed line and no fill. Under 0.15.1 the frame was filled
with blue. A diagram that was written under 0.15.1 keeps its frame. To
change it, replace its `style parent` line with this one:

```
style parent fill:none,stroke:#2563eb,stroke-dasharray: 5 5,stroke-width:2px,color:#2563eb
```

### From 0.15.0 to 0.15.1

Reinstall the thirteen skills. No existing document is rewritten. The
release changes four things in a parent spec that `hsdd-spec` or
`hsdd-adopt` writes from now on:

- **The root's Kind** ends with `(root)`: `- **Kind:** internal (root)`.
  A root without the suffix is still valid, and every script reads both.
- **The child-node table** has a Kind column directly after Node. A table
  without the column keeps its columns. To add the column, run
  `/hsdd-spec touch {parent}: add the Kind column`.
- **The diagram** draws the parent as a frame around its children. An
  internal child is purple and a leaf-parent child is green. An existing
  diagram keeps its form.
- **The order of work** is a list of waves, numbered from 0. An existing
  list with other labels keeps them.

The [v0.15 specification](../spec/hsdd-spec-v0_15.md), chapter 11, has the
rules.

### From 0.14.0 to 0.15.0

Reinstall the thirteen skills. No existing artifact is rewritten. This
release adds a third coding method, the vanilla method, and seeds new
projects with it. A project sees these changes:

- **The vanilla method is opt-in.** A project in flight keeps its method.
  To build with the vanilla method, set `**Coding method:** vanilla` in
  `hsdd/conventions.md`, or pass `--method vanilla` to `/hsdd-config` or
  `/hsdd-phase` for one phase.
- **The seeded method.** An existing conventions file keeps its
  `**Coding method:**` line. A conventions file with no such line is still
  `openspec`, as in every release since 0.10.0. Only a tree started after
  the upgrade, by `hsdd-spec` or `hsdd-adopt`, is seeded with `vanilla`.
- **New files per phase.** The vanilla derivative and the plan file are
  written only when a phase runs under the vanilla method. A phase under
  OpenSpec or superpowers gets the same files as before.
- **Project documents.** `**Project documents:**` is a new, optional line of
  the conventions file. Without it, the switch names only the documents it
  finds at the root of the implementation repo. The line is read only for
  the vanilla derivative, and an existing conventions file does not gain it
  by itself.
- **Reading aids.** If your project chooses `vanilla` and you read its tree
  with `hsdd-summary`, copy `hsdd/scripts/summary/` again from the skill,
  as after any release. The old copy does not know the value `vanilla`, so
  its `validate` and `render` commands reject the project's model until
  the copy is renewed. A project that stays on `openspec` or `superpowers`
  sees no change.
- **The switch's heading** in `hsdd-config` changed. No project reads it.

The [v0.15 specification](../spec/hsdd-spec-v0_15.md), §7.1, has the
table.

### From 0.13.1 to 0.14.0

Reinstall the thirteen skills. No existing document is rewritten, and no
skill converts a document from the old shape to the new one. The skills
now write each node spec, phase plan, ADR and contract to be reviewed by an
engineer, in the shapes this guide shows. A project sees the change in the
next document a skill writes:

- **Node specs.** A node spec written from now on has the new order of
  sections and an Overview of labelled items. A touch on an existing spec
  keeps the sections it has.
- **Parents.** A new parent has a child-node table and a `## Dependencies`
  section, and no copy of a child's field block, no edge table and no
  contract matrix. An existing parent keeps those sections, and the skills
  keep them true. The scripts read a child's own file first, so both shapes
  parse.
- **Sources.** A new root lists its sources as labelled items, in the last
  section. A root that lists each source on one line keeps that form and
  its place, and a new entry follows the form the section has.
- **Facts a sibling needs.** From the next decomposition or graft, a fact
  that a `hard` edge carries without a contract is a decision or an ADR
  that the edge names. An existing tree gains such a decision only when a
  planner emits a `needs from` note.
- **Phase plans.** New phases have a Scope that is a list. A plan appended
  to an existing node writes its new phases as lists, and the phases
  already in the plan keep their Scope. A Size estimate that says
  "OpenSpec tasks" stays valid. In a new plan, the Depends on column names
  phases only. An existing cell that names a node is still reported as not
  parsed, as before.
- **ADRs and contracts.** The new shapes apply to a new ADR, a new
  contract or a new version. An existing file changes only when its owning
  skill edits it for another reason, and then only in the lines it edits.
- **Open questions.** A new detail subsection is headed with a colon after
  the id. An existing heading in another form stays.
- **Phase contexts.** The next switch writes the new shape: the heading
  `## Node`, one Source line per source document, and the decisions of
  another node that the phase cites. A context already written is a
  record and is not rewritten.
- **Reconcile.** Draining a pending section leaves one stamp line, which
  states what reconcile did. Nothing else changes for a project.
- **Unattended runs.** The new step texts apply from the next rendered
  step. Copy `hsdd/scripts/auto/` again, as after any release.

`hsdd/conventions.md` is not rewritten either. The template's new wording
reaches only a project whose conventions file is created after the
upgrade. The [v0.14 specification](../spec/hsdd-spec-v0_14.md), §14.1, has
the table.

### From 0.13.0 to 0.13.1

Reinstall the thirteen skills. Nothing is rewritten. A sweep now tells the
work of a phase from a small fix: such a commit gets a `phase` row, even when
it names no phase id. Records already written stand. A first change-log line
with no phase count reads as zero. The checkpoint attributes phase work again,
so a backfill finding that named only phase work closes without a sweep. That
is all a project that never sweeps sees of this release. Every commit of a
phase should now
name its phase id. Phases switched after the upgrade get that line in their
Discipline. A phase context already written is a record and is not rewritten.

### From 0.12.0 to 0.13.0

Reinstall the thirteen skills. Nothing is rewritten. The `manual` class
applies from the next request forward and writes no record. Sweep mode is
opt-in: a project that never sweeps is unaffected, its post-launch commits
with no phase are backfill findings as before, and the finding's step now
names a sweep. The sweep record is a new management document outside the
chain rules, and the reading aids ignore it by its slug. The `commit`
authority is a new value of an existing field, so existing records are
unchanged. A retro phase over several commits is forward-only: retro phases
already planned stand. A commit whose retro phase cites it by sha is
attributed. A retro phase that cites only a finding id attributes nothing, so
start the first sweep after such commits. The amended scripts rule changes
nothing on a project: request mode runs no script.

A project that adopted the manual lane from the 0.12 guide is conformant: its
trailers are read as hints, its same-day retro phases stand, and its first
sweep names its own `--from`. Remove the `## Manual lane` paragraph from
`hsdd/conventions.md` if you added it. It conflicts with the checkpoint's
attribution rule, and the first checkpoint after the upgrade files it as a
finding whose step removes it.

### From 0.11.0 to 0.12.0

Reinstall the thirteen skills. Nothing is rewritten. The dropped phase
status (`- **Status:** dropped (date, reason)` on a phase record) is
recognized from the next checkpoint: out of every scope and done count, its
row kept. An intake record whose produced phases were all dropped closes as
`closed (date, dropped)`. A project that never seals is otherwise
unaffected; one that already carries the convention paragraph under
`## Phase design` keeps it as informative text.

### From 0.10.2 to 0.11.0

Reinstall the twelve skills. Nothing else changes unless `/hsdd-auto` runs:
the skills' new `## Unattended runs` sections are inert unless a skill is
invoked with `--unattended`. A `hsdd/judgement/decisions.jsonl` written by a
hand-built unattended run continues under `hsdd-auto`; its lines read as
legacy lines, with one warning.

### From 0.10.1 to 0.10.2

Nothing is rewritten: reinstall the skills. The change flow gains the rules
the second tutorial found missing:

- A later contract version is its own file, `{slug}.v{n}.md`, beside the
  first.
- A breaking change's migration note names its mode, and a `lockstep` bump
  (one endpoint, one shape) deprecates the old version at once.
- The checkpoint finds consumers that migrated and reconcile moves them to
  `former_consumers`, so `consumers` means live.
- Reconcile, not append mode, writes a new version into the node headers
  and the root spec.
- A phase line carries the detail it relies on, not a pointer to a source,
  and the phase context now carries the node decisions (`D1`) a phase
  cites.
- A sign-off an agent takes for you names you, counts as done, and comes
  back to you at the next checkpoint to ratify.
- The superpowers derivative names the skills it relies on:
  `test-driven-development` on every task, `verification-before-completion`,
  `systematic-debugging`, and the execution skill by review tier.

Absent fields keep the 0.10.1 behavior; the spec's §15.1 has the table.

### From 0.10.0 to 0.10.1

No artifact changes: reinstall the skills, and the next phase switch adds
each contract's Validation section and any `referenced` contract to the
phase context. A superpowers phase already in progress keeps the context it
started with.

### From 0.6.1 or later to 0.10.0

The upgrade is additive and nothing is rewritten. The first checkpoint
after upgrading runs the upgrade behaviors, although the project already
has a checkpoint chain; you can tell it is the first because its newest
progress report has no grandfathered-contracts row. Each new rule states
its effect in the spec's upgrading chapter: absent fields default to the
old behavior, and `Learnings`/`Metrics` apply to future verification docs
only.

- **Ordering policy.** A conventions file that still carries 0.7.1's
  `FP ordering:` bullet keeps `fp-progression`; add
  `**Ordering policy:** fp-progression` to say so, or remove the bullet to
  take `interfaces-first`.
- **Executable validation, grandfathered and discharged on touch.** The one
  rule with teeth is that `stable` contracts need executable validation.
  The upgrade checkpoint lists every existing fixtureless `stable` contract
  and emits one plan step; `hsdd-reconcile` marks each
  `validation: grandfathered`; the set is closed. A phase that next touches
  such a contract cannot pass its gate until its schema or fixtures exist,
  written at the root through `hsdd-contract`; the next checkpoint then
  files a discharge finding and reconcile removes the mark.
- **Counting down.** Every progress report shows the remaining count next
  to the previous one and cites the upgrade step that names the set. A
  contract carrying the mark that the step does not name is a High finding.
  A checkpoint that runs before anyone has executed the marking step
  carries the step forward unchanged.
