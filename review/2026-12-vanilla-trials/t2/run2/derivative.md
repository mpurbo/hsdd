<!-- hsdd-derivative {"method":"vanilla","phase":"simple-login.backend.1","spec":"74616f0","date":"2026-12-10"} -->
# Current Phase: simple-login.backend.1 - Package, types and fixture rig

> Implement this phase by the Procedure below, under the Rules. The phase
> was designed and reviewed in HSDD: do not reopen its design, and write no
> new specification for it. The person who started this session asks for
> every step of the Procedure, its commits included, and chose the branch:
> commit on the branch the session starts on, and create or switch to no
> other. The Procedure and the Rules hold whatever tools and skills the
> session has. Never edit this file.

## Procedure

1. Read this whole file. Then read the project documents that Rule 8
   names, and the code and the tests that the phase will change.
2. If hsdd-context/vanilla/simple-login.backend.1.plan.md exists, a session started
   this phase before. Do not plan again, and skip steps 3 and 4. Check
   that file against the Plan check below, change it only where an item
   fails, and continue at step 5 with its first task that is not ticked.
   Changes in the tree that no commit holds belong to that task.
3. Write the plan before any code. Use the harness's built-in planning (a
   plan mode, a plan tool, a task list) when it has one. When it has none,
   write the plan as a numbered list in the session. Every task except the
   last names the Goal items it delivers and the failing test it starts
   with. When the Goal is one block of text, each deliverable it names is
   an item. The last task writes the verification doc. Change the plan
   until every item of the Plan check holds. If the harness asks a person
   to approve the plan, wait for the answer. Then save the plan as
   hsdd-context/vanilla/simple-login.backend.1.plan.md, in the form the Plan file
   section below gives.
4. Before the first change to the code, write the commit the phase starts
   from into the plan file. Then run the tests that the node's code
   already has, with `cd backend && npm run typecheck && npm test`. A node with no code yet has none, and
   this phase's gate is not run here. If a test fails, stop (Rule 5): a
   phase starts from a passing tree.
5. Build one task at a time. Write the task's test and run it. See it
   fail, as the Test-first line of the Discipline section says, for the
   reason the task expects. Write the least code that makes it pass. Clean
   up while the tests pass. Run the tests of the code the task touched.
   Tick the task in the plan file, and change the file if the plan
   changed. Commit: one commit per task, with its tests, its code and the
   plan file.
6. Read the diff of the whole phase, from the commit of step 4, against
   the Goal and the Rules. Fix each finding test-first,
   or keep it for the verification doc's Outstanding. Commit the fixes in
   one commit.
7. Run the gate `cd backend && npm run typecheck && npm test` and keep its output. A change to the code
   or to a test after that run means the gate runs again.
8. Do the last task. Write the verification doc that the Discipline
   section names: fill every section its template asks for at that depth,
   put the gate's output under Observed, and leave Sign-off for a human
   reviewer. If the file exists from an earlier stop, complete it and keep
   each Outstanding entry that still holds. Tick the last task in the plan
   file. Commit the verification doc and the plan file.
9. Copy the Completion check below into the report and tick each item
   that holds. An item that does not hold sends the work back to its step.
   Report with it the commits, the gate's output, the paths of the plan
   file and the verification doc, and every Outstanding item and Learning.

## Plan check

- Every item of the Goal has a task, and every task except the last names
  the Goal items it delivers.
- Every task except the last starts with a failing test.
- The plan has at most 6 tasks, and the last one writes the verification
  doc.

## Plan file

```markdown
<!-- hsdd-plan {"method":"vanilla","phase":"simple-login.backend.1"} -->
# Plan: simple-login.backend.1 - Package, types and fixture rig

Starts from: <commit>

## Tasks

- [ ] 1. <what the task builds>
  - Delivers: <the Goal items>
  - Test first: <the failing test the task starts with>
- [ ] <n>. Write the verification doc

## Design notes

<what Rule 1 asks for; leave the section out when it asks for none>
```

## Rules

The Discipline section below holds together with these.

1. Review tier gate-only: no design discussion in the plan; slim verification doc.
2. Every claim that a task is done, a test passes or a defect is fixed
   cites the command that was run and the output it printed, never an
   inference from the diff.
3. A test that fails when it should pass, or behavior the plan did not
   expect, has its root cause found before any fix. Never weaken, skip or
   delete a test, edit a fixture or a schema, or change the gate to get a
   pass. After three failed fixes of one failure, stop (Rule 5).
4. Build only what the Goal lists. Change no code that the Node section
   says this node does not own. What the work shows outside the Goal goes
   under the verification doc's Learnings or Outstanding, never into the
   code.
