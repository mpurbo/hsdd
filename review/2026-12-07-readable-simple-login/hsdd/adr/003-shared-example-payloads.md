---
id: ADR-003
status: accepted
affects: [simple-login.backend, simple-login.web, simple-login.integration, login-api@v1]
date: 2026-12-08
---

# ADR-003: Shared example payloads

## Context

The backend and the web app are built in parallel, so each side tests
without the other. If each side writes its own mocks of the API, the two
sets can differ and no test shows it. The answer sets where the backend
tests, the web app tests and the end-to-end tests take their requests and
responses from (RFC §7).

## Decision

The backend and the web app test against the same example payloads: the
JSON files of `login-api@v1`, one file for each case of the API (for
example, a sign-in with a wrong password).

1. The tests of the backend prove that its real responses match the
   example payloads.
2. The tests of the web app use the example payloads as the stubbed
   responses of `fetch`.
3. Neither side writes a mock of the API by hand.

## Consequences

- Neither side can test a case before its example payload exists.
- When an example payload changes, the tests of each side fail until that
  side follows the change.
