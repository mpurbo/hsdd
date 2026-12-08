# simple-login.backend: Backend Service

- **Kind:** leaf-parent
- **Purpose:** Checks a user's password, issues a session token and answers the profile of the token's user.
- **Team:** backend developer
- **Owns:** the `backend/` package, the built-in demo accounts, password checks, the in-memory session store, `POST /api/login`, `GET /api/me`
- **Does not own:** the web app, the root `package.json`, the integration run
- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [hsdd/context/prd-simple-login.md (US-1, US-2, Demo accounts, Scope), hsdd/context/rfc-simple-login.md (§1 to §5, §7, §9)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Tests drive both endpoints through Fastify's `app.inject()` with an injected clock and random source (RFC §7), and compare each answer with the fixtures of `login-api@v1`.

## Overview

- **Stack:** TypeScript on Node.js 24 with no build step, Fastify 5, Vitest (RFC §5).
- **Accounts:** The two demo accounts of the PRD, built in. Passwords stored as `scrypt` hashes with a salt per user (RFC §4).
- **Sessions:** A `Map` in memory from the session token that `POST /api/login` returns to a user id and an expiry (ADR-001). A token is 32 random bytes, base64url-encoded (RFC §3).
- **Rules:**
  - The service compares password hashes with `timingSafeEqual` (RFC §4).
  - If the username is unknown, the service still runs one `scrypt` comparison against a dummy hash, so the answer time does not reveal whether the user exists (RFC §4).
  - The service never logs a password or a token (RFC §9).

## Decisions

- **D1: Scripts and port.** `backend/package.json` has four npm scripts, and the integration run calls `start` and `replay`:
  - `typecheck` runs `tsc --noEmit`.
  - `test` runs the Vitest suite once and exits.
  - `start` starts the service on port 3000 (RFC §1) and runs until it is stopped.
  - `replay` sends each fixture case of `login-api@v1`, read from `hsdd/contract/fixture/login-api/`, to a running service at the base URL in the `BASE_URL` environment variable (default `http://localhost:3000`), and exits with status 0 only if every answer matches its fixture.
  - `replay` skips the cases that need an expired token, because it cannot set the running service's clock. `test` covers them.

## Phase Plan

**Default gate:** `cd backend && npm run typecheck && npm test`

| Phase | Name | Tier | Size | Depends on |
|------:|------|------|------|------------|
| simple-login.backend.1 | Package, types and fixture rig | gate-only | ~200 loc, ≤6 tasks | none |
| simple-login.backend.2 | Accounts, passwords and sessions | full-review | ~280 loc, ≤7 tasks | simple-login.backend.1 |
| simple-login.backend.3 | HTTP service and scripts | full-review | ~390 loc, ≤8 tasks | simple-login.backend.1, simple-login.backend.2 |

Ordering policy: `interfaces-first`, from `hsdd/conventions.md`.

### simple-login.backend.1: Package, types and fixture rig

- **Consumes:** none
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the `backend/` package with TypeScript on Node.js 24 and no build step, Fastify 5 and Vitest (RFC §5), and the `typecheck` and `test` scripts of D1.
  - Define the answer bodies of `login-api@v1` as types, the domain types `Account` and `Session`, and the outcome of a sign-in as a tagged union of a session, `VALIDATION_FAILED` and `INVALID_CREDENTIALS`. A `Session` holds the user id and the expiry behind a session token, the string that `POST /api/login` returns.
  - Define the `Clock` and `RandomSource` interfaces, which the service takes as inputs so that tests control the time and the session tokens (RFC §7).
  - Define the `CredentialCheck` interface, which turns a username and a password into an account or nothing, and the `SessionStore` interface, which starts a session for a user id and looks up a session token.
  - Add the fixture rig, which loads every fixture case of `login-api@v1` in place from `hsdd/contract/fixture/login-api/` (ADR-003) and checks a body against a definition of `hsdd/contract/schema/login-api.schema.json`.
  - Add a test that each fixture file matches the root of the schema.
- **Size estimate:** ~5 files (~200 lines), <= 6 tasks
- **Gate:** node default
- **Verification:** The rig loads all 20 fixture cases and each one matches the schema root. `typecheck` passes on the types and interfaces alone.
- **Review tier:** gate-only
- **Dependencies:** none

### simple-login.backend.2: Accounts, passwords and sessions

- **Consumes:** none
- **Produces:** none
- **Governed by:** [ADR-001]
- **Scope:**
  - Build in the account `ayu`: id `u1`, password `sunrise-42`, display name `Ayu Lestari`, email `ayu@example.com`, member since `2024-03-14` (PRD Demo accounts).
  - Build in the account `budi`: id `u2`, password `harbor-17`, display name `Budi Santoso`, email `budi@example.com`, member since `2025-01-09` (PRD Demo accounts).
  - Store each password as a `scrypt` hash with its own salt, made with Node's built-in `crypto` (RFC §4). The source holds the salt and the hash, never the password.
  - Implement the credential check, which finds the account by the exact username (G1 of `login-api@v1`) and compares the hashes with `timingSafeEqual` (RFC §4).
  - Run one `scrypt` comparison against a dummy hash when the username is unknown, so that the answer time does not show whether the account exists (RFC §4).
  - Implement the session store as a `Map` in memory from session token to user id and expiry, with tokens from the injected `RandomSource` and expiry from the injected `Clock` (ADR-001, G3, G4).
  - Return the profile of a user id with exactly the five fields of the profile of `login-api@v1` (G5).
- **Size estimate:** ~4 files (~280 lines), <= 7 tasks
- **Gate:** node default
- **Verification:** A wrong password and an unknown username each run exactly one `scrypt` comparison. On the injected clock, a session token stops resolving exactly 30 minutes after sign-in, and an earlier token of the same user still resolves after a second sign-in.
- **Review tier:** full-review
- **Dependencies:** simple-login.backend.1: the domain types and the `Clock`, `RandomSource`, `CredentialCheck` and `SessionStore` interfaces.

### simple-login.backend.3: HTTP service and scripts

- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Scope:**
  - Create the Fastify app with `POST /api/login` and `GET /api/me` of `login-api@v1`, built from a `Clock` and a `RandomSource` so that tests inject both (RFC §7). `POST /api/login` starts each session with the expiry `sessionExpiry(clock.now())` from simple-login.backend.2, because the session store accepts any expiry and does not apply the lifetime of G3 itself.
  - Answer 400 `VALIDATION_FAILED` in place of Fastify's own answers to a body that is not JSON and to an unsupported `Content-Type`, which by default are 400 and 415 with Fastify's own body. A `Content-Type` of `application/json` with parameters, such as `application/json; charset=utf-8`, counts as `application/json`.
  - Keep every password and every session token out of the service's logs, in requests, answers and errors (RFC §9).
  - Add `backend/test/contract.test.ts`, which replays every fixture case of `login-api@v1` through `app.inject()` by the Replay rules of the contract, `me-expired-token` included, and checks each answer body against its schema definition.
  - Add two tests of G3 at the HTTP boundary on the injected clock: the `expiresAt` of a `POST /api/login` answer equals the clock's time plus 30 minutes, and `GET /api/me` with that token still answers 200 at 30 minutes minus 1 ms. The fixture replay cannot catch a shorter lifetime, because it checks `expiresAt` against the schema only and `me-expired-token` catches only a longer one.
  - Add the entry point and the `start` script of D1, which run the app with the system clock and `crypto.randomBytes`.
  - Add the `replay` script of D1, built on the fixture rig of simple-login.backend.1.
- **Size estimate:** ~7 files (~390 lines), <= 8 tasks
- **Gate:** node default plus contract replay for login-api: `cd backend && npx vitest run test/contract.test.ts`
- **Verification:** With the service started by `start`, `replay` exits with status 0 and reports `me-expired-token` as skipped. A sign-in on that service answers an `expiresAt` 30 minutes after the time of the request. A wrong password and an unknown username get the same status and body, and the service's output shows no password and no session token.
- **Review tier:** full-review
- **Dependencies:** simple-login.backend.1: the fixture rig and the domain types. simple-login.backend.2: the credential check, the session store, `sessionExpiry` and the profile.

### Phase dependency graph

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    P1["simple-login.backend.1<br/>Package, types and fixture rig"]
    P2["simple-login.backend.2<br/>Accounts, passwords and sessions"]
    P3["simple-login.backend.3<br/>HTTP service and scripts"]

    P1 --> P2
    P1 --> P3
    P2 --> P3

    style P1 fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style P2 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P3 fill:#d1fae5,stroke:#059669,color:#1e293b
```

## Governance updates (pending reconcile)

> Reconciled 2026-12-08 by hsdd-reconcile. Drained entries are in git history.

> Emitted by hsdd-phase-plan on 2026-12-08. Rewrites the unshipped phase simple-login.backend.3 for the accepted Learning on the session lifetime in hsdd/verify/simple-login.backend.2.verification.md. No governance changes.
