# simple-login.backend: Backend service

- **Kind:** leaf-parent
- **Purpose:** Checks a username and password, issues a session token, and returns the profile of the user who holds a valid token.
- **Team:** backend developer
- **Owns:** the HTTP service in `backend/`, the built-in demo accounts, password hashing and comparison, the in-memory session store, token creation and expiry
- **Does not own:** screens, token storage in the browser, the dev proxy, end-to-end tests
- **Consumes:** none
- **Produces:** [`login-api@v1`]
- **Sources:** [`hsdd/context/prd-simple-login.md` (User stories US-1 and US-2, Demo accounts, Scope), `hsdd/context/rfc-simple-login.md` (§2, §3, §4, §5, §7, §8, §9)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Tests call the service in process through Fastify's `app.inject()`, with an injected clock and an injected random source. They compare the real responses with the example payloads of `login-api@v1` (ADR-003).

## Overview

- **Flows served:** Sign-in (US-1) and profile (US-2), as `login-api@v1` states them. Sign-out (US-3) needs nothing from the backend (ADR-001).
- **Accounts:** `ayu` and `budi`, built in (PRD, Demo accounts).
- **Sessions:** ADR-001 states the model. A session token is the value that `POST /api/login` returns and that `GET /api/me` requires. One process holds every session, so a restart of the backend signs every user out.

## Decisions

- **D1. Stack** (RFC §5). TypeScript on Node.js 24, Fastify 5, Vitest. Node.js 24 runs the TypeScript files directly, so the service starts with no build step. `tsc --noEmit` checks the types.
- **D2. Passwords** (RFC §4).
  - The backend stores each demo account with a `scrypt` hash from Node's built-in `crypto` and one salt per user.
  - The backend compares hashes with `timingSafeEqual`.
  - If the username is unknown, the backend still runs one `scrypt` comparison against a dummy hash, so the response time does not show whether the username exists.
- **D3. Token format** (RFC §3). A token is 32 random bytes, base64url-encoded.
- **D4. Logs** (RFC §9). The backend never writes a password or a token to a log.

## References

- US-1 to US-3, PRD sections: `hsdd/context/prd-simple-login.md`.
- RFC §3 to §5, §9: `hsdd/context/rfc-simple-login.md`.
- ADR-001, ADR-003: `hsdd/adr/`.
- `login-api@v1`: `hsdd/contract/login-api.md`.
