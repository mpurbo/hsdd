# simple-login.web: Web App

- **Kind:** leaf-parent
- **Purpose:** Lets a registered user sign in, see their own profile on the Home screen, and sign out, in a browser.
- **Team:** frontend
- **Owns:** the `web/` package, the Login screen, the Home screen, the API client, where the browser keeps the session token, the `/api` proxy setting of the Vite dev server
- **Does not own:** the accounts, password checks, the session store, the expiry time of a session
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [hsdd/context/prd-simple-login.md (User stories, Screens, Scope), hsdd/context/rfc-simple-login.md (§1 to §3, §6 to §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** The tests stub `fetch` with the example payloads of `login-api@v1` (ADR-003). They need no running backend.

## Overview

- **Login:**
  - If the username or the password is empty, the app sends no sign-in
    request (AC-1.3).
  - If `POST /api/login` answers 200, the app keeps the session token from
    the answer and shows Home (AC-1.1).
  - If `POST /api/login` answers 401, Login shows "Incorrect username or
    password." (AC-1.2).
- **Home:**
  - Home sends the session token with `GET /api/me` and shows the profile
    from the answer, with the join date as `14 March 2024` (AC-2.1).
  - If `GET /api/me` answers 401, the app removes the session token and
    shows Login with "Your session has expired. Please sign in again."
    (AC-2.3).
  - When the user presses Sign out, the app removes the session token and
    shows Login. It sends no request (AC-3.1, ADR-001).

## Decisions

- **D1: Stack.** TypeScript, React 19 and Vite. The tests use Vitest with
  jsdom and Testing Library (RFC §6, §7).
- **D2: No router.** The app has no router and no URL per screen. If the
  app holds no session token, it shows Login. If the app holds a session
  token, it shows Home (RFC §6).
- **D3: Token storage.** The app keeps the session token in
  `sessionStorage`. The session token survives a page reload (AC-2.2) and
  is gone when the tab closes, because the PRD excludes remember-me across
  browser sessions (RFC §6).

## Open questions

| ID | Question | Status | Waits on | Affects |
|----|----------|--------|----------|---------|
| OQ-W1 | Does Home send the user to Login when the session expires while the page stays open? | OPEN | ext: product | simple-login.web |
| OQ-W2 | What does the app show when the backend is unreachable or answers with a status that `login-api@v1` does not list? | OPEN | ext: product | simple-login.web |

### OQ-W1: Expiry while Home stays open

AC-2.3 does not say when the app notices an expired session. Home reads
the profile once, so without a further rule the app notices only at the
next page reload. The answer to `POST /api/login` carries `expiresAt`, so
the app could also run a timer.

### OQ-W2: Backend unreachable

The PRD gives a text for a wrong password and for an expired session
only. It gives no text and no screen for a failed request on Login or on
Home.

## Phase Plan

**Default gate:** `npm --prefix web run check`

| Phase | Name | Tier | Size | Depends on |
|------:|------|------|------|------------|
| simple-login.web.1 | Package and interfaces | gate-only | ~180 lines, <= 7 tasks | none |
| simple-login.web.2 | API client and token store | spot-check | ~260 lines, <= 6 tasks | simple-login.web.1 |
| simple-login.web.3 | Login and Home screens | spot-check | ~220 lines, <= 6 tasks | simple-login.web.1 |
| simple-login.web.4 | Sign-in, profile and sign-out flows | full-review | ~240 lines, <= 8 tasks | simple-login.web.2, simple-login.web.3 |

- **Ordering policy:** interfaces-first.
- **Open questions:** No phase waits for OQ-W1 or OQ-W2.
  simple-login.web.4 says what the app does while each is open.

### simple-login.web.1: Package and interfaces

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the `web/` package with the stack of D1 and a page that renders an empty app.
  - Configure the port of the Vite dev server and its `/api` proxy (ADR-002).
  - Add the script `check` to `web/package.json`. It runs `tsc --noEmit`, `vitest run` and `vite build`, and stops at the first failure.
  - Add the TypeScript types of `loginResult`, `profile` and `error`, as the schema of `login-api@v1` defines them.
  - Add the types of the API client in `web/src/api-client.ts`: `signIn(username, password)` and `fetchProfile(token)`. Each returns one result for each answer that `login-api@v1` lists, and the result `failed` for anything else.
  - Add the type of the token store, which reads, saves and removes the session token in the browser.
  - Add a test helper that makes the stubbed answer of `fetch` from one example payload of `login-api@v1` (ADR-003). A test loads every example payload through the helper.
- **Size estimate:** ~10 files (~180 lines), <= 7 OpenSpec tasks
- **Gate:** node default
- **Verification:** The dev server serves the empty page on port 5173. A
  request to `/api/me` on that port reaches port 3000.
- **Review tier:** gate-only
- **Dependencies:** none

### simple-login.web.2: API client and token store

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Add `signIn` to `web/src/api-client.ts`. It sends `POST /api/login` and returns the result for the answer.
  - Add `fetchProfile` to the same file. It sends `GET /api/me` with the session token and returns the result for the answer.
  - Return the result `failed` from both functions when the backend is unreachable, or when its answer is not one that `login-api@v1` lists.
  - Add the token store on `sessionStorage` (D3).
  - Test both functions with every example payload of `login-api@v1` as the answer of `fetch`. The tests of `failed` use a rejected `fetch` and a status 500, because no example payload covers them.
- **Size estimate:** ~4 files (~260 lines), <= 6 OpenSpec tasks
- **Gate:** node default
- **Verification:** The test report names one test for each example payload
  and two for `failed`. In a browser, a saved session token survives a
  reload and is absent in a new tab.
- **Review tier:** spot-check
- **Dependencies:** simple-login.web.1 (the types of the API client and of
  the token store, the test helper)

### simple-login.web.3: Login and Home screens

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-003]
- **Scope:**
  - Add the Login screen: the heading "Sign in", the fields "Username" and "Password", the button "Sign in", and under the button a place for one message.
  - Make Login pass the username and the password to its caller when the user presses "Sign in". If the username or the password is empty, Login passes nothing (AC-1.3).
  - Add the Home screen: the heading "Hello, " followed by `displayName`, the rows "Username", "Email" and "Member since", and the button "Sign out". Home tells its caller when the user presses "Sign out".
  - Show `memberSince` as the day, the English month name and the year: `2024-03-14` shows as `14 March 2024`. The time zone of the browser does not change the date.
  - Give each screen its data from its caller. Neither screen sends a request or reads the session token.
  - Test Home with the `profile` of the example payload `me-200` (ADR-003).
- **Size estimate:** ~5 files (~220 lines), <= 6 OpenSpec tasks
- **Gate:** node default
- **Verification:** Home with the `profile` of `me-200` shows "Hello, Ayu
  Lestari" and "14 March 2024", also in a browser whose time zone is behind
  UTC. Login passes nothing while a field is empty.
- **Review tier:** spot-check
- **Dependencies:** simple-login.web.1 (the type of `profile`, the test
  helper)

### simple-login.web.4: Sign-in, profile and sign-out flows

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-003]
- **Scope:**
  - Show Login or Home by the rule of D2. The app reads the saved session token at page load, so a reload keeps the user signed in (AC-2.2).
  - Save the session token and show Home when `signIn` succeeds (AC-1.1).
  - Show "Incorrect username or password." on Login when `POST /api/login` answers 401 (AC-1.2).
  - Read the profile with `fetchProfile` once each time Home appears, and show it (AC-2.1). The app runs no timer on `expiresAt` (OQ-W1).
  - Remove the session token and show Login with "Your session has expired. Please sign in again." when `GET /api/me` answers 401 (AC-2.3).
  - Remove the session token and show Login when the user presses "Sign out". The app sends no request (AC-3.1, ADR-001).
  - Keep the session token and the screen unchanged, and show no new text, when a result is `failed` (OQ-W2).
  - Add one test for each of AC-1.1, AC-1.2, AC-1.3, AC-2.1, AC-2.2, AC-2.3 and AC-3.1, with its id in the test name. Each test runs the whole app with example payloads as the answers of `fetch` (ADR-003).
- **Size estimate:** ~3 files (~240 lines), <= 8 OpenSpec tasks
- **Gate:** node default
- **Verification:** When the backend runs on port 3000, `ayu` with
  `sunrise-42` reaches Home, a reload stays on Home, and a wrong password
  shows its text on Login. "Sign out" returns to Login, and the network tab
  of the browser shows no request. After the saved session token is changed
  by hand, a reload shows Login with the expiry text.
- **Review tier:** full-review
- **Dependencies:** simple-login.web.2 (`signIn`, `fetchProfile`, the token
  store), simple-login.web.3 (Login, Home)

## Phase dependency graph

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    P1["simple-login.web.1<br/>Package and interfaces"]
    P2["simple-login.web.2<br/>API client and token store"]
    P3["simple-login.web.3<br/>Login and Home screens"]
    P4["simple-login.web.4<br/>Sign-in, profile, sign-out"]

    P1 --> P2
    P1 --> P3
    P2 --> P4
    P3 --> P4

    style P1 fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style P2 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P3 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P4 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
```

## Governance updates (pending reconcile)

> Reconciled 2026-12-08 by hsdd-reconcile. Drained entries are in git history.