5. To stop means: write what blocks the work under Outstanding of the
   verification doc, starting the doc from its template if it does not
   exist; commit it as step 8 says; report; and do nothing more. Stop when
   this file contradicts itself or the code, when a project document
   contradicts a Rule or any section below the Completion check, or when a
   Goal item cannot be built inside these Rules and the Discipline
   section. Never guess.
6. Add a dependency that this file does not name only when a Goal item
   cannot be built without it, and name it with the reason under the
   verification doc's Observed.
7. When the harness has a skill or a tool for a step or a Rule here
   (planning, test-first work, debugging, review), use it. Where it differs
   from this file, this file holds. Give this file to every subagent that
   does part of the work.
8. Follow the project's own documents: every instruction file the harness
   loads. They decide how the code is
   written and structured: write nothing that contradicts them, and where
   they give a pattern, a structure or a name, use it and invent no other.
   Where one of them forbids a commit or a command that a step asks for,
   do not do it, and name the step and the document in the report.

## Completion check

- [ ] Every Goal item is delivered and has a test that was seen failing
      first, as the Test-first line says.
- [ ] Every task in the plan file is ticked.
- [ ] The gate ran after the last change to the code or to a test, and its
      output is under Observed.
- [ ] Every commit of the phase names simple-login.backend.1.
- [ ] Nothing under hsdd/ changed except the verification doc.
- [ ] The verification doc has every section its depth asks for and a
      disposition or "- none" under Learnings, and its Sign-off is left
      for the reviewer.

<!-- hsdd-phase-context:begin -->
# Current Phase: simple-login.backend.1 - Package, types and fixture rig

## Goal

- Create the `backend/` package with TypeScript on Node.js 24 and no build step, Fastify 5 and Vitest (RFC §5), and the `typecheck` and `test` scripts of D1.
- Define the answer bodies of `login-api@v1` as types, the domain types `Account` and `Session`, and the outcome of a sign-in as a tagged union of a session, `VALIDATION_FAILED` and `INVALID_CREDENTIALS`. A `Session` holds the user id and the expiry behind a session token, the string that `POST /api/login` returns.
- Define the `Clock` and `RandomSource` interfaces, which the service takes as inputs so that tests control the time and the session tokens (RFC §7).
- Define the `CredentialCheck` interface, which turns a username and a password into an account or nothing, and the `SessionStore` interface, which starts a session for a user id and looks up a session token.
- Add the fixture rig, which loads every fixture case of `login-api@v1` in place from `hsdd/contract/fixture/login-api/` (ADR-003) and checks a body against a definition of `hsdd/contract/schema/login-api.schema.json`.
- Add a test that each fixture file matches the root of the schema.

## Node
- Node: simple-login.backend · Checks a user's password, issues a session token and answers the profile of the token's user.
- Owns: the `backend/` package, the built-in demo accounts, password checks, the in-memory session store, `POST /api/login`, `GET /api/me`
- Does not own: the web app, the root `package.json`, the integration run
- Isolation strategy: Tests drive both endpoints through Fastify's `app.inject()` with an injected clock and random source (RFC §7), and compare each answer with the fixtures of `login-api@v1`.

## Phase

- **Consumes:** none
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the `backend/` package with TypeScript on Node.js 24 and no build step, Fastify 5 and Vitest (RFC §5), and the `typecheck` and `test` scripts of D1.
  - Define the answer bodies of `login-api@v1` as types, the domain types `Account` and `Session`, and the outcome of a sign-in as a tagged union of a session, `VALIDATION_FAILED` and `INVALID_CREDENTIALS`. A `Session` holds the user id and the expiry behind a session token, the string that `POST /api/login` returns.
  - Define the `Clock` and `RandomSource` interfaces, which the service takes as inputs so that tests control the time and the session tokens (RFC §7).
  - Define the `CredentialCheck` interface, which turns a username and a password into an account or nothing, and the `SessionStore` interface, which starts a session for a user id and looks up a session token.
  - Add the fixture rig, which loads every fixture case of `login-api@v1` in place from `hsdd/contract/fixture/login-api/` (ADR-003) and checks a body against a definition of `hsdd/contract/schema/login-api.schema.json`.
  - Add a test that each fixture file matches the root of the schema.
- **Size estimate:** ~5 files (~200 lines), <= 6 tasks
- **Gate:** `cd backend && npm run typecheck && npm test`
- **Verification:** The rig loads all 20 fixture cases and each one matches the schema root. `typecheck` passes on the types and interfaces alone.
- **Review tier:** gate-only
- **Dependencies:** none

## Contracts
### login-api@v1 · referenced · stable

**Interface**

- **Endpoints:** `POST /api/login` and `GET /api/me`.
- **Bodies:** JSON, in requests and in answers.

### Errors

Every error answer has this body:

```json
{ "error": { "code": "INVALID_CREDENTIALS", "message": "Incorrect username or password." } }
```

