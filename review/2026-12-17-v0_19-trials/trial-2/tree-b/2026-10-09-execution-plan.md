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
| R-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "R · dates" |
| B-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "B and F · build lanes" |
| F-1 | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "B and F · build lanes" |
| D-n | Decision | A question that a sync must answer. | The Agenda of its sync section below |
| E-n | External track | An answer that the project waits for from outside the team. | [External tracks](#external-tracks) below |
| F-n | Finding | A problem that the checkpoint found. | Findings register in [2026-10-09-progress.md](2026-10-09-progress.md) |
| Mn | Milestone | A demo for stakeholders, with the phases it needs. | [2026-09-25-milestones.md](2026-09-25-milestones.md) |
| OQn, OQ-Xn | Open question | A question that nobody has answered yet. | Open questions in the spec of its node, under `hsdd/spec/` |
| ADR-nnn | Architecture decision record | A decision that applies to several nodes. | `hsdd/adr/` |
| PE | Phase Equivalent | The size of one phase: about half a working day, with one review. | none, it is a unit |

How a step is run:

- 🤖 delegate: paste the prompt into a new agent session, then check its Validate line.
- 🤝 interactive: run the prompt with a person present. The person answers the agent's questions.
- 👤 human-only: a person does the work from the briefing. There is no prompt.

## Current state

- 3 of 6 phases are done.
- The Web lane started `acme.web.console.2` on Monday Oct 5, and it is not done.
- The API lane finished no phase, because `acme.api.3` waits on OQ1.
- M1 is late for the second report in a row, and M2 is 7 days past its target.
- The decisions of Sync A on Oct 5 are not recorded, so D-1 and D-2 stay open and Sync A is held again.
- Seven findings are new: F-8 to F-14.

## Ownership split

| | API lane | Web lane | Operator |
|---|---|---|---|
| **Nodes** | `acme.api` | `acme.web.console` | none |
| **Contracts** | `auth-token@v1`, `session@v2` | none | none |
| **External tracks** | none | none | E-1 |

## Sync points

| Sync | When | Who | Agenda |
|---|---|---|---|
| Sync A | Mon Oct 12, 30 min | operator and both lanes | Answer D-1, D-2 and D-3. |
| Weekly | Friday | everyone | review of the newest plan |

## Plan graph

```mermaid
flowchart LR
    subgraph API["API lane"]
        C5["C-5 · reconcile session@v2"]
        B1["B-1 · build api.3"]
    end
    subgraph Web["Web lane"]
        C7["C-7 · fix the console phase plan"]
        C8["C-8 · apply D-3"]
        F1["F-1 · build console.2, then console.3"]
    end
    subgraph Op["Operator"]
        G3["G-3 · record Sync A of Oct 5"]
        G2["G-2 · record D-1"]
        G4["G-4 · delete the spike branch"]
        G5["G-5 · fix OQ and ADR rows"]
        G6["G-6 · re-render acme.ops"]
        R1["R-1 · new dates"]
    end
    SA{{"Sync A · Mon Oct 12"}}
    C5 --> SA
    G3 --> SA
    SA --> G2
    SA --> C8
    G2 --> G4
    G2 --> B1
    C5 --> B1
```

## Sync A · Session region, Mon Oct 12 (gating)

### Entry

- [ ] C-5 is done.
- [ ] G-3 is done.
- [ ] The operator brings the infra team's two region options and the latency numbers of the branch `spike/session-region`.

### Agenda

**D-1 · Which region hosts the sessions?**

- (a) eu-west
- (b) ap-southeast

**Lands in:** the OQ1 row of `hsdd/spec/acme.md`, and ADR-002

**D-2 · Does `acme.api.3` split into two phases?**

- (a) Keep it whole.
- (b) Split it.

**Lands in:** the phase plan in `hsdd/spec/acme.api.md`

**D-3 · How does the console node fix the three artifacts that it cites and that do not exist?**

- (a) Write `outlet-api@v1` and ADR-003, and cite `session@v2` in place of `session@v1`.
- (b) Drop the citations of `outlet-api@v1` and ADR-003, and cite `session@v2` in place of `session@v1`.

**Lands in:** `hsdd/spec/acme.web.console.md`

### Exit

- [ ] D-1 is decided and written in the OQ1 row of `hsdd/spec/acme.md` and in ADR-002.
- [ ] D-2 is decided and written in `hsdd/spec/acme.api.md`.
- [ ] D-3 is decided and written in `hsdd/spec/acme.web.console.md`.

### Unblocks

- **API lane:** B-1 can start once G-2 and C-5 are done.
- **Web lane:** C-8 can start.
- **Operator:** G-2 can start.

## Step tables

### C · repairs

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| C-5 | API 🤖 | Run reconcile so that `session@v2` loses its provisional flag and the pending section of `hsdd/spec/acme.api.md` is drained. | none | F-4, F-8 | ☐ |
| C-7 | Web 🤝 | Correct the phase plan of `acme.web.console`. | none | F-11 | ☐ |
| C-8 | Web 🤝 | Apply the answer of D-3 to the artifacts that the console node cites. | Sync A (D-3) | F-10 | ☐ |

### G · governance

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| G-2 | operator 🤝 | Record the answer of D-1 in the OQ1 row of `hsdd/spec/acme.md` and in ADR-002. | Sync A (D-1) | F-3 | ☐ |
| G-3 | operator 👤 | Find out what Sync A of Oct 5 decided and write down each answer. | none | F-9 | ☐ |
| G-4 | operator 👤 | Delete the branch `spike/session-region` once ADR-002 holds its numbers. | G-2 | F-6 | ☐ |
| G-5 | operator 🤝 | Make the OQ-A1 row, the OQ2 row and the Governed by list agree with their ADRs. | none | F-12 | ☐ |
| G-6 | operator 🤝 | Install the seam scripts and re-render the surface of `acme.ops`. | none | F-13 | ☐ |

### R · dates

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| R-1 | operator 🤝 | Give the dates of M1 and M2 a new plan. | none | F-7 | ☐ |

### B and F · build lanes

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| B-1 | API 🤝 | Build `acme.api.3`. | G-2, C-5 | none | ☐ |
| F-1 | Web 🤝 | Build `acme.web.console.2`, then `acme.web.console.3`. | none | F-7, F-14 | ☐ |

## Step details

### C-5 · drain the provisional flag 🤖 (API)

**Prompt:**

```
/hsdd-reconcile session@v2: drain the pending section of hsdd/spec/acme.api.md and report the phase ids that it finalizes
```

**Validate:** `hsdd/spec/acme.api.md` has no `## Governance updates (pending reconcile)` section, and `hsdd/contract/session.md` no longer reads `phase_ids: provisional`.

### C-7 · correct the console phase plan 🤝 (Web)

**Prompt:**

```
/hsdd-phase-plan acme.web.console: add the row of acme.web.console.3 to the Phase Plan table, and give acme.web.console.2 one of the tiers gate-only, spot-check or full-review
```

**Validate:** the Phase Plan table of `hsdd/spec/acme.web.console.md` has one row for each of `console.1`, `console.2` and `console.3`, and no review tier reads `medium`.

### C-8 · apply D-3 🤝 (Web)

**Prompt:**

```
In the acme repo, apply the answer of D-3 to hsdd/spec/acme.web.console.md and hsdd/spec/acme.web.md: with option (a), write outlet-api@v1 through hsdd-contract and ADR-003 through hsdd-adr; with option (b), drop those two citations. In both options, cite session@v2 in place of session@v1.
```

**Validate:** every contract and ADR that `hsdd/spec/acme.web.console.md` cites has a file under `hsdd/contract/` or `hsdd/adr/`.

### G-2 · record the region decision 🤝 (operator)

**Prompt:**

```
Record the answer of D-1 from Sync A in the OQ1 row of hsdd/spec/acme.md and in ADR-002, with hsdd-reconcile.
```

**Validate:** OQ1 reads `RESOLVED` with the date, and ADR-002 names the region.

### G-3 · record what Sync A decided 👤 (operator)

**Why:** Sync A on Oct 5 left no written answer, so nobody can tell whether D-1 or D-2 was decided (F-9).

**Do:**

- [ ] Ask the operator and the developer of each lane whether Sync A on Oct 5 answered D-1 or D-2.
- [ ] Write each answer in its artifact: the OQ1 row of `hsdd/spec/acme.md` for D-1, the phase plan of `hsdd/spec/acme.api.md` for D-2.
- [ ] Tell the checkpoint owner if Sync A cannot be held on Mon Oct 12.

**Done when:** each of D-1 and D-2 is either written in its artifact or confirmed open by the people who attended Sync A on Oct 5.

### G-4 · delete the spike branch 👤 (operator)

**Why:** the branch `spike/session-region` is not merged, and its numbers only serve D-1 (F-6).

**Do:**

- [ ] Check that ADR-002 holds the latency table of `docs/spikes/session-region.md` on that branch.
- [ ] Delete the branch `spike/session-region`.

**Done when:** `git branch --list spike/session-region` prints nothing.

### G-5 · make the rows agree with their ADRs 🤝 (operator)

**Prompt:**

```
/hsdd-reconcile OQ-A1, OQ2 and ADR-002: resolve OQ-A1 against ADR-001 or keep it open with its reason, point the OQ2 row at the artifact that holds the soft-delete decision, and list ADR-002 under Governed by in hsdd/spec/acme.api.md
```

**Validate:** the status of each open question in `hsdd/spec/acme.api.md` and `hsdd/spec/acme.md` agrees with its landing artifact, and `hsdd/spec/acme.api.md` lists ADR-002 under Governed by.

### G-6 · re-render the surface of acme.ops 🤝 (operator)

**Prompt:**

```
/hsdd-adopt Setup, then re-render the surface of acme.ops
```

**Validate:** `node hsdd/scripts/seams/extract-seams.mjs diff hsdd/spec/acme.ops.md --root .` prints `nothing changed`.

### R-1 · new dates 🤝 (operator)

**Prompt:**

```
/hsdd-milestone re-baseline from hsdd/management/2026-10-09-progress.md: rates of 0.15 PE per manday for the API lane and 0.12 for the Web lane
```

**Validate:** a milestone document dated after 2026-10-09 exists, and its Basis is `2026-10-09-progress.md`.

### B-1 · build acme.api.3 🤝 (API)

**Prompt:**

```
/hsdd-config acme.api.3 --method superpowers
```

Then build the phase from `hsdd-context/superpowers/acme.api.3.md`.

**Validate:** the verification document of `acme.api.3` is on `main`.

### F-1 · build the outlet screens 🤝 (Web)

**Prompt:**

```
/hsdd-config acme.web.console.2 --method superpowers
```

Then build the phase from `hsdd-context/superpowers/acme.web.console.2.md`, and build `acme.web.console.3` the same way after it.

**Validate:** the verification documents of `acme.web.console.2` and `acme.web.console.3` are on `main`.

## External tracks

| Track | Owner | Status | Waits on | When the answer arrives | Phases waiting |
|---|---|---|---|---|---|
| E-1 | operator | open | OQ1, the infra team | The operator records it through G-2, and then `acme.api.3` can start. | `acme.api.3` |

## Timeline

| Week | API lane | Web lane | Operator |
|---|---|---|---|
| Week 4 (Oct 12) | C-5 | C-7, C-8, F-1 on `acme.web.console.2` | G-3, Sync A, G-2, G-5, G-6, R-1 |
| Week 5 (Oct 19) | B-1 | F-1 on `acme.web.console.2`, then `acme.web.console.3` | G-4 |
| Week 6 (Oct 26) | B-1 | F-1 on `acme.web.console.3` | none |
| Week 7 (Nov 2) | none | F-1 on `acme.web.console.3` | none |

## Guardrails

1. A step's *Validate* line names a file or a command that a person can check (accepted at the weekly of Sep 25).
2. Proposed: every sync writes each answer in its artifact on the day of the sync, because the decisions of Sync A on Oct 5 left no record (F-9).
3. Proposed: a step that has been open in three plans in a row gets an owner and a date at the next sync, because C-5 has been open since the first plan that listed it (F-4).

## Change log

- 2026-10-09: created by the checkpoint of 2026-10-09.
