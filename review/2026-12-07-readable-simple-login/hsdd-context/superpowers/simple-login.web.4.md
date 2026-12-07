<!-- hsdd-derivative {"method":"superpowers","phase":"simple-login.web.4","spec":"1e0cf33","date":"2026-12-07"} -->
# Current Phase: simple-login.web.4 - Session and composition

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
4. Before the last task, run the gate `npm --prefix web run typecheck && npm --prefix web test && npm --prefix web run build` and keep its output for
   the verification doc's Observed section.
5. The last task writes hsdd/verify/simple-login.web.4.verification.md from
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
11. When writing Mermaid diagrams, use mermaid-pastel-style.

## Plan check

Run this after writing-plans' self-review, before execution starts.

- [ ] The plan's Global Constraints contain constraints 1 to 11 above, verbatim.
- [ ] The plan header names superpowers:subagent-driven-development as its execution
      sub-skill, and no other.
- [ ] Every `### Task N:` except the last starts with a failing-test step.
- [ ] The last task writes the verification doc named in constraint 5.
- [ ] The plan has at most 8 tasks.
- [ ] The plan is saved under docs/superpowers/plans/.

<!-- hsdd-phase-context:begin -->
# Current Phase: simple-login.web.4 - Session and composition

## Goal
- Add `web/src/session/tokenStore.ts` with `readToken()`, `writeToken(token)` and `clearToken()`. It keeps the token in `sessionStorage` under the key `simple-login.token` (D3 in the Decisions section above). It stores nothing else, also not `expiresAt`.
- Replace the placeholder `web/src/App.tsx` with the app that chooses the screen by the token (D2 in the Decisions section above). If the token store has no token, the app shows Login. If the token store has a token, the app shows Home in the loading state and calls `fetchProfile` with that token. The same happens after a reload of the page (AC-2.2 of the PRD, `hsdd/context/prd-simple-login.md`).
- Call `signIn` when the Login screen reports a sign-in, and set `busy` until the result arrives. The result `signed-in` stores the token and shows Home (AC-1.1). The result `invalid-credentials` keeps Login and shows "Incorrect username or password." (AC-1.2). The result `failed` keeps Login and shows "Something went wrong. Please try again." (D5 in the Decisions section above). The result `validation-failed` does the same as `failed` (owner proxy, 2026-12-07).
- Show the result of `fetchProfile` on Home. The result `profile` shows the profile. The result `unauthorized` removes the token and shows Login with "Your session has expired. Please sign in again." (AC-2.3, and D4 in the Decisions section above). The result `failed` keeps the token and shows the failed state of Home (D5).
- Remove the token and show Login without a message when the user presses Sign out (AC-3.1). The app sends no request, because the API has no endpoint for sign out (ADR-001, `hsdd/adr/001-session-model.md`).
- Remove the message on Login when a new sign-in starts.
- Run no timer on `expiresAt`. The app learns that a session has ended only from the result `unauthorized` (D4).
- Create the API client with `createApiClient()` in `web/src/main.tsx` and pass it to the app as a prop, so that a test passes a client with a stubbed `fetch`.
- Keep the password and the token out of the console (RFC §9, `hsdd/context/rfc-simple-login.md`). Add a test that watches `console` during a sign-in, a profile request and a sign out, and finds neither value in any call.
- Add one test per acceptance criterion AC-1.1, AC-1.2, AC-2.2, AC-2.3 and AC-3.1. The tests use `createApiClient` with `stubFetch` of `web/test/fixtures.ts` and these example files: `login.success.ayu`, `me.success.ayu`, `login.invalid-credentials.wrong-password`, `login.invalid-credentials.unknown-user`, `me.unauthorized.expired-token` and `me.unauthorized.unknown-token`. Each test writes the expected message as text in the test and does not import it from `web/src/messages.ts`.
- Add two tests for D5, one for a failure during the sign-in and one for a failure while Home loads the profile. These two tests have no example file. Each passes a `fetch` that rejects, written in the test.
- Check in the test of AC-3.1 that Sign out sends no request, and in the test of AC-2.3 that `sessionStorage` has no token afterwards.

## Node
- Node: simple-login.web · Show the Login and Home screens in the browser and keep the user signed in until the tab closes or the session expires.
- Owns: the `web/` package, the Login screen, the Home screen, sign out, the API client for the two endpoints, token storage in the browser, the messages on screen, the `/api` proxy of the dev server
- Does not own: accounts, password checks, session lifetime, the shape of the API, the root `package.json`, tests that run against the real service
- Isolation strategy: Stub `fetch` with the example payloads of `login-api@v1`. No test in this node starts the service.

