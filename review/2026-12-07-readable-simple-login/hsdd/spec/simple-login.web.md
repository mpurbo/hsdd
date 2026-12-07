# simple-login.web: Web app

- **Kind:** leaf-parent
- **Purpose:** Shows the Login screen and the Home screen, and keeps the user signed in across a page reload.
- **Team:** frontend developer
- **Owns:** `web/` package, Login screen, Home screen, API client, token storage in the browser, dev proxy configuration
- **Does not own:** accounts, password checks, session expiry, end-to-end tests
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [`hsdd/context/prd-simple-login.md` (User stories, Screens, Scope), `hsdd/context/rfc-simple-login.md` (§1 to §3, §6 to §9)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Tests run in jsdom with Testing Library. A stubbed `fetch` answers with the fixtures of `login-api@v1`, which are the example payloads of ADR-002. No test starts the backend.

## Overview

- **Stories:** The screen side of US-1, US-2 and US-3. Layouts: PRD, Screens.
- **Stack:** TypeScript, React 19, Vite, Vitest (RFC §6).
- **Screens:** Login and Home. No router. No URL per screen.
- **Token storage:** `sessionStorage` (RFC §6). It holds the session token,
  which is the string that `POST /api/login` returns.
- **Which screen is shown:**
  - If the app holds no session token, it shows Login.
  - If the app holds a session token, it shows Home and requests the
    profile.
  - If `GET /api/me` answers 401, the app deletes the session token and
    shows Login with the message of AC-2.3.
- **Rules:**
  - Sign out follows ADR-001.
  - Other rules: D1 to D5.

### References

- US-1 to US-3, AC-1.1 to AC-3.1, PRD sections by name:
  `hsdd/context/prd-simple-login.md`.
- RFC §1 to §9: `hsdd/context/rfc-simple-login.md`.
- D1 to D5: the Decisions section of this document.
- ADR-001 to ADR-003: `hsdd/adr/`.
- `login-api@v1`: `hsdd/contract/login-api.md`.
- `simple-login.integration`: `hsdd/spec/simple-login.integration.md`.
- `simple-login.web.1` to `simple-login.web.4`: the Phase Plan section of
  this document.
- Fixture names such as `login-success`:
  `hsdd/contract/fixture/login-api/`, one file per name.

## Decisions

- **D1:** The API client is a module that does not import React and does not
  read `sessionStorage`. `simple-login.integration` runs this module under
  Node.js against the real backend (RFC §7).
- **D2:** Home shows the join date as day, English month name and year
  (`14 March 2024`), as the PRD screen does. The app reads `memberSince` as
  a calendar date and does not convert it between time zones.
- **D3 (owner proxy):** The app learns that a session has expired only when
  `GET /api/me` answers 401. The app sets no timer on `expiresAt`. A user
  who stays on Home past the expiry sees Login after the next reload.
- **D4:** The app chooses each message from the status and the error `code`
  of the response, and never displays the `message` field of the API. The
  texts are those of AC-1.2 and AC-2.3.
- **D5 (owner proxy):** If a request fails in any other way (the backend is
  unreachable, or it answers 400 or 5xx), the app keeps the session token,
  stays on the current screen and shows "Something went wrong. Please try
  again."

## Phase Plan

**Default gate:** `npm --prefix web run typecheck && npm --prefix web test`

| Phase | Name | Tier | Size | Depends on |
|-------|------|------|------|------------|
| simple-login.web.1 | Package and types | gate-only | ~180 lines, <= 7 tasks | none |
| simple-login.web.2 | API client and token storage | spot-check | ~220 lines, <= 6 tasks | simple-login.web.1 |
| simple-login.web.3 | Login and Home screens | spot-check | ~210 lines, <= 6 tasks | simple-login.web.1 |
| simple-login.web.4 | Session flow | full-review | ~260 lines, <= 8 tasks | simple-login.web.2, simple-login.web.3 |

- **Ordering policy:** interfaces-first.

### simple-login.web.1: Package and types

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the `web/` package with TypeScript, React 19, Vite, Vitest, jsdom and Testing Library, and a placeholder page.
  - Add the scripts `typecheck` (`tsc --noEmit`) and `test` (`vitest run`).
  - Configure the Vite dev server with port 5173 and the `/api` proxy to `http://localhost:3000` (ADR-003).
  - Declare the TypeScript types of the session body, the profile body and the error `code` of `login-api@v1`.
  - Declare the result types of the API client: `SignInResult` is a session body, `invalid-credentials` or `failed`, and `ProfileResult` is a profile body, `unauthorized` or `failed`.
  - Add a test helper that builds a stubbed `fetch` from one fixture file, read in place from `hsdd/contract/fixture/login-api/` (ADR-002). The stubbed `fetch` fails the test if the request differs from `request` in the file.
- **Size estimate:** ~9 files (~180 lines), <= 7 OpenSpec tasks
- **Gate:** node default
- **Verification:** The dev server serves the placeholder page on port 5173. It
  forwards a request for `/api/me` to port 3000: with no backend running,
  the answer is a proxy error and not the page.
- **Review tier:** gate-only
- **Dependencies:** none

### simple-login.web.2: API client and token storage

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002]
- **Scope:**
  - Add the API client in `web/src/api-client.ts`: `createApiClient(baseUrl, fetch)` returns `signIn(username, password)` and `fetchProfile(token)` (D1). The file imports only types, so that Node.js 24 runs it without a build step.
  - Make `signIn` return the session body for 200, `invalid-credentials` for 401 and `failed` for any other outcome (D4, D5).
  - Make `fetchProfile` return the profile body for 200, `unauthorized` for 401 and `failed` for any other outcome (D4, D5).
  - Test `failed` with the fixture `login-missing-password` and with a `fetch` that rejects. No test stubs a 5xx response, because no fixture has one (ADR-002).
  - Add the token storage module, which reads, saves and deletes the session token in `sessionStorage`.
