---
id: ADR-002
status: accepted
affects: [simple-login.backend, simple-login.web, simple-login.integration, login-api@v1]
date: 2026-12-07
---

# ADR-002: Shared example payloads

## Context

The backend developer and the frontend developer work in parallel, and each
tests without the code of the other. If each side wrote its own mock
responses, the two sets could differ, and nobody would see the difference
until the backend and the web app first run together. This decision fixes
the test data of both sides and adds that data to `login-api@v1`, the
contract for the two endpoints. RFC §7 states the decision.

### References

- RFC §7: `hsdd/context/rfc-simple-login.md`.
- `login-api@v1`: `hsdd/contract/login-api.md`. Its
  fixtures will be in `hsdd/contract/fixture/login-api/`.
- `simple-login.backend`, `simple-login.web`, `simple-login.integration`:
  `hsdd/spec/`, one file per node id.

## Decision

The backend and the web app test against the same example payloads, which
are kept as the fixtures of `login-api@v1`.

1. Each case has one JSON file, for example the case of a sign in with a
   wrong password.
2. The backend tests prove that the real responses of the backend match the
   files.
3. The web tests use the files as the stubbed responses of `fetch`.
4. Neither side writes a mock response by hand.

## Consequences

- The fixtures must exist before either side writes its tests.
- A change to a fixture is a change to `login-api@v1`, and it changes the
  tests of both sides.
- The web tests can stub only a response that has a fixture. A new case
  needs a new fixture first.
