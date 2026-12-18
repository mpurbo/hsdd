# simple-login · Execution plan (2026-11-08)

- **Date:** 2026-11-08
- **Supersedes:** [2026-11-01-execution-plan.md](2026-11-01-execution-plan.md)
- **Repo baselines:**
  - `meeting-rooms@a029273` (branch `main`)
- **Companion docs:** [2026-11-08-progress.md](2026-11-08-progress.md) · [atlas.md](atlas.md)

## Legend

| Code | Name | Meaning | Defined in |
|---|---|---|---|
| C-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "C · governance repairs" |
| H-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "H · human steps" |
| I-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "I and M · follow-up work" |
| M-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "I and M · follow-up work" |
| A-n | Decision | A question that a sync must answer. | The Agenda of its sync section below |
| E-n | External track | An answer that the project waits for from outside the team. | [External tracks](#external-tracks) below |
| F-n | Finding | A problem that the checkpoint found. | Findings register in [2026-11-08-progress.md](2026-11-08-progress.md) |
| OQn, OQ-Xn | Open question | A question that nobody has answered yet. | Open questions in the spec of its node, `hsdd/spec/simple-login.md` |
| ADR-nnn | Architecture decision record | A decision that applies to several nodes. | `hsdd/adr/` |
| PE | Phase Equivalent | The size of one phase: about half a working day, with one review. | none, it is a unit |

How a step is run:

- 🤖 delegate: paste the prompt into a new agent session, then check its Validate line.
- 🤝 interactive: run the prompt with a person present. The person answers the agent's questions.
- 👤 human-only: a person does the work from the briefing. There is no prompt.

## Current state

- 21 of 21 phases are done.
- None of the 18 steps of the 2026-11-01 plan ran, and no record of Sync A's decisions exists, so all 18 steps and decisions A-1 to A-11 carry forward under their IDs.
- Sync A moves from 2026-11-02 to Monday 2026-11-16, so that the seven steps that depend on nothing can finish before it; the new step H-8 confirms the date.
- A-1's option (a) named the sunset date 2026-11-06, which has passed, so it now names 2026-11-20.
- The atlas script warned about two `### Decisions` headings in the node plans, which is the new step C-10.
- The guardrails stay proposals, and guardrail 7 is new.

## Ownership split

| | Backend lane | Web lane | Owner |
|---|---|---|---|
| **Nodes** | `simple-login.backend` | `simple-login.web` | `simple-login`, `simple-login.integration` |
| **Contracts** | `auth-api@v1`, `profile-api@v1`, `profile-api@v2`, `booking-api@v1` | none | none |
| **External tracks** | none | none | E-1; E-2 and E-3 if A-10 opens them |

## Sync points

| Sync | When | Who | Agenda |
|---|---|---|---|
| Sync A | Mon 2026-11-16, 60 min | owner, both developers | The decisions A-1 to A-11 that the 2026-11-01 plan queued and nobody has answered. |
| Weekly | Monday | everyone | review of the newest plan |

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
        LNK["C-4, C-8, C-9, C-10<br/>link and heading fixes"]
        H568["H-5, H-6, H-8<br/>fresh clone, HSDD findings, Sync A date"]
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
    style H568 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style RAT fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style GOV fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style I1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style M1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style H7 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
```

## Sync A · decisions of the 2026-11-01 plan, 2026-11-16 (gating)

### Entry

- [ ] C-4 is done.
- [ ] C-5 is done.
- [ ] C-8 is done.
- [ ] C-9 is done.
- [ ] C-10 is done.
- [ ] H-2 is done, and its result is in this plan's change log.
- [ ] H-8 is done.
- [ ] Everyone has read the findings register in [2026-11-08-progress.md](2026-11-08-progress.md) and the table "Decisions to look at first" in `hsdd/auto/report/2026-10-31-intake-prd-simple-login-v2.md`.

### Agenda

**A-1 · When does profile-api@v1 sunset, now that every consumer has migrated and the producer serves v2 only? (F-1)**

- (a) Sunset on 2026-11-20, the checkpoint after this sync, which then routes the retirement.
- (b) Sunset on a later date, kept open for a reader outside the tree; v1 keeps a false guarantee longer, for a reader that `external_consumers` does not list.

**Lands in:** `hsdd/contract/profile-api.md`, in `status` and `## Versioning`.

**A-2 · Does the owner accept the nine proxy sign-offs before PRD v2 as the owner's? (F-2)**

- (a) Ratify all nine as they stand; this takes minutes and accepts three waivers and fourteen dropped Learnings unseen.
- (b) Re-review the three full-review phases (`simple-login.backend.2`, `simple-login.web.3`, `simple-login.integration.1`) in person and ratify the six others.
- (c) Re-review all nine in person, at about one review sitting each.

**Lands in:** the `## Sign-off` of each of the nine verification documents.

**A-3 · Do the residual verification gaps get work? (F-6, F-7)**

- (a) Waive both with reasons in the next plan; F-7 is a spacing-only risk, and F-6 spans four messages that nobody has heard.
- (b) Route F-7, and F-6 for each message that H-2 found unheard, through I-1.
- (c) Route F-6 only where H-2 failed, and waive F-7.

**Lands in:** the intake record that I-1 writes, or the waiver table of the next plan.

**A-4 · Does the delivered campaign get a milestone document? (none)**

- (a) Run M-1 for the 21 delivered phases; its gates are met at generation, and a later checkpoint seals it, so it follows H-1 and H-3.
- (b) Skip this campaign and open the first milestone document with the next one; the delivery stays recorded in progress reports only.

**Lands in:** `hsdd/management/` as a milestone document, or the next progress report's milestone section under (b).

**A-5 · Which of the proposed guardrails 1 to 7 does the project accept? (F-23)**

- (a) Accept all seven as written; guardrail 1's factor of 1.6 is below the 2.0 that twelve phases measured.
- (b) Accept some and reject the others.
- (c) Accept with amended wording, for example guardrail 1 at a factor of 2.0.

**Lands in:** the Guardrails section of the next plan.

**A-6 · Does the owner accept the twelve delegated sign-offs of PRD v2, and which dropped Learnings re-open? (F-10, F-11, F-16)**

- (a) Ratify all twelve as they stand and keep the Learnings dropped; backend D7 and the `DELETE` table keep describing a different service.
- (b) Ratify all twelve and re-open the Learnings where governance text says less than the code: backend D7, the `DELETE` 400 of booking-api@v1, the Verification lines of `simple-login.backend.6` and `simple-login.web.6`, and web D1, D3, D4 and D10.
- (c) Re-review the eight full-review phases in person, ratify the four others, and settle the Learnings in those sittings.

**Lands in:** the `## Sign-off` of each of the twelve verification documents, and the governance files that C-6 edits.

**A-7 · Does the owner accept the planning run's 33 review lines? (F-13)**

- (a) Ratify the 33 lines, which leaves an accepted ADR and two product limits that no human chose.
- (b) Review the nine decisions that the report lists first (DEC-013, DEC-037, DEC-046, DEC-047, DEC-154, DEC-156, DEC-187, DEC-195, DEC-198) in person and ratify the rest, in about an hour.
- (c) Review all 33 in person; a reversal under (b) or (c) is a change request through `hsdd-intake`, since the code has shipped.

**Lands in:** `hsdd/judgement/decision-reviews.jsonl`, one line per decision with the owner as reviewer.

**A-8 · Which form of a room-local range stands when both ends fall on the same other date? (F-12)**

- (a) Keep the shipped form `(Wed 4 Nov 16:30 to Wed 4 Nov 17:30 in London)`, and the owner withdraws the disagreeing review line.
- (b) Show the date once, `(Wed 4 Nov 16:30 to 17:30 in London)`; C-7 amends ADR-002 Decision 7 and I-1 routes a small web change.

**Lands in:** `hsdd/judgement/decision-reviews.jsonl` under (a), and ADR-002 with an intake record under (b).

**A-9 · Which of the six web follow-ups get a change request? (F-15)**

- (a) Route the kept items through I-1 together with F-14's flaky test; the refused-booking list is the only item that a user meets without a network failure.
- (b) Waive all six, and let I-1 carry F-14 and whatever A-3 and A-8 keep.

**Lands in:** the intake record that I-1 writes, or the waiver table of the next plan.

**A-10 · Which upstream asks does the owner raise? (F-13)**

- (a) Raise both: E-2 asks the authors of RFC-001 for an amendment, and E-3 asks product whether PRD v2 keeps the 3-second target.
- (b) Raise E-3 only, and record RFC-001 as overtaken, as the root spec's Decisions already say.
- (c) Raise neither, with reasons recorded.

**Lands in:** the External tracks of the next plan.

**A-11 · Is the tree's verification template refreshed with the delegated sign-off form? (F-22)**

- (a) Copy the bundled template over the tree's copy verbatim in H-7; no written document changes.
- (b) Keep the tree's copy, and every phase switch keeps reporting the difference.

**Lands in:** `hsdd/templates/verification.md`.

### Exit

- [ ] A-1 is decided and written in `hsdd/contract/profile-api.md`.
- [ ] A-2 is decided and written in the `## Sign-off` of each of the nine verification documents.
- [ ] A-3 is decided and written in I-1's intake record or the next plan's waiver table.
- [ ] A-4 is decided and written in a milestone document or the next progress report.
- [ ] A-5 is decided and written in the Guardrails of the next plan.
- [ ] A-6 is decided and written in the `## Sign-off` of each of the twelve verification documents and in the files that C-6 edits.
- [ ] A-7 is decided and written in `hsdd/judgement/decision-reviews.jsonl`.
- [ ] A-8 is decided and written in ADR-002 and an intake record, or in `hsdd/judgement/decision-reviews.jsonl`.
- [ ] A-9 is decided and written in I-1's intake record or the next plan's waiver table.
- [ ] A-10 is decided and written in the External tracks of the next plan.
- [ ] A-11 is decided and written in `hsdd/templates/verification.md`.

### Unblocks

- **Backend lane:** C-1 can start.
- **Owner:** C-6, C-7, H-1, H-3, H-4, H-7, I-1 and M-1 can start.

## Step tables

### C · governance repairs

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| C-1 | Backend 🤖 | Move profile-api@v1 to `deprecated` with the sunset date of A-1. | Sync A (A-1), C-5 | F-1 | ☐ |
| C-4 | Owner 🤖 | Link OQ1's row to external track E-1. | none | F-5 | ☐ |
| C-5 | Backend 🤖 | Move the three migrated consumers of profile-api@v1 to `former_consumers`. | none | F-18 | ☐ |
| C-6 | Owner 🤝 | Apply the Learnings that A-6 re-opens through their owning skills. | Sync A (A-6) | F-11 | ☐ |
| C-7 | Owner 🤖 | Amend ADR-002 Decision 7 for a same-date room-local range if A-8 chooses (b). | Sync A (A-8) | F-12 | ☐ |
| C-8 | Owner 🤖 | Link ADR-001 and `simple-login.integration` in both directions. | none | F-19 | ☐ |
| C-9 | Owner 🤝 | Settle the Consumes lines of `simple-login.web.3` and `simple-login.web.4` against the consumers of auth-api@v1. | none | F-4 | ☐ |
| C-10 | Owner 🤝 | Rewrite the `### Decisions` headings that the atlas script cannot read as part of a phase plan. | none | F-25 | ☐ |

### H · human steps

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| H-1 | Owner 👤 | Ratify or re-review the nine proxy sign-offs as A-2 decides. | Sync A (A-2) | F-2 | ☐ |
| H-2 | Web 👤 | Listen with VoiceOver for the six messages of the product. | none | F-6 | ☐ |
| H-3 | Owner 👤 | Ratify or re-review the twelve delegated sign-offs as A-6 decides. | Sync A (A-6) | F-10, F-16 | ☐ |
| H-4 | Owner 👤 | Review the decisions of the planning run in person as A-7 decides. | Sync A (A-7) | F-13 | ☐ |
| H-5 | Owner 👤 | Run the deferred fresh-clone, time-zone and September checks. | none | F-17, F-24 | ☐ |
| H-6 | Owner 👤 | Report the HSDD findings upstream and recover the three that exist only as titles. | none | F-22 | ☐ |
| H-7 | Owner 👤 | Copy the bundled verification template over the tree's copy if A-11 chooses (a). | Sync A (A-11) | F-22 | ☐ |
| H-8 | Owner 👤 | Confirm the date of Sync A with both developers and send the agenda. | none | F-23 | ☐ |

### I and M · follow-up work

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| I-1 | Owner 🤖 | Route the flaky test and the follow-ups that Sync A keeps through one intake. | Sync A (A-3, A-8, A-9), H-2, C-7 | F-6, F-7, F-12, F-14, F-15 | ☐ |
| M-1 | Owner 🤖 | Generate the milestone document if A-4 chooses it. | Sync A (A-4), H-1, H-3 | none | ☐ |

### Waived

| Finding | Reason |
|---|---|
| F-8 | The two signed documents cite screenshots outside the project, and the gate evidence is the root test run. |
| F-20 | The repository holds one commit, and this plan restarts the baseline chain at `a029273`; historical documents are not rewritten. |
| F-21 | The intake record is dated and outside the chain rules, and each contract that it touched cites it in `## Versioning`, so nothing is lost. |

## Step details

### C-1 · deprecate profile-api@v1 🤖 (Backend)

**Prompt:**

```
/hsdd-contract deprecate profile-api@v1 with sunset date {A-1's date from Sync A} per hsdd/management/2026-11-08-execution-plan.md (C-1, finding F-1). Every v1 consumer has a v2 phase with its verification doc on main (simple-login.web.4 replaces web.1 and web.3; simple-login.integration.2 replaces integration.1), C-5 has moved those three to former_consumers, and the producer has served profile-api@v2 only since simple-login.backend.3; its newest producing phase, simple-login.backend.4, produces v2 only. Set status: deprecated, record the sunset date and the reason in ## Versioning, keep the schema and fixtures, and regenerate the registry. Do not retire v1 in this run.
```

**Validate:** `hsdd/contract/profile-api.md` reads `status: deprecated` with the sunset date in `## Versioning`, and `hsdd/contract/INDEX.md` shows v1 as `deprecated`.

### C-4 · link OQ1 to E-1 🤖 (Owner)

**Prompt:**

```
/hsdd-reconcile link OQ1 to its external track per hsdd/management/2026-11-08-execution-plan.md (C-4, finding F-5). OQ1 in hsdd/spec/simple-login.md waits on "ext: product"; hsdd/conventions.md says to link the execution plan's E-track where one exists, and this plan carries E-1 for OQ1. Add the E-1 link, with this plan's filename, to OQ1's Waits on cell. Its status stays OPEN; nothing else changes.
```

**Validate:** OQ1's row in `hsdd/spec/simple-login.md` names `E-1` and `2026-11-08-execution-plan.md` and still reads `OPEN`.

### C-5 · move the migrated consumers of profile-api@v1 🤖 (Backend)

**Prompt:**

```
/hsdd-reconcile move the migrated consumers of profile-api@v1 per hsdd/management/2026-11-08-execution-plan.md (C-5, finding F-18). simple-login.web.1 and simple-login.web.3 migrated to profile-api@v2 in simple-login.web.4, and simple-login.integration.1 in simple-login.integration.2, each with its verification doc on main. Move those three phase ids from consumers to former_consumers in hsdd/contract/profile-api.md, creating the key, and delete none. Leave status as it is: the deprecation is C-1, after Sync A's A-1. Regenerate the registry.
```

**Validate:** `hsdd/contract/profile-api.md` has `former_consumers` naming the three phases, its `consumers` names none of them, `status` still reads `stable`, and the v1 row of `hsdd/contract/INDEX.md` matches.

### C-6 · apply the re-opened Learnings 🤝 (Owner)

Run each prompt only for the Learnings that A-6 re-opened; under A-6 (a) tick the step as not needed.

**Prompt:**

```
/hsdd-phase-plan simple-login.backend and simple-login.web: apply the verification-doc Learnings that Sync A's A-6 re-opened, per hsdd/management/2026-11-08-execution-plan.md (C-6, finding F-11): {the re-opened Learnings, by doc and line}. Candidates: backend D7 states that a 23P01 or 40P01 reaching the store is answered "never by a 5xx", but the store (simple-login.backend.6) makes at most 3 attempts under the room's lock, then throws, and pins READ COMMITTED, which D7 does not name (hsdd/verify/simple-login.backend.6.verification.md, Learnings 1 and 3); the simple-login.backend.6 Verification line checks the race window for "deadlock detected" only, where the doc counted every ERROR line (Learning 4); the simple-login.web.6 Verification line says nothing outside web/src/time/ calls Intl.DateTimeFormat, which a shipped test file does (web.6 L1, L2); web D1 (a 401 ends only the session whose token received it), D3 or D10 (how a message is announced, role alert or status) and D4 (where focus goes on a screen change) per hsdd/verify/simple-login.web.7.verification.md and simple-login.web.8.verification.md Learnings. Record what the shipped code does; propose a code change only where I ask for one, and hand it to I-1, not to this session. Leave shipped phases' Scope text as written and note any change beside it.
```

```
/hsdd-contract amend booking-api@v1 per hsdd/management/2026-11-08-execution-plan.md (C-6, finding F-11), only if Sync A's A-6 re-opened it: the DELETE /api/bookings/{id} table has no 400 row, while the service (simple-login.backend.7) answers 400 VALIDATION_FAILED to a DELETE whose body Fastify refuses, which only a body over 1 MiB reaches (hsdd/verify/simple-login.backend.7.verification.md, Learning 1). Classify the change against booking-api@v1's Versioning, ask me before anything other than a compatible clarification, keep the schema and fixtures valid, and regenerate the registry.
```

**Validate:** Each Learning that A-6 re-opened has a matching edit, citing this step, in the file it names.

### C-7 · amend ADR-002 Decision 7 🤖 (Owner)

Run this step only under A-8 (b); under (a) tick it as not needed.

**Prompt:**

```
/hsdd-adr amend ADR-002 per hsdd/management/2026-11-08-execution-plan.md (C-7, finding F-12, Sync A's A-8 option (b)). Decision 7's first bullet gives every time off its line's date its own date, so on the Rooms screen a room-local range whose two ends fall on the same other date repeats it: "(Wed 4 Nov 16:30 to Wed 4 Nov 17:30 in London)", which simple-login.web.8 shipped. The owner's review of DEC-032 (hsdd/judgement/decision-reviews.jsonl) chose: a range whose two ends fall on the same other date shows that date once, "(Wed 4 Nov 16:30 to 17:30 in London)". State that rule with its example, as an amendment if the decision is kept, a superseding ADR if you judge it changed, and regenerate the registry. The web change goes through I-1, not this session.
```

**Validate:** Decision 7 of `hsdd/adr/002-time-model.md` states the once-per-range rule with its example and a dated amendment line citing this step, or a superseding ADR is listed in `hsdd/adr/INDEX.md`.

### C-8 · link ADR-001 and the integration node 🤖 (Owner)

**Prompt:**

```
/hsdd-adr ADR-001: add simple-login.integration to affects, per hsdd/management/2026-11-08-execution-plan.md (C-8, finding F-19). The node's Overview and simple-login.integration.3's Scope (f) rest on ADR-001's in-memory sessions (a restart of the service ends every token, auth-api@v1 G3), and integration.3's Success test asserts it, but the node's Governed by lists only ADR-002 and ADR-001's affects omits the node. Add the node to affects and ADR-001 to its Governed by, in hsdd/spec/simple-login.integration.md and in its embedded summary in hsdd/spec/simple-login.md, as your bidirectional-link rule says; leave the shipped phases' lines as written. This is a link fix; the decision does not change. Regenerate the registry.
```

**Validate:** The `affects` line of `hsdd/adr/001-session-tokens.md` names `simple-login.integration`, and the node's Governed by in both spec files names ADR-001.

### C-9 · the Consumes lines of web.3 and web.4 🤝 (Owner)

**Prompt:**

```
/hsdd-reconcile align the plans after the contract moved, per hsdd/management/2026-11-08-execution-plan.md (C-9, finding F-4). Since 2026-10-31 (S06, DEC-056) auth-api@v1's consumers names simple-login.web.3 and simple-login.web.4, whose App tests read its login-success fixture (web/src/App.test.tsx), but their Consumes lines in hsdd/spec/simple-login.web.md name only profile-api@v1 and profile-api@v2. Ask me whether the two shipped phases' Consumes lines gain auth-api@v1 or stay as written with a note in the node's plan; apply my answer and nothing else.
```

**Validate:** The two Consumes lines in `hsdd/spec/simple-login.web.md` name `auth-api@v1`, or a dated note beside them says why they do not.

### C-10 · make the Decisions headings readable to the atlas script 🤝 (Owner)

**Prompt:**

```
/hsdd-reconcile fix the node plan headings that the atlas script warned about, per hsdd/management/2026-11-08-execution-plan.md (C-10, finding F-25). Running node hsdd/scripts/checkpoint/atlas.mjs --date 2026-11-08 warned that the phase section "Decisions" could not be read at hsdd/spec/simple-login.backend.md line 122 and hsdd/spec/simple-login.web.md line 95. Find which heading or field form the script expects (hsdd/scripts/checkpoint/lib/read.mjs), ask me whether the Decisions sections move, change level or are renamed, apply my answer to those two headings and change nothing else.
```

**Validate:** Running `node hsdd/scripts/checkpoint/atlas.mjs --date 2026-11-08 --out /tmp/atlas-check.md` prints no warning and counts the same 21 phases.

### H-1 · ratify or re-review the nine pre-PRD-v2 sign-offs 👤 (Owner)

**Why:** The nine phases before PRD v2 are signed by "Claude as owner proxy", so their evidence chain stops at an agent (F-2).

**Do:**

- [ ] Take the answer to A-2 from Sync A.
- [ ] Under (b) or (c), for each phase in scope, read the phase's diff, run `npm test` from the project root, and add your own line under `## Sign-off` in `hsdd/verify/simple-login.{phase}.verification.md`.
- [ ] Under (a), and for the phases that (b) leaves out, append `- Ratified by Purbo Mohamad, {date}` under `## Sign-off` in each remaining document.
- [ ] Confirm or reverse the three proxy waivers: the screen-reader pass in `simple-login.web.2.verification.md` and `simple-login.web.3.verification.md` (with H-2's result), and the `cancelled`-flag test in `simple-login.web.3.verification.md`.
- [ ] Commit the edits on a branch and merge it to `main`.

**Done when:** Each of the nine verification documents carries a ratification or re-review line by the owner on `main`.

### H-2 · hear the messages of the product with VoiceOver 👤 (Web)

**Why:** Every message of the product mounts with its content in a `role="alert"` or `role="status"` element, which screen readers often skip, and nobody has listened (F-6).

**Do:**

- [ ] Check that nothing listens on 3000 or 5173 (`lsof -nP -iTCP:3000 -iTCP:5173 -sTCP:LISTEN`), then run `npm run dev` from the project root, which starts PostgreSQL first.
- [ ] Open `http://localhost:5173` in Chrome with VoiceOver on (Cmd-F5).
- [ ] Login: sign in as `ayu` / `sunset-42` (a wrong password) and listen for "Incorrect username or password."
- [ ] Sign in as `ayu` / `sunrise-42`, stop `npm run dev` with Ctrl-C, start it again (a restart signs everyone out), reload the tab, and listen for "Your session has expired. Please sign in again."
- [ ] Book: sign in as `budi` / `harbor-17`, press `Book a room`, book a free quarter hour later today and listen for "Booked."; book the same time again and listen for the overlap message.
- [ ] Rooms' status line: run `npm --prefix backend run db:down`, change the date on Rooms, listen for the message that replaces the list, then run `npm --prefix backend run db:up`.
- [ ] Home's Cancel notice: open Home in two tabs, cancel the booking in the first, press Cancel on it in the second, and listen for "That booking was already cancelled."
- [ ] Stop `npm run dev` and check that both ports are free again.
- [ ] Append one change-log entry per message to this plan, for example `- 2026-11-12: H-2: Booked. heard; expiry message not heard`.

**Done when:** The change log of this plan holds a heard-or-not result for each of the six messages.

### H-3 · ratify or re-review the twelve delegated sign-offs 👤 (Owner)

**Why:** Each PRD v2 phase was signed by Claude for the owner, the proxy took ten waivers and dropped 53 Learnings, and two documents leave Outstanding items without a disposition (F-10, F-16).

**Do:**

- [ ] Take the answer to A-6 from Sync A.
- [ ] Under (c), for each full-review phase (`simple-login.backend.6`, `simple-login.backend.7`, `simple-login.web.6` to `simple-login.web.9`, `simple-login.integration.3`, `simple-login.integration.5`), read the merge diff (`git diff {merge}^1 {merge}`, with the merges listed by `git log --first-parent main`), run `npm test`, and add your own line under `## Sign-off`.
- [ ] Under (a) or (b), and for the four phases that (c) leaves out, append `- Ratified by Purbo Mohamad, {date}` under `## Sign-off` in each remaining document.
- [ ] Confirm or reverse the ten waivers of `simple-login.backend.4`, `simple-login.backend.6`, `simple-login.web.7`, `simple-login.web.8`, `simple-login.web.9`, `simple-login.integration.4` and `simple-login.integration.5`.
- [ ] Give a disposition to each Outstanding item that has none: in `simple-login.integration.3.verification.md` the service's inherited zone and whether the twenty requests overlap inside the service, and in `simple-login.integration.5.verification.md` Outstanding 2, which I-1 routes.
- [ ] Under (b), write the list of re-opened Learnings into this plan's change log for C-6.
- [ ] Commit the edits on a branch and merge it to `main`.

**Done when:** Each of the twelve verification documents carries a ratification or re-review line by the owner on `main`, and the three Outstanding items each have a disposition.

### H-4 · review the decisions of the planning run 👤 (Owner)

**Why:** Only the proxy reviewed the 231 decisions of the run that planned PRD v2, so an accepted ADR and two product limits rest on no human's choice (F-13).

**Do:**

- [ ] Take the answer to A-7 from Sync A.
- [ ] Read "Decisions to look at first", "Upstream" and "Assumptions about the owner's intent" in `hsdd/auto/report/2026-10-31-intake-prd-simple-login-v2.md`.
- [ ] For each decision in scope, read its entry in `hsdd/judgement/decisions.jsonl` and append one line to `hsdd/judgement/decision-reviews.jsonl` with yourself as reviewer: `agree` or `disagree`, a reason, and for a disagree your preferred answer and its impact.
- [ ] For DEC-032, write the answer to A-8.
- [ ] For each disagree that changes shipped behavior or a governance file, add a line to this plan's change log that names it, for I-1 or the next checkpoint.
- [ ] Commit on a branch and merge it to `main`.

**Done when:** `hsdd/judgement/decision-reviews.jsonl` on `main` carries a line with the owner as reviewer for each decision in the scope of A-7.

### H-5 · run the deferred fresh-clone, time-zone and September checks 👤 (Owner)

**Why:** Three documents deferred the fresh-clone check and one the laptop's time-zone change to a run that nothing tracks, the September check of `simple-login.web.6` was marked verified on other months, and the root gate has not run since 2026-11-01 (F-17, F-24).

**Do:**

- [ ] Stop `npm run dev` if it runs, and run `colima stop`.
- [ ] Clone the repository's `main` into an empty directory and `cd` into it.
- [ ] Run `colima start`, `npm run install:all` and `npm test`, and expect exit 0 with backend 299, replay 46, web 387 and the build, runner 3, browser 85, or the counts of a later `main`.
- [ ] Set macOS's time zone to one that is neither account's (for example Los Angeles), run `npm test` again, then `npm run dev`, sign in as `budi`, check that Home's booking times match those before the change, and restore the zone.
- [ ] In Chrome, as `budi`, book a room on a September date within 365 days (for example 2027-09-15), then compare the booking line's date on Home with `node -e "console.log(new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date('2027-09-15')))"`.
- [ ] Append the three results to this plan's change log.

**Done when:** The change log of this plan holds the fresh-clone gate result, the zone-change comparison, and the September date as Chrome shows it beside Node's.

### H-6 · report the HSDD findings 👤 (Owner)

**Why:** The build carried findings about HSDD itself into this tree, and three of them exist only as titles in sign-offs (F-22).

**Do:**

- [ ] In the HSDD repository, outside this tree, record the em dash in the title line of the verification template, the phase contexts that link no input document, the deferred items that never reach the receiving phase's context, and the missing contract in the `## Produced` list of the PRD v2 intake record (F-21).
- [ ] From the build run's own report or session, recover the three findings named only by title: "hsdd-config rule disagreement" in `simple-login.backend.6.verification.md`, "Gate-backtick" in `simple-login.backend.7.verification.md`, and "plan-header" in `simple-login.integration.3.verification.md`.
- [ ] Record each recovered finding upstream, or note it as lost.
- [ ] Append one line to this plan's change log that names where each finding went.

**Done when:** The change log of this plan names, for each finding above, where it was recorded or that it was lost.

### H-7 · refresh the verification template 👤 (Owner)

**Why:** The template in the tree has no delegated sign-off form, so twelve delegated sign-offs were written against a template that does not describe them (F-22).

**Do:**

- [ ] Take the answer to A-11 from Sync A; under (b), tick this step as not needed.
- [ ] Under (a), copy `.claude/skills/hsdd-config/templates/verification.md` over `hsdd/templates/verification.md` with `cp`, and touch no written document.
- [ ] Commit on a branch and merge it to `main`.

**Done when:** `diff .claude/skills/hsdd-config/templates/verification.md hsdd/templates/verification.md` prints nothing on `main`, or the step is ticked as not needed.

### H-8 · confirm the date of Sync A 👤 (Owner)

**Why:** The 2026-11-01 plan proposed Sync A for 2026-11-02, and a week later no record of its decisions exists, while nine steps wait on it (F-23).

**Do:**

- [ ] Ask the owner and both developers whether Monday 2026-11-16 holds, and move the date in this plan's change log if it does not.
- [ ] Send the three of them the Agenda of Sync A and the findings register of [2026-11-08-progress.md](2026-11-08-progress.md).
- [ ] Ask the backend developer to run C-5 and the web developer to run H-2 before the sync.

**Done when:** The change log of this plan names the date of Sync A that the three people confirmed.

### I-1 · route the follow-ups through one intake 🤖 (Owner)

**Prompt:**

```
/hsdd-intake follow-ups from hsdd/management/2026-11-08-execution-plan.md (I-1). Authority: a ticket raised by the 2026-11-08 checkpoint and Sync A's answers to A-3, A-8 and A-9: {the kept items}. Always included (F-14): web/src/App.test.tsx "checks a stored session and shows Home (AC-2.2)" saw 1 authorization header where it expected 2 in simple-login.integration.5's first gate attempt and passed in every gate since; the root npm test can fail on it. Candidates, only where Sync A kept them: F-7, the two AC-1.2 tests in e2e/login.spec.ts match "Incorrect username or password." with Playwright's exact: true, which collapses whitespace; F-6, each message H-2 found unheard ({H-2's result}); F-12 under A-8 (b), Rooms shows a room-local range's date once when both ends fall on the same other date, per ADR-002 Decision 7 as C-7 amended it (formatRange in web/src/time/time.ts and the tests that pin the old form); F-15 items A-9 kept: Rooms reloads the date after a refused booking, Booked. stays after a failed refetch, an unavailable Book refetches the date, focus after a screen change, a retry on Rooms, the wireframe differences.
```

**Validate:** A new `hsdd/management/*-intake-*.md` record exists, cites this plan, and includes F-14.

### M-1 · generate the milestone document 🤖 (Owner)

**Prompt:**

```
/hsdd-milestone generate the milestone document for the simple-login campaign (the PRD, update 1 and PRD v2, 21 phases) with hsdd/management/2026-11-08-progress.md as its Basis, per hsdd/management/2026-11-08-execution-plan.md (M-1, Sync A's A-4).
```

**Validate:** `hsdd/management/YYYY-MM-DD-milestones.md` exists and its Basis names `2026-11-08-progress.md`, or A-4 chose (b) and the step is ticked as not needed.

## External tracks

| Track | Owner | Status | Waits on | When the answer arrives | Phases waiting |
|---|---|---|---|---|---|
| E-1 | owner | open since 2026-10-29, not yet asked | OQ1, product | The answer enters the tree through `hsdd-intake`, and the deployment campaign it opens is the first that can include launch. | none |
| E-2 | owner | proposed, opens on A-10 (a) | an amendment of RFC-001, its authors | An amended or new RFC replaces the statements that the root spec records as overtaken (DEC-013, DEC-018, DEC-019). | none |
| E-3 | owner | proposed, opens on A-10 (a) or (b) | whether PRD v2 keeps the 3-second target, product | If product restores the target, a change request through `hsdd-intake` puts the check back in the AC-1.1 browser test (DEC-195). | none |

## Timeline

| Week | Backend lane | Web lane | Owner |
|---|---|---|---|
| Mon 2026-11-09 | C-5 | H-2 | C-4, C-8, C-9, C-10, H-5, H-6, H-8 |
| Mon 2026-11-16 | C-1 | none | Sync A on Monday; then H-1, H-3, H-4, C-6, C-7, H-7, I-1, M-1 as decided |

## Guardrails

1. Proposed: A size estimate counts the tests that a test-first phase will write, so until a checkpoint recalibrates, multiply a source-only estimate by 1.6; four of nine phases passed the 400-line ceiling in the 2026-10-30 report.
2. Proposed: A browser assertion for a criterion that says "exactly" matches the whole raw text with an anchored pattern and never `exact: true`, which collapses whitespace; F-7 is the same gap in AC-1.2.
3. Proposed: A producer phase that turns the root gate red by design names in its plan the consumer phases that turn it green, and they land in the same window; `simple-login.backend.3` left `npm test` red for 23 minutes on 2026-10-30.
4. Proposed: A sign-off that changes the disposition of a Learning rewrites that Learning's own disposition, so the document states one; 21 Learnings read `spec-updated` while their sign-offs dropped them (F-11).
5. Proposed: A review that disagrees with a decision lands, before the next phase that implements the decision starts, as an amendment to the decision's artifact or as a withdrawn review line; web.8 shipped the form that the proxy rejected (F-12).
6. Proposed: An Outstanding item is deferred only to a phase id or to a step of the current plan, and any other deferral is a waiver and says so; three documents deferred a check to a run that nothing tracks (F-17).
7. Proposed: A sync that a plan proposes for a date has a step that confirms the date, and its decisions are written into their artifacts within one working day of the sync; a week passed without a record of Sync A (F-23).

## Change log

- 2026-11-08: created by the checkpoint of 2026-11-08.
