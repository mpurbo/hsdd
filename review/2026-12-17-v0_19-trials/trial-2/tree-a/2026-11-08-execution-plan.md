# simple-login · Execution plan (2026-11-08)

- **Date:** 2026-11-08
- **Supersedes:** [2026-11-01-execution-plan.md](2026-11-01-execution-plan.md)
- **Repo baselines:**
  - `meeting-rooms/hsdd@a029273` (branch `main`)
  - `meeting-rooms@a029273` (branch `main`)
- **Companion docs:** [2026-11-08-progress.md](2026-11-08-progress.md) · [atlas.md](atlas.md)

## Legend

| Code | Name | Meaning | Defined in |
|---|---|---|---|
| C-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "Governance repairs" |
| H-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "Human steps" |
| I-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "Follow-up work" |
| M-1 | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "Follow-up work" |
| R-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "Sync A" |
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
- None of the 16 steps of the plan of 2026-11-01 ran, and none is ticked.
- No decision of Sync A is recorded, so A-1 to A-11 are all open and carry their IDs and questions forward.
- The history of the repository now starts at `a029273`, so the baseline `0a618de` of the previous plan resolves nowhere here.
- This plan adds R-1, which confirms the new date of Sync A, and C-10, which makes the atlas script read two node specs.

## Ownership split

| | Backend lane | Web lane | Owner |
|---|---|---|---|
| **Nodes** | `simple-login.backend` | `simple-login.web` | `simple-login`, `simple-login.integration` |
| **Contracts** | `auth-api@v1`, `booking-api@v1`, `profile-api@v1`, `profile-api@v2` | none | none |
| **External tracks** | none | none | E-1, E-2, E-3 |

## Sync points

| Sync | When | Who | Agenda |
|---|---|---|---|
| Sync A | Mon 2026-11-16, 60 min | owner, both developers | the eleven decisions A-1 to A-11 of the plan of 2026-11-01 |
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
        R1["R-1<br/>confirm Sync A"]
        LNK["C-4, C-8, C-9, C-10<br/>link and heading fixes"]
        H56["H-5, H-6<br/>fresh clone, HSDD findings"]
        RAT["H-1, H-3, H-4<br/>ratify sign-offs and run review"]
        GOV["C-6, C-7<br/>governance edits"]
        I1["I-1<br/>follow-up intake"]
        M1["M-1<br/>milestone document"]
        H7["H-7<br/>template refresh"]
    end

    R1 --> SA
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
    style R1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style LNK fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style H56 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style RAT fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style GOV fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style I1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style M1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style H7 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
```

## Sync A · decisions of the plan of 2026-11-01, Mon 2026-11-16 (gating)

### Entry

- [ ] R-1 is done.
- [ ] H-2 is done, and its result is in this plan's change log.
- [ ] C-4, C-5, C-8, C-9 and C-10 are done.
- [ ] Everyone has read the findings register of [2026-11-08-progress.md](2026-11-08-progress.md) and the "Decisions to look at first" table in `hsdd/auto/report/2026-10-31-intake-prd-simple-login-v2.md`.

### Agenda

**A-1 · When does profile-api@v1 sunset?** (F-1)

- (a) Sunset on 2026-11-20, the next checkpoint, which then routes the retirement.
- (b) A later date, kept open for a reader outside the tree, which keeps a false five-field guarantee on the books longer.

**Lands in:** `hsdd/contract/profile-api.md` (front matter `status`, `## Versioning`), through `hsdd-contract`.

**A-2 · Are the nine proxy sign-offs of 2026-10-30 accepted as the owner's?** (F-2)

- (a) The owner ratifies all nine as they stand, which accepts three waivers and fourteen dropped Learnings unseen.
- (b) The owner re-reviews the three full-review phases (`simple-login.backend.2`, `simple-login.web.3`, `simple-login.integration.1`) in person and ratifies the other six.
- (c) The owner re-reviews all nine, about one review sitting per phase.

**Lands in:** each of the nine `hsdd/verify/simple-login.*.verification.md` `## Sign-off`.

**A-3 · Do the residual verification gaps get work?** (F-6, F-7)

- (a) Waive both, with reasons, in the next execution plan.
- (b) Route F-7, and F-6 for each message that H-2 found unheard, through I-1.
- (c) Route F-6 only where H-2 failed, and waive F-7.

**Lands in:** the intake record that I-1 writes, or the waiver table of the next plan.

