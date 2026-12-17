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
| M-1 | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "I and M · follow-up work" |
| A-n | Decision | A question that a sync must answer. | The Agenda of its sync section below |
| E-n | External track | An answer that the project waits for from outside the team. | [External tracks](#external-tracks) below |
| F-n | Finding | A problem that the checkpoint found. | Findings register in [2026-11-08-progress.md](2026-11-08-progress.md) |
| OQn, OQ-Xn | Open question | A question that nobody has answered yet. | Open questions in the spec of its node, under `hsdd/spec/` |
| ADR-nnn | Architecture decision record | A decision that applies to several nodes. | `hsdd/adr/` |
| PE | Phase Equivalent | The size of one phase: about half a working day, with one review. | none, it is a unit |

How a step is run:

- 🤖 delegate: paste the prompt into a new agent session, then check its Validate line.
- 🤝 interactive: run the prompt with a person present. The person answers the agent's questions.
- 👤 human-only: a person does the work from the briefing. There is no prompt.

## Current state

- 21 of 21 phases are done.
- Sync A did not meet on 2 November, so A-1 to A-11 are still open, and this plan proposes it for Wednesday 2026-11-11 (F-23).
- None of the 16 steps of the previous plan has started. All 16 keep their IDs, and C-10 and H-8 are new.
- The repository holds one commit, `a029273`, so the baselines of the previous plan no longer resolve (F-24).
- The atlas script could not read two sections named "Decisions" as phases (F-26).
- A-1 now offers the sunset date 2026-11-13, because the date 2026-11-06 has passed.

## Ownership split

| | Backend lane | Web lane | Owner |
|---|---|---|---|
| **Nodes** | `simple-login.backend` | `simple-login.web` | `simple-login`, `simple-login.integration` |
| **Contracts** | `auth-api@v1`, `profile-api@v1`, `profile-api@v2`, `booking-api@v1` | none | none |
| **External tracks** | none | none | E-1, and E-2 and E-3 if A-10 opens them |

## Sync points

| Sync | When | Who | Agenda |
|---|---|---|---|
| Sync A | Wed 2026-11-11, 60 min (proposed, the owner confirms) | owner, both developers | The open decisions A-1 to A-11 and the proposed guardrails. |
| Weekly | Monday, from 2026-11-16 | everyone | review of the newest plan |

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
        H8["H-8<br/>schedule Sync A"]
        LNK["C-4, C-8, C-9, C-10<br/>link and heading fixes"]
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
    style C5 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style C1 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style H2 fill:#d1fae5,stroke:#059669,color:#1e293b
    style H8 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style LNK fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style H56 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style RAT fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style GOV fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style I1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style M1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style H7 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
```

## Sync A · Open decisions, Wed 2026-11-11 (gating)

### Entry

- [ ] H-8 is done.
- [ ] H-2 is done, and its result is in the Change log.
- [ ] C-4 is done.
- [ ] C-5 is done.
- [ ] C-8 is done.
- [ ] C-9 is done.
- [ ] C-10 is done.
- [ ] Everyone has read the findings register in [2026-11-08-progress.md](2026-11-08-progress.md) and the "Decisions to look at first" table in `hsdd/auto/report/2026-10-31-intake-prd-simple-login-v2.md`.

### Agenda

**A-1 · When does profile-api@v1 sunset?** (F-1)

- (a) Sunset on 2026-11-13: C-1 deprecates it now and the next checkpoint routes the retirement, at the cost of a short notice for a reader that the tree does not list.
- (b) A later date: the contract keeps a false five-field guarantee longer, for a reader outside the tree (`external_consumers` is absent).

**Lands in:** `hsdd/contract/profile-api.md` (front matter `status`, `## Versioning`)

**A-2 · Are the nine owner-proxy sign-offs accepted as the owner's?** (F-2)

- (a) The owner ratifies all nine as they stand: it costs minutes and accepts three waivers and fourteen dropped Learnings unseen.
- (b) The owner re-reviews the three full-review phases (`simple-login.backend.2`, `simple-login.web.3`, `simple-login.integration.1`) and ratifies the other six: human time goes where the tiers said review mattered.
- (c) The owner re-reviews all nine, at about one review sitting per phase.

**Lands in:** the `## Sign-off` of each of the nine `hsdd/verify/` documents

**A-3 · Do the residual verification gaps get work?** (F-6, F-7)

- (a) Waive both with reasons in the next plan: F-7 is a spacing edit that the web gate would not catch either.
- (b) Route F-7, and F-6 for each message that H-2 found unheard, through I-1: an unheard expiry message fails AC-2.3 for a screen-reader user.
- (c) Route F-6 only where H-2 failed, and waive F-7.

**Lands in:** the intake record that I-1 writes, or the waived table of the next plan

**A-4 · Does the delivered campaign get a milestone document?**

- (a) Generate it now for the delivered scope, the PRD, update 1 and PRD v2 (21 phases): it costs one run, gives stakeholders an evidence-backed record, and follows H-1 and H-3 because its seal rests on the sign-offs.
- (b) Skip this campaign and open the first milestone document with the next one: the delivery stays recorded only in progress reports.

**Lands in:** `hsdd/management/YYYY-MM-DD-milestones.md`, or the next progress report under (b)

**A-5 · Which proposed guardrails are accepted?**

- (a) Accept a guardrail as written.
- (b) Accept it with amended wording, for guardrail 1 a factor of 2.0, because estimates ran 1.96 times low over twelve phases.
- (c) Reject it.

**Lands in:** the Guardrails of the next plan

**A-6 · Are the twelve delegated PRD v2 sign-offs accepted as the owner's, and which dropped Learnings re-open?** (F-10, F-11, F-16)

- (a) Ratify all twelve and keep the Learnings dropped: it costs minutes and leaves backend D7 and the `DELETE` table of booking-api@v1 describing a service that differs from the shipped one.
- (b) Ratify all twelve and re-open the Learnings where governance text says less than the code, which costs one 🤝 session (C-6).
- (c) Re-review the eight full-review phases in person and ratify the other four, at about eight review sittings, the only option where a person reads the code.

**Lands in:** the `## Sign-off` of each of the twelve `hsdd/verify/` documents, and the governance files that C-6 edits

**A-7 · Is the planning run's review of its decisions accepted as the owner's?** (F-13)

- (a) Ratify the 33 review lines: an accepted ADR and two product limits stay without a human choice.
- (b) Review in person the nine decisions that the report lists first (DEC-013, DEC-037, DEC-046, DEC-047, DEC-154, DEC-156, DEC-187, DEC-195, DEC-198) and ratify the rest, in about an hour.
- (c) Review all 33 lines in person.

**Lands in:** `hsdd/judgement/decision-reviews.jsonl`, one line per decision reviewed, with the owner as reviewer

**A-8 · Which room-local range form stands?** (F-12)

- (a) Keep the shipped form, `(Wed 4 Nov 16:30 to Wed 4 Nov 17:30 in London)`, and the owner withdraws the disagree on DEC-032: it costs nothing and keeps one rule for every time off its line's date.
- (b) Show the date once per range, `(Wed 4 Nov 16:30 to 17:30 in London)`: it reads better, costs a small web change (`formatRange` in `web/src/time/time.ts` and three pinned tests), and gives ADR-002 Decision 7 a second rule.

**Lands in:** ADR-002 and the intake record of I-1 under (b), `hsdd/judgement/decision-reviews.jsonl` under (a)

**A-9 · Which web follow-ups get a change request?** (F-15)

- (a) Route the items kept, with F-14's flaky test, through I-1: only a refused booking whose room still reads `(no bookings)` is met without a network failure.
- (b) Waive all six, and I-1 carries F-14 and whatever A-3 and A-8 keep.

**Lands in:** the intake record that I-1 writes, or the waived table of the next plan

**A-10 · Which upstream asks does the owner raise?** (F-13)

- (a) Raise both: E-2 asks the authors of RFC-001 for an amendment or a version-2 RFC, and E-3 asks product whether PRD v2 keeps the 3-second target.
- (b) Raise E-3 only: E-3 can put a check back in the browser suite, and RFC-001 is recorded as overtaken in place.
- (c) Raise neither, and record the reasons.

**Lands in:** the External tracks of the next plan

**A-11 · Is the tree's verification template refreshed?** (F-22)

- (a) Copy the bundled template over the tree's copy with `cp` (H-7): the next delegated sign-off then names the person it answers to, and no written document is touched.
- (b) Keep the tree's copy: every phase's context switch keeps reporting the difference.

**Lands in:** `hsdd/templates/verification.md`

### Exit

- [ ] A-1 is decided and written in `hsdd/contract/profile-api.md`.
- [ ] A-2 is decided and written in the nine verification documents' `## Sign-off`.
- [ ] A-3 is decided and written in the intake record of I-1, or the waived table of the next plan.
- [ ] A-4 is decided and written in a milestone document, or the next progress report.
- [ ] A-5 is decided and written in the Guardrails of the next plan.
- [ ] A-6 is decided and written in the twelve verification documents' `## Sign-off` and the governance files that C-6 edits.
- [ ] A-7 is decided and written in `hsdd/judgement/decision-reviews.jsonl`.
- [ ] A-8 is decided and written in ADR-002 and the intake record of I-1, or `hsdd/judgement/decision-reviews.jsonl`.
- [ ] A-9 is decided and written in the intake record of I-1, or the waived table of the next plan.
- [ ] A-10 is decided and written in the External tracks of the next plan.
- [ ] A-11 is decided and written in `hsdd/templates/verification.md`.

### Unblocks

- **Owner:** C-6, C-7, H-1, H-3, H-4 and H-7 can start.

## Step tables

### C · governance repairs

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| C-1 | Backend 🤖 | Move profile-api@v1 to `deprecated` with the sunset date of A-1. | Sync A, C-5 | F-1 | ☐ |
| C-4 | Owner 🤖 | Link OQ1's row to external track E-1. | none | F-5 | ☐ |
| C-5 | Backend 🤖 | Move profile-api@v1's three migrated consumers to `former_consumers`. | none | F-18 | ☐ |
| C-6 | Owner 🤝 | Apply the Learnings that A-6 re-opens through their owning skills. | Sync A | F-11 | ☐ |
| C-7 | Owner 🤖 | Amend ADR-002 Decision 7 for a same-date room-local range if A-8 chooses (b). | Sync A | F-12 | ☐ |
| C-8 | Owner 🤖 | Link ADR-001 and `simple-login.integration` in both directions. | none | F-19 | ☐ |
| C-9 | Owner 🤝 | Settle the Consumes lines of `simple-login.web.3` and `simple-login.web.4` against the consumers of auth-api@v1. | none | F-4 | ☐ |
| C-10 | Owner 🤝 | Change the two `### Decisions` headings so that the atlas script reads them correctly. | none | F-26 | ☐ |

### H · human steps

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| H-1 | Owner 👤 | Ratify or re-review the nine owner-proxy sign-offs as A-2 decides. | Sync A | F-2 | ☐ |
| H-2 | Web 👤 | Listen with VoiceOver to the product's four kinds of message. | none | F-6 | ☐ |
| H-3 | Owner 👤 | Ratify or re-review the twelve delegated sign-offs as A-6 decides. | Sync A | F-10, F-16 | ☐ |
| H-4 | Owner 👤 | Review the planning run's decisions in person as A-7 decides. | Sync A | F-13 | ☐ |
| H-5 | Owner 👤 | Run the deferred fresh-clone, time-zone and September checks, and the root `npm test`. | none | F-17, F-25 | ☐ |
| H-6 | Owner 👤 | Report the HSDD findings upstream and recover the three that are named only by title. | none | F-22 | ☐ |
| H-7 | Owner 👤 | Copy the bundled verification template over the tree's copy if A-11 chooses (a). | Sync A | F-22 | ☐ |
| H-8 | Owner 👤 | Schedule Sync A and send this plan to both developers. | none | F-23 | ☐ |

### I and M · follow-up work

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| I-1 | Owner 🤖 | Route the flaky test and the follow-ups that Sync A keeps through one intake. | Sync A, H-2, C-7 | F-6, F-7, F-12, F-14, F-15 | ☐ |
| M-1 | Owner 🤖 | Generate the milestone document if A-4 chooses it. | Sync A, H-1, H-3 | none | ☐ |

### Waived

| Finding | Reason |
|---|---|
| F-8 | Two signed documents cite screenshots outside the project, and the gate evidence is the root `npm test`; waived on 2026-10-30 and unchanged. |
| F-20 | The repository starts from a copy of the tutorial's `execute/` directory, so the baselines of 2026-10-30 live in another repository, and historical documents are not rewritten. |
| F-21 | The intake record is dated and outside the chain rules, and every contract that the intake touched cites it in its `## Versioning`, so nothing is lost. |
| F-24 | The history before `a029273` is not available, so no step can restore `0a618de`, and this plan's baselines restart the chain at `a029273`. |

## Step details

### C-1 · Deprecate profile-api@v1 🤖 (Backend)

**Prompt:**

```
/hsdd-contract deprecate profile-api@v1 per hsdd/management/2026-11-08-execution-plan.md (C-1, finding F-1). The owner types Sync A's answer to A-1 below this line, as the sunset date, before running this prompt. Every v1 consumer has a v2 phase with its verification document on main (simple-login.web.4 replaces web.1 and web.3; simple-login.integration.2 replaces integration.1), C-5 has moved those three to former_consumers, and the producer has served profile-api@v2 only since simple-login.backend.3. Its newest producing phase, simple-login.backend.4, produces v2 only. Set status: deprecated, record the sunset date and the reason in ## Versioning, keep the schema and fixtures, and regenerate the registry. Do not retire v1 in this run.
```

**Validate:** `hsdd/contract/profile-api.md` reads `status: deprecated` and its `## Versioning` names the sunset date, and `hsdd/contract/INDEX.md` shows v1 as `deprecated`.

### C-4 · Link OQ1 to E-1 🤖 (Owner)

**Prompt:**

```
/hsdd-reconcile link OQ1 to its external track per hsdd/management/2026-11-08-execution-plan.md (C-4, finding F-5). OQ1 in hsdd/spec/simple-login.md waits on "ext: product"; hsdd/conventions.md says to link the execution plan's E-track where one exists, and this plan carries E-1 for OQ1. Add the E-1 link, with this plan's filename, to OQ1's Waits on cell. Its status stays OPEN; nothing else changes.
```

**Validate:** OQ1's row in `hsdd/spec/simple-login.md` names `E-1` and `2026-11-08-execution-plan.md` and still reads `OPEN`.

### C-5 · Move profile-api@v1's migrated consumers 🤖 (Backend)

**Prompt:**

```
/hsdd-reconcile move the migrated consumers of profile-api@v1 per hsdd/management/2026-11-08-execution-plan.md (C-5, finding F-18). simple-login.web.1 and simple-login.web.3 migrated to profile-api@v2 in simple-login.web.4, and simple-login.integration.1 in simple-login.integration.2, each with its verification document on main. Move those three phase ids from consumers to former_consumers in hsdd/contract/profile-api.md, creating the key, and delete none. Leave status as it is, because the deprecation is C-1, after Sync A's A-1. Regenerate the registry.
```

**Validate:** `hsdd/contract/profile-api.md` has `former_consumers` naming `simple-login.web.1`, `simple-login.web.3` and `simple-login.integration.1`, its `consumers` names none of them, and `status` still reads `stable`.

### C-6 · Apply the re-opened Learnings 🤝 (Owner)

Run each prompt only for the Learnings that A-6 re-opened. Under A-6 (a), tick the step as not needed.

**Prompt (node plans):**

```
/hsdd-phase-plan simple-login.backend and simple-login.web: apply the verification-document Learnings that Sync A's A-6 re-opened, per hsdd/management/2026-11-08-execution-plan.md (C-6, finding F-11). The owner lists the re-opened Learnings, by document and line, below this line before running this prompt. Candidates: backend D7 says that a 23P01 or 40P01 reaching the store is answered "never by a 5xx", but the store (simple-login.backend.6) makes at most 3 attempts under the room's lock, then throws, and pins READ COMMITTED, which D7 does not name (hsdd/verify/simple-login.backend.6.verification.md, Learnings 1 and 3); the simple-login.backend.6 Verification line checks the race window for "deadlock detected" only, where the document counted every ERROR line (Learning 4); the simple-login.web.6 Verification line says that nothing outside web/src/time/ calls Intl.DateTimeFormat, which a shipped test file does (web.6 L1, L2); web D1 (a 401 ends only the session whose token received it), D3 or D10 (how a message is announced) and D4 (where focus goes on a screen change), per the Learnings of hsdd/verify/simple-login.web.7.verification.md and simple-login.web.8.verification.md. Record what the shipped code does, and propose a code change only where I ask for one; hand it to I-1, not to this session. Leave shipped phases' Scope text as written and note any change beside it.
```

**Prompt (contract):**

```
/hsdd-contract amend booking-api@v1 per hsdd/management/2026-11-08-execution-plan.md (C-6, finding F-11), only if Sync A's A-6 re-opened it. The DELETE /api/bookings/{id} table has no 400 row, while the service (simple-login.backend.7) answers 400 VALIDATION_FAILED to a DELETE whose body Fastify refuses, which only a body over 1 MiB reaches (hsdd/verify/simple-login.backend.7.verification.md, Learning 1). Classify the change against booking-api@v1's Versioning, ask me before anything other than a compatible clarification, keep the schema and fixtures valid, and regenerate the registry.
```

**Validate:** each Learning that A-6 re-opened has a matching edit in the file it names, and the edits cite this step.

### C-7 · Amend ADR-002 Decision 7 🤖 (Owner)

Only under A-8 (b). Under (a), tick the step as not needed.

**Prompt:**

```
/hsdd-adr amend ADR-002 per hsdd/management/2026-11-08-execution-plan.md (C-7, finding F-12, Sync A's A-8 option (b)). Decision 7's first bullet gives every time off its line's date its own date, so on the Rooms screen a room-local range whose two ends fall on the same other date repeats it: "(Wed 4 Nov 16:30 to Wed 4 Nov 17:30 in London)", which simple-login.web.8 shipped. The owner chose that a range whose two ends fall on the same other date shows that date once: "(Wed 4 Nov 16:30 to 17:30 in London)". State that rule with its example, as an amendment if the decision is kept or as a superseding ADR if you judge it changed, and regenerate the registry. The web change goes through I-1, not this session.
```

**Validate:** `hsdd/adr/002-time-model.md` Decision 7 states the once-per-range rule with that example and its `## Amendments` has a dated line that cites this step, or a superseding ADR is listed in `hsdd/adr/INDEX.md`.

### C-8 · Link ADR-001 and the integration node 🤖 (Owner)

**Prompt:**

```
/hsdd-adr ADR-001: add simple-login.integration to affects, per hsdd/management/2026-11-08-execution-plan.md (C-8, finding F-19). The node's Overview and simple-login.integration.3's Scope (f) rest on ADR-001's in-memory sessions (a restart of the service ends every token, auth-api@v1 G3), and the Success test of integration.3 asserts it, but the node's Governed by lists only ADR-002 and ADR-001's affects omits the node. Add the node to affects and ADR-001 to its Governed by, in hsdd/spec/simple-login.integration.md and in its embedded summary in hsdd/spec/simple-login.md, as your bidirectional-link rule says, and leave the shipped phases' lines as written. This is a link fix and the decision does not change. Regenerate the registry.
```

**Validate:** the `affects` line of `hsdd/adr/001-session-tokens.md` names `simple-login.integration`, the node's `Governed by` in both spec files names ADR-001, and the ADR-001 row of `hsdd/adr/INDEX.md` matches.

### C-9 · Settle the Consumes lines of web.3 and web.4 🤝 (Owner)

**Prompt:**

```
/hsdd-reconcile align the plans after the contract moved, per hsdd/management/2026-11-08-execution-plan.md (C-9, finding F-4). Since 2026-10-31 auth-api@v1's consumers names simple-login.web.3 and simple-login.web.4, whose App tests read its login-success fixture (web/src/App.test.tsx), but their Consumes lines in hsdd/spec/simple-login.web.md name only profile-api@v1 and profile-api@v2. Ask me whether the two shipped phases' Consumes lines gain auth-api@v1 or stay as written with a note in the node's plan, then apply my answer and nothing else.
```

**Validate:** the two Consumes lines in `hsdd/spec/simple-login.web.md` name `auth-api@v1`, or a dated note beside them says why they do not, and no other line changed.

### C-10 · Change the two Decisions headings 🤝 (Owner)

**Prompt:**

```
/hsdd-phase-plan simple-login.backend and simple-login.web: per hsdd/management/2026-11-08-execution-plan.md (C-10, finding F-26), the atlas script printed "the phase section "Decisions" could not be read" for the "### Decisions" heading at hsdd/spec/simple-login.backend.md line 122 and at hsdd/spec/simple-login.web.md line 95. Both headings sit inside "## Phase Plan", where the script expects only phase sections. Ask me whether the headings are renamed or the sections move out of "## Phase Plan", then apply my answer and nothing else. Keep every D-number as written, and change no phase section.
```

**Validate:** `node hsdd/scripts/checkpoint/atlas.mjs --date 2026-11-09` prints no warning for either file and the atlas still counts 21 phases.

### H-1 · Ratify or re-review the nine owner-proxy sign-offs 👤 (Owner)

**Why:** the nine phases before PRD v2 are signed by an owner proxy, so their evidence stops at an agent, and three waivers and fourteen dropped Learnings were decided without the owner (F-2).

**Do:**

- [ ] Take A-2's answer from Sync A.
- [ ] Under (b) or (c), for each phase in scope, read the phase's diff, run `npm test` from the project root, and add your own line under `## Sign-off` in the phase's verification document under `hsdd/verify/`.
- [ ] Under (a), and for the phases that (b) leaves out, append `- Ratified by Purbo Mohamad` with the date of the day under `## Sign-off` in each remaining document.
- [ ] Confirm or reverse the three waivers: the screen-reader pass in the verification documents of `simple-login.web.2` and `simple-login.web.3` (take H-2's result into account), and the `cancelled`-flag test in the document of `simple-login.web.3`.
- [ ] Commit the edits on a branch and merge it to `main`.

**Done when:** each of the nine verification documents carries a ratification or re-review line by the owner on `main`.

### H-2 · Hear the product's messages with VoiceOver 👤 (Web)

**Why:** every message the product announces mounts with its content in a `role="alert"` or `role="status"` element, which screen readers often skip, and no one has listened (F-6).

**Do:**

- [ ] Check that nothing listens on 3000 or 5173 (`lsof -nP -iTCP:3000 -iTCP:5173 -sTCP:LISTEN`), then run `npm run dev` from the project root, which starts PostgreSQL first.
- [ ] Open `http://localhost:5173` in Chrome with VoiceOver on (Cmd-F5).
- [ ] Login: sign in as `ayu` with the wrong password `sunset-42`, and listen for "Incorrect username or password."
- [ ] Sign in as `ayu` / `sunrise-42`, stop `npm run dev` with Ctrl-C, start it again (a restart signs everyone out, ADR-001), reload the tab, and listen for "Your session has expired. Please sign in again."
- [ ] Book: sign in as `budi` / `harbor-17`, press `Book a room`, book a free quarter hour later today and listen for "Booked.", then book the same time again and listen for the overlap message.
- [ ] Rooms' status line: run `npm --prefix backend run db:down`, change the date on Rooms, listen for the message that replaces the list, and run `npm --prefix backend run db:up` after.
- [ ] Home's Cancel notice: open Home in two tabs, cancel the booking in the first, press Cancel on it in the second, and listen for "That booking was already cancelled."
- [ ] Stop `npm run dev` and check that both ports are free again.
- [ ] Append the result to this plan's Change log, one entry per message, for example `- 2026-11-10: H-2: Booked. heard; expiry message not heard`, then tick the second Entry box of Sync A.

**Done when:** the second Entry box of Sync A is ticked and the Change log holds a heard-or-not result for each of the six messages above.

### H-3 · Ratify or re-review the twelve delegated sign-offs 👤 (Owner)

**Why:** an agent signed each PRD v2 phase for the owner, took ten waivers and dropped 53 Learnings, two of which it called owner decisions (F-10), and two documents leave Outstanding items without a disposition (F-16).

**Do:**

- [ ] Take A-6's answer from Sync A.
- [ ] Under (c), for each full-review phase (`simple-login.backend.6`, `simple-login.backend.7`, `simple-login.web.6` to `simple-login.web.9`, `simple-login.integration.3`, `simple-login.integration.5`), read the phase's merge diff against its first parent (the merges are listed by `git log --first-parent main`), run `npm test`, and add your own line under `## Sign-off` in its verification document.
- [ ] Under (a) or (b), and for the four phases that (c) leaves out, append `- Ratified by Purbo Mohamad` with the date of the day under `## Sign-off` in each remaining document.
- [ ] Confirm or reverse the ten waivers: `simple-login.backend.4` (the `docker compose` plugin branch), `simple-login.backend.6` (the retry bound), `simple-login.web.7` (the wireframe's indent), `simple-login.web.8` (Safari, Firefox, screen reader), `simple-login.web.9` (iOS zoom, screen reader, Safari and Firefox focus), `simple-login.integration.4` (VoiceOver, the laptop's zone) and `simple-login.integration.5` (the clock-change skip branch).
- [ ] Give a disposition to each Outstanding item that has none: in `simple-login.integration.3.verification.md` the service's inherited zone and whether the twenty requests overlap inside the service, and in `simple-login.integration.5.verification.md` Outstanding 2, the flaky test, which goes to I-1.
- [ ] Under (b), write the list of re-opened Learnings into this plan's Change log for C-6.
- [ ] Commit the edits on a branch and merge it to `main`.

**Done when:** each of the twelve verification documents carries a ratification or re-review line by the owner on `main`, and the three Outstanding items each have a disposition.

### H-4 · Review the planning run's decisions 👤 (Owner)

**Why:** the run that planned PRD v2 recorded 231 decisions and only an agent reviewed them, so an accepted ADR and two product limits rest on no person's choice (F-13).

**Do:**

- [ ] Take A-7's answer from Sync A.
- [ ] Read "Decisions to look at first", "Upstream" and "Assumptions about the owner's intent" in `hsdd/auto/report/2026-10-31-intake-prd-simple-login-v2.md`.
- [ ] For each decision in A-7's scope, read its entry in `hsdd/judgement/decisions.jsonl` and append one line to `hsdd/judgement/decision-reviews.jsonl` with yourself as reviewer: `agree` or `disagree`, a reason, and for a disagree your preferred answer and its impact.
- [ ] For DEC-032, write the answer of A-8.
- [ ] For each disagree that changes shipped behavior or a governance file, add a line to this plan's Change log that names it, for I-1 or the next checkpoint.
- [ ] Commit on a branch and merge it to `main`.

**Done when:** `hsdd/judgement/decision-reviews.jsonl` on `main` carries a line with the owner as reviewer for each decision in A-7's scope.

### H-5 · Run the deferred checks and the root test 👤 (Owner)

**Why:** three documents deferred the fresh-clone check and one the laptop's zone change to a run that no plan tracks, web.6's September check was marked verified on other months (F-17), and the gate was not run for the 2026-11-08 progress report (F-25).

**Do:**

- [ ] Stop `npm run dev` if it runs, and run `colima stop`.
- [ ] Clone the repository's `main` into an empty directory and `cd` into it.
- [ ] Run `colima start`, `npm run install:all` and `npm test`: the exit code is 0, with backend 299, replay 46, web 387 and the build, runner 3 and browser 85 as at 2026-11-01, or the counts of a later `main`.
- [ ] Set macOS's time zone to one that is neither account's (System Settings, General, Date & Time, for example Los Angeles), run `npm test` again, run `npm run dev`, sign in as `budi`, check that Home's booking times match those before the change, and restore the zone.
- [ ] In Chrome, as `budi`, book a room on a September date within 365 days (for example 2027-09-15), then compare the booking line's date on Home with the output of `node -e "console.log(new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date('2027-09-15')))"`.
- [ ] Append the three results to this plan's Change log.

**Done when:** the Change log holds the fresh-clone gate result, the zone-change comparison and the September date as Chrome shows it beside Node's.

### H-6 · Report the HSDD findings 👤 (Owner)

**Why:** the build carried findings about HSDD itself to the checkpoint, and three exist only as titles in sign-offs (F-22).

**Do:**

- [ ] In the HSDD repository, outside this tree, record the em dash in the bundled verification template's title line, the phase contexts that link no input document so that PRD v2's Screens wireframe reached no web phase (`simple-login.web.7`, `simple-login.web.8`, `simple-login.integration.5`), the deferred Outstanding items that never reach the receiving phase's context (`simple-login.integration.4`), and, unless already fixed there, the `## Produced` section of the intake record that names no contract (F-21).
- [ ] From the build run's own report or session, recover the three findings that are named only by title, "hsdd-config rule disagreement" (`simple-login.backend.6.verification.md` Sign-off), "Gate-backtick" (`simple-login.backend.7.verification.md` Sign-off) and "plan-header" (`simple-login.integration.3.verification.md` Sign-off), and record each upstream or note it as lost.
- [ ] Append one line to this plan's Change log that names where each finding went.

**Done when:** the Change log line names, for each finding above, where it was recorded or that it was lost.

### H-7 · Refresh the verification template 👤 (Owner)

**Why:** the tree's template has no delegated sign-off form, so twelve delegated sign-offs were written against a template that does not describe them (F-22).

**Do:**

- [ ] Take A-11's answer, and under (b) tick the step as not needed.
- [ ] Under (a), copy `.claude/skills/hsdd-config/templates/verification.md` over `hsdd/templates/verification.md` with `cp`, never retyped, and leave the written verification documents as they are.
- [ ] Commit on a branch and merge it to `main`.

**Done when:** `diff .claude/skills/hsdd-config/templates/verification.md hsdd/templates/verification.md` prints nothing on `main`, or the step is ticked as not needed.

### H-8 · Schedule Sync A 👤 (Owner)

**Why:** Sync A did not meet on 2 November, and every decision and nine steps of this plan wait on it (F-23).

**Do:**

- [ ] Confirm Wednesday 2026-11-11, 60 minutes, with both developers, or choose another day that leaves at least two working days for the Entry steps.
- [ ] Send the invitation with this plan and the progress report of 2026-11-08.
- [ ] Append the confirmed date to this plan's Change log.

**Done when:** both developers have accepted the invitation and the Change log names the date.

### I-1 · Route the follow-ups through one intake 🤖 (Owner)

**Prompt:**

```
/hsdd-intake follow-ups from hsdd/management/2026-11-08-execution-plan.md (I-1). Authority: a ticket raised by the 2026-11-08 checkpoint and Sync A's answers to A-3, A-8 and A-9. The owner lists the kept items below this line before running this prompt. Always included (F-14): web/src/App.test.tsx "checks a stored session and shows Home (AC-2.2)" saw 1 authorization header where it expected 2 in simple-login.integration.5's first gate attempt and passed in every gate since, so the root npm test can fail on it. Candidates, only where Sync A kept them: F-7, the two AC-1.2 tests in e2e/login.spec.ts match "Incorrect username or password." with Playwright's exact: true, which collapses whitespace; F-6, each message that H-2 found unheard (the owner lists them below this line); F-12 under A-8 (b), Rooms shows a room-local range's date once when both ends fall on the same other date, per ADR-002 Decision 7 as C-7 amended it (formatRange in web/src/time/time.ts and the tests that pin the old form); F-15 items that A-9 kept: Rooms reloads the date after a refused booking, Booked. stays after a failed refetch, an unavailable Book refetches the date, focus after a screen change, a retry on Rooms, the wireframe differences.
```

**Validate:** a new `hsdd/management/*-intake-*.md` record exists with its class and handoff prompts, cites this plan, and includes F-14.

### M-1 · Generate the milestone document 🤖 (Owner)

**Prompt:**

```
/hsdd-milestone generate the milestone document for the simple-login campaign (the PRD, update 1 and PRD v2, 21 phases) with hsdd/management/2026-11-08-progress.md as its Basis, per hsdd/management/2026-11-08-execution-plan.md (M-1, Sync A's A-4).
```

**Validate:** `hsdd/management/YYYY-MM-DD-milestones.md` exists and its Basis names `2026-11-08-progress.md`, or A-4 chose (b) and the step is ticked as not needed.

## External tracks

| Track | Owner | Status | Waits on | When the answer arrives | Phases waiting |
|---|---|---|---|---|---|
| E-1 | Owner | open since 2026-10-29, not yet asked | OQ1, product | The answer enters the tree through an intake, and the deployment campaign it opens is the first whose gate can include launch. | none |
| E-2 | Owner | proposed, opens if A-10 chooses (a) | RFC-001's authors | An amended RFC-001 or an RFC for version 2 replaces the statements that the root spec's Decisions record as overtaken (DEC-013, DEC-018, DEC-019). | none |
| E-3 | Owner | proposed, opens if A-10 chooses (a) or (b) | product | If product restores "Home in under 3 seconds" to PRD v2 Success, an intake puts the check back in the AC-1.1 browser test (DEC-195). | none |

## Timeline

| Week | Backend lane | Web lane | Owner |
|---|---|---|---|
| Week 1 (2026-11-02) | none | none | H-8 |
| Week 2 (2026-11-09) | C-5, then C-1 | H-2 | C-4, C-8, C-9, C-10, H-5, H-6, then H-1, H-3, H-4, C-6, C-7, H-7, I-1, M-1 as Sync A decides |

## Guardrails

1. Proposed: A size estimate counts the tests that a test-first phase will write, and until a checkpoint recalibrates, a source-only estimate is multiplied by 1.6, because estimates ran 1.64 times low in 2026-10-30 and 1.96 times low over the twelve phases of 2026-11-01.
2. Proposed: A browser assertion for a criterion that says "exactly" matches the whole raw text with an anchored pattern and never with Playwright's `exact: true`, because that option normalizes whitespace (F-7).
3. Proposed: A producer phase that turns the root gate red by design names, in its plan, the consumer phases that turn it green, and they land in the same window, because `simple-login.backend.3` left `npm test` red from 13:16 to 13:39 on 2026-10-30.
4. Proposed: A sign-off that changes a Learning's disposition rewrites that Learning's own disposition so that the document states one, because 21 Learnings read `spec-updated` while their sign-offs dropped them (F-11).
5. Proposed: A review that disagrees with a decision lands, before the next phase that implements the decision starts, as an amendment to the decision's artifact or as a withdrawn review line, because DEC-032's disagree was recorded at 01:56 on 2026-11-01 and `simple-login.web.8` shipped the rejected form at 04:53 (F-12).
6. Proposed: An Outstanding item is deferred only to a phase id or to a step of the current execution plan, and a deferral to anything else is a waiver and says so, because three documents deferred the fresh-clone check to a run that no plan tracks (F-17).
7. Proposed: A gating sync is dated at least two working days after the plan that sets its Entry steps, because Sync A was dated the day after the plan and did not meet (F-23).

## Change log

- 2026-11-08: created by the checkpoint of 2026-11-08.
