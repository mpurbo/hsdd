# simple-login.integration: Integration

- **Kind:** leaf-parent
- **Purpose:** Prove that the real service and the real web app work together for the sign-in, profile and sign-out flows.
- **Team:** frontend developer
- **Owns:** the replay of the `login-api@v1` example payloads against the running service, the runs of the web app's API client against the running service, the check of the 3-second target, the root `package.json` with the scripts that run both packages
- **Does not own:** fixes inside `backend/` or `web/`, the content of `login-api@v1`, the screens, a deployment
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [`hsdd/context/prd-simple-login.md` (User stories, Demo accounts, Success), `hsdd/context/rfc-simple-login.md` (§1, §2, §7, §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** The test scripts can be written against the example payloads of `login-api@v1` before the service exists. A test counts as passed only when it runs against the real service and the real API client of the web app.

## Overview

This node starts after `simple-login.backend` and `simple-login.web` have
shipped. Each of those two nodes tests itself against the example payloads of
the contract `login-api@v1` (`hsdd/contract/login-api.md`, not written yet).
This node checks what those tests cannot show: that the running service and
the web app's API client agree with each other.

- Start the real service and send each example request of `login-api@v1` to
  it. Each real response must match its example payload.
- Run the web app's API client against the real service for each flow: sign
  in with a demo account, a wrong password, an empty field, the profile
  request, a request with an expired token (RFC §7).
- Test the expired token with a test clock, which `simple-login.backend`
  provides. Do not wait 30 minutes.
- Measure the time for a sign-in followed by the profile request. See D2 in
  the Decisions section below.
- Add the scripts to the root `package.json` that run both packages and
  their tests (RFC §8).
- If a test fails because of the service or the web app, the fix belongs to
  the node that owns that package. This node changes no code in `backend/`
  or `web/`.

The phases of this node get the review level `full-review` by default.

## Decisions

An entry marked "owner proxy" was decided while this spec was written, without
the owner, because the sources do not answer it. The owner should confirm or
change it.

- **D1. No test drives a browser.** End to end means the web app's API
  client against the real service (RFC §7). The tests of `simple-login.web`
  cover what the screens do.
- **D2. How the 3-second target is checked (owner proxy, 2026-12-07).** The
  PRD says that a demo user reaches Home in under 3 seconds after pressing
  Sign in. This node measures the sign-in request plus the profile request,
  sent by the API client to the real service on a developer laptop. The total
  must stay under 3 seconds. The time that the browser needs to draw the
  screen is not measured.
- **D3. Where the tests live and how the packages are run (owner proxy,
  2026-12-07, decided while the phase plan was written).**
  - The tests of this node live in a new directory, `integration/`, in the
    root of the repository. RFC §8 names only `backend/`, `web/` and the
    root `package.json`, and this node changes no file in `backend/` or
    `web/`.
  - `integration/` has no `package.json` of its own. Its test tools are
    development dependencies of the root `package.json`.
  - The root package uses npm. It is not an npm workspace, because a
    workspace changes how `backend/` and `web/` are installed, and those two
    packages belong to other nodes. Each root script calls a package with
    `npm --prefix`.
  - The tests import the service and the API client from the source files
    in `backend/` and `web/`. They do not copy code.
- **D4. What "the running service" means in a test (owner proxy,
  2026-12-07, decided while the phase plan was written).**
  - A test starts the service of `backend/` inside the test process. The
    service listens on a free port of `127.0.0.1`, and the test calls it
    over HTTP.
  - A test that needs fixed values or an expired session starts the service
    with a test clock and a test random source. The check of the 3-second
    target starts the service with the real clock and the real random
    source.
  - No test starts a second process, and no test uses port 3000. So the
    tests can run while the `dev` script runs.
  - The tests do not cover the start command of `backend/` and the `/api`
    proxy of the Vite dev server. A person checks both in the browser. The
    Verification line of phase `simple-login.integration.3` describes this
    check.

## Phase Plan

**Default gate:** `npm run setup && npm run typecheck && npm test`

| Phase | Name | Tier | Size | Depends on |
|-------|------|------|------|------------|
| simple-login.integration.1 | Root package and test rig | gate-only | ~8 files (~240 lines), <= 7 tasks | none |
| simple-login.integration.2 | Contract checks against the running service | spot-check | ~2 files (~170 lines), <= 5 tasks | simple-login.integration.1 |
| simple-login.integration.3 | API client flows and the 3-second check | full-review | ~2 files (~240 lines), <= 8 tasks | simple-login.integration.1 |

This plan follows the ordering policy `interfaces-first` of
`hsdd/conventions.md`.

- The default gate runs the tests of `backend/` and `web/` too. Phase
  `simple-login.integration.1` creates the three root scripts that the gate
  calls.
- The Overview above sets `full-review` as the default review level. Two
  phases have a lower level:
  - Phase `simple-login.integration.1` is `gate-only`, because it holds
    scripts, settings and test helpers only.
  - Phase `simple-login.integration.2` is `spot-check`, because the contract
    `login-api@v1` (`hsdd/contract/login-api.md`) fixes every request, every
    expected response and the steps of the replay.

### simple-login.integration.1: Root package and test rig

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the root `package.json`. It is private, it is not an npm workspace, and it requires Node.js 24 or later. See D3 in the Decisions section above.
  - Add Vitest, TypeScript, `@types/node` and `concurrently` as development dependencies of the root `package.json`, and commit the root `package-lock.json`. Use the same major versions of Vitest and TypeScript as `backend/package.json`.
  - Add the script `setup`. It installs the dependencies of the root package, of `backend/` and of `web/` from their lock files: `npm ci`, then `npm --prefix backend ci`, then `npm --prefix web ci`.
  - Add the script `dev`. It starts the service of `backend/` and the Vite dev server of `web/` with one command. It shows the output of both programs with the name of the program in front of each line. It stops both programs when one of them stops or when the user presses Ctrl+C.
  - Add the scripts `test:integration` and `typecheck:integration`. `test:integration` runs Vitest once over `integration/`. `typecheck:integration` runs `tsc --noEmit` with `integration/tsconfig.json`.
  - Add the scripts `test` and `typecheck`. `test` runs the tests of `backend/`, then the tests of `web/`, then `test:integration`, and it stops at the first failure. `typecheck` runs the type check of `backend/`, then the type check of `web/`, then `typecheck:integration`.
  - Call the scripts of `backend/` and `web/` by the names that their own `package.json` files give them. Do not add, rename or change a script in those two files.
  - Create `integration/tsconfig.json` and `integration/vitest.config.ts`. The tests run in the Node.js environment of Vitest, not in jsdom. The type check also reads the source files that the tests import from `backend/` and `web/`, so the compiler options must accept the source files of both packages.
  - Add `integration/support/service.ts` with a function that starts the service. It imports the function of `backend/` that creates the service with a clock and a random source. The service listens on a free port of `127.0.0.1`. The function returns the address `http://127.0.0.1:{port}`, a function that sets the time of the test clock, a function that sets the 32 bytes that the random source returns next, and a function that stops the service. When the caller asks for no test clock, the service runs with the real clock and the real random source. See D4 in the Decisions section above.
  - Add `integration/support/cases.ts` with a function that reads the example files of `login-api@v1` (`hsdd/contract/login-api.md`) from `hsdd/contract/fixture/login-api/`. It returns all cases, and it returns one case by its `case` name. It reads the files where they are and keeps no copy of them (ADR-002, `hsdd/adr/002-shared-example-payloads.md`).
  - Add `integration/support/client.ts` with a function that returns the API client of `web/`, aimed at the address of a started service. If the client accepts a base address or a `fetch` function, pass it. If it accepts neither, the helper replaces the global `fetch` during the test with a function that puts the address in front of a path that starts with `/api`.
  - Add `integration/rig.test.ts` with one test for each helper. The service starts, answers `GET /api/me` without a header with the status 401, and stops. The case reader returns the 12 example files that `login-api@v1` lists. The API client signs in as `ayu` with the password `sunrise-42` against a started service and gets a token.
  - Change no file in `backend/` or `web/`. If a helper cannot be written without such a change, stop and tell the owner of that package what is missing.
- **Size estimate:** ~8 files (~240 lines), <= 7 OpenSpec tasks
- **Gate:** node default
- **Verification:** `npm run dev` starts both programs, and Ctrl+C stops both. While it runs, a request to `http://localhost:5173/api/me` gets the status 401 from the service, so the `/api` proxy reaches port 3000 (ADR-003, `hsdd/adr/003-one-repository-one-origin.md`). `npm test` shows the tests of `backend/`, of `web/` and of `integration/`, in this order.
- **Review tier:** gate-only
- **Dependencies:** No phase of this node. Across nodes, `simple-login.backend` has shipped the service of `login-api@v1` with a way to start it with a test clock and a test random source, and `simple-login.web` has shipped its API client.

### simple-login.integration.2: Contract checks against the running service

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002]
- **Scope:**
  - Add `integration/support/replay.ts` with a function that replays one case against a started service. It follows the four steps under "To replay one case against the service" in the Validation section of `login-api@v1` (`hsdd/contract/login-api.md`). It sends each request with `fetch` to the address of the started service, with the `method`, the `path`, the `headers` and the `body` of the example file.
  - Add `integration/contract.test.ts`. It replays every example file in `hsdd/contract/fixture/login-api/`, with one test per file and the `case` name in the title of the test. Each test starts a new service with the test clock from `integration/support/service.ts` and stops it at the end. The test finds the files by reading the directory, and it fails when the directory holds fewer than 12 files.
  - Compare each real response with the `response` of the example file. The status must be equal. The body must be equal as JSON, and the order of the fields does not matter. The `Content-Type` header of the real response must start with `application/json`.
  - Add a test for the guarantee G5 of `login-api@v1`, which has no example file. On one service, send the request of `login.success.ayu` with the clock and the token bytes of that file. Send the same request again with the clock and the token bytes of `login.success.budi`. Set the clock to `2026-01-01T00:10:00.000Z` and send `GET /api/me` once with each of the two tokens. Both answers must have the status 200 and the body of the `response` of `me.success.ayu`.
  - Add a test for the guarantee G7 of `login-api@v1`, which has no example file. Replay `login.success.ayu` on one service and stop that service. Start a new service with the clock at `2026-01-01T00:10:00.000Z` and send the request of `me.success.ayu`. The answer must have the status and the body of the `response` of `me.unauthorized.unknown-token`.
  - Take every request and every expected response from the example files. Write no other test data for the API (ADR-002, `hsdd/adr/002-shared-example-payloads.md`).
  - Change no file in `backend/` or `web/`, and change no example file. If a real response differs from its example file, give the case name, the expected response and the real response to the owner of `simple-login.backend`.
- **Size estimate:** ~2 files (~170 lines), <= 5 OpenSpec tasks
- **Gate:** node default
- **Verification:** The test output names all 12 cases and the two guarantee tests, and all pass. When a person changes one value in an example file by hand, for example the `email` in `me.success.ayu.json`, the test of that case fails and shows both values. The person then undoes the change.
- **Review tier:** spot-check
- **Dependencies:** `simple-login.integration.1` for the three root scripts of the gate, `integration/support/service.ts` and `integration/support/cases.ts`.

### simple-login.integration.3: API client flows and the 3-second check

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-003]
- **Scope:**
  - Add `integration/flows.test.ts`. Every call in it goes through the API client of `web/` from `integration/support/client.ts` to a service from `integration/support/service.ts` that runs with the test clock. No test stubs `fetch`, no test builds a request itself, and no test drives a browser. See D1 in the Decisions section above.
  - Check each failed call by the result that the API client gives for the error `code`. Do not check the `message` text of the error, because the web app does not use it.
  - Test the sign-in of each demo account with the test clock at `2026-01-01T00:00:00.000Z`: `ayu` with the password `sunrise-42`, and `budi` with the password `harbor-17`. The client reports a successful sign-in with a token of 43 characters (AC-1.1 of the PRD, `hsdd/context/prd-simple-login.md`).
  - Test a wrong password, `ayu` with `wrong-password`, and an unknown username, `nobody` with `sunrise-42`. The client gives the result for `INVALID_CREDENTIALS` both times. The two results are equal, so nothing shows which of the two values was wrong (AC-1.2).
  - Test a sign-in with an empty username and a sign-in with an empty password. The client gives the result for `VALIDATION_FAILED`. If the client refuses an empty field itself and sends no request, check that refusal and say so in the title of the test (AC-1.3).
  - Test the profile of each demo account. After the sign-in, the profile call returns the five values of the account's row in the account table of `login-api@v1` (`hsdd/contract/login-api.md`) (AC-2.1).
  - Test the end of a session. Sign in as `ayu` with the test clock at `2026-01-01T00:00:00.000Z`. The profile call succeeds at `00:10:00.000` and at `00:29:59.999`. At `00:30:00.000` the client gives the result for `UNAUTHORIZED`. Move the test clock between the calls and do not wait (AC-2.3).
  - Test a sign out that is followed by a new sign-in. The API has no request for sign out, so the test drops the first token and signs in again as the same account (ADR-001, `hsdd/adr/001-session-model.md`). The client returns a token that differs from the first token, and the profile call with the new token succeeds (AC-3.1, then AC-1.1).
  - Add `integration/timing.test.ts` for the 3-second target. Start the service with the real clock and the real random source. For each demo account, measure with `performance.now()` the time from the start of the sign-in call of the API client to the end of the profile call that follows it. Each time must be under 3000 ms. The run of `ayu` is the first sign-in after the service starts, and it counts. Print both times in the test output. See D2 in the Decisions section above.
  - Change no file in `backend/` or `web/`. If a flow fails because the service or the API client is wrong, give the failing flow and the real result to the owner of that package.