**A-4 · Does the delivered campaign get a milestone document?** (no finding)

- (a) Run `hsdd-milestone` now for the 21 delivered phases, after H-1 and H-3, so that the next checkpoint can seal it.
- (b) Skip this campaign and open the first milestone document with the next one, which leaves the delivery recorded only in progress reports.

**Lands in:** `hsdd/management/YYYY-MM-DD-milestones.md`, or the Milestone gate status of the next progress report.

**A-5 · Which of the proposed guardrails 1 to 7 are accepted?** (F-7, F-11, F-12, F-17, F-23)

- (a) Accept a guardrail as written.
- (b) Accept it with amended wording, for example guardrail 1, whose factor of 1.6 undercounted against the observed 1.96.
- (c) Reject it.

**Lands in:** the Guardrails section of the next execution plan, where accepted rules keep their numbers.

**A-6 · Are the twelve delegated sign-offs of 2026-11-01 accepted as the owner's, and which dropped Learnings re-open?** (F-10, F-11, F-16)

- (a) Ratify all twelve as they stand, and the Learnings stay dropped, so backend D7 and the `DELETE` table of booking-api@v1 describe a service that differs from the shipped one.
- (b) Ratify all twelve and re-open the Learnings where governance text says less than the code, through C-6.
- (c) Re-review the eight full-review phases in person, ratify the four others, and settle the Learnings in those sittings.

**Lands in:** each of the twelve verification docs' `## Sign-off`, and the governance files that C-6 edits.

**A-7 · Is the review of the planning run's decisions accepted as the owner's?** (F-13)

- (a) Ratify the 33 review lines.
- (b) The owner reviews in person the nine decisions that the run's report lists first (DEC-013, DEC-037, DEC-046, DEC-047, DEC-154, DEC-156, DEC-187, DEC-195, DEC-198) and ratifies the rest, about one hour.
- (c) Review all 33 in person.

**Lands in:** `hsdd/judgement/decision-reviews.jsonl`, one line per decision reviewed, with the owner as reviewer.

**A-8 · Which room-local range form stands?** (F-12)

- (a) Keep the shipped form `(Wed 4 Nov 16:30 to Wed 4 Nov 17:30 in London)`, and the owner withdraws the disagree with a review line.
- (b) Show the date once per range, `(Wed 4 Nov 16:30 to 17:30 in London)`, which amends ADR-002 Decision 7 (C-7) and then changes `formatRange` in `web/src/time/time.ts` through I-1.

**Lands in:** ADR-002 and the intake record of I-1 under (b), or `hsdd/judgement/decision-reviews.jsonl` under (a).

**A-9 · Which web follow-ups get a change request?** (F-15)

- (a) One intake through I-1 for the items kept, together with the flaky test of F-14.
- (b) Waive all six items, and I-1 carries F-14 and whatever A-3 and A-8 keep.

**Lands in:** the intake record that I-1 writes, or the waiver table of the next plan.

**A-10 · Which upstream asks does the owner raise?** (F-13)

- (a) Raise both: E-2 asks the authors of RFC-001 for an amendment or a version-2 RFC, and E-3 asks product whether PRD v2 keeps the 3-second target.
- (b) Raise E-3 only, and record RFC-001 as overtaken in place.
- (c) Raise neither, and record the reasons.

**Lands in:** the External tracks of the next plan, and any answer enters the tree through `hsdd-intake`.

**A-11 · Is the tree's verification template refreshed?** (F-22)

- (a) Copy the bundled template over the tree's copy, verbatim, through H-7, so that a delegated sign-off names the person it answers to.
- (b) Keep the tree's copy, and every phase's switch keeps reporting the difference.

**Lands in:** `hsdd/templates/verification.md`.

### Exit

- [ ] A-1 is decided and written in `hsdd/contract/profile-api.md`.
- [ ] A-2 is decided and written in each of the nine verification docs' `## Sign-off`.
- [ ] A-3 is decided and written in the intake record of I-1, or the waiver table of the next plan.
- [ ] A-4 is decided and written in a milestone document, or the next progress report.
- [ ] A-5 is decided and written in the Guardrails section of the next plan.
- [ ] A-6 is decided and written in each of the twelve verification docs' `## Sign-off`.
- [ ] A-7 is decided and written in `hsdd/judgement/decision-reviews.jsonl`.
- [ ] A-8 is decided and written in ADR-002 or `hsdd/judgement/decision-reviews.jsonl`.
- [ ] A-9 is decided and written in the intake record of I-1, or the waiver table of the next plan.
- [ ] A-10 is decided and written in the External tracks of the next plan.
- [ ] A-11 is decided and written in `hsdd/templates/verification.md`.

