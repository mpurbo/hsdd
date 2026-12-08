<!-- hsdd-derivative {"method":"superpowers","phase":"simple-login.web.3","spec":"26fd691","date":"2026-12-08"} -->
# Current Phase: simple-login.web.3 - Screens and entry point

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
4. Before the last task, run the gate `cd web && npm run check` and keep its output for
   the verification doc's Observed section.
5. The last task writes hsdd/verify/simple-login.web.3.verification.md from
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
# Current Phase: simple-login.web.3 - Screens and entry point

## Goal

- Create the Login screen with the heading "Sign in", the fields Username and Password (a password field), the button Sign in and one message line below the button (PRD Screens). Sign in stays disabled while the username or the password has no characters (AC-1.3), and Login sends both values exactly as typed, with no trimming.
- Show the message of a failed sign-in by its `code` (D3): "Incorrect username or password." for `INVALID_CREDENTIALS` (AC-1.2). If sign-in ends with `UNAVAILABLE`, Login keeps its fields and message line as they are (D5).
- Create the Home screen with the heading "Hello, {display name}", the rows Username, Email and Member since, and the button Sign out (AC-2.1, PRD Screens). Home writes `memberSince` as "14 March 2024", built from the year, month and day of the string with English month names, so that no time zone shifts the day.
- Make Home show only its Sign out button while the profile read of D4 is pending, and keep that view if the read ends with `UNAVAILABLE` (D5). An answer that arrives after Home is left changes nothing.
- Create `web/src/App.tsx`, which shows Home if `sessionStorage` holds a session token and Login otherwise (AC-1.1, AC-2.2, RFC §6). After a successful sign-in, App saves the token and shows Home.
- Make Sign out forget the token and show an empty Login, with no request (AC-3.1, ADR-001).
- Make App forget the token and show Login with "Your session has expired. Please sign in again." if the profile read ends with `UNAUTHORIZED` (AC-2.3, D4).
- Create the entry point `web/index.html` and `web/src/main.tsx`, which renders App with `createApiClient('')` (D1).

## Node
- Node: simple-login.web · Shows Login and Home in the browser and keeps the user signed in across a reload.
- Owns: the `web/` package, the Login and Home screens, the API client, session token storage, the Vite dev server configuration
- Does not own: the service, the root `package.json`, the integration run
- Isolation strategy: Tests run in Vitest with jsdom and Testing Library, with `fetch` stubbed by the fixtures of `login-api@v1` (ADR-003).

## Phase

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Scope:**
  - Create the Login screen with the heading "Sign in", the fields Username and Password (a password field), the button Sign in and one message line below the button (PRD Screens). Sign in stays disabled while the username or the password has no characters (AC-1.3), and Login sends both values exactly as typed, with no trimming.
  - Show the message of a failed sign-in by its `code` (D3): "Incorrect username or password." for `INVALID_CREDENTIALS` (AC-1.2). If sign-in ends with `UNAVAILABLE`, Login keeps its fields and message line as they are (D5).
  - Create the Home screen with the heading "Hello, {display name}", the rows Username, Email and Member since, and the button Sign out (AC-2.1, PRD Screens). Home writes `memberSince` as "14 March 2024", built from the year, month and day of the string with English month names, so that no time zone shifts the day.
  - Make Home show only its Sign out button while the profile read of D4 is pending, and keep that view if the read ends with `UNAVAILABLE` (D5). An answer that arrives after Home is left changes nothing.
  - Create `web/src/App.tsx`, which shows Home if `sessionStorage` holds a session token and Login otherwise (AC-1.1, AC-2.2, RFC §6). After a successful sign-in, App saves the token and shows Home.
  - Make Sign out forget the token and show an empty Login, with no request (AC-3.1, ADR-001).
  - Make App forget the token and show Login with "Your session has expired. Please sign in again." if the profile read ends with `UNAUTHORIZED` (AC-2.3, D4).
  - Create the entry point `web/index.html` and `web/src/main.tsx`, which renders App with `createApiClient('')` (D1).
- **Size estimate:** ~11 files (~400 lines), <= 8 tasks
- **Gate:** `cd web && npm run check`
- **Verification:** In the browser, Login and Home show the headings, fields, rows and texts of this Scope. With the backend running, `ayu` signs in, a reload keeps Home and Sign out returns to Login. With the backend stopped, Sign in changes nothing on the screen.
- **Review tier:** full-review
- **Dependencies:** simple-login.web.2, for the API client and the token storage functions, and through it simple-login.web.1, for `stubFetch`. `login-api@v1` fixtures; simple-login.backend need not have shipped anything for the gate, and the browser check of Verification uses its running service once it has shipped.

## Contracts
### login-api@v1 · consumes · stable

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

### simple-login.web D1 · node decision

- **D1: API client.** `web/src/api.ts` exports `createApiClient(baseUrl)`, which returns `signIn(username, password)` and `fetchProfile(token)`.
  - Each call resolves, and never rejects, to `{ ok: true, value }` with the 200 body of `login-api@v1`, or to `{ ok: false, code }`.
  - `code` is an error code of `login-api@v1`, or `UNAVAILABLE` when the request gets no HTTP answer or an answer that `login-api@v1` does not describe.
  - The module uses only the global `fetch`, so it runs in Node.js 24 as well as in the browser.
  - The app passes an empty base URL, so its requests go to `/api` on its own origin (ADR-002).

### simple-login.web D3 · node decision

- **D3: Error text by code.** The app chooses the text it shows from the error `code` of `login-api@v1` and never shows the API's `message`. If sign-in fails with `VALIDATION_FAILED`, which AC-1.3 normally prevents, Login shows "Enter your username and password."

### simple-login.web D4 · node decision

- **D4: Expiry noticed at the next profile read.** Home reads the profile each time it is shown, also after a reload, and that read is the only place where the app notices an expired session. The app sets no timer and does not read `expiresAt`. Because `UNAUTHORIZED` also answers a token that the backend does not know, the first profile read after a backend restart shows the expired-session message too.

### simple-login.web D5 · node decision

- **D5: Backend unreachable.** If a call ends with `UNAVAILABLE`, the app stays on the screen it shows and shows no new text. If the profile read on Home ends with `UNAVAILABLE`, Home shows its Sign out button and no details.

## Discipline
- Test-first: write each behavior's failing test, and see it fail, before
  the code that makes it pass. A test of behavior that a merged dependency
  phase already delivered fails first against the tree before that phase,
  or against a named mutant; the verification doc's Observed says which.
- Commits: every commit of this phase names simple-login.web.3 in its message, so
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
- Verification doc: hsdd/verify/simple-login.web.3.verification.md from
  hsdd/templates/verification.md at full-review depth. Every Learning
  carries one disposition before sign-off; "- none" is valid, silence is not.

## Links (spec 26fd691)
- Phase section: hsdd/spec/simple-login.web.md, heading "### simple-login.web.3: Screens and entry point"
- Node spec: hsdd/spec/simple-login.web.md
- login-api@v1: hsdd/contract/login-api.md
- ADR-001: hsdd/adr/001-session-model.md
- ADR-002: hsdd/adr/002-one-repository-one-origin.md
- ADR-003: hsdd/adr/003-shared-example-payloads.md
- Conventions: hsdd/conventions.md
- Verification template: hsdd/templates/verification.md
- Source: hsdd/context/prd-simple-login.md, defines US-1 to US-3, AC-1.1 to AC-3.1
- Source: hsdd/context/rfc-simple-login.md, defines RFC §1 to §10
<!-- hsdd-phase-context:end -->
