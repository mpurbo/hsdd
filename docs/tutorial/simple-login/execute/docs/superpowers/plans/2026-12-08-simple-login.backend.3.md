# simple-login.backend.3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The HTTP service of `login-api@v1` in `backend/`: the Fastify app with `POST /api/login` and `GET /api/me`, its log hygiene, the contract replay through `app.inject()`, the entry point with the `start` script and the `replay` script of D1.

**Architecture:** A pure core decides every answer: `src/request.ts` reads the media type, the login body and the bearer token, and `src/replay.ts` turns a fixture case into a wire request and judges an answer by the Replay rules. `src/app.ts` is the shell: it wires Fastify to the credential check, the session store and the profile of simple-login.backend.2, from an injected `Clock` and `RandomSource`. Fastify's own body parsers are removed and one catch-all parser hands the raw body string to the route, so no Fastify parser answer or parser error (whose message can quote the body) exists. `src/main.ts` and `src/replay-main.ts` are the two process entry points; the replay core is shared by the in-process contract test (`app.inject()`) and the out-of-process `replay` script (`fetch`).

**Tech Stack:** TypeScript 7 (`tsc --noEmit`), Vitest 5, Fastify 5.12 (pino logger), Node.js 24 (type stripping runs `.ts` entry points directly; `import.meta.main`; global `fetch`; `node:util` `isDeepStrictEqual`).

**Spec:** `hsdd-context/superpowers/simple-login.backend.3.md` (self-contained phase context). Fixtures read in place from `hsdd/contract/fixture/login-api/` through `loadFixtures()`; bodies checked with `checkBody()` of `src/schema.ts`.

**Gate:** `cd backend && npm run typecheck && npm test` plus contract replay for login-api: `cd backend && npx vitest run test/contract.test.ts`

**Commits:** the caller commits after the phase. Each "Commit" step records the message; every message names `simple-login.backend.3`.

## Global Constraints

1. Every plan task except the last follows superpowers:test-driven-development:
   it starts with a step that writes a failing test and records its failing
   output. Implementation follows. When a merged dependency phase already
   delivers the behavior a test covers, the step runs the test against the
   commit before that phase, or against a named mutant, and records which.
2. The last task writes the verification doc, and it is the only task without
   a failing-test step.
3. The plan has at most 8 tasks: the phase is sized to one review sitting.
4. Before the last task, run the gate `cd backend && npm run typecheck && npm test` plus contract replay for login-api: `cd backend && npx vitest run test/contract.test.ts` and keep its output for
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

Phase-local rules, from the context and the brief:
- Every command that runs `node`, `npm` or `npx` starts with `export PATH="/Users/mohamad.purbo/.local/share/fnm/node-versions/v24.18.0/installation/bin:$PATH" && ` (Node.js 24).
- ADR-003: no test writes a request or an answer of `login-api@v1` by hand. Every request in a test is a fixture request, sent as it is or with one named change (a header value, a query string, a removed header, an empty payload); every expected body is a fixture body.
- D1: the service listens on port 3000; `replay` reads `BASE_URL`, default `http://localhost:3000`.

## Review Focus

1. A `Content-Type` of `application/json; charset=utf-8` must count as `application/json` (contract, case 1). Pinned in Task 3 (`app.test.ts`).
2. A body that is not JSON, an empty body and a `Content-Type` of `text/plain` or none at all must answer 400 `VALIDATION_FAILED`, not Fastify's 400 or 415 bodies. Pinned in Task 3.
3. A body that is not JSON must not reach a log: V8's `JSON.parse` message quotes the text around the error (`Unexpected token 's', ..."password":sunrise}" is not valid JSON`). Pinned in Task 4 (`logs.test.ts`). (Corrected at execution: Fastify 5.12 wraps its own parse error in `FST_ERR_CTP_INVALID_JSON_BODY` with a fixed message, so the risk is only in code of this phase that would log a parse error; `parseLogin` discards it.)
4. A query string on any path, including a path with no route, must not reach a log: Fastify's default request serializer logs `url` with its query, and its default 404 handler logs `Route GET:{url} not found`. Pinned in Task 4.
5. A session must not end before 30 minutes (G3): the fixture replay catches only a longer lifetime. Pinned in Task 3 (`app.test.ts`), with a named mutant that shortens the lifetime.

