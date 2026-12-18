# acme · Execution Plan (2026-10-09)

**Created:** 2026-10-09 · **Supersedes:** [2026-10-02-execution-plan.md](2026-10-02-execution-plan.md)
**Repo baselines:** `acme@df0cefc` (branch `main`)
**Companion docs:** [2026-10-09-progress.md](2026-10-09-progress.md) · [atlas.md](atlas.md) · [2026-09-25-milestones.md](2026-09-25-milestones.md)

## Operating model

Two build lanes and an operator. Prompts run in a session at the root of
the `acme` repository. Delegation guide: **🤖 delegate** (paste the prompt
into a new agent session, then check its *Validate* line) · **🤝
interactive** (run the prompt with a person present) · **👤 human-only** (a
person works from the briefing).

## Current state (delta since 10-02, in plan terms)

- **No phase closed.** 3 of 6 phases are done; `console.2` is in progress (context file, no verification doc); `main` has not moved.
- **M1 is red for the second checkpoint running, and M2 is red.** The re-baseline trigger fires: step M-1 hands off to `hsdd-milestone`.
- **Sync A was held on Mon Oct 5 and recorded nothing.** D-1 and D-2 are treated as open and the sync is held again on Mon Oct 12; step G-3 first finds out what was said.
- **C-5 has not run** and now stands in its third plan.
- **New findings:** `console.2` consumes contracts that do not exist (F-10), `ADR-003` does not exist (F-11), the `acme.web.console` plan is inconsistent (F-12), the seam extractor is missing for the as-built node (F-13), OQ2's landing artifact does not hold its decision (F-14).
- **Rates recalibrated:** API 0.25, Web 0.2 PE per manday.

## Ownership split

| | API lane | Web lane | Operator |
|---|---|---|---|
| **Nodes** | `acme.api` | `acme.web.console` | none |
| **Contracts (single-writer)** | `auth-token`, `session`, and `outlet-api` if D-3 gives it to the API lane | none | ADRs |
| **External tracks** | none | none | E-1 |

## Sync points

| Sync | When | Who | Agenda in one line |
|---|---|---|---|
| **Sync A** (gating, held again) | Mon Oct 12, 30 min | operator + both lanes | Choose the session region, split or keep `api.3`, settle the two missing contracts and ADR-003 |
| **Weekly** | Fri Oct 16 | everyone | Standing weekly |

## Plan graph

```mermaid
flowchart LR
    subgraph API["API lane"]
        C5["C-5 · reconcile session@v2"]
        C7["C-7 · seam extractor setup"]
        C9["C-9 · outlet-api and session contracts"]
        B1["B-1 · build api.3"]
    end
    subgraph Web["Web lane"]
        F1["F-1 · build console.2, then console.3"]
        C8["C-8 · fix the console plan"]
    end
    subgraph Op["Operator"]
        G3["G-3 · record what Sync A said"]
        M1["M-1 · re-baseline the milestones"]
        C11["C-11 · find OQ2's decision"]
        G2["G-2 · record D-1"]
        C10["C-10 · ADR-003"]
    end
    SA{{"Sync A · Mon Oct 12"}}
    C5 --> SA
    G3 --> SA
    SA --> G2
    SA --> C9
    SA --> C10
    SA --> B1
    C5 --> B1
```

The graph shows the plan ahead. F-1, C-7, C-8, C-11 and M-1 have no Depends entry, so they have no incoming edge.

## Sync A · Mon Oct 12, 30 min (gating, held again)

**Why it gates:** `api.3` waits on D-1 and D-2; C-9 and C-10 wait on D-3 and D-4. The 2026-10-02 plan held this sync on Mon Oct 5; nothing from it is on record.

### Entry

- [ ] C-5 done, so the session contract can be read as it will ship.
- [ ] G-3 done, so the room knows what the Oct 5 meeting said.
- [ ] Operator brings the infra team's two region options.

### Agenda

**D-1 · Which region hosts the sessions?** Live options: **(a)** eu-west,
**(b)** ap-southeast. **Lands in:** OQ1's row in `spec/acme.md`, and ADR-002.

**D-2 · Does api.3 split into two phases?** Live options: **(a)** keep it
whole, **(b)** split it. **Lands in:** the phase plan in `spec/acme.api.md`.

**D-3 · Who owns `outlet-api@v1`, and does `console.2` consume `session@v2`
in place of `session@v1`?** Live options: **(a)** the API lane writes
`outlet-api@v1` and the console specs move to `session@v2`, **(b)** an
external owner is named for `outlet-api@v1` (an `ext:` contract) and the
console specs move to `session@v2`, **(c)** `console.2` is re-scoped to
need neither contract. **Lands in:** `contract/outlet-api.md` (options a, b)
and the Consumes lines of the console specs.

**D-4 · Does `acme.web.console` get an ADR-003, or is the citation dropped?**
Live options: **(a)** write ADR-003, **(b)** drop it from `Governed by`.
**Lands in:** `adr/003-*.md` or `spec/acme.web.console.md`.

