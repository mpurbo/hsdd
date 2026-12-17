# HSDD: Hierarchical Spec-Driven Development

> Scale spec-driven development from a single spec to large, multi-team systems.
> Recursive decomposition, first-class contracts, and one human-reviewed phase at
> a time.

**The spec is the program.** You don't write a large program as one file; you
decompose it into loosely-coupled subsystems and modules that talk only through
interfaces. A large spec should be built the same way.

Single-spec workflows (like [OpenSpec](https://github.com/fission-ai/openspec)) work
well for small systems but not for large ones. As the system grows, the one spec
becomes too large, every session re-reads all of it, token usage climbs, and model
focus degrades.

HSDD applies that decomposition to the spec itself:

- A large spec breaks into independent, loosely-coupled sub-specs.
- Sub-specs are isolated. They connect only through **contracts**: an API endpoint,
  a schema, a shared data structure, or any other named interface.
- Decomposition recurses to as many levels as the system's complexity needs.
- At the lowest level, a spec is a **phase**: the smallest piece executable on its
  own.

HSDD keeps an ordinary coding cycle (the vanilla method, OpenSpec or superpowers) as the per-phase
execution engine and makes the phase its **unit of work**:

> The unit of spec-driven development is not the product. It is the smallest
> independently verifiable phase with explicit contracts.

We size that unit as one **Phase Equivalent (PE)**: roughly five hours of agentic
build plus human review and testing for one person, about one JIRA ticket.
Everything above a PE is decomposition; everything inside one is a single ordinary
coding cycle (the vanilla method, OpenSpec or superpowers).

The inputs are whatever you already have for the project: PRD, RFC, architecture
docs, designs, and any other available context.

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    root["acme<br/>(root system)"]
    be["acme.backend"]
    we["acme.web"]
    auth["acme.backend.auth<br/>(leaf-parent)"]
    bill["acme.backend.billing<br/>(leaf-parent)"]
    p1["auth.1<br/>types + contracts"]
    p2["auth.2<br/>token issuance"]
    p3["auth.3<br/>session store"]

    root --> be
    root --> we
    be --> auth
    be --> bill
    auth --> p1
    auth --> p2
    auth --> p3

    style root fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style be fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style we fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style auth fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style bill fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style p1 fill:#d1fae5,stroke:#059669,color:#1e293b
    style p2 fill:#d1fae5,stroke:#059669,color:#1e293b
    style p3 fill:#d1fae5,stroke:#059669,color:#1e293b
```

Only the green leaf phases drive coding cycles (the vanilla method, OpenSpec or superpowers). Each one
consumes contract interfaces by id, never another node's internals, so its
session stays small.

## Why HSDD

HSDD applies established software engineering practice to the specification itself,
and to how an AI agent works against it.

- **Human review is the pacing unit.** Agents produce faster than people can
  read. HSDD sizes every phase to one review sitting (one PE): the AI run
  plus a human's review and manual verification. Review depth scales to risk
  through tiers, and "done" means a verification doc a human signed. The
  human owns correctness; the agent owns throughput. This is the rationale
  that survives every model improvement, because the reviewer does not get a
  bigger context window.
- **Modularity and loose coupling in the spec.** Principles that are routine
  for code (single responsibility, information hiding, explicit interfaces)
  rarely reach the spec. HSDD structures the spec as a tree of nodes coupled
  only through named, versioned contracts, with a typed dependency graph in
  place of implicit whole-spec coupling, and splits the tree where ownership
  splits.
- **A functional model underneath.** Each node is a function with typed
  inputs and outputs (its consumed and produced contracts), the dependency
  DAG is the composition, and internals are private. Nodes are built against
  contract fixtures, not live implementations.
- **Bounded context per session, as a consequence.** Each phase's session
  receives its own phase, the Interface, Guarantees and Validation of the
  contracts it consumes and produces, and the decisions that govern it.
  Per-session context is bounded and proportional to the phase, not the
  system; total tokens across a project still scale with phase count, and
  planning carries its own overhead. HSDD bounds the per-session cost; it
  does not reduce the total.
- **Less drift and hallucination, probabilistically.** Per-phase context
  shapes attention: a session is unlikely to wander into a sibling's concern
  or fabricate an interface it was never given. The defense is prose and
  structure, tested under adversarial pressure and found to hold; it is not
  enforced by a mechanism.

## Install

HSDD ships as agent skills, installable with the [`skills`](https://github.com/vercel-labs/skills)
CLI (works with Claude Code, Cursor, Codex, and 70+ agents):

```bash
# All fourteen HSDD skills (replace with your repo path)
npx skills add mpurbo/hsdd

# Or a single skill
npx skills add mpurbo/hsdd --skill hsdd-spec
```

The optional slash commands and the registry generator are not installed by the
`skills` CLI. To use them, copy `commands/*.md` into your project's
`.claude/commands/` and run the generator bundled at
`skills/hsdd-contract/scripts/gen-registry.mjs`.

**Optional companion:** Obra's [superpowers](https://github.com/obra/superpowers)
plugin. The vanilla method needs no plugin and no CLI, only a coding agent. Under the `openspec` and `superpowers` methods, HSDD composes with the plugin's `brainstorming`, `test-driven-development`,
`verification-before-completion`, and code-review skills rather than
re-implementing them; `hsdd-config` wires them into each phase's coding session.

## The skill set

The skills write their documents to be reviewed by an engineer who has not read the method: each fact is stated once, in common words and full sentences.

| Skill | Use it to |
|-------|-----------|
| `hsdd-spec` | Turn a brain-dump into a high-level spec, or decompose any node into child nodes. Recursive: runs at the root and every internal level. |
| `hsdd-contract` | Define and version the first-class contracts between nodes. |
| `hsdd-adr` | Author and maintain cross-cutting Architecture Decision Records as first-class files, with registry-compatible frontmatter and a status lifecycle. |
| `hsdd-phase-plan` | Break a small-enough node into ordered, independently implementable phases, each sized for one coding cycle and one review window. |
| `hsdd-reconcile` | Drain the pending governance updates emitted by phase planning: finalize contract phase ids, resolve contract-gap requests with you, and regenerate the registries. Runs on the root lineage after parallel plan branches merge. |
| `hsdd-config` | Before each phase, write one self-contained phase context (the phase, the text of the contracts it touches, its decisions, pinned links) and wrap it for the project's coding method: the vanilla derivative with its plan file, OpenSpec's `config.yaml`, or a spec for superpowers' `writing-plans`. A new project is seeded with the vanilla method. |
| `hsdd-adopt` | Bring an existing codebase into the tree: script-extracted seams, as-built node specs with an `## Observed surface` section, and `v0` contracts describing current behavior. Brownfield's entry point. |
| `hsdd-intake` | Request mode: classify an incoming change request (PRD, RFC, ticket, incident), detect collisions with open intakes, route it into the existing tree, write the routing record and hand off; answer a request below the line with a node and a trailer. Sweep mode: sweep the shipped commits after launch into a dated record, one row per commit. A PRD is never a root. |
| `hsdd-checkpoint` | Run the weekly (or context-triggered) evidence pass across the spec repo and every implementation repo, emitting a progress report, a revised execution plan, a regenerated atlas, and ticked milestone gates. One pass, four views; every finding becomes a plan step or an explicit waiver. |
| `hsdd-milestone` | Generate a campaign's milestone document for stakeholders once every leaf-parent in its scope is phase-planned. Each milestone is a demo and a gate, and the launch window gives an optimistic, a base and a pessimistic date. A phase that waits on an external answer stays outside the launch gate, with what ships without it. Re-baseline the document when the dates move. |
| `hsdd-summary` | Render offline HTML reading aids: the plan page (root to phase cards, for a reviewer, a stakeholder or an implementer) and the checkpoint page (the newest progress report and execution plan, for the lead running the sync, each lane's executor, and stakeholders). |
| `hsdd-auto` | Run HSDD's planning chain unattended: compute the next step, dispatch one fresh subagent per skill invocation, answer or stop on each ask point per the owner's stop policy, gate and commit each step, and record every decision for one review sitting. |
| `hsdd-seal` | Seal a released tree whose artifacts went stale, by script and with no model in the loop: a plan with a default class per phase, the owner's edit of that class, then retroactive verification docs by delegated sign-off, `Status: dropped` on unbuilt phases, pruned catch-up OpenSpec directories, closed intake records and the campaign document sealed into the archive. |
| `hsdd-jira` | Publish the open phases of the tree to JIRA Cloud by script: one Epic, one Story per phase, a Blocks link for each dependency, and the phase's context file as an attachment when it exists. `plan` shows the writes first; `apply` computes them again, so it runs right after the plan, writes only after your yes, and creates nothing twice when it runs again. The skill helps only to set up the connection. |

## How it works

Two entry points build the tree; everything after them is shared. **Greenfield**
starts from an idea and decomposes (steps 1–3). **Brownfield** starts from an
existing codebase: `hsdd-adopt` extracts the seams by script, writes a shallow
as-built tree with `v0` contracts describing current behavior, and stops, with no
decomposition below what the first change needs. From then on, every change
enters through `hsdd-intake`, which routes it into the same tree: the tree does
not complete, phases complete.

1. **Decompose** the system into a tree of nodes (`hsdd-spec`), recursing until a
   node is small enough to phase. Cross-cutting decisions become ADRs
   (`hsdd-adr`), first-class files the registry and phase context resolve by id.
2. **Contract** every boundary as a versioned file (`hsdd-contract`); a generated
   registry keeps the index honest.
3. **Phase-plan** each leaf node into ordered phases with gates and review tiers
   (`hsdd-phase-plan`).
4. **Reconcile** at the root after phase planning (`hsdd-reconcile`): drain the
   pending governance sections, finalize contract phase ids, and regenerate the
   registry. With parallel worktrees, merge the plan branches first; the merge
   is clean by construction because planning never edits shared files.
5. **Configure** the per-phase context (`hsdd-config`), then run one coding cycle
   per phase, with the vanilla method, OpenSpec or superpowers. Each cycle ends by writing the
   phase's verification doc.
6. **Review** every phase: a human reads the diff and runs the verification, at a
   depth set by the phase's review tier. Then move to the next phase.

```text
hsdd-auto (unattended) -> runs the chain above, records every decision
hsdd-seal (after release) -> closes the ledger of a stale tree by script
hsdd-intake sweep (after launch) -> attributes shipped commits, one row each
hsdd-jira (any time after phase planning) -> publishes the open phases as tickets, by script
```

Under the `openspec` method only, run `openspec init` once, at the repo root (the directory that holds `hsdd/`,
where every HSDD artifact lives). The vanilla method and superpowers need no such step. One HSDD tree has one OpenSpec project; phases are
isolated by the per-phase context switch, not by separate projects.

Each phase is one PE (defined above), sized so the AI run plus the human review fit
one Claude Code rolling window. Phase sizing is the control knob for context,
tokens, time, and quality.

## Unattended runs

`/hsdd-auto` runs the planning chain (steps 1 to 4, and intake handoffs) without
you at each ask point. It dispatches one fresh subagent per skill invocation,
gates and commits every step, and never implements a phase or passes a review
gate. Two modes: `plan` plans an empty tree through reconcile; `intake` routes
one change request into a planned tree through `hsdd-intake` and every handoff
its record names.

You choose the stop policy per segment. `stop` ends the run with
`hsdd/judgement/STOP.md` at a stop-set condition (the decomposition axis, a
breaking contract change, a collision and a few more); `decide-and-record`
decides it and records the decision with `would_have_asked: true`. Everything
lands in `hsdd/auto/` (plan, dispatch files, step reports, one report per
segment) and `hsdd/judgement/` (the decision ledger, the run log, your
`decision-reviews.jsonl`). Human review moves from each ask point to one
sitting over the ledger: the report's "Decisions to look at first" section
lists every answer the run gave on your behalf. Nothing starts a run on a
timer. See the [v0.11 specification](spec/hsdd-spec-v0_11.md).

## Small changes after launch

After launch most changes are small, and a phase costs the same for a font
size as for a feature. `hsdd-intake` handles them before the code exists and
after it shipped. Ask first, and a request that moves no route, schema, topic
or table and makes no claim of its node false is class `manual`: a node and an
`HSDD-Node:` trailer, no record. Already merged, `/hsdd-intake sweep` reads the
main line from the end of the previous sweep to the head and writes one dated
sweep record, one row per commit: a `log` row costs that row, a `phase` row
names the phase that delivers the commit, `retro` rows cost one phase per node
per record, an `intake` row goes back through request mode, and an `unplaced`
row goes to the owner. See the [v0.13 specification](spec/hsdd-spec-v0_13.md).

## Sealing a released tree

A system ships, QA verifies it, and the tree falls behind: unsigned
verification docs, phases planned and never built, open intake records.
`/hsdd-seal` closes that ledger by script, with no model reading the tree:
`plan` writes a seal plan with a default class per phase, you edit that one
field, `apply sign|drop|prune|close` writes retroactive verification docs by
delegated sign-off, marks unbuilt phases `dropped`, removes OpenSpec records
an earlier catch-up invented, closes the intake records and seals the
campaign document into the archive, and `report` lists what only you can
do. Every write is a dry run until `--write`. See the
[v0.12 specification](spec/hsdd-spec-v0_12.md).

## Quickstart

```text
"Write a high-level spec for a merchant onboarding platform."   -> hsdd-spec (root)
"Break down @hsdd/spec/acme.md into backend, mobile, and web."  -> hsdd-spec (internal node)
"Define the auth-token contract: auth produces, billing consumes." -> hsdd-contract
"Write the ADR for the auth provider decision."                 -> hsdd-adr
"acme.backend.auth is small enough. Write its phase plan."      -> hsdd-phase-plan
"Reconcile the worktrees."                                      -> hsdd-reconcile
"Set up the vanilla method for this project."                   -> hsdd-config
"Set up OpenSpec config for this project."                      -> hsdd-config
"/hsdd-phase acme.backend.auth.2"   (switch context, then the entry prompt
                                     "Implement hsdd-context/vanilla/acme.backend.auth.2.md")
"/hsdd-phase acme.backend.auth.2"   (switch context, then opsx:new)
"/hsdd-auto"                        (plan the tree unattended, review the ledger after)
```

## Learn more

- [Documentation site](https://mpurbo.github.io/hsdd/): everything below,
  plus the tutorials and a reference for the skills, in one place.
- [Interactive guide](docs/guide/index.html): a visual, step-by-step
  introduction for newcomers, from the tree and contracts to brownfield
  adoption, change intake and unattended runs. Open it in a browser from a
  checkout; it works offline.
- [Methodology specification](spec/hsdd-spec-v0_10.md): the single current
  specification, with the full model and every settled decision and its
  provenance. The superseded delta series
  (v0.3–v0.7.1) remains in `spec/` as history; nothing requires reading it.
- [v0.11 specification](spec/hsdd-spec-v0_11.md): the delta that adds
  `hsdd-auto`; read it with v0.10.
- [v0.12 specification](spec/hsdd-spec-v0_12.md): the delta that adds
  `hsdd-seal` and the dropped phase status; read it with v0.10 and v0.11.
- [v0.13 specification](spec/hsdd-spec-v0_13.md): the delta that gives
  `hsdd-intake` the `manual` class and sweep mode; read it with v0.10, v0.11
  and v0.12.
- [v0.14 specification](spec/hsdd-spec-v0_14.md): the delta that makes the
  documents the skills write readable by an engineer who has not read the
  method; read it with v0.10 to v0.13.
- [v0.15 specification](spec/hsdd-spec-v0_15.md): the delta that adds the
  vanilla coding method and seeds new projects with it; read it with v0.10 to
  v0.14. Its chapter 11 is v0.15.1 and v0.15.2: the Kind, the colors and the
  waves in a parent spec.
- [v0.17 specification](spec/hsdd-spec-v0_17.md): the delta for a new
  project that starts its tree when a little code is already merged; read it
  with v0.10 to v0.15.
- [v0.18 specification](spec/hsdd-spec-v0_18.md): the delta that adds
  `hsdd-jira`, which publishes the open phases to JIRA Cloud by script;
  read it with v0.10 to v0.17.
- [v0.19 specification](spec/hsdd-spec-v0_19.md): the delta that writes
  the progress report, the execution plan and the milestone document from
  templates, writes the atlas by script, and says that a phase "waits on"
  an open question; read it with v0.10 to v0.18.
- [User's guide](docs/users-guide.md): three worked examples (single-level,
  multi-level and brownfield), then running the project week to week,
  unattended runs, and what to do when a project drifts outside the method.
- [Tutorials](docs/tutorial/): three recorded runs on a real repository, from
  a one-page PRD to running code, a change through intake, and a
  product-sized change planned unattended.

## References

- This methodology supersedes the set of SDD-related skills in [purbo-skills](https://github.com/mpurbo/purbo-skills#spec-driven-development).