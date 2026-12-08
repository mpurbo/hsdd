# simple-login.integration.1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The root `package.json` with the scripts `dev` and `test:e2e` (D1), and `e2e/run.ts`, the integration run that starts the real backend with its `start` script, replays the contract with its `replay` script, and checks the web app's API client against the running service.

**Architecture:** `e2e/run.ts` has a pure-ish core and a thin shell. The core is `runIntegration(shell, steps, out)`, which owns the order of the run (port check, start, wait, steps, stop, port check) and gets every effect from an injected `Shell`, and the step builders, which take an `ApiClient` and a clock and return `Step` values that answer a list of problems. The shell, under `import.meta.main`, wires `fetch`, `child_process.spawn` of `npm start` in `backend/`, timers and `createApiClient("http://localhost:3000")`. The unit tests in `e2e/run.test.ts` run with `node:test` against a fake shell and fake clients built from the fixtures, so the lifecycle rules and every step's failure path are proved without touching `backend/` or `web/`.

**Tech Stack:** Node.js 24 (type stripping runs `.ts` directly; `node:test`; global `fetch`; `import.meta.main`), npm, `concurrently` 10 (the root's only dev dependency).

**Spec:** `hsdd-context/superpowers/simple-login.integration.1.md` (self-contained phase context). Fixtures read in place from `hsdd/contract/fixture/login-api/`.

**Gate:** `npm run test:e2e`

**Commits:** the caller commits after the phase. Each "Commit" step records the message; every message names `simple-login.integration.1`.

## Global Constraints

1. Every plan task except the last follows superpowers:test-driven-development:
   it starts with a step that writes a failing test and records its failing
   output. Implementation follows. When a merged dependency phase already
   delivers the behavior a test covers, the step runs the test against the
   commit before that phase, or against a named mutant, and records which.
2. The last task writes the verification doc, and it is the only task without
   a failing-test step.
3. The plan has at most 6 tasks: the phase is sized to one review sitting.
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

Phase-local rules, from the context and the brief:
- Every command that runs `node`, `npm` or `npx` starts with `export PATH="/Users/mohamad.purbo/.local/share/fnm/node-versions/v24.18.0/installation/bin:$PATH" && `.
- No file under `backend/` or `web/` changes. A change the join needs there is reported as a finding, not made.
- The run uses only what D1 of each dependency names: the `start` and `replay` npm scripts of `backend/`, and `createApiClient` of `web/src/api.ts` (its type through `ReturnType<typeof createApiClient>`, not through `web/src/types.ts`).
- ADR-003: every request the run or its tests send is a fixture request, and every expected answer is a fixture body or the D1 result the Scope names.
- Root `package.json`: scripts exactly `dev` and `test:e2e`, dev dependencies exactly `concurrently`, no `workspaces`.

## Review Focus

1. A run interrupted by Ctrl-C must not leave the backend listening. The service is spawned in the run's own process group (not `detached`), so the terminal's SIGINT reaches `node src/main.ts` directly, and `main.ts` closes on SIGINT. Pinned by hand in Task 5 (interrupt a run, then `lsof`).
2. The service exiting before it answers (port 3000 held by a program that is not HTTP, a crash at start) must fail the run at once, not after 10 seconds. Pinned in Task 1 (`runIntegration` with a service that has exited).
3. A step that throws (a fixture file missing, a client that rejects) must count as a failed step, and the service must still be stopped. Pinned in Task 1.
4. The run must not report success while port 3000 still answers after it stopped the service, because the Verification line checks that nothing listens. Pinned in Task 1 (post-stop check).
5. The probe that decides "port 3000 answers" must not rely on an answer outside `login-api@v1` (the open amend request of simple-login.backend.3: Fastify's 404 for an unknown path). The probe sends the request of `me-no-header.json` (`GET /api/me`, no header), whose 401 the contract defines; any HTTP answer counts. Pinned in Task 1 by the shell's probe and stated in the verification doc.

## Design decisions (full-review rationale)

- **Unit tests run inside `test:e2e`.** `test:e2e` is `node --test e2e/run.test.ts && node e2e/run.ts`. The gate then proves the run's own failure paths as well as the service, and the tests cannot rot unrun. Cost: about a second before the run starts, also when port 3000 is taken, and D1 is read as "the run and its self-tests". Rejected: a separate command outside any script (D1 fixes two scripts), which leaves the tests to be run by hand.
- **`node:test`, not Vitest.** The root may have one dev dependency, `concurrently`; Node 24 ships a test runner that runs `.ts` with type stripping.
- **No typecheck script.** A typecheck needs `typescript` at the root, which the one-dev-dependency rule forbids. The phase runs `tsc` once, from `web/node_modules`, over `e2e/*.ts` and records it; the gap is a Learning.
- **Probe.** `GET http://localhost:3000/api/me` without a header, any HTTP status, 1-second timeout. Used before the start (fail at once), while waiting (every 100 ms, at most 10 s) and after the stop.
- **Stop.** `SIGTERM` to the `npm start` child, then wait for its `exit` event; npm forwards SIGTERM to `node src/main.ts`, which closes Fastify (checked by hand before planning: node is npm's direct child, and the port was free 1.5 s after the signal). After 5 s without `exit`, `SIGKILL`.
- **All steps run.** A failed step does not stop the run; every step reports `pass {name}` or `FAIL {name}: {problems}`, then `{n} passed, {m} failed`, as the backend's `replay` reports. A broken service then shows every failing case in one run.
- **Steps per case.** One step per fixture case (`login-ayu`, `login-wrong-password`, ...), so the output names the fixture that failed.
- **Timing.** Each demo account's sign-in plus profile read is timed with an injected `now()` (default `performance.now`) and fails at 3000 ms or more.
- **Empty token.** `fetchProfile("")` sends `Authorization: Bearer ` (with the trailing space); `fetch` trims header values, so the wire value is `Bearer`. Either way it is a header of "another form", 401 `UNAUTHORIZED`.

---

### Task 1: The run's lifecycle and the `test:e2e` script

**Files:**
- Create: `package.json` (root), `e2e/run.ts`
- Test: `e2e/run.test.ts`
- `.gitignore` is not changed: the run leaves no file, and `node_modules/` and `package-lock.json` are already there. (Corrected at review: the plan first listed it under Modify.)

**Interfaces:**
- Produces, in `e2e/run.ts`:
  - `type Step = { readonly name: string; readonly run: () => Promise<readonly string[]> }` (empty list = pass)
  - `type Service = { readonly exited: () => boolean; readonly stop: () => Promise<void> }`
  - `type Shell = { answers(): Promise<boolean>; start(): Service; sleep(ms: number): Promise<void>; now(): number }`
  - `const WAIT_MS = 10_000`, `const POLL_MS = 100`, `const BASE_URL = "http://localhost:3000"`
  - `runIntegration(shell: Shell, steps: readonly Step[], out: (line: string) => void): Promise<0 | 1>`
  - `fixture(name: string): FixtureCase` reading `hsdd/contract/fixture/login-api/{name}.json`

- [ ] **Step 1: Write the failing tests** in `e2e/run.test.ts` with a fake shell (`now` advanced by `sleep`, `answers` from a script of booleans, `start` recording calls):
  - `fails at once when port 3000 already answers`: answers `[true]` → result 1, `start` never called, one line containing `port 3000`.
  - `fails when the service does not answer within 10 seconds`: answers always false → result 1, a line containing `10 s`, `stop` called once, fake time elapsed ≥ 10 000 and < 10 000 + POLL_MS.
  - `fails at once when the service exits before it answers`: `exited()` true after start → result 1, a line containing `exited`, elapsed < 1 000.
  - `runs every step after the first answer and stops the service after the last`: answers `[false, false, true, false]`, two passing steps → result 0, order of events `start, step a, step b, stop`, summary `2 passed, 0 failed`.
  - `a failing or throwing step fails the run, later steps still run, and the service is stopped`: steps `[] / ["x"] / throws` → result 1, lines `pass a`, `FAIL b: x`, `FAIL c: ...`, `stop` called after `c`.
  - `fails when port 3000 still answers after the stop`.
  - `the root package.json has exactly the two scripts of D1, concurrently as its only dev dependency, and no workspaces` (`test:e2e` part only in this task: `test:e2e` runs `node e2e/run.ts`).
- [ ] **Step 2: Run** `npm run test:e2e` at the root before `package.json` exists, and `node --test e2e/run.test.ts`. Expected: npm `Missing script` / ENOENT, then the tests fail with `Cannot find module .../e2e/run.ts`.
- [ ] **Step 3: Implement** `package.json` (`"type": "module"`, `"private": true`, `test:e2e`), `runIntegration`, `fixture`, and the shell under `import.meta.main` (probe, `spawn("npm", ["start"], { cwd: backend, stdio: ["ignore", "ignore", "inherit"] })`, stop as in the rationale) with an empty step list. Add `test-results/`-style ignores only if the run produces files.
- [ ] **Step 4: Run** `node --test e2e/run.test.ts` (all pass) and `npm run test:e2e` (`0 passed, 0 failed`, exit 0), then `lsof -nP -iTCP:3000 -sTCP:LISTEN` prints nothing.
- [ ] **Step 5: Commit** message: `simple-login.integration.1: root package, test:e2e and the run's lifecycle`.

**Amended at review ("fix first", finding 1).** A signal sent to the run's pid alone (a CI cancel, `timeout`) reached none of its children and left the backend on port 3000. Added test-first to this task's code:
- `Shell` gains `onSignals(handler): () => void` and `exit(code)`; `SIGNALS = ['SIGTERM', 'SIGINT', 'SIGHUP']`.
- `runIntegration` registers the handler right after `start()` and removes it after the stop in the `finally`. On a signal the handler marks the run as stopping (no later step starts), stops the running step's process (`Step.stop`, optional), stops the service, and calls `exit(128 + signal number)`.
- Tests: `on SIGTERM / SIGINT / SIGHUP the run stops the service it started and exits with 143 / 130 / 129`, `on a signal during a step that owns a process, the run stops that step first, then the service, and starts no later step`, and, in Task 2, `stopping the replay step ends its process`.

### Task 2: The replay step

**Files:** Modify `e2e/run.ts`, `e2e/run.test.ts`.

**Interfaces:** Produces `replayStep(baseUrl: string, show?: (text: string) => void): Step` (name `replay`), which runs `npm run --silent replay` in `backend/` with `BASE_URL=baseUrl`, its stdout given to `show` (default: the run's stdout), and answers `["replay exited with status {n}"]` on a non-zero status. (Amended at execution: `show` was added so that the unit test collects the mutant's 19 `FAIL` lines instead of printing them into the gate's output.)

- [ ] **Step 1: Failing test** `the replay step fails when the replay script fails`: `replayStep("http://127.0.0.1:9")` (nothing listens) answers one problem containing `status 1`. This is a real run of the backend's `replay`, the named mutant being the base URL of a service that does not exist.
- [ ] **Step 2: Run** `node --test e2e/run.test.ts`: fails with `replayStep is not a function` (or the import's SyntaxError).
- [ ] **Step 3: Implement** `replayStep` with `spawn` and the `exit` event; add it first in the shell's step list.
- [ ] **Step 4: Run** the unit tests, then `npm run test:e2e`: `pass replay` after the replay's `19 passed, 1 skipped, 0 failed`.
- [ ] **Step 5: Commit** message: `simple-login.integration.1: replay step`.

### Task 3: Sign-in and profile of the demo accounts

**Files:** Modify `e2e/run.ts`, `e2e/run.test.ts`.

**Interfaces:**
- Consumes `createApiClient` (web D1); `type ApiClient = ReturnType<typeof createApiClient>`.
- Produces `accountSteps(client: ApiClient, now?: () => number): readonly Step[]`, names `login-ayu then me-ayu` and `login-budi then me-budi`, and `const LIMIT_MS = 3000`.

- [ ] **Step 1: Failing tests** with a fixture client in the test file (signs in only with the request bodies of `login-ayu` / `login-budi`, answering their response bodies; reads the profile only for those fixture tokens, answering `me-ayu` / `me-budi`; otherwise `INVALID_CREDENTIALS` / `UNAUTHORIZED`):
  - `both demo accounts pass against the fixture client` (no problems).
  - named mutant `profile of the other account`: `fetchProfile` answers the body of `me-budi` → the ayu step fails.
  - named mutant `sign-in unavailable`: `signIn` answers `{ ok: false, code: "UNAVAILABLE" }` → both fail, and `fetchProfile` is not called.
  - named mutant `slow`: a `now` that answers 0 before the sign-in and 3 000 after the profile read → the step fails with a problem containing `3000 ms`; with 2 999 it passes (the limit is strict, "under 3 seconds").
- [ ] **Step 2: Run**: fails with `accountSteps is not a function`.
- [ ] **Step 3: Implement** `accountSteps`; compare the profile result with `{ ok: true, value: fixture("me-x").response.body }` by `isDeepStrictEqual`. Add the steps to the shell after `replay`.
- [ ] **Step 4: Run** the unit tests and `npm run test:e2e`.
- [ ] **Step 5: Commit** message: `simple-login.integration.1: sign-in and profile of the demo accounts`.

### Task 4: Rejected sign-ins and profile reads

**Files:** Modify `e2e/run.ts`, `e2e/run.test.ts`.

**Interfaces:** Produces `rejectionSteps(client: ApiClient): readonly Step[]`: `login-wrong-password` and `login-unknown-username` expect `{ ok: false, code: "INVALID_CREDENTIALS" }`; `me-empty-token` (token `""`) and `me-unknown-token` (the token of that fixture's header, after `Bearer `) expect `{ ok: false, code: "UNAUTHORIZED" }`. No expired-session case (D2).

- [ ] **Step 1: Failing tests**: the four pass against the fixture client; named mutants `signIn answers UNAVAILABLE` (both sign-in cases fail) and `fetchProfile answers the profile of ayu for any token` (both read cases fail).
- [ ] **Step 2: Run**: fails with `rejectionSteps is not a function`.
- [ ] **Step 3: Implement** and add to the shell after the account steps.
- [ ] **Step 4: Run** the unit tests and `npm run test:e2e`: `7 passed, 0 failed`.
- [ ] **Step 5: Commit** message: `simple-login.integration.1: rejected sign-ins and profile reads`.

### Task 5: The `dev` script and the Verification line

**Files:** Modify `package.json`, `e2e/run.test.ts`.

- [ ] **Step 1: Failing test**: extend the package test: `dev` is `concurrently --kill-others` with `cd backend && npm start` and `cd web && npx vite`; `devDependencies` is exactly `{ concurrently }`.
- [ ] **Step 2: Run**: fails on `dev` undefined.
- [ ] **Step 3: Implement**: `npm install --save-dev concurrently` at the root, add `dev` with `--names backend,web`.
- [ ] **Step 4: Verification line**, every item recorded with its output:
  - `npm run test:e2e` twice in a row, `lsof` on 3000 after each.
  - `npm run dev` in its own process group; `npm run test:e2e` fails at once with the port-3000 message (time it).
  - Browser check with the installed Chrome (headless, DevTools protocol over Node 24's `WebSocket`, script on stdin, no file): `ayu` / `sunrise-42` at `http://localhost:5173` shows Home ("Hello, Ayu Lestari", Username `ayu`, Email `ayu@example.com`, Member since `14 March 2024`), a reload keeps Home, Sign out returns to an empty Login.
  - SIGINT to the dev process group (what Ctrl-C sends); `lsof` on 3000 and 5173 print nothing.
  - Interrupt a running `test:e2e` with SIGINT to its group (Review Focus 1); `lsof` on 3000.
  - One-off typecheck of `e2e/*.ts` with `web/node_modules/.bin/tsc`.
- [ ] **Step 5: Gate**: `npm run test:e2e`, output kept. Commit message: `simple-login.integration.1: dev script and the integration run`.

### Task 6: Verification doc

**Files:** Create `hsdd/verify/simple-login.integration.1.verification.md` from `hsdd/templates/verification.md`, full-review depth: commands, expected output, Observed (gate twice, red runs, mutants, dev and browser checks, design rationale), Outstanding, Learnings with dispositions, Metrics, empty Sign-off. It states that the browser check closes the Outstanding item of `simple-login.web.3` and where the run relies on answers covered by the open amend request of `simple-login.backend.3` (it does not).

- [ ] **Step 1:** write the doc. **Step 2:** check that `git status` shows no change under `hsdd/` but this doc, and none under `backend/` or `web/`.
