# Review sample: simple-login, planned again with the readable-artifacts skills

This folder holds the planning documents of the first tutorial
(`docs/tutorial/simple-login/`), written again from the same two inputs with
the skills on branch `feat/readable-artifacts`. It exists so that reviewers
can compare the new documents with the published ones. It is not a tutorial
and it replaces nothing.

`hsdd/` and `hsdd-context/` are the second sample. The first one was clear
and about three times as long as the published documents. The rules were
changed after that review, and the second sample was written with the
changed rules. The first sample is in the git history of this folder
(commit `e59c24d`). `step-1-new-structure/` is newer than both and is
described first.

## Newest: the document structure (step 1 only)

After the second sample the owner changed the structure of a node spec.
`step-1-new-structure/hsdd/spec/` holds the four spec files written again
with that structure. Only step 1 (`hsdd-spec`) was run, so these files have
no phase plan, and the ADRs, the contract and the phase contexts in this
folder still belong to the second sample.

What changed in the structure:

- No document has a `## References` section. Each kind of id has one place.
  An ADR is in `hsdd/adr/` and a contract is in `hsdd/contract/`, as the
  method fixes them. The root's `## Sources` says which source document
  defines a source id (US-1, AC-2.3, RFC §4).
- `## Sources` is the last section of the root. Each source is a labelled
  item: Authority, Governs, and Defines, which names its ids.
- A node below the root has no `## Sources` section. Its `Sources` field
  names the documents that govern it.
- The root no longer copies each child's field block. The child-node table
  has the columns Node, Team, Purpose, Consumes, Produces and Spec file.
- `## Dependencies` holds the diagram and the order of work. The edge table
  and the contract matrix are gone.

The root spec is 838 words (published: 1,172; second sample: 1,113).

Two things to know about these files:

- Behaviour moved from the Overview into decisions. The web Overview says
  "D2 states which one the app shows", and D2 holds the list of "If ..."
  sentences. Each rule is stated once, and a phase can cite D2.
- One change was made by hand. The run wrote a `## References` section at
  the end of each of the four files. The owner dropped that section after
  the run, and it was removed from the files. Nothing else was edited.

## What to read first (second sample)

| Complaint about the published tutorial | Published file | This sample |
|-----------|----------------|-------------|
| A "Decomposition axis" section that states the obvious | `docs/tutorial/simple-login/execute/hsdd/spec/simple-login.md` | `hsdd/spec/simple-login.md` |
| A compressed Overview, and "see D5" with no place | `docs/tutorial/simple-login/execute/hsdd/spec/simple-login.web.md` | `hsdd/spec/simple-login.web.md` |
| A Goal written as one block, and the heading "Where it sits" | `docs/tutorial/simple-login/execute/hsdd-context/simple-login.web.1.md` | `hsdd-context/simple-login.web.1.md` |

The ADRs are in `hsdd/adr/` and the contract is `hsdd/contract/login-api.md`.

## The rules this sample was written with

- Each fact is stated once. An Overview has no opening paragraph.
- An Overview is a list of labelled items. It has at most about 150 words
  at the root and about 120 in the other nodes.
- A fact is a short item and needs no verb ("No database."). Behaviour is a
  full sentence that names who acts and on what condition.
- A word that gets its meaning from this project is introduced on its first
  use ("the session token, which is the string that `POST /api/login`
  returns").
- An id is written bare ("US-1", "D3"). A References list says once where
  each kind of id is defined. It is at the end of the Overview in a node
  spec, at the end of Context in an ADR, and after Validation in a contract.
  (The skills no longer have this list. The second sample still shows it.)
- A phase's Scope has about as many items as the phase has tasks. An item
  is one or two sentences.

## Length

| Document | Published | First sample | This sample |
|----------|-----------|--------------|-------------|
| Root spec | 1,172 words | 2,345 | 1,113 |
| Backend spec with its plan | 942 | 2,864 | 1,147 |
| Web spec with its plan | 1,071 | 3,422 | 1,484 |
| Integration spec with its plan | 517 | 2,876 | 1,040 |
| ADRs | 261 (one ADR) | three ADRs | about 250 each (three ADRs) |
| Contracts | 924 (two contracts) | one contract | 1,016 (one contract) |

The three node specs are longer than the published ones mostly because this
run planned nine phases where the published run planned six.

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
- The agents also followed the owner's personal writing rules, which every
  session on this machine loads. A run on another machine may write less
  plainly than this one.

## What a reviewer should know before judging

- **Shorter plans name less of what one node expects from another.**
  Reconcile found two gaps that the longer first sample did not have. The
  backend plan has no `test` script (it has `check`), and the web plan names
  no `dev` script, while the integration plan's root scripts need both.
  Reconcile reported the gaps and may not edit a plan to close them.
- **A phase repeats a rule of the Overview when it needs it.** The phase
  context does not carry the Overview, and a phase must be complete on its
  own. This is the one place where a fact is stated twice.
- **One decision points at text it does not carry.** D4 of the web spec
  says "The texts are those of AC-1.2 and AC-2.3". The skill now tells the
  writer to put such text into the decision. This sample was written before
  that change.
- **Two lines were changed by hand.** The References lists of ADR-001 and
  ADR-002 said the contract was "not written yet" after it was written. The
  words were removed, and the skills now say that a References line gives
  only the place.
- **The phase contexts are configuration for the coding agent.** They were
  not written to be read by a person. Their Links section now also carries
  the References lines for the PRD and the RFC, so every id in a context
  has its text or its place in the same file.
- **The integration plan names the sibling nodes, not their phases,** in its
  Dependencies. The planners do not read each other's plans, so the phase
  ids were not known. The plan page lists these two lines as not parsed.