## Phase
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002]
- **Scope:**
  - Add `web/src/session/tokenStore.ts` with `readToken()`, `writeToken(token)` and `clearToken()`. It keeps the token in `sessionStorage` under the key `simple-login.token` (D3 in the Decisions section above). It stores nothing else, also not `expiresAt`.
  - Replace the placeholder `web/src/App.tsx` with the app that chooses the screen by the token (D2 in the Decisions section above). If the token store has no token, the app shows Login. If the token store has a token, the app shows Home in the loading state and calls `fetchProfile` with that token. The same happens after a reload of the page (AC-2.2 of the PRD, `hsdd/context/prd-simple-login.md`).
  - Call `signIn` when the Login screen reports a sign-in, and set `busy` until the result arrives. The result `signed-in` stores the token and shows Home (AC-1.1). The result `invalid-credentials` keeps Login and shows "Incorrect username or password." (AC-1.2). The result `failed` keeps Login and shows "Something went wrong. Please try again." (D5 in the Decisions section above). The result `validation-failed` does the same as `failed` (owner proxy, 2026-12-07).
  - Show the result of `fetchProfile` on Home. The result `profile` shows the profile. The result `unauthorized` removes the token and shows Login with "Your session has expired. Please sign in again." (AC-2.3, and D4 in the Decisions section above). The result `failed` keeps the token and shows the failed state of Home (D5).
  - Remove the token and show Login without a message when the user presses Sign out (AC-3.1). The app sends no request, because the API has no endpoint for sign out (ADR-001, `hsdd/adr/001-session-model.md`).
  - Remove the message on Login when a new sign-in starts.
  - Run no timer on `expiresAt`. The app learns that a session has ended only from the result `unauthorized` (D4).
  - Create the API client with `createApiClient()` in `web/src/main.tsx` and pass it to the app as a prop, so that a test passes a client with a stubbed `fetch`.
  - Keep the password and the token out of the console (RFC §9, `hsdd/context/rfc-simple-login.md`). Add a test that watches `console` during a sign-in, a profile request and a sign out, and finds neither value in any call.
  - Add one test per acceptance criterion AC-1.1, AC-1.2, AC-2.2, AC-2.3 and AC-3.1. The tests use `createApiClient` with `stubFetch` of `web/test/fixtures.ts` and these example files: `login.success.ayu`, `me.success.ayu`, `login.invalid-credentials.wrong-password`, `login.invalid-credentials.unknown-user`, `me.unauthorized.expired-token` and `me.unauthorized.unknown-token`. Each test writes the expected message as text in the test and does not import it from `web/src/messages.ts`.
  - Add two tests for D5, one for a failure during the sign-in and one for a failure while Home loads the profile. These two tests have no example file. Each passes a `fetch` that rejects, written in the test.
  - Check in the test of AC-3.1 that Sign out sends no request, and in the test of AC-2.3 that `sessionStorage` has no token afterwards.
- **Size estimate:** ~5 files (~380 lines), <= 8 OpenSpec tasks
- **Gate:** `npm --prefix web run typecheck && npm --prefix web test && npm --prefix web run build`
- **Verification:** With the service running, sign in as `ayu` with `sunrise-42`, see the profile, reload and still see it, then sign out and see Login. A wrong password keeps Login and shows the message. With no service running, Sign in shows "Something went wrong. Please try again.", and the browser console shows no password and no token. If the service is not built yet, check only the case with no service.
- **Review tier:** full-review
- **Collides with:** [simple-login.web.1]. Both phases edit `web/src/App.tsx` and `web/src/main.tsx`.
- **Dependencies:** simple-login.web.2, for `createApiClient`. simple-login.web.3, for the two screens and `formatMemberSince`. simple-login.web.1, for `web/src/messages.ts` and the test helper `web/test/fixtures.ts`.

## Contracts
### login-api@v1 · consumes · stable
**Interface**

The API has exactly two endpoints, `POST /api/login` and `GET /api/me`. It
has no endpoint for sign out. ADR-001 (`hsdd/adr/001-session-model.md`)
records why.

A rule marked "owner proxy" was decided while this contract was written,
without the owner, because the sources do not answer it. The owner should
confirm or change it.

Rules for both endpoints:

- Every request body and every response body is JSON (RFC §2,
  `hsdd/context/rfc-simple-login.md`).
