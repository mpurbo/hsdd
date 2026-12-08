<!-- hsdd-derivative {"method":"superpowers","phase":"simple-login.backend.3","spec":"4b10799","date":"2026-12-08"} -->
# Current Phase: simple-login.backend.3 - Endpoints and contract replay

> Start with superpowers:writing-plans, given this file's path. Do not start
> at brainstorming: this phase was designed and reviewed in HSDD. Save the
> plan under docs/superpowers/plans/ in this repository, never under hsdd/.
> The execution method is superpowers:subagent-driven-development: the plan header
> names it, and the plan is executed with it.

## Global Constraints

1. Every plan task except the last follows superpowers:test-driven-development:
   it starts with a step that writes a failing test and records its failing
   output. Implementation follows. When a merged dependency phase already
   delivers the behavior a test covers, the step runs the test against the
   commit before that phase, or against a named mutant, and records which.
2. The last task writes the verification doc, and it is the only task without
   a failing-test step.
3. The plan has at most 7 tasks: the phase is sized to one review sitting.
4. Before the last task, run the gate `npm --prefix backend run typecheck && npm --prefix backend test` plus contract replay for login-api (`npm --prefix backend run replay`) and keep its output for
   the verification doc's Observed section.
5. The last task writes hsdd/verify/simple-login.backend.3.verification.md from
   hsdd/templates/verification.md at full-review depth, fills every section
   the template asks for at that depth, writes "- none" or dispositioned
   entries under Learnings, and leaves Sign-off for a human reviewer.
6. Nothing under hsdd/ changes except that verification doc. Contracts, ADRs,
   specs and conventions change only through hsdd-contract, hsdd-adr and
   hsdd-reconcile.
7. Build against the Interface and Guarantees of each consumed or produced
   contract in the Contracts section below (if any), test against the
   fixtures their Validation names, and never build against another node's
   internals. Use a `referenced` contract only as the phase's Scope says.
8. Review tier full-review: design rationale for every non-obvious choice; full verification doc.
9. Every claim that a task is done, a test passes or a defect is fixed
   follows superpowers:verification-before-completion: it cites the command
   that was run and the output it printed, never an inference from the diff.
10. A test that fails when it should pass, or behavior the plan did not
    expect, goes through superpowers:systematic-debugging: find the root
    cause before any fix.

## Plan check

Run this after writing-plans' self-review, before execution starts.

- [ ] The plan's Global Constraints contain constraints 1 to 10 above, verbatim.
- [ ] The plan header names superpowers:subagent-driven-development as its execution
      sub-skill, and no other.
- [ ] Every `### Task N:` except the last starts with a failing-test step.
- [ ] The last task writes the verification doc named in constraint 5.
- [ ] The plan has at most 7 tasks.
- [ ] The plan is saved under docs/superpowers/plans/.

<!-- hsdd-phase-context:begin -->
# Current Phase: simple-login.backend.3 - Endpoints and contract replay

## Goal
- Add `POST /api/login` to `buildApp`, as `login-api@v1` states it.
- Add `GET /api/me` to `buildApp`, as `login-api@v1` states it.
- Add the contract replay: a test that sends the request of each example payload through `app.inject()` (D3) and follows the replay rules of `login-api@v1`. The script `replay` runs only this test.
- Add a test that reads the log of one sign-in and one profile read, and finds no password and no session token in it (D4).
- Add the script `start`, which starts the backend without a build step (D1) on port 3000 (ADR-002). It uses the system clock and the random source of Node's `crypto`.

## Node
- Node: simple-login.backend · Checks a username and password, issues a session token, and returns the profile of the signed-in user over HTTP.
- Owns: the `backend/` package, the two endpoints, the built-in demo accounts, password hashing, the session store
- Does not own: the screens, where the browser keeps the session token, the dev proxy
- Isolation strategy: The tests compare the backend's real responses with the example payloads of `login-api@v1` (ADR-003). They need no web app and no browser.

## Phase
- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Scope:**
  - Add `POST /api/login` to `buildApp`, as `login-api@v1` states it.
  - Add `GET /api/me` to `buildApp`, as `login-api@v1` states it.
  - Add the contract replay: a test that sends the request of each example payload through `app.inject()` (D3) and follows the replay rules of `login-api@v1`. The script `replay` runs only this test.
  - Add a test that reads the log of one sign-in and one profile read, and finds no password and no session token in it (D4).
  - Add the script `start`, which starts the backend without a build step (D1) on port 3000 (ADR-002). It uses the system clock and the random source of Node's `crypto`.
- **Size estimate:** ~6 files (~280 lines), <= 7 OpenSpec tasks
- **Gate:** `npm --prefix backend run typecheck && npm --prefix backend test` plus contract replay for login-api (`npm --prefix backend run replay`)
- **Verification:** The reviewer starts the backend, signs in as `ayu` with
  `curl`, and reads the profile with the session token that the sign-in
  returned. A second read with a changed session token answers 401.
