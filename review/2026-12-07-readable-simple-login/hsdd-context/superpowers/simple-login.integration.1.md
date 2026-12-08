<!-- hsdd-derivative {"method":"superpowers","phase":"simple-login.integration.1","spec":"4b10799","date":"2026-12-08"} -->
# Current Phase: simple-login.integration.1 - End-to-end run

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
3. The plan has at most 8 tasks: the phase is sized to one review sitting.
4. Before the last task, run the gate `npm run test:e2e` and keep its output for
   the verification doc's Observed section.
5. The last task writes hsdd/verify/simple-login.integration.1.verification.md from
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
- [ ] The plan has at most 8 tasks.
- [ ] The plan is saved under docs/superpowers/plans/.

<!-- hsdd-phase-context:begin -->
# Current Phase: simple-login.integration.1 - End-to-end run

## Goal
- Create the root `package.json` with the script `dev`, which starts the backend on port 3000 and the Vite dev server on port 5173 together (ADR-002). The root `package.json` declares no npm workspaces, so `backend/` and `web/` keep their own installs.
- Add the root script `test:e2e`, the end-to-end run: it starts both servers, runs the Vitest tests in `e2e/` and stops both servers.
- Add the replay test, which sends the request of each example payload of `login-api@v1` (one JSON file per case of the API) to the backend on port 3000 and compares the response by the rules of that contract (Replay against the backend). The test leaves out `me-401-expired-token`, because it cannot set the clock of a backend that runs in another process.
- Make the web app's API client (the module of `web/` that sends the two requests of `login-api@v1`) send its requests to `http://localhost:5173` in the sign-in, profile and sign-out tests, so that each request passes through the `/api` proxy (ADR-002).
- Add the sign-in test (US-1): the API client signs in as the demo account `ayu` with the request body of the example payload `login-200`, and receives the session token that `POST /api/login` returns. With a wrong password, the API client reports `INVALID_CREDENTIALS` (AC-1.2).
- Add the profile test (US-2): the API client reads the profile with that session token and receives the response body of the example payload `me-200`. With a session token that the backend does not know, the API client reports `UNAUTHORIZED`, the same answer as for an expired session (AC-2.3).
- Add the sign-out test (US-3): the API has no logout endpoint, so the test discards the session token and sends no request. It then signs in again and reads the profile again.
- Measure the time from the sign-in request to the profile answer, and fail the end-to-end run if it is 3 seconds or more.

## Node
- Node: simple-login.integration · Proves that the real backend and the web app's API client work together on the three user flows.
- Owns: the end-to-end run, the root `package.json` and its scripts
- Does not own: the code of the backend, the code of the web app, the example payloads of `login-api@v1`
- Isolation strategy: None. This node runs the real backend and the web app's real API client, and it adds no mocks.

## Phase
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the root `package.json` with the script `dev`, which starts the backend on port 3000 and the Vite dev server on port 5173 together (ADR-002). The root `package.json` declares no npm workspaces, so `backend/` and `web/` keep their own installs.
  - Add the root script `test:e2e`, the end-to-end run: it starts both servers, runs the Vitest tests in `e2e/` and stops both servers.
  - Add the replay test, which sends the request of each example payload of `login-api@v1` (one JSON file per case of the API) to the backend on port 3000 and compares the response by the rules of that contract (Replay against the backend). The test leaves out `me-401-expired-token`, because it cannot set the clock of a backend that runs in another process.
  - Make the web app's API client (the module of `web/` that sends the two requests of `login-api@v1`) send its requests to `http://localhost:5173` in the sign-in, profile and sign-out tests, so that each request passes through the `/api` proxy (ADR-002).
  - Add the sign-in test (US-1): the API client signs in as the demo account `ayu` with the request body of the example payload `login-200`, and receives the session token that `POST /api/login` returns. With a wrong password, the API client reports `INVALID_CREDENTIALS` (AC-1.2).
  - Add the profile test (US-2): the API client reads the profile with that session token and receives the response body of the example payload `me-200`. With a session token that the backend does not know, the API client reports `UNAUTHORIZED`, the same answer as for an expired session (AC-2.3).
  - Add the sign-out test (US-3): the API has no logout endpoint, so the test discards the session token and sends no request. It then signs in again and reads the profile again.
  - Measure the time from the sign-in request to the profile answer, and fail the end-to-end run if it is 3 seconds or more.
- **Size estimate:** ~7 files (~350 lines), <= 8 OpenSpec tasks
- **Gate:** `npm run test:e2e`, run at the repository root
- **Verification:** A person runs `npm run dev`, opens `http://localhost:5173`, signs in as `ayu`, sees the Home screen in under 3 seconds and signs out. After the end-to-end run, nothing listens on port 3000 or port 5173.
- **Review tier:** full-review
- **Dependencies:** No earlier phase. simple-login.backend and simple-login.web have shipped: the backend serves `login-api@v1`, and the web app has its API client and its `/api` proxy setting.

## Contracts
### login-api@v1 · consumes · stable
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

## Open questions
- OQ1 · OPEN · Where does simple-login run beyond a laptop, and which CORS setting does that need?
- OQ2 · RESOLVED (2026-12-08) · Which type and which values does the profile field `id` have?
- OQ3 · RESOLVED (2026-12-08) · Does the web app show the error `message` that the API sends, or its own text for each error `code`?

## Discipline
- Test-first: write each behavior's failing test, and see it fail, before
  the code that makes it pass. A test of behavior that a merged dependency
  phase already delivered fails first against the tree before that phase,
  or against a named mutant; the verification doc's Observed says which.
- Commits: every commit of this phase names simple-login.integration.1 in its message, so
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
- Verification doc: hsdd/verify/simple-login.integration.1.verification.md from
  hsdd/templates/verification.md at full-review depth. Every Learning
  carries one disposition before sign-off; "- none" is valid, silence is not.

## Links (spec 4b10799)
- Phase section: hsdd/spec/simple-login.integration.md, heading "### simple-login.integration.1: End-to-end run"
- Node spec: hsdd/spec/simple-login.integration.md
- login-api@v1: hsdd/contract/login-api.md
- ADR-001: hsdd/adr/001-session-model.md
- ADR-002: hsdd/adr/002-one-repository-one-origin.md
- ADR-003: hsdd/adr/003-shared-example-payloads.md
- Conventions: hsdd/conventions.md
- Verification template: hsdd/templates/verification.md
- Source: hsdd/context/prd-simple-login.md, defines US-1 to US-3, AC-1.1 to AC-1.3, AC-2.1 to AC-2.3, AC-3.1
- Source: hsdd/context/rfc-simple-login.md, defines RFC §1 to §10
<!-- hsdd-phase-context:end -->