## Design decisions (full-review rationale)

- **Raw body, parsed in the core.** `app.removeAllContentTypeParsers()` plus one `"*"` parser with `parseAs: "string"` that passes the string through. The route calls `parseLogin(contentType, raw)`. Fastify then has no 415 and no `FST_ERR_CTP_*` 400; the order of the contract's cases (media type, then JSON object, then fields) lives in one pure function. Alternative rejected: keep Fastify's JSON parser and map its errors in `setErrorHandler`; it splits case 1 across two places and needs one mapping per Fastify error code (`FST_ERR_CTP_INVALID_JSON_BODY`, `FST_ERR_CTP_EMPTY_JSON_BODY`, `FST_ERR_CTP_INVALID_MEDIA_TYPE`).
- **Media type compared case-insensitively.** `mediaType()` takes the part before `;`, trims it and lowercases it; HTTP media types are case-insensitive (RFC 9110 §8.3.1). The contract names `application/json` and says only that parameters are ignored.
- **Own properties only.** `parseLogin` reads `username` and `password` with `Object.hasOwn`, so a body of `{}` can never pick a value up from `Object.prototype`.
- **Request log without the query.** A `req` serializer logs `method` and the path before `?`; a not-found handler answers Fastify's usual 404 body without logging the URL. Headers and bodies are never serialized, so the `Authorization` header and the password never reach pino.
- **Logging is a parameter.** `buildApp({ clock, random, log })`: no `log`, no logger (tests stay quiet); `log` is a pino destination (`{ write(msg: string): void }`). `main.ts` passes `process.stdout`; `logs.test.ts` passes a capturing sink.
- **One replay core, two transports.** `replayCase(c, cases, send, expire?)` takes a `Send` function. The contract test sends through `app.inject()` and passes `expire`, which moves the injected clock 30 minutes; the `replay` script sends through `fetch` and passes no `expire`, so `expired-session:ayu` cases are skipped (D1). Equality uses `isDeepStrictEqual` after the two volatile fields of a login 200 are replaced by the fixture's, and every body is checked against the schema definition of the fixture's endpoint and status.
- **Test rig.** `test/rig.ts`: a clock the test moves, starting at `2026-12-08T09:00:00.000Z`, and a random source that fills draw n with byte n starting at 1, so it never mints the all-zero token of `me-unknown-token` (Learning of simple-login.backend.2). A fresh app per case keeps cases independent.
- **Entry point.** `start({ port = 3000, host = "localhost", log = process.stdout })` returns the listening app; the module calls it only when `import.meta.main`. `host: "localhost"` keeps the demo off the network and matches the web app's proxy target `http://localhost:3000`. SIGINT and SIGTERM close the app, so the process exits 0. `npm start` runs `node src/main.ts` (Node 24 strips the types; no build step, no extra dependency).

---

### Task 1: Request reading core

**Files:**
- Create: `backend/src/request.ts`
- Test: `backend/test/request.test.ts`

**Interfaces:**
- Produces: `type LoginRequest = { readonly username: string; readonly password: string }`; `mediaType(contentType: string | undefined): string | undefined`; `parseLogin(contentType: string | undefined, raw: string): LoginRequest | undefined`; `bearerToken(authorization: string | undefined): string | undefined`.

- [ ] **Step 1: Write the failing test** `test/request.test.ts`, every input taken from a fixture:
  - `parseLogin` of `login-ayu` (its content-type, `JSON.stringify(body)`) equals the fixture's `{ username, password }`; the same with content-type `application/json; charset=utf-8` and `Application/JSON`.
  - `parseLogin` answers `undefined` for `login-body-not-json` (rawBody), `login-form-encoded` (its content-type), `login-body-array`, `login-missing-password`, `login-empty-username`, `login-empty-password`, `login-username-not-string`; for `login-ayu`'s body with no content-type; for an empty raw body.
  - `parseLogin` keeps `login-username-spaces` and `login-username-case` exactly as sent (G1).
  - `bearerToken` of `me-ayu`'s header with `{{token}}` replaced by `x` is `x`; of `me-not-bearer`'s is `undefined`; of `undefined` (`me-no-header`) is `undefined`; of `me-ayu`'s header lowercased (`bearer x`) is `undefined`.
