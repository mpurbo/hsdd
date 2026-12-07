<!-- hsdd-derivative {"method":"superpowers","phase":"simple-login.backend.3","spec":"ab97339","date":"2026-12-07"} -->
# Current Phase: simple-login.backend.3 - The two endpoints and the entry point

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
4. Before the last task, run the gate `npm --prefix backend run check` plus contract replay for login-api (`npm --prefix backend run replay`) and keep its output for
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
# Current Phase: simple-login.backend.3 - The two endpoints and the entry point

## Goal
- Add `POST /api/login` and `GET /api/me` to `buildApp`, with every outcome of `login-api@v1`. Every 400 and every 401 carries the error body of the contract, never Fastify's own error body.
- Add the contract replay as the script `replay`, which sends the request of every fixture through `app.inject()` and compares the real response with the fixture and with the schema, as the Validation section of the contract describes for an injected clock and random source. For `given.session` it first signs in at `signedInAt` with the password from `test/demo-passwords.ts`.
- Add tests for three bodies of `POST /api/login` that no fixture covers and that must answer 400 `VALIDATION_FAILED`: a body that is not valid JSON, a body of another content type, and a `username` that is a number. Fastify converts a number to a string unless type coercion is off.
- Add a test for G3, which no fixture covers.
- Add the entry point `src/server.ts` and the script `start`. The backend listens on `localhost` and the port of ADR-003, and it uses the system clock and `crypto.randomBytes`.
- Log no request body and no `Authorization` header.

## Node
- Node: simple-login.backend · Checks a username and password, issues a session token and returns the profile of the user who holds that token.
- Owns: `backend/` package, demo accounts, password hashing, session store, the two endpoints
- Does not own: screens, token storage in the browser, dev proxy, end-to-end tests
- Isolation strategy: Tests call the service through Fastify's `app.inject()` and open no port. The clock and the random source are injected, so a test reaches session expiry without waiting (RFC §7).

## Phase
- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Scope:**
  - Add `POST /api/login` and `GET /api/me` to `buildApp`, with every outcome of `login-api@v1`. Every 400 and every 401 carries the error body of the contract, never Fastify's own error body.
  - Add the contract replay as the script `replay`, which sends the request of every fixture through `app.inject()` and compares the real response with the fixture and with the schema, as the Validation section of the contract describes for an injected clock and random source. For `given.session` it first signs in at `signedInAt` with the password from `test/demo-passwords.ts`.
  - Add tests for three bodies of `POST /api/login` that no fixture covers and that must answer 400 `VALIDATION_FAILED`: a body that is not valid JSON, a body of another content type, and a `username` that is a number. Fastify converts a number to a string unless type coercion is off.
  - Add a test for G3, which no fixture covers.
  - Add the entry point `src/server.ts` and the script `start`. The backend listens on `localhost` and the port of ADR-003, and it uses the system clock and `crypto.randomBytes`.
  - Log no request body and no `Authorization` header.
- **Size estimate:** ~6 files (~280 lines), <= 7 OpenSpec tasks
- **Gate:** `npm --prefix backend run check` plus contract replay for login-api (`npm --prefix backend run replay`)
- **Verification:** Against the started backend, a sign in as `ayu` returns a session token, and that session token returns her profile. The log holds no password and no session token.
- **Review tier:** full-review
- **Dependencies:** simple-login.backend.1 (`buildApp`, the fixture reader), simple-login.backend.2 (the password check, the session store, `test/demo-passwords.ts`)

## Contracts
### login-api@v1 · produces · stable
**Interface**
- **Transport:** HTTP. Every request body and every response body is JSON.
- **Outside this contract (owner proxy):** any other path or method, and
  any 5xx response.

### `POST /api/login`

- **Request body:** `{ "username": string, "password": string }`.
  - The backend compares both values as sent. It does not trim them and
    does not change their case (owner proxy).
  - The backend ignores any other field (owner proxy).
  - If the body is not valid JSON, or the request has a content type
    other than JSON, the backend handles the body as one that is not a
    JSON object. The backend never answers 415.