### Unblocks

- **Backend lane:** C-1 can start after C-5.
- **Owner:** C-6, C-7, H-1, H-3, H-4, H-7, I-1 and M-1 can start as the decisions A-2, A-3, A-4, A-6, A-7, A-8, A-9 and A-11 allow.

## Step tables

### Governance repairs

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| C-1 | Backend 🤖 | Move profile-api@v1 to `deprecated` with the sunset date of A-1. | Sync A, C-5 | F-1 | ☐ |
| C-4 | Owner 🤖 | Link the row of OQ1 to external track E-1. | none | F-5 | ☐ |
| C-5 | Backend 🤖 | Move the three migrated consumers of profile-api@v1 to `former_consumers`. | none | F-18 | ☐ |
| C-6 | Owner 🤝 | Apply the Learnings that A-6 re-opens through their owning skills. | Sync A | F-11 | ☐ |
| C-7 | Owner 🤖 | Amend ADR-002 Decision 7 for a same-date room-local range if A-8 chooses (b). | Sync A | F-12 | ☐ |
| C-8 | Owner 🤖 | Link ADR-001 and `simple-login.integration` in both directions. | none | F-19 | ☐ |
| C-9 | Owner 🤝 | Settle the Consumes lines of `simple-login.web.3` and `.4` against the consumers of auth-api@v1. | none | F-4 | ☐ |
| C-10 | Owner 🤝 | Make the `### Decisions` section of the backend and web node specs readable to the atlas script. | none | F-24 | ☐ |

### Human steps

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| H-1 | Owner 👤 | Ratify or re-review the nine sign-offs of 2026-10-30 as A-2 decides. | Sync A | F-2 | ☐ |
| H-2 | Web 👤 | Listen with VoiceOver for the product's four kinds of message. | none | F-6 | ☐ |
| H-3 | Owner 👤 | Ratify or re-review the twelve delegated sign-offs as A-6 decides. | Sync A | F-10, F-16 | ☐ |
| H-4 | Owner 👤 | Review the planning run's decisions in person as A-7 decides. | Sync A | F-13 | ☐ |
| H-5 | Owner 👤 | Run the deferred fresh-clone, time-zone and September checks. | none | F-17 | ☐ |
| H-6 | Owner 👤 | Report the HSDD findings upstream and recover the three that exist only as titles. | none | F-22 | ☐ |
| H-7 | Owner 👤 | Copy the bundled verification template over the tree's copy if A-11 chooses (a). | Sync A | F-22 | ☐ |

### Follow-up work

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| I-1 | Owner 🤖 | Route the flaky test and the follow-ups that Sync A keeps through one `hsdd-intake`. | Sync A, H-2, C-7 | F-6, F-7, F-12, F-14, F-15 | ☐ |
| M-1 | Owner 🤖 | Generate the milestone document if A-4 chooses (a). | Sync A, H-1, H-3 | none | ☐ |

### Sync A

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| R-1 | Owner 👤 | Confirm the date of Sync A with both developers and send them this plan. | none | F-23 | ☐ |

### Waived

| Finding | Reason |
|---|---|
| F-8 | The gate evidence of the two signed docs is `npm test`, and the screenshots they cite are outside the project. |
| F-20 | The previous history is not available, the phases counted done before `a029273` rest on verification docs that this pass read, and a historical document is not rewritten. |
| F-21 | The intake record is dated and outside the chain rules, and every touched or drafted contract's `## Versioning` cites it, so nothing is lost. |

## Step details

### C-1 · deprecate profile-api@v1 🤖 (Backend)

**Prompt:**

```
/hsdd-contract deprecate profile-api@v1 with sunset date {the date of A-1} per hsdd/management/2026-11-08-execution-plan.md (C-1, finding F-1). Every v1 consumer has a v2 phase with its verification doc on main (simple-login.web.4 replaces web.1 and web.3; simple-login.integration.2 replaces integration.1), C-5 has moved those three to former_consumers, and the producer has served profile-api@v2 only since simple-login.backend.3; its newest producing phase, simple-login.backend.4, produces v2 only. Set status: deprecated, record the sunset date and the reason in ## Versioning, keep the schema and fixtures, and regenerate the registry. Do not retire v1 in this run.
```

