<!-- hsdd-derivative {"method":"superpowers","phase":"simple-login.backend.1","spec":"1e0cf33","date":"2026-12-07"} -->
# Current Phase: simple-login.backend.1 - Skeleton, interfaces and replay rig

> Start with superpowers:writing-plans, given this file's path. Do not start
> at brainstorming: this phase was designed and reviewed in HSDD. Save the
> plan under docs/superpowers/plans/ in this repository, never under hsdd/.
> The execution method is superpowers:executing-plans: the plan header
> names it, and the plan is executed with it.

## Global Constraints

1. Every plan task except the last follows superpowers:test-driven-development:
   it starts with a step that writes a failing test and records its failing
   output. Implementation follows. When a merged dependency phase already
   delivers the behavior a test covers, the step runs the test against the
   commit before that phase, or against a named mutant, and records which.
2. The last task writes the verification doc, and it is the only task without
   a failing-test step.
3. The plan has at most 6 tasks: the phase is sized to one review sitting.
4. Before the last task, run the gate `cd backend && npm run typecheck && npm test` and keep its output for
   the verification doc's Observed section.
5. The last task writes hsdd/verify/simple-login.backend.1.verification.md from
   hsdd/templates/verification.md at gate-only depth, fills every section
   the template asks for at that depth, writes "- none" or dispositioned
   entries under Learnings, and leaves Sign-off for a human reviewer.
6. Nothing under hsdd/ changes except that verification doc. Contracts, ADRs,
   specs and conventions change only through hsdd-contract, hsdd-adr and
   hsdd-reconcile.
7. Build against the Interface and Guarantees of each consumed or produced
   contract in the Contracts section below (if any), test against the
   fixtures their Validation names, and never build against another node's
   internals. Use a `referenced` contract only as the phase's Scope says.
8. Review tier gate-only: no design discussion in the plan; slim verification doc.
9. Every claim that a task is done, a test passes or a defect is fixed
   follows superpowers:verification-before-completion: it cites the command
   that was run and the output it printed, never an inference from the diff.
10. A test that fails when it should pass, or behavior the plan did not
    expect, goes through superpowers:systematic-debugging: find the root
    cause before any fix.

## Plan check

Run this after writing-plans' self-review, before execution starts.

- [ ] The plan's Global Constraints contain constraints 1 to 10 above, verbatim.
- [ ] The plan header names superpowers:executing-plans as its execution
      sub-skill, and no other.
- [ ] Every `### Task N:` except the last starts with a failing-test step.
- [ ] The last task writes the verification doc named in constraint 5.
- [ ] The plan has at most 6 tasks.
- [ ] The plan is saved under docs/superpowers/plans/.

<!-- hsdd-phase-context:begin -->
# Current Phase: simple-login.backend.1 - Skeleton, interfaces and replay rig

