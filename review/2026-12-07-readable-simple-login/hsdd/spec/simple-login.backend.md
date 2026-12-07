# simple-login.backend: Backend service

- **Kind:** leaf-parent
- **Purpose:** Check a username and password, issue a session token, and return the signed-in user's profile over the HTTP API.
- **Team:** backend developer
- **Owns:** the `backend/` package, the two HTTP endpoints, the built-in demo accounts, password hashing and checking, the in-memory session store, a way to start the service with a test clock and a test random source
- **Does not own:** the screens, token storage in the browser, the `/api` proxy of the dev server, the root `package.json`, tests that run the web app against the real service
- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [`hsdd/context/prd-simple-login.md` (US-1, AC-2.3, Demo accounts, Scope, Success), `hsdd/context/rfc-simple-login.md` (§2, §3, §4, §5, §7, §8, §9)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Call the HTTP routes in-process with Fastify's `app.inject()` and compare each real response with the example payloads of `login-api@v1`. Inject the clock and the random source, so that tests control session expiry and token values.

## Overview

The backend is an HTTP service with two endpoints. `POST /api/login` checks a
username and password and returns a session token. `GET /api/me` returns the
profile of the user who owns the token. The service keeps accounts and
sessions in memory and has no database. The contract `login-api@v1`
(`hsdd/contract/login-api.md`, not written yet) defines the requests, the
responses and the error codes.

The service must keep these rules. The contract does not show all of them,
because some are about timing, logging and storage.

- The service knows exactly the two demo accounts in the PRD, section "Demo
  accounts". Accounts do not change while the service runs.
- An unknown username and a wrong password give the same response. The two
  cases also take about the same time. See D2 in the Decisions section below.
- A session ends 30 minutes after sign-in. A request with the token does not
  extend the session. ADR-001 (`hsdd/adr/001-session-model.md`) records the
  session model.
- A restart of the service forgets every session. Every user must sign in
  again. The PRD accepts this (RFC §3).
- The service has no endpoint for sign out. A session that the user left
  stays in memory until it expires (RFC §3).
- The profile never contains the password or the password hash (RFC §2.2).
- The service never writes a password or a token to a log (RFC §9).
- The service does not enable CORS. In development the browser reaches the
  service through the proxy of the web dev server. ADR-003
  (`hsdd/adr/003-one-repository-one-origin.md`) records this.
- A sign-in must be fast enough for the PRD target: a user reaches Home in
  under 3 seconds after pressing Sign in. Choose the cost of the password
  hash with this target in mind (PRD, section "Success").
- Tests of session expiry must not wait 30 minutes. The service can be
  started with a test clock. `simple-login.integration`
  (`hsdd/spec/simple-login.integration.md`) also uses this to test expiry
  against the real service.

## Decisions

- **D1. Stack.** The service is written in TypeScript and runs on Node.js 24
  with Fastify 5. Tests use Vitest. Node.js 24 runs TypeScript files directly,
  so the service starts without a build step. `tsc --noEmit` checks the types
  (RFC §5).
- **D2. Password storage and check.** Each demo account is stored with a
  `scrypt` hash and its own salt. The hash comes from Node's built-in `crypto`
  module. The service compares hashes with `timingSafeEqual`. When the
  username is unknown, the service still runs one `scrypt` comparison against
  a dummy hash, so that the response time does not show whether the user
  exists (RFC §4).
- **D3. Test seams.** The clock and the random source are passed in when the
  service is created. Tests of HTTP behavior use `app.inject()` and do not
  open a port (RFC §7).

## Phase Plan

**Default gate:** `cd backend && npm run typecheck && npm test`

| Phase | Name | Tier | Size | Depends on |
|------:|------|------|------|------------|
| simple-login.backend.1 | Skeleton, interfaces and replay rig | gate-only | ~300 loc, ≤6 tasks | none |
| simple-login.backend.2 | Accounts, password check and session store | full-review | ~300 loc, ≤7 tasks | simple-login.backend.1 |
| simple-login.backend.3 | HTTP endpoints, contract replay and entry point | full-review | ~370 loc, ≤8 tasks | simple-login.backend.1, simple-login.backend.2 |

This plan follows the ordering policy `interfaces-first`, which
`hsdd/conventions.md` names.

Phases 2 and 3 stay separate. Together they would be about 670 lines and 15
tasks, too much for one review.

A Scope item marked "owner proxy" was decided while this plan was written,
without the owner, because the sources do not answer it. The owner should
confirm or change it.

### simple-login.backend.1: Skeleton, interfaces and replay rig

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
- **Gate:** node default
- **Verification:** After `npm install` in `backend/` with Node.js 24, the gate passes. The tests of the rig show that the rig reports a failure for a service that answers wrongly.
- **Review tier:** gate-only
- **Dependencies:** none

### simple-login.backend.2: Accounts, password check and session store

- **Consumes:** none
- **Produces:** none
- **Governed by:** [ADR-001]
- **Scope:**
  - Add the two demo accounts of `login-api@v1` in `backend/src/accounts.ts`. The fields are id, username, display name, email and member since. The first account is `u-001`, `ayu`, Ayu Lestari, `ayu@example.com`, `2024-03-14`. The second account is `u-002`, `budi`, Budi Santoso, `budi@example.com`, `2025-01-09`.
  - Store the password of each account as a salt and a `scrypt` hash, both written as hex strings. The password of `ayu` is `sunrise-42`, and the password of `budi` is `harbor-17`. No file under `backend/src/` contains a password in plain text.
  - Add the password hash in `backend/src/password.ts` with `scrypt` from the `crypto` module of Node.js. Use the cost N = 16384, r = 8 and p = 1, which are the default values of Node.js, a key of 64 bytes, and a salt of 16 random bytes for each account (owner proxy, 2026-12-07). Use the asynchronous `scrypt` and not `scryptSync`, so that one sign-in does not block other requests.
  - Add the function of type `CheckCredentials` in the same file. It compares the username exactly as it was sent: it does not remove spaces and it does not change upper case or lower case. It derives one key from the password with the salt of the account, compares the key with the stored hash with `timingSafeEqual`, and returns the account or `null`.
  - Make the function derive one key also when the username is unknown, with a fixed dummy salt and a fixed dummy hash of the same cost, and return `null`. See D2 in the Decisions section above. A test proves that the function derives exactly one key in each of these three cases: a correct password, a wrong password and an unknown username.
  - Add the session store of type `SessionStore` in `backend/src/sessions.ts`. It is created with a `Clock` and a `RandomSource`, and it keeps the sessions in a `Map` in memory.
  - Make `create` read 32 bytes from the random source and write them as base64url without padding, which gives a token of 43 characters. `expiresAt` is the time of the clock plus 30 minutes. The store calls the random source once for each `create` and never for another purpose.
  - Make `find` return the account id while the time of the clock is before `expiresAt`. At the time `expiresAt` and at every later time, `find` returns `null`. `find` also returns `null` for a token that the store does not know. `find` never changes `expiresAt`.
  - Keep every session until it expires: `create` never removes a session that has not expired, also not a session of the same account. `find` removes an expired session that it finds, and `create` removes all expired sessions, so that sessions which nobody uses do not stay in memory (owner proxy, 2026-12-07).
  - Add the tests of the session store with a test clock and a test random source: the token for the bytes `00` to `1f` is `AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8`, a session is found one millisecond before `expiresAt` and not found at `expiresAt`, a `find` at 10 minutes does not extend the session, and two sessions of one account are both found.
- **Size estimate:** ~6 files (~300 lines), <= 7 OpenSpec tasks
- **Gate:** node default
- **Verification:** The two demo passwords are accepted, and a password or a username that differs by one character or by upper case is refused. No file under `backend/src/` contains `sunrise-42` or `harbor-17`. One password check takes well under one second on a laptop, so that a sign-in fits the 3-second target of the PRD, section "Success".
- **Review tier:** full-review
- **Dependencies:** `simple-login.backend.1`, for the types `Account`, `CheckCredentials`, `SessionStore`, `Clock` and `RandomSource`.

### simple-login.backend.3: HTTP endpoints, contract replay and entry point

- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Scope:**
  - Add the route `POST /api/login` to `buildApp`. The route validates the body with a JSON Schema: the body is an object, `username` and `password` are required, both are strings with at least one character, and other fields are ignored. The schema is written in `backend/src/`, because the service does not read files of `hsdd/` when it runs, and a test proves that it is equal to the entry `LoginRequest` of the schema of `login-api@v1` (owner proxy, 2026-12-07).
  - Turn off the type conversion of the validator of Fastify (`coerceTypes: false`). By default Fastify converts a number to a string, and the case `login.validation-failed.not-a-string` then answers 401 and not 400.
  - Answer 400 `VALIDATION_FAILED` for each of the five causes: a field is missing, a field is an empty string, a field is not a string, the body is JSON but not an object, and the body is not valid JSON or the request has no body. Fastify refuses a body that is not valid JSON before it validates, so an error handler gives every 400 error of this route the same body.
  - Call the function of type `CheckCredentials` when the body is valid. For an account, create a session and answer 200 with `token`, with `tokenType` equal to `Bearer`, and with `expiresAt` as `toISOString()` writes it. For `null`, answer 401 `INVALID_CREDENTIALS`.
  - Add the route `GET /api/me` to `buildApp`. It accepts the `Authorization` header only in the form of the word `Bearer`, one space and the token. It answers 200 with exactly the five fields `id`, `username`, `displayName`, `email` and `memberSince` of the account, and never with the salt or the hash.
  - Answer 401 `UNAUTHORIZED` on `GET /api/me` for each of the four causes: the request has no `Authorization` header, the header has another form, the store does not know the token, and the session has expired.
  - Add `backend/test/contract/login-api.test.ts`. It replays all twelve example files of `login-api@v1` with the replay rig in `backend/test/contract/`, and `npm run test:contract` runs it.
  - Add tests for the cases that have no example file: a JSON body that is not an object, a body that is not valid JSON, a request with no body, an `Authorization` header with another scheme than `Bearer`, and the header `Bearer` with no token. Each test writes its own request and takes the expected response from an example file with the same error code.
  - Add tests for G5 and G7 of `login-api@v1`: after two sign-ins of `ayu`, both tokens get the profile. A token from one app of `buildApp` gets 401 `UNAUTHORIZED` from a second app of `buildApp`, which is what a restart does.
  - Add a test of the log. It builds the app with a logger that writes to memory, and it sends a successful sign-in, a sign-in with a wrong password and a profile request. The log contains no password and no token (RFC §9, `hsdd/context/rfc-simple-login.md`).
  - Do not register a CORS plugin. A test proves that a response has no `Access-Control-Allow-Origin` header.
  - Add the entry point `backend/src/server.ts` and the script `start` (`node src/server.ts`) in `backend/package.json`. The entry point calls `buildApp` with the system clock, `crypto.randomBytes` and a logger, and it listens on port 3000.
- **Size estimate:** ~6 files (~370 lines), <= 8 OpenSpec tasks
- **Gate:** node default plus contract replay for login-api: `cd backend && npm run test:contract`
- **Verification:** After `npm start` in `backend/`, a sign-in as `ayu` with curl on port 3000 returns a token, the token returns the profile of `ayu`, and a wrong password returns the 401 response. The log of these requests shows no password and no token. When one value in the service is changed, for example the email of `ayu`, the contract replay fails.
- **Review tier:** full-review
- **Dependencies:** `simple-login.backend.1`, for `buildApp`, the error constants and the replay rig. `simple-login.backend.2`, for the accounts, the function of type `CheckCredentials` and the session store.

## Phase dependency graph

An arrow points from a phase to the phase that needs it. The dashed arrow
leaves this node: `simple-login.integration`
(`hsdd/spec/simple-login.integration.md`) runs the real service, so it waits
for phase 3.

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    P1["simple-login.backend.1<br/>Skeleton, interfaces, replay rig"]
    P2["simple-login.backend.2<br/>Accounts, passwords, sessions"]
    P3["simple-login.backend.3<br/>HTTP endpoints, replay, entry point"]
    X1["simple-login.integration<br/>runs the real service"]

    P1 --> P2
    P1 --> P3
    P2 --> P3
    P3 -. "login-api@v1" .-> X1

    style P1 fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style P2 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P3 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style X1 fill:#fef3c7,stroke:#d97706,color:#1e293b
```

## Governance updates (pending reconcile)

> Emitted by hsdd-phase-plan on 2026-12-07. Drained by hsdd-reconcile;
> do not apply by hand.

> Reconciled 2026-12-07 by hsdd-reconcile. Drained entries are in git history.
