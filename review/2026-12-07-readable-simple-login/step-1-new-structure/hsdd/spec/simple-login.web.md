# simple-login.web: Web app

- **Kind:** leaf-parent
- **Purpose:** Shows the Login screen and the Home screen, signs the user in and out, and keeps the session token that `POST /api/login` returns.
- **Team:** frontend developer
- **Owns:** the single-page app in `web/`, the Login screen, the Home screen, the API client, token storage in the browser, the dev proxy configuration
- **Does not own:** credential checks, session expiry, profile data, end-to-end tests
- **Consumes:** [`login-api@v1`]
- **Produces:** none
- **Sources:** [`hsdd/context/prd-simple-login.md` (User stories, Screens, Scope), `hsdd/context/rfc-simple-login.md` (§1, §2, §3, §6, §7, §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Tests run in jsdom with Testing Library and stub `fetch` with the example payloads of `login-api@v1` (ADR-003). No backend runs.

## Overview

- **Flows:** Sign-in (US-1), profile (US-2) and sign-out (US-3). Sign-out follows ADR-001.
- **Screens:** Login and Home (PRD, Screens). D2 states which one the app shows.
- **API client:** The one module that calls `login-api@v1`. The screens call the API only through it.
- **Dev proxy:** Configured in `web/`, as ADR-002 states.

## Decisions

- **D1. Stack** (RFC §6). TypeScript, React 19 and Vite. Tests use Vitest, jsdom and Testing Library.
- **D2. Screen choice** (RFC §6). The app has no router and no URL per screen. It chooses the screen from one value, the session token that `POST /api/login` returns:
  - If the app holds no session token, it shows Login.
  - If the app holds a session token, it shows Home and requests the profile with `GET /api/me`.
  - If `GET /api/me` answers 401, the app removes the token and shows Login with the message "Your session has expired. Please sign in again." (AC-2.3). The API gives the same 401 answer for a missing, an unknown and an expired token (RFC §2.2), so the app treats all three as an expired session.
- **D3. Token storage** (RFC §6). The app keeps the session token in `sessionStorage`. The token survives a page reload (AC-2.2). The browser removes it when the tab closes, which matches "no remember me" in the PRD scope.

## Open questions

| ID | Question | Status | Waits on | Affects |
|----|----------|--------|----------|---------|
| OQ-W1 | Does the app also end the session when the time in `expiresAt` passes? | OPEN | ext: product | D2 |

### OQ-W1: Expiry while the user stays on Home

- `POST /api/login` returns `expiresAt`, the time when the session ends (RFC §2.1).
- The app makes no request after the profile has loaded. A user who stays on Home therefore sees the message of AC-2.3 only after a page reload.
- Until product answers, D2 stands: only a 401 answer ends the session in the app.

## References

- US-1 to US-3, AC-2.2, AC-2.3, PRD sections: `hsdd/context/prd-simple-login.md`.
- RFC §2.1, §2.2, §6: `hsdd/context/rfc-simple-login.md`.
- ADR-001 to ADR-003: `hsdd/adr/`.
- `login-api@v1`: `hsdd/contract/login-api.md`.
