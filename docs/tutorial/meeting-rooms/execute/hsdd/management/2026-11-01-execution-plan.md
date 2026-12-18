# simple-login · Execution plan (2026-11-01)

- **Date:** 2026-11-01
- **Supersedes:** [2026-10-30-execution-plan.md](2026-10-30-execution-plan.md)
- **Repo baselines:**
  - `meeting-rooms@0a618de` (branch `checkpoint/2026-11-01`)
- **Companion docs:** [2026-11-01-progress.md](2026-11-01-progress.md) · [atlas.md](atlas.md)

## Legend

| Code | Name | Meaning | Defined in |
|---|---|---|---|
| C-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "C · governance repairs" |
| H-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "H · human steps" |
| I-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "I / M · follow-up work" |
| M-1 | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "I / M · follow-up work" |
| A-n | Decision | A question that a sync must answer. | The Agenda of its sync section below |
| E-n | External track | An answer that the project waits for from outside the team. | [External tracks](#external-tracks) below |
| F-n | Finding | A problem that the checkpoint found. | Findings register in [2026-11-01-progress.md](2026-11-01-progress.md) |
| OQn, OQ-Xn | Open question | A question that nobody has answered yet. | Open questions in the spec of its node, under `hsdd/spec/` |
| ADR-nnn | Architecture decision record | A decision that applies to several nodes. | `hsdd/adr/` |
| PE | Phase Equivalent | The size of one phase: about half a working day, with one review. | none, it is a unit |

How a step is run:

- 🤖 delegate: paste the prompt into a new agent session, then check its Validate line.
- 🤝 interactive: run the prompt with a person present. The person answers the agent's questions.
- 👤 human-only: a person does the work from the briefing. There is no prompt.

## Current state

- 21 of 21 phases are done.
- An unattended planning run took PRD v2 in through the 19 handoffs of the cross-node intake record [2026-10-31-intake-prd-simple-login-v2.md](2026-10-31-intake-prd-simple-login-v2.md), which amended ADR-001, added ADR-002 and a `stable` booking-api@v1, touched auth-api@v1 and profile-api@v2, and appended twelve phases; Claude took every human stop of the run, as the owner chose before it.
- The twelve PRD v2 phases were built and merged on 2026-11-01, the intake record is closed, and the root `npm test` is green from a fresh install at `0a618de`, which is `main`.
- The planning run absorbed C-2 (S03, DEC-022) and the contract half of C-3 (S06, DEC-056), and both were ticked in the previous plan on 2026-11-01.
- C-3's spec half carries forward as C-9, and C-1, C-4, H-1, H-2, I-1 and M-1 have not run and carry forward.
- Sync A has not met, so A-1 to A-5 are still open with their questions unchanged and their facts updated, and with the new A-6 to A-11 the sync grows to 60 minutes.

## Ownership split

| | Backend lane | Web lane | Owner |
|---|---|---|---|
| **Nodes** | `simple-login.backend` | `simple-login.web` | `simple-login`, `simple-login.integration` |
| **Contracts** | `auth-api@v1`, `profile-api@v1`, `profile-api@v2`, `booking-api@v1` | none | none |
| **External tracks** | none | none | E-1, and E-2 and E-3 if A-10 opens them |

## Sync points

| Sync | When | Who | Agenda |
|---|---|---|---|
| Sync A | Mon 2026-11-02 (proposed; the owner confirms the date), 60 min | owner, both developers | A-1 to A-5 from the 2026-10-30 plan, then PRD v2's proxy decisions, a rejected display rule, dropped Learnings, web follow-ups, upstream asks and the verification template (A-6 to A-11). |
| Weekly | Mondays from 2026-11-09 (proposed), after each Friday checkpoint | everyone | review of the newest plan |

## Plan graph

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart LR
    SA{"Sync A<br/>A-1 to A-11"}

    subgraph backend_lane ["Backend lane"]
        C5["C-5<br/>migrated consumers"]
        C1["C-1<br/>deprecate profile-api@v1"]
    end

    subgraph web_lane ["Web lane"]
        H2["H-2<br/>screen-reader check"]
    end

    subgraph owner_lane ["Owner"]
        LNK["C-4, C-8, C-9<br/>link fixes"]
        H56["H-5, H-6<br/>fresh clone, HSDD findings"]
        RAT["H-1, H-3, H-4<br/>ratify sign-offs and run review"]
        GOV["C-6, C-7<br/>governance edits"]
        I1["I-1<br/>follow-up intake"]
        M1["M-1<br/>milestone document"]
        H7["H-7<br/>template refresh"]
    end

    SA -- "A-1" --> C1
    C5 --> C1
    SA -- "A-2, A-6, A-7" --> RAT
    SA -- "A-6, A-8" --> GOV
    SA -- "A-3, A-8, A-9" --> I1
    H2 --> I1
    GOV -- "C-7" --> I1
    SA -- "A-4" --> M1
    RAT -- "H-1, H-3" --> M1
    SA -- "A-11" --> H7

    style backend_lane fill:none,stroke:#2563eb,stroke-dasharray: 5 5,stroke-width:2px,color:#2563eb
    style web_lane fill:none,stroke:#059669,stroke-dasharray: 5 5,stroke-width:2px,color:#059669
    style owner_lane fill:none,stroke:#7c3aed,stroke-dasharray: 5 5,stroke-width:2px,color:#7c3aed

    style SA fill:#fef3c7,stroke:#d97706,color:#1e293b
    style C5 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style C1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style H2 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style LNK fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style H56 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style RAT fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style GOV fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style I1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style M1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style H7 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
```

## Sync A · v1 sunset and sign-offs, Mon 2026-11-02 (gating)

### Entry

- [ ] H-2 is done.
- [ ] C-4 is done.
- [ ] C-5 is done.
- [ ] C-8 is done.
- [ ] C-9 is done.
- [ ] Everyone has read the findings register in [2026-11-01-progress.md](2026-11-01-progress.md) and the "Decisions to look at first" table in `hsdd/auto/report/2026-10-31-intake-prd-simple-login-v2.md`.

### Agenda

**A-1 · When does profile-api@v1 sunset?** (F-1)

- (a) Sunset on 2026-11-06, the next checkpoint, which then routes the retirement; C-5 moves the three migrated consumers to `former_consumers` before the sync, so a shipped phase named as a consumer no longer blocks the retirement.
- (b) A later date, kept open for a reader outside the tree; profile-api@v1 then keeps a false five-field guarantee on the books longer, for a reader the tree does not list (`external_consumers` is absent).

**Lands in:** `hsdd/contract/profile-api.md` (front matter `status`, `## Versioning`)

**A-2 · Are the nine owner-proxy sign-offs accepted as the owner's?** (F-2)

- (a) The owner ratifies all nine, the phases before PRD v2, as they stand, which costs minutes but accepts three waivers and fourteen dropped Learnings unseen.
- (b) The owner re-reviews the three full-review phases (`backend.2`, `web.3`, `integration.1`) in person and ratifies the six others, which spends human time where the tiers said review mattered.
- (c) The owner re-reviews all nine, at about one review sitting per phase.

**Lands in:** the `## Sign-off` of each of the nine verification docs (`hsdd/verify/simple-login.*.verification.md`), as a ratification or re-review line by the owner

**A-3 · Do the residual verification gaps get work?** (F-6, F-7)

- (a) Waive both, with reasons, in the next execution plan; an unheard expiry message then still fails AC-2.3 for a screen-reader user outright, and since PRD v2 the same pattern carries three more messages.
- (b) Route F-7, and F-6 for each message H-2 found unheard, through I-1; F-7's risk is a spacing-only edit to one constant, which the web gate's own tests would not catch either, and a phase that fixes it carries process artifacts that outweigh its few changed lines (1,400 lines of phase context per phase).
- (c) Route F-6 only where H-2 failed, and waive F-7.

**Lands in:** the intake record I-1 writes, or the next plan's waiver table

**A-4 · Does the delivered campaign get a milestone document?**

- (a) Run `hsdd-milestone` for the delivered scope, the PRD, update 1 and PRD v2 (21 phases), as every leaf-parent is phase-planned: it costs one run, its gates are all met when it is written, and stakeholders get an evidence-backed record that PRD v2 shipped, but its seal rests on the sign-offs, so it follows H-1 and H-3.
- (b) Skip this campaign and open the first milestone document with the next one, which leaves the delivery recorded only in progress reports.

**Lands in:** `hsdd/management/YYYY-MM-DD-milestones.md` under (a), or the next progress report's Milestone gate status under (b)

**A-5 · Accept or reject proposed guardrails.**

- (a) Accept a guardrail as worded; each of the proposed guardrails 1 to 6 is decided on its own, 1 to 3 from the 2026-10-30 plan and 4 to 6 from this plan.
- (b) Reject it.
- (c) Accept it with amended wording; for guardrail 1, estimates ran 1.96 times low over twelve phases, so its factor of 1.6 would have undercounted (progress report, Velocity).

**Lands in:** the next execution plan's Guardrails section

**A-6 · Are the twelve delegated PRD v2 sign-offs accepted as the owner's, and which dropped Learnings re-open?** (F-10, F-11, F-16)

- (a) Ratify all twelve as they stand and keep the Learnings dropped, which takes minutes but leaves D7 and the `DELETE` table describing a service that differs from the one shipped.
- (b) Ratify all twelve and re-open the Learnings where governance text now says less than the code: backend D7 (the bound of three attempts, READ COMMITTED), booking-api@v1's `DELETE` 400, the backend.6 and web.6 Verification lines, and web D1, D3, D4 and D10 (announcements, focus on a screen change, whose session a 401 ends); this costs one 🤝 session (C-6) and keeps the governance text true.
- (c) Re-review the eight full-review phases (`backend.6`, `backend.7`, `web.6` to `web.9`, `integration.3`, `integration.5`) in person, ratify the four others, and settle the Learnings in those sittings, which costs about eight review sittings and is the only option where a human reads the code.

**Lands in:** the `## Sign-off` of each of the twelve verification docs, as a ratification or re-review line by the owner, and the re-opened Learnings in the governance file each names, through C-6

**A-7 · Is the planning run's review sitting accepted as the owner's?** (F-13)

- (a) Ratify the proxy's 33 review lines over 231 decisions, which leaves an accepted ADR and two product limits that no human chose: ADR-002's acceptance though no human stated its decision (DEC-037), the 8-hour longest booking (DEC-046) and the 365-day horizon (DEC-047).
- (b) The owner reviews in person the nine decisions the report lists first (DEC-013, DEC-037, DEC-046, DEC-047, DEC-154, DEC-156, DEC-187, DEC-195, DEC-198) and ratifies the rest, which is about an hour and covers every decision a consumer or product can see.
- (c) Review all 33 in person; under (b) or (c), a reversal is a change request, since the code has shipped.

**Lands in:** `hsdd/judgement/decision-reviews.jsonl`, one line per decision reviewed, with the owner as reviewer

**A-8 · Which room-local range form stands?** (F-12)

- (a) Keep the shipped form, `(Wed 4 Nov 16:30 to Wed 4 Nov 17:30 in London)`, and the owner withdraws the proxy's disagree with DEC-032 with a review line, which costs nothing and keeps one rule for every time off its line's date.
- (b) The date once per range, `(Wed 4 Nov 16:30 to 17:30 in London)`: ADR-002 Decision 7 is amended (C-7), then a web change goes through I-1; it reads better on the one screen that shows room-local times, costs a small web phase (`formatRange` in `web/src/time/time.ts` and three pinned tests), and makes Decision 7 carry a second rule.

**Lands in:** ADR-002 and I-1's intake record under (b), `hsdd/judgement/decision-reviews.jsonl` under (a)

**A-9 · Which web follow-ups get a change request?** (F-15)

- (a) Route the items that Sync A keeps of these six through one intake (I-1), together with F-14's flaky test: (1) Rooms keeps its list after a refused booking; (2) a failed refetch after a 201 replaces `Booked.`; (3) an `unavailable` Book does not refetch the date; (4) focus falls to the page on every screen change; (5) Rooms has no retry; (6) three wireframe differences on Rooms (the date input's format, no indent, the message's place).
- (b) Waive all six, and I-1 carries F-14 and whatever A-3 and A-8 keep; of the six, only (1) is one a user meets without a network failure (a refused booking whose room still reads `(no bookings)`), (2) and (3) need a network failure in a one-second window, and (4) to (6) are polish on a one-laptop demo.

**Lands in:** the intake record I-1 writes, or the next plan's waiver table

**A-10 · Which upstream asks does the owner raise?** (F-13)

- (a) Raise both: E-2 asks RFC-001's authors for an amendment or a version-2 RFC, as RFC-001 still states version 1's in-memory, two-endpoint, no-database design (DEC-013) and the session answers its authors may revisit (DEC-018, DEC-019); E-3 asks product whether PRD v2 keeps the 3-second target, as PRD v2 Success dropped version 1's "Home in under 3 seconds", which integration.4 then removed from the AC-1.1 browser test (DEC-195).
- (b) Raise E-3 only, whose answer can put a check back in the browser suite, and record RFC-001 as overtaken in place (the root spec's Decisions already say so); E-2 changes no code and keeps a normative source consistent with the tree.
- (c) Neither, recorded with reasons.

**Lands in:** the next plan's External tracks

**A-11 · Is the tree's verification template refreshed?** (F-22)

- (a) Copy the bundled template over the tree's copy, verbatim (H-7): the tree's `hsdd/templates/verification.md` predates hsdd-config 0.11 and has no delegated Sign-off form, while the bundled copy gives `{person} | {agent} for {person} (delegated)` and the rule that a delegated sign-off names the person it answers to, so the next delegated sign-off says whom it answers to in the template's own words, and no written doc is touched.
- (b) Keep the tree's copy, so every phase's switch keeps reporting the difference; neither option fixes the em dash in the title, which both copies carry and H-6 reports upstream.

**Lands in:** `hsdd/templates/verification.md`

### Exit

- [ ] A-1 is decided and written in `hsdd/contract/profile-api.md`.
- [ ] A-2 is decided and written in the `## Sign-off` of each of the nine verification docs.
- [ ] A-3 is decided and written in I-1's intake record or the next plan's waiver table.
- [ ] A-4 is decided and written in a milestone document or the next progress report.
- [ ] A-5 is decided and written in the next plan's Guardrails.
- [ ] A-6 is decided and written in the `## Sign-off` of each of the twelve verification docs and the governance files C-6 edits.
- [ ] A-7 is decided and written in `hsdd/judgement/decision-reviews.jsonl`.
- [ ] A-8 is decided and written in ADR-002 and an intake record, or in `hsdd/judgement/decision-reviews.jsonl`.
- [ ] A-9 is decided and written in I-1's intake record or the next plan's waiver table.
- [ ] A-10 is decided and written in the next plan's External tracks.
- [ ] A-11 is decided and written in `hsdd/templates/verification.md`.

### Unblocks

- **Owner:** C-6, C-7, H-1, H-3, H-4 and H-7 can start.

## Step tables

### C · governance repairs

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| C-1 | Backend 🤖 | Move profile-api@v1 to `deprecated` with A-1's sunset date. | Sync A (A-1), C-5 | F-1 | ☐ |
| C-4 | Owner 🤖 | Link OQ1's row to external track E-1. | none | F-5 | ☐ |
| C-5 | Backend 🤖 | Move profile-api@v1's three migrated consumers to `former_consumers`. | none | F-18 | ☐ |
| C-6 | Owner 🤝 | Apply the Learnings that A-6 re-opens to the node plans and to booking-api@v1. | Sync A (A-6) | F-11 | ☐ |
| C-7 | Owner 🤖 | Amend ADR-002 Decision 7 for a same-date room-local range. | Sync A (A-8) | F-12 | ☐ |
| C-8 | Owner 🤖 | Link ADR-001 and `simple-login.integration` both ways. | none | F-19 | ☐ |
| C-9 | Owner 🤝 | Settle the Consumes lines of `web.3` and `web.4` against auth-api@v1's consumers. | none | F-4 | ☐ |

### H · human steps

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| H-1 | Owner 👤 | Ratify or re-review the nine proxy sign-offs as A-2 decides. | Sync A (A-2) | F-2 | ☐ |
| H-2 | Web 👤 | Listen with VoiceOver for the product's four kinds of message. | none | F-6 | ☐ |
| H-3 | Owner 👤 | Ratify or re-review the twelve delegated sign-offs as A-6 decides. | Sync A (A-6) | F-10, F-16 | ☐ |
| H-4 | Owner 👤 | Review the planning run's decisions in person as A-7 decides. | Sync A (A-7) | F-13 | ☐ |
| H-5 | Owner 👤 | Run the deferred fresh-clone, time-zone and September checks. | none | F-17 | ☐ |
| H-6 | Owner 👤 | Report the HSDD findings upstream and recover the three named only by title. | none | F-22 | ☐ |
| H-7 | Owner 👤 | Copy the bundled verification template over the tree's copy. | Sync A (A-11) | F-22 | ☐ |

### I / M · follow-up work

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| I-1 | Owner 🤖 | Route the flaky test and the follow-ups Sync A keeps through one intake. | Sync A (A-3, A-8, A-9), H-2, C-7 | F-6, F-7, F-12, F-14, F-15 | ☐ |
| M-1 | Owner 🤖 | Generate the milestone document of the delivered campaign. | Sync A (A-4), H-1, H-3 | none | ☐ |

### Waived

| Finding | Reason |
|---|---|
| F-3 | **Closed:** ADR-001's `affects` names `simple-login` since S03 (`b304ae8`, DEC-022). |
| F-8 | Waived on 2026-10-30 and unchanged: two signed docs cite tutorial screenshots outside the project, and the gate evidence is `npm test`. |
| F-20 | `e84ae36` copied the project in from the tutorial's `execute/` at `885c906`, so the 2026-10-30 baselines, the branch `feat/tutorial-update` and the per-phase history of the nine earlier phases exist only in that source repository, while their tests run inside the green root `npm test` and the history from `e84ae36` on has one merge commit per phase. |
| F-21 | Each contract that PRD v2 touched or drafted cites the intake record in its `## Versioning`, so nothing is lost, and the gap is `hsdd-auto`'s, which H-6 reports upstream unless it is fixed there. |

## Step details

### C-1 · deprecate profile-api@v1 🤖 (Backend)

**Prompt:**

```
/hsdd-contract deprecate profile-api@v1 with sunset date {A-1's date from Sync A} per hsdd/management/2026-11-01-execution-plan.md (C-1, finding F-1). Every v1 consumer has a v2 phase with its verification doc on main (simple-login.web.4 replaces web.1 and web.3; simple-login.integration.2 replaces integration.1), C-5 has moved those three to former_consumers, and the producer has served profile-api@v2 only since simple-login.backend.3; its newest producing phase, simple-login.backend.4, produces v2 only. Set status: deprecated, record the sunset date and the reason in ## Versioning, keep the schema and fixtures, and regenerate the registry. Do not retire v1 in this run.
```

**Validate:** `hsdd/contract/profile-api.md` reads `status: deprecated` and its `## Versioning` names the sunset date, `hsdd/contract/INDEX.md` shows v1 as `deprecated`, and root `npm test` is still green.

### C-4 · link OQ1 to E-1 🤖 (Owner)

**Prompt:**

```
/hsdd-reconcile link OQ1 to its external track per hsdd/management/2026-11-01-execution-plan.md (C-4, finding F-5). OQ1 in hsdd/spec/simple-login.md waits on "ext: product"; hsdd/conventions.md says to link the execution plan's E-track where one exists, and this plan carries E-1 for OQ1. Add the E-1 link, with this plan's filename, to OQ1's Waits on cell. Its status stays OPEN; nothing else changes.
```

**Validate:** OQ1's row in `hsdd/spec/simple-login.md` names `E-1` and `2026-11-01-execution-plan.md`, and still reads `OPEN`.

### C-5 · move profile-api@v1's migrated consumers 🤖 (Backend)

**Prompt:**

```
/hsdd-reconcile move the migrated consumers of profile-api@v1 per hsdd/management/2026-11-01-execution-plan.md (C-5, finding F-18). simple-login.web.1 and simple-login.web.3 migrated to profile-api@v2 in simple-login.web.4, and simple-login.integration.1 in simple-login.integration.2, each with its verification doc on main. Move those three phase ids from consumers to former_consumers in hsdd/contract/profile-api.md, creating the key, and delete none. Leave status as it is: the deprecation is C-1, after Sync A's A-1. Regenerate the registry.
```

**Validate:** `hsdd/contract/profile-api.md` front matter has `former_consumers` naming `simple-login.web.1`, `simple-login.web.3` and `simple-login.integration.1`, its `consumers` names none of them, `status` still reads `stable`, and the profile-api v1 row of `hsdd/contract/INDEX.md` matches.

### C-6 · apply the re-opened Learnings 🤝 (Owner)

**When:** A-6 re-opens Learnings, and each prompt runs only for the Learnings that A-6 re-opened.

**Prompt:**

```
/hsdd-phase-plan simple-login.backend and simple-login.web: apply the verification-doc Learnings that Sync A's A-6 re-opened, per hsdd/management/2026-11-01-execution-plan.md (C-6, finding F-11): {the re-opened Learnings, by doc and line}. Candidates: backend D7 states that a 23P01 or 40P01 reaching the store is answered "never by a 5xx", but the store (simple-login.backend.6) makes at most 3 attempts under the room's lock, then throws, and pins READ COMMITTED, which D7 does not name (hsdd/verify/simple-login.backend.6.verification.md, Learnings 1 and 3); the simple-login.backend.6 Verification line checks the race window for "deadlock detected" only, where the doc counted every ERROR line (Learning 4); the simple-login.web.6 Verification line says nothing outside web/src/time/ calls Intl.DateTimeFormat, which a shipped test file does (web.6 L1, L2); web D1 (a 401 ends only the session whose token received it), D3 or D10 (how a message is announced, role alert or status) and D4 (where focus goes on a screen change) per hsdd/verify/simple-login.web.7.verification.md and simple-login.web.8.verification.md Learnings. Record what the shipped code does; propose a code change only where I ask for one, and hand it to I-1, not to this session. Leave shipped phases' Scope text as written and note any change beside it.
/hsdd-contract amend booking-api@v1 per hsdd/management/2026-11-01-execution-plan.md (C-6, finding F-11), only if Sync A's A-6 re-opened it: the DELETE /api/bookings/{id} table has no 400 row, while the service (simple-login.backend.7) answers 400 VALIDATION_FAILED to a DELETE whose body Fastify refuses, which only a body over 1 MiB reaches (hsdd/verify/simple-login.backend.7.verification.md, Learning 1). Classify the change against booking-api@v1's Versioning, ask me before anything other than a compatible clarification, keep the schema and fixtures valid, and regenerate the registry.
```

**Validate:** each Learning A-6 re-opened has a matching edit in the file it names (`git log -p` on `hsdd/spec/simple-login.backend.md`, `hsdd/spec/simple-login.web.md` or `hsdd/contract/booking-api.md` shows it), the edits cite this step, and root `npm test` is still green.

### C-7 · amend ADR-002 Decision 7 🤖 (Owner)

**When:** A-8 chooses (b); under (a), I-1 does not wait on C-7.

**Prompt:**

```
/hsdd-adr amend ADR-002 per hsdd/management/2026-11-01-execution-plan.md (C-7, finding F-12, Sync A's A-8 option (b)). Decision 7's first bullet gives every time off its line's date its own date, so on the Rooms screen a room-local range whose two ends fall on the same other date repeats it: "(Wed 4 Nov 16:30 to Wed 4 Nov 17:30 in London)", which simple-login.web.8 shipped. The owner's review of DEC-032 (hsdd/judgement/decision-reviews.jsonl) chose: a range whose two ends fall on the same other date shows that date once, "(Wed 4 Nov 16:30 to 17:30 in London)". State that rule with its example, as an amendment if the decision is kept, a superseding ADR if you judge it changed, and regenerate the registry. The web change goes through I-1, not this session.
```

**Validate:** `hsdd/adr/002-time-model.md` Decision 7 states the once-per-range rule with that example and its `## Amendments` has a dated line citing this step, or a superseding ADR exists and `hsdd/adr/INDEX.md` lists it.

### C-8 · link ADR-001 and the integration node 🤖 (Owner)

**Prompt:**

```
/hsdd-adr ADR-001: add simple-login.integration to affects, per hsdd/management/2026-11-01-execution-plan.md (C-8, finding F-19). The node's Overview and simple-login.integration.3's Scope (f) rest on ADR-001's in-memory sessions (a restart of the service ends every token, auth-api@v1 G3), and integration.3's Success test asserts it, but the node's Governed by lists only ADR-002 and ADR-001's affects omits the node. Add the node to affects and ADR-001 to its Governed by, in hsdd/spec/simple-login.integration.md and in its embedded summary in hsdd/spec/simple-login.md, as your bidirectional-link rule says; leave the shipped phases' lines as written. This is a link fix; the decision does not change. Regenerate the registry.
```

**Validate:** the `affects` line of `hsdd/adr/001-session-tokens.md` names `simple-login.integration`, the node's `Governed by` in both spec files names ADR-001, and the ADR-001 row of `hsdd/adr/INDEX.md` matches.

### C-9 · the Consumes lines of web.3 and web.4 🤝 (Owner)

**Prompt:**

```
/hsdd-reconcile align the plans after the contract moved, per hsdd/management/2026-11-01-execution-plan.md (C-9, finding F-4). Since 2026-10-31 (S06, DEC-056, the 2026-10-30 plan's C-3) auth-api@v1's consumers names simple-login.web.3 and simple-login.web.4, whose App tests read its login-success fixture (web/src/App.test.tsx), but their Consumes lines in hsdd/spec/simple-login.web.md name only profile-api@v1 and profile-api@v2. Ask me whether the two shipped phases' Consumes lines gain auth-api@v1 or stay as written with a note in the node's plan; apply my answer and nothing else.
```

**Validate:** the two Consumes lines in `hsdd/spec/simple-login.web.md` name `auth-api@v1`, or a dated note beside them says why they do not, and no other line changed.

### H-1 · ratify or re-review the nine pre-PRD-v2 sign-offs 👤 (Owner)

**Why:** The nine phases before PRD v2 are signed by an owner proxy, so their evidence chain stops at an agent, and three waivers and fourteen dropped Learnings were decided without the owner. (F-2)

**Do:**

- [ ] Take A-2's answer from Sync A.
- [ ] Under (b) or (c), for each phase in scope: read the phase's diff, run `npm test` from the project root, then add your own line under `## Sign-off` in its `hsdd/verify/simple-login.{phase}.verification.md`.
- [ ] Under (a), and for the phases (b) leaves out, append `- Ratified by Purbo Mohamad, {date}` under `## Sign-off` in each remaining doc.
- [ ] Confirm or reverse the three proxy waivers: the screen-reader pass in `simple-login.web.2.verification.md` and `simple-login.web.3.verification.md` (take H-2's result into account), and the `cancelled`-flag test in `simple-login.web.3.verification.md`.
- [ ] Commit the edits on a branch and merge it to `main`.

**Done when:** each of the nine verification docs carries a ratification or re-review line by the owner on `main`.

### H-2 · hear the product's messages with VoiceOver 👤 (Web)

**Why:** Every message the product announces mounts with its content in a `role="alert"` or `role="status"` element, which screen readers often skip, and no one has listened. The Login check was waived twice in 2026-10, and the three PRD v2 messages were waived again on 2026-11-01. (F-6)

**Do:**

- [ ] Check that nothing listens on 3000 or 5173 (`lsof -nP -iTCP:3000 -iTCP:5173 -sTCP:LISTEN`), then run `npm run dev` from the project root (it starts PostgreSQL first).
- [ ] Open `http://localhost:5173` in Chrome with VoiceOver on (Cmd-F5).
- [ ] Login: sign in as `ayu` / `sunset-42` (a wrong password); listen for "Incorrect username or password."
- [ ] Sign in as `ayu` / `sunrise-42`. Stop `npm run dev` with Ctrl-C, start it again (a restart signs everyone out, ADR-001), reload the tab, and listen for "Your session has expired. Please sign in again."
- [ ] Book: sign in as `budi` / `harbor-17`, press `Book a room`, book a free quarter hour later today, and listen for "Booked."; book the same time again and listen for the overlap message.
- [ ] Rooms' status line: run `npm --prefix backend run db:down`, change the date on Rooms, and listen for the message that replaces the list; run `npm --prefix backend run db:up` after.
- [ ] Home's Cancel notice: open Home in two tabs, cancel the booking in the first, press Cancel on it in the second, and listen for "That booking was already cancelled."
- [ ] Stop `npm run dev` and check that both ports are free again.
- [ ] Append the result to this plan's `## Change log`, one entry per message (for example `- 2026-11-02: H-2: Booked. heard; expiry message not heard`), then tick Sync A's first Entry box.

**Done when:** the change log carries a heard-or-not result for each of the six messages above.

### H-3 · ratify or re-review the twelve delegated sign-offs 👤 (Owner)

**Why:** Each PRD v2 phase was signed by Claude for the owner, and the proxy took ten waivers and dropped 53 Learnings, two of which it called owner decisions. Two docs leave Outstanding items without a disposition. (F-10, F-16)

**Do:**

- [ ] Take A-6's answer from Sync A.
- [ ] Under (c), for each full-review phase (`backend.6`, `backend.7`, `web.6`, `web.7`, `web.8`, `web.9`, `integration.3`, `integration.5`): read the phase's merge diff (`git diff {merge}^1 {merge}`; the merges are listed in `git log --first-parent main`), run `npm test`, and add your own line under `## Sign-off` in its `hsdd/verify/simple-login.{phase}.verification.md`.
- [ ] Under (a) or (b), and for the four phases (c) leaves out, append `- Ratified by Purbo Mohamad, {date}` under `## Sign-off` in each remaining doc.
- [ ] Confirm or reverse the ten waivers: backend.4 (the `docker compose` plugin branch), backend.6 (the retry bound), web.7 (the wireframe's indent), web.8 (Safari, Firefox, screen reader), web.9 (iOS zoom, screen reader, Safari and Firefox focus), integration.4 (VoiceOver, the laptop's zone), integration.5 (the clock-change skip branch).
- [ ] Give a disposition to each Outstanding item that has none: in `simple-login.integration.3.verification.md` the service's inherited zone and whether the twenty requests overlap inside the service; in `simple-login.integration.5.verification.md` Outstanding 2 (the flaky test, routed to I-1).
- [ ] Under (b), write the list of re-opened Learnings into this plan's change log for C-6.
- [ ] Commit the edits on a branch and merge it to `main`.

**Done when:** each of the twelve verification docs carries a ratification or re-review line by the owner on `main`, and the three Outstanding items each have a disposition.

### H-4 · review the planning run's decisions 👤 (Owner)

**Why:** The run that planned PRD v2 recorded 231 decisions and only the proxy reviewed them, so an accepted ADR and two product limits rest on no human's choice. (F-13)

**Do:**

- [ ] Take A-7's answer from Sync A.
- [ ] Read `hsdd/auto/report/2026-10-31-intake-prd-simple-login-v2.md`: "Decisions to look at first", "Upstream" and "Assumptions about the owner's intent".
- [ ] For each decision in A-7's scope, read its entry in `hsdd/judgement/decisions.jsonl` and append one line to `hsdd/judgement/decision-reviews.jsonl` with yourself as reviewer (`agree` or `disagree`, a reason, and for a disagree your preferred answer and its impact), as the report's "How to review" says.
- [ ] For DEC-032, write A-8's answer.
- [ ] For each disagree that changes shipped behavior or a governance file, add a line to this plan's change log naming it, for I-1 or the next checkpoint.
- [ ] Commit on a branch and merge it to `main`.

**Done when:** `hsdd/judgement/decision-reviews.jsonl` on `main` carries a line with the owner as reviewer for each decision in A-7's scope.

### H-5 · the deferred fresh-clone, time-zone and September checks 👤 (Owner)

**Why:** Three docs deferred the fresh-clone check and one the laptop's zone change to a run outside the tree, and web.6's September check was marked verified on other months. The fresh install of 2026-11-01 covered only part of the fresh-clone check. (F-17)

**Do:**

- [ ] Stop `npm run dev` if it runs, and run `colima stop`.
- [ ] Clone the repository's `main` into an empty directory and `cd` into it.
- [ ] Run `colima start`, `npm run install:all`, then `npm test`: exit 0, with backend 299, replay 46, web 387 and the build, runner 3, browser 85 as at `0a618de` (or the counts of a later `main`).
- [ ] Set macOS's time zone to one that is neither account's (System Settings, General, Date & Time; for example Los Angeles), run `npm test` again, then `npm run dev`, sign in as `budi`, and check that Home's booking times match those before the change; restore the zone.
- [ ] In Chrome, as `budi`, book a room on a September date within 365 days (for example 2027-09-15), then on Home check the booking line's date against `node -e "console.log(new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date('2027-09-15')))"`.
- [ ] Append the three results to this plan's change log.

**Done when:** the change log carries the fresh-clone gate result, the zone-change comparison and the September date as Chrome shows it beside Node's.

### H-6 · report the HSDD findings 👤 (Owner)

**Why:** The PRD v2 build carried findings about HSDD itself to the checkpoint of 2026-11-01, and three exist only as titles in sign-offs. (F-22)

**Do:**

- [ ] In the HSDD repository, outside this tree, record: the em dash in the bundled verification template's title line; phase contexts that link no input document, so PRD v2's Screens wireframe reached no web phase (web.7, web.8, integration.5); deferred Outstanding items that never reach the receiving phase's context (integration.4); and, unless already fixed there, hsdd-auto's `## Produced` naming no contract for this intake (F-21).
- [ ] From the build run's own report or session, recover the three findings named only by title: "hsdd-config rule disagreement" (`simple-login.backend.6.verification.md` Sign-off), "Gate-backtick" (`simple-login.backend.7.verification.md` Sign-off), "plan-header" (`simple-login.integration.3.verification.md` Sign-off); record each upstream, or note it as lost.
- [ ] Append one line to this plan's change log naming where each finding went.

**Done when:** the change log line names, for each finding above, where it was recorded or that it was lost.

### H-7 · refresh the verification template 👤 (Owner)

**When:** A-11 chooses (a).

**Why:** The tree's template has no delegated sign-off form, so twelve delegated sign-offs were written against a template that does not describe them. (F-22)

**Do:**

- [ ] Copy `.claude/skills/hsdd-config/templates/verification.md` over `hsdd/templates/verification.md` with `cp`, never retyped; written verification docs are not touched.
- [ ] Commit on a branch and merge it to `main`.

**Done when:** `diff .claude/skills/hsdd-config/templates/verification.md hsdd/templates/verification.md` prints nothing on `main`.

### I-1 · route the follow-ups through one intake 🤖 (Owner)

**Prompt:**

```
/hsdd-intake follow-ups from hsdd/management/2026-11-01-execution-plan.md (I-1). Authority: a ticket raised by the 2026-11-01 checkpoint and Sync A's answers to A-3, A-8 and A-9: {the kept items}. Always included (F-14): web/src/App.test.tsx "checks a stored session and shows Home (AC-2.2)" saw 1 authorization header where it expected 2 in simple-login.integration.5's first gate attempt and passed in every gate since; the root npm test can fail on it. Candidates, only where Sync A kept them: F-7, the two AC-1.2 tests in e2e/login.spec.ts match "Incorrect username or password." with Playwright's exact: true, which collapses whitespace; F-6, each message H-2 found unheard ({H-2's result}); F-12 under A-8 (b), Rooms shows a room-local range's date once when both ends fall on the same other date, per ADR-002 Decision 7 as C-7 amended it (formatRange in web/src/time/time.ts and the tests that pin the old form); F-15 items A-9 kept: Rooms reloads the date after a refused booking, Booked. stays after a failed refetch, an unavailable Book refetches the date, focus after a screen change, a retry on Rooms, the wireframe differences.
```

**Validate:** a new `hsdd/management/*-intake-*.md` record exists with its class and handoff prompts, cites this plan, and includes F-14, alone if Sync A kept nothing beyond it.

### M-1 · generate the milestone document 🤖 (Owner)

**When:** A-4 chooses (a).

**Prompt:**

```
/hsdd-milestone generate the milestone document for the simple-login campaign (the PRD, update 1 and PRD v2, 21 phases) with hsdd/management/2026-11-01-progress.md as its Basis, per hsdd/management/2026-11-01-execution-plan.md (M-1, Sync A's A-4).
```

**Validate:** `hsdd/management/YYYY-MM-DD-milestones.md` exists, and its `**Basis:**` line names `2026-11-01-progress.md`.

## External tracks

| Track | Owner | Status | Waits on | When the answer arrives | Phases waiting |
|---|---|---|---|---|---|
| E-1 | owner | open since 2026-10-29, not yet asked; PRD v2 keeps delivery on the laptop | OQ1, product | The answer (one origin behind a reverse proxy, or two origins with CORS) enters the tree as a change request and opens the deployment campaign that is the first whose gate can include launch. | none |
| E-2 | owner | proposed; opens on A-10 (a) | RFC-001's authors | An amended RFC-001, or an RFC for version 2, replaces the statements the root spec's Decisions record as overtaken (DEC-013, DEC-018, DEC-019). | none |
| E-3 | owner | proposed; opens on A-10 (a) or (b) | product | If product restores "Home in under 3 seconds" to PRD v2 Success, a change request puts the check back in the AC-1.1 browser test (DEC-195). | none |

## Timeline

| Week | Backend lane | Web lane | Owner |
|---|---|---|---|
| 2 (Mon 2026-11-02) | C-5, C-1 | H-2 | C-4, C-8, C-9, H-5 and H-6 before Sync A; H-1, H-3, H-4, C-6, C-7, H-7, I-1 and M-1 after it |

## Guardrails

1. Proposed: A size estimate counts the tests that a test-first phase will write, and until a checkpoint recalibrates, a source-only estimate is multiplied by 1.6, from the 2026-10-30 progress report's Velocity, where four of nine phases passed the ~400-line PE ceiling and estimates ran 1.64 times low.
2. Proposed: A browser assertion for a criterion that says "exactly" matches the whole raw text with an anchored pattern, never with Playwright's `exact: true`, which normalizes whitespace, from integration.2's review finding and from F-7, the same gap in AC-1.2.
3. Proposed: A producer phase that turns the root gate red by design names, in its plan, the consumer phases that turn it green, and they land in the same window, from backend.3, which left `npm test` red from 13:16 to 13:39 on 2026-10-30 in a window that both plans named, so nobody mistook it for a regression.
4. Proposed: A sign-off that changes a Learning's disposition rewrites that Learning's own disposition, so the doc states one, from F-11, where 21 Learnings read `spec-updated` while their sign-offs dropped them and no governance file changed.
5. Proposed: A review that disagrees with a decision lands, before the next phase that implements the decision starts, as an amendment to the decision's artifact or as a withdrawn review line, from F-12, where the proxy rejected DEC-032's repeated date at 01:56 on 2026-11-01 and web.8 shipped it at 04:53.
6. Proposed: An Outstanding item is deferred only to a phase id or to a step of the current execution plan, and a deferral to anything else is a waiver and says so, from F-17, where three verification docs deferred the fresh-clone check to "the tutorial's fresh-clone run", which nothing in the tree tracks.

## Change log

- 2026-11-01: created by the checkpoint of 2026-11-01.
