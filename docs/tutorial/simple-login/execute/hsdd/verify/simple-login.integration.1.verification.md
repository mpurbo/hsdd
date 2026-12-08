# Verification: simple-login.integration.1 - Root scripts and integration run

## Commands to run

Every command runs on Node.js 24 (`node -v` prints v24.x), from the repository root unless it says otherwise. One-time setup in a fresh clone. No lockfile is tracked (second Learning), so the setup is `npm install` in three places, not `npm ci`:

```
npm install
(cd backend && npm install)
(cd web && npm install)
```

`npm run test:e2e` alone needs only `backend/` installed; `npm run dev` needs all three (fifth Learning).

The gate (port 3000 must be free, and nothing may listen on 127.0.0.1:9, see the third Learning):

```
npm run test:e2e
lsof -nP -iTCP:3000 -sTCP:LISTEN          # expect no output
```

The checks of the phase's Verification line:

```
npm run test:e2e && lsof -nP -iTCP:3000 -sTCP:LISTEN
npm run test:e2e && lsof -nP -iTCP:3000 -sTCP:LISTEN      # twice in a row, no output from lsof

npm run dev                                # in a second terminal; leave it running
npm run test:e2e                           # fails after the unit tests: "FAIL port 3000 already answers ..."
# browser: http://localhost:5173, sign in as ayu / sunrise-42 (login-ayu.json), see Home,
# reload (Home stays), Sign out (empty Login)
# Ctrl-C in the terminal of npm run dev, then:
lsof -nP -iTCP:3000 -sTCP:LISTEN; lsof -nP -iTCP:5173 -sTCP:LISTEN     # no output
```

A signal to the run's pid alone (what a CI cancel or `timeout` sends):

```
node e2e/run.ts &                          # wait until lsof shows port 3000 listening
kill -TERM <pid of node e2e/run.ts>        # exit 143; also -INT (130) and -HUP (129)
lsof -nP -iTCP:3000 -sTCP:LISTEN           # no output
```

The one-off typecheck of the run, with the TypeScript that `web/` installs (the root has no typecheck, see the first Learning):

```
web/node_modules/.bin/tsc --noEmit --strict --noUncheckedIndexedAccess --erasableSyntaxOnly \
  --verbatimModuleSyntax --target es2023 --module nodenext --moduleResolution nodenext \
  --allowImportingTsExtensions --skipLibCheck --types node --typeRoots web/node_modules/@types \
  e2e/run.ts e2e/run.test.ts
```

## Expected output

`npm run test:e2e` first runs `node --test e2e/run.test.ts`: 21 tests, 21 pass, 0 fail, 0 cancelled. Then `node e2e/run.ts` starts the service and prints the backend replay's 20 lines and `19 passed, 1 skipped, 0 failed` (the skip is `me-expired-token`), then one line per step and `7 passed, 0 failed`, and exits 0. Afterwards nothing listens on port 3000.

| Step of the run | What it sends | Expects |
|-----------------|---------------|---------|
| `replay` | `npm run replay` in `backend/` with `BASE_URL=http://localhost:3000` | exit status 0 |
| `login-ayu then me-ayu` | `signIn` with the request body of `login-ayu.json`, then `fetchProfile` with the token it answered | `{ ok: true, value: <body of me-ayu.json> }`, both calls together under 3000 ms |
| `login-budi then me-budi` | the same with `login-budi.json` | `{ ok: true, value: <body of me-budi.json> }`, under 3000 ms |
| `login-wrong-password` | `signIn` with its request body | `{ ok: false, code: "INVALID_CREDENTIALS" }` |
| `login-unknown-username` | `signIn` with its request body | `{ ok: false, code: "INVALID_CREDENTIALS" }` |
| `me-empty-token` | `fetchProfile("")` | `{ ok: false, code: "UNAUTHORIZED" }` |
| `me-unknown-token` | `fetchProfile` with the token in that fixture's `authorization` header | `{ ok: false, code: "UNAUTHORIZED" }` |

| Tests in `e2e/run.test.ts` | Count | What they prove |
|----------------------------|-------|-----------------|
| Lifecycle | 6 | Against a fake shell whose clock moves only by `sleep`: a port 3000 that already answers fails at once, starts nothing and registers no signal handler; no answer within 10 s fails (elapsed fake time from 10 000 to under 10 100 ms) and stops the service; a service that exits before it answers fails at once; every step runs after the first answer and the service stops after the last; a failing and a throwing step each fail the run, the next steps still run, and the service is stopped; a port that still answers after the stop fails the run. Each asserts the order `start, signals on, ..., stop, signals off`. |
| Signals | 4 | On SIGTERM, SIGINT and SIGHUP during a step, the run stops the service and exits with 143, 130 and 129 (three tests from one table). On a signal during a step that owns a process, the run stops that step's process first, then the service, then exits, and starts no later step. |
| Replay step | 2 | A real `npm run replay` against `http://127.0.0.1:9`, where nothing listens: the step answers `replay exited with status 1`, and the replay's output (collected, not printed) holds `FAIL login-ayu: fetch failed` and `0 passed, 1 skipped, 19 failed`. A real replay held by a local server that accepts and never answers: `stop()` ends it, and the step answers `replay was stopped by SIGTERM`. |
| Account steps | 4 | Against a client that answers the fixtures: both accounts pass. Injected mutants: a profile of the other account fails the ayu step; a sign-in that answers `UNAVAILABLE` fails both steps and reads no profile; 3000 ms fails and 2999 ms passes. |
| Rejection steps | 4 | The four pass against the fixture client; the tokens sent are `""` and the 43-character token read from `me-unknown-token.json`; injected mutants: a sign-in that answers `UNAVAILABLE` fails both credential steps, a profile read that answers a profile for any token fails both token steps. |
| Package | 1 | Root `package.json`: scripts exactly `dev` and `test:e2e`; `dev` starts with `concurrently --kill-others` and holds `"cd backend && npm start"` and `"cd web && npx vite"`; `devDependencies` exactly `concurrently`; no `dependencies`, no `workspaces`. |

