# Verification: simple-login.backend.3 - HTTP service and scripts

## Commands to run
Every command runs on Node.js 24 (`node -v` prints v24.x). One-time setup in a fresh checkout:
```
cd backend && npm install
```
The gate, then the contract replay for login-api (it validates every real answer body against `hsdd/contract/schema/login-api.schema.json` and reproduces the 20 cases of `hsdd/contract/fixture/login-api/` through `app.inject()`):
```
cd backend && npm run typecheck && npm test
cd backend && npx vitest run test/contract.test.ts
```
The checks of the phase's Verification line, on the running service (port 3000 must be free):
```
cd backend && npm start > service.log 2>&1 &          # leave it running
cd backend && npm run replay                         # BASE_URL defaults to http://localhost:3000
curl -s -w ' status=%{http_code}\n' -H 'content-type: application/json' \
  -d '{"username":"ayu","password":"sunrise-42"}' http://localhost:3000/api/login
curl -s -w ' status=%{http_code}\n' -H 'content-type: application/json' \
  -d '{"username":"ayu","password":"harbor-17"}' http://localhost:3000/api/login     # login-wrong-password
curl -s -w ' status=%{http_code}\n' -H 'content-type: application/json' \
  -d '{"username":"citra","password":"sunrise-42"}' http://localhost:3000/api/login  # login-unknown-username
kill -TERM <pid of the node process listening on 3000>
grep -cE 'sunrise-42|harbor-17|Sunrise-42|Bearer|authorization|[A-Za-z0-9_-]{43}' backend/service.log   # expect 0
```
The curl bodies are those of the fixtures `login-ayu`, `login-wrong-password` and `login-unknown-username`.

## Expected output
`tsc --noEmit` exits 0 and prints nothing. Vitest reports 16 test files and 158 tests passed: the 49 of simple-login.backend.1 and .2 and 109 new ones. `test/contract.test.ts` alone reports 21 passed (the count check and one test per fixture case).

| Test file | Tests | What it proves |
|-----------|-------|----------------|
| `request.test.ts` | 16 | `parseLogin` reads `login-ayu`, also with `application/json; charset=utf-8` and `Application/JSON`; reads nothing from the seven 400 fixtures, from a body without a content type, from an empty body, or from `Object.prototype`; keeps `login-username-spaces` and `login-username-case` as sent (G1). `bearerToken` reads only after the exact `Bearer ` (`me-ayu`, `me-not-bearer`, `me-no-header`, lower-case `bearer`). |
| `replay.test.ts` | 55 | The Replay rules, against a fake service that answers the fixtures: `{{token}}` substitution, `body` as JSON and `rawBody` unchanged; `verdict` accepts all 20 fixture responses and another `token`/`expiresAt` that matches `loginSuccess`, and rejects a 42-character token, a `tokenType` other than `Bearer`, another status, a sixth profile field (G5) and another case's error body; `replayCase` passes all 20, signs in with `login-budi` for `session:budi`, calls `expire` between the sign-in and the request of `me-expired-token`, skips that case without `expire` and sends nothing, and turns a failed send into `fail`. |
| `contract.test.ts` | 21 | All 20 cases of `login-api@v1` replayed through `app.inject()` on a fresh app each, `me-expired-token` included (clock moved by a literal 30 minutes); every answer body valid against its schema definition and equal to the fixture apart from `token` and `expiresAt` of a login 200. |
| `app.test.ts` | 7 | G3 at the HTTP boundary on the injected clock: `expiresAt` equals the clock's time plus 30 minutes, and `me-ayu` still answers 200 at +30 min - 1 ms. G4: two sign-ins give two tokens and both answer `me-ayu`. Media type: `charset=utf-8` answers 200; `text/plain`, no content type and an empty JSON body each answer 400 with the body of `login-form-encoded`. |
| `logs.test.ts` | 3 | Over all 20 cases plus a body that is not JSON around the password and a password in the query string of `/api/login` and of a path with no route: the log has request lines, and holds no fixture password, no issued token and not the token of `me-unknown-token` (RFC §9). |
| `main.test.ts` | 4 | `systemClock` reads the system time; `systemRandom` draws fresh bytes; `PORT` is 3000 and `start` is `node src/main.ts`; `start({ port: 0 })` serves a sign-in over a real socket whose `expiresAt` is 30 minutes after the request. |
| `replay-main.test.ts` | 3 | `replay` is `node src/replay-main.ts` with default base URL `http://localhost:3000`; against the app over HTTP it prints 19 `pass`, one `skip me-expired-token` and `19 passed, 1 skipped, 0 failed` and answers 0; against a bare Fastify it prints 19 `FAIL` and answers 1. |