- A request with a body has the header `Content-Type: application/json`.
- Every error response has the body that the Errors section below describes.
- A consumer ignores a field of a response body that it does not know (owner
  proxy, 2026-12-07).
- A request with another path, another method or another content type is
  outside this contract. A consumer does not send such a request and does
  not depend on the answer (owner proxy, 2026-12-07).

### `POST /api/login`

The request body:

```json
{ "username": "ayu", "password": "sunrise-42" }
```

| Field | Type | Rule |
|-------|------|------|
| `username` | string | It has at least one character. |
| `password` | string | It has at least one character. |

- The service compares both values exactly as they are sent. It does not
  remove spaces, and it does not change upper case or lower case (owner
  proxy, 2026-12-07).
- The service ignores every other field of the body (owner proxy,
  2026-12-07).

The responses (RFC §2.1):

| Case | Status | Body |
|------|--------|------|
| The username exists and the password is correct. | 200 | the sign-in result below |
| The body does not follow the two rules of the table above. | 400 | the error `VALIDATION_FAILED` |
| The username does not exist, or the password is wrong. | 401 | the error `INVALID_CREDENTIALS` |

The RFC names two causes of the 400 response: a missing field and an empty
field. This contract adds three causes, and all five give the same response
(owner proxy, 2026-12-07):

- A field is not a string. The service does not convert a number to a
  string.
- The body is JSON, but it is not an object.
- The body is not valid JSON, or the request has no body.

The sign-in result:

```json
{
  "token": "AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8",
  "tokenType": "Bearer",
  "expiresAt": "2026-01-01T00:30:00.000Z"
}
```

| Field | Type | Meaning |
|-------|------|---------|
| `token` | string | The session token. It is 32 random bytes, written as base64url without padding, so it has 43 characters (ADR-001). A consumer sends it back unchanged and reads no meaning from it. |
| `tokenType` | string | It is always `Bearer`. |
| `expiresAt` | string | The time when the session ends. It is written in UTC with milliseconds, in the form `YYYY-MM-DDTHH:mm:ss.sssZ` (owner proxy, 2026-12-07). The RFC asks only for ISO-8601. |

### `GET /api/me`

The request has no body. It has one header (RFC §2.2):

```text
Authorization: Bearer AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8
```

The value is the word `Bearer`, one space, and the `token` of a sign-in
result.

The responses (RFC §2.2):

| Case | Status | Body |
|------|--------|------|
| The token belongs to a session that has not ended. | 200 | the profile below |
| The token does not belong to a session that has not ended. | 401 | the error `UNAUTHORIZED` |

The 401 response has four causes:

- The request has no `Authorization` header.
- The header does not have the form `Bearer {token}` (owner proxy,
  2026-12-07).
- The service does not know the token.
- The session of the token has ended. G4 in the Guarantees section below
  says when a session ends.

The profile:

```json
{
  "id": "u-001",
  "username": "ayu",
  "displayName": "Ayu Lestari",
  "email": "ayu@example.com",
  "memberSince": "2024-03-14"
}
```

| Field | Type | Meaning |
|-------|------|---------|
| `id` | string | The identifier of the account. A consumer does not show it and does not depend on its form. D2 in the Decisions section of the root spec (`hsdd/spec/simple-login.md`) records this. |
| `username` | string | The name that the user signs in with. |
| `displayName` | string | The full name of the user. |
| `email` | string | The email address of the user. |
| `memberSince` | string | The date when the user joined. It is a calendar date in the form `YYYY-MM-DD`, without a time and without a time zone. |

The service knows two accounts. The PRD (`hsdd/context/prd-simple-login.md`),
section "Demo accounts", gives every value except the `id`. This contract
sets each `id` (owner proxy, 2026-12-07). The passwords are in the same
section of the PRD.

| `id` | `username` | `displayName` | `email` | `memberSince` |
|------|------------|---------------|---------|---------------|
| `u-001` | `ayu` | Ayu Lestari | `ayu@example.com` | `2024-03-14` |
| `u-002` | `budi` | Budi Santoso | `budi@example.com` | `2025-01-09` |

### Errors

Every error response has this body (RFC §2):

```json
{ "error": { "code": "INVALID_CREDENTIALS", "message": "Incorrect username or password." } }
```

Each code has one status and one `message`. The RFC gives the `message` of
`INVALID_CREDENTIALS`. This contract sets the other two (owner proxy,
2026-12-07).