Checklist against the phase's Verification line:
- [x] `npm run test:e2e` passes twice in a row, and after each run nothing listens on port 3000.
- [x] While `npm run dev` is running, `npm run test:e2e` fails with a message about port 3000. It fails after the run's unit tests, 0.68 s in all, not at the first instruction (third Learning).
- [x] With `npm run dev`, `ayu` signs in at `http://localhost:5173` and sees Home; after Ctrl-C nothing listens on port 3000 or 5173. (Driven by a headless Chrome, not by a person: see Outstanding.)
- [x] Nothing under `hsdd/` changed except this file; nothing under `backend/` or `web/` changed.

What a reviewer reads first, in this order:
- `e2e/run.ts`, `runIntegration`: the order of the run, the signal handler registered after `start()`, and the `try`/`finally` that stops the service and removes the handler.
- `e2e/run.ts`, `replayStep`: the one step that owns a process, and its `stop`.
- `e2e/run.ts`, `startService`, `answers` and `realShell`: the shell, tested only by the real runs below.
- `package.json`: the two scripts.

## Observed

2026-12-08, macOS, Node.js v24.18.0 (`node -v` printed `v24.18.0`), npm 11.16.0, concurrently 10.1.0, Vite 8.4.1, Google Chrome (installed, headless). Ports 3000 and 5173 had no listener before each check.

The review of this phase returned "fix first" on the run's signal handling. The gate, the signal checks and the interrupt check below were run on the fixed code (06:50 to 06:52Z). The dev, browser and Ctrl-C-on-dev checks were run before the fix (06:32 to 06:36Z). The fix changed only `e2e/run.ts`'s handling of signals after the service is started; `dev`, the port check before the start and the steps are unchanged, so those results stand.

### Gate, twice in a row

At 06:51:42Z, `npm run test:e2e` twice back to back, each followed by `lsof -nP -iTCP:3000 -sTCP:LISTEN`. The output was filtered to the summary lines, the run's own step lines and any `FAIL`. The exit status is npm's own (`${pipestatus[1]}`):

```
before: nothing listens on 3000
===== run 1
ℹ tests 21
ℹ pass 21
ℹ fail 0
ℹ cancelled 0
pass login-unknown-username
pass login-wrong-password
pass me-unknown-token
19 passed, 1 skipped, 0 failed
pass replay
pass login-ayu then me-ayu
pass login-budi then me-budi
pass login-wrong-password
pass login-unknown-username
pass me-empty-token
pass me-unknown-token
7 passed, 0 failed
test:e2e exit=0
-- lsof 3000:
(nothing listens)
===== run 2
ℹ tests 21
ℹ pass 21
ℹ fail 0
ℹ cancelled 0
pass login-unknown-username
pass login-wrong-password
pass me-unknown-token
19 passed, 1 skipped, 0 failed
pass replay
pass login-ayu then me-ayu
pass login-budi then me-budi
pass login-wrong-password
pass login-unknown-username
pass me-empty-token
pass me-unknown-token
7 passed, 0 failed
test:e2e exit=0
-- lsof 3000:
(nothing listens)
5173: nothing listens
```

The first three `pass` lines of each run are lines of the backend's replay that the filter also matched. The 21 unit tests on the final code, `node --test e2e/run.test.ts`:

```
✔ fails at once when port 3000 already answers
✔ fails when the service does not answer within 10 seconds, and stops it
✔ fails at once when the service exits before it answers
✔ runs every step after the first answer and stops the service after the last
✔ a failing or throwing step fails the run, later steps still run, and the service is stopped
✔ fails when port 3000 still answers after the stop
✔ on SIGTERM the run stops the service it started and exits with 143
✔ on SIGINT the run stops the service it started and exits with 130
✔ on SIGHUP the run stops the service it started and exits with 129
✔ on a signal during a step that owns a process, the run stops that step first, then the service, and starts no later step
✔ the replay step runs the backend replay script and fails when it fails
✔ both demo accounts sign in and read their own profile
✔ mutant: a profile of the other account fails the step
✔ mutant: a sign-in that fails fails the step, and no profile is read
✔ mutant: a sign-in and profile read of 3000 ms or more fail the step; 2999 ms passes
✔ wrong credentials and bad tokens are rejected with the codes of login-api@v1
✔ the unknown token is the one of me-unknown-token.json, and the empty token is sent as ""
✔ mutant: a sign-in that answers UNAVAILABLE fails both credential steps
✔ mutant: a profile read that answers a profile for any token fails both token steps
✔ stopping the replay step ends its process
✔ the root package.json has the scripts of D1, concurrently as its only dev dependency, and no workspaces
ℹ tests 21
ℹ pass 21
ℹ fail 0
ℹ cancelled 0
```