- **Review tier:** full-review
- **Dependencies:** simple-login.backend.2, for `checkPassword`,
  `createSession` and `findSession`.

## Contracts
### login-api@v1 · produces · stable
**Interface**
- **Endpoints:** `POST /api/login` and `GET /api/me`.
- **Bodies:** JSON, with the header `Content-Type: application/json`.

### `POST /api/login`

Request body (`loginRequest`): `{ "username": string, "password": string }`.

- If the username and the password match one account, the backend creates
  a session and answers 200 with `loginResult`. A session is the backend's
  record of one sign-in (ADR-001).
- The backend compares `username` exactly. `Ayu` does not match `ayu`,
  and the backend removes no spaces.
- If the body is not a JSON object, or if `username` or `password` is
  missing, is not a string or is `""`, the backend answers 400 with the
  `error` code `VALIDATION_FAILED`.
- If no account has the username, or the password is wrong, the backend
  answers 401 with the `error` code `INVALID_CREDENTIALS`.

`loginResult`:

| Field | Type | Value |
|-------|------|-------|
| `token` | string | The session token: 43 characters of base64url without padding, which identify the session (ADR-001). |
| `tokenType` | string | Always `Bearer`. |
| `expiresAt` | string | The time when the session expires, in UTC, as `YYYY-MM-DDTHH:mm:ss.sssZ` (owner proxy). |

### `GET /api/me`

Request: no body, and the header `Authorization: Bearer {token}`, where
`{token}` is the session token.

- If the backend has a session for the session token, and the session has
  not expired, the backend answers 200 with the `profile` of the account
  that signed in.
- If the header is missing or has another form, if the backend has no
  session for the session token, or if the session has expired, the
  backend answers 401 with the `error` code `UNAUTHORIZED`.

`profile`:

| Field | Type | Value |
|-------|------|-------|
| `id` | string | The identifier of the account: `u1` for the demo account `ayu` of the PRD, `u2` for `budi` (OQ2, owner proxy). |
| `username` | string | The name that the user signs in with. |
| `displayName` | string | The name that a screen shows for the user. |
| `email` | string | |
| `memberSince` | string | The date when the user joined, as `YYYY-MM-DD`. |

### `error`

Body of every 400 and 401 response:
`{ "error": { "code": string, "message": string } }`.

- **`message`:** English text for developers. A consumer never shows
  `message` to the user and never compares it (OQ3, owner proxy). The
  example payloads hold the text for each `code`. An example payload is
  the JSON file of one case of the API (ADR-003).
**Guarantees**
- G1: The backend gives the same status and the same body for an unknown
  username and for a wrong password, so the response never shows which of
  the two was wrong (AC-1.2).
- G2: `profile` has only the five fields of its table, so it never has a
  password or a hash of a password.
- G3: At the time `expiresAt` and after it, the session has expired
  (owner proxy).
- G4: An account keeps its `id` for ever, and no two accounts have the
  same `id` (OQ2, owner proxy).
**Validation**
- schema: hsdd/contract/schema/login-api.schema.json
- fixture: hsdd/contract/fixture/login-api/
- **Owner of both:** `hsdd-contract`. No phase writes them.
- **Shared types file:** None. The backend and the web app each take the
  bodies from the schema (owner proxy).
- **Schema:** JSON Schema draft-07 (owner proxy). The root describes one
  example payload, and `definitions` holds `loginRequest`, `loginResult`,
  `profile` and `error`.
- **Fields of an example payload** (owner proxy):
  - `case`: the file name without `.json`.
  - `guarantees`: the guarantees that the case proves. Optional.
  - `given`: what the backend holds before the request.
    - `no-session`: The case needs no earlier sign-in.
    - `active-session`: `ayu` signed in before the request, and the
      request carries the session token of that sign-in.
    - `expired-session`: The same as `active-session`, and the session
      has expired.
  - `request`: `method` and `path`, with `headers` and `body` when the
    request has them.
  - `response`: `status` and `body`.
- **Replay against the backend** (owner proxy):
  - A test sends `request` and compares the status and the body of the
    backend's response with `response`.
  - In `login-200`, `token` and `expiresAt` differ at every sign-in, so a
    test checks these two values against the schema only.
  - For `active-session` and `expired-session`, a test first sends the
    request of `login-200`. It then puts the session token that it
    received in place of the session token in `request`.
  - For `expired-session`, a test also sets the clock of the backend to
    the `expiresAt` that it received. A test that cannot set that clock
    cannot replay the case. No request sets that clock, so a test in
    another process leaves the case out (owner proxy).

## Decisions
### ADR-001: Session model · accepted
**Decision**
The backend keeps a session in memory for each sign-in, and an opaque
bearer token identifies the session.

1. **Session:** a user id and an expiry time.
2. At each successful sign-in, the backend creates the session and its
   session token. The session token is 32 random bytes, base64url-encoded,
   and `POST /api/login` returns it.
