# simple-login.web.1 Package, types and fixture stub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create the `web/` package with its check script, the shared types and the fixture-backed `fetch` stub.

**Architecture:** `web/` is an npm package (ESM) checked by `tsc --noEmit` then one Vitest run. Tests read the fixtures of `login-api@v1` in place from `hsdd/contract/fixture/login-api/`.

**Tech Stack:** React 19, TypeScript (strict, erasableSyntaxOnly, verbatimModuleSyntax), Vite, Vitest, jsdom, Testing Library.

**Spec:** hsdd-context/superpowers/simple-login.web.1.md

## Global Constraints

1. Every plan task except the last follows superpowers:test-driven-development:
   it starts with a step that writes a failing test and records its failing
   output. Implementation follows. When a merged dependency phase already
   delivers the behavior a test covers, the step runs the test against the
   commit before that phase, or against a named mutant, and records which.
2. The last task writes the verification doc, and it is the only task without
   a failing-test step.
3. The plan has at most 5 tasks: the phase is sized to one review sitting.
4. Before the last task, run the gate `cd web && npm run check` and keep its output for
   the verification doc's Observed section.
5. The last task writes hsdd/verify/simple-login.web.1.verification.md from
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

## Review Focus

Review tier gate-only: none beyond the gate.

---

### Task 1: Package, check script and Vite config

**Files:**
- Create: `web/package.json`, `web/tsconfig.json`, `web/vite.config.ts`, `web/test/config.test.ts`, `.gitignore`

**Interfaces:**
- Produces: npm script `check` = `tsc --noEmit && vitest run`; `vite.config.ts` default export with `server.port` 5173, `server.proxy['/api']` to `http://localhost:3000`, `test.environment` `jsdom`.

- [ ] **Step 1: Write the failing test** `web/test/config.test.ts`: imports `../vite.config.ts`; asserts `server.port === 5173`, proxy `/api` target `http://localhost:3000`, `test.environment === 'jsdom'`.
- [ ] **Step 2: Run** `cd web && npx vitest run` (after `npm install`). Expected: FAIL, config module missing.
- [ ] **Step 3: Implement** package.json (`"type": "module"`, scripts.check), tsconfig.json (strict, erasableSyntaxOnly, verbatimModuleSyntax, noEmit, allowImportingTsExtensions, jsx react-jsx, types node and vitest), vite.config.ts via `defineConfig` from `vitest/config`; `.gitignore` with `node_modules/`.
- [ ] **Step 4: Run** `cd web && npm run check`. Expected: PASS.

### Task 2: Types

**Files:**
- Create: `web/src/types.ts`, `web/test/types.test.ts`

**Interfaces:**
- Produces: `LoginSuccess {token, tokenType: 'Bearer', expiresAt}`, `Profile {id, username, displayName, email, memberSince}`, `ApiResult<T, C extends string> = {ok: true; value: T} | {ok: false; code: C}`, `SignInCode = 'VALIDATION_FAILED'|'INVALID_CREDENTIALS'|'UNAVAILABLE'`, `ProfileCode = 'UNAUTHORIZED'|'UNAVAILABLE'`, `ApiClient {signIn(username, password): Promise<ApiResult<LoginSuccess, SignInCode>>; fetchProfile(token): Promise<ApiResult<Profile, ProfileCode>>}`.

- [ ] **Step 1: Write the failing test** `types.test.ts`: `expectTypeOf` on the code unions and result shapes, and a check that `LoginSuccess`/`Profile` accept the bodies of `login-ayu` and `me-ayu`.
- [ ] **Step 2: Run** `npx tsc --noEmit`. Expected: FAIL, module `../src/types.ts` not found.
- [ ] **Step 3: Implement** `web/src/types.ts` as above (type-only, erasable syntax).
- [ ] **Step 4: Run** `npm run check`. Expected: PASS.

### Task 3: loadCase

**Files:**
- Create: `web/test/fixtures.ts`, `web/test/fixtures.test.ts`

**Interfaces:**
- Produces: `FixtureCase` type (case, given, request {method, path, headers, body?, rawBody?}, response {status, body}); `loadCase(name: string): FixtureCase` reading `hsdd/contract/fixture/login-api/{name}.json` relative to `import.meta.url`.

- [ ] **Step 1: Write the failing test**: `loadCase('login-ayu').response.status === 200`, `loadCase('me-ayu').given === 'session:ayu'`.
- [ ] **Step 2: Run** `npx vitest run test/fixtures.test.ts`. Expected: FAIL, `loadCase` not exported.
- [ ] **Step 3: Implement** `loadCase` with `readFileSync` and `JSON.parse`.
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 4: stubFetch

**Files:**
- Modify: `web/test/fixtures.ts`, `web/test/fixtures.test.ts`

**Interfaces:**
- Produces: `stubFetch(...names: string[]): typeof fetch`, also installed with `vi.stubGlobal('fetch', ...)`. The n-th call answers with the n-th case's `response` (status, JSON body). A request that differs in method, URL path, any of the case's headers (after `{{token}}` substitution) or body (`body` as JSON equality, `rawBody` as exact string, neither as no body), or an extra call, rejects and records a mismatch. An `afterEach` registered in `fixtures.ts` throws on a recorded mismatch, so a client that swallows the rejection still fails the test. `{{token}}` is the `token` of `login-ayu` or `login-budi` for `given` `session:ayu` or `session:budi`.

- [ ] **Step 1: Write the failing tests**: (a) `stubFetch('login-ayu','me-ayu')` answers both in order when the second carries the ayu token; (b) `me-ayu` with the budi token rejects; (c) wrong method, wrong path, wrong body, extra request each reject; (d) mismatch makes the afterEach check throw (test the recorder function directly, exported as `takeMismatches()`).
- [ ] **Step 2: Run** `npx vitest run test/fixtures.test.ts`. Expected: FAIL, `stubFetch` not exported.
- [ ] **Step 3: Implement** `stubFetch` and `takeMismatches` in `fixtures.ts`.
- [ ] **Step 4: Run** `npm run check`. Expected: PASS.
- [ ] **Step 5: Verify the dev server** (D2): start `npx vite`, request `/api/x` with a stub listener on 3000, record that port 5173 forwards to 3000.

### Task 5: Verification doc

- [ ] Run `cd web && npm run check`, keep the output.
- [ ] Write `hsdd/verify/simple-login.web.1.verification.md` from `hsdd/templates/verification.md` at gate-only depth. No failing-test step. Leave Sign-off for a human reviewer.