| `code` | Status | Endpoint | `message` |
|--------|--------|----------|-----------|
| `VALIDATION_FAILED` | 400 | `POST /api/login` | Username and password must be non-empty strings. |
| `INVALID_CREDENTIALS` | 401 | `POST /api/login` | Incorrect username or password. |
| `UNAUTHORIZED` | 401 | `GET /api/me` | A valid session token is required. |

- A consumer decides what to do by the status and the `code`.
- The `message` is for developers. The web app does not show it to the
  user. D1 in the Decisions section of the root spec records this.

**Guarantees**

- G1: Each response of the two endpoints has one of the pairs of status and
  body that the Interface section above lists. The body of every 400
  response and every 401 response has exactly one field, `error`, and
  `error` has exactly the two fields `code` and `message`.
- G2: The body of an error response depends only on its `code`. An unknown
  username and a wrong password give the same status and the same body, so a
  consumer cannot tell which of the two was wrong (AC-1.2 of the PRD). The
  four causes of `UNAUTHORIZED` also give the same status and the same body.
- G3: Each successful sign-in returns a new token. The token contains no
  user data. `expiresAt` is exactly 30 minutes after the time of the service
  clock at the sign-in (ADR-001).
- G4: A session is valid from the sign-in until `expiresAt`. A request with
  the token does not change `expiresAt` (ADR-001). At the time `expiresAt`
  and at every later time, `GET /api/me` with this token answers 401
  `UNAUTHORIZED`. The sources do not say which answer the exact time
  `expiresAt` gets, so this contract sets it (owner proxy, 2026-12-07).
- G5: A sign-in does not end an earlier session, also not an earlier
  session of the same user. Each token is valid until its own `expiresAt`.
  ADR-001 does not say this in words. It follows from the session store of
  ADR-001, which removes a session only when the session expires (owner
  proxy, 2026-12-07).
- G6: The profile has exactly the five fields of the Interface section. It
  never contains the password or the password hash (RFC §2.2). The five
  values of an account are the same in every response, also after a restart
  of the service.
- G7: After a restart of the service, the service knows no earlier token.
  `GET /api/me` with an earlier token answers 401 `UNAUTHORIZED` (ADR-001).
- G8: The service calls its random source exactly once for each successful
  sign-in, to get the 32 bytes of the token. No other request calls the
  random source. A test can pass its own random source to the service, as
  the Validation section below describes.

**Validation**

`hsdd-contract` owns the schema and the example files. No phase changes
them. The two packages have no shared types file: each side writes its own
types from the schema.

- schema: hsdd/contract/schema/login-api.schema.json
- fixture: hsdd/contract/fixture/login-api/

### The schema

The schema is JSON Schema draft-07, the draft that Fastify 5 reads without
extra settings (RFC §5).

- The root of the schema validates one example file.
- A request body or a response body is validated against one entry of
  `definitions`. The address of an entry has this form:
  `login-api.schema.json#/definitions/Profile`.

| Entry of `definitions` | What it validates |
|------------------------|-------------------|
| `LoginRequest` | the request body of `POST /api/login` |
| `LoginSuccess` | the sign-in result |
| `Profile` | the profile |
| `ValidationFailedError` | the body of the 400 response |
| `InvalidCredentialsError` | the body of the 401 response of `POST /api/login` |
| `UnauthorizedError` | the body of the 401 response of `GET /api/me` |
| `ErrorBody` | an error body with any of the three codes |

### The example files

Each file is one case: one request and the response that the service must
give. ADR-002 (`hsdd/adr/002-shared-example-payloads.md`) says how each side
uses the files. Tests read the files from the directory above.

| File | What it shows | Guarantees |
|------|---------------|------------|
| `login.success.ayu.json` | The account `ayu` signs in. | G1, G3 |
| `login.success.budi.json` | The account `budi` signs in, five minutes later. | G1, G3 |
| `login.validation-failed.missing-field.json` | The body has no `password`. | G1, G2 |
| `login.validation-failed.empty-field.json` | The `username` is an empty string. | G1, G2 |
| `login.validation-failed.not-a-string.json` | The `password` is a number. | G1, G2 |
| `login.invalid-credentials.wrong-password.json` | The username exists and the password is wrong. | G1, G2 |
| `login.invalid-credentials.unknown-user.json` | The username does not exist. | G1, G2 |
| `me.success.ayu.json` | The profile of `ayu`. | G1, G6 |
| `me.success.budi.json` | The profile of `budi`. | G1, G6 |
| `me.unauthorized.no-header.json` | The request has no `Authorization` header. | G1, G2 |
| `me.unauthorized.unknown-token.json` | The service never created the token. | G1, G2 |
| `me.unauthorized.expired-token.json` | The session has ended, and an earlier profile request did not extend it. | G1, G2, G4 |