- **Session body:** `{ "token": string, "tokenType": "Bearer", "expiresAt": string }`.
  - `token`: the session token. It identifies the session, which is the
    sign in that this request starts. It has 43 base64url characters, which
    encode 32 random bytes (RFC §3). A consumer sends it back unchanged and
    does not read its content (ADR-001).
  - `expiresAt`: the UTC time at which the session expires (G2), written as
    `YYYY-MM-DDTHH:mm:ss.sssZ` (owner proxy).

| Outcome | Status | Body | Fixtures |
|---------|--------|------|----------|
| The username and the password belong to one demo account (PRD, Demo accounts). | 200 | session body | `login-success` |
| The body is not a JSON object, or `username` or `password` is missing, is not a string or is empty (owner proxy: the first and the third case). | 400 | error body, `VALIDATION_FAILED` | `login-missing-password`, `login-empty-username` |
| The username is unknown, or the password is wrong. | 401 | error body, `INVALID_CREDENTIALS` | `login-unknown-user`, `login-wrong-password` |

### `GET /api/me`

- **Request header:** `Authorization: Bearer {token}`, where `{token}` is a
  session token.
- **Profile body:** `{ "id", "username", "displayName", "email", "memberSince" }`,
  all strings. It describes the user who started the session.
  - `id`: `u1` for `ayu` and `u2` for `budi` (owner proxy).
  - `memberSince`: a calendar date, `YYYY-MM-DD`, without a time zone.
  - The other values: PRD, Demo accounts.

| Outcome | Status | Body | Fixtures |
|---------|--------|------|----------|
| The session token belongs to a session that has not expired. | 200 | profile body | `me-success-ayu`, `me-success-budi` |
| The request has no `Authorization` header, the header has another form (owner proxy), the session token is unknown, or the session has expired. | 401 | error body, `UNAUTHORIZED` | `me-no-header`, `me-header-without-bearer`, `me-unknown-token`, `me-expired-token` |

### Error body

`{ "error": { "code": string, "message": string } }`

| `code` | `message` |
|--------|-----------|
| `VALIDATION_FAILED` | `Username and password are required.` (owner proxy) |
| `INVALID_CREDENTIALS` | `Incorrect username or password.` |
| `UNAUTHORIZED` | `A valid session token is required.` (owner proxy) |

- `message`: English text for a developer. A consumer decides by the status
  and the `code` (owner proxy).
**Guarantees**
- G1: For each endpoint, the 401 response is the same for every cause in its
  table row. A consumer cannot tell the causes apart (AC-1.2).
- G2: A session expires 30 minutes after its sign in, and no request extends
  it (ADR-001). From `expiresAt` on, `GET /api/me` answers 401 for its
  session token (owner proxy: the exact boundary).
- G3: Each successful sign in starts a new session with a new session token.
  An earlier session of the same user stays usable until it expires (owner
  proxy).
- G4: A response body has only the fields that Interface lists (owner
  proxy), so the profile never contains the password or its hash.
**Validation**
- schema: hsdd/contract/schema/login-api.schema.json
  - JSON Schema draft-07, which the validator of Fastify 5 reads without
    configuration (owner proxy).
  - The root validates one fixture file. `#/definitions/loginRequest`,
    `#/definitions/session`, `#/definitions/profile` and
    `#/definitions/error` each validate one body.
- fixture: hsdd/contract/fixture/login-api/
  - One file per case, `{case}.json` (ADR-002). The tests of every node read
    the files at this path and do not copy them.
  - Fields of a file (owner proxy):
    - `given.now`: the time on the backend clock when the request arrives.
    - `given.session`: a sign in that happened before the request, with its
      `username` and its time `signedInAt`. Its session token is the sample
      session token.
    - `request`: `method` and `path`, and the `Authorization` header and the
      `body` when the request has them.
    - `response`: `status` and `body`.
  - Sample session token: `AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8`,
    which encodes the bytes 0x00 to 0x1f. `me-unknown-token` sends the
    bytes 0x20 to 0x3f.
  - Replay with an injected clock and an injected random source: Set the
    clock to the times of `given`, and make the random source return the
    bytes of the sample session token. The real response must equal
    `response`.
  - Replay against a running backend: Sign in as `given.session.username`,
    and send the session token of that sign in in place of the sample
    session token. The real response must equal `response`, except `token`
    and `expiresAt`, which must match the schema. `me-expired-token` cannot
    be replayed this way, because it needs the clock at `expiresAt`.