| `code` | Status | `message` |
|--------|--------|-----------|
| `VALIDATION_FAILED` | 400 | `Username and password must be non-empty strings.` |
| `INVALID_CREDENTIALS` | 401 | `Incorrect username or password.` |
| `UNAUTHORIZED` | 401 | `Missing, unknown or expired session token.` |

- **`message`:** always the text of this table for the code.

### `POST /api/login`

Request body, a JSON object sent with `Content-Type: application/json`:

| Field | Type | Rule |
|-------|------|------|
| `username` | string | not empty |
| `password` | string | not empty |

- **Other fields:** ignored.

The service checks these cases in order and answers with the first that applies:

1. If the body is not a JSON object, or the media type of the request's `Content-Type` is not `application/json`, the service answers 400 `VALIDATION_FAILED`. The service reads only the media type and ignores its parameters, so `application/json; charset=utf-8` counts as `application/json`.
2. If `username` or `password` is missing, is not a string or is empty, the service answers 400 `VALIDATION_FAILED`.
3. If `username` and `password` match one of the demo accounts of the PRD (G1), the service starts a new session and answers 200 with the body below (G4).
4. In every other case, the service answers 401 `INVALID_CREDENTIALS` (G2).

200 body:

| Field | Type | Value |
|-------|------|-------|
| `token` | string | The session token: 32 random bytes, base64url-encoded without padding, so 43 characters (RFC §3). A consumer sends it back unchanged and reads nothing from it. |
| `tokenType` | string | Always `Bearer`. |
| `expiresAt` | string | The time the session ends (G3), in UTC with milliseconds, as JavaScript's `Date.prototype.toISOString()` writes it: `2026-12-08T09:30:00.000Z`. |

### `GET /api/me`

- **Header:** `Authorization: Bearer {token}`, where `{token}` is the session token that `POST /api/login` returned. The word `Bearer` must match exactly, followed by one space.

The service answers as follows:

- If the header holds a session token whose session has not expired (G3), the service answers 200 with the profile of the token's user.
- If the header is missing, has another form, or holds a token that is unknown or expired, the service answers 401 `UNAUTHORIZED`.

200 body, the profile:

| Field | Type | Value |
|-------|------|-------|
| `id` | string | `u1` for `ayu`, `u2` for `budi`. |
| `username` | string | The username. |
| `displayName` | string | The display name. |
| `email` | string | The email address. |
| `memberSince` | string | The member-since date, as `YYYY-MM-DD`. |

- **Values:** every field except `id` holds the account's value in the Demo accounts table of the PRD.

**Guarantees**

- G1: The service compares `username` and `password` exactly as sent, with no trimming and no change of case.
- G2: If the username is unknown or the password is wrong, the service sends the same answer: status 401 and the same body.
- G3: `expiresAt` is the sign-in time plus the 30-minute session lifetime of ADR-001. From `expiresAt` on, `GET /api/me` answers 401 `UNAUTHORIZED` for that token.
- G4: Each successful sign-in returns a new token. A sign-in never ends another session, so an earlier token of the same user stays valid until it expires.
- G5: The profile has exactly the five fields of its table. It never holds the password or its hash.

**Validation**

- schema: hsdd/contract/schema/login-api.schema.json
- fixture: hsdd/contract/fixture/login-api/
- **Schema format:** JSON Schema draft-07. The root describes one fixture file. Under `definitions`, `loginRequest`, `loginSuccess`, `profile` and `errorBody` each describe one body. A test checks a real answer body against the definition for its endpoint and status.
- **Example payload:** one JSON file per case, named `{case}.json`, with these fields:
  - `case`: the file name without `.json`.
  - `given`: the state that the case needs, one of the values under Replay.
  - `request`: `method`, `path` and `headers`, and either `body`, which the test sends as JSON, or `rawBody`, a string that the test sends unchanged because it is not JSON. In a header, `{{token}}` stands for the session token that `given` provides.
  - `response`: `status` and `body`.
  - `guarantees`: the ids of the guarantees that the case proves, when it proves one.
- **Replay:**
  - **Values that differ at every run:** `token` and `expiresAt` in a 200 answer of `POST /api/login`. A test checks these two against `loginSuccess` only, and checks every other value of `response` for equality.
  - **Values of `given`:**
    - `none`: the case needs no state. The test sends the request as it is.
    - `session:ayu`: the test first sends the request of `login-ayu.json`, then puts the `token` of that answer in place of `{{token}}`.
    - `session:budi`: the same as `session:ayu`, with `login-budi.json`.
    - `expired-session:ayu`: the same as `session:ayu`, and then the test moves the clock that it injects into the service forward by 30 minutes (G3).
  - **Not replayable in another process:** `me-expired-token`, because a test in another process cannot move the running service's clock.

## Decisions
### ADR-001: Session model · accepted

**Decision**

The backend keeps sessions in memory and names each one by an opaque bearer
token.

