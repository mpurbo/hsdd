# Process log: simple-login, from PRD to running code

The complete record of one HSDD run, written from the run's own history.
The interactive walkthrough (`index.html` in this folder) summarizes it;
this file is the source the walkthrough cites.

This is the second recording of the tutorial. The first was made with the
v0.10.0 skills. Release v0.14.0 changes how the skills write their
documents, so the tutorial was recorded again from the same two inputs, as
a new run. Nothing below describes the first recording.

## How this run was done

- **The orchestrator.** One session of Claude Fable 5.2 in Claude Code ran
  the whole run on 2026-12-08. It ran no skill itself. Each HSDD step was
  one fresh agent that got the skill file, the project root and the
  owner's answers, and nothing of the earlier agents' context. The
  orchestrator committed after each agent.
- **Planning agents.** Steps 1 to 7, and the later rewrites and switches,
  ran on Claude Opus 5.5 at high effort. Every planning agent got the same
  brief, with the owner's twelve answers (listed under "Decisions for the
  owner" below).
- **Builders.** `gate-only` and `spot-check` phases were built by Claude
  Sonnet 5.5 at medium effort, `full-review` phases by Claude Opus 5.5 at
  high effort. A builder's only specification was its phase's superpowers
  context file (`hsdd-context/superpowers/{phase-id}.md`). It was told not
  to open the specs, the ADRs or the source documents, so that anything the
  context lacked would show up as a finding. The builders of backend.3 and
  integration.1 were also allowed to read the verification docs of earlier
  phases.
- **Reviews.** Every `full-review` phase was read by a second fresh agent
  (Claude Opus 5.5, high effort) before its commit. A reviewer wrote
  nothing. It reported to the orchestrator, which sent the findings back to
  the builder, and the builder applied them.
- **The human role.** The owner answered the tutorial's open questions
  before the run. Where a step used one of those answers, this log says
  **owner**. Where an agent or the orchestrator decided something the owner
  had not answered, this log marks it **[owner proxy]**: it is a decision
  for the owner to look at, not a fact. The owner delegated the review gate
  to the orchestrator. The seven Sign-offs are therefore delegated
  sign-offs (Step 9). Each one counts as done, and each waits for the owner
  to ratify it at the next checkpoint.
- **The skills were being finished during the run.** The skills were the
  ones of this repository's release branch while release v0.14.0 was being
  finished, and other agents worked on the release (the user's guide, the
  interactive guide, the changelog) in the same hours. The planning steps
  doubled as trials of the new skill texts. Where an agent reported that a
  skill left something open, the skill and the specification were fixed in
  this repository, with a test. Step 1 was run twice: the first result was
  discarded after fixes to `hsdd-spec`, and the step was run again. The
  recorded commit is the second run. The other steps were run once and
  kept, because their fixes wrote down the reading the agent had already
  taken.
- **Lockfiles are not committed.** `package-lock.json` is in `.gitignore`,
  as in the first recording, because this repository's pre-commit check can
  reject a lockfile's integrity hashes. The cost is in integration.1's
  second Learning: installs float within the version ranges, and the setup
  is `npm install`, not `npm ci`.
- **The orchestrator's mistake with Node.js.** The builders' brief at first
  did not say which Node.js to use, and the shell's default was Node 22.
  backend.1 and web.1 passed their gates on Node 22. The orchestrator then
  sent both builders back to run the gate on Node 24.18.0 and to correct
  their verification docs. This was the orchestrator's mistake, not a
  finding about HSDD. From then on the brief named Node 24.
- **Where things live.** `../execute/` is the repository the run produced:
  `hsdd/` (the inputs under `hsdd/context/`, the specs, ADRs, the contract,
  conventions, the verification docs), `hsdd-context/` (the phase
  contexts), `docs/superpowers/plans/` (one superpowers plan per phase),
  `backend/`, `web/`, `e2e/` and the root `package.json`.
- **The replay.** The run was made in a separate repository. Its history
  was then replayed into `../execute/`, one commit per commit of that
  repository, in the same order and with the same subjects. The run's
  subject "Step 9" (the last switch) became "Step 8c" here.
  `stages.json` in this folder names the replayed commit that closes each
  stage of the interactive page. Every commit this log names is a commit of
  this repository. One exception is inside the files: the stamp of each
  phase context (`spec 221ec9d` and so on) names a commit of the run's own
  repository. The four that appear are `221ec9d` (Step 6 here, `9d9bfaf`),
  `26fd691` (Step 7a, `1ab39ac`), `6a9e23f` (Step 8a, `da49afa`) and
  `2d9dbe2` (backend.3, `775afcb`).
- **Machine paths are replaced.** The replay changed one thing in the
  files. Three superpowers plans and three verification docs held a path
  of the machine the run was made on. In `../execute/` the path of the
  run's repository reads `{repository}` and the directory of Node.js 24
  reads `{node-24-bin}`. This was the orchestrator's second mistake: its
  brief gave the builders an absolute path, and three builders copied it
  into their plans.
- **Screenshots.** The two pictures in `screens/` were taken again from the
  finished app: headless Chrome, the real backend, signed in as `ayu`. The
  app has no stylesheet, so they show plain browser styling.
- **Times** are local time (WIB, UTC+7).

## Step 0: Inputs