**Validate:** `hsdd/contract/profile-api.md` reads `status: deprecated` with the sunset date in `## Versioning`, `hsdd/contract/INDEX.md` shows v1 as `deprecated`, and root `npm test` is still green.

### C-4 · link OQ1 to E-1 🤖 (Owner)

**Prompt:**

```
/hsdd-reconcile link OQ1 to its external track per hsdd/management/2026-11-08-execution-plan.md (C-4, finding F-5). OQ1 in hsdd/spec/simple-login.md waits on "ext: product"; hsdd/conventions.md says to link the execution plan's E-track where one exists, and this plan carries E-1 for OQ1. Add the E-1 link, with this plan's filename, to the Waits on cell of OQ1. Its status stays OPEN; nothing else changes.
```

**Validate:** the row of OQ1 in `hsdd/spec/simple-login.md` names `E-1` and `2026-11-08-execution-plan.md` and still reads `OPEN`.

### C-5 · move the migrated consumers of profile-api@v1 🤖 (Backend)

**Prompt:**

```
/hsdd-reconcile move the migrated consumers of profile-api@v1 per hsdd/management/2026-11-08-execution-plan.md (C-5, finding F-18). simple-login.web.1 and simple-login.web.3 migrated to profile-api@v2 in simple-login.web.4, and simple-login.integration.1 in simple-login.integration.2, each with its verification doc on main. Move those three phase ids from consumers to former_consumers in hsdd/contract/profile-api.md, creating the key, and delete none. Leave status as it is: the deprecation is C-1, after A-1 of Sync A. Regenerate the registry.
```

**Validate:** the front matter of `hsdd/contract/profile-api.md` has `former_consumers` naming the three phases, `consumers` names none of them, `status` still reads `stable`, and the profile-api v1 row of `hsdd/contract/INDEX.md` matches.

### C-6 · apply the re-opened Learnings 🤝 (Owner)

**Prompt:**

```
/hsdd-phase-plan simple-login.backend and simple-login.web: apply only the verification-doc Learnings that A-6 of Sync A re-opened, per hsdd/management/2026-11-08-execution-plan.md (C-6, finding F-11): {the re-opened Learnings, by doc and line}. Candidates: backend D7 states that a 23P01 or 40P01 reaching the store is answered "never by a 5xx", but the store (simple-login.backend.6) makes at most 3 attempts under the room's lock, then throws, and pins READ COMMITTED, which D7 does not name (hsdd/verify/simple-login.backend.6.verification.md, Learnings 1 and 3); the Verification line of simple-login.backend.6 checks the race window for "deadlock detected" only, where the doc counted every ERROR line (Learning 4); the Verification line of simple-login.web.6 says nothing outside web/src/time/ calls Intl.DateTimeFormat, which a shipped test file does (web.6 L1, L2); web D1 (a 401 ends only the session whose token received it), D3 or D10 (how a message is announced) and D4 (where focus goes on a screen change) per hsdd/verify/simple-login.web.7.verification.md and simple-login.web.8.verification.md. Record what the shipped code does; propose a code change only where I ask for one, and hand it to I-1. Leave shipped phases' Scope text as written and note any change beside it.

/hsdd-contract amend booking-api@v1 per hsdd/management/2026-11-08-execution-plan.md (C-6, finding F-11), only if A-6 re-opened it: the DELETE /api/bookings/{id} table has no 400 row, while the service (simple-login.backend.7) answers 400 VALIDATION_FAILED to a DELETE whose body Fastify refuses, which only a body over 1 MiB reaches (hsdd/verify/simple-login.backend.7.verification.md, Learning 1). Classify the change against the Versioning of booking-api@v1, ask me before anything other than a compatible clarification, keep the schema and fixtures valid, and regenerate the registry.
```

**Validate:** each Learning that A-6 re-opened has a matching edit in the file it names, the edits cite this step, and root `npm test` is still green; under A-6 (a) tick the step as not needed.

### C-7 · amend ADR-002 Decision 7 🤖 (Owner)

**Prompt:**

