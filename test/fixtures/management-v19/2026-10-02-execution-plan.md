# acme · Execution plan (2026-10-02)

- **Date:** 2026-10-02
- **Supersedes:** [2026-09-25-execution-plan.md](2026-09-25-execution-plan.md)
- **Repo baselines:**
  - `hsdd@abc1234` (branch `main`)
- **Companion docs:** [2026-10-02-progress.md](2026-10-02-progress.md) · [atlas.md](atlas.md)

## Legend

| Code | Name | Meaning | Defined in |
|---|---|---|---|
| C-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "C · repairs" |
| G-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "G · governance" |
| B-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "B / F · build lanes" |
| F-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "B / F · build lanes" |
| D-n | Decision | A question that a sync must answer. | The Agenda of its sync section below |
| E-n | External track | An answer that the project waits for from outside the team. | [External tracks](#external-tracks) below |
| F-n | Finding | A problem that the checkpoint found. | Findings register in [2026-10-02-progress.md](2026-10-02-progress.md) |
| OQn, OQ-Xn | Open question | A question that nobody has answered yet. | Open questions in the spec of its node, `hsdd/spec/{node-id}.md` |
| ADR-nnn | Architecture decision record | A decision that applies to several nodes. | `hsdd/adr/` |

How a step is run:

- 🤖 delegate: paste the prompt into a new agent session, then check its Validate line.
- 🤝 interactive: run the prompt with a person present. The person answers the agent's questions.
- 👤 human-only: a person does the work from the briefing. There is no prompt.

## Current state

- 3 of 6 phases are done.
- `api.1` and `api.2` closed since the plan of 2026-09-25.

## Ownership split

| | API lane | Web lane | Operator |
|---|---|---|---|
| **Nodes** | `acme.api` | `acme.web.console` | none |
| **Contracts** | `auth-token`, `session` | none | none |
| **External tracks** | none | none | E-1 |

## Sync points

| Sync | When | Who | Agenda |
|---|---|---|---|
| Sync A | Mon Oct 5, 30 min | operator + both lanes | Choose the session region |
| Weekly | Friday | everyone | review of the newest plan |

## Plan graph

```mermaid
flowchart LR
  C5["C-5"] --> SA{"Sync A"}
  SA --> G2["G-2"]
  SA --> B1["B-1"]
  C5 --> B1
  B1 --> F1["F-1"]
```

## Sync A · session region, Mon Oct 5 (gating)

### Entry

- [ ] C-5 is done.
- [x] Operator brings the infra team's two region options.

### Agenda

**D-1 · Which region hosts the sessions?**

- (a) eu-west
- (b) ap-southeast

**Lands in:** OQ1's row in `spec/acme.md`, and ADR-002.

**D-2 · Does api.3 split into two phases?**

- (a) keep it whole
- (b) split it

**Lands in:** the phase plan in `spec/acme.api.md`.

### Exit

- [ ] D-1 is decided and written in `spec/acme.md`.
- [ ] D-2 is decided and written in `spec/acme.api.md`.

### Unblocks

- **API lane:** B-1 can start.
- **Web lane:** F-1 can start.
- **Operator:** G-2 can start.

## Step tables

### C · repairs

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| C-5 | API 🤖 | Run reconcile so `session@v2` loses its provisional flag. | none | F-4 | ☐ |
| C-6 | both 👤 | Collect the missing reviewer sign-off. | none | F-5 | ☑ |

### G · governance

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| G-2 | operator 🤝 | Record D-1's answer in OQ1 and ADR-002. | Sync A (D-1) | F-3 | ☐ |

### B / F · build lanes

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| B-1 | API 🤖 | Build `api.3`. | Sync A, C-5 | none | ☐ |
| F-1 | Web 🤖 | Build `console.2` and `console.3`. | B-1 | none | ☐ |

### Waived

| Finding | Reason |
|---|---|
| F-5 | **Closed:** C-6 collected the sign-off the same day. |

## Step details

### C-5 · drain the provisional flag 🤖 (API)

**Prompt:**

```
/hsdd-reconcile session@v2: drop its provisional flag and report the phase ids it finalizes.
```

**Validate:** `contract/session.md` reads `phase_ids: final`.

### C-6 · collect the reviewer sign-off 👤 (both)

**Why:** A verification doc with no reviewer is a claim, not evidence. (F-5)

**Do:**

- [x] Ask the reviewer to sign `verify/acme.api.1.verification.md`.

**Done when:** the Reviewer line is filled.

### G-2 · record the region decision 🤝 (operator)

**Prompt:**

```
/hsdd-adr record D-1's answer from Sync A in ADR-002 and in the OQ1 row of spec/acme.md.
```

**Validate:** OQ1 reads RESOLVED with today's date.

### B-1 · build api.3 🤖 (API)

**Prompt:**

```
/hsdd-phase acme.api.3 --method superpowers
```

**Validate:** the verification doc for `acme.api.3` is on main.

### F-1 · build the outlet screens 🤖 (Web)

**Prompt:**

```
/hsdd-phase acme.web.console.2
```

**Validate:** both verification docs are on main.

## External tracks

| Track | Owner | Status | Waits on | When the answer arrives | Phases waiting |
|---|---|---|---|---|---|
| E-1 | operator | open | OQ1, infra team | D-1 settles it, and G-2 records the answer. | `api.3` |

## Timeline

| Week | API lane | Web lane | Operator |
|---|---|---|---|
| 41 (Mon Oct 5) | C-5, B-1 | F-1 | G-2 |

## Guardrails

1. Proposed: A step that collects a sign-off is ticked only when the verification document names its reviewer, from F-5.

## Change log

- 2026-10-02: created by the checkpoint of 2026-10-02.