3. A session expires 30 minutes after its sign-in. No request extends it.
4. The API has no logout endpoint. When the user signs out, the web app
   removes its copy of the session token and sends no request.
**Consequences**
- A restart of the backend removes every session, and every user must sign
  in again.
- The backend runs as one process, because a second process cannot see the
  sessions of the first.
- After a sign-out, the backend still accepts the session token until the
  session expires.
- If the API grows beyond two endpoints, the developers review item 4.
### ADR-002: One repository, one origin in development · accepted
**Decision**
The backend and the web app are two packages in one repository, and in
development the browser reaches both through one origin.

1. **Packages:** `backend/` for the backend and `web/` for the web app,
   each with its own `package.json`.
2. **Root `package.json`:** scripts that run both packages.
3. **Ports:** 3000 for the backend, 5173 for the Vite dev server that
   serves the web app.
4. The web app sends every API request to its own origin, to a path under
   `/api`. The Vite dev server forwards each of these requests to the
   backend.
5. No CORS on the backend.
**Consequences**
- The web app reaches the backend only when the Vite dev server serves the
  web app.
- The decision covers a laptop only. A deployed setup needs a decision on
  CORS (OQ1).
### ADR-003: Shared example payloads · accepted
**Decision**
The backend and the web app test against the same example payloads: the
JSON files of `login-api@v1`, one file for each case of the API (for
example, a sign-in with a wrong password).

1. The tests of the backend prove that its real responses match the
   example payloads.
2. The tests of the web app use the example payloads as the stubbed
   responses of `fetch`.
3. Neither side writes a mock of the API by hand.
**Consequences**
- Neither side can test a case before its example payload exists.
- When an example payload changes, the tests of each side fail until that
  side follows the change.
### simple-login.backend D1 · node decision
- **D1: Stack.** TypeScript on Node.js 24, Fastify 5, Vitest. Node.js 24
  runs TypeScript files directly, so the backend starts without a build
  step. `tsc --noEmit` checks the types (RFC §5).
### simple-login.backend D3 · node decision
- **D3: Tests.** The tests call the backend through Fastify's
  `app.inject()`, which opens no port. The clock and the random source are
  injected, so a test moves the clock past the expiry time and does not
  wait (RFC §7).
### simple-login.backend D4 · node decision
- **D4: Logging.** The backend never writes a password or a session token
  to a log (RFC §9).

## Open questions
- OQ1 · OPEN · Where does simple-login run beyond a laptop, and which CORS setting does that need?
- OQ2 · RESOLVED (2026-12-08) · Which type and which values does the profile field `id` have?
- OQ3 · RESOLVED (2026-12-08) · Does the web app show the error `message` that the API sends, or its own text for each error `code`?

## Discipline
- Test-first: write each behavior's failing test, and see it fail, before
  the code that makes it pass. A test of behavior that a merged dependency
  phase already delivered fails first against the tree before that phase,
  or against a named mutant; the verification doc's Observed says which.
- Commits: every commit of this phase names simple-login.backend.3 in its message, so
  the checkpoint and a sweep can attribute it.
- Governance freeze: change nothing under hsdd/ except this phase's
  verification doc; contracts, ADRs, specs and conventions change only
  through hsdd-contract, hsdd-adr and hsdd-reconcile.
- Consume contracts only: build against the Interface and Guarantees of
  each contract above that this phase consumes or produces, test against
  the fixtures their Validation names, and never build against another
  node's internals.
- Contract wrong mid-phase: pause at a task boundary; write the gap, in
  request or amend wording, under the verification doc's Outstanding and
  stop; the human records it in the node's plan, renegotiates at the root
  through hsdd-contract, and propagates the change into this phase's branch;
  re-run the phase switch; resume. Never improvise around the contract.
- Verification doc: hsdd/verify/simple-login.backend.3.verification.md from
  hsdd/templates/verification.md at full-review depth. Every Learning
  carries one disposition before sign-off; "- none" is valid, silence is not.
- Contract replay: the gate validates this phase's real output against the
  schema and reproduces the fixtures of login-api@v1.

## Links (spec 4b10799)
- Phase section: hsdd/spec/simple-login.backend.md, heading "### simple-login.backend.3: Endpoints and contract replay"
- Node spec: hsdd/spec/simple-login.backend.md
- login-api@v1: hsdd/contract/login-api.md
- ADR-001: hsdd/adr/001-session-model.md
- ADR-002: hsdd/adr/002-one-repository-one-origin.md
- ADR-003: hsdd/adr/003-shared-example-payloads.md
- Conventions: hsdd/conventions.md
- Verification template: hsdd/templates/verification.md
- Source: hsdd/context/prd-simple-login.md, defines US-1 to US-3, AC-1.1 to AC-1.3, AC-2.1 to AC-2.3, AC-3.1
- Source: hsdd/context/rfc-simple-login.md, defines RFC §1 to §10
<!-- hsdd-phase-context:end -->