- owner of the schema and the fixtures: `hsdd-contract`. No phase of a node
  edits them.
- shared code: none. `backend/` and `web/` each declare their own TypeScript
  types (owner proxy).

## Decisions
### ADR-001: Session model · accepted
**Decision**
A session is an opaque bearer token that the backend keeps in memory.

1. `POST /api/login` returns the session token. The web app sends the token
   back unchanged and never reads its content.
2. For each session, the backend keeps the session token, the user id and
   the expiry time.
3. A session expires 30 minutes after sign in. A later request does not
   extend it.
4. To sign out, the web app deletes its session token. The API has no
   logout endpoint.
**Consequences**
- If the backend restarts, every user must sign in again.
- The backend must run as one process, because a second process cannot read
  the sessions of the first.
- After sign out, the backend still accepts the deleted session token until
  the 30 minutes end.
- If the API grows beyond two endpoints, sign out is decided again.
### ADR-002: Shared example payloads · accepted
**Decision**
The backend and the web app test against the same example payloads, which
are kept as the fixtures of `login-api@v1`.

1. Each case has one JSON file, for example the case of a sign in with a
   wrong password.
2. The backend tests prove that the real responses of the backend match the
   files.
3. The web tests use the files as the stubbed responses of `fetch`.
4. Neither side writes a mock response by hand.
**Consequences**
- The fixtures must exist before either side writes its tests.
- A change to a fixture is a change to `login-api@v1`, and it changes the
  tests of both sides.
- The web tests can stub only a response that has a fixture. A new case
  needs a new fixture first.
### ADR-003: One origin in development · accepted
**Decision**
In development the browser sees one origin, the Vite dev server.

1. The Vite dev server serves the web app on port 5173.
2. The backend listens on port 3000.
3. The Vite dev server has a proxy that forwards each request whose path
   starts with `/api` to the backend.
4. The backend does not enable CORS.
**Consequences**
- A page from any other origin cannot call the backend from a browser.
- Port 3000 is written in two places: the backend and the proxy
  configuration of the web app. Both change together.
- The tests of the backend and the tests of the web app do not pass through
  the proxy. Only a test that starts both programs checks it.
- This decision covers development on a laptop. Any other deployment waits
  on OQ1.

## Open questions
- OQ1 · OPEN · What changes when the system runs somewhere other than a developer laptop?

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

## Links (spec ab97339)
- Phase section: hsdd/spec/simple-login.backend.md, heading "### simple-login.backend.3: The two endpoints and the entry point"
- Node spec: hsdd/spec/simple-login.backend.md
- login-api@v1: hsdd/contract/login-api.md
- ADR-001: hsdd/adr/001-session-model.md
- ADR-002: hsdd/adr/002-shared-example-payloads.md
- ADR-003: hsdd/adr/003-one-origin-in-development.md
- Conventions: hsdd/conventions.md
- Verification template: hsdd/templates/verification.md
- US-1 to US-3, PRD sections by name: `hsdd/context/prd-simple-login.md`.
- RFC §1 to §9: `hsdd/context/rfc-simple-login.md`.
- AC-1.2, PRD sections by name: `hsdd/context/prd-simple-login.md`.
- RFC §3: `hsdd/context/rfc-simple-login.md`.
- US-3: `hsdd/context/prd-simple-login.md`.
- RFC §7: `hsdd/context/rfc-simple-login.md`.
- RFC §1, §9: `hsdd/context/rfc-simple-login.md`.
<!-- hsdd-phase-context:end -->
