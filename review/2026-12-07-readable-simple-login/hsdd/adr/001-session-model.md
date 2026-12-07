---
id: ADR-001
status: accepted
affects: [simple-login.backend, simple-login.web, login-api@v1]
date: 2026-12-07
---

# ADR-001: Session model

## Context

After a user signs in, the backend must know which user sends the next
request. The PRD allows no database and exactly two endpoints (sign in and
get my profile), and it still asks for sign out (US-3). This decision fixes
what `POST /api/login` returns, what the backend keeps and how the web app
signs out. RFC §3 states the decision and compares it with two other
options.

### References

- RFC §3: `hsdd/context/rfc-simple-login.md`.
- US-3: `hsdd/context/prd-simple-login.md`.
- `login-api@v1`: `hsdd/contract/login-api.md`.
- `simple-login.backend`, `simple-login.web`: `hsdd/spec/`, one file per
  node id.

## Decision

A session is an opaque bearer token that the backend keeps in memory.

1. `POST /api/login` returns the session token. The web app sends the token
   back unchanged and never reads its content.
2. For each session, the backend keeps the session token, the user id and
   the expiry time.
3. A session expires 30 minutes after sign in. A later request does not
   extend it.
4. To sign out, the web app deletes its session token. The API has no
   logout endpoint.

## Consequences

- If the backend restarts, every user must sign in again.
- The backend must run as one process, because a second process cannot read
  the sessions of the first.
- After sign out, the backend still accepts the deleted session token until
  the 30 minutes end.
- If the API grows beyond two endpoints, sign out is decided again.
