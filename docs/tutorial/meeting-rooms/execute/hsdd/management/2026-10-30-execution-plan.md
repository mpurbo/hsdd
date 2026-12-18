# simple-login · Execution plan (2026-10-30)

- **Date:** 2026-10-30
- **Supersedes:** none
- **Repo baselines:**
  - `execute@a82f99a` (branch `feat/tutorial-update`)
- **Companion docs:** [2026-10-30-progress.md](2026-10-30-progress.md) · [atlas.md](atlas.md) · [2026-10-30-intake-add-phone.md](2026-10-30-intake-add-phone.md)

## Legend

| Code | Name | Meaning | Defined in |
|---|---|---|---|
| C-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "C · governance repairs" |
| H-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "H · human steps" |
| I-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "I / M · follow-up work" |
| M-1 | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "I / M · follow-up work" |
| A-n | Decision | A question that a sync must answer. | The Agenda of its sync section below |
| E-n | External track | An answer that the project waits for from outside the team. | [External tracks](#external-tracks) below |
| F-n | Finding | A problem that the checkpoint found. | Findings register in [2026-10-30-progress.md](2026-10-30-progress.md) |
| OQn, OQ-Xn | Open question | A question that nobody has answered yet. | Open questions in the spec of its node, under `hsdd/spec/` |
| ADR-nnn | Architecture decision record | A decision that applies to several nodes. | `hsdd/adr/` |
| PE | Phase Equivalent | The size of one phase: about half a working day, with one review. | none, it is a unit |

How a step is run:

- 🤖 delegate: paste the prompt into a new agent session, then check its Validate line.
- 🤝 interactive: run the prompt with a person present. The person answers the agent's questions.
- 👤 human-only: a person does the work from the briefing. There is no prompt.

## Current state

- 9 of 9 phases are done.
- Update 1 is delivered, and its intake record `2026-10-30-intake-add-phone.md` is closed.
- The open work is in the contract lifecycle and the process, not in the build: the deprecation of profile-api@v1, the ratification of nine proxy sign-offs, two small verification gaps and three link fixes.

## Ownership split

| | Backend lane (backend developer) | Web lane (frontend developer) | Owner |
|---|---|---|---|
| **Nodes** | `simple-login.backend` | `simple-login.web` | `simple-login`, `simple-login.integration` (no lane named) |
| **Contracts** | `auth-api@v1`, `profile-api@v1`, `profile-api@v2` | none | none |
| **External tracks** | none | none | E-1 |

## Sync points

| Sync | When | Who | Agenda |
|---|---|---|---|
| Sync A | Mon 2026-11-02 (proposed), 30 min | owner, both developers | v1 sunset, sign-off ratification, verification follow-ups, milestone document, guardrails |
| Weekly | Mondays from 2026-11-09 (proposed), after each Friday checkpoint | everyone | review of the newest plan |

## Plan graph

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart LR
    SA{"Sync A<br/>A-1 to A-5"}

    subgraph backend_lane ["Backend lane"]
        C3["C-3<br/>auth-api consumers"]
        C1["C-1<br/>deprecate profile-api@v1"]
    end

    subgraph web_lane ["Web lane"]
        H2["H-2<br/>VoiceOver check"]
    end

    subgraph owner_lane ["Owner"]
        C24["C-2, C-4<br/>ADR-001 and OQ1 links"]
        H1["H-1<br/>ratify sign-offs"]
        I1["I-1<br/>intake follow-ups"]
        M1["M-1<br/>milestone document"]
    end

    SA -- "A-1" --> C1
    SA -- "A-2" --> H1
    SA -- "A-3" --> I1
    SA -- "A-4" --> M1
    H2 --> I1
    H1 --> M1

    style backend_lane fill:none,stroke:#2563eb,stroke-dasharray: 5 5,stroke-width:2px,color:#2563eb
    style web_lane fill:none,stroke:#059669,stroke-dasharray: 5 5,stroke-width:2px,color:#059669
    style owner_lane fill:none,stroke:#7c3aed,stroke-dasharray: 5 5,stroke-width:2px,color:#7c3aed

    style SA fill:#fef3c7,stroke:#d97706,color:#1e293b
    style C3 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style C1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style H2 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style C24 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style H1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style I1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style M1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
```

## Sync A · v1 sunset and sign-offs, Mon 2026-11-02 (gating)

### Entry

- [ ] H-2 is done, and its result for each of the two messages, announced or not, is in this plan's change log.
- [ ] C-2, C-3 and C-4 are done.
- [ ] Everyone has read the findings register in [2026-10-30-progress.md](2026-10-30-progress.md).

### Agenda

**A-1 · When does profile-api@v1 sunset?**

- (a) On 2026-11-06, the next checkpoint, which then routes the retirement; this clears the graph fastest, but the retirement must also deal with the `consumers` list, which still names the shipped phases `web.1`, `web.3` and `integration.1`.
- (b) On a later date, kept open for a reader outside the tree; this keeps a false five-field guarantee on the books longer, for a reader that the tree does not list (`external_consumers` is absent).

**Lands in:** the front matter `status` and the `## Versioning` of `hsdd/contract/profile-api.md`.

**A-2 · Are the nine owner-proxy sign-offs accepted as the owner's?**

- (a) The owner ratifies all nine as they stand, which costs minutes but accepts three waivers and fourteen dropped Learnings unseen.
- (b) The owner re-reviews the three full-review phases (`backend.2`, `web.3`, `integration.1`) in person and ratifies the six gate-only and spot-check ones, which spends human time where the tiers said review mattered.
- (c) The owner re-reviews all nine, which costs about one review sitting per phase.

**Lands in:** the `## Sign-off` of each `hsdd/verify/simple-login.*.verification.md`, as a ratification or re-review line by the owner.

**A-3 · Do the two remaining verification gaps, F-6 and F-7, get work?**

- (a) Waive both, with reasons, in the next execution plan.
- (b) Route F-7, and F-6 if H-2 found a message unannounced, through `hsdd-intake` as one change request. It catches a spacing-only edit to the one constant in `web/src/messages.ts`, which neither the browser tests nor the web gate's own tests catch today, but the phase's process artifacts will outweigh the few lines it changes.
- (c) Route F-6 only if H-2 found a message unannounced, and waive F-7. An unannounced expiry message fails AC-2.3 for a screen-reader user outright.

**Lands in:** a new intake record in `hsdd/management/`, or the Waived table of the next plan.

**A-4 · Does the delivered campaign get a milestone document?**

- (a) Run `hsdd-milestone` now, as recommended, since every leaf-parent is phase-planned, and stakeholders get a record backed by evidence that the PRD and update 1 shipped. It costs one run, and it follows H-1, because its seal rests on the sign-offs.
- (b) Skip this campaign and open the first milestone document with the next one. The delivery is then recorded only in progress reports.

**Lands in:** a milestone document in `hsdd/management/`, or under (b) the Milestone gate status of the next progress report.

**A-5 · Is each of the proposed guardrails 1 to 3 accepted?**

- (a) Accept it.
- (b) Reject it.
- (c) Accept it with amended wording.

**Lands in:** the Guardrails of the next execution plan.

### Exit

- [ ] A-1 is decided and written in `hsdd/contract/profile-api.md`.
- [ ] A-2 is decided and written in the `## Sign-off` of each verification document.
- [ ] A-3 is decided and written in an intake record, or in the Waived table of the next plan.
- [ ] A-4 is decided and written in a milestone document, or in the next progress report.
- [ ] A-5 is decided and written in the Guardrails of the next plan.

### Unblocks

- **Backend lane:** C-1 can start.
- **Owner:** H-1 can start.

## Step tables

### C · governance repairs

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| C-1 | Backend 🤖 | Move profile-api@v1 to `deprecated` with A-1's sunset date. | Sync A (A-1) | F-1 | ☐ |
| C-2 | Owner 🤖 | Add `simple-login` to ADR-001's `affects`. | none | F-3 | ☑ |
| C-3 | Backend 🤝 | Add the web phases that read auth-api@v1's fixtures to its `consumers`. | none | F-4 | ☑ |
| C-4 | Owner 🤖 | Link OQ1's row to external track E-1. | none | F-5 | ☐ |

### H · human steps

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| H-1 | Owner 👤 | Ratify or re-review the nine proxy sign-offs as A-2 decides. | Sync A (A-2) | F-2 | ☐ |
| H-2 | Web 👤 | Check with VoiceOver that both Login messages are announced. | none | F-6 | ☐ |

### I / M · follow-up work

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| I-1 | Owner 🤖 | Route the verification follow-ups that A-3 keeps through `hsdd-intake`. | Sync A (A-3), H-2 | F-6, F-7 | ☐ |
| M-1 | Owner 🤖 | Generate the milestone document of the delivered campaign. | Sync A (A-4), H-1 | none | ☐ |

### Waived

| Finding | Reason |
|---|---|
| F-8 | The screenshots only illustrate and the gate evidence is `npm test`, green again at `a82f99a`, so correcting the path would edit two signed verification docs for no gain in evidence, and Sync A may reopen it. |
| F-9 | Closed on 2026-10-30, when the first progress report, execution plan and atlas were written. |

## Step details

### C-1 · deprecate profile-api@v1 🤖 (Backend)

**Prompt:**

```
/hsdd-contract deprecate profile-api@v1 with sunset date {A-1's date from Sync A} per hsdd/management/2026-10-30-execution-plan.md (C-1, finding F-1). Every v1 consumer has a v2 phase with its verification doc on main (simple-login.web.4 replaces web.1 and web.3; simple-login.integration.2 replaces integration.1), and the producer has served profile-api@v2 only since simple-login.backend.3. Set status: deprecated, record the sunset date and the reason in ## Versioning, keep the schema and fixtures, and regenerate the registry. Do not retire v1 in this run.
```

**Validate:** `hsdd/contract/profile-api.md` reads `status: deprecated` with the sunset date in its `## Versioning`, `hsdd/contract/INDEX.md` shows v1 as `deprecated`, and the root `npm test` is still green.

### C-2 · link ADR-001 to the root node 🤖 (Owner)

**Prompt:**

```
/hsdd-adr ADR-001: add simple-login to affects, per hsdd/management/2026-10-30-execution-plan.md (C-2, finding F-3). hsdd/spec/simple-login.md carries Governed by: [ADR-001] and proposed the ADR in its Decisions section, but ADR-001's affects lists only simple-login.backend, simple-login.web and the three contracts. This is a link fix; the decision does not change. Regenerate the registry.
```

**Validate:** The `affects` line of `hsdd/adr/001-session-tokens.md` names `simple-login`, and the ADR-001 row of `hsdd/adr/INDEX.md` matches it.

### C-3 · complete auth-api@v1's consumers 🤝 (Backend)

**Prompt:**

```
/hsdd-contract amend auth-api@v1 consumers per hsdd/management/2026-10-30-execution-plan.md (C-3, finding F-4). simple-login.web.3 and simple-login.web.4 read auth-api@v1's login-success fixture in web/src/App.test.tsx (the sign-in step of the walk), and web.3's verification doc says it consumes auth-api@v1, but the contract's consumers list names only web.1, web.2, integration.1 and integration.2, and neither phase's Consumes line names it. Propose the consumers change (compatible metadata; the version stays v1). Ask me whether the shipped phases' Consumes lines in hsdd/spec/simple-login.web.md are corrected too or left as written with a note. Regenerate the registry.
```

**Validate:** `consumers` in `hsdd/contract/auth-api.md` includes `simple-login.web.3` and `simple-login.web.4` and the auth-api row of `hsdd/contract/INDEX.md` counts 6, or the session recorded why the list stays at 4.

### C-4 · link OQ1 to E-1 🤖 (Owner)

**Prompt:**

```
/hsdd-reconcile link OQ1 to its external track per hsdd/management/2026-10-30-execution-plan.md (C-4, finding F-5). OQ1 in hsdd/spec/simple-login.md waits on "ext: product"; hsdd/conventions.md says to link the execution plan's E-track where one exists, and this plan opens E-1 for OQ1. Add the E-1 link (with the plan's filename) to OQ1's Waits on cell. Its status stays OPEN; nothing else changes.
```

**Validate:** OQ1's row in `hsdd/spec/simple-login.md` names `E-1` and `2026-10-30-execution-plan.md`, and still reads `OPEN`.

### H-1 · ratify or re-review the sign-offs 👤 (Owner)

**Why:** Every phase is signed by an owner proxy, so the evidence stops at an agent, and three waivers and fourteen dropped Learnings were decided without the owner (F-2).

**Do:**

- [ ] Take A-2's answer from Sync A.
- [ ] Under (b) or (c), review each phase in scope again in person: read the phase's diff, run `npm test` from the project root, then add your own line under `## Sign-off` in the phase's verification document in `hsdd/verify/`.
- [ ] Under (a), and for the phases that (b) leaves out, append `- Ratified by NAME, YYYY-MM-DD` with your name and the date under `## Sign-off` in each remaining verification document.
- [ ] Confirm or reverse the three proxy waivers: the screen-reader pass in `simple-login.web.2.verification.md` and `simple-login.web.3.verification.md` (take H-2's result into account), and the `cancelled`-flag test in `simple-login.web.3.verification.md`.
- [ ] Commit the edits of the verification documents on `feat/tutorial-update`.

**Done when:** Each of the nine verification documents carries a ratification or re-review line by the owner, committed on `feat/tutorial-update`.

### H-2 · VoiceOver check of the Login messages 👤 (Web)

**Why:** The Login screen's message slot mounts with its content, and a live region inserted that way is often not announced, so a screen-reader user may never hear the expiry message of AC-2.3. The check was waived twice and listed for the owner (F-6).

**Do:**

- [ ] Check that nothing listens on 3000 or 5173 (`lsof -nP -iTCP:3000 -iTCP:5173 -sTCP:LISTEN`), then run `npm run dev` from the project root.
- [ ] Open `http://localhost:5173` in Safari with VoiceOver on (Cmd-F5).
- [ ] Sign in as `ayu` / `sunset-42` (a wrong password) and listen for "Incorrect username or password."
- [ ] Sign in as `ayu` / `sunrise-42`, stop `npm run dev` with Ctrl-C, start it again (a restart signs everyone out, per ADR-001), and reload the tab.
- [ ] Listen for "Your session has expired. Please sign in again." on arrival at Login.
- [ ] Stop `npm run dev` and check that both ports are free again.
- [ ] Append the result to this plan's `## Change log` (for example `- 2026-11-02: H-2: expiry message announced; AC-1.2 message not announced`), then tick Sync A's first Entry box.

**Done when:** Sync A's first Entry box is ticked, and the change log carries both results.

### I-1 · route the verification follow-ups 🤖 (Owner)

**When:** A-3 keeps F-6 or F-7 for work.

**Prompt:**

```
/hsdd-intake verification follow-ups from hsdd/management/2026-10-30-execution-plan.md (I-1), keeping only what Sync A's A-3 kept: {the kept items}. Authority: a ticket raised by the 2026-10-30 checkpoint. F-7: the two AC-1.2 tests in e2e/login.spec.ts match "Incorrect username or password." with Playwright's exact: true, which collapses whitespace, so a message with changed spacing passes; simple-login.integration.2 closed the same gap for the phone number with an anchored raw-text pattern. F-6 (only if H-2 found a message unannounced): the Login screen's message slot mounts with its content, so VoiceOver does not read the expiry message (AC-2.3) or the AC-1.2 message; result from H-2: {H-2's result}.
```

**Validate:** A new `hsdd/management/*-intake-*.md` record exists with its class and handoff prompts, or, when A-3 waived both, this box is ticked as not needed and the next plan's Waived table names F-6 and F-7.

### M-1 · generate the milestone document 🤖 (Owner)

**When:** A-4 chooses (a).

**Prompt:**

```
/hsdd-milestone generate the milestone document for the simple-login campaign (the PRD and update 1, nine phases) with hsdd/management/2026-10-30-progress.md as its Basis, per hsdd/management/2026-10-30-execution-plan.md (M-1, Sync A's A-4).
```

**Validate:** A milestone document exists in `hsdd/management/` and its `**Basis:**` line names `2026-10-30-progress.md`, or, when A-4 chose (b), this box is ticked as not needed.

## External tracks

| Track | Owner | Status | Waits on | When the answer arrives | Phases waiting |
|---|---|---|---|---|---|
| E-1 | owner | open since 2026-10-29, not yet asked | OQ1, product | The answer, one origin behind a reverse proxy or two origins with CORS, enters the tree through `hsdd-intake`, and the deployment campaign it opens is the first whose gate can include launch. | none: nothing in v1 waits on OQ1 |

## Timeline

| Week | Backend lane | Web lane | Owner |
|---|---|---|---|
| 1 (Fri 2026-10-30) | none | none | none |
| 2 (Mon 2026-11-02) | C-3, C-1 | H-2 | C-2, C-4, H-1, I-1, M-1 |

## Guardrails

1. Proposed: A size estimate counts the tests that a test-first phase will write, and until a checkpoint calibrates again, a source-only estimate is multiplied by 1.6. It comes from the Velocity of the progress report, where four of nine phases passed the ~400-line PE ceiling and estimates ran 1.64 times low.
2. Proposed: A browser assertion for a criterion that says "exactly" matches the whole raw text with an anchored pattern, never with Playwright's `exact: true`, which normalizes whitespace. It comes from integration.2's review finding and from F-7, the same gap in AC-1.2.
3. Proposed: A producer phase that turns the root gate red by design names in its plan the consumer phases that turn it green, and they land in the same window. It comes from backend.3, which left `npm test` red from 13:16 to 13:39 on 2026-10-30 in a planned window that both plans named, so nobody mistook it for a regression.

## Change log

- 2026-10-30: created by the checkpoint of 2026-10-30.
- 2026-11-01: C-2 and C-3 were ticked. ADR-001's `affects` names `simple-login` since `b304ae8` (hsdd-auto S03, DEC-022), and auth-api@v1's `consumers` names `simple-login.web.3` and `simple-login.web.4` since `2e46f32` (S06, DEC-056), so C-3's Validate line holds. C-3's question on the two phases' Consumes lines was left for the owner and carries forward as C-9.