G5 and G7 have no example file. An example file holds one request on one
running service, and these two guarantees need a second sign-in or a
restart.

G8 has no example file of its own. Every replay depends on it, because the
replay sets the random source once for each sign-in.

Three causes of an error response have no example file, and they get none
(owner proxy, 2026-12-07, decided when the phase plans were reconciled):

- The body of `POST /api/login` is JSON, but it is not an object.
- The body of `POST /api/login` is not valid JSON, or the request has no
  body. An example file cannot hold this request, because its
  `request.body` is JSON.
- The `Authorization` header of `GET /api/me` does not have the form
  `Bearer {token}`.

A test of one of these causes follows two rules:

- The test writes the request itself.
- The test takes the expected response from an example file with the same
  error `code`. G2 in the Guarantees section above says that an error body
  depends only on its `code`, so this response is the agreed one. The test
  writes no response of its own (ADR-002).

Two more cases have no example file, because they are outside this contract
(owner proxy, 2026-12-07, decided when the phase plans were reconciled):

- The service answers with a status that the Interface section does not
  list, for example 500.
- The request gets no answer, because the service cannot be reached.

A consumer test that needs one of these two cases builds it in the test.

The fields of an example file:

| Field | Meaning |
|-------|---------|
| `case` | The name of the case. It is the file name without `.json`. |
| `description` | One or two sentences that say what the case shows. |
| `guarantees` | The guarantees of this contract that the case shows. |
| `given.setup` | The cases whose requests the service must get first, in this order. An empty list means that the service has no sessions. |
| `given.clock` | The time of the service clock when the service handles the request. |
| `given.tokenBytes` | The 32 bytes that the random source returns for the token, as 64 hex digits. Only a successful sign-in has this field. |
| `request` | The `method`, the `path`, the `headers` and the `body` of the request. A `GET` request has no `body`. |
| `response` | The `status` and the `body` that the service must answer. |

To replay one case against the service:

1. Start the service with no sessions, a test clock and a test random
   source. The subsection "How a test starts the service" below names the
   function.
2. For each case in `given.setup`, in order, set the clock to the
   `given.clock` of that case and the random source to its
   `given.tokenBytes`, and send its `request`. Do not follow the
   `given.setup` of that case. The list of the replayed case is already
   complete.
3. Set the clock to the `given.clock` of the replayed case and the random
   source to its `given.tokenBytes`, and send its `request`.
4. Compare the real response with `response`. The status must be equal. The
   body must be equal as JSON: the same fields with the same values. The
   order of the fields does not matter.

A test that needs only a stubbed response, as the tests of the web app do,
reads `response` and can check its own request against `request`. It does
not need `given`.

### How a test starts the service

The function `buildApp({ clock, randomBytes })` creates the service. The
file `backend/src/app.ts` exports it. Phase `simple-login.backend.1` creates
the function, and phase `simple-login.backend.3` adds the two endpoints to
it. A test of another node imports the function from this file.

- `buildApp` returns a Fastify instance. The instance has no sessions, and
  it is not listening.
- `clock` is a function that returns the current time as a `Date`.
- `randomBytes` is a function that takes a number of bytes and returns a
  `Buffer` of that size.
- The test keeps both functions. To set the clock or the next token bytes
  between two requests, the test changes what its functions return.
- The test sends a request with `inject()` of the instance, or it calls
  `listen()` with a port of its choice and sends the request over HTTP.

## Decisions
### ADR-001: Session model · accepted
**Decision**

A session is an opaque bearer token, and the service keeps every session in
memory.

1. The service creates one token at each successful sign-in. A token is 32
   random bytes, encoded as base64url.
2. The token is opaque. It contains no user data, and the web app does not
   read any meaning from it.
3. The service keeps a session store in memory. The store maps each token to
   a user id and an expiry time.
4. A session lasts 30 minutes from sign-in. A request with the token does
   not extend the session.
5. The web app sends the token with each profile request. The contract
   `login-api@v1` (`hsdd/contract/login-api.md`) defines the request header
   and the fields of the sign-in response.
6. The API has no endpoint for sign out. To sign the user out, the web app
   forgets its token and sends no request. The session stays in the store
   of the service until it expires.

**Consequences**

- A restart of the service ends every session, and every user must sign in
  again. The PRD accepts this, because it asks for a local demo without a
  database.
