# simple-login.integration: Integration

- **Kind:** leaf-parent
- **Purpose:** Proves that the real backend and the API client of the web app work together.
- **Team:** frontend developer
- **Owns:** end-to-end tests, replay of the `login-api@v1` fixtures against the real backend, the 3-second check, root `package.json`
- **Does not own:** backend internals, screens, the fixtures
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Sources:** [`hsdd/context/prd-simple-login.md` (User stories, Demo accounts, Success), `hsdd/context/rfc-simple-login.md` (§1, §7, §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** None. This node starts the real backend and runs the real API client of `web/` against it, so it starts after `simple-login.backend` and `simple-login.web` ship.

## Overview

- **Stories:** US-1 and US-2 end to end, for each demo account (PRD, Demo
  accounts).
- **Checks:**
  - Replay every fixture of `login-api@v1` against the real backend. The
    fixtures are the example payloads of ADR-002.
  - Run the API client of `web/` against the real backend: sign in, read the
    profile, sign in with a wrong password, and read the profile with an
    unknown session token. The session token is the string that
    `POST /api/login` returns.
  - Send one request through the Vite dev proxy (ADR-003).
  - Measure the time limit of the PRD (D2).
- **Limits:**
  - This node tests no screen. `simple-login.web` tests the screens.
  - `simple-login.backend` tests expiry by time, because that test needs an
    injected clock.

### References

- US-1, US-2, PRD sections by name: `hsdd/context/prd-simple-login.md`.
- RFC §1, §7, §8: `hsdd/context/rfc-simple-login.md`.
- D1, D2: the Decisions section of this document.
- ADR-002, ADR-003: `hsdd/adr/`.
- `login-api@v1`: `hsdd/contract/login-api.md`.
- `simple-login.backend`, `simple-login.web`: `hsdd/spec/`, one file per
  node id.
- `simple-login.integration.1`, `simple-login.integration.2`: the Phase Plan
  section of this document.
- Fixture names such as `me-no-header`: `hsdd/contract/fixture/login-api/`,
  one file per name.

## Decisions

- **D1 (owner proxy):** This node owns the root `package.json`, whose
  scripts run both packages (RFC §8). `backend/` and `web/` each have their
  own `package.json` and need no root script before this node starts.
- **D2 (owner proxy):** The 3-second success criterion is measured through
  the API client on a developer laptop: from the start of `POST /api/login`
  to the end of the `GET /api/me` that follows it. No browser timing is
  taken.

## Phase Plan

**Default gate:** `npm test && npm run test:e2e`

| Phase | Name | Tier | Size | Depends on |
|-------|------|------|------|------------|
| simple-login.integration.1 | Root scripts and test setup | gate-only | ~130 lines, <= 4 tasks | `simple-login.backend`, `simple-login.web` |
| simple-login.integration.2 | End-to-end checks | full-review | ~300 lines, <= 7 tasks | `simple-login.integration.1`, `simple-login.web` |

Ordering policy: `interfaces-first`.

### simple-login.integration.1: Root scripts and test setup

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the root `package.json` with three npm scripts (D1): `dev` starts the backend and the Vite dev server of `web/`, `test` runs the tests of `backend/` and of `web/`, and `test:e2e` runs the tests of `e2e/`. The root is not an npm workspace, and its scripts change no file of `backend/` or `web/`.
  - Create the `e2e/` directory, which holds the tests of this node, with a Vitest configuration that runs them under Node.js.
  - Add a test helper that starts the real backend as a separate program on port 3000, waits until the backend answers, and stops it when the tests end. If port 3000 is busy, the helper fails with a message that names the port.
  - Add a first test that sends `GET /api/me` without an `Authorization` header to the backend and expects the response of the fixture `me-no-header`.
- **Size estimate:** ~5 files (~130 lines), <= 4 OpenSpec tasks
- **Gate:** node default
- **Verification:** The root `dev` script serves the Login screen at
  `http://localhost:5173`, and a sign in as `ayu` reaches the Home screen.
  After the end-to-end tests end, nothing listens on port 3000.
- **Review tier:** gate-only
- **Dependencies:** `simple-login.backend` and `simple-login.web`, both
  shipped: the backend that serves `login-api@v1`, and the package scripts
  that the root scripts call.

### simple-login.integration.2: End-to-end checks

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Replay every fixture of `login-api@v1` except `me-expired-token` against the real backend, by the rule "Replay against a running backend" of the contract. Where a fixture has `given.session`, the test signs in with the password of that demo account: `sunrise-42` for `ayu`, `harbor-17` for `budi`.
  - Run the API client of `web/` under Node.js against the real backend for each demo account: sign in, read the profile, and expect the profile body of the fixture `me-success-ayu` or `me-success-budi`. The tests import the module, change no file of `web/`, and send a path without a host (`/api/login`) to `http://localhost:3000`.
  - Run the API client with the request of the fixture `login-wrong-password` and with the session token of the fixture `me-unknown-token`, and expect the result that the API client gives for `INVALID_CREDENTIALS` and for `UNAUTHORIZED`.
  - Measure the time that D2 defines for each demo account, print it, and fail the test if it is 3 seconds or more.
  - Add a test helper that starts and stops the Vite dev server of `web/` on port 5173. With both programs running, send the request of the fixture `login-success` to `http://localhost:5173` and expect status 200 with a body that matches `#/definitions/session` of the schema.
- **Size estimate:** ~6 files (~300 lines), <= 7 OpenSpec tasks
- **Gate:** node default
- **Verification:** The test output names each replayed fixture and prints
  the time measured for each demo account. The times are well under 3
  seconds.
- **Review tier:** full-review
- **Dependencies:** `simple-login.integration.1`: the `e2e/` directory and
  the helper that starts the backend. `simple-login.web`, shipped: the API
  client module and the `/api` proxy of the Vite dev server.

## Phase Dependency Graph

A dashed arrow is a dependency on another node.

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    B["simple-login.backend<br/>serves login-api@v1"]
    W["simple-login.web<br/>API client, dev proxy"]
    P1["simple-login.integration.1<br/>Root scripts and test setup"]
    P2["simple-login.integration.2<br/>End-to-end checks"]

    B -. "login-api@v1" .-> P1
    W -. "package scripts" .-> P1
    P1 --> P2
    W -. "API client, /api proxy" .-> P2

    style B fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style W fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style P2 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
```

## Governance updates (pending reconcile)

> Reconciled 2026-12-07 by hsdd-reconcile. Drained entries are in git history.
