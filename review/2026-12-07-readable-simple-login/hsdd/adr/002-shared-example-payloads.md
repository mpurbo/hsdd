---
id: ADR-002
status: accepted
affects: [simple-login.backend, simple-login.web, simple-login.integration, login-api@v1]
date: 2026-12-07
---

# ADR-002: One set of example payloads for all tests

## Context

One backend developer and one frontend developer build the service and the
web app at the same time. Each of them tests without the other program. If
each side writes its own mock data for the API, the two sets of data can
differ, and nobody sees the difference until the two programs run together.
The decision affects the tests of the service, the tests of the web app, the
integration tests, and the contract `login-api@v1`, which holds the example
payloads. When this ADR was written, the contract had no file yet.

- RFC §7 (`hsdd/context/rfc-simple-login.md`) states this decision.
- The PRD (`hsdd/context/prd-simple-login.md`), section "Team and delivery",
  says that the two developers work in parallel.
- The PRD, section "Success", asks that every acceptance criterion passes in
  a scripted test.
- `hsdd-spec` proposed this ADR in the Decisions section of the root spec
  (`hsdd/spec/simple-login.md`).
- The RFC has the status accepted. The owner accepted this ADR on
  2026-12-07, as the RFC states the decision.

## Decision

The example payloads of the contract `login-api@v1`
(`hsdd/contract/login-api.md`) are the only test data for the API, and both
sides test against them.

1. The contract has one example payload per case. Each example payload is
   one JSON file.
2. The tests of the service prove that each real response of the service
   matches its example payload.
3. The tests of the web app use the example payloads as the stubbed
   responses of `fetch`.
4. Neither side writes its own mock data for the API.

## Consequences

- The example payloads must exist before either side writes a test for the
  API. So the contract `login-api@v1` is written first, and both developers
  review it.
- The example payloads belong to the contract. The layout in
  `hsdd/conventions.md` puts them in `hsdd/contract/fixture/login-api/`.
  Neither developer keeps a changed copy inside `backend/` or `web/`.
- A case of the API that has no example payload has no agreed test data. Add
  the case to the contract before a test uses it.
- A sign-in response contains a random token and an expiry time. The
  service must be able to run with a fixed clock and a fixed random source.
  Without them, a real response cannot match its example payload.
- The tests of the web app never start the service.
- `simple-login.integration` takes its test data for the API from the same
  files. It sends each example request to the running service and compares
  the real response with the example payload.