```
/hsdd-adr amend ADR-002 per hsdd/management/2026-11-08-execution-plan.md (C-7, finding F-12, A-8 option (b) of Sync A; run only under (b)). Decision 7's first bullet gives every time off its line's date its own date, so on the Rooms screen a room-local range whose two ends fall on the same other date repeats it: "(Wed 4 Nov 16:30 to Wed 4 Nov 17:30 in London)", which simple-login.web.8 shipped. The owner's review of DEC-032 (hsdd/judgement/decision-reviews.jsonl) chose: a range whose two ends fall on the same other date shows that date once, "(Wed 4 Nov 16:30 to 17:30 in London)". State that rule with its example, as an amendment if the decision is kept, or as a superseding ADR if you judge it changed, and regenerate the registry. The web change goes through I-1, not this session.
```

**Validate:** Decision 7 of `hsdd/adr/002-time-model.md` states the once-per-range rule with that example and `## Amendments` has a dated line citing this step, or a superseding ADR is listed in `hsdd/adr/INDEX.md`; under A-8 (a) tick the step as not needed.

### C-8 · link ADR-001 and the integration node 🤖 (Owner)

**Prompt:**

```
/hsdd-adr ADR-001: add simple-login.integration to affects, per hsdd/management/2026-11-08-execution-plan.md (C-8, finding F-19). The node's Overview and simple-login.integration.3's Scope (f) rest on ADR-001's in-memory sessions (a restart of the service ends every token, auth-api@v1 G3), and the Success test of integration.3 asserts it, but the node's Governed by lists only ADR-002 and the affects of ADR-001 omits the node. Add the node to affects and ADR-001 to its Governed by, in hsdd/spec/simple-login.integration.md and in its embedded summary in hsdd/spec/simple-login.md, as your bidirectional-link rule says; leave the shipped phases' lines as written. This is a link fix; the decision does not change. Regenerate the registry.
```

**Validate:** the `affects` line of `hsdd/adr/001-session-tokens.md` names `simple-login.integration`, the node's Governed by in both spec files names ADR-001, and the ADR-001 row of `hsdd/adr/INDEX.md` matches.

### C-9 · the Consumes lines of web.3 and web.4 🤝 (Owner)

**Prompt:**

```
/hsdd-reconcile align the plans after the contract moved, per hsdd/management/2026-11-08-execution-plan.md (C-9, finding F-4). Since 2026-10-31 the consumers of auth-api@v1 name simple-login.web.3 and simple-login.web.4, whose App tests read its login-success fixture (web/src/App.test.tsx), but their Consumes lines in hsdd/spec/simple-login.web.md name only profile-api@v1 and profile-api@v2. Ask me whether the Consumes lines of the two shipped phases gain auth-api@v1 or stay as written with a note in the node's plan; apply my answer and nothing else.
```

**Validate:** the two Consumes lines in `hsdd/spec/simple-login.web.md` name `auth-api@v1`, or a dated note beside them says why they do not, and no other line changed.

### C-10 · make the Decisions sections readable to the atlas script 🤝 (Owner)

**Prompt:**

```
/hsdd-phase-plan simple-login.backend and simple-login.web: the atlas script (hsdd/scripts/checkpoint/atlas.mjs) warns, per hsdd/management/2026-11-08-execution-plan.md (C-10, finding F-24), that the section "Decisions" at line 122 of hsdd/spec/simple-login.backend.md and line 95 of hsdd/spec/simple-login.web.md could not be read as a phase section (heading or field form). Both sections are "### Decisions", at the heading level of the phase sections. Ask me whether the tree changes (the heading level of the two sections) or the form is the one HSDD writes, in which case stop and tell me, since the fix is then in the script and H-6 reports it upstream. Apply my answer and nothing else; leave the text of every shipped phase as written.
```

**Validate:** `node hsdd/scripts/checkpoint/atlas.mjs --date 2026-11-08` run on a scratch copy of the tree prints no warning for these two files and lists the same 21 phases.

### H-1 · ratify or re-review the nine sign-offs of 2026-10-30 👤 (Owner)

**Why:** the nine phases before PRD v2 are signed by an owner proxy that names no person, so their evidence chain stops at an agent (F-2).

**Do:**