On the running service: `npm run replay` prints `19 passed, 1 skipped, 0 failed` and exits 0; the sign-in answers 200 with an `expiresAt` 30 minutes after the request; the wrong password and the unknown username both answer 401 with the body of `INVALID_CREDENTIALS`; the service output holds none of the passwords and none of the tokens.

Checklist against the phase's Verification line:
- [x] With the service started by `start`, `replay` exits 0 and reports `me-expired-token` as skipped.
- [x] A sign-in on that service answers an `expiresAt` 30 minutes after the time of the request.
- [x] A wrong password and an unknown username get the same status and body.
- [x] The service's output shows no password and no session token.
- [x] Nothing under `hsdd/` changed except this file.

## Observed
2026-12-08, on Node v24.18.0 (`node -v` printed `v24.18.0`). Port 3000 had no listener before the run (`lsof -nP -iTCP:3000 -sTCP:LISTEN` printed nothing).

Gate, run as given, `cd backend && npm run typecheck && npm test`:
```
> simple-login-backend@0.0.0 typecheck
> tsc --noEmit

> simple-login-backend@0.0.0 test
> vitest run

 RUN  v5.1.2 /private/tmp/claude-501/s/483022687695/scratchpad/run/backend

 Test Files  16 passed (16)
      Tests  158 passed (158)
   Start at  13:13:28
   Duration  1.08s (tests 63%, import 33%, transform 3%, worker 2%)

gate exit=0
```
Contract replay, `cd backend && npx vitest run test/contract.test.ts`:
```
 RUN  v5.1.2 /private/tmp/claude-501/s/483022687695/scratchpad/run/backend

 Test Files  1 passed (1)
      Tests  21 passed (21)
   Start at  13:13:30
   Duration  448ms (tests 69%, import 26%, transform 5%)

replay exit=0
```

### The running service
`npm start` with its output sent to a file, then, against `http://localhost:3000`:
```
> simple-login-backend@0.0.0 replay
> node src/replay-main.ts

pass login-ayu
pass login-body-array
pass login-body-not-json
pass login-budi
pass login-empty-password
pass login-empty-username
pass login-form-encoded
pass login-missing-password
pass login-password-case
pass login-unknown-username
pass login-username-case
pass login-username-not-string
pass login-username-spaces
pass login-wrong-password
pass me-ayu
pass me-budi
skip me-expired-token: needs the service's clock moved forward by 30 minutes
pass me-no-header
pass me-not-bearer
pass me-unknown-token
19 passed, 1 skipped, 0 failed
replay exit=0
== sign-in ayu
request between 2026-12-08T06:13:47.425Z and 2026-12-08T06:13:47.514Z
{"token":"6U_JYHJoqbRNpgH1DS8HsPPqaqVc8ZEFYe8myp3wU7Y","tokenType":"Bearer","expiresAt":"2026-12-08T06:43:47.474Z"} status=200
== me with that token
{"id":"u1","username":"ayu","displayName":"Ayu Lestari","email":"ayu@example.com","memberSince":"2024-03-14"} status=200
== wrong password
{"error":{"code":"INVALID_CREDENTIALS","message":"Incorrect username or password."}} status=401
== unknown username
{"error":{"code":"INVALID_CREDENTIALS","message":"Incorrect username or password."}} status=401
== charset param
{"token":"n81IAKIFkJosW7OvhwVZgkpSucVBzDexvjL5YNB3gsg","tokenType":"Bearer","expiresAt":"2026-12-08T06:43:47.693Z"} status=200
== stop
npm start exit=0
port 3000 listeners after stop: none
```
`expiresAt` minus 30 minutes is 06:13:47.474Z, inside the window of the request (06:13:47.425Z to 06:13:47.514Z). The token above is the token of a stopped demo process; it named an in-memory session that no longer exists.