## Goal
- Create the `backend/` package: a private `package.json` with `"type": "module"`, Node.js 24 in `engines`, Fastify 5 as the only runtime dependency, and TypeScript 5.8 or later, Vitest, Ajv and `@types/node` as development dependencies. Add `backend/.gitignore` for `node_modules/`.
- Add the scripts `typecheck` (`tsc --noEmit`), `test` (`vitest run`) and `test:contract` (`vitest run test/contract`) to `backend/package.json`.
- Add `backend/tsconfig.json` with `strict`, `noEmit`, `allowImportingTsExtensions`, `verbatimModuleSyntax` and `erasableSyntaxOnly`. Node.js 24 runs the `.ts` files without a build and only removes the types, so the code cannot use `enum` or constructor parameter properties, and every import names its file with `.ts`.
- Add `backend/src/types.ts` with the types of the API bodies, written by hand from the schema of `login-api@v1` (`hsdd/contract/schema/login-api.schema.json`): `LoginRequest`, `LoginSuccess`, `Profile`, `ErrorCode` and `ErrorBody`.
- Add the types of the test clock and the test random source to the same file: `Clock` is `() => Date`, and `RandomSource` is `(size: number) => Buffer`.
- Add the types that phases 2 and 3 share to the same file: `Account` has the five fields of the profile plus `salt` and `hash`. `CheckCredentials` is `(username: string, password: string) => Promise<Account | null>`. `SessionStore` has `create(accountId: string): { token: string; expiresAt: Date }` and `find(token: string): string | null`, where the result of `find` is the account id.
- Add `backend/src/errors.ts` with the three error responses as constants: status 400 with the code `VALIDATION_FAILED` and the message "Username and password must be non-empty strings.", status 401 with `INVALID_CREDENTIALS` and "Incorrect username or password.", and status 401 with `UNAUTHORIZED` and "A valid session token is required." Each body has the form `{ "error": { "code": ..., "message": ... } }`. A test proves that each constant is equal to the `response` of an example file with the same code.
- Add `buildApp(options)` in `backend/src/app.ts`. It takes the optional values `clock`, `randomBytes` and `logger`, and it returns a Fastify instance that has no routes yet and is not listening. Without these values the app uses the system clock and `crypto.randomBytes`, and it writes no log.
- Add the replay rig for `login-api@v1` in `backend/test/contract/`. The rig reads the example files and the schema from `hsdd/contract/` at the root of the repository, and it keeps no copy of them in `backend/`.
- Add the rig function that replays one example file with `app.inject()`. It builds a new app with a test clock and a test random source. For each case in `given.setup`, in order, it sets the clock to the `given.clock` of that case and the random source to its `given.tokenBytes`, and it sends the `request` of that case. Then it does the same for the replayed case. The rig does not follow the `given.setup` of a setup case.
- Make the rig compare the real response with `response`: the status is equal, and the body is equal as JSON, where the order of the fields does not matter. The rig also validates the real body against one entry of `definitions` in the schema: `LoginSuccess`, `ValidationFailedError` and `InvalidCredentialsError` for the status 200, 400 and 401 of `/api/login`, and `Profile` and `UnauthorizedError` for the status 200 and 401 of `/api/me`.
- Make the test random source throw an error when a case has no `given.tokenBytes`. A request that is not a successful sign-in then fails the test if it creates a token.
- Add the tests of the rig: every example file passes the root of the schema, the `case` of every file is equal to its file name without `.json`, and the replay of a case against the app of this phase, which has no routes, reports a failure.

## Node
- Node: simple-login.backend · Check a username and password, issue a session token, and return the signed-in user's profile over the HTTP API.
- Owns: the `backend/` package, the two HTTP endpoints, the built-in demo accounts, password hashing and checking, the in-memory session store, a way to start the service with a test clock and a test random source
- Does not own: the screens, token storage in the browser, the `/api` proxy of the dev server, the root `package.json`, tests that run the web app against the real service
- Isolation strategy: Call the HTTP routes in-process with Fastify's `app.inject()` and compare each real response with the example payloads of `login-api@v1`. Inject the clock and the random source, so that tests control session expiry and token values.