- [ ] Take the answer to A-2 from Sync A.
- [ ] Under (b) or (c), for each phase in scope, read the phase's diff, run `npm test` from the project root, and add your own line under `## Sign-off` in `hsdd/verify/simple-login.{phase}.verification.md`.
- [ ] Under (a), and for the phases that (b) leaves out, append `- Ratified by Purbo Mohamad, {date}` under `## Sign-off` in each remaining doc.
- [ ] Confirm or reverse the three proxy waivers: the screen-reader pass in `simple-login.web.2.verification.md` and `simple-login.web.3.verification.md` (take the result of H-2 into account), and the `cancelled`-flag test in `simple-login.web.3.verification.md`.
- [ ] Commit the edits on a branch and merge it to `main`.

**Done when:** each of the nine verification docs carries a ratification or re-review line by the owner on `main`.

### H-2 · hear the product's messages with VoiceOver 👤 (Web)

**Why:** every message of the product mounts in a `role="alert"` or `role="status"` element, which screen readers often skip, and nobody has listened (F-6).

**Do:**

- [ ] Check that nothing listens on 3000 or 5173 (`lsof -nP -iTCP:3000 -iTCP:5173 -sTCP:LISTEN`), then run `npm run dev` from the project root, which starts PostgreSQL first.
- [ ] Open `http://localhost:5173` in Chrome with VoiceOver on (Cmd-F5).
- [ ] Login: sign in as `ayu` / `sunset-42` (a wrong password) and listen for "Incorrect username or password."
- [ ] Sign in as `ayu` / `sunrise-42`, stop `npm run dev` with Ctrl-C, start it again (a restart signs everyone out, ADR-001), reload the tab, and listen for "Your session has expired. Please sign in again."
- [ ] Book: sign in as `budi` / `harbor-17`, press `Book a room`, book a free quarter hour later today and listen for "Booked.", then book the same time again and listen for the overlap message.
- [ ] Rooms' status line: run `npm --prefix backend run db:down`, change the date on Rooms, listen for the message that replaces the list, then run `npm --prefix backend run db:up`.
- [ ] Home's Cancel notice: open Home in two tabs, cancel the booking in the first, press Cancel on it in the second, and listen for "That booking was already cancelled."
- [ ] Stop `npm run dev` and check that both ports are free again.
- [ ] Append one change-log line per message to this plan (for example `- 2026-11-12: H-2: Booked. heard; expiry message not heard`), then tick the second Entry box of Sync A.

**Done when:** the change log of this plan holds a heard-or-not result for each of the six messages above, and the second Entry box of Sync A is ticked.

### H-3 · ratify or re-review the twelve delegated sign-offs 👤 (Owner)

**Why:** each PRD v2 phase was signed by Claude for the owner, and the delegate took ten waivers and dropped 53 Learnings (F-10, F-16).

**Do:**

- [ ] Take the answer to A-6 from Sync A.
- [ ] Under (c), for each full-review phase (`simple-login.backend.6`, `.backend.7`, `.web.6` to `.web.9`, `.integration.3`, `.integration.5`), read the merge diff (`git diff {merge}^1 {merge}`, with the merges listed by `git log --first-parent main`), run `npm test`, and add your own line under `## Sign-off`.
- [ ] Under (a) or (b), and for the four phases that (c) leaves out, append `- Ratified by Purbo Mohamad, {date}` under `## Sign-off` in each remaining doc.
- [ ] Confirm or reverse the ten waivers of `simple-login.backend.4`, `.backend.6`, `.web.7`, `.web.8`, `.web.9`, `.integration.4` and `.integration.5`, as listed in the Outstanding dispositions of their sign-offs.
- [ ] Give a disposition to the three Outstanding items that have none: in `simple-login.integration.3.verification.md` the service's inherited zone and whether twenty requests overlap inside the service, and in `simple-login.integration.5.verification.md` Outstanding 2 (the flaky test, routed to I-1).
- [ ] Under (b), write the list of re-opened Learnings into the change log of this plan for C-6.
- [ ] Commit the edits on a branch and merge it to `main`.

**Done when:** each of the twelve verification docs carries a ratification or re-review line by the owner on `main`, and the three Outstanding items each have a disposition.

### H-4 · review the planning run's decisions 👤 (Owner)

**Why:** only the delegate reviewed the 231 decisions of the planning run, so an accepted ADR and two product limits rest on no human's choice (F-13).

**Do:**