1. A session starts when `POST /api/login` succeeds, and its session token
   is the `token` in that answer.
2. A session lasts 30 minutes from sign-in. Using the session does not
   extend it.
3. There is no logout endpoint. To sign out, the web app forgets its session
   token and sends no request.

**Consequences**

- If the backend restarts, every session ends, and every user signs in
  again.
- After a user signs out, their session token stays valid on the backend
  until the session expires.
- The backend runs as one process. A second process would not know the
  sessions of the first.

### ADR-002: One repository, one origin in development · accepted

**Decision**

The backend and the web app share one repository, and in development the
browser reaches both through one origin.

1. The repository root holds the `backend/` package, the `web/` package and
   a root `package.json`. Each package has its own `package.json`.
2. npm manages all three `package.json` files.
3. In development, the browser loads the web app from the Vite dev server,
   and the dev server proxies every request under `/api` to the backend.
4. The web app sends its requests to `/api` on the origin it was loaded
   from.
5. The backend does not enable CORS.

**Consequences**

- A setup that serves the web app and the backend from different origins
  needs a new decision on CORS.

### ADR-003: Shared example payloads · accepted

**Decision**

Every test of the API uses one set of example payloads: the fixtures of
`login-api@v1`, one JSON file per case.

1. No test in `backend/` or `web/` writes a request or an answer of
   `login-api@v1` by hand.
2. The backend's tests prove that each answer of the real service matches
   its fixture.
3. The web app's tests stub `fetch` with the fixtures as the answers.
4. The integration run checks the running service against the same
   fixtures.
5. A change to a fixture is a change to `login-api@v1`.

**Consequences**

- The fixtures of `login-api@v1` must exist before the backend or the web
  app writes its first test.
- Both packages read the fixture files in place, in the one repository
  (ADR-002). No package copies them.
- A running service cannot repeat two values of a fixture: the session
  token that `POST /api/login` returns, and its `expiresAt`.
  `login-api@v1` states how a check compares these two fields.

### simple-login.backend D1 · node decision

- **D1: Scripts and port.** `backend/package.json` has four npm scripts, and the integration run calls `start` and `replay`:
  - `typecheck` runs `tsc --noEmit`.
  - `test` runs the Vitest suite once and exits.
  - `start` starts the service on port 3000 (RFC §1) and runs until it is stopped.
  - `replay` sends each fixture case of `login-api@v1`, read from `hsdd/contract/fixture/login-api/`, to a running service at the base URL in the `BASE_URL` environment variable (default `http://localhost:3000`), and exits with status 0 only if every answer matches its fixture.
  - `replay` skips the cases that need an expired token, because it cannot set the running service's clock. `test` covers them.

## Discipline
- Test-first: write each behavior's failing test, and see it fail, before
  the code that makes it pass. A test of behavior that a merged dependency
  phase already delivered fails first against the tree before that phase,
  or against a named mutant; the verification doc's Observed says which.
- Commits: every commit of this phase names simple-login.backend.1 in its message, so
  the checkpoint and a sweep can attribute it.
- Governance freeze: change nothing under hsdd/ except this phase's
  verification doc; contracts, ADRs, specs and conventions change only
  through hsdd-contract, hsdd-adr and hsdd-reconcile.
- Consume contracts only: build against the Interface and Guarantees of
  each contract above that this phase consumes or produces, test against
  the fixtures their Validation names, and never build against another
  node's internals.
- Referenced: login-api@v1. Not consumed or
  produced by this phase; use each only as this phase's Scope says.
- Contract wrong mid-phase: pause at a task boundary; write the gap, in
  request or amend wording, under the verification doc's Outstanding and
  stop; the human records it in the node's plan, renegotiates at the root
  through hsdd-contract, and propagates the change into this phase's branch;
  re-run the phase switch; resume. Never improvise around the contract.
- Verification doc: hsdd/verify/simple-login.backend.1.verification.md from
  hsdd/templates/verification.md at gate-only depth. Every Learning
  carries one disposition before sign-off; "- none" is valid, silence is not.

## Links (spec 74616f0)
- Phase section: hsdd/spec/simple-login.backend.md, heading "### simple-login.backend.1: Package, types and fixture rig"
- Node spec: hsdd/spec/simple-login.backend.md
- login-api@v1: hsdd/contract/login-api.md
- ADR-001: hsdd/adr/001-session-model.md
- ADR-002: hsdd/adr/002-one-repository-one-origin.md
- ADR-003: hsdd/adr/003-shared-example-payloads.md
- Conventions: hsdd/conventions.md
- Verification template: hsdd/templates/verification.md
- Source: hsdd/context/prd-simple-login.md, defines US-1 to US-3, AC-1.1 to AC-3.1
- Source: hsdd/context/rfc-simple-login.md, defines RFC §1 to §10
<!-- hsdd-phase-context:end -->
