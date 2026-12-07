# simple-login.backend: Backend service

- **Kind:** leaf-parent
- **Purpose:** Checks a username and password, issues a session token and returns the profile of the user who holds that token.
- **Team:** backend developer
- **Owns:** `backend/` package, demo accounts, password hashing, session store, the two endpoints
- **Does not own:** screens, token storage in the browser, dev proxy, end-to-end tests
- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [`hsdd/context/prd-simple-login.md` (US-1, US-2, Demo accounts, Scope), `hsdd/context/rfc-simple-login.md` (§1 to §5, §7 to §9)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Tests call the service through Fastify's `app.inject()` and open no port. The clock and the random source are injected, so a test reaches session expiry without waiting (RFC §7).

## Overview

- **Stories:** The API side of US-1 and US-2. US-3 needs nothing from the
  backend (ADR-001).
- **Stack:** TypeScript on Node.js 24, Fastify 5, Vitest. No build step
  (RFC §5).
- **Data:**
  - Two built-in demo accounts (PRD, Demo accounts).
  - Sessions: in memory, one per session token (ADR-001). The session token
    is the string that `POST /api/login` returns.
- **Rules:**
  - The backend stores each password as a scrypt hash with a per-user salt
    (RFC §4).
  - If the username is unknown, the backend still runs one scrypt
    comparison, so that the response time does not show whether the user
    exists.
  - The backend never logs a password or a session token (RFC §9).
- **Limits:** No CORS (ADR-003).

### References

- US-1 to US-3, PRD sections by name: `hsdd/context/prd-simple-login.md`.
- RFC §1 to §9: `hsdd/context/rfc-simple-login.md`.
- ADR-001 to ADR-003: `hsdd/adr/`.
- `login-api@v1`: `hsdd/contract/login-api.md`.
- G1 to G4: the Guarantees / invariants section of
  `hsdd/contract/login-api.md`.
- `simple-login.backend.1` to `simple-login.backend.3`: the Phase Plan
  section of this document.

## Phase Plan

**Default gate:** `npm --prefix backend run check`

| Phase | Name | Tier | Size | Depends on |
|------:|------|------|------|------------|
| simple-login.backend.1 | Package, shared types and fixture reader | gate-only | ~150 lines, ≤5 tasks | none |
| simple-login.backend.2 | Demo accounts, password check and session store | full-review | ~220 lines, ≤6 tasks | 1 |
| simple-login.backend.3 | The two endpoints and the entry point | full-review | ~280 lines, ≤7 tasks | 1, 2 |

Ordering policy: `interfaces-first`.

### simple-login.backend.1: Package, shared types and fixture reader

- **Consumes:** none
- **Produces:** none
- **Governed by:** [ADR-002]
- **Scope:**
  - Create the `backend/` package with TypeScript on Node.js 24, Fastify 5 and Vitest. Node runs the `.ts` files without a build step, so `tsconfig.json` sets `erasableSyntaxOnly`.
  - Add the script `check`, which runs `tsc --noEmit` and then `vitest run`.
  - Declare the types that the later phases share: the session body, the profile body and the error body of `login-api@v1`, the clock (a function that returns the current time), the random source (a function that returns random bytes), and the signatures of the password check and the session store.
  - Add `buildApp`, which takes the clock and the random source and returns a Fastify app without routes.
  - Add the fixture reader. A fixture is one JSON file of `login-api@v1` that holds an example request and its response, and the reader loads every fixture from the path that the contract names.
- **Size estimate:** ~7 files (~150 lines), <= 5 OpenSpec tasks
- **Gate:** node default
- **Verification:** After a fresh install, the type check and the tests pass. The fixture reader returns one fixture for each file of the fixture directory.
- **Review tier:** gate-only
- **Dependencies:** none

### simple-login.backend.2: Demo accounts, password check and session store

- **Consumes:** none
- **Produces:** none
- **Governed by:** [ADR-001]
- **Scope:**
  - Add the two demo accounts, with the `id` values of `login-api@v1`: `ayu` (password `sunrise-42`, Ayu Lestari, `ayu@example.com`, member since 2024-03-14) and `budi` (password `harbor-17`, Budi Santoso, `budi@example.com`, member since 2025-01-09) (PRD, Demo accounts). Store each password under `src/` only as a per-user salt and a scrypt hash, and keep the plain passwords in `test/demo-passwords.ts`.
  - Add the password check, which uses `scrypt` and `timingSafeEqual` from Node's `crypto` (RFC §4). If the username is unknown, the check still runs one comparison, against a dummy hash, and then fails.
  - Add the session store of ADR-001, which starts a session and finds the session of a session token. It reads the time only from the clock and the token bytes only from the random source, and it finds no session from the expiry time on (G2).
- **Size estimate:** ~6 files (~220 lines), <= 6 OpenSpec tasks
- **Gate:** node default
- **Verification:** No plain password is under `backend/src/`. In the diff, a sign in with an unknown username runs the same single scrypt comparison as a sign in with a wrong password.
- **Review tier:** full-review
- **Dependencies:** simple-login.backend.1 (the shared types and the two signatures)

### simple-login.backend.3: The two endpoints and the entry point

- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Scope:**
  - Add `POST /api/login` and `GET /api/me` to `buildApp`, with every outcome of `login-api@v1`. Every 400 and every 401 carries the error body of the contract, never Fastify's own error body.
  - Add the contract replay as the script `replay`, which sends the request of every fixture through `app.inject()` and compares the real response with the fixture and with the schema, as the Validation section of the contract describes for an injected clock and random source. For `given.session` it first signs in at `signedInAt` with the password from `test/demo-passwords.ts`.
  - Add tests for three bodies of `POST /api/login` that no fixture covers and that must answer 400 `VALIDATION_FAILED`: a body that is not valid JSON, a body of another content type, and a `username` that is a number. Fastify converts a number to a string unless type coercion is off.
  - Add a test for G3, which no fixture covers.
  - Add the entry point `src/server.ts` and the script `start`. The backend listens on `localhost` and the port of ADR-003, and it uses the system clock and `crypto.randomBytes`.
  - Log no request body and no `Authorization` header.
- **Size estimate:** ~6 files (~280 lines), <= 7 OpenSpec tasks
- **Gate:** node default plus contract replay for login-api (`npm --prefix backend run replay`)
- **Verification:** Against the started backend, a sign in as `ayu` returns a session token, and that session token returns her profile. The log holds no password and no session token.
- **Review tier:** full-review
- **Dependencies:** simple-login.backend.1 (`buildApp`, the fixture reader), simple-login.backend.2 (the password check, the session store, `test/demo-passwords.ts`)

### Phase dependency graph

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    P1["simple-login.backend.1<br/>Package, types, fixture reader"]
    P2["simple-login.backend.2<br/>Accounts, password check, session store"]
    P3["simple-login.backend.3<br/>Endpoints, entry point"]

    P1 --> P2
    P1 --> P3
    P2 --> P3

    style P1 fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style P2 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P3 fill:#d1fae5,stroke:#059669,color:#1e293b
```

## Governance updates (pending reconcile)

> Reconciled 2026-12-07 by hsdd-reconcile. Drained entries are in git history.
