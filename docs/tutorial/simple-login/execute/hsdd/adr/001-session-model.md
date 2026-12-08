---
id: ADR-001
status: accepted
affects: [simple-login.backend, simple-login.web, login-api@v1]
date: 2026-12-08
---

# ADR-001: Session model

## Context

A signed-in user must stay signed in across requests and a reload, with no
database and an API of exactly two endpoints. The backend and the web app
are built in parallel, so both need the same answer to what a session is,
how long it lasts and how it ends. RFC §3 compares the options.

## Decision

The backend keeps sessions in memory and names each one by an opaque bearer
token.

1. A session starts when `POST /api/login` succeeds, and its session token
   is the `token` in that answer.
2. A session lasts 30 minutes from sign-in. Using the session does not
   extend it.
3. There is no logout endpoint. To sign out, the web app forgets its session
   token and sends no request.

## Consequences

- If the backend restarts, every session ends, and every user signs in
  again.
- After a user signs out, their session token stays valid on the backend
  until the session expires.
- The backend runs as one process. A second process would not know the
  sessions of the first.