Before the review, the gate had passed in the same way with 16 unit tests (06:32:55Z twice, 06:38:23Z once, each exit 0 with nothing on 3000 afterwards). The run alone (`time node e2e/run.ts`, before the steps existed) took 0.53 s for start, first answer and stop.

### A signal to the run's pid alone

At 06:51:27Z, on the final code. `node e2e/run.ts` in the background; as soon as port 3000 listened, the signal went to that pid alone, so none of the run's children got it:

```
===== SIGTERM to the pid of node e2e/run.ts alone (66228; service pid 66268 listening): exit=143
FAIL SIGTERM received: stopping the service
FAIL replay: replay was stopped by SIGTERM
0 passed, 1 failed
-- lsof -nP -iTCP:3000 -sTCP:LISTEN:
(nothing listens)
no backend or replay process left
===== SIGINT to the pid of node e2e/run.ts alone (66355; service pid 66392 listening): exit=130
FAIL SIGINT received: stopping the service
FAIL replay: replay was stopped by SIGTERM
0 passed, 1 failed
-- lsof -nP -iTCP:3000 -sTCP:LISTEN:
(nothing listens)
no backend or replay process left
===== SIGHUP to the pid of node e2e/run.ts alone (66439; service pid 66478 listening): exit=129
FAIL SIGHUP received: stopping the service
FAIL replay: replay was stopped by SIGTERM
0 passed, 1 failed
-- lsof -nP -iTCP:3000 -sTCP:LISTEN:
(nothing listens)
no backend or replay process left
```

"no backend or replay process left" means `pgrep -f "src/main.ts|src/replay-main.ts"` found nothing. The replay line reads `stopped by SIGTERM` in all three cases because the run stops its replay child with SIGTERM, whatever signal the run received. Three earlier versions of the fix were checked the same way: the first in 10 undated runs just before 06:50Z, the second at 06:50:07Z (9 runs) and the third at 06:50:57Z (6 runs). Every run gave the right exit status and left port 3000 free. Their output differed (What went wrong, under Metrics). The first version printed an `EPIPE` trace in 7 of its 10 runs, the second printed misleading `FAIL` lines, and the third printed `replay exited with status null`.

Before the fix the reviewer saw SIGTERM give exit 143 with `node src/main.ts` still listening on port 3000. The new tests were red on the code before the fix (Red steps).

### Interrupting the whole run (Ctrl-C)

At 06:51:27Z, on the final code. `npm run test:e2e` in the background; as soon as port 3000 listened, SIGINT went to every process of the run, which is what a terminal's Ctrl-C sends:

```
  PID COMMAND
66529 npm run test:e2e
66563 sh -c node --test e2e/run.test.ts && node e2e/run.ts
66680 node e2e/run.ts
66691 npm start
66735 node src/main.ts
66750 npm run replay
66794 node src/replay-main.ts
npm run test:e2e exit=130
trace lines: 0
pass login-body-not-json
FAIL replay: replay was stopped by SIGINT
0 passed, 1 failed
-- lsof -nP -iTCP:3000 -sTCP:LISTEN:
(nothing listens)
no run, backend or replay process left
```

Here every process gets SIGINT directly. `main.ts` and the replay end on their own, and the run's handler waits for them and exits 130. "trace lines: 0" counts `EPIPE` and `Node.js v24` in the run's output. The same check before the fix (06:3xZ) also gave exit 130 with port 3000 free; there the run died at once without a handler.

### `npm run dev`, the run against it, the browser, Ctrl-C

`npm run dev` was started in the background with its output in a file under the root (deleted afterwards). Both ports answered after about 1.1 s:

```
node    58982 ...  TCP [::1]:3000 (LISTEN)
node    58982 ...  TCP 127.0.0.1:3000 (LISTEN)
node    59028 ...  TCP [::1]:5173 (LISTEN)
```

`npm run test:e2e` while dev ran, timed from the shell:

```
ℹ duration_ms 368.6375
FAIL port 3000 already answers, so this run would test a service it did not start: stop it (for example `npm run dev`) and run again
test:e2e exit=1, took .682 s
```

The 0.68 s includes the unit tests (0.37 s) and npm's own start, so the refusal comes after the unit tests (third Learning). `node e2e/run.ts` alone refused in 0.14 s against a backend started by hand (`0.142 total`, exit 1). The service of dev was not touched: the browser check below used it.

