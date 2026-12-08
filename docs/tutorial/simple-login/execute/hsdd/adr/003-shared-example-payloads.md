---
id: ADR-003
status: accepted
affects: [simple-login.backend, simple-login.web, simple-login.integration, login-api@v1]
date: 2026-12-08
---

# ADR-003: Shared example payloads

## Context

The backend and the web app are tested without each other. If each side
wrote its own example answers, the two sets could drift apart, and both
test suites would pass against an API that neither side serves (RFC §7).

## Decision

Every test of the API uses one set of example payloads: the fixtures of
`login-api@v1`, one JSON file per case.

1. No test in `backend/` or `web/` writes a request or an answer of
   `login-api@v1` by hand.
2. The backend's tests prove that each answer of the real service matches
   its fixture.
3. The web app's tests stub `fetch` with the fixtures as the answers.
4. The integration run checks the running service against the same
   fixtures.
5. A change to a fixture is a change to `login-api@v1`.

## Consequences

- The fixtures of `login-api@v1` must exist before the backend or the web
  app writes its first test.
- Both packages read the fixture files in place, in the one repository
  (ADR-002). No package copies them.
- A running service cannot repeat two values of a fixture: the session
  token that `POST /api/login` returns, and its `expiresAt`.
  `login-api@v1` states how a check compares these two fields.