- [ ] Take the answer to A-7 from Sync A.
- [ ] Read "Decisions to look at first", "Upstream" and "Assumptions about the owner's intent" in `hsdd/auto/report/2026-10-31-intake-prd-simple-login-v2.md`.
- [ ] For each decision in the scope of A-7, read its entry in `hsdd/judgement/decisions.jsonl` and append one line to `hsdd/judgement/decision-reviews.jsonl` with yourself as reviewer: `agree` or `disagree`, a reason, and for a disagree your preferred answer and its impact.
- [ ] For DEC-032, write the answer to A-8.
- [ ] For each disagree that changes shipped behavior or a governance file, add a line to the change log of this plan, for I-1 or the next checkpoint.
- [ ] Commit on a branch and merge it to `main`.

**Done when:** `hsdd/judgement/decision-reviews.jsonl` on `main` carries a line with the owner as reviewer for each decision in the scope of A-7.

### H-5 · the deferred fresh-clone, time-zone and September checks 👤 (Owner)

**Why:** three docs deferred the fresh-clone check and one the laptop's time-zone change to a run that no step tracked, and the September check of `simple-login.web.6` was marked verified on other months (F-17).

**Do:**

- [ ] Stop `npm run dev` if it runs, and run `colima stop`.
- [ ] Clone the `main` of this repository into an empty directory and `cd` into it.
- [ ] Run `colima start`, `npm run install:all` and `npm test`, and expect exit 0 with backend 299, replay 46, web 387 and the build, runner 3 and browser 85, or the counts of a later `main`.
- [ ] Set the macOS time zone to one that is neither account's (for example Los Angeles), run `npm test` again, run `npm run dev`, sign in as `budi`, check that the booking times on Home match those before the change, and restore the zone.
- [ ] In Chrome, as `budi`, book a room on a September date within 365 days (for example 2027-09-15), then compare the date of the booking line on Home with the output of `node -e "console.log(new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date('2027-09-15')))"`.
- [ ] Append the three results to the change log of this plan.

**Done when:** the change log of this plan holds the fresh-clone gate result, the zone-change comparison, and the September date as Chrome shows it beside the date from Node.

### H-6 · report the HSDD findings 👤 (Owner)

**Why:** the build carried findings about HSDD itself into this tree, and three exist only as titles in sign-offs (F-22).

**Do:**

- [ ] In the HSDD repository, outside this tree, record the em dash in the title line of the bundled verification template, the phase contexts that link no input document (so the Screens wireframe of PRD v2 reached no web phase), the deferred Outstanding items that never reach the receiving phase's context, and, unless fixed there, the `## Produced` of the `hsdd-auto` intake record that names no contract (F-21).
- [ ] Recover the three findings that exist only as titles from the build run's own report or session: "hsdd-config rule disagreement" (`simple-login.backend.6.verification.md`), "Gate-backtick" (`simple-login.backend.7.verification.md`) and "plan-header" (`simple-login.integration.3.verification.md`), and record each upstream or note it as lost.
- [ ] Append one line to the change log of this plan that names where each finding went.

**Done when:** the change-log line names, for each finding above, where it was recorded or that it was lost.

### H-7 · refresh the verification template 👤 (Owner)

**Why:** the tree's template has no delegated sign-off form, so twelve delegated sign-offs were written against a template that does not describe them (F-22).

**Do:**

- [ ] Take the answer to A-11 from Sync A, and under (b) tick this step as not needed.
- [ ] Under (a), copy `.claude/skills/hsdd-config/templates/verification.md` over `hsdd/templates/verification.md` with `cp`, and touch no written verification doc.
- [ ] Commit on a branch and merge it to `main`.

**Done when:** `diff .claude/skills/hsdd-config/templates/verification.md hsdd/templates/verification.md` prints nothing on `main`, or the step is ticked as not needed.

### I-1 · route the follow-ups through one intake 🤖 (Owner)

**Prompt:**

```
/hsdd-intake follow-ups from hsdd/management/2026-11-08-execution-plan.md (I-1). Authority: a ticket raised by the checkpoint of 2026-11-08 and the answers of Sync A to A-3, A-8 and A-9: {the kept items}. Always included (F-14): web/src/App.test.tsx "checks a stored session and shows Home (AC-2.2)" saw 1 authorization header where it expected 2 in the first gate attempt of simple-login.integration.5 and passed in every gate since; the root npm test can fail on it. Candidates, only where Sync A kept them: F-7, the two AC-1.2 tests in e2e/login.spec.ts match "Incorrect username or password." with Playwright's exact: true, which collapses whitespace; F-6, each message that H-2 found unheard ({the result of H-2}); F-12 under A-8 (b), Rooms shows a room-local range's date once when both ends fall on the same other date, per ADR-002 Decision 7 as C-7 amended it (formatRange in web/src/time/time.ts and the tests that pin the old form); the F-15 items that A-9 kept: Rooms reloads the date after a refused booking, Booked. stays after a failed refetch, an unavailable Book refetches the date, focus after a screen change, a retry on Rooms, the wireframe differences.
```