- [ ] **Step 2: Run** `npx vitest run test/request.test.ts`. Expected: FAIL, `Cannot find module '../src/request.ts'`.
- [ ] **Step 3: Implement** the three functions in `src/request.ts` (see Design decisions).
- [ ] **Step 4: Run** `npx vitest run test/request.test.ts` and `npm run typecheck`. Expected: all pass, tsc silent.
- [ ] **Step 5: Commit** `simple-login.backend.3: request reading core`

### Task 2: Replay core

**Files:**
- Create: `backend/src/replay.ts`
- Test: `backend/test/replay.test.ts`

**Interfaces:**
- Consumes: `FixtureCase`, `Given`, `loadFixtures` (`src/fixtures.ts`); `checkBody`, `Definition` (`src/schema.ts`).
- Produces: `type WireRequest = { readonly method: string; readonly path: string; readonly headers: Readonly<Record<string, string>>; readonly payload?: string }`; `type Answer = { readonly status: number; readonly body: unknown }`; `type Send = (request: WireRequest) => Promise<Answer>`; `type Outcome = { tag: "pass" } | { tag: "fail"; problems: readonly string[] } | { tag: "skip"; reason: string }`; `wireRequest(c: FixtureCase, token?: string): WireRequest`; `parseAnswerBody(text: string): unknown`; `verdict(c: FixtureCase, answer: Answer): readonly string[]`; `replayCase(c: FixtureCase, cases: readonly FixtureCase[], send: Send, expire?: () => void): Promise<Outcome>`.

- [ ] **Step 1: Write the failing test** `test/replay.test.ts`, with a fake `Send` that answers each request with the response of the fixture it came from:
  - `wireRequest(me-ayu, "t")` has header `authorization: "Bearer t"`; `wireRequest(login-ayu)` has payload `JSON.stringify(body)`; `wireRequest(login-body-not-json)` has the rawBody unchanged; `wireRequest(me-no-header)` has no payload.
  - `verdict` passes every fixture's own response; passes a `login-ayu` answer whose token and expiresAt differ but match `loginSuccess`; fails (non-empty) on a wrong status, on an extra profile field, on a 42-character token, on `tokenType` other than `Bearer`.
  - `replayCase` with the fake send: `pass` for every case given an `expire`; `skip` for `me-expired-token` without one, and the fake saw no request for it; `session:budi` sends `login-budi` first and substitutes its token.
- [ ] **Step 2: Run** `npx vitest run test/replay.test.ts`. Expected: FAIL, `Cannot find module '../src/replay.ts'`.
- [ ] **Step 3: Implement** `src/replay.ts`. `verdict` checks the status for equality, the body against the definition of the fixture's endpoint and status (`loginSuccess` for a login 200, `profile` for a me 200, `errorBody` otherwise), and the body for equality with `isDeepStrictEqual` after copying the fixture's `token` and `expiresAt` into a login 200 answer body. `replayCase` turns a thrown `send` into `fail`, with the error's message and cause code.
- [ ] **Step 4: Run** `npx vitest run test/replay.test.ts` and `npm run typecheck`. Expected: pass.
- [ ] **Step 5: Commit** `simple-login.backend.3: replay core shared by the contract test and the replay script`

### Task 3: The app, the contract replay and G3 at the HTTP boundary

**Files:**
- Create: `backend/src/app.ts`, `backend/test/rig.ts`
- Test: `backend/test/contract.test.ts`, `backend/test/app.test.ts`

