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
