# simple-login.web: Web app

- **Kind:** leaf-parent
- **Purpose:** Show the Login and Home screens in the browser and keep the user signed in until the tab closes or the session expires.
- **Team:** frontend developer
- **Owns:** the `web/` package, the Login screen, the Home screen, sign out, the API client for the two endpoints, token storage in the browser, the messages on screen, the `/api` proxy of the dev server
- **Does not own:** accounts, password checks, session lifetime, the shape of the API, the root `package.json`, tests that run against the real service
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [`hsdd/context/prd-simple-login.md` (US-1, US-2, US-3, Screens, Scope, Success), `hsdd/context/rfc-simple-login.md` (§1, §2, §3, §6, §7, §8, §9)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Stub `fetch` with the example payloads of `login-api@v1`. No test in this node starts the service.

## Overview

The web app is a single-page app with two screens, Login and Home. It calls
the two endpoints of the contract `login-api@v1` (`hsdd/contract/login-api.md`,
not written yet). The app has no router and no URL per screen. One value, the
session token, decides which screen is shown (RFC §6).

- If the app has no token, it shows Login.
- If the app has a token, it shows Home.

Login screen:

- The user types a username and a password and presses Sign in.
- If the username or the password is empty, the form cannot be submitted
  (AC-1.3 of the PRD).
- If the sign-in succeeds, the app stores the token and shows Home (AC-1.1).
- If the API answers `INVALID_CREDENTIALS`, the app stays on Login and shows
  "Incorrect username or password." (AC-1.2).

Home screen:

- The app requests the profile with the stored token.
- Home shows the display name, the username, the email and the join date
  (AC-2.1). The PRD, section "Screens", shows the layout.
- The API sends the join date as a calendar date, `YYYY-MM-DD`. Home shows it
  as day, month name and year, for example "14 March 2024". Format the date
  without a time zone conversion. A conversion can move the date by one day.
- If the user reloads the page, the app still has the token and shows Home
  again (AC-2.2).
- If the session has expired, the app removes the token and shows Login with
  "Your session has expired. Please sign in again." (AC-2.3). See D4 in the
  Decisions section below.
- If the user presses Sign out, the app removes the token and shows Login
  (AC-3.1). The app sends no request, because the API has no endpoint for
  sign out. ADR-001 (`hsdd/adr/001-session-model.md`) records this.

Other rules:

- The API client must also run without a browser.
  `simple-login.integration` (`hsdd/spec/simple-login.integration.md`) runs
  it against the real service (RFC §7).
- The app chooses each message on screen by the error code and by the
  request that failed. It does not show the `message` field of the API error.
  See D1 in the Decisions section of the root spec.
- The app calls the API on the path `/api` of its own origin. In development
  the Vite dev server passes `/api` to the service. ADR-003
  (`hsdd/adr/003-one-repository-one-origin.md`) records this.
- The app never writes a password or a token to the console (RFC §9).

## Decisions

An entry marked "owner proxy" was decided while this spec was written, without
the owner, because the sources do not answer it. The owner should confirm or
change it.

- **D1. Stack.** The app is written in TypeScript with React 19 and is built
  with Vite. Tests use Vitest with jsdom and Testing Library (RFC §6, §7).
- **D2. No router.** The session token decides the screen, as the Overview
  describes (RFC §6).
- **D3. Token storage.** The app keeps the token in `sessionStorage`. The
  token survives a reload and is removed when the tab closes. The PRD puts
  "remembering me across browser sessions" out of scope (RFC §6).
- **D4. When a session counts as expired (owner proxy, 2026-12-07).**
  - The service decides whether a session has expired. The app does not run a
    timer on the `expiresAt` value of the sign-in response.
  - If the app has a stored token and `GET /api/me` answers 401, the app
    treats the session as expired.
  - The API uses one code, `UNAUTHORIZED`, for an expired token and for an
    unknown token (RFC §2.2). A restart of the service makes every token
    unknown. The user sees the "session has expired" message in that case
    too.
  - A user who stays on Home without a reload is not sent to Login when the
    30 minutes end. The app notices the expiry on the next profile request.
- **D5. Other failures (owner proxy, 2026-12-07).** The sources name no text
  for a service that cannot be reached or for an unexpected status.
  - The app shows "Something went wrong. Please try again."
  - If the failure happens during sign-in, the app stays on Login.
  - If the failure happens while Home loads the profile, the app keeps the
    token, shows the message in place of the profile and keeps the Sign out
    button. A reload tries again.

## Phase Plan

**Default gate:** `npm --prefix web run typecheck && npm --prefix web test && npm --prefix web run build`

| Phase | Name | Tier | Size | Depends on | Collides with |
|------:|------|------|------|------------|---------------|
| simple-login.web.1 | Skeleton, types and test rig | gate-only | ~250 loc, ≤6 tasks | none | simple-login.web.4 |
| simple-login.web.2 | API client | spot-check | ~340 loc, ≤6 tasks | simple-login.web.1 | none |
| simple-login.web.3 | Login and Home screens | spot-check | ~380 loc, ≤7 tasks | simple-login.web.1 | none |
| simple-login.web.4 | Session and composition | full-review | ~380 loc, ≤8 tasks | simple-login.web.1, simple-login.web.2, simple-login.web.3 | simple-login.web.1 |

This plan follows the ordering policy `interfaces-first`, which
`hsdd/conventions.md` names on its line `**Ordering policy:**`.

- Run `npm --prefix web ci` once before the default gate. The gate does not
  install the dependencies.
- The sizes count the test code too.
- A Scope sentence marked "owner proxy" was decided while this plan was
  written, without the owner, because the sources do not answer it. The owner
  should confirm or change it.

### simple-login.web.1: Skeleton, types and test rig

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the `web/` package with its own `package.json`, React 19, TypeScript, Vite, Vitest with jsdom, and Testing Library (D1 in the Decisions section above). Install every dependency that this node needs, so that no later phase edits `web/package.json`.
  - Add four scripts to `web/package.json`: `dev` starts the Vite dev server, `typecheck` runs `tsc --noEmit`, `test` runs `vitest run`, and `build` runs `vite build`.
  - Configure the Vite dev server to listen on port 5173 and to pass each request under the path `/api` to `http://localhost:3000` (ADR-003, `hsdd/adr/003-one-repository-one-origin.md`). The proxy does not change the path, because the paths of the service start with `/api`.
  - Add `web/index.html`, `web/src/main.tsx` and a placeholder `web/src/App.tsx` that shows the text "Simple Login". Phase simple-login.web.4 replaces the placeholder.
  - Add `web/src/api/types.ts` with the types of `login-api@v1` (`hsdd/contract/login-api.md`), written by hand from `hsdd/contract/schema/login-api.schema.json`. The sign-in result has `token`, `tokenType` and `expiresAt`. The profile has `id`, `username`, `displayName`, `email` and `memberSince`. All eight fields are strings. The error body is `{ "error": { "code", "message" } }`, and `code` is `VALIDATION_FAILED`, `INVALID_CREDENTIALS` or `UNAUTHORIZED`.
  - Add the result types of the API client to the same file. The result of a sign-in has a field `kind` with one of four values: `signed-in` (with `token` and `expiresAt`), `invalid-credentials`, `validation-failed` or `failed`. The result of a profile request has a field `kind` with one of three values: `profile` (with `profile`), `unauthorized` or `failed`.
  - Add the type `ApiClient` to the same file. It has two functions: `signIn(username, password)` returns a promise of the sign-in result, and `fetchProfile(token)` returns a promise of the profile result. This phase writes the types only. Phase simple-login.web.2 writes the functions.
  - Add `web/src/messages.ts` with the four texts that the user can read: "Incorrect username or password.", "Your session has expired. Please sign in again.", "Something went wrong. Please try again." and "Loading your profile..." (the last text is an owner proxy decision, 2026-12-07). No other file of the app holds a text of a message.
  - Add the test helper `web/test/fixtures.ts` with `loadCase(name)`. It reads one example file of `hsdd/contract/fixture/login-api/` from that directory with `node:fs`. The `web/` package keeps no copy of an example file (ADR-002, `hsdd/adr/002-shared-example-payloads.md`).
  - Add `stubFetch(cases)` to the same helper. It returns a function that a test uses in place of `fetch`. The function answers call number 1 with the `response` of case number 1, call number 2 with the `response` of case number 2, and so on. It rejects a call that has no case left. It records the method, the path, the headers and the JSON body of each call, so that a test can compare them with the `request` of the case.
  - Add one test that loads each of the 12 example files with `loadCase`, and one test that renders the placeholder.
- **Size estimate:** ~11 files (~250 lines), <= 6 OpenSpec tasks
- **Gate:** node default
- **Verification:** `npm --prefix web run dev` serves the placeholder page on port 5173. A request to `/api/me` on port 5173 is passed on to port 3000. With no service running, the answer is a proxy error and not the page of the app.
- **Review tier:** gate-only
- **Collides with:** [simple-login.web.4]. Both phases edit `web/src/App.tsx` and `web/src/main.tsx`.
- **Dependencies:** No phase of this node. The contract `login-api@v1` and its example files must exist. The root spec (`hsdd/spec/simple-login.md`), section "Dev flow", lets this node start when `login-api@v1` is stable.

### simple-login.web.2: API client

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Scope:**
  - Add `web/src/api/client.ts` with `createApiClient(options)`. It returns an object of the type `ApiClient` of `web/src/api/types.ts`. `options.baseUrl` is put in front of each path. Its default is the empty string, so that the browser calls `/api` on its own origin (ADR-003, `hsdd/adr/003-one-repository-one-origin.md`). `options.fetch` is the function that sends each request. Its default is the global `fetch`.
  - Add `signIn(username, password)`. It sends `POST /api/login` with the header `Content-Type: application/json` and a JSON body with the fields `username` and `password`, unchanged. Status 200 gives the result kind `signed-in` with the `token` and the `expiresAt` of the answer. Status 401 with the code `INVALID_CREDENTIALS` gives `invalid-credentials`. Status 400 with the code `VALIDATION_FAILED` gives `validation-failed`. Every other outcome gives `failed`.
  - Add `fetchProfile(token)`. It sends `GET /api/me` with the header `Authorization: Bearer {token}` and no body (ADR-001, `hsdd/adr/001-session-model.md`). Status 200 gives the result kind `profile` with the profile of the answer. Status 401 with the code `UNAUTHORIZED` gives `unauthorized`. Every other outcome gives `failed`.
  - Return `failed` from both functions, and never throw, in three cases: `fetch` rejects, the status and `error.code` are not one of the pairs above, or the body is not JSON with the fields of the contract. The client decides by the status and by `error.code`, never by `error.message`. It ignores a field of an answer that it does not know.
  - Leave the check for an empty field to the Login screen. The client sends an empty `username` or `password` unchanged, because `simple-login.integration` (`hsdd/spec/simple-login.integration.md`) uses the client to get the `VALIDATION_FAILED` answer from the real service.
  - Keep `web/src/api/client.ts` free of run-time imports and of `enum`. It imports types only, with `import type`. Node.js 24 can then run the file directly, and `simple-login.integration` can import it without a browser (owner proxy, 2026-12-07).
  - Keep the password and the token out of the console. The client makes no `console` call (RFC §9, `hsdd/context/rfc-simple-login.md`).
  - Add tests that use each of the 12 example files of `hsdd/contract/fixture/login-api/`, through `loadCase` and `stubFetch` of `web/test/fixtures.ts`. Each test answers with the `response` of one file and checks the result kind. If the client can send the `request` of the file, the test also compares the request that the client sent with it. The client cannot send the `request` of three files: `login.validation-failed.missing-field`, `login.validation-failed.not-a-string` and `me.unauthorized.no-header`.
  - Add two tests that have no example file: a `fetch` that rejects, and an answer with status 500 and an empty body. Both give `failed`. The Validation section of `login-api@v1` (`hsdd/contract/login-api.md`) says that these two cases are outside the contract and have no example file.
- **Size estimate:** ~2 files (~340 lines), <= 6 OpenSpec tasks
- **Gate:** node default
- **Verification:** A short Node.js 24 script, outside Vitest and outside a browser, imports `web/src/api/client.ts` and calls `signIn` with a `fetch` function of its own. The call returns a result. The test output names each of the 12 example files.
- **Review tier:** spot-check
- **Dependencies:** simple-login.web.1, for the types of `web/src/api/types.ts` and the test helper `web/test/fixtures.ts`.

### simple-login.web.3: Login and Home screens

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002]
- **Scope:**
  - Add the Login screen as `web/src/screens/LoginScreen.tsx`. From top to bottom it shows the heading "Sign in", a field with the label "Username", a field with the label "Password" that hides what the user types, the button "Sign in", and the message that the screen gets as a prop (PRD, `hsdd/context/prd-simple-login.md`, section "Screens"). With no message, nothing is shown below the button.
  - Report a sign-in from the Login screen through a callback prop, with the two values exactly as the user typed them. The screen does not remove spaces. The screen calls no API and reads no storage.
  - Disable the Sign in button while the username or the password has no character. Pressing Enter in a field in that state reports no sign-in (AC-1.3 of the PRD). A value that has only spaces counts as filled, because the service compares the values exactly as they are sent (owner proxy, 2026-12-07).
  - Disable the Sign in button while the prop `busy` is true, so that one press sends one request.
  - Add the Home screen as `web/src/screens/HomeScreen.tsx`. It gets one of three states as a prop: loading, a profile, or failed. It calls no API and reads no storage.
  - Show the profile state of Home as the heading "Hello, {displayName}" and three rows with the labels "Username", "Email" and "Member since" (AC-2.1 of the PRD, and the PRD section "Screens"). The screen does not show the `id` of the profile.
  - Show "Loading your profile..." in the loading state of Home (owner proxy, 2026-12-07). Show "Something went wrong. Please try again." in the failed state, in place of the profile (D5 in the Decisions section above). Both texts come from `web/src/messages.ts`.
  - Show the button "Sign out" in all three states of Home. The button reports through a callback prop.
  - Add `formatMemberSince(date)` in `web/src/format/memberSince.ts`. It turns `2024-03-14` into "14 March 2024" and `2025-01-09` into "9 January 2025". The day has no leading zero. The function builds the text from the three numbers of the string and makes no time zone conversion. The month name is English in every browser language (owner proxy, 2026-12-07).
  - Add tests with Testing Library for both screens and for `formatMemberSince`. The Home tests render the `response.body` of the example files `me.success.ayu` and `me.success.budi`, read with `loadCase` of `web/test/fixtures.ts`. One test proves that the text of the date does not depend on the time zone of the machine.