- `hsdd/context/prd-simple-login.md`: an approved one-page PRD. Three user
  stories (sign in, see my profile, sign out), seven acceptance criteria
  (AC-1.1 to AC-3.1), the Login and Home screens as sketches, two demo
  accounts, the scope, the team ("One backend developer builds the service;
  one frontend developer builds the web app"), and two success criteria.
- `hsdd/context/rfc-simple-login.md`: an accepted RFC in ten sections. The
  API (two endpoints, one error envelope), the session model, scrypt
  passwords, Fastify for the backend, React and Vite for the web app,
  testing with shared example payloads, the repository layout, security
  notes, and what it leaves undecided.
- Both are the files of `../template/hsdd/context/`, unchanged.

Commit `c3140a2` (11:55).

## Step 1: Decompose the root (hsdd-spec)

**Prompt a participant would type:** "Write a high-level spec for
simple-login from @hsdd/context/prd-simple-login.md and
@hsdd/context/rfc-simple-login.md."

**The first attempt was discarded.** The first agent (launched 12:14)
reported six places where `hsdd-spec` left it to guess. The most important
one: it had nowhere to put the owner's answers about what the API answers
(answers 4, 6 and 7), so it wrote them as backend decisions D3 to D5, which
would state the same facts twice once the contract existed. The skill was
fixed (commit `54a6883`: an interface's answers belong to the contract and
get no node decision; `hsdd-adr` sets `Governed by`, not `hsdd-spec`; and
three more readings). The result was thrown away and the step was run again
at 12:20, with one addition to the report: a list of "Facts for
hsdd-contract".

What the second run did:

1. **Did not stop at "who builds what?".** The PRD's team section and the
   owner's answer 12 settle it, so the split follows the teams:
   `simple-login.backend` (backend developer), `simple-login.web` and
   `simple-login.integration` (both frontend developer, **owner**, answer 2).
2. **Wrote the root in the v0.14.0 shape.** A field block, a short
   Overview as a labelled list, one child-node table, a Dependencies
   section, Decisions and Sources. The Overview:

   ```markdown
   - **Primary flows:** A user signs in (US-1), sees their profile on Home (US-2) and signs out (US-3).
   - **Hard constraints:**
     - Exactly two endpoints (`POST /api/login`, `GET /api/me`).
     - No database. Two built-in demo accounts.
   ```

   The child-node table has one row per child with Team, Purpose,
   Consumes, Produces and the spec file. The root holds no embedded child
   block, edge table or contract matrix.
3. **One contract for both endpoints.** `login-api@v1` covers
   `POST /api/login`, `GET /api/me` and the error envelope **[owner proxy]**.
4. **Typed every edge, with two edges where a pair needs two.** The
   Dependencies diagram has a `contract: login-api@v1` edge from the
   backend to the web app and to the integration node, and two `hard`
   edges into the integration node that name the decisions they rely on:

   ```text
   backend -- "hard: the service's start and replay scripts (simple-login.backend D1)" --> integration
   web -- "hard: the web app's API client and dev server (simple-login.web D1, D2)" --> integration
   ```

   Below the diagram, the order of work: "Lane 1: simple-login.backend and
   simple-login.web run in parallel once `login-api@v1` is stable. Lane 2:
   simple-login.integration waits until simple-login.backend and
   simple-login.web have shipped."
5. **Wrote node decisions only where a node chose among alternatives.**
   Backend D1 (its four npm scripts and port 3000), web D1 (the API client
   `createApiClient(baseUrl)`, whose calls never reject and answer
   `UNAVAILABLE` when the backend gives no answer the contract describes),
   web D2 (the `check` script and the Vite dev server), D3 (error text by
   code), D4 (expiry noticed at the next profile read), D5 (backend
   unreachable), integration D1 (the root scripts) and D2 (no
   expired-session case). Choices that the RFC already fixes (the stacks,
   `sessionStorage`) stay in the Overview with their RFC citation.
6. **Proposed three ADRs**, each stating the decision the owner had already
   made (**owner**, answer 1): ADR-001 session model, ADR-002 one
   repository and one origin in development, ADR-003 shared example
   payloads.
7. **Passed three facts on to `hsdd-contract`** instead of writing them
   down: `id` is a string, `u1` and `u2`; the username is compared exactly;
   a field that is not a string or a body that is not JSON gets 400. The
   agent marked two parts as its own reading **[owner proxy]**: "exactly"
   also means no case folding, and the code for the 400 is
   `VALIDATION_FAILED`.
8. **Seeded conventions** from the skill's template with three edits:
   `**Coding method:** superpowers`, `**Teams:** multi-team`, and the
   open-question prefixes `B`, `W` and `I`. No open question was needed.

The skill fixes that followed this run are in commit `d3536ed`: a decision
with several parts is a nested list, a stack that a source fixes is not a
decision, and a pair of nodes with a contract and a `hard` dependency has
two edges.

Files: `hsdd/spec/simple-login.md` (623 words at this commit),
`simple-login.backend.md` (349), `simple-login.web.md` (570),
`simple-login.integration.md` (310), `hsdd/conventions.md`.

Commit `3618652` (12:25).

## Step 2: Record the cross-cutting decisions (hsdd-adr)

**Prompt:** "Write the three ADRs that hsdd-spec proposed in the root spec:
ADR-001, ADR-002 and ADR-003. I accept all three as proposed."

- Three files under `hsdd/adr/`, each born `accepted` (**owner**, answer
  1), each with a one-paragraph Context, a Decision of one sentence and a
  numbered list, and Consequences. ADR-001 in part:

  ```markdown
  2. A session lasts 30 minutes from sign-in. Using the session does not
     extend it.
  3. There is no logout endpoint. To sign out, the web app forgets its session
     token and sends no request.
  ```

- The root's three Decisions entries shrank to the id and the title
  (`- **ADR-001: Session model.**`), so each fact has one document.
- Each child spec gained a `Governed by` line: backend and web all three
  ADRs, integration ADR-002 and ADR-003.
- `affects` lists **[owner proxy]**: ADR-001 names the backend, the web app
  and `login-api@v1`, not the integration node. ADR-003 names the three
  nodes and the contract. The ports were left out of ADR-002, because
  backend D1 and web D2 already state them.
- ADR-003's Consequences put a requirement on the next step: "A running
  service cannot repeat two values of a fixture: the session token that
  `POST /api/login` returns, and its `expiresAt`. `login-api@v1` states
  how a check compares these two fields."
- `hsdd/scripts/gen-registry.mjs` was copied unchanged from the
  `hsdd-contract` skill and generated `hsdd/adr/INDEX.md`.

Commit `ee1fe29` (12:28).

## Step 3: Author the contract (hsdd-contract)

**Prompt:** "Define the login-api contract: the backend produces it, the
web app and the integration node consume it." The launch prompt also
passed on the three facts from Step 1.

`hsdd/contract/login-api.md` in the v0.14.0 shape: Interface, Guarantees,
Versioning and Validation.

- **Interface.** One error table (`VALIDATION_FAILED` 400,
  `INVALID_CREDENTIALS` 401, `UNAUTHORIZED` 401, each with one fixed
  `message`), then each endpoint. `POST /api/login` lists four cases that
  the service checks in order, "and answers with the first that applies".
  The 200 body is a table of three fields; the profile is a table of five.
- **Guarantees G1 to G5.** G1 is the owner's answer 6 in contract words:
  "The service compares `username` and `password` exactly as sent, with no
  trimming and no change of case."
- **Validation**, with labelled items for the schema format, the example
  payload and Replay:

  ```markdown
  - **Values of `given`:**
    - `none`: the case needs no state. The test sends the request as it is.
    - `session:ayu`: the test first sends the request of `login-ayu.json`, then puts the `token` of that answer in place of `{{token}}`.
  ```

- **Twenty fixtures** under `fixture/login-api/`: 14 for `POST /api/login`
  and 6 for `GET /api/me`. One file is one case: `case`, `given`,
  `request`, `response` and the `guarantees` it proves. For example
  `login-username-case.json` sends `"username": "Ayu"` and expects 401
  `INVALID_CREDENTIALS`, proving G1. Only `me-expired-token` is marked as
  not replayable in another process, because another process cannot move
  the service's clock.
- **The schema**, `schema/login-api.schema.json`, is JSON Schema draft-07.
  Its root describes one fixture file, and `definitions` hold the four
  bodies (`loginRequest`, `loginSuccess`, `profile`, `errorBody`) that a
  test checks a real answer against. The agent checked every fixture
  against the schema with a throwaway validator, because no validator was
  installed: all 20 passed.
- The contract starts `status: draft`, `phase_ids: provisional`, with
  first-phase guesses for `produced_by` and `consumers`.

Decisions **[owner proxy]**, among others: two of the three error messages
are the agent's own text; a `Content-Type` other than `application/json`
gets 400, not Fastify's 415; answer bodies allow no extra fields, so the
producer's replay catches a leaked hash; the fixture format gains
`rawBody` (a body that is not JSON) and the `{{token}}` placeholder.

Two of the agent's readings became skill text in commit `85fab70`: Schema
format says which part of the schema a real output is checked against, and
Replay says how a request carries a value that exists only at run time.

Commit `95b1a1c` (12:33).

## Step 4: Plan the phases, three leaf-parents (hsdd-phase-plan)

**Prompts:** "simple-login.backend is small enough to phase. Write its
phase plan." Then the same for `simple-login.web` and
`simple-login.integration`.

Three agents ran in parallel (launched 12:33), in one working tree. Each
wrote only into its own node's spec, and each was told to read a sibling's
spec only down to the end of its `## Decisions`, never its plan.

| Node | Phases | Tiers | Size (tasks) |
|------|--------|-------|--------------|
| simple-login.backend | 3 | gate-only, full-review, full-review | ≤6, ≤7, ≤7 |
| simple-login.web | 3 | gate-only, spot-check, full-review | ≤5, ≤4, ≤8 |
| simple-login.integration | 1 | full-review | ≤6 |

**Seven phases in all.** Each plan opens with a summary table and a
`**Default gate:**` line (backend `cd backend && npm run typecheck && npm
test`, web `cd web && npm run check`), and each phase's Scope is a list of
deliverables. backend.2 in part:

```markdown
- **Scope:**
  - Build in the account `ayu`: id `u1`, password `sunrise-42`, display name `Ayu Lestari`, email `ayu@example.com`, member since `2024-03-14` (PRD Demo accounts).
  - Store each password as a `scrypt` hash with its own salt, made with Node's built-in `crypto` (RFC §4). The source holds the salt and the hash, never the password.
```

What each planner chose **[owner proxy]**:

- **backend.** Types and the fixture rig first, then accounts, passwords
  and sessions, then the HTTP service. backend.3, not backend.1, produces
  `login-api@v1`, because its output is what the fixtures are replayed
  against. Its gate adds the contract replay, run inside the test process
  through `app.inject()`, so that `me-expired-token` is replayed too. The
  Scope writes out the demo accounts' values, because a phase context does
  not carry the PRD.
- **web.** web.2 (the API client) is `spot-check`, because every answer it
  handles comes from a fixture. The session token is kept under the key
  `simple-login.token`. web.2's gate adds `node src/api.ts`, which proves
  that Node.js 24 loads the client with no build step.
- **integration.** One phase, `e2e/run.ts`, run by Node.js 24 with no
  typecheck, because the root may have only the two scripts of answer 11.
  `dev` uses `concurrently --kill-others`. The run fails at once if port
  3000 already answers before it starts the service.

**Governance updates, emitted, not applied.** Each plan ended with a
`## Governance updates (pending reconcile)` section:

- backend: `confirm` `produced_by: [simple-login.backend.3]`; `amend` check
  1 of `POST /api/login` so that `application/json; charset=utf-8` counts
  as `application/json`; a `note` on the new `backend/` package.
- web: `confirm` consumers web.1 to web.3; two `note`s (the new `web/`
  package, and that `web/src/api.ts` imports only with `import type`).
- integration: `confirm` consumer integration.1; a `note` on the new root
  `e2e/` directory; and a **sibling need**:

  ```markdown
  - note: needs from `simple-login.web`: `web/src/api.ts` loads in Node.js 24 by type stripping when `e2e/run.ts` imports it by path, without Vite or Vitest. It uses only TypeScript syntax that Node.js can strip, and each relative import it has names its `.ts` file.
    - simple-login.web D1 says the module runs in Node.js 24, but not whether it runs without a build or test tool.
  ```

  The integration planner could not read the web plan, so it could not
  know that the web planner had already put the same rule into web.2's
  Scope and gate. The note hands the question to reconcile.

The planners' readings became skill text in commit `efb5604`: a phase that
a `hard` edge makes wait is exempt from the fixtures-first checklist item;
the replay command may run in the test process; `Produces` goes on the
phase whose output is replayed; a node draws only what its own phases wait
for; Dependencies names direct dependencies; and the sizing-floor example
is now a real merge candidate.

Commit `1fd1e71` (12:39).

## Step 5: Drain the governance updates (hsdd-reconcile)

**Prompt:** "Reconcile the phase plans: drain the pending governance
updates."

1. **Confirms.** `produced_by: [simple-login.backend.3]` replaced the
   provisional backend.1, and `consumers` became web.1, web.2, web.3 and
   integration.1. Both sides had confirmed, so `phase_ids` went to
   `final`.
2. **The amend.** Applied to check 1 of `POST /api/login`. Read strictly,
   the contract's own Versioning list calls "a new status or code for an
   existing case" breaking. **[owner proxy]** Not breaking, v1 kept: the
   contract was a draft and no consumer had shipped. No fixture was added
   for the charset case, so only backend.3's own tests can prove it.
3. **The sibling need.** Reconcile checked the integration's note against
   the web spec, the ADRs and the web plan. web.1 sets
   `erasableSyntaxOnly` and `verbatimModuleSyntax`; web.2 imports only with
   `import type`, and its gate runs `node src/api.ts`. Under
   `verbatimModuleSyntax` every `import type` is erased, so the module has
   no relative import left at run time. **[owner proxy]** The web side
   states the same fact, so the note was dropped. The skill had no row for
   a fact that follows from what a node states; commit `a48cede` added
   one.
4. **Notes** that restate a node's Owns or Scope were dropped.
5. **Status.** `phase_ids: final`, no open request, and the schema and
   fixtures exist, so `login-api@v1` went from `draft` to `stable`.
6. **Stamped** each drained section with one line, "Reconciled 2026-12-08
   by hsdd-reconcile. Drained entries are in git history.", and
   regenerated the registries. No collision, no open question to sweep.

Commit `9714670` (12:42).

## Step 6: Set up the coding method (hsdd-config, Setup)

**Prompt:** "Set up HSDD for superpowers."

- `hsdd/templates/verification.md` was copied unchanged from the skill.
- `**Coding method:** superpowers` was already in conventions (**owner**,
  answer 12). Setup's steps only read the method, so the agent wrote
  nothing to "record" it **[owner proxy]**.
- Companion skills: all the superpowers skills were installed; no language
  skill. So every derivative has constraints 1 to 10 and no constraint 11.
  The execution skill by tier: `executing-plans` for backend.1, web.1 and
  web.2, `subagent-driven-development` for the four `full-review` phases.

Commit `9d9bfaf` (12:44).

## Step 7: Switch the phase contexts (hsdd-config)

**Prompts:** "/hsdd-config simple-login.backend.1", and so on per phase.

Three agents ran in parallel (launched 12:44): one for the backend's three
phases, one for the web's three, and one for integration.1. Each switch
writes two files:

- `hsdd-context/{phase-id}.md`, the generic phase context: `## Goal` (the
  Scope items), `## Node`, `## Phase` (the phase's bullet block),
  `## Contracts` (Interface, Guarantees and Validation of each contract,
  copied verbatim), `## Decisions` (the Decision and Consequences of each
  ADR, and each node decision the phase cites), `## Discipline` and
  `## Links`.
- `hsdd-context/superpowers/{phase-id}.md`, the derivative: ten Global
  Constraints, a Plan check, and the generic context between markers. The
  equality check printed nothing for all seven phases.

**What each phase sees.**

- backend.1 and backend.2 neither consume nor produce the contract, but
  their Scope names it. So it is carried under the heading
  `### login-api@v1 · referenced · stable`, and the Discipline gains the
  line for a referenced contract. backend.3 carries it as `produces`, with
  the Contract replay line.
- The integration context carries the decisions of other nodes that its
  `hard` edges name: `simple-login.backend D1`, `simple-login.web D1` and
  `D2`, each under its own heading, such as
  `### simple-login.backend D1 · node decision`.
- ADR-003's Consequences name ADR-002 in passing. The filling rule did not
  bring ADR-002 in for backend.2 and web.2, but the self-contained gate
  requires its text. Both agents inlined it. Commit `021b522` made the
  rule say so, with four more readings from the three agents.

**A plan gap that the switch found and could not fix.** The web agent
reported (its reading 7) that web.3's Verification line tests what D5
decides ("With the backend stopped, Sign in changes nothing on the
screen"), but no Scope item of web.3 cites D5. A phase context carries
only the decisions that its phase cites, so the builder of web.3 would not
get D5's text. The switch may not edit a plan.

**Contexts written before the phases ran.** All seven were written at
planning time, so the switches warned that no dependency phase had shipped.
The integration agent was told to carry on and write a preview; it was
switched again in Step 8c.

Commit `343f7e4` (12:48).

### Step 7a: Rewrite web.3 to cite D5 (hsdd-phase-plan)

**Prompt:** "Rewrite the unshipped phase simple-login.web.3 so that it
covers the unreachable-backend behaviour of D5. Change nothing else in the
plan." Sending the gap back to the planner was the orchestrator's call
**[owner proxy]**.

web.3 was already at 8 Scope items and ≤8 tasks, so the planner put D5
into the two items it changes instead of adding a ninth **[owner proxy]**:

```markdown
  - Show the message of a failed sign-in by its `code` (D3): "Incorrect username or password." for `INVALID_CREDENTIALS` (AC-1.2). If sign-in ends with `UNAVAILABLE`, Login keeps its fields and message line as they are (D5).
```

The pending section gained an emission line that names the rewrite and
says "No governance changes." The planner reported that the skill did not
say which rules apply to a rewrite, how to write an emission with no
entry, or what a phase at the task limit does. Commit `e4c8882` answered
all three.

Commit `1ab39ac` (12:49).

### Step 7b: Switch web.3 again (hsdd-config)

**Prompt:** "/hsdd-config simple-login.web.3"

Both files were rewritten whole. The diff against the Step 7 context: the
spec stamp, the two changed Scope items (in Goal and in Phase), and a new
subsection `### simple-login.web D5 · node decision`. Nothing else
changed.

Commit `4d30c8c` (12:52).

## Step 8: Execute the phases, two lanes in parallel (superpowers)

The root's order of work lets the backend and the web app run in parallel
once `login-api@v1` is stable, so the two lanes started together at 12:48,
in the same working tree. Each builder was told which directory its phase
owns and that another agent worked in the other one. The integration phase
ran last, alone.

Every builder followed the same method: `superpowers:writing-plans` to
`docs/superpowers/plans/2026-12-08-{phase-id}.md`, the context's Plan
check, the plan's tasks test-first, the gate exactly as the context gives
it, and the verification doc at the depth of its tier. The four
`full-review` builders were told that, as one agent, they execute the
tasks themselves, one at a time, instead of dispatching subagents as
`subagent-driven-development` would.

| Phase | Tier | Model | Launched to commit | Tasks | Tests after (new) | Source + test lines |
|-------|------|-------|--------------------|------:|-------------------|---------------------|
| backend.1 | gate-only | Sonnet 5.5, medium | 12:48 to 12:51 | 5 | 25 (25) | 105 + 69 |
| web.1 | gate-only | Sonnet 5.5, medium | 12:48 to 12:51 | 5 | 9 (9) | 25 + 187 |
| web.2 | spot-check | Sonnet 5.5, medium | 12:51 to 12:53 | 3 | 40 (31) | 70 + 155 |
| backend.2 | full-review | Opus 5.5, high | 12:51 to 13:00 | 6 | 49 (24) | 130 + 242 |
| web.3 | full-review | Opus 5.5, high | 12:53 to 13:09 | 8 | 92 (52) | 189 + 593 |
| backend.3 | full-review | Opus 5.5, high | 13:04 to 13:21 | 7 | 158 (109) | 329 + 549 |
| integration.1 | full-review | Opus 5.5, high | 13:25 to 14:02 | 6 | 21 (21) | 287 + 312 |

Lines are the lines each phase's commit added under `src/`, `test/`,
`e2e/` and `web/index.html` (`git show --numstat`). Test counts are the
gate's counts in each verification doc, and they match a fresh run of the
three suites.

### simple-login.backend.1 (gate-only), 12:48 to 12:51

- **Plan:** 5 tasks. **Gate:** `cd backend && npm run typecheck && npm
  test`: `tsc` clean, 4 test files, 25 tests (one per fixture against the
  schema root, plus the loader, the body check and the types).
- **What went wrong.**
  - The gate first ran on Node 22, and the builder set `engines` to
    `>=22`. The orchestrator sent it back: `engines` became `>=24`, the
    gate was run again on Node 24.18.0 and the doc corrected. Nothing
    behaved differently.
  - Vitest erases type-only imports, so a test of the types passed before
    the types existed. The failing step had to be `npm run typecheck`. The
    red step for `ports.ts` was not captured the first time; it was
    recorded on the rerun.
- **Findings about the context.** The test-first constraint assumes the
  failing step is a test run, while a type-only task fails at the
  typecheck. The context said only that `SessionStore` "starts a session
  for a user id"; the builder chose `start(userId, expiresAt)`, which
  shaped backend.2.
- **Learnings:** two, both `dropped` with a reason.

Commit `f036b7d`.

### simple-login.web.1 (gate-only), 12:48 to 12:51

- **Plan:** 5 tasks. **Gate:** `cd web && npm run check`: 3 test files, 9
  tests. The dev server, with a stub listener on port 3000, forwarded
  `/api/me` to it.
- **What went wrong.** The Vite proxy was first written in its string
  shorthand, which the config test could not read; `import.meta.url` is not
  a `file:` URL under jsdom, so the fixture loader uses
  `import.meta.dirname`. The Node 22 rerun, as for backend.1; on Node 24
  `node -e "import('./src/types.ts')"` confirmed that Node's own type
  stripping loads the types.
- **Findings about the context.** "The stub fails the test" did not say
  how, and D1's client never rejects, so a throw inside the stub would turn
  into `UNAVAILABLE`. The stub records each mismatch, and an `afterEach`
  fails the test.

Commit `14432bb`.

### simple-login.web.2 (spot-check), 12:51 to 12:53

- **Plan:** 3 tasks (the context allowed 4). **Gate:** `cd web && npm run
  check && node src/api.ts`: 5 test files, 40 tests; `node src/api.ts`
  printed nothing. A call to a port where nothing listens resolves to
  `UNAVAILABLE`, tested with the real `fetch`.
- **What went wrong:** nothing.
- **Findings about the context.** `stubFetch` cannot replay
  `expired-session:*` cases, so `me-expired-token`'s answer is served
  directly. Seven fixtures cannot be sent by the client and are not
  replayed, as the Scope says.
- **Review:** none by an agent at this tier; the tier's check is part of
  the gate in Step 9.

Commit `43ddde6`.

### simple-login.backend.2 (full-review), 12:51 to 13:00

- **Plan:** 6 tasks. **Gate:** 9 test files, 49 tests. A named mutant that
  removes the dummy scrypt comparison failed 3 tests.
- **Design choices recorded at full-review depth:** `scryptSync`, because
  backend.1's `CredentialCheck.check` is synchronous (about 17 ms per
  attempt, measured once on this machine); the scrypt parameters written
  out; the stored hashes made once from the fixture passwords, so neither
  password appears in `backend/`; the dummy hash drawn at module load; the
  session store reads the injected clock in `lookup` and answers nothing
  from `expiresAt` on.
- **Findings about the context.** The expiry is split: the Scope says the
  store takes "expiry from the injected `Clock`", but backend.1's interface
  takes `expiresAt` from the caller. The builder exported
  `sessionExpiry(signInTime)` for the routes phase and did not change
  backend.1's interface. It also found that the verification template has
  no place for design rationale, and put it under "Design choices" in
  Observed.
- **Review: fix first.**
  1. *Kind 5, must fix.* A Learning was `dropped` on the ground that the
     routes phase's fixture replay would catch a wrong expiry. It would
     not: the Replay checks `expiresAt` against the schema only, and
     `me-expired-token` catches only a lifetime longer than 30 minutes. A
     routes phase that calls `store.start(id, new Date(now + 5 * 60_000))`
     passes all 20 fixtures and breaks G3.
  2. *Kind 1, minor.* The store does not apply the 30-minute lifetime
     itself. The reviewer called either answer defensible.
  3. *Kind 3, minor.* No test fails if `timingSafeEqual` is replaced by
     `Buffer.compare(...) === 0`.
- **What was done [owner proxy]**, by the orchestrator's ruling: the
  Learning was rewritten to state the gap, with the disposition
  `spec-updated (proposed, ...)` naming the two tests the routes phase
  needs, and the same item went under Outstanding. The port stays as
  backend.1 defined it, and the doc says the caller applies the lifetime.
  No mock of `node:crypto` was added; the doc says `timingSafeEqual` is
  checked by reading the code, and the builder ran the `Buffer.compare`
  mutant to show that it survives. The code did not change.

Commit `0c875e5`.

### Step 8a: Rewrite backend.3 from a Learning (hsdd-phase-plan)

**Prompt:** "Rewrite the unshipped phase simple-login.backend.3 so that it
covers the accepted Learning of simple-login.backend.2 about the session
lifetime at the HTTP boundary. Change nothing else in the plan."

The launch prompt told the planner that the owner accepts the Learning.
The owner's twelve answers do not cover it, so this log marks the
acceptance **[owner proxy]**.

backend.3 was below the task limit of one phase, so it gained a Scope item
and its size went from ~350 lines and ≤7 tasks to ~390 lines and ≤8 tasks:

```markdown
  - Add two tests of G3 at the HTTP boundary on the injected clock: the `expiresAt` of a `POST /api/login` answer equals the clock's time plus 30 minutes, and `GET /api/me` with that token still answers 200 at 30 minutes minus 1 ms. The fixture replay cannot catch a shorter lifetime, because it checks `expiresAt` against the schema only and `me-expired-token` catches only a longer one.
```

The first Scope item now says that `POST /api/login` starts each session
with `sessionExpiry(clock.now())`. The Verification line gained a check on
the running service. The emission line names the verification doc whose
Learning asked for the rewrite. Commit `49376cd` turned the planner's
three readings into skill text: the form of the emission line, its reason,
and which task limit applies.

Commit `da49afa` (13:02).

### Step 8b: Switch backend.3 again (hsdd-config)

**Prompt:** "/hsdd-config simple-login.backend.3"

Both files were rewritten whole. Both dependency phases now had
verification docs on the main line, so no warning. The derivative's task
cap went from 7 to 8. The agent reported that the fixed Discipline text
"propagates the change into this phase's branch" names a branch this
project does not have, because phases are built on the main line; the rule
forbids rewording template text, so it stayed.

Commit `eff12fa` (13:04).

### simple-login.web.3 (full-review), 12:53 to 13:09

- **Plan:** 8 tasks. **Gate:** 11 test files, 92 tests after the review
  (91 before), with no `act(...)` warning.
- **Design:** a pure core in `web/src/text.ts` (the text per code, the date
  format); `App` owns one `View` type and is the only writer of
  `sessionStorage`; late answers are dropped where they arrive (an
  effect-local flag on Home, a ref on Login); `useEffectEvent` so that
  Home reads the profile once per showing (D4); no `StrictMode`, which
  would send two profile reads per showing in development.
- **Browser check without a backend.** The builder drove the installed
  Chrome headless over the DevTools protocol, with no dependency added.
  Login rendered its heading, fields and a disabled button; Sign in with no
  backend sent one request, answered 502 by Vite's proxy, and the screen
  did not change. The part that needs the running backend (sign in as
  `ayu`, Home, reload, Sign out) went under Outstanding.
- **What went wrong.** Two planned pieces survived their mutants and were
  removed: a submit guard (HTML already blocks Enter while the default
  button is disabled) and a `key` on Home (App never goes from Home to
  Home). Three tests passed at red because they assert that nothing
  changes; each was shown to fail against a named mutant.
- **Findings about the context.** Four choices the context does not
  settle, each recorded: Login keeps its fields after any failed sign-in;
  Sign in stays enabled while a request is pending; `memberSince` has no
  leading zero on the day; no `StrictMode`.
- **Review: fix first, no behaviour gap and no bug.** The orchestrator
  asked the reviewer for a view on the four choices; it agreed with each.
  1. *Kind 5, minor.* The first Learning's disposition said
     `spec-updated` for a spec edit that never happened.
  2. *Kind 5, minor.* The rationale on a double click claimed App always
     keeps the first token; that holds only if React commits Login's
     unmount before the second answer.
  3. *Kind 3, minor.* Only the username side of "exactly as typed" was
     tested; a mutant `password.trim()` survived.
- **What was done [owner proxy]**, by the orchestrator's ruling: the
  Learning states the proposed sentence for D3 and its disposition is
  `dropped (pending the reviewer: ...)`, because the template has no form
  for an undecided Learning; the rationale was reworded; one test was
  added ("the password is sent exactly as typed, spaces included"), and
  mutant M9 (`password.trim()`) fails it. A new Learning, from the
  reviewer's remark on the date fallback: the web.2 client checks
  `memberSince` only as a string, so the fix belongs in an appended phase
  of the web node.

Commit `3e72c12`.

### simple-login.backend.3 (full-review), 13:04 to 13:21

- **Plan:** 7 tasks. **Gate:** 16 test files, 158 tests; the contract
  replay alone, `cd backend && npx vitest run test/contract.test.ts`, 21
  tests (a count check and one per fixture, `me-expired-token` included).
- **The running service.** `npm start`, then `npm run replay` against it:
  19 `pass`, `skip me-expired-token`, `19 passed, 1 skipped, 0 failed`. A
  sign-in answered an `expiresAt` 30 minutes after the request. A wrong
  password and an unknown username got the same 401 body. The service's 62
  lines of output held no password and no token.
- **The two tests that backend.2 owed** are in `app.test.ts`. A named
  mutant with a 5-minute lifetime passes the contract replay and fails
  `app.test.ts`, which shows the Learning was right.
- **Design:** Fastify's body parsers are removed, and one pure function
  decides cases 1 and 2 of the contract in order; the request log keeps
  only the method and the path; one replay core serves both the in-process
  test and the `replay` script. The builder chose the host `localhost`, and
  Fastify bound both `127.0.0.1` and `::1`, which covers the proxy target
  `http://localhost:3000` of web D2.
- **What went wrong.** The plan assumed that Fastify logs its JSON parse
  error with a message that quotes the body. A direct check showed Fastify
  5.12 uses a fixed message. The plan, a comment and one test request were
  corrected; the design stayed.
- **Findings about the context.** It cites RFC §1, §7 and §9 without their
  text, so the builder read "§9" from its own Scope wording. It names no
  listen host. "Every error answer has this body" conflicts with Fastify's
  own 404, 413 and 500.
- **Review: fix first, the code needs no change.** The orchestrator asked
  the reviewer to probe the live service with requests the fixtures do not
  cover.
  1. *Kind 1, must fix, the doc only.* The builder had recorded the
     answers in Fastify's shape as a `dropped` Learning. The context's
     Discipline says a contract gap found mid-phase is written under
     Outstanding, in request or amend wording, and never improvised around.
  2. *Kind 5, minor.* There are more such answers than three: a wrong
     method on a contract path, a malformed URL, a `Content-Length` longer
     than the body, and a body over 1 MiB with `text/plain` (413 where case
     1 says 400).
  3. *Kind 2, minor.* Two `Authorization` headers: Node keeps the first,
     so a valid token followed by junk answers 200 and the reverse order
     answers 401.
- **What was done [owner proxy]**, by the orchestrator's ruling: an
  **amend request on `login-api@v1`** under Outstanding, for
  `hsdd-contract`, listing every class the builder confirmed on the live
  service and three options for the person who signs off:
  - (a) state a body limit of 1 MiB and answer 413 in the contract's body
    with a new code such as `PAYLOAD_TOO_LARGE`, and scope "every error
    answer" to the two endpoints and their methods;
  - (b) scope the contract to well-formed requests within the transport
    limits, with no shape for answers outside them;
  - (c) map an oversized body to 400 `VALIDATION_FAILED` (not
    recommended: its fixed message would be false, and case 3 would be
    contradicted).

  The repeated header became a Learning, `contract-bumped (login-api@v1,
  proposed in the amend request ...)`, and one more line of the request.
  The code did not change. The amend request is open for the owner.

Commit `775afcb`.

### What the reviews of the lane phases caught

Three lane phases were reviewed (backend.2, web.3, backend.3), and each
review returned "fix first". No review led to a change in the source of a
lane phase; the only change outside the verification docs and plans was
one test added in web.3. Each verdict rested on a claim in a verification doc or a gap in the
tests: a Learning dropped for a reason the contract does not support, a
disposition for a spec edit that did not happen, a rationale that holds
only in one order of events, a requirement with no test, and a contract gap
filed as a Learning instead of an amend request. Two findings did name
behaviour, the lifetime the store does not apply and the repeated
`Authorization` header, and both went into text: a design choice and the
amend request.

### Step 8c: Switch integration.1 now that it is runnable (hsdd-config)

**Prompt:** "/hsdd-config simple-login.integration.1"

All six dependency phases had verification docs on the main line, so the
four warnings of Step 7 were gone. The diff against the Step 7 context:
the spec stamp, and web D1 now before web D2 (the fixed rule groups other
nodes' decisions in number order). Neither rewrite of Step 7a or 8a
touched anything this context copies.

The orchestrator also asked what the six verification docs leave open
that the integration phase should know. The switch carries none of it: a
context copies only governance files. The agent listed it, and reported
two gaps in the skill that no fix in this release covers: a verification
doc with an empty Sign-off counts as shipped for the dependency check, and
the reconcile check cannot see an amend request that sits in a
verification doc. Commit `ba42499` answered a third reading: the edges of
the dependency check are the ones the parent's Dependencies section
declares.

Commit `d0724c9` (13:25).

### simple-login.integration.1 (full-review), 13:25 to 14:02

The orchestrator's launch prompt passed on what the context could not
carry: the run is the first scripted use of `start` and `replay`; web.3's
browser check with the backend is still open; backend.3's amend request
does not block this phase.

- **Plan:** 6 tasks. **Gate:** `npm run test:e2e`, which runs
  `node --test e2e/run.test.ts && node e2e/run.ts`. The run starts the
  service, waits for its first answer (at most 10 seconds), runs seven
  steps and stops the service:

  ```text
  19 passed, 1 skipped, 0 failed
  pass replay
  pass login-ayu then me-ayu
  pass login-budi then me-budi
  pass login-wrong-password
  pass login-unknown-username
  pass me-empty-token
  pass me-unknown-token
  7 passed, 0 failed
  ```

- **Design:** the run's rules (refuse a busy port, start, wait, run every
  step, stop in a `finally`, check the port is free afterwards) are a pure
  function over an injected shell, so each rule is tested with a fake
  clock. The readiness probe sends the request of `me-no-header.json`,
  whose 401 the contract defines, so the run relies on no answer of the
  amend request. Every request and expected answer comes from a fixture
  (ADR-003).

**What the join found when the two halves met.**

- **The two halves fitted.** The run imports `web/src/api.ts` by path and
  calls the real service; every Scope item was delivered and nothing under
  `backend/` or `web/` changed. The sibling need from Step 4 held: Node.js
  24 loaded the web client with no build step. Each sign-in plus profile
  read took 20 to 40 ms against the 3-second limit.
- **web.3's open browser check was done for real.** With `npm run dev`,
  headless Chrome signed in as `ayu` and Home showed "Hello, Ayu Lestari",
  Username `ayu`, Email `ayu@example.com` and Member since `14 March 2024`.
  A reload kept Home with one `GET /api/me 200`; Sign out returned an
  empty Login and sent no request. The doc says this can close web.3's
  item.
- **The tree had gaps that only a fresh clone shows.** No lockfile is
  tracked, so the `cd backend && npm ci` setup in the docs of backend.2 and
  backend.3 fails; nothing a newcomer reads first gives the three
  installs; nothing typechecks `e2e/`.
- **The web app's dev server has a loose port.** `web/vite.config.ts` sets
  port 5173 without `strictPort`, so Vite moves to 5174 when 5173 is
  taken, and it binds `[::1]` only, so `http://127.0.0.1:5173/` is
  refused while `localhost` works.

- **What went wrong.** Nothing in the code before the review. Four problems
  in the checking shell: zsh has no `PIPESTATUS`; `pkill -f` was refused;
  the background job could not get its own process group, so Ctrl-C was
  sent as SIGINT to each process by PID; a PID list was not split.
- **Review: fix first.** Every Scope item delivered.
  1. *Kind 5, minor.* Rationale 7 implied that the chosen spawn survives a
     signal to the run; it does not, since a signal to the run's pid alone
     never reaches its children.
  2. *Kind 2, minor.* No signal handler: `kill -TERM` to the run, which a
     CI cancel sends, left the backend on port 3000, and every later run
     refused the port.
  3. *Kind 4.* `test:e2e` runs the unit tests first, which D1 does not
     name.
  4. *Kind 5.* Three Learnings end `dropped (pending the reviewer: ...)`.
  5. Two tree findings: the lockfiles, and Vite's port.
- **What was done [owner proxy]**, by the orchestrator's rulings: a signal
  handler for SIGTERM, SIGINT and SIGHUP, test-first. The real check
  exposed a second defect: a signal during the replay step left
  `npm run replay` writing into a closed pipe (`Error: write EPIPE` in 7 of
  10 runs). Steps that own a process now have a `stop()`, and no step
  starts after a signal. The unit tests went from 16 to 21; a signal to the
  run's pid alone now leaves nothing on port 3000. `test:e2e` keeps running
  the unit tests, with the three consequences written into the Learning.
  The `package-lock.json` line stays in `.gitignore`, for the reason given
  under "How this run was done". The Vite port and the missing setup became
  Learnings. SIGKILL cannot be caught; the recovery command is under
  Outstanding.

Commit `cd1db06` (14:02).

## Step 9: The review gate, signed by delegation

The owner delegated the review gate to the orchestrator. The gate was run
by delegation, and every verification doc's Sign-off names the person it
answers to. Each delegated sign-off counts as done and waits for the owner
to ratify it at the next checkpoint.

An agent (Claude Opus 5.5, high effort) ran the gate with the
orchestrator's rulings. It first ran the three gates on the finished tree:
backend 158 tests, web 92 tests, and `npm run test:e2e` with the replay at
`19 passed, 1 skipped, 0 failed` and the run at `7 passed, 0 failed`. Then
it filled each Sign-off:

- **Reviewer / date:** `Claude for the owner (delegated), 2026-12-08` in
  all seven docs.
- **Review tier applied:** the phase's tier. For the four `full-review`
  phases the line adds that a second agent read the whole diff before the
  commit and that the builder applied its findings.
- **One disposition for each Outstanding item and each Learning.** web.1
  and web.2 keep the short form their builders wrote ("dropped (both)").

The dispositions that are more than a default **[owner proxy]**:

| Phase | Item | Disposition |
|-------|------|-------------|
| backend.2 | Learning: the session lifetime at the HTTP boundary | `spec-updated`. It became the rewrite of backend.3 (Step 8a), and backend.3 built the two tests in `backend/test/app.test.ts`. |
| backend.2 | Outstanding: the two tests owed by the routes phase | `verified`, by those two tests. |
| backend.2 | Outstanding: `timingSafeEqual` | `verified` by reading. No test pins it. |
| backend.3 | Outstanding: the amend request on `login-api@v1` | `waived` to the owner. The gate's words: the choice among the three options "is not taken by delegation". |
| backend.3 | Learning: two `Authorization` headers | `dropped`, as part of that amend request. |
| web.3 | Outstanding: the browser check with the running backend | `verified`, by the browser check of integration.1. |
| web.3 | Learning: Login keeps its fields after a failed sign-in | `spec-updated`. The gate added one sentence to D3 of `hsdd/spec/simple-login.web.md`. |
| web.3 | Learning: the client checks `memberSince` only as a string | `dropped`, with the follow-up: an appended phase of simple-login.web. |
| integration.1 | Outstanding: a SIGKILL of the run, a person at the browser, Ctrl-C from a terminal | `waived`, each with its reason. The commands are in the doc for a person to repeat. |
| integration.1 | Learnings: no typecheck of `e2e/`, `test:e2e` runs the unit tests first, no `strictPort`, no README | `dropped`, each with its reason or its follow-up. |

Every other Outstanding item is `verified` with the test file or the doc
section that shows it, or `waived` as a known limit: equal answer time is
counted and not measured over HTTP, `me-expired-token` is not run against
a live service, and the stop's SIGKILL fallback was never exercised.

The gate changed two things in the tree:

- **D3 of the web node spec** gained the sentence "After a failed sign-in,
  Login keeps both fields as typed, and its message line changes only when
  a sign-in ends with `INVALID_CREDENTIALS` or `VALIDATION_FAILED`." The
  code and its tests already behaved this way, so no phase changed.
- **The setup command** in the docs of backend.2 and backend.3 was
  corrected from `cd backend && npm ci` to `cd backend && npm install`,
  because no lockfile is tracked.

Commit `d0ec910` (14:14).

## Decisions for the owner

### The twelve answers you gave, and where each was used

1. **ADRs for what the RFC already decides are accepted.** Step 2 wrote
   ADR-001 to ADR-003 as `accepted`; Step 1 proposed them as decided.
2. **The integration node belongs to the frontend developer.** Its Team
   cell in the root's child-node table.
3. **The integration node owns the root `package.json`.** Its Owns line;
   reconcile cited it when it dropped the `e2e/` note.
4. **The profile `id` is a string, `u1` and `u2`.** Passed by Step 1 to
   Step 3; the contract's profile table and backend.2's Scope.
5. **The web app shows its own text per `code`.** Web D3; `web/src/text.ts`
   in web.3.
6. **The username is compared exactly.** Contract G1, the fixtures
   `login-username-case` and `login-username-spaces`, and web.3's "sends
   both values exactly as typed".
7. **A field that is not a string, or a body that is not JSON, gets 400.**
   Cases 1 and 2 of `POST /api/login`; backend.3's parser.
8. **The integration run may leave out the expired-session case.**
   Integration D2; backend D1 makes `replay` skip it.
9. **Home notices expiry at the next profile read, with no timer.** Web
   D4.
10. **An unreachable backend changes no screen and shows no new text.**
    Web D5; it led to the rewrite of Step 7a.
11. **npm and the script names.** Backend D1, web D2, integration D1, and
    ADR-002.
12. **The teams and superpowers.** Step 1 did not stop at "who builds
    what?"; conventions name `superpowers` and `multi-team`.

### Decisions taken on your behalf **[owner proxy]**

From the agents' reports ("Decisions as owner proxy"):

- **Step 1.** The ids (`login-api@v1`, the three node names, the team
  names); one contract for both endpoints; all three children leaf-parents;
  npm inside ADR-002; two edges from the backend to the integration node;
  the details of backend D1 (port 3000, `BASE_URL` default), web D1 (the
  client-only code `UNAVAILABLE`), web D2, web D3's text "Enter your
  username and password.", web D4 (the first read after a backend restart
  shows the expired message), web D5 (Home shows only Sign out); the date
  written "14 March 2024"; the 3-second check inside the integration run;
  "exactly" also means no case folding; the 400 code is
  `VALIDATION_FAILED`.
- **Step 2.** The `affects` lists, the root left out of them; the date
  2026-12-08; the ports left out of ADR-002; no Alternatives section; the
  added consequences, among them ADR-003's requirement on the contract.
- **Step 3.** Provisional phase ids; `versioned`; two of the three error
  messages; the order of the checks; any other `Content-Type` gets 400;
  extra request fields ignored; the exact `Bearer` form; the token's 43
  characters and the `expiresAt` format; 401 from `expiresAt` on; several
  sessions per user; closed answer bodies; draft-07; `rawBody`,
  `{{token}}` and the four `given` values; the extra fixtures
  `login-password-case`, `me-not-bearer` and `login-form-encoded`;
  `me-unknown-token` as a well-formed token never issued.
- **Step 4.** Backend: three phases in a line, their tiers, backend.3 as
  producer, the in-process replay as the gate, the charset amend, Fastify's
  400 and 415 replaced, the demo values written into the Scope. Web: web.2
  at `spot-check`, what counts as not described by the contract, narrower
  error types per call, the storage key, Sign in disabled while a field is
  empty, Home showing only Sign out while the read is pending. Integration:
  one phase at `full-review`, no root typecheck, `concurrently
  --kill-others`, no workspaces, a 10-second wait, failing on a busy port,
  an empty token for "no token", the 3-second check over the API calls
  only.
- **Step 5.** The charset amend is not breaking and v1 is kept; no fixture
  for it; the sibling need counts as the same fact.
- **Step 6.** Nothing written to record the method.
- **Step 7.** The switches went ahead despite the dependency warnings; a
  node named only to say it need not have shipped is not a dependency.
- **Step 7a.** D5 merged into two Scope items; size kept; "shows no new
  text" read as "keeps the current message line".
- **Step 8a.** The expiry rule in the first Scope item and the tests in a
  new one; `sessionExpiry` named; a Verification sentence on the running
  service; size raised to ≤8 tasks.
- **Step 8c.** No constraint 11: the installed diagram-styling skill is not
  a language skill.
- **Builders.** Each builder's choices where its context was silent are in
  its verification doc, under Design choices or Design rationale. The
  web.3 choices were also put to its reviewer.

From the orchestrator's launch prompts and follow-up messages:

- Discard Step 1's first result and run it again after fixing the skill.
- Send web.3's plan gap back to `hsdd-phase-plan` (Step 7a).
- Accept backend.2's Learning on the session lifetime and rewrite backend.3
  (Step 8a).
- Lockfiles are not committed.
- The Node 24 reruns of backend.1 and web.1.
- web.3 does the browser check that needs no backend, headless, and leaves
  the rest under Outstanding.
- backend.2: keep backend.1's `start(userId, expiresAt)`; add no mock of
  `node:crypto`; give the lifetime Learning a disposition that names the
  two tests.
- web.3: `dropped (pending the reviewer: ...)` for an undecided Learning;
  add the password test; record the `memberSince` Learning and leave
  `web/src/api.ts` unchanged.
- backend.3: file Fastify's answers as an amend request with options (a)
  to (c), (c) not recommended; record the repeated header as a Learning.
- integration.1: change nothing under `backend/` or `web/`; use the
  installed Chrome; keep the unit tests inside `test:e2e`; keep the
  lockfile line; record the Vite port and the setup as Learnings; leave the
  other pending Learnings for the sign-off.

## Open for a person

- **Ratify the seven delegated sign-offs** (Step 9).
- **The amend request on `login-api@v1`** in
  `hsdd/verify/simple-login.backend.3.verification.md`: answers outside the
  contract's error body, options (a), (b) and (c), and the repeated
  `Authorization` header. It stays open for the owner: the gate waives it
  to the owner and decides nothing about the contract. The request says
  that option (a) needs a new fixture and an error handler in
  `backend/src/app.ts`.

What the seven sign-offs decided is in Step 9. When you ratify them, look
first at the dispositions that name a follow-up: an appended phase of
simple-login.web for the `memberSince` check and for `strictPort`, a
README or setup script at the root, and a change of integration D1 if the
root should typecheck `e2e/`.

## Deferred minors

- backend: expired sessions are never removed from the store's `Map`;
  `scryptSync` blocks the event loop for one scrypt per attempt; a
  repeated session token throws; `erasableSyntaxOnly` is not set in
  `backend/tsconfig.json`, although `npm start` relies on type stripping;
  the gate runs `contract.test.ts` twice.
- web: `stubFetch` cannot replay `expired-session:*`; `formatMemberSince`
  does not range-check the day (`2024-03-00` prints "0 March 2024"); a
  double click on Sign in starts a second session that is never stored;
  the page title "Simple Login" is a placeholder; web.1 installed dev
  dependencies that the screen phases needed later.
- integration: the stop's SIGKILL fallback reaches `npm start` only; a
  spawn error crashes the run with a stack trace; the run's own TypeScript
  is typechecked only by a one-off command.

## Findings about HSDD itself

### Fixed in v0.14.0

Each was reported by an agent of this run, fixed in the skill and the
specification, and pinned by a test, before or right after the step that
found it.

| Commit | Skill | What the run's agents had to guess |
|--------|-------|-------------------------------------|
| `54a6883` | hsdd-spec | Where an interface's answers go before the contract exists; who sets `Governed by`; how an already decided ADR entry is worded; required rules against the Overview's word count; the heading form of the conventions template. |
| `d3536ed` | hsdd-spec | A decision with several parts; a stack that a source fixes; a pair of nodes with a contract and a `hard` dependency. |
| `85fab70` | hsdd-contract | Which part of the schema a real output is checked against; how a request carries a value that exists only at run time. |
| `efb5604` | hsdd-phase-plan | The fixtures-first item for a phase behind a `hard` edge; the sizing-floor example; where the replay runs; which phase `Produces`; what a node's graph draws; direct dependencies only. |
| `a48cede` | hsdd-reconcile | Whether a confirm replaces provisional ids; an amend to a draft; an amend with no fixture; a needs-from fact that follows from what a node states. |
| `021b522` | hsdd-config | An ADR named inside an inlined ADR; the order of other nodes' decisions; gate backticks; `{N}` is the number of tasks; dependency phases over a `hard` edge and a node named only to say it need not have shipped. |
| `e4c8882` | hsdd-phase-plan, hsdd-config | Which rules apply to a rewrite; its emission line; the reconcile stamp; a phase at the task limit; a Scope item that cites a decision still says what the phase does; a merged branch when phases are built on the main line; a node not needed for the gate; an emission with no entry. |
| `49376cd` | hsdd-phase-plan | The emission line of a rewrite, its reason, and which task limit applies. |
| `ba42499`, `fed5be9` | hsdd-config | Where the edges of the dependency check are declared. |

### Not fixed

These were left for a later release. The first five change what a gate
does, not how a document reads.

1. **A verification doc with an empty Sign-off counts as shipped** for the
   switch's dependency check, while the review gate is "not passed while
   an Outstanding item or a Learning lacks a disposition" (Step 8c).
2. **The switch's reconcile check cannot see an amend request in a
   verification doc.** It looks only at a node plan's `request` entries,
   but the phase Discipline sends a contract gap to the verification doc
   (Step 8c).
3. **The fixed Discipline text names a phase branch** ("propagates the
   change into this phase's branch", and the files table's "on the phase
   branch"), although a project may build on the main line (Step 8b).
4. **The verification template has no place for design rationale** at
   `full-review` depth; four builders each invented a section.
5. **The test-first constraint does not say that a type-only task fails at
   the typecheck**, not in the test run (backend.1).
6. **The verification template has no disposition for an undecided
   Learning.** Builders wrote `spec-updated (proposed ...)`,
   `contract-bumped (... proposed ...)` and `dropped (pending the
   reviewer: ...)`; the integration reviewer called the last form a
   question, not a reason.
7. **A phase context cites source sections without their text.**
   backend.3's Scope cites RFC §1, §7 and §9; the builder had only the
   citation.
8. **The phase plan repeats the Overview.** The rule that a Scope item
   writes out what only the Overview states clashes with "state each fact
   once" (the web and integration planners).
9. **Two tier rules both fit an HTTP client** of a consumed contract
   ("External integrations ... are full-review" and "spot-check:
   well-constrained phases with clear contracts"); the web planner chose
   `spot-check`.
10. **`hsdd-contract` has no form for a request body that is not JSON**;
    the contract defined `rawBody` itself.
11. **The registry generator writes outside the contract skill's area**:
    `hsdd-contract` owns `hsdd/contract/` only, but its generator also
    rewrites `hsdd/adr/INDEX.md`.
12. **Setup "records the method" with no step that does**, and its
    template copy does not replace a pre-v0.10 template as the switch
    does. Conventions also promise `requesting-code-review` and
    `receiving-code-review` at the review gate, which no derivative names.
13. **The phase plan template's field lines use an em dash** for a
    one-line reason, and the verification template's title line has one;
    three verification docs of this run copied it.

## The numbers

Counted from the replayed tree in `../execute/` as it stands after
integration.1 (commit `cd1db06`), with `wc -l` unless the row says
otherwise. The verification docs are counted after Step 9 (commit
`d0ec910`), which added 37 lines to them.

| | Lines |
|---|---:|
| Source: `backend/src/` 564, `web/src/` and `web/index.html` 284, `e2e/run.ts` 287 | 1,135 |
| Tests: `backend/test/` 860, `web/test/` 935, `e2e/run.test.ts` 312 | 2,107 |
| Config: three `package.json`, two `tsconfig.json`, `vite.config.ts`, `.gitignore` | 111 |
| Planning artifacts: 4 specs (410), 3 ADRs and their registry (117), the contract and its registry (122), the schema (188), conventions (183) | 1,020 |
| Fixtures (20 files) | 471 |
| Superpowers plans (7) | 966 |
| Verification docs (7), with their Sign-offs | 1,087 |
| Phase contexts (7 generic, 1,786) and derivatives (7, 2,157) | 3,943 |

- **Tests per package**, from the gates and a fresh run of the three
  suites: backend 158 in 16 files, web 92 in 11 files, the integration run
  21 (`node:test`). 271 in all.
- **Fixtures:** 20, 14 for `POST /api/login` and 6 for `GET /api/me`.
- **Words** (`wc -w`), with the phase plans included in the node specs:
  root 439, backend 1,414, web 1,646, integration 841, the contract 960,
  the three ADRs 196, 194 and 218, conventions 1,455.
- **Authored process** (planning artifacts without fixtures, plans,
  verification docs): 3,073 lines, about 2.7 times the source. With the
  generated phase contexts, 7,016.
- **Not counted:** `hsdd/scripts/gen-registry.mjs` (107) and
  `hsdd/templates/verification.md` (52), both copied unchanged from the
  skills, and the inputs under `hsdd/context/`.
- **Wall-clock**, from the launch times in the run's record and the commit
  times: from the first planning launch (12:14) to the commit of
  integration.1 (14:02), 1 hour 48 minutes. Planning, from 12:14 to the
  Step 7 commit (12:48): 34 minutes, of which PRD to stable contract
  (Step 5, 12:42) took 28; this includes Step 1's discarded first run and
  the skill fixes between steps. Execution, from the first builder launch
  (12:48) to the commit of integration.1: 1 hour 14 minutes, including the
  rewrites of Step 7a and 8a, the second switches, four reviews and their
  fixes. integration.1 alone took 37 minutes, 17 of them for its review
  fix. Other agents worked on the release in the same session during these
  hours, so the times are not the time of this run alone.
