# simple-login.web: Web App

- **Kind:** leaf-parent
- **Purpose:** Lets a user sign in, see their own profile and sign out in the browser.
- **Team:** frontend developer
- **Owns:** the `web/` package, the Login screen, the Home screen, the API client, where the browser keeps the session token, the dev proxy setting
- **Does not own:** the checking of credentials, the lifetime of a session, the profile data
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Sources:** [hsdd/context/prd-simple-login.md (US-1 to US-3, Screens, Scope), hsdd/context/rfc-simple-login.md (§1 to §3, §6 to §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Tests run in Vitest with jsdom and Testing Library, and stub `fetch` with the example payloads of `login-api@v1`. No test starts the service (RFC §7).

## Overview

- **Stack:** TypeScript, React 19, Vite, Vitest (RFC §6).
- **Screens:** Login and Home, as the PRD draws them. No router and no URL
  per screen (RFC §6).
- **Session token:** The token that `POST /api/login` returns. Kept in
  `sessionStorage` (RFC §6).
- **Which screen is shown:**
  - If the app holds no session token, it shows Login.
  - If the app holds a session token, it shows Home, also after a reload
    (AC-1.1, AC-2.2).
- **Rules:**
  - Login does not submit the form while the username or the password is
    empty (AC-1.3).
  - If `POST /api/login` answers 401, Login shows "Incorrect username or
    password." and stays on screen (AC-1.2).
  - Home shows the display name, the username, the email and the join date
    that `GET /api/me` returns (AC-2.1). It writes the date as
    "14 March 2024", as the PRD draws it.
  - If `GET /api/me` answers 401, the app removes the session token and
    shows Login with "Your session has expired. Please sign in again."
    (AC-2.3).
  - When the user presses Sign out, the app removes the session token and
    shows Login (AC-3.1). It calls no endpoint (RFC §3).

## Decisions

- **D1: The API client module.**
  - `web/src/api.ts` exports `createApiClient(baseUrl)`, which returns an object with the functions `signIn(username, password)` and `fetchProfile(token)`.
  - The client puts `baseUrl` before `/api/login` and `/api/me`. The web app passes an empty string, so that the browser calls its own origin (ADR-002). A caller outside the browser passes the address of the service.
  - `signIn` resolves to the success body of `POST /api/login`, and `fetchProfile` resolves to the success body of `GET /api/me`, as `login-api@v1` states them.
  - On an error answer, each function rejects with an `ApiError` whose `code` is the `code` of the error of `login-api@v1`.
  - If a call gets no answer, or an answer that `login-api@v1` does not state, the function rejects with an `ApiError` whose `code` is `UNEXPECTED`.
- **D2: A failure that the PRD does not state.** If a call of the API client
  rejects with the code `UNEXPECTED`, the screen that made the call shows
  "Something went wrong. Please try again." and the app keeps its session
  token.