- **Size estimate:** ~6 files (~380 lines), <= 7 OpenSpec tasks
- **Gate:** node default
- **Verification:** The screen tests look for the same headings, labels and button texts as the Scope lists. The two screens are first visible in a browser after phase simple-login.web.4.
- **Review tier:** spot-check
- **Dependencies:** simple-login.web.1, for the profile type of `web/src/api/types.ts`, the texts of `web/src/messages.ts` and the test helper `web/test/fixtures.ts`.

### simple-login.web.4: Session and composition

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002]
- **Scope:**
  - Add `web/src/session/tokenStore.ts` with `readToken()`, `writeToken(token)` and `clearToken()`. It keeps the token in `sessionStorage` under the key `simple-login.token` (D3 in the Decisions section above). It stores nothing else, also not `expiresAt`.
  - Replace the placeholder `web/src/App.tsx` with the app that chooses the screen by the token (D2 in the Decisions section above). If the token store has no token, the app shows Login. If the token store has a token, the app shows Home in the loading state and calls `fetchProfile` with that token. The same happens after a reload of the page (AC-2.2 of the PRD, `hsdd/context/prd-simple-login.md`).
  - Call `signIn` when the Login screen reports a sign-in, and set `busy` until the result arrives. The result `signed-in` stores the token and shows Home (AC-1.1). The result `invalid-credentials` keeps Login and shows "Incorrect username or password." (AC-1.2). The result `failed` keeps Login and shows "Something went wrong. Please try again." (D5 in the Decisions section above). The result `validation-failed` does the same as `failed` (owner proxy, 2026-12-07).
  - Show the result of `fetchProfile` on Home. The result `profile` shows the profile. The result `unauthorized` removes the token and shows Login with "Your session has expired. Please sign in again." (AC-2.3, and D4 in the Decisions section above). The result `failed` keeps the token and shows the failed state of Home (D5).
  - Remove the token and show Login without a message when the user presses Sign out (AC-3.1). The app sends no request, because the API has no endpoint for sign out (ADR-001, `hsdd/adr/001-session-model.md`).
  - Remove the message on Login when a new sign-in starts.
  - Run no timer on `expiresAt`. The app learns that a session has ended only from the result `unauthorized` (D4).
  - Create the API client with `createApiClient()` in `web/src/main.tsx` and pass it to the app as a prop, so that a test passes a client with a stubbed `fetch`.
  - Keep the password and the token out of the console (RFC §9, `hsdd/context/rfc-simple-login.md`). Add a test that watches `console` during a sign-in, a profile request and a sign out, and finds neither value in any call.
  - Add one test per acceptance criterion AC-1.1, AC-1.2, AC-2.2, AC-2.3 and AC-3.1. The tests use `createApiClient` with `stubFetch` of `web/test/fixtures.ts` and these example files: `login.success.ayu`, `me.success.ayu`, `login.invalid-credentials.wrong-password`, `login.invalid-credentials.unknown-user`, `me.unauthorized.expired-token` and `me.unauthorized.unknown-token`. Each test writes the expected message as text in the test and does not import it from `web/src/messages.ts`.
  - Add two tests for D5, one for a failure during the sign-in and one for a failure while Home loads the profile. These two tests have no example file. Each passes a `fetch` that rejects, written in the test.
  - Check in the test of AC-3.1 that Sign out sends no request, and in the test of AC-2.3 that `sessionStorage` has no token afterwards.