**Interfaces:**
- Consumes: Task 1, Task 2; `createCredentialCheck`, `demoAccounts`, `profileOf`, `createSessionStore`, `sessionExpiry` (simple-login.backend.2).
- Produces: `type AppDeps = { readonly clock: Clock; readonly random: RandomSource; readonly log?: { write(msg: string): void } }`; `buildApp(deps: AppDeps): FastifyInstance`. Test rig: `testClock(): { clock: Clock; advance(ms: number): void; now(): number }`, `counterRandom(): RandomSource`, `injectSend(app: FastifyInstance): Send`.

- [ ] **Step 1: Write the failing tests.**
  - `test/contract.test.ts`: the fixture count is 20; for each case, a fresh `buildApp` on a fresh rig, `replayCase(c, cases, injectSend(app), () => advance(30 * 60_000))` equals `{ tag: "pass" }`. The 30 minutes is a literal of the contract, not `SESSION_LIFETIME_MS`.
  - `test/app.test.ts`, G3: the `expiresAt` of `login-ayu` equals `new Date(now + 30 * 60_000).toISOString()`; with that token `me-ayu` answers 200 and the `me-ayu` body at +30 min - 1 ms.
  - `test/app.test.ts`, G4: two `login-ayu` give different tokens, and `me-ayu` answers 200 for both.
  - `test/app.test.ts`, media type: `login-ayu` with content-type `application/json; charset=utf-8` answers 200 and `loginSuccess`; `login-ayu` with content-type `text/plain`, with no content-type, and with an empty payload each answer 400 and the body of `login-form-encoded`.
- [ ] **Step 2: Run** `npx vitest run test/contract.test.ts test/app.test.ts`. Expected: FAIL, `Cannot find module '../src/app.ts'`.
- [ ] **Step 3: Implement** `buildApp` in `src/app.ts`: catch-all string parser, `POST /api/login` (parse, check, `store.start(account.id, sessionExpiry(clock.now()))`, answer `{ token, tokenType: "Bearer", expiresAt: expiresAt.toISOString() }`), `GET /api/me` (bearer token, `store.lookup`, `profileOf`), error bodies with the messages of the contract's table.
- [ ] **Step 4: Run** the two files, then `npm run typecheck`. Expected: pass.
- [ ] **Step 5: Named mutant for G3.** Replace `sessionExpiry(clock.now())` by `new Date(clock.now().getTime() + 5 * 60_000)`. Run both files. Expected: `contract.test.ts` all pass (the replay misses a shorter lifetime), `app.test.ts` G3 tests fail. Restore and rerun green.
- [ ] **Step 6: Commit** `simple-login.backend.3: Fastify app, contract replay and G3 at the HTTP boundary`

### Task 4: No password and no session token in the logs (RFC §9)

**Files:**
- Modify: `backend/src/app.ts`
- Test: `backend/test/logs.test.ts`

**Interfaces:**
- Consumes: `buildApp` with `log`, `replayCase`, the rig.

- [ ] **Step 1: Write the failing test** `test/logs.test.ts`: one app with a capturing `log` sink; replay all 20 cases through it, then send `login-ayu`'s body with the quotes around the password removed (not JSON), `login-ayu` with `?password={its password}` appended to the path, and `GET /api/login?password=...` (no route). Collect every issued token from the answers. Assert: the log has at least one `incoming request` and one `request completed` line (so it cannot pass empty), and contains none of the fixture passwords (`login-ayu`, `login-budi`, `login-password-case`, `login-wrong-password`), none of the issued tokens, and not the token of `me-unknown-token`.
- [ ] **Step 2: Run** `npx vitest run test/logs.test.ts`. Expected: FAIL, the log is empty because `buildApp` ignores `log`.
- [ ] **Step 3: Implement** in `buildApp`: `logger: log ? { stream: log, serializers: { req } } : false`, the `req` serializer of Design decisions, and `setNotFoundHandler` answering `{ message: "Route {METHOD}:{path} not found", error: "Not Found", statusCode: 404 }` without a log line.
- [ ] **Step 4: Run** `npx vitest run test/logs.test.ts` and `npm run typecheck`. Expected: pass.
- [ ] **Step 5: Named mutants.** (a) Drop the `req` serializer; (b) drop the not-found handler. Each run of `logs.test.ts` must fail on a password. Restore and rerun green.
- [ ] **Step 6: Commit** `simple-login.backend.3: keep passwords and session tokens out of the logs`