### Exit

- [ ] D-1 answered and recorded in `spec/acme.md` (G-2).
- [ ] D-2 answered and recorded in `spec/acme.api.md`.
- [ ] D-3 answered; the landing contract exists or the console specs are re-scoped (C-9).
- [ ] D-4 answered and recorded (C-10).

### Unblocks

- **API lane:** B-1 starts once D-1 and D-2 are on record; C-9 starts on D-3.
- **Web lane:** nothing new; F-1 does not wait on Sync A, but its review waits on C-9.
- **Operator:** G-2 and C-10 record the answers.

## Step tables

### C · repairs

| ID | Owner | Action | Depends | Finding | ☐ |
|---|---|---|---|---|---|
| C-5 | API 🤖 | Run reconcile so `session@v2` loses its provisional flag and the pending section drains. | none | F-4 | ☐ |
| C-7 | API 🤖 | Install the seam extractor, then run the as-built drift diff for `acme.ops`. | none | F-13 | ☐ |
| C-8 | Web 🤝 | Make the `acme.web.console` plan consistent: Tier column, `console.3` row, a valid tier, the repository's gate command. | none | F-12 | ☐ |
| C-9 | API 🤝 | Write `outlet-api@v1` and move the console specs to `session@v2`, as D-3 decides. | Sync A (D-3) | F-10 | ☐ |
| C-10 | operator 🤝 | Write ADR-003 or drop the citation, as D-4 decides. | Sync A (D-4) | F-11 | ☐ |
| C-11 | operator 👤 | Find where the soft-delete decision of OQ2 is recorded and point OQ2's row at it. | none | F-14 | ☐ |

### G · governance

| ID | Owner | Action | Depends | Finding | ☐ |
|---|---|---|---|---|---|
| G-2 | operator 🤝 | Record D-1's answer in OQ1 and ADR-002. | Sync A (D-1) | F-3 | ☐ |
| G-3 | operator 👤 | Find out what Sync A decided on Oct 5 and write it into OQ1, ADR-002 and the phase plan, or confirm it decided nothing. | none | F-8 | ☐ |

### M · milestones

| ID | Owner | Action | Depends | Finding | ☐ |
|---|---|---|---|---|---|
| M-1 | operator 🤝 | Re-baseline the milestone document, since M1 is red for the second checkpoint. | none | F-7 | ☐ |

### B / F · build lanes

| ID | Owner | Action | Depends | Finding | ☐ |
|---|---|---|---|---|---|
| B-1 | API | Build `api.3`. | Sync A (D-1, D-2), C-5 | none | ☐ |
| F-1 | Web | Finish `console.2`, then build `console.3`. | none | F-7, F-9 | ☐ |

### Waived or closed without a step

| Finding | Disposition |
|---|---|
| **F-6** | **Waived:** `spike/session-region` holds the region spike for Sync A; it is deleted once D-1 is answered (G-2). |
| **F-15** | **Waived:** `2026-09-25-milestones.md` is a historical document and is not rewritten; the milestone document that M-1 writes carries a `**Supersedes:**` line. |

Every other register row lands in a step: F-3 in G-2, F-4 in C-5, F-7 in M-1 and F-1, F-8 in G-3, F-9 in F-1, F-10 in C-9, F-11 in C-10, F-12 in C-8, F-13 in C-7, F-14 in C-11.

## Step details

### C-5 · drain the provisional flag 🤖 (API)

Third plan in which this step stands (09-18, 09-25, 10-02). Do it before Sync A.

**Prompt:**

```
In the acme repo, run hsdd-reconcile for session@v2 and report the phase ids it finalizes. Drain the pending section in hsdd/spec/acme.api.md.
```

*Validate:* `hsdd/contract/session.md` reads `phase_ids: final`, and `hsdd/spec/acme.api.md` has no `## Governance updates (pending reconcile)` section.

### C-7 · set up the seam extractor 🤖 (API)

**Prompt:**

```
In the acme repo, run hsdd-adopt's Setup so that hsdd/scripts/seams/ exists. Then run: node hsdd/scripts/seams/extract-seams.mjs diff hsdd/spec/acme.ops.md --root . and report each printed difference.
```

*Validate:* `hsdd/scripts/seams/extract-seams.mjs` exists, and the diff printed `nothing changed` or a list of differences that the report names.

### C-8 · make the console plan consistent 🤝 (Web)

**Prompt:**

```
/hsdd-phase-plan acme.web.console
```

Ask it to add the Tier column and the `console.3` row to the phase table, replace `Review tier: medium` with one of gate-only, spot-check or full-review, and set the default gate to `npm test`.

*Validate:* `hsdd/spec/acme.web.console.md` lists `console.1`, `console.2` and `console.3` in its table, and `grep -n "medium\|pnpm" hsdd/spec/acme.web.console.md` prints nothing.

### C-9 · write the missing contracts 🤝 (API)

**Prompt:**

```
/hsdd-contract outlet-api@v1
```