**Validate:** a new `hsdd/management/*-intake-*.md` record exists with its class and handoff prompts, cites this plan and includes F-14, and if Sync A kept nothing else it holds F-14 alone.

### M-1 · generate the milestone document 🤖 (Owner)

**Prompt:**

```
/hsdd-milestone generate the milestone document for the simple-login campaign (the PRD, update 1 and PRD v2, 21 phases) with hsdd/management/2026-11-08-progress.md as its Basis, per hsdd/management/2026-11-08-execution-plan.md (M-1, A-4 of Sync A).
```

**Validate:** `hsdd/management/YYYY-MM-DD-milestones.md` exists and its Basis names `2026-11-08-progress.md`; under A-4 (b) no document exists and the step is ticked as not needed.

### R-1 · confirm the date of Sync A 👤 (Owner)

**Why:** the date proposed in the plan of 2026-11-01, 2026-11-02, passed with no recorded decision, and nine steps wait on the sync (F-23).

**Do:**

- [ ] Agree 2026-11-16, 60 minutes, or an earlier date after the Entry steps are done, with both developers.
- [ ] Send both developers this plan and the findings register of [2026-11-08-progress.md](2026-11-08-progress.md).
- [ ] At the sync, write each answer in the artifact that its decision lands in, before anyone leaves, and not afterwards.

**Done when:** the date is agreed, and the Exit boxes of Sync A are ticked on the day of the sync.

## External tracks

| Track | Owner | Status | Waits on | When the answer arrives | Phases waiting |
|---|---|---|---|---|---|
| E-1 | owner | open since 2026-10-29, not yet asked | OQ1, product | The answer, one origin behind a reverse proxy or two origins with CORS, enters the tree through `hsdd-intake` and opens the first deployment campaign. | none |
| E-2 | owner | proposed, opens on A-10 (a) | RFC-001 amendment, the authors of RFC-001 | An amended RFC-001 or an RFC for version 2 replaces the statements that the root spec records as overtaken (DEC-013, DEC-018, DEC-019). | none |
| E-3 | owner | proposed, opens on A-10 (a) or (b) | the 3-second target, product | If product restores "Home in under 3 seconds" to PRD v2 Success, an intake puts the check back in the AC-1.1 browser test (DEC-195). | none |

## Timeline

| Week | Backend lane | Web lane | Owner |
|---|---|---|---|
| 1 (2026-11-02) | none | none | none |
| 2 (2026-11-09) | C-5 | H-2 | R-1, C-4, C-8, C-9, C-10, H-5, H-6 |
| 3 (2026-11-16) | C-1 | none | H-1, H-3, H-4, C-6, C-7, H-7, I-1, M-1 |

## Guardrails

1. Proposed: A size estimate counts the tests that a test-first phase will write, and until a checkpoint recalibrates, a source-only estimate is multiplied by 1.6 (2026-10-30 progress report, Velocity).
2. Proposed: A browser assertion for a criterion that says "exactly" matches the whole raw text with an anchored pattern and never with Playwright's `exact: true`, which normalizes whitespace (F-7).
3. Proposed: A producer phase that turns the root gate red by design names, in its plan, the consumer phases that turn it green, and they land in the same window (`simple-login.backend.3`, 2026-10-30).
4. Proposed: A sign-off that changes the disposition of a Learning rewrites that Learning's own disposition, so that the doc states one (F-11).
5. Proposed: A review that disagrees with a decision lands, before the next phase that implements the decision starts, as an amendment to the decision's artifact or as a withdrawn review line (F-12).
6. Proposed: An Outstanding item is deferred only to a phase id or to a step of the current execution plan, and a deferral to anything else is a waiver and says so (F-17).
7. Proposed: A sync writes each answer in the artifact its decision lands in on the day of the sync, and a decision without that line counts as open at the next checkpoint (F-23).

## Change log

- 2026-11-08: created by the checkpoint of 2026-11-08.
