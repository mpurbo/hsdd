# simple-login.backend: Backend Service

- **Kind:** leaf-parent
- **Purpose:** Checks a username and password, issues a session token, and returns the profile of the signed-in user over HTTP.
- **Team:** backend
- **Owns:** the `backend/` package, the two endpoints, the built-in demo accounts, password hashing, the session store
- **Does not own:** the screens, where the browser keeps the session token, the dev proxy
- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [hsdd/context/prd-simple-login.md (User stories, Demo accounts, Scope), hsdd/context/rfc-simple-login.md (§1 to §5, §7 to §9)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** The tests compare the backend's real responses with the example payloads of `login-api@v1` (ADR-003). They need no web app and no browser.

## Overview

- **Accounts:** Two built-in demo accounts, held in memory (D5).
- **Sessions:** A session links a session token to one account and an
  expiry time. The session token is the random string that
  `POST /api/login` returns. The backend creates a session at each
  successful sign-in and looks the session up on each `GET /api/me`
  (ADR-001).
- **Limits:** A restart of the backend removes every session, and every
  user must sign in again.

## Decisions

- **D1: Stack.** TypeScript on Node.js 24, Fastify 5, Vitest. Node.js 24
  runs TypeScript files directly, so the backend starts without a build
  step. `tsc --noEmit` checks the types (RFC §5).
- **D2: Passwords.**
  - Each demo account stores a `scrypt` hash of its password with its own
    salt. `scrypt` comes from Node's built-in `crypto` and needs no native
    package.
  - The backend compares two hashes with `timingSafeEqual`.
  - If the username is unknown, the backend still runs one `scrypt`
    comparison against a dummy hash. The response time then does not show
    whether the user exists (AC-1.2, RFC §4).
- **D3: Tests.** The tests call the backend through Fastify's
  `app.inject()`, which opens no port. The clock and the random source are
  injected, so a test moves the clock past the expiry time and does not
  wait (RFC §7).
- **D4: Logging.** The backend never writes a password or a session token
  to a log (RFC §9).
- **D5: Demo accounts.** The backend has exactly these accounts (PRD, Demo
  accounts). The table shows each password in plain text. The backend
  stores only its hash (D2).

  | Username | Password | Display name | Email | Member since |
  |----------|----------|--------------|-------|--------------|
  | ayu | `sunrise-42` | Ayu Lestari | ayu@example.com | 2024-03-14 |
  | budi | `harbor-17` | Budi Santoso | budi@example.com | 2025-01-09 |

## Phase Plan

**Default gate:** `npm --prefix backend run typecheck && npm --prefix backend test`

| Phase | Name | Tier | Size | Depends on |
|-------|------|------|------|------------|
| simple-login.backend.1 | Package, types and payload reader | gate-only | ~160 lines, ≤5 tasks | none |
| simple-login.backend.2 | Accounts and sessions | full-review | ~260 lines, ≤6 tasks | simple-login.backend.1 |
| simple-login.backend.3 | Endpoints and contract replay | full-review | ~280 lines, ≤7 tasks | simple-login.backend.2 |

- **Ordering policy:** interfaces-first.

### simple-login.backend.1: Package, types and payload reader

- **Consumes:** none
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the `backend/` npm package with the stack of D1 and the scripts `typecheck` (`tsc --noEmit`) and `test` (`vitest run`).
  - Define the TypeScript types of the four bodies of `login-api@v1`: `loginRequest`, `loginResult`, `profile` and `error`.
  - Define the types that simple-login.backend.2 implements. `checkPassword(username, password)` and `findSession(token)` return an account or nothing, and `createSession(account)` returns a session token with its expiry time.
  - Add `buildApp(deps)`, which returns a Fastify app without endpoints. `deps` holds the clock and the random source, so that a test can replace both (D3).
  - Add the payload reader, which loads every example payload file from `hsdd/contract/fixture/login-api/`. A test checks each file against `hsdd/contract/schema/login-api.schema.json`.
- **Size estimate:** ~6 files (~160 lines), <= 5 OpenSpec tasks
- **Gate:** node default
- **Verification:** After a fresh install on Node.js 24, the type check and
  the tests pass without a build step. The test run names each example
  payload file that it checked.
- **Review tier:** gate-only
- **Dependencies:** none

### simple-login.backend.2: Accounts and sessions

- **Consumes:** none
- **Produces:** none
- **Governed by:** [ADR-001]
- **Scope:**
  - Add the two demo accounts of D5 as constants, with the ids that `login-api@v1` gives them. Each constant holds a salt and a password hash, and no password (D2).
  - Add `checkPassword` as D2 states it.
  - Add `createSession` as ADR-001 states it. It takes the sign-in time from the injected clock and the random bytes from the injected random source (D3).
  - Add `findSession`, which returns nothing for an unknown session token and for an expired session (G3 of `login-api@v1`). A test proves the expiry by moving the injected clock (D3).
- **Size estimate:** ~6 files (~260 lines), <= 6 OpenSpec tasks
- **Gate:** node default
- **Verification:** The reviewer confirms that the source code outside the
  tests holds no demo password in plain text. The reviewer also confirms
  that a check of an unknown username takes about as long as a check of a
  wrong password.
- **Review tier:** full-review
- **Dependencies:** simple-login.backend.1, for the types that this phase
  implements and the types of the clock and the random source.

### simple-login.backend.3: Endpoints and contract replay

- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Scope:**
  - Add `POST /api/login` to `buildApp`, as `login-api@v1` states it.
  - Add `GET /api/me` to `buildApp`, as `login-api@v1` states it.
  - Add the contract replay: a test that sends the request of each example payload through `app.inject()` (D3) and follows the replay rules of `login-api@v1`. The script `replay` runs only this test.
  - Add a test that reads the log of one sign-in and one profile read, and finds no password and no session token in it (D4).
  - Add the script `start`, which starts the backend without a build step (D1) on port 3000 (ADR-002). It uses the system clock and the random source of Node's `crypto`.
- **Size estimate:** ~6 files (~280 lines), <= 7 OpenSpec tasks
- **Gate:** node default plus contract replay for login-api (`npm --prefix backend run replay`)
- **Verification:** The reviewer starts the backend, signs in as `ayu` with
  `curl`, and reads the profile with the session token that the sign-in
  returned. A second read with a changed session token answers 401.
- **Review tier:** full-review
- **Dependencies:** simple-login.backend.2, for `checkPassword`,
  `createSession` and `findSession`.

## Phase dependency graph

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    P1["simple-login.backend.1<br/>Package, types, payload reader"]
    P2["simple-login.backend.2<br/>Accounts and sessions"]
    P3["simple-login.backend.3<br/>Endpoints and contract replay"]

    P1 --> P2
    P2 --> P3

    style P1 fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style P2 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P3 fill:#dbeafe,stroke:#2563eb,color:#1e293b
```

## Governance updates (pending reconcile)

> Reconciled 2026-12-08 by hsdd-reconcile. Drained entries are in git history.
