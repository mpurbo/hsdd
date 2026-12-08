# Review sample: simple-login, planned again with the readable-artifacts skills

This folder holds the planning documents of the first tutorial
(`docs/tutorial/simple-login/`), written again from the same two inputs with
the skills on branch `feat/readable-artifacts`. It exists so that reviewers
can compare the new documents with the published ones. It is not a tutorial
and it replaces nothing.

This is the third sample, written on 2026-12-08. All seven planning steps
were run again, so every file here follows the same rules. The two earlier
samples are in the git history of this folder (first: commit `e59c24d`,
second: commit `59d4b3b`).

## What to read first

| Complaint about the published tutorial | Published file | This sample |
|-----------|----------------|-------------|
| A "Decomposition axis" section that states the obvious | `docs/tutorial/simple-login/execute/hsdd/spec/simple-login.md` | `hsdd/spec/simple-login.md` |
| A compressed Overview, and "see D5" with no place | `docs/tutorial/simple-login/execute/hsdd/spec/simple-login.web.md` | `hsdd/spec/simple-login.web.md` |
| A Goal written as one block, and the heading "Where it sits" | `docs/tutorial/simple-login/execute/hsdd-context/simple-login.web.1.md` | `hsdd-context/simple-login.web.1.md` |

The ADRs are in `hsdd/adr/` and the contract is `hsdd/contract/login-api.md`.

## The rules this sample was written with

Text:

- Each fact is stated once. A section has no opening paragraph.
- A fact is a short item and needs no verb ("No database."). Behaviour is a
  full sentence that names who acts and on what condition.
- A word that gets its meaning from this project is introduced on its first
  use ("the session token from the answer").
- An id is written bare ("US-1", "D3", "ADR-002"). No document has a list
  of references. Each kind of id has one place:
  - A decision (D3) is in the node spec that cites it.
  - An ADR is in `hsdd/adr/`, and a contract is in `hsdd/contract/`.
  - The root's `## Sources` says which source document defines a source id
    (US-1, AC-2.3, RFC §4).

Structure of the root spec, in this order:

1. The field block.
2. `## Overview`: a list of labelled items, at most about 150 words.
3. `## Child nodes`: one table with Node, Team, Purpose, Consumes,
   Produces and Spec file. The root does not copy each child's field block.
4. `## Dependencies`: the diagram, then the order of work. There is no edge
   table and no contract matrix.
5. `## Decisions`
6. `## Open questions`
7. `## Sources`: each source with its Authority, what it Governs, and the
   ids it Defines.

A node below the root has the field block, `## Overview` (at most about
120 words), `## Decisions`, `## Open questions` when it has any, and its
phase plan. Its `Sources` field names the documents that govern it.

A phase's Scope has about as many items as the phase has tasks. An item is
one or two sentences.

## Length

| Document | Published | Second sample | This sample |
|----------|-----------|---------------|-------------|
| Root spec | 1,172 words | 1,113 | 960 |
| Backend spec with its plan | 942 | 1,147 | 1,126 |
| Web spec with its plan | 1,071 | 1,484 | 1,621 |
| Integration spec with its plan | 517 | 1,040 | 785 |
| ADRs | 261 (one ADR) | about 250 each (three) | 190 to 226 each (three) |
| Contracts | 924 (two contracts) | 1,016 (one contract) | 874 (one contract) |
| Phases | 6 | 9 | 8 |

The backend and web specs are longer than the published ones mostly
because this run planned more phases: three for the backend and four for
the web app, where the published run planned two and three.

## How it was made

- The inputs are the tutorial's own: `hsdd/context/prd-simple-login.md` and
  `hsdd/context/rfc-simple-login.md`, unchanged.
- The steps and the prompts are the ones in the tutorial's process log
  (`docs/tutorial/simple-login/walkthrough/process-log.md`), steps 1 to 7:
  `hsdd-spec`, `hsdd-adr`, `hsdd-contract`, `hsdd-phase-plan` for three
  nodes in parallel, `hsdd-reconcile`, `hsdd-config` Setup, and one
  `hsdd-config` switch per phase. No code was written.
- Each step ran in a fresh agent session (Claude Fable 5.2) that read one
  skill from `skills/` of this branch.
- No person answered questions. Where a skill stops for a person, the agent
  decided in the owner's place. Those decisions are marked "owner proxy" in
  the documents. They are not the owner's decisions.
- No file was edited by hand after the run.
- The agents also followed the owner's personal writing rules, which every
  session on this machine loads. A run on another machine may write less
  plainly than this one.

## What a reviewer should know before judging

- **The plans do not fully agree across nodes.** The three planners do not
  read each other's plans. Reconcile reported these gaps and may not edit a
  plan to close them:
  - The integration phase sends the web app's API client to
    `http://localhost:5173`. The web plan gives the client no base URL.
  - The integration phase expects the client to report
    `INVALID_CREDENTIALS` and `UNAUTHORIZED` by name. The web plan says
    only "one result for each answer".
  - The integration plan's `dev` script needs a script that starts the Vite
    dev server. The web plan names only `check`.
  - The integration plan's Dependencies name the sibling nodes, not their
    phases. The plan page lists this line as not parsed.
- **A phase repeats a rule of the Overview or of a source when it needs
  it.** The phase context carries neither, and a phase must be complete on
  its own. This is the one place where a fact is stated twice.
- **Two open questions were closed by the owner proxy** when the contract
  was written: the type of the profile `id` (OQ2), and who owns the error
  text on screen (OQ3).
- **Reconcile changed the contract.** The backend planner asked for two
  amendments (the backend compares the username exactly; a field that is
  not a string gets a 400). Reconcile applied both, added three example
  payloads and loosened one line of the schema.
- **The phase contexts are configuration for the coding agent.** They were
  not written to be read by a person. Their Links section ends with one
  Source line per source document, so every id in a context has its text
  or its place in the same file.
- **Some wording comes from templates that this branch did not change.**
  A phase's Size estimate says "OpenSpec tasks" although this project uses
  superpowers, and `hsdd/conventions.md` is the bundled template with its
  own style.
