# acme · Execution plan (2026-10-09)

- **Date:** 2026-10-09
- **Supersedes:** [2026-10-02-execution-plan.md](2026-10-02-execution-plan.md)
- **Repo baselines:**
  - `acme@df0cefc` (branch `main`)
- **Companion docs:** [2026-10-09-progress.md](2026-10-09-progress.md) · [atlas.md](atlas.md)

## Legend

| Code | Name | Meaning | Defined in |
|---|---|---|---|
| C-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "C · repairs" |
| G-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "G · governance" |
| B-n, F-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "B / F · build lanes" |
| D-n | Decision | A question that a sync must answer. | The Agenda of its sync section below |
| E-n | External track | An answer that the project waits for from outside the team. | [External tracks](#external-tracks) below |
| F-n | Finding | A problem that the checkpoint found. | Findings register in [2026-10-09-progress.md](2026-10-09-progress.md) |
| Mn | Milestone | A demo for stakeholders, with the phases it needs. | [2026-09-25-milestones.md](2026-09-25-milestones.md) |
| OQn, OQ-Xn | Open question | A question that nobody has answered yet. | Open questions in the spec of its node, `hsdd/spec/{node-id}.md` |
| ADR-nnn | Architecture decision record | A decision that applies to several nodes. | `hsdd/adr/` |
| PE | Phase Equivalent | The size of one phase: about half a working day, with one review. | none, it is a unit |

How a step is run:

- 🤖 delegate: paste the prompt into a new agent session, then check its Validate line.
- 🤝 interactive: run the prompt with a person present. The person answers the agent's questions.
- 👤 human-only: a person does the work from the briefing. There is no prompt.

## Current state

- 3 of 6 phases are done.
- The API lane finished no phase this week, and the Web lane started `acme.web.console.2` on Mon Oct 5.
- The decisions of Sync A are not recorded and OQ1 is open, so `acme.api.3` waits on OQ1 and Sync A moves to Mon Oct 12.
- Step C-5 has not run.
- M1 is late for the second report in a row, so the dates need a new plan (step G-7), and the timeline below uses the rates of the progress report until then.
- Step C-6 of the previous plan is done and is not repeated.

## Ownership split

| | API lane | Web lane | Operator |
|---|---|---|---|
| **Nodes** | `acme.api` | `acme.web.console` | none |
| **Contracts** | `auth-token`, `session` | none | none |
| **External tracks** | none | none | E-1 |

## Sync points

| Sync | When | Who | Agenda |
|---|---|---|---|
| Sync A | Mon Oct 12, 45 min | operator, API lane, Web lane | Choose the session region and settle three open references |
| Weekly | Friday | everyone | review of the newest plan |

## Plan graph

```mermaid
flowchart LR
    subgraph API["API lane"]
        C5["C-5 · reconcile session@v2"]
        C7["C-7 · seams setup"]
        B1["B-1 · build api.3"]
    end
    subgraph Web["Web lane"]
        C8["C-8 · fix the console phase plan"]
        F1["F-1 · build console.2, then console.3"]
    end
    subgraph Op["Operator"]
        G7["G-7 · new dates"]
        GD["G-2, G-3, G-5, G-6 · record the decisions"]
        G4["G-4 · delete the spike branch"]
    end
    SA{{"Sync A · Mon Oct 12"}}
    C5 --> SA
    SA --> GD
    SA --> B1
    C5 --> B1
    GD --> G4
```

## Sync A · Session region, Mon Oct 12 (gating)

### Entry

- [ ] C-5 is done.
- [ ] The operator brings the infra team's two region options.

### Agenda

**D-1 · Which region hosts the sessions?**

- (a) eu-west
- (b) ap-southeast

**Lands in:** the OQ1 row of `hsdd/spec/acme.md`, and ADR-002

**D-2 · Does `acme.api.3` split into two phases?**

- (a) Keep it whole.
- (b) Split it.

**Lands in:** the phase plan in `hsdd/spec/acme.api.md`

**D-3 · Does `acme.web.console` need ADR-003?**

- (a) Write ADR-003 for the console.
- (b) Remove ADR-003 from the Governed by line of `hsdd/spec/acme.web.console.md`.

**Lands in:** `hsdd/adr/` or `hsdd/spec/acme.web.console.md`

**D-4 · Who writes the contracts that the console consumes for sessions and outlets?**

- (a) The API lane writes `outlet-api@v1`, and the console consumes `session@v2`.
- (b) `outlet-api@v1` comes from outside the project and is written as an external contract.

**Lands in:** `hsdd/contract/` and the Consumes line of `hsdd/spec/acme.web.console.md`

### Exit

- [ ] D-1 is decided and written in `hsdd/spec/acme.md` and ADR-002.
- [ ] D-2 is decided and written in `hsdd/spec/acme.api.md`.
- [ ] D-3 is decided and written in its artifact.
- [ ] D-4 is decided and written in its artifact.

### Unblocks

- **API lane:** B-1 can start, and G-3 and G-6 can run.
- **Operator:** G-2 and G-5 can run.

## Step tables

### C · repairs

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| C-5 | API 🤖 | Run reconcile so `session@v2` loses its provisional flag and the pending section drains. | none | F-4 | ☐ |
| C-7 | API 🤖 | Set up the seams scripts and run the as-built drift check for `acme.ops`. | none | F-11 | ☐ |
| C-8 | Web 🤝 | Add the missing row and a valid tier to the phase plan of `acme.web.console`. | none | F-10 | ☐ |

### G · governance

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| G-2 | operator 🤝 | Record the answer to D-1 in OQ1 and ADR-002. | Sync A (D-1) | F-3, F-8 | ☐ |
| G-3 | API 🤝 | Record the answer to D-2 in the phase plan of `acme.api`. | Sync A (D-2) | F-8 | ☐ |
| G-4 | operator 👤 | Delete the branch `spike/session-region`. | G-2 | F-6 | ☐ |
| G-5 | operator 🤝 | Land the answer to D-3 and add ADR-002 to the Governed by line of `acme.api`. | Sync A (D-3) | F-9, F-12 | ☐ |
| G-6 | API 🤝 | Land the answer to D-4 in the contracts and the Consumes line of the console. | Sync A (D-4) | F-9 | ☐ |
| G-7 | operator 🤝 | Give the milestones new dates from the rates of the progress report. | none | F-7 | ☐ |

### B / F · build lanes

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| B-1 | API 🤖 | Build `acme.api.3`. | Sync A (D-1), C-5 | none | ☐ |
| F-1 | Web 🤖 | Build `acme.web.console.2`, then `acme.web.console.3`. | none | F-7 | ☐ |

### Waived

| Finding | Reason |
|---|---|
| F-13 | A step keeps its ID from plan to plan, so F-1 is not renamed, and the findings in these documents start at F-3. |

## Step details

### C-5 · drain the pending section and the provisional flag 🤖 (API)

**Prompt:**

```
/hsdd-reconcile drain the pending section of hsdd/spec/acme.api.md and report the phase ids that it finalizes for session@v2
```

**Validate:** `hsdd/spec/acme.api.md` has no `## Governance updates (pending reconcile)` section, and `hsdd/contract/session.md` carries no provisional flag or states why it must.

### C-7 · set up the seams scripts 🤖 (API)

**Prompt:**

```
/hsdd-adopt Setup, then run: node hsdd/scripts/seams/extract-seams.mjs diff hsdd/spec/acme.ops.md --root .
Report the differences it prints. The surface of hsdd/spec/acme.ops.md names commit abc1234, which this repository does not contain; report that too and do not re-render the surface.
```

**Validate:** `hsdd/scripts/seams/extract-seams.mjs` exists and the diff printed a result, or a message that names the cause.

### C-8 · fix the console phase plan 🤝 (Web)

**Prompt:**

```
/hsdd-phase-plan acme.web.console
Add the table row for acme.web.console.3 and replace the review tier "medium" of acme.web.console.2 with a valid tier. Change nothing else, and do not touch acme.web.console.2 while it is in progress.
```

**Validate:** the table of `hsdd/spec/acme.web.console.md` has a row for each of the three phases, and the atlas script prints no warning about the file.

### G-2 · record the region decision 🤝 (operator)

**Prompt:**

```
/hsdd-reconcile record the answer to D-1 from Sync A in the OQ1 row and detail of hsdd/spec/acme.md and in ADR-002
```

**Validate:** OQ1 reads `RESOLVED (2026-10-12)` or the date of the sync, and ADR-002 names the region.

### G-3 · record the split decision 🤝 (API)

**Prompt:**

```
/hsdd-phase-plan acme.api
Apply the answer to D-2 from Sync A to the phase plan. If the answer was to keep api.3 whole, write nothing and say so.
```

**Validate:** `hsdd/spec/acme.api.md` matches the answer to D-2.

### G-4 · delete the spike branch 👤 (operator)

**Why:** the branch holds a note for the region decision that Sync A takes, and a branch that nobody merges stays a loose end (F-6).

**Do:**

- [ ] After G-2 is done, run `git branch -D spike/session-region` in the `acme` repository, or move `docs/spikes/session-region.md` to `main` first if the team wants to keep the note.

**Done when:** `git branch --list spike/session-region` prints nothing.

### G-5 · land the ADR decision 🤝 (operator)

**Prompt:**

```
/hsdd-adr land the answer to D-3 from Sync A for acme.web.console, and add ADR-002 to the Governed by line of acme.api in hsdd/spec/acme.api.md
```

**Validate:** every ADR that `hsdd/spec/acme.web.console.md` and `hsdd/spec/acme.api.md` name has a file in `hsdd/adr/`, and ADR-002 is in the Governed by line of `acme.api`.

### G-6 · land the contract decision 🤝 (API)

**Prompt:**

```
/hsdd-contract land the answer to D-4 from Sync A: write the contracts that acme.web.console consumes, and correct its Consumes line to name them
```

**Validate:** every contract that the Consumes line of `hsdd/spec/acme.web.console.md` names has a file in `hsdd/contract/`.

### G-7 · give the milestones new dates 🤝 (operator)

**Prompt:**

```
/hsdd-milestone give M1 and M2 new dates from the rates and the remaining effort in hsdd/management/2026-10-09-progress.md
```

**Validate:** a new milestone document exists, supersedes `2026-09-25-milestones.md`, and its dates agree with the timeline of this plan.

### B-1 · build `acme.api.3` 🤖 (API)

**Prompt:**

```
/hsdd-config acme.api.3 --method superpowers
```

Then build the phase from `hsdd-context/superpowers/acme.api.3.md`.

**Validate:** the verification document for `acme.api.3` is on `main`.

### F-1 · build the outlet screens 🤖 (Web)

**Prompt:**

```
/hsdd-config acme.web.console.2 --method superpowers
```

Then build the phase from `hsdd-context/superpowers/acme.web.console.2.md`, and `acme.web.console.3` the same way after it.

**Validate:** both verification documents are on `main`.

## External tracks

| Track | Owner | Status | Waits on | When the answer arrives | Phases waiting |
|---|---|---|---|---|---|
| E-1 | operator | open | OQ1, the infra team | The operator brings the answer to Sync A, and G-2 records it. | `acme.api.3` |

## Timeline

| Week | API lane | Web lane | Operator |
|---|---|---|---|
| Week 4 (Oct 12) | C-5, C-7, then G-3 and G-6 after Sync A | C-8, F-1 (`acme.web.console.2`) | Sync A, G-2, G-5, G-7, G-4 |
| Week 5 (Oct 19) | B-1 | F-1 (`acme.web.console.2` lands, `acme.web.console.3` starts) | none |
| Week 6 (Oct 26) | B-1 | F-1 (`acme.web.console.3`) | none |
| Week 7 (Nov 2) | none | F-1 (`acme.web.console.3` lands about Mon Nov 2) | none |

## Guardrails

1. A step's *Validate* line names a file or a command that a person can check (accepted at the weekly of Sep 25).
2. Proposed: The operator writes the answer of a sync in its artifact on the day of the sync, because the decisions of Sync A are still not recorded (F-8).
3. Proposed: A step that has not run for two reports is raised at the weekly, because C-5 has been open since 2026-10-02 (F-4).

## Change log

- 2026-10-09: created by the checkpoint of 2026-10-09.