- **Size estimate:** ~2 files (~240 lines), <= 8 OpenSpec tasks
- **Gate:** node default
- **Verification:** The test output names each flow with its acceptance criterion and prints the two measured times, both far below 3000 ms. Then a person runs `npm run dev`, opens `http://localhost:5173` and signs in as `ayu` with `sunrise-42`: Home shows "Hello, Ayu Lestari" with her details in under 3 seconds, a reload keeps Home, and Sign out shows Login. A sign-in with a wrong password shows "Incorrect username or password." This is the only check of the start command of `backend/` and of the `/api` proxy (D4 in the Decisions section above).
- **Review tier:** full-review
- **Dependencies:** `simple-login.integration.1` for the three root scripts of the gate, the `dev` script, `integration/support/service.ts` and `integration/support/client.ts`.

## Phase Dependency Graph

An arrow points from a phase to a phase that needs it. A dashed arrow comes
from another node, which must have shipped before phase
`simple-login.integration.1` starts.

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    B["simple-login.backend<br/>produces login-api@v1"]
    W["simple-login.web<br/>ships the API client"]
    P1["simple-login.integration.1<br/>Root package and test rig"]
    P2["simple-login.integration.2<br/>Contract checks"]
    P3["simple-login.integration.3<br/>Client flows and 3-second check"]

    P1 --> P2
    P1 --> P3
    B -. "the service of login-api@v1,<br/>with a test clock" .-> P1
    W -. "the API client" .-> P1

    style B fill:#fef3c7,stroke:#d97706,color:#1e293b
    style W fill:#fef3c7,stroke:#d97706,color:#1e293b
    style P1 fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style P2 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style P3 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
```

## Governance updates (pending reconcile)

> Emitted by hsdd-phase-plan on 2026-12-07. Drained by hsdd-reconcile;
> do not apply by hand.

> Reconciled 2026-12-07 by hsdd-reconcile. Drained entries are in git history.
