# simple-login.integration: Integration

- **Kind:** leaf-parent
- **Purpose:** Runs the real backend and the web app's API client together and owns the root scripts.
- **Team:** frontend developer
- **Owns:** the root `package.json`, the root scripts `dev` and `test:e2e`, the integration run
- **Does not own:** the service, the web app, the fixtures of `login-api@v1`
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Sources:** [hsdd/context/prd-simple-login.md (US-1, US-2, Success), hsdd/context/rfc-simple-login.md (§1, §7, §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Needs no mocks: it starts the shipped service by simple-login.backend D1 and calls it through simple-login.web D1, checking each answer against `login-api@v1`.

## Overview

- **Integration run:** `test:e2e` (D1) runs these steps:
  - Start the service with the backend's `start` script.
  - Run the backend's `replay` script against it.
  - Sign in as each demo account through the web app's API client, and read the profile (AC-1.1, AC-2.1).
  - Sign in with a wrong password and with an unknown username, and check that both fail with `INVALID_CREDENTIALS` (AC-1.2).
  - Read the profile with no token and with an unknown token, and check that both fail with `UNAUTHORIZED`.
  - Stop the service.
- **Success criteria:** Sign-in followed by the profile read finishes in under 3 seconds (PRD Success).

## Decisions

- **D1: Root package and scripts.** The root `package.json` has two npm scripts:
  - `dev` starts the service with the backend's `start` script and the web dev server (simple-login.web D2) side by side, and stops both when it is stopped.
  - `test:e2e` runs the integration run and exits with status 0 only if every step passes. It waits until the service answers on port 3000 before the first request.
- **D2: No expired-session case.** The integration run leaves out the expired-session case, because it cannot set the backend's clock. The backend's `test` script and the web app's `check` script cover AC-2.3.