- The sessions work with one service process only. A second process does
  not know the tokens of the first process.
- The service needs no signing keys.
- After sign out, the token is still valid on the service until its 30
  minutes end. A copy of the token still works during that time.
- A user who stays signed in for more than 30 minutes must sign in again,
  even when the user was active the whole time.
- A test of session expiry must not wait 30 minutes. The service can be
  started with a test clock. `simple-login.integration` uses the same test
  clock to check expiry against the real service.
- Review this decision when the API gets more endpoints, or when a
  deployment beyond a developer laptop is planned. OQ1 in the Open questions
  section of the root spec (`hsdd/spec/simple-login.md`) tracks the
  deployment.

### ADR-002: One set of example payloads for all tests · accepted
**Decision**

The example payloads of the contract `login-api@v1`
(`hsdd/contract/login-api.md`) are the only test data for the API, and both
sides test against them.

1. The contract has one example payload per case. Each example payload is
   one JSON file.
2. The tests of the service prove that each real response of the service
   matches its example payload.
3. The tests of the web app use the example payloads as the stubbed
   responses of `fetch`.
4. Neither side writes its own mock data for the API.

**Consequences**

- The example payloads must exist before either side writes a test for the
  API. So the contract `login-api@v1` is written first, and both developers
  review it.
- The example payloads belong to the contract. The layout in
  `hsdd/conventions.md` puts them in `hsdd/contract/fixture/login-api/`.
  Neither developer keeps a changed copy inside `backend/` or `web/`.
- A case of the API that has no example payload has no agreed test data. Add
  the case to the contract before a test uses it.
- A sign-in response contains a random token and an expiry time. The
  service must be able to run with a fixed clock and a fixed random source.
  Without them, a real response cannot match its example payload.
- The tests of the web app never start the service.
- `simple-login.integration` takes its test data for the API from the same
  files. It sends each example request to the running service and compares
  the real response with the example payload.

### simple-login.web D2 · node decision
- **D2. No router.** The session token decides the screen, as the Overview
  describes (RFC §6).

### simple-login.web D3 · node decision
- **D3. Token storage.** The app keeps the token in `sessionStorage`. The
  token survives a reload and is removed when the tab closes. The PRD puts
  "remembering me across browser sessions" out of scope (RFC §6).

### simple-login.web D4 · node decision
- **D4. When a session counts as expired (owner proxy, 2026-12-07).**
  - The service decides whether a session has expired. The app does not run a
    timer on the `expiresAt` value of the sign-in response.
  - If the app has a stored token and `GET /api/me` answers 401, the app
    treats the session as expired.
  - The API uses one code, `UNAUTHORIZED`, for an expired token and for an
    unknown token (RFC §2.2). A restart of the service makes every token
    unknown. The user sees the "session has expired" message in that case
    too.
  - A user who stays on Home without a reload is not sent to Login when the
    30 minutes end. The app notices the expiry on the next profile request.

### simple-login.web D5 · node decision
- **D5. Other failures (owner proxy, 2026-12-07).** The sources name no text
  for a service that cannot be reached or for an unexpected status.
  - The app shows "Something went wrong. Please try again."
  - If the failure happens during sign-in, the app stays on Login.
  - If the failure happens while Home loads the profile, the app keeps the
    token, shows the message in place of the profile and keeps the Sign out
    button. A reload tries again.

## Open questions
- OQ1 · OPEN · How is Simple Login deployed beyond a developer laptop?

## Discipline
- Test-first: write each behavior's failing test, and see it fail, before
  the code that makes it pass. A test of behavior that a merged dependency
  phase already delivered fails first against the tree before that phase,
  or against a named mutant; the verification doc's Observed says which.
- Commits: every commit of this phase names simple-login.web.4 in its message, so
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
- Verification doc: hsdd/verify/simple-login.web.4.verification.md from
  hsdd/templates/verification.md at full-review depth. Every Learning
  carries one disposition before sign-off; "- none" is valid, silence is not.

## Links (spec 1e0cf33)
- Phase section: hsdd/spec/simple-login.web.md, heading "### simple-login.web.4: Session and composition"
- Node spec: hsdd/spec/simple-login.web.md
- login-api@v1: hsdd/contract/login-api.md
- ADR-001: hsdd/adr/001-session-model.md
- ADR-002: hsdd/adr/002-shared-example-payloads.md
- Conventions: hsdd/conventions.md
- Verification template: hsdd/templates/verification.md
<!-- hsdd-phase-context:end -->