## Phase
- **Consumes:** none
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the `backend/` package: a private `package.json` with `"type": "module"`, Node.js 24 in `engines`, Fastify 5 as the only runtime dependency, and TypeScript 5.8 or later, Vitest, Ajv and `@types/node` as development dependencies. Add `backend/.gitignore` for `node_modules/`.
  - Add the scripts `typecheck` (`tsc --noEmit`), `test` (`vitest run`) and `test:contract` (`vitest run test/contract`) to `backend/package.json`.
  - Add `backend/tsconfig.json` with `strict`, `noEmit`, `allowImportingTsExtensions`, `verbatimModuleSyntax` and `erasableSyntaxOnly`. Node.js 24 runs the `.ts` files without a build and only removes the types, so the code cannot use `enum` or constructor parameter properties, and every import names its file with `.ts`.
  - Add `backend/src/types.ts` with the types of the API bodies, written by hand from the schema of `login-api@v1` (`hsdd/contract/schema/login-api.schema.json`): `LoginRequest`, `LoginSuccess`, `Profile`, `ErrorCode` and `ErrorBody`.
  - Add the types of the test clock and the test random source to the same file: `Clock` is `() => Date`, and `RandomSource` is `(size: number) => Buffer`.
  - Add the types that phases 2 and 3 share to the same file: `Account` has the five fields of the profile plus `salt` and `hash`. `CheckCredentials` is `(username: string, password: string) => Promise<Account | null>`. `SessionStore` has `create(accountId: string): { token: string; expiresAt: Date }` and `find(token: string): string | null`, where the result of `find` is the account id.
  - Add `backend/src/errors.ts` with the three error responses as constants: status 400 with the code `VALIDATION_FAILED` and the message "Username and password must be non-empty strings.", status 401 with `INVALID_CREDENTIALS` and "Incorrect username or password.", and status 401 with `UNAUTHORIZED` and "A valid session token is required." Each body has the form `{ "error": { "code": ..., "message": ... } }`. A test proves that each constant is equal to the `response` of an example file with the same code.
  - Add `buildApp(options)` in `backend/src/app.ts`. It takes the optional values `clock`, `randomBytes` and `logger`, and it returns a Fastify instance that has no routes yet and is not listening. Without these values the app uses the system clock and `crypto.randomBytes`, and it writes no log.
  - Add the replay rig for `login-api@v1` in `backend/test/contract/`. The rig reads the example files and the schema from `hsdd/contract/` at the root of the repository, and it keeps no copy of them in `backend/`.
  - Add the rig function that replays one example file with `app.inject()`. It builds a new app with a test clock and a test random source. For each case in `given.setup`, in order, it sets the clock to the `given.clock` of that case and the random source to its `given.tokenBytes`, and it sends the `request` of that case. Then it does the same for the replayed case. The rig does not follow the `given.setup` of a setup case.
  - Make the rig compare the real response with `response`: the status is equal, and the body is equal as JSON, where the order of the fields does not matter. The rig also validates the real body against one entry of `definitions` in the schema: `LoginSuccess`, `ValidationFailedError` and `InvalidCredentialsError` for the status 200, 400 and 401 of `/api/login`, and `Profile` and `UnauthorizedError` for the status 200 and 401 of `/api/me`.
  - Make the test random source throw an error when a case has no `given.tokenBytes`. A request that is not a successful sign-in then fails the test if it creates a token.
  - Add the tests of the rig: every example file passes the root of the schema, the `case` of every file is equal to its file name without `.json`, and the replay of a case against the app of this phase, which has no routes, reports a failure.
- **Size estimate:** ~10 files (~300 lines), <= 6 OpenSpec tasks
- **Gate:** `cd backend && npm run typecheck && npm test`
- **Verification:** After `npm install` in `backend/` with Node.js 24, the gate passes. The tests of the rig show that the rig reports a failure for a service that answers wrongly.
- **Review tier:** gate-only
- **Dependencies:** none

## Contracts
### login-api@v1 · referenced · stable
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

### ADR-003: One repository, one origin in development · accepted
**Decision**

Both programs live in one repository, and in development the browser reaches
the service through the Vite dev server, so the browser sees one origin.

1. The directory `backend/` holds the service. It has its own
   `package.json`.
2. The directory `web/` holds the web app. It has its own `package.json`.
3. The `package.json` in the root of the repository holds the scripts that
   run both programs.
4. In development the Vite dev server listens on port 5173. The service
   listens on port 3000.
5. The Vite dev server passes each request under the path `/api` to the
   service.
6. The service does not enable CORS.

**Consequences**

- The web app calls the API on the path `/api` of its own origin. The
  address of the service appears only in the proxy settings of the Vite dev
  server.
- A page that is served from another origin cannot call the service from a
  browser.
- The two developers do not change the same files. The backend developer
  changes only `backend/`. The frontend developer changes `web/`, which
  includes the proxy settings, and the root `package.json`.
- The root `package.json` belongs to `simple-login.integration`. D3 in the
  Decisions section of the root spec (`hsdd/spec/simple-login.md`) records
  this.
- This decision covers development on a laptop only. If a deployment puts
  the service on another origin than the web app, the service needs a
  decision about CORS, and a new ADR must replace this one. OQ1 in the Open
  questions section of the root spec tracks the deployment.

## Open questions
- OQ1 · OPEN · How is Simple Login deployed beyond a developer laptop?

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

## Links (spec 1e0cf33)
- Phase section: hsdd/spec/simple-login.backend.md, heading "### simple-login.backend.1: Skeleton, interfaces and replay rig"
- Node spec: hsdd/spec/simple-login.backend.md
- login-api@v1: hsdd/contract/login-api.md
- ADR-001: hsdd/adr/001-session-model.md
- ADR-002: hsdd/adr/002-shared-example-payloads.md
- ADR-003: hsdd/adr/003-one-repository-one-origin.md
- Conventions: hsdd/conventions.md
- Verification template: hsdd/templates/verification.md
<!-- hsdd-phase-context:end -->