- **Size estimate:** ~4 files (~220 lines), <= 6 OpenSpec tasks
- **Gate:** node default
- **Verification:** Every stubbed response in the tests comes from a fixture
  file. The API client writes no password and no session token to the
  console (RFC §9).
- **Review tier:** spot-check
- **Dependencies:** simple-login.web.1 (the types and the test helper)

### simple-login.web.3: Login and Home screens

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002]
- **Scope:**
  - Add the Login screen with the heading "Sign in", the fields Username and Password, the button "Sign in" and a message line under the button.
  - Disable the "Sign in" button while Username or Password is empty (AC-1.3). The screen does not trim the values.
  - Add the Home screen with the heading "Hello, {displayName}", the rows Username, Email and Member since, and the button "Sign out". Until Home receives a profile body, it shows only a message line and the button.
  - Format the value of Member since as D2 states.
  - Pass data and callbacks to both screens as props. The screens call neither the API client nor the token storage module.
- **Size estimate:** ~5 files (~210 lines), <= 6 OpenSpec tasks
- **Gate:** node default
- **Verification:** The tests find every heading, label and button by its
  visible text. With the profile body of the fixture `me-success-ayu`, Home
  shows "Hello, Ayu Lestari" and "14 March 2024".
- **Review tier:** spot-check
- **Dependencies:** simple-login.web.1 (the type of the profile body and the
  fixtures)

### simple-login.web.4: Session flow

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002]
- **Scope:**
  - Add the App component in place of the placeholder page. App shows Login if the token storage module holds no session token, and Home if it holds one.
  - Call `signIn` when the user presses "Sign in". If it returns a session body, save the session token and show Home (AC-1.1).
  - Show "Incorrect username or password." on Login if `signIn` returns `invalid-credentials` (AC-1.2).
  - Call `fetchProfile` each time Home opens, also after a page reload (AC-2.2), and pass the profile body to Home (AC-2.1).
  - Delete the session token and show Login with "Your session has expired. Please sign in again." if `fetchProfile` returns `unauthorized` (AC-2.3, D3).
  - Delete the session token and show Login when the user presses "Sign out" (AC-3.1, ADR-001).
  - Apply D5 if `signIn` or `fetchProfile` returns `failed`.
- **Size estimate:** ~3 files (~260 lines), <= 8 OpenSpec tasks
- **Gate:** node default
- **Verification:** In a browser with the backend on port 3000: `ayu` with
  `sunrise-42` reaches Home, a reload stays on Home, a wrong password shows
  the message of AC-1.2, and "Sign out" returns to Login. After the backend
  restarts, a reload of Home shows Login with the message of AC-2.3. With
  no backend, "Sign in" shows the message of D5.
- **Review tier:** full-review
- **Dependencies:** simple-login.web.2 (the API client and the token storage
  module), simple-login.web.3 (the Login and Home screens)

### Phase dependency graph

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    P1["simple-login.web.1<br/>Package and types"]
    P2["simple-login.web.2<br/>API client and token storage"]
    P3["simple-login.web.3<br/>Login and Home screens"]
    P4["simple-login.web.4<br/>Session flow"]

    P1 --> P2
    P1 --> P3
    P2 --> P4
    P3 --> P4

    style P1 fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style P2 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P3 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P4 fill:#d1fae5,stroke:#059669,color:#1e293b
```

## Governance updates (pending reconcile)

> Reconciled 2026-12-07 by hsdd-reconcile. Drained entries are in git history.