- **Size estimate:** ~5 files (~380 lines), <= 8 OpenSpec tasks
- **Gate:** node default
- **Verification:** With the service running, sign in as `ayu` with `sunrise-42`, see the profile, reload and still see it, then sign out and see Login. A wrong password keeps Login and shows the message. With no service running, Sign in shows "Something went wrong. Please try again.", and the browser console shows no password and no token. If the service is not built yet, check only the case with no service.
- **Review tier:** full-review
- **Collides with:** [simple-login.web.1]. Both phases edit `web/src/App.tsx` and `web/src/main.tsx`.
- **Dependencies:** simple-login.web.2, for `createApiClient`. simple-login.web.3, for the two screens and `formatMemberSince`. simple-login.web.1, for `web/src/messages.ts` and the test helper `web/test/fixtures.ts`.

## Phase dependency graph

An arrow points from a phase to a phase that needs it. This is the opposite
direction of the diagram in the root spec.

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    P1["simple-login.web.1<br/>Skeleton, types and test rig"]
    P2["simple-login.web.2<br/>API client"]
    P3["simple-login.web.3<br/>Login and Home screens"]
    P4["simple-login.web.4<br/>Session and composition"]
    X1["simple-login.backend<br/>produces login-api@v1"]

    P1 --> P2
    P1 --> P3
    P1 --> P4
    P2 --> P4
    P3 --> P4
    X1 -. "login-api@v1" .-> P1

    style P1 fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style P2 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P3 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P4 fill:#d1fae5,stroke:#059669,color:#1e293b
    style X1 fill:#fef3c7,stroke:#d97706,color:#1e293b
```

- The dashed edge is the contract. No phase of this node waits for a phase
  of `simple-login.backend`, because every test of this node uses the example
  files of the contract.
- Phases simple-login.web.2, simple-login.web.3 and simple-login.web.4 read
  the example files through the test helper of phase simple-login.web.1, so
  the diagram draws the contract edge once.

## Governance updates (pending reconcile)

> Emitted by hsdd-phase-plan on 2026-12-07. Drained by hsdd-reconcile;
> do not apply by hand.

> Reconciled 2026-12-07 by hsdd-reconcile. Drained entries are in git history.