### Task 5: Entry point and the `start` script

**Files:**
- Create: `backend/src/main.ts`
- Modify: `backend/package.json` (script `start`: `node src/main.ts`)
- Test: `backend/test/main.test.ts`

**Interfaces:**
- Produces: `systemClock: Clock` (`new Date()`); `systemRandom: RandomSource` (`crypto.randomBytes`); `PORT = 3000`; `start(options?: { port?: number; host?: string; log?: { write(msg: string): void } }): Promise<FastifyInstance>`.

- [ ] **Step 1: Write the failing test** `test/main.test.ts`: `systemClock.now()` lies between two `Date.now()` reads; two `systemRandom.bytes(32)` draws have length 32 and differ; `start({ port: 0, log: sink })` then `fetch` of `login-ayu` answers 200 with an `expiresAt` between request start + 30 min and request end + 30 min; `PORT` is 3000; `package.json` script `start` is `node src/main.ts`.
- [ ] **Step 2: Run** `npx vitest run test/main.test.ts`. Expected: FAIL, `Cannot find module '../src/main.ts'`.
- [ ] **Step 3: Implement** `src/main.ts` and the script (see Design decisions).
- [ ] **Step 4: Run** `npx vitest run test/main.test.ts` and `npm run typecheck`. Expected: pass.
- [ ] **Step 5: Commit** `simple-login.backend.3: entry point and start script`

### Task 6: The `replay` script

**Files:**
- Create: `backend/src/replay-main.ts`
- Modify: `backend/package.json` (script `replay`: `node src/replay-main.ts`)
- Test: `backend/test/replay-main.test.ts`

**Interfaces:**
- Consumes: `replayCase`, `parseAnswerBody`, `Send`, `loadFixtures`.
- Produces: `fetchSend(baseUrl: string): Send`; `replayAgainst(baseUrl: string, out: (line: string) => void): Promise<number>` (exit status); `DEFAULT_BASE_URL = "http://localhost:3000"`.

- [ ] **Step 1: Write the failing test** `test/replay-main.test.ts`: against `buildApp` listening on port 0, `replayAgainst` returns 0, prints 19 `pass` lines, one `skip me-expired-token` line and a summary `19 passed, 1 skipped, 0 failed`; against a bare `Fastify()` on port 0 it returns 1 and prints `FAIL` lines; `DEFAULT_BASE_URL` is `http://localhost:3000`; `package.json` script `replay` is `node src/replay-main.ts`.
- [ ] **Step 2: Run** `npx vitest run test/replay-main.test.ts`. Expected: FAIL, `Cannot find module '../src/replay-main.ts'`.
- [ ] **Step 3: Implement** `src/replay-main.ts`; when `import.meta.main`, set `process.exitCode` from `replayAgainst(process.env.BASE_URL ?? DEFAULT_BASE_URL, console.log)`.
- [ ] **Step 4: Run** `npx vitest run test/replay-main.test.ts` and `npm run typecheck`. Expected: pass.
- [ ] **Step 5: Run the gate** of constraint 4 and keep its output. Then the Verification line on the running service: `npm start` (output to a file), `npm run replay`, a sign-in with curl (`login-ayu`), `login-wrong-password` and `login-unknown-username` with curl, stop the service, grep its output for the passwords and the issued token.
- [ ] **Step 6: Commit** `simple-login.backend.3: replay script`

### Task 7: Verification doc

**Files:**
- Create: `hsdd/verify/simple-login.backend.3.verification.md`

- [ ] **Step 1:** Write the doc from `hsdd/templates/verification.md` at full-review depth: commands, expected output, Observed with the gate output, the red steps, the mutants and the running-service checks, Outstanding, Learnings with one disposition each, Metrics. Leave Sign-off empty.
- [ ] **Step 2: Commit** `simple-login.backend.3: verification doc`
