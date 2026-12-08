# simple-login.web.2 API client and token storage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `web/src/api.ts` (`createApiClient`) and `web/src/session.ts` (token storage in `sessionStorage`).

**Architecture:** `api.ts` uses only global `fetch` and `import type`, so Node.js 24 loads it unbuilt. Each call resolves to `{ ok, ... }` and never rejects; the result is decided by status and `error.code`. `session.ts` wraps `sessionStorage` under `simple-login.token`.

**Tech Stack:** TypeScript, Vitest (jsdom), fixtures of `login-api@v1` via `stubFetch`.

**Spec:** hsdd-context/superpowers/simple-login.web.2.md

## Global Constraints

1. Every plan task except the last follows superpowers:test-driven-development:
   it starts with a step that writes a failing test and records its failing
   output. Implementation follows. When a merged dependency phase already
   delivers the behavior a test covers, the step runs the test against the
   commit before that phase, or against a named mutant, and records which.
2. The last task writes the verification doc, and it is the only task without
   a failing-test step.
3. The plan has at most 4 tasks: the phase is sized to one review sitting.
4. Before the last task, run the gate `cd web && npm run check && node src/api.ts` and keep its output for
   the verification doc's Observed section.
5. The last task writes hsdd/verify/simple-login.web.2.verification.md from
   hsdd/templates/verification.md at spot-check depth, fills every section
   the template asks for at that depth, writes "- none" or dispositioned
   entries under Learnings, and leaves Sign-off for a human reviewer.
6. Nothing under hsdd/ changes except that verification doc. Contracts, ADRs,
   specs and conventions change only through hsdd-contract, hsdd-adr and
   hsdd-reconcile.
7. Build against the Interface and Guarantees of each consumed or produced
   contract in the Contracts section below (if any), test against the
   fixtures their Validation names, and never build against another node's
   internals. Use a `referenced` contract only as the phase's Scope says.
8. Review tier spot-check: design notes only for a decision this phase actually settles; short verification doc.
9. Every claim that a task is done, a test passes or a defect is fixed
   follows superpowers:verification-before-completion: it cites the command
   that was run and the output it printed, never an inference from the diff.
10. A test that fails when it should pass, or behavior the plan did not
    expect, goes through superpowers:systematic-debugging: find the root
    cause before any fix.

## Review Focus

Review tier spot-check: the status and code decision table in `api.ts`, and the `UNAVAILABLE` cases.

---

### Task 1: API client

**Files:** Create `web/src/api.ts`, `web/test/api.test.ts`.

**Interfaces:** Produces `createApiClient(baseUrl): ApiClient` (types of `web/src/types.ts`).

- [ ] **Step 1: Write the failing test** `web/test/api.test.ts`: `signIn` against the fixtures it can send (ayu, budi, empty-password, empty-username, password-case, unknown-username, username-case, username-spaces, wrong-password); `fetchProfile` against me-ayu, me-budi, me-unknown-token, me-expired-token; a rejected `fetch`; a 502 with a text body; a pair not given for the endpoint; 200 bodies with a missing or non-string field; a 200 with a non-JSON body; a real call to a port where nothing listens.
- [ ] **Step 2: Run** `cd web && npx vitest run test/api.test.ts`. Expected: FAIL, module `../src/api.ts` missing.
- [ ] **Step 3: Implement** `api.ts`: one `request` function that catches fetch and parse failures into `UNAVAILABLE`, and a table of allowed `[status, code]` per endpoint.
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 2: Token storage

**Files:** Create `web/src/session.ts`, `web/test/session.test.ts`.

- [ ] **Step 1: Write the failing test**: `readToken()` is `null` when empty; after `saveToken('t')` it is `'t'` and `sessionStorage.getItem('simple-login.token')` is `'t'`; after `forgetToken()` it is `null`.
- [ ] **Step 2: Run** `cd web && npx vitest run test/session.test.ts`. Expected: FAIL, module missing.
- [ ] **Step 3: Implement** `session.ts`.
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 3: Gate and verification doc

**Files:** Create `hsdd/verify/simple-login.web.2.verification.md`.

- [ ] **Step 1: Run the gate** `cd web && npm run check && node src/api.ts` and keep its output.
- [ ] **Step 2: Write** the verification doc from `hsdd/templates/verification.md` at spot-check depth, with Observed from Step 1 and Learnings "- none" or dispositioned; leave Sign-off for a human reviewer.
