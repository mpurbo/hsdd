# simple-login.web: Web App

- **Kind:** leaf-parent
- **Purpose:** Shows Login and Home in the browser and keeps the user signed in across a reload.
- **Team:** frontend developer
- **Owns:** the `web/` package, the Login and Home screens, the API client, session token storage, the Vite dev server configuration
- **Does not own:** the service, the root `package.json`, the integration run
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [hsdd/context/prd-simple-login.md (US-1 to US-3, Screens), hsdd/context/rfc-simple-login.md (§1, §2, §3, §6, §7, §9)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Tests run in Vitest with jsdom and Testing Library, with `fetch` stubbed by the fixtures of `login-api@v1` (ADR-003).

## Overview

- **Stack:** TypeScript, React 19, Vite (RFC §6).
- **Screens:** Login and Home, as sketched in the PRD. No router (RFC §6).
- **Session token:** The `token` that `POST /api/login` returns, kept in `sessionStorage` so that a reload keeps the user signed in (AC-2.2).
- **Rules:**
  - If the app holds a session token, it shows Home, and otherwise Login (AC-1.1, RFC §6).
  - Login does not submit while the username or the password is empty (AC-1.3).
  - If sign-in fails with `INVALID_CREDENTIALS`, Login shows "Incorrect username or password." (AC-1.2).
  - Home shows the display name, username, email and member-since date, written as "14 March 2024" (AC-2.1).
  - If the profile read fails with `UNAUTHORIZED`, the app forgets the token and shows Login with "Your session has expired. Please sign in again." (AC-2.3).
  - Sign out forgets the token and shows Login without a request (AC-3.1, ADR-001).

## Decisions

- **D1: API client.** `web/src/api.ts` exports `createApiClient(baseUrl)`, which returns `signIn(username, password)` and `fetchProfile(token)`.
  - Each call resolves, and never rejects, to `{ ok: true, value }` with the 200 body of `login-api@v1`, or to `{ ok: false, code }`.
  - `code` is an error code of `login-api@v1`, or `UNAVAILABLE` when the request gets no HTTP answer or an answer that `login-api@v1` does not describe.
  - The module uses only the global `fetch`, so it runs in Node.js 24 as well as in the browser.
  - The app passes an empty base URL, so its requests go to `/api` on its own origin (ADR-002).
- **D2: Script and dev server.** `web/package.json` has one npm script, `check`, which runs `tsc --noEmit` and then the Vitest suite once. The dev server is Vite's own command run in `web/` (`npx vite`), with `vite` a dev dependency of `web/`. `web/vite.config.ts` serves on port 5173 and proxies `/api` to `http://localhost:3000` (RFC §1, ADR-002).
- **D3: Error text by code.** The app chooses the text it shows from the error `code` of `login-api@v1` and never shows the API's `message`. If sign-in fails with `VALIDATION_FAILED`, which AC-1.3 normally prevents, Login shows "Enter your username and password."
- **D4: Expiry noticed at the next profile read.** Home reads the profile each time it is shown, also after a reload, and that read is the only place where the app notices an expired session. The app sets no timer and does not read `expiresAt`. Because `UNAUTHORIZED` also answers a token that the backend does not know, the first profile read after a backend restart shows the expired-session message too.
- **D5: Backend unreachable.** If a call ends with `UNAVAILABLE`, the app stays on the screen it shows and shows no new text. If the profile read on Home ends with `UNAVAILABLE`, Home shows its Sign out button and no details.