The service output was 62 lines: the two `npm start` header lines, `Server listening at http://127.0.0.1:3000` and `http://[::1]:3000`, and 28 `incoming request` / `request completed` pairs whose `req` holds only `method` and `path`. Counts of matches in it: `sunrise-42` 0, `harbor-17` 0, `Sunrise-42` 0, the first token 0, the second token 0, the token of `me-unknown-token` 0, `authorization` 0, `Bearer` 0, any 43-character base64url string 0, `warn` 0. The file was deleted after the check.

### Red steps
Every behaviour of this phase is new: simple-login.backend.1 and .2 have no HTTP layer, so each test file failed against the tree before its code.

| Task | Command | Failing output |
|------|---------|----------------|
| 1 Request reading | `npx vitest run test/request.test.ts` | `Error: Cannot find module '../src/request.ts'` |
| 2 Replay core | `npx vitest run test/replay.test.ts` | `Error: Cannot find module '../src/replay.ts'` |
| 3 App, contract replay, G3 | `npx vitest run test/contract.test.ts test/app.test.ts` | `Error: Cannot find module '../src/app.ts'`, 2 files failed |
| 4 Logs | `npx vitest run test/logs.test.ts` | First `AssertionError: expected '' to contain 'incoming request'` (the app ignored `log`). Then, with the logger wired on Fastify's defaults: `AssertionError: expected '{"level":30,...' not to contain 'sunrise-42'` |
| 5 Entry point | `npx vitest run test/main.test.ts` | `Error: Cannot find module '../src/main.ts'`; then, with `main.ts` written, `AssertionError: expected undefined to be 'node src/main.ts'`, 1 failed, 3 passed |
| 6 Replay script | `npx vitest run test/replay-main.test.ts` | `Error: Cannot find module '../src/replay-main.ts'`; then `AssertionError: expected undefined to be 'node src/replay-main.ts'`, 1 failed, 2 passed |

### Named mutants
Each was applied to the working tree, run, and reverted; the file's own tests were rerun green after each.

| Mutant | Run | Result |
|--------|-----|--------|
| G3 shorter: `sessionExpiry(clock.now())` in `src/app.ts` replaced by `new Date(clock.now().getTime() + 5 * 60_000)` | `test/contract.test.ts`, `test/app.test.ts` | Contract replay 21 passed (21): the replay misses a shorter lifetime, as the context says. `app.test.ts` 2 failed: `expected '2026-12-08T09:05:00.000Z' to be '2026-12-08T09:30:00.000Z'` and `expected { status: 401, …(1) } to deeply equal { status: 200, …(1) }`. |
| G3 longer: the same line with `35 * 60_000` | `test/contract.test.ts` | 1 failed, `me-expired-token`. |
| No `req` serializer (Fastify logs `url` with its query) | `test/logs.test.ts` | 1 failed: `not to contain 'sunrise-42'`. |
| No not-found handler (Fastify logs `Route GET:{url} not found`) | `test/logs.test.ts` | 1 failed: `not to contain 'sunrise-42'`. |
| Fastify's JSON parser kept (`removeAllContentTypeParsers()` deleted) | `test/logs.test.ts` | 1 failed: `expected 0 to be greater than 0` (no token issued: the route got an object, not a string). The contract replay fails on this mutant too (Fastify's 400 and 415 bodies). |
| `parseLogin` reads fields without `Object.hasOwn` | `test/request.test.ts` | 1 failed: `reads nothing from the prototype of an object without the fields`. |