**Browser check.** The installed Google Chrome in headless mode, driven over the DevTools protocol by a script given to Node.js 24 on stdin (built-in `WebSocket`, no file written, nothing installed; Chrome's profile directory under the root, deleted afterwards). Typing was `Input.insertText` into the focused field, and clicks were real mouse events at the element's centre. The username and password were read from the request body of `login-ayu.json`. Each line is the DOM after the step and the `/api` requests the page made during it:

```
login, as loaded: {"headings":["Sign in"],"inputs":[{"label":"Username","type":"text","value":""},{"label":"Password","type":"password","value":""}],"rows":[],"buttons":[{"text":"Sign in","disabled":true}],"status":"","tokenStored":false} requests: []
home, after Sign in as ayu: {"headings":["Hello, Ayu Lestari"],"inputs":[],"rows":[["Username","ayu"],["Email","ayu@example.com"],["Member since","14 March 2024"]],"buttons":[{"text":"Sign out","disabled":false}],"status":null,"tokenStored":true} requests: ["POST /api/login 200","GET /api/me 200"]
home, after reload: {"headings":["Hello, Ayu Lestari"],"inputs":[],"rows":[["Username","ayu"],["Email","ayu@example.com"],["Member since","14 March 2024"]],"buttons":[{"text":"Sign out","disabled":false}],"status":null,"tokenStored":true} requests: ["GET /api/me 200"]
after Sign out: {"headings":["Sign in"],"inputs":[{"label":"Username","type":"text","value":""},{"label":"Password","type":"password","value":""}],"rows":[],"buttons":[{"text":"Sign in","disabled":true}],"status":"","tokenStored":false} requests: []
console errors and exceptions: []
browser check exit=0
```

This is the check that `hsdd/verify/simple-login.web.3.verification.md` left Outstanding (its steps 4 to 6). `ayu` signs in and Home shows "Hello, Ayu Lestari" with Username `ayu`, Email `ayu@example.com` and Member since `14 March 2024`. A reload keeps Home with the same rows (one profile read, from the token in `sessionStorage`). Sign out returns to Login with empty fields and an empty message line, sends no request, and forgets the token. The check ran with the real backend behind Vite's `/api` proxy, so it can close that item. web.3's doc is not edited here.

**Ctrl-C on dev.** A terminal's Ctrl-C sends SIGINT to every process of the foreground process group. The shell of this environment could not put the background job in its own group: `setopt monitor` is refused in a non-interactive zsh, and the job shared the shell's group. So SIGINT went to each of the eight processes of `npm run dev` at once: `npm run dev`, `concurrently`, the two `sh -c`, `npm start`, `npm exec vite`, `node src/main.ts` and `vite`.

```
dev processes gone after ~200 ms
  PID COMMAND
(none left)
-- after: lsof 3000/5173
(nothing listens)
```

The dev output ended with:

```
[web] cd web && npx vite exited with code SIGINT
--> Sending SIGTERM to other processes..
[backend] cd backend && npm start exited with code SIGINT
```

and `npm run dev` exited 0.

### Vite's port (fifth tree finding, fourth Learning)

At 06:52Z, `npx vite` in `web/`, started and stopped by PID:

```
== A: Vite alone
node    67382 ...  TCP [::1]:5173 (LISTEN)
localhost:5173 -> 200
127.0.0.1:5173 -> connection refused (curl exit 7)
== B: 5173 taken by another program (dual-stack listener), then Vite
Port 5173 is in use, trying another one...
  ➜  Local:   http://localhost:5174/
node    67478 ...  TCP [::1]:5174 (LISTEN)
5173: nothing listens
5174: nothing listens
```

### Sign-in and profile read durations

The run checks the 3-second limit and prints only pass or fail. Measured once with the same client and the fixture credentials, against a backend started by hand:

```
ayu: 39.9 ms, profile ok=true
budi: 22.7 ms, profile ok=true
ayu: 20.3 ms, profile ok=true
budi: 21.8 ms, profile ok=true
```

The first pair includes `fetch`'s first connection. Each sign-in costs one scrypt check on the backend.

### Typecheck

The command under Commands to run printed nothing and exited 0 on the final files. With `--listFiles`, the project files it read were `web/src/types.ts`, `web/src/api.ts`, `e2e/run.ts` and `e2e/run.test.ts`.

### Red steps

| Task | Command | Failing output |
|------|---------|----------------|
| 1 Lifecycle, `test:e2e` | `npm run test:e2e`, then `node --test e2e/run.test.ts` | `npm error enoent Could not read package.json` (exit 254); then `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../e2e/run.ts'` |
| 2 Replay step | `node --test e2e/run.test.ts` | `SyntaxError: The requested module './run.ts' does not provide an export named 'replayStep'` |
| 3 Account steps | same | `... does not provide an export named 'accountSteps'` |
| 4 Rejection steps | same | `... does not provide an export named 'rejectionSteps'` |
| 5 `dev` script | same | 1 failed, 15 passed: `AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal: actual: [ 'test:e2e' ]` |
| Review fix: signal handler | same | 8 failed, 11 passed: the three `on SIG... exits with ...` tests (`- 'signals on'` missing, the signal changed nothing), and the five lifecycle tests whose expected order now holds `signals on` and `signals off` |
| Review fix: stop the running step | `node --test --test-name-pattern='owns a process' e2e/run.test.ts` | `- 'b stopped'` / `+ 'stop'`: the service was stopped and the replay-like step was not |
| Review fix: no later step after a signal | same | `AssertionError: start, signals on, SIGTERM, b stopped, stop, exit 143, step c, stop, signals off` |
| Review fix: replay stop message | `--test-name-pattern='stopping the replay'` | `- 'replay was stopped by SIGTERM'` / `+ 'replay exited with status null'` |

The behaviour the steps check belongs to the shipped phases: simple-login.backend.3's service and simple-login.web.2's client. By constraint 1, a test of it must first fail against a named mutant. These mutants run without changing `backend/` or `web/`, because each is injected in place of the dependency:
- Replay step: the base URL of a service that does not exist (`http://127.0.0.1:9`), so the real `replay` script fails all 19 cases.
- Account and rejection steps: five injected clients, each named in its test: the other account's profile, a sign-in that answers `UNAVAILABLE` (twice, once per step group), a clock at 3000 ms, and a profile for any token. Each made its test's step fail; the fixture client made the same steps pass.

### Named mutants of the run's own code

Each was applied to `e2e/run.ts` with `perl`, run with `node --test e2e/run.test.ts`, and reverted from a copy, and the suite was rerun green afterwards. M1 to M6 were run before the review (16 tests); M7 after it.

| Mutant | Tests that failed |
|--------|-------------------|
| M1 `await service.stop()` removed from the `finally` | 5: the four lifecycle tests that expect `stop` and the post-stop test |
| M2 no port check before the start | `fails at once when port 3000 already answers` |
| M3 no `exited()` check while waiting | `fails at once when the service exits before it answers` |
| M4 `took <= LIMIT_MS` | `... 3000 ms or more fail the step; 2999 ms passes` |
| M5 no port check after the stop | `fails when port 3000 still answers after the stop` |
| M6 `break` after the first failing step | `a failing or throwing step fails the run, later steps still run, ...` |
| M7 the replay step's `stop` does nothing | `stopping the replay step ends its process`: cancelled, `test timed out after 5000ms`, and the mutant run ended in 5 s |

### Design rationale

1. **A pure order, an injected shell.** `runIntegration(shell, steps, out)` holds the run's rules and touches the world only through `Shell`. The rules are: refuse a busy port, start, wait at most 10 s, run every step, stop in a `finally`, check that the port is free, and handle signals. `Shell` has `answers`, `start`, `sleep`, `now`, `onSignals` and `exit`. With a fake clock each rule is tested in about a millisecond, the 10-second timeout and the signal exits included, and the real shell is a short block in `e2e/run.ts`. Rejected: testing the lifecycle only by real runs, which cannot reach "a step throws" or "the service exits before it answers" without changing `backend/`.
2. **Unit tests inside `test:e2e`.** The script is `node --test e2e/run.test.ts && node e2e/run.ts`. D1 fixes two scripts, so a separate `test` script was not an option, and tests that no script runs do not get run. The cost and its three consequences are in the third Learning. The reviewer kept this choice.
3. **`node:test`, not Vitest.** The root may have one dev dependency, `concurrently`. Node 24 ships a test runner that runs `.ts` by type stripping, so the tests need nothing installed at the root.
4. **The readiness probe sends a contract request.** "Port 3000 answers" means that `GET http://localhost:3000/api/me` with no `Authorization` header gets any HTTP answer within 1 s. That request is the one in `me-no-header.json`, and `login-api@v1` defines its 401.
   - So the run does **not** rely on any answer outside the contract's error body, which is the subject of simple-login.backend.3's open amend request (Fastify's 404 for an unknown path, 413 for a large body). A probe of `/` would have relied on that 404.
   - The status is not checked, so another HTTP program on port 3000 also counts as "answers", and the run refuses it. That is the intent: the run would otherwise test a service it did not start.
   - A program on port 3000 that is not HTTP does not answer the probe. The run then starts the backend, the backend exits with `EADDRINUSE`, and the run fails at once through the `exited()` check (M3).
5. **The same probe in three places.** Before the start (refuse), every 100 ms while waiting (at most 10 s, D1), and after the stop. The post-stop check turns the Verification line's "nothing listens on port 3000 after each run" into a failure of the run itself.
6. **Stop by SIGTERM to `npm start`.** npm forwards SIGTERM to its child `node src/main.ts`, and `main.ts` closes Fastify on SIGTERM. I checked the forwarding by hand before planning: node is npm's direct child, with no shell between, and port 3000 was free 1.5 s after the signal. The run waits for npm's `exit` event, which comes after node's. After 5 s without it, the run sends SIGKILL (not exercised, see Outstanding).
7. **Not `detached`, and what a signal reaches.** The service stays in the run's process group.
   - A signal to the whole group, which is what a terminal's Ctrl-C sends, reaches the run, npm, `node src/main.ts` and the replay alike. `main.ts` closes on SIGINT by itself (observed above: exit 130, port free).
   - A signal sent to the run's pid alone (a CI cancel, `timeout`, `kill <pid>`) reaches none of the run's children, detached or not. Before the review fix, such a SIGTERM killed the run and left `node src/main.ts` on port 3000, and every later run then refused the port. The run's own handler (rationale 19) now covers SIGTERM, SIGINT and SIGHUP sent to its pid.
   - SIGKILL cannot be caught, so a SIGKILL of the run still leaves the service running, detached or not (Outstanding).
   - `detached: true` would change nothing for a signal sent to the pid, and it would take the service out of the reach of Ctrl-C. The run would then need its handler even for the group case.
8. **Every step runs, until a signal.** A failed step does not stop the run. Each step prints `pass {name}` or `FAIL {name}: {problems}`, then `{n} passed, {m} failed`, in the same form as the backend's `replay`. A broken service then shows every failing case in one run. A step that throws (a missing fixture file, a client that rejects) is a failed step, not a crashed run, so the `finally` still stops the service. After a signal no later step starts, so the output does not fill with `UNAVAILABLE` failures from a service that is being stopped (rationale 20), and the run's status is 1 when not every step ran.
9. **One step per fixture case.** The step names are the fixture names (`login-wrong-password`, `me-unknown-token`), plus `me-empty-token` for the one case with no fixture, so a failure names the case.
10. **Requests from fixtures only (ADR-003).** Every sign-in uses a fixture's request body, every expected profile is a fixture's response body, and the unknown token is read from `me-unknown-token.json`'s header. The fake client in the tests answers with fixture bodies only. The expected `{ ok: false, code }` values are D1 results of simple-login.web, which the Scope names, not `login-api@v1` payloads.
11. **The client through its factory.** `type ApiClient = ReturnType<typeof createApiClient>`: the run imports only `web/src/api.ts`, the module that D1 of simple-login.web names, and not `web/src/types.ts`. `fetchProfile` and `signIn` are called exactly as the web app calls them.
12. **The 3-second limit is strict.** "Under 3 seconds" means 2999 ms passes and 3000 ms fails (M4). The clock is injected (default `performance.now`), so the limit is tested without waiting.
13. **The empty token.** `fetchProfile("")` sends `authorization: Bearer ` with a trailing space, and `fetch` trims header values, so the wire value is `Bearer`. Both forms are a header of "another form" in the contract, which answers 401 `UNAUTHORIZED`. The step checks only the D1 result, as the Scope says.
14. **The replay step's output.** The step runs `npm run --silent replay` with its stdout piped to a `show` function. The run passes the output through, so the gate shows the replay's per-case lines. The unit test collects it, so the mutant's 19 `FAIL` lines do not appear in the gate's output. `--silent` drops npm's two header lines.
15. **The service's log is discarded.** `npm start`'s stdout (pino request lines, two per request) is ignored and its stderr shown. A start failure (`EADDRINUSE`) is then visible, and the run's output stays readable.
16. **`dev`.** `concurrently --kill-others --names backend,web "cd backend && npm start" "cd web && npx vite"`. The backend starts by its `start` script (backend D1) and the dev server by Vite's own command in `web/` (web D2). Output lines carry the side's name, and either side ending stops the other (observed: SIGINT to vite, then "Sending SIGTERM to other processes").
17. **Root `package.json`.** `"type": "module"`, so `e2e/*.ts` load as ES modules; `"private": true`; and `engines.node >=24`, as in `backend/`. No `workspaces` (Scope). `concurrently` is `^10.1.0`, the version npm installed.
18. **`.gitignore` unchanged.** The run leaves no file: the service's log is not written, and the browser check's files were deleted. `node_modules/` and `package-lock.json` were already there and are kept (second Learning).
19. **The run's signal handler.** `onSignals` registers one handler for SIGTERM, SIGINT and SIGHUP right after `start()`, in the same synchronous turn, so no signal can arrive between the two. The `finally` removes the handler after the service has stopped.
   - On a signal, the handler marks the run as stopping, stops the running step's process (rationale 20), stops the service, and exits with 128 plus the signal number (143, 130, 129), the status a shell reports for a process killed by that signal.
   - Before the start, the run has registered nothing, so a signal ends it at once by Node's default with nothing to clean up.
   - SIGHUP is included because closing a terminal sends it to the foreground job, and an SSH session that drops does the same.
   - Rejected: always running the service as a separate process group and killing the group from the handler. That fixes only the pid case, which the handler already fixes, and it costs rationale 7's Ctrl-C behaviour.
20. **A step may own a process, and the handler stops it first.** The replay step's child has its stdout piped into the run (rationale 14).
    - The first version of the fix stopped only the service. The run then exited while `npm run replay` was still running, and the replay's next `console.log` crashed with `Error: write EPIPE` and a stack trace in the terminal (seen in 7 of that version's 10 signal runs, What went wrong).
    - `Step` therefore has an optional `stop(): Promise<void>`. `replayStep` implements it by sending SIGTERM to its npm child (npm forwards it) and waiting for `close`. The handler awaits it before it stops the service.
    - Steps without a process (the client steps) have no `stop`. Their `fetch` fails as soon as the service is gone, and no later step starts.

## Outstanding

- **A SIGKILL of the run leaves the service on port 3000.** SIGKILL cannot be caught, so no handler runs. A signal sent to the run's pid alone reaches no child (rationale 7), so `npm start` and `node src/main.ts` keep running, and every later `npm run test:e2e` refuses with "port 3000 already answers". A replay child that was running ends by itself once its pipe closes. To find and stop the service:
  ```
  lsof -nP -iTCP:3000 -sTCP:LISTEN                    # the pid of node src/main.ts
  kill -TERM $(lsof -nP -t -iTCP:3000 -sTCP:LISTEN)   # main.ts closes on SIGTERM; npm start then exits
  ```
  Check first that the pid is the backend (`ps -p <pid>` shows `node src/main.ts`), because the command stops whatever listens on port 3000.
- **A person at a real browser.** The Verification line says "a person signs in". The check was done by a headless Chrome over the DevTools protocol, reading the DOM, so it shows what the page holds, not how it looks. To verify: `npm run dev`, open `http://localhost:5173`, sign in as `ayu` / `sunrise-42`, reload, Sign out, press Ctrl-C in the terminal, then run `lsof` on 3000 and 5173.
- **Ctrl-C from a terminal.** SIGINT was sent to each process of `npm run dev` and of `npm run test:e2e`, because this environment's shell could not give the background job its own process group. That is what a terminal sends, process by process, but no key was pressed in a real terminal. The same steps as the item above verify it.
- **The SIGKILL fallback of the stop** (5 s after SIGTERM without `exit`) was never exercised, because it needs a service that ignores SIGTERM. If it fires, it kills `npm start` only. `node src/main.ts` would be orphaned and keep port 3000, and the post-stop check would then fail the run with `port 3000 still answers`, so the failure is reported, not hidden.
- **The expired-session case** is not run, by integration D2. `backend`'s `test` (`me-expired-token` in its contract replay) and `web`'s `check` cover AC-2.3.
- **For simple-login.web.3's Outstanding item** (the browser check with the running backend): verified here, see Observed. The reviewer of web.3 can close it with this doc as evidence.
- **For simple-login.backend.3's amend request** on `login-api@v1`: this phase does not rely on any answer outside the contract's error body (rationale 4). backend.3's Outstanding item that "the integration run has not called `start` and `replay`" is done by this phase: every run above called both by their npm scripts.

## Learnings

- The run in `e2e/*.ts` runs by Node's type stripping and no script typechecks it. Integration D1 allows `concurrently` as the root's only dev dependency, so the root cannot have `typescript`. This phase typechecked once with `web/`'s TypeScript (command above, exit 0), and no script repeats that check. Options:
  - Allow `typescript` and `@types/node` at the root with a `typecheck` script. This changes D1's "only dev dependency".
  - Add `e2e/` to the `include` of `web/tsconfig.json`, so that `web`'s `check` covers it. This changes a node that does not own `e2e/`.

  dropped (adding a typecheck to the root needs a second dev dependency, which D1 does not allow; a change of D1 is the owner's)
- No lockfile is tracked, on purpose. The root `.gitignore` line `package-lock.json` has no slash, so it ignores the lockfiles of the root, `backend/` and `web/` alike (`git check-ignore -v` names that line for both packages, and `git ls-files` lists no lockfile). The line stays. The repository that publishes this tree has a pre-commit check that rejects these lockfiles, because an integrity hash in them matches a guarded word, and that check is not to be bypassed. The costs:
  - Installs float within the ranges of the three `package.json` files (for example `typescript ^7`, `vitest ^5`, `concurrently ^10`), so two fresh clones can resolve different versions.
  - `npm ci` fails in a fresh clone, so the setup is `npm install` at the root, in `backend/` and in `web/` (Commands to run).
  - `simple-login.backend.2.verification.md` and `simple-login.backend.3.verification.md` both give `cd backend && npm ci` as their setup. Their own reviewers need to correct it to `npm install`. This phase does not edit them.

  dropped (the publishing repository's pre-commit check rejects these lockfiles, because an integrity hash matches a guarded word, and the check is not bypassed; the cost, installs that float within the ranges and `npm install` in place of `npm ci`, is accepted)
- Integration D1 says that `test:e2e` "runs the integration run". This phase runs the run's own unit tests first in the same script (rationale 2), and the reviewer kept that. It has three consequences:
  - Under `npm run dev`, the refusal ("port 3000 already answers") comes after the unit tests, not at once: 0.68 s in all, of which the unit tests take about 0.4 s.
  - The gate depends on nothing listening on 127.0.0.1:9. The replay-step test uses that address as the service that does not exist. A listener there would make the replay reach it, and the test's expected `fetch failed` output would not appear.
  - In a fresh clone without `cd backend && npm install`, the gate fails in the unit tests and not on a message from the run. The replay-step test runs the real `npm run replay`, whose import chain (`replay-main.ts`, `replay.ts`, `schema.ts`) reaches `import { Ajv } from "ajv"`. That import fails with a module-not-found error, the test's assertions fail, and `&&` never starts the run. This was derived from the import chain and not reproduced in a fresh clone.

  dropped (accepted as built: the gate still runs the integration run, and the three consequences are recorded in this Learning)
- Tree finding for simple-login.web: `web/vite.config.ts` sets `port: 5173` without `strictPort: true`. Both effects were seen with Vite 8.4.1 (Observed, Vite's port):
  - If 5173 is taken, Vite prints "Port 5173 is in use, trying another one..." and serves on 5174, and `npm run dev` keeps running. The Verification line's "at http://localhost:5173" then no longer means what it says, and a person may reach the other program on 5173.
  - Vite binds `[::1]` only, so `http://localhost:5173/` answers 200 while `http://127.0.0.1:5173/` is refused.

  The smallest fix is `strictPort: true` in `web/vite.config.ts`, as an appended phase of simple-login.web. Vite then exits when 5173 is taken, and `concurrently --kill-others` stops the backend with it. The `[::1]` binding needs no change as long as every document names `localhost`. This phase does not edit `web/`. dropped (not done in this run; if the owner wants it, it is an appended phase of simple-login.web that sets `strictPort: true` in `web/vite.config.ts`)
- Nothing a newcomer reads first gives the three installs. The repository has no README and no setup script; the only place they are written is this doc's Commands to run. From a fresh clone on Node.js 24:
  ```
  npm install
  (cd backend && npm install)
  (cd web && npm install)
  npm run test:e2e
  npm run dev
  ```
  `npm run test:e2e` alone needs only `backend/` installed. The run starts the backend and its replay (Fastify, `ajv`), and imports `web/src/api.ts`, whose only import is a type that Node strips, so it needs nothing from `web/node_modules` or from the root's `concurrently`. `npm run dev` needs all three: `concurrently` at the root, Vite in `web/` and Fastify in `backend/`. These needs were derived from the imports and scripts, not reproduced in a fresh clone. dropped (not done in this run; if the owner wants it, it is a README or setup script owned by the root node or by an appended phase; until then this doc is the only place that gives the three installs)

## Metrics

- Tasks: 6 (5 test-first, 1 doc), and one review fix to Tasks 1 and 2.
- Tests: 21, all new, in `e2e/run.test.ts`: 16 before the review, 5 added by the fix.
- Lines (`wc -l`): source 303 (`e2e/run.ts` 287, `package.json` 16), test 312 (`e2e/run.test.ts`). Process artifacts: the plan and this doc.
- Gate failures before green: 0. Red runs: 9 (5 for the tasks, 4 for the review fix). Mutants: 7 of the run's own code, all killed; 6 injected dependency mutants (5 clients, 1 base URL), each failing its step.
- Escaped defect, found by the review: a signal to the run's pid alone orphaned the backend on port 3000 (rationale 7, fixed by rationales 19 and 20).
- What went wrong:
  - The first "twice in a row" pair printed grep's exit status, not npm's: zsh has `pipestatus`, not `PIPESTATUS`. The pair was rerun with `${pipestatus[1]}`, and every status recorded above is npm's.
  - `pkill -f '^npm start$'` was refused by this environment's command check, because it could match processes this run did not start. Every later stop used the PID of a process the check itself started.
  - The first Ctrl-C attempt on dev sent SIGINT to a process group that did not exist. `setopt monitor` is refused in a non-interactive zsh, so `npm run dev` shared the shell's group, and the shell waited on dev until the command was moved to the background. `ps -g` showed that the group also held the calling shell, so SIGINT went to the eight dev processes by PID instead.
  - The first interrupt of `test:e2e` did not split a PID list (zsh does not split words in `$var`), so no signal was sent and the run finished with exit 0. It was rerun under `bash`.
  - Review fix, first version (handler stops the service only): 7 of 10 signal runs printed `Error: write EPIPE` from `replay-main.ts` (2 of the first 3, then 5 of 6 in a rerun to reproduce it, and 0 of 1 single run). The replay child outlived the run and wrote into the run's closed pipe. Found by printing the full output of each run, and fixed by `Step.stop` (rationale 20).
  - Review fix, second version: once the handler had stopped the replay, the next steps started against the stopping service and printed misleading `FAIL ... UNAVAILABLE` lines. Fixed by starting no step after a signal, test-first.
  - Mutant M7 first hung instead of failing: after the test's 5-second timeout, the unstopped replay was still waiting on the silent server (undici's default header timeout is 300 s), so the test process could not exit. The stuck replay was stopped by PID, and the test gained a `t.after` cleanup that closes the server. The mutant was then rerun: cancelled after 5 s, nothing left.
- Agent and review wall-clock, tokens: not reported by the harness.

## Sign-off
- Reviewer / date: Claude for the owner (delegated), 2026-12-08
- Review tier applied: full-review; a second agent read the whole diff before the commit; its findings were applied by the builder
- Disposition of each Outstanding item:
  - A SIGKILL of the run leaves the service on port 3000: waived (a SIGKILL cannot be handled; the doc gives the command that finds and stops the service)
  - A person at a real browser: waived (the page's DOM was read in the installed Chrome, and the commands are in the doc for a person to repeat)
  - Ctrl-C from a terminal: waived (the signals were sent to each process as a terminal does, and the commands are in the doc for a person to repeat)
  - The SIGKILL fallback of the stop never exercised: waived (it needs a service that ignores SIGTERM, which the backend does not; if it fires, the post-stop check fails the run with `port 3000 still answers`, so the failure is reported, not hidden)
  - The expired-session case not run: waived (integration D2 leaves it out of the run; AC-2.3 is covered by `me-expired-token` in `backend/test/contract.test.ts` and by `web`'s `check`, both of which passed in the gate run of 2026-12-08)
  - For simple-login.web.3's Outstanding item: verified (this doc's Observed, paragraph "Browser check"; the Sign-off of simple-login.web.3 closes its item with it)
  - For simple-login.backend.3's amend request and its integration item: verified (rationale 4: the readiness probe sends the request of `me-no-header.json`, which the contract defines; every run called `npm start` and `npm run replay`, and the gate run of 2026-12-08 printed `pass replay` and `7 passed, 0 failed`)
- Disposition of each Learning:
  - No script typechecks `e2e/*.ts`: dropped (adding a typecheck to the root needs a second dev dependency, which D1 does not allow; a change of D1 is the owner's)
  - No lockfile is tracked: dropped (the publishing repository's pre-commit check rejects these lockfiles, because an integrity hash matches a guarded word, and the check is not bypassed; the cost, installs that float within the ranges and `npm install` in place of `npm ci`, is accepted)
  - `test:e2e` runs the run's unit tests first: dropped (accepted as built: the gate still runs the integration run, and the three consequences are recorded in this Learning)
  - Vite's port without `strictPort`: dropped (not done in this run; if the owner wants it, it is an appended phase of simple-login.web that sets `strictPort: true` in `web/vite.config.ts`)
  - No README gives the three installs: dropped (not done in this run; if the owner wants it, it is a README or setup script owned by the root node or by an appended phase; until then this doc is the only place that gives the three installs)
