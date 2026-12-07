# simple-login.integration: Integration

- **Kind:** leaf-parent
- **Purpose:** Proves that the real backend and the real web app work together for sign-in, profile and sign-out.
- **Team:** frontend developer
- **Owns:** the end-to-end tests, the replay of the example payloads against the running backend, the check of the 3-second success criterion, the root scripts that run both packages
- **Does not own:** backend code, web app code, the content of `login-api@v1`
- **Consumes:** [`login-api@v1`]
- **Produces:** none
- **Sources:** [`hsdd/context/prd-simple-login.md` (User stories, Success), `hsdd/context/rfc-simple-login.md` (§1, §7, §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** The tests are written against the example payloads of `login-api@v1` (ADR-003). They need the real backend and the real web app to run.

## Overview

- **Checks:**
  - Start the real backend and replay each example payload of `login-api@v1` against it.
  - Run the API client of the web app against the real backend for sign-in (US-1), profile (US-2) and sign-out (US-3).
  - Measure the time from sign-in to profile against the limit in the PRD (D2).
- **Limits:** No browser automation. The end-to-end tests drive the API client of the web app, not the screens (RFC §7).
- **Setup:** The root scripts start both packages (ADR-002).

## Decisions

- **D1. Owner** (owner proxy). The sources name no owner for the end-to-end tests. The owner is the developer whose API client the tests run and whose screens the user sees.
- **D2. The 3-second check** (owner proxy). The PRD requires that a user of a built-in demo account reaches the Home screen in under 3 seconds after pressing Sign in. It names no way to measure this. The test measures the time of one `POST /api/login` followed by one `GET /api/me`, both through the API client of the web app, on a developer laptop.

## References

- US-1 to US-3, PRD sections: `hsdd/context/prd-simple-login.md`.
- RFC §7: `hsdd/context/rfc-simple-login.md`.
- ADR-002, ADR-003: `hsdd/adr/`.
- `login-api@v1`: `hsdd/contract/login-api.md`.
