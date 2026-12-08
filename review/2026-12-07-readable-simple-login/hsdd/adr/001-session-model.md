---
id: ADR-001
status: accepted
affects: [simple-login.backend, simple-login.web, login-api@v1]
date: 2026-12-08
---

# ADR-001: Session model

## Context

After a sign-in, the backend must know which user sends `GET /api/me`. The
PRD allows no database and exactly two endpoints. The answer sets what the
backend stores, what `login-api@v1` returns at sign-in and what the web app
does when the user signs out. RFC §3 compares the options.

## Decision

The backend keeps a session in memory for each sign-in, and an opaque
bearer token identifies the session.

1. **Session:** a user id and an expiry time.
2. At each successful sign-in, the backend creates the session and its
   session token. The session token is 32 random bytes, base64url-encoded,
   and `POST /api/login` returns it.
3. A session expires 30 minutes after its sign-in. No request extends it.
4. The API has no logout endpoint. When the user signs out, the web app
   removes its copy of the session token and sends no request.

## Consequences

- A restart of the backend removes every session, and every user must sign
  in again.
- The backend runs as one process, because a second process cannot see the
  sessions of the first.
- After a sign-out, the backend still accepts the session token until the
  session expires.
- If the API grows beyond two endpoints, the developers review item 4.