### Design choices
- **Fastify's body parsers are removed.** `app.removeAllContentTypeParsers()` and one `"*"` parser with `parseAs: "string"` that passes the raw text on. `parseLogin(contentType, raw)` then decides case 1 and case 2 of the contract in one pure function, in the contract's order. Fastify never answers 415, `FST_ERR_CTP_INVALID_JSON_BODY` or `FST_ERR_CTP_EMPTY_JSON_BODY`. Rejected: keep Fastify's JSON parser and map its errors in `setErrorHandler`. That splits case 1 across a parser and a handler and needs one mapping per Fastify error code. Cost of the choice: a future route that wants a parsed JSON body must parse it itself, inside this app.
- **The media type is compared case-insensitively.** `mediaType()` takes the text before `;`, trims and lowercases it. HTTP media types are case-insensitive (RFC 9110 §8.3.1); the contract says only that parameters are ignored. So `Application/JSON` counts as `application/json`. Pinned in `request.test.ts`.
- **A body is read for own properties only.** `Object.hasOwn` before reading `username` and `password`, so a polluted `Object.prototype` cannot fill in a missing field. Pinned by a test and a mutant.
- **The JSON parse error is discarded.** V8's `JSON.parse` message quotes the text around the error (`Unexpected token 's', ..."password":sunrise}" is not valid JSON`). `parseLogin` catches it and answers `undefined`; nothing logs it. Fastify 5.12's own parser, for comparison, wraps the error in `FST_ERR_CTP_INVALID_JSON_BODY` with a fixed message and does not leak it either (checked directly; see What went wrong under Metrics).
- **The request log keeps the method and the path.** The `req` serializer logs `{ method, path }`, the path without its query. Fastify's default serializer logs `url`, which carries any query string a client sends, plus `host` and `remoteAddress`. Headers and bodies are never serialized by Fastify, so the `Authorization` header and the password stay out of the log without a `redact` list.
- **The not-found handler does not log.** It answers Fastify's usual 404 body, with the path in place of the URL, and writes no log line beyond the request's own two. Fastify's own handler logs `Route {method}:{url} not found` with the query.
- **Logging is a parameter of `buildApp`.** `log?: { write(msg: string): void }`, a pino destination. Without it there is no logger, so the 150-odd in-process tests print nothing; `start()` passes `process.stdout`; `logs.test.ts` passes a sink it reads. The log test first asserts that request lines exist, so it cannot pass on an empty log.
- **The 30-minute lifetime is applied in the route.** `POST /api/login` calls `sessions.start(account.id, sessionExpiry(clock.now()))` and answers that same `Date` as `expiresAt`, so the answer and the store cannot disagree. The two G3 tests owed by simple-login.backend.2 are in `app.test.ts`, and the 5-minute mutant above shows they catch what the replay misses.
- **One replay core, two transports.** `replayCase(c, cases, send, expire?)` in `src/replay.ts` holds the Replay rules once. The contract test sends through `app.inject()` and passes `expire`, which moves the injected clock by 30 minutes; the `replay` script sends through `fetch` and passes no `expire`, so `me-expired-token` is skipped (D1). The contract test moves the clock by a literal 30 minutes, not by `SESSION_LIFETIME_MS`, so a change of that constant is caught.
- **What the replay compares.** Status by equality; the body against the schema definition of the fixture's endpoint and status (`loginSuccess`, `profile` or `errorBody`); the body by `isDeepStrictEqual` with the fixture after the fixture's `token` and `expiresAt` are copied into a login 200 answer. A missing `token` is therefore caught by the schema check, not hidden by the copy.
- **The test rig.** `test/rig.ts`: a clock that starts at `2026-12-08T09:00:00.000Z` and that the test moves, and a random source that fills draw n with the byte n from 1. It never yields 32 zero bytes, the token of `me-unknown-token` (third Learning of simple-login.backend.2). Each contract case gets a fresh app, so no case depends on another's sessions.
- **Fixture-derived requests only (ADR-003).** Every request in the new tests is a fixture request, sent as it is or with one named change: a content-type value, a removed header, an empty or unquoted payload, a query string. Every expected body is a fixture body (`login-form-encoded` stands for `VALIDATION_FAILED`). The fake service in `replay.test.ts` answers with fixture responses only.
- **The entry point.** `src/main.ts` exports `systemClock`, `systemRandom`, `PORT = 3000` and `start({ port, host, log })`, and calls `start()` only when `import.meta.main`, so tests import it without starting a server. `npm start` runs `node src/main.ts`: Node 24 strips the types, so there is no build step and no new dependency. Host `localhost` keeps the demo off the network; Fastify binds both `127.0.0.1` and `::1` for it (observed above), which covers the web app's proxy target `http://localhost:3000`. SIGINT and SIGTERM close the app, so `npm start` exits 0 (observed above).
- **The replay script's output.** One line per case (`pass`, `skip ...: reason`, `FAIL ...: problems`) and a summary line; `process.exitCode` is 0 only with no failure. A connection error becomes a `FAIL` line with the error and its cause code (`fetch failed (ECONNREFUSED)`), not a stack trace.