Use D-3's answer from Sync A (owner, interface), then ask `hsdd-spec` to move the Consumes lines of `acme.md`, `acme.web.md` and `acme.web.console.md` from `session@v1` to `session@v2`.

*Validate:* `hsdd/contract/INDEX.md` lists `outlet-api` (or D-3 chose option (c) and no console spec cites it), and `grep -rn "session@v1" hsdd/spec` prints nothing.

### C-10 · settle ADR-003 🤝 (operator)

**Prompt:**

```
/hsdd-adr ADR-003 for acme.web.console, as decided at Sync A (D-4)
```

If D-4 chose option (b), run `/hsdd-spec` to drop `[ADR-003]` from `Governed by` in `acme.web.console.md` instead.

*Validate:* `hsdd/adr/INDEX.md` lists ADR-003, or `grep -n ADR-003 hsdd/spec/acme.web.console.md` prints nothing.

### C-11 · find where OQ2's decision is recorded 👤 (operator)

**Why:** OQ2 says its decision landed in ADR-002, but that ADR covers the session store and says nothing about soft delete (F-14).

**Do:**

- [ ] Ask the people who closed OQ2 on 2026-09-01 where the decision is written.
- [ ] If it is written nowhere, write it as a decision in the node spec that owns outlets, or as an ADR through `hsdd-adr`.
- [ ] Point the OQ2 row in `hsdd/spec/acme.md` at the real landing artifact (through `hsdd-reconcile`).

**Done when:** the artifact OQ2's row names contains the soft-delete decision.

### G-2 · record the region decision 🤝 (operator)

**Prompt:**

```
Record D-1's answer from Sync A in the OQ1 row of spec/acme.md and in ADR-002.
```

*Validate:* OQ1 reads RESOLVED with the date of the answer, and `spike/session-region` is deleted.

### G-3 · find out what Sync A said 👤 (operator)

**Why:** Sync A was held on Mon Oct 5 and neither OQ1, ADR-002 nor the phase plan changed (F-8). A decision that is not minuted in its artifact does not exist.

**Do:**

- [ ] Ask both lane owners and the infra contact whether D-1 (region) or D-2 (split `api.3`) was answered on Oct 5.
- [ ] If either was answered, record it: OQ1's row in `hsdd/spec/acme.md` and ADR-002 for D-1, the phase plan in `hsdd/spec/acme.api.md` for D-2, through `hsdd-reconcile`.
- [ ] If neither was, say so in the Sync A section's Entry on Oct 12.

**Done when:** every question the Oct 5 meeting answered is in its artifact, or the lanes have confirmed that none was.

### M-1 · re-baseline the milestones 🤝 (operator)

M1 has been red at two consecutive checkpoints (2026-10-02, 2026-10-09), and M2 is red.

**Prompt:**

```
/hsdd-milestone re-baseline, using hsdd/management/2026-10-09-progress.md as Basis: calibrated rates API 0.25 and Web 0.2 PE per manday, console.2 in progress since Oct 5, api.3 contingent on OQ1.
```

*Validate:* a new `hsdd/management/*-milestones.md` exists whose `**Supersedes:**` names `2026-09-25-milestones.md` and whose `**Basis:**` names `2026-10-09-progress.md`.

### B-1 · build api.3 (API)

**Prompt:**

```
/hsdd-config acme.api.3 --method superpowers
```

Then build the phase from `hsdd-context/superpowers/acme.api.3.md`.

*Validate:* the verification doc for `acme.api.3` is on main.

### F-1 · build the outlet screens (Web)

**Prompt:**

```
/hsdd-config acme.web.console.2 --method superpowers
```

`console.2` is in progress: continue it from `hsdd-context/superpowers/acme.web.console.2.md`, then build `acme.web.console.3` the same way. The gate is `npm test`.

*Validate:* both verification docs are on main.

## External tracks

| Track | Owner | Status | What happens on answer | Gates |
|---|---|---|---|---|
| E-1 · session region | operator | open | D-1 settles it | `api.3` (OQ1) |

## Timeline

| Week | API lane | Web lane | Operator |
|---|---|---|---|
| **Week 4, Oct 12 to Oct 16** | C-5, C-7, then C-9 and B-1 once Sync A answers | F-1: `console.2` lands, C-8, `console.3` starts | G-3, Sync A, G-2, C-10, C-11, M-1 |
| **Week 5, Oct 19 to Oct 23** | B-1 lands about Tue Oct 20 | F-1: `console.3` lands about Mon Oct 19 | weekly |

The weeks follow the 2026-09-25 milestone document; M-1 re-dates them.

## Guardrails

1. A step's *Validate* line names a file or a command that a person can check (accepted at the weekly of Sep 25).
2. *Proposed:* a sync's decisions are written into their landing artifact on the day of the sync, or the sync is held again.
3. *Proposed:* a step that stands in a third consecutive plan goes to the operator as a named item on the next sync's Entry.

## Change log

- 2026-10-09, first publication.
