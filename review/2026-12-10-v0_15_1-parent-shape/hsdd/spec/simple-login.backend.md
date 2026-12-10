# simple-login.backend: Backend Service

- **Kind:** leaf-parent
- **Purpose:** Checks a username and password, issues a session token and returns the signed-in user's profile over HTTP.
- **Team:** backend developer
- **Owns:** the `backend/` package, the two endpoints, the built-in demo accounts, the in-memory session store, password hashing
- **Does not own:** the screens, where the browser keeps the session token, the dev proxy
- **Consumes:** none
- **Produces:** [login-api@v1]
- **Sources:** [hsdd/context/prd-simple-login.md (US-1, US-2, Demo accounts, Scope), hsdd/context/rfc-simple-login.md (§1 to §5, §7, §9)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Tests call the service through Fastify's `app.inject()` with an injected clock and an injected random source, and open no port. They prove that the real responses match the example payloads of `login-api@v1` (RFC §7).

## Overview

- **Stack:** TypeScript on Node.js 24, Fastify 5, Vitest. No build step
  (RFC §5).
- **Accounts:** The two demo accounts that the PRD lists, built in. No
  database.
- **Sessions:** A session links the session token that `POST /api/login`
  returns to a user and an expiry time. Kept in memory only (ADR-001).
- **Rules:**
  - The service stores each password as a `scrypt` hash with its own salt
    and compares hashes with `timingSafeEqual` (RFC §4).
  - If the username is unknown, the service still runs one `scrypt`
    comparison against a dummy hash, so that the response time does not
    show whether the user exists (RFC §4).
  - The service never writes a password or a session token to a log
    (RFC §9).
- **Limits:** One process. A restart of the service ends every session
  (RFC §3).

## Decisions

- **D1: The start script.**
  - `npm start` in `backend/` starts the service and keeps running until its
    process is stopped.
  - The service listens on port 3000 (ADR-002) and serves the two endpoints
    of `login-api@v1`.