## Outstanding
- `me-expired-token` is not checked against the running service: `replay` skips it by D1, because another process cannot move the service's clock. It is covered in-process by `test/contract.test.ts`.
- G2's equal answer time over HTTP is not measured. It rests on the one-scrypt rule of simple-login.backend.2, tested by counting there. The `timingSafeEqual` item of simple-login.backend.2's Outstanding is unchanged by this phase.
- The integration run (root `package.json`, owned by another node) has not called `start` and `replay`; this phase ran them by hand, as above.
- **Amend request for hsdd-contract on `login-api@v1`: error answers outside the contract's error body.** The contract says "Every error answer has this body", and the service answers the classes below in another shape. The code of this phase is unchanged: by the Discipline of the phase, a contract gap is written here and not improvised around. Each class was seen on the running service (`npm start`, then curl or a raw socket, then SIGTERM; 2026-12-08), after the review that found them.
  - An unknown path (`GET /nope`): 404 `{"message":"Route GET:/nope not found","error":"Not Found","statusCode":404}`.
  - A wrong method on a contract path (`GET /api/login`, `PUT /api/login`, `POST /api/me`, `OPTIONS /api/login`): 404 in the same shape, for example `Route PUT:/api/login not found`.
  - A malformed URL (`GET /api/%E0%A4%A`): 400 `{"error":"Bad Request","code":"FST_ERR_BAD_URL","message":"'/api/%E0%A4%A' is not a valid url component","statusCode":400}`.
  - A `Content-Length` longer than the body on `POST /api/login`: 400 without the contract's body. The reviewer saw `{"error":"Bad Request","message":"Client Error","statusCode":400}`. A rerun here sent an 18-byte body under `Content-Length: 100` from a raw socket and then half-closed it, and got `HTTP/1.1 400 Bad Request` with `Connection: close` and no body. A curl client that keeps the connection open gets no answer until it gives up. The body depends on how the client ends the request; it is never the contract's.
  - A body over 1 MiB (Fastify's default `bodyLimit`) on `POST /api/login`: 413 `{"statusCode":413,"code":"FST_ERR_CTP_BODY_TOO_LARGE","error":"Payload Too Large","message":"Request body is too large"}`. This answer takes the place of case 1 as well as cases 3 and 4. An oversized `text/plain` body gets 413 where case 1 says 400 `VALIDATION_FAILED`. An oversized JSON object with the valid credentials of `ayu` gets 413 where case 3 says 200.
  - 500 in Fastify's shape, reachable only through a session token collision (`session token collision`, thrown by the store of simple-login.backend.2 when the random source repeats; with 256 random bits it does not happen in production).
  - Two `Authorization` headers on `GET /api/me`: Node keeps the first and discards the rest, so the answer depends on their order (second Learning). The contract does not name a repeated header.

  Options for the person who signs off:
  - (a) State a body limit for `POST /api/login` (1 MiB). Answer 413 in the contract's error body with a new code such as `PAYLOAD_TOO_LARGE`. Scope "every error answer" to the two endpoints and their methods. Trade-offs: the most precise option, and additive. The web client already maps an unknown status and code to `UNAVAILABLE`. It needs a new fixture and an error handler in `backend/src/app.ts`.
  - (b) Scope the contract to well-formed requests within the transport limits, and declare that answers outside them have no contract shape. Trade-offs: no code change and no fixture. It is weaker for a consumer that parses error bodies strictly.
  - (c) Map an oversized body to 400 `VALIDATION_FAILED`. Trade-offs: no new answer shape. But the fixed message ("Username and password must be non-empty strings.") becomes false for a valid oversized body, and case 3 of the endpoint is contradicted unless case 1 is rewritten. Not recommended.

  For the repeated `Authorization` header, under any option: state that a request with more than one `Authorization` header has "another form" and answers 401 `UNAUTHORIZED`, and add a fixture for it.

## Learnings
- Two `Authorization` headers on `GET /api/me` give an answer that depends on their order. Node's HTTP parser keeps the first `authorization` header and discards the rest (`request.headers.authorization` is a string, not a list). So `Bearer <valid>` followed by `Bearer junk` answers 200 with the profile, and the reverse order answers 401 `UNAUTHORIZED` (both seen on the running service). The contract says 401 when the header "has another form" and does not name a repeated header. The smallest fix is in the route: answer 401 when `request.raw.rawHeaders` holds more than one `authorization` line (the names compared case-insensitively). It is not done in this phase because the contract does not state it, and a phase does not improvise around its contract. It is one line of the amend request under Outstanding. dropped (part of the amend request above, which waits for the owner)
- The gate runs `test/contract.test.ts` twice: `npm test` already includes it, and the gate then runs it alone. dropped (it costs under half a second and keeps the contract replay visible as its own line)
- `npm start` runs TypeScript with Node 24's type stripping, so `src/` must keep to erasable syntax (no `enum`, no parameter properties, no `namespace`). `tsc` does not enforce this with the current `tsconfig.json`. dropped (the code has none today; `erasableSyntaxOnly` in `tsconfig.json` would enforce it and is a one-line change for a later phase of this node)

## Metrics
- Tasks: 7 (6 test-first, 1 doc).
- Tests: 109 new, 158 in the suite.
- Lines: source 329 (`request.ts` 45, `replay.ts` 120, `app.ts` 96, `main.ts` 30, `replay-main.ts` 38), test 549 (including the 38-line `test/rig.ts`); `package.json` +2 scripts.
- Gate failures before green: 0. Named mutants run: 6, all caught (the shorter-lifetime mutant by `app.test.ts`, not by the replay, as expected).
- What went wrong: item 3 of the plan's Review Focus assumed that Fastify logs its JSON parse error with V8's message, which quotes the body. A mutant that kept Fastify's JSON parser did not leak a password; a direct check showed that Fastify 5.12 wraps the error in `FST_ERR_CTP_INVALID_JSON_BODY` with a fixed message. The plan, the comment in `src/app.ts` and the log test's not-JSON request were corrected (the request now removes the quotes around the password, so that a parse error in this phase's code would quote it). The design did not change: the parsers are removed for case 1 of the contract.
- Agent and review wall-clock, tokens: not reported by the harness.

## Sign-off
- Reviewer / date: Claude for the owner (delegated), 2026-12-08
- Review tier applied: full-review; a second agent read the whole diff before the commit; its findings were applied by the builder
- Disposition of each Outstanding item:
  - `me-expired-token` not checked against the running service: waived (by D1 the `replay` script skips it, because another process cannot move the service's clock; it is covered in-process by `backend/test/contract.test.ts`, which passed in the gate run of 2026-12-08)
  - G2's equal answer time over HTTP not measured: waived (a known limit the run accepts: it rests on the one-scrypt rule that simple-login.backend.2 tests by counting, and a wall-clock test would be flaky on a shared machine)
  - Integration run has not called `start` and `replay`: verified (simple-login.integration.1: `e2e/run.ts` starts the service with `npm start` and runs `npm run replay` as its first step, pinned by `e2e/run.test.ts`; the gate run of `npm run test:e2e` on 2026-12-08 printed the replay's `19 passed, 1 skipped, 0 failed`, then `pass replay` and `7 passed, 0 failed`)
  - Amend request for hsdd-contract on `login-api@v1`, answers outside the contract's error body: waived (the choice among the three options changes the contract and is the owner's; it is not taken by delegation. No consumer depends on these answers: the web client maps an answer the contract does not describe to UNAVAILABLE, and the integration run probes with a request the contract defines. The request stays in this doc for the owner, and option (a) is the delegate's recommendation.)
- Disposition of each Learning:
  - Two `Authorization` headers on `GET /api/me`: dropped (part of the amend request above, which waits for the owner)
  - The gate runs `test/contract.test.ts` twice: dropped (it costs under half a second and keeps the contract replay visible as its own line)
  - `src/` must keep to erasable syntax: dropped (the code has none today; not done in this run; if the owner wants it, it is `erasableSyntaxOnly` in `backend/tsconfig.json`, a one-line change for a later phase of simple-login.backend)
- Corrected at the gate: the setup command is `npm install`, because no lockfile is tracked.
