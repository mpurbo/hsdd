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
- **D3: Error text by code.** The app chooses the text it shows from the error `code` of `login-api@v1` and never shows the API's `message`. If sign-in fails with `VALIDATION_FAILED`, which AC-1.3 normally prevents, Login shows "Enter your username and password." After a failed sign-in, Login keeps both fields as typed, and its message line changes only when a sign-in ends with `INVALID_CREDENTIALS` or `VALIDATION_FAILED`.
- **D4: Expiry noticed at the next profile read.** Home reads the profile each time it is shown, also after a reload, and that read is the only place where the app notices an expired session. The app sets no timer and does not read `expiresAt`. Because `UNAUTHORIZED` also answers a token that the backend does not know, the first profile read after a backend restart shows the expired-session message too.
- **D5: Backend unreachable.** If a call ends with `UNAVAILABLE`, the app stays on the screen it shows and shows no new text. If the profile read on Home ends with `UNAVAILABLE`, Home shows its Sign out button and no details.

## Phase Plan

**Default gate:** `cd web && npm run check`

| Phase | Name | Tier | Size | Depends on |
|------:|------|------|------|------------|
| simple-login.web.1 | Package, types and fixture stub | gate-only | ~250 loc, ≤5 tasks | none |
| simple-login.web.2 | API client and token storage | spot-check | ~300 loc, ≤4 tasks | simple-login.web.1 |
| simple-login.web.3 | Screens and entry point | full-review | ~400 loc, ≤8 tasks | simple-login.web.2 |

Ordering policy: interfaces-first, as `hsdd/conventions.md` names it.

### simple-login.web.1: Package, types and fixture stub

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the `web/` package with npm and `"type": "module"`, with React 19, TypeScript, Vite, Vitest, jsdom and Testing Library.
  - Add the npm script `check` and the dev server settings of D2 in `web/vite.config.ts`, with Vitest's jsdom environment in the same file.
  - Create `web/tsconfig.json` in strict mode with `erasableSyntaxOnly` and `verbatimModuleSyntax`, so that `tsc` rejects syntax that Node.js 24 cannot strip (D1).
  - Create `web/src/types.ts` with `LoginSuccess` and `Profile` (the 200 bodies of `login-api@v1`), the result type of D1 and the `ApiClient` interface of D1. `signIn` fails only with `VALIDATION_FAILED`, `INVALID_CREDENTIALS` or `UNAVAILABLE`, and `fetchProfile` only with `UNAUTHORIZED` or `UNAVAILABLE`.
  - Create `web/test/fixtures.ts` with `loadCase(name)`, which reads one fixture of `login-api@v1` in place (ADR-003), and `stubFetch(...names)`, a `fetch` stub that answers the n-th request with the response of the n-th named case. The stub fails the test if a request differs from its case in method, path, the case's headers or the body, and it reads `{{token}}` as the `token` of `login-ayu.json` or `login-budi.json`, for the account that `given` names.
- **Size estimate:** ~6 files (~250 lines), <= 5 tasks
- **Gate:** node default
- **Verification:** The dev server starts on port 5173 and forwards a request under `/api` to port 3000. `stubFetch` answers `me-ayu` only when the request carries the token of `login-ayu.json`.
- **Review tier:** gate-only
- **Dependencies:** `login-api@v1` marked stable, with its schema and fixtures in the tree. simple-login.backend need not have shipped anything.

### simple-login.web.2: API client and token storage

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-003]
- **Scope:**
  - Create `web/src/api.ts` with `createApiClient(baseUrl)` (D1). The file imports only with `import type`, so that Node.js 24 loads it with no build step.
  - Make the client decide each result by the status and `error.code`, never by `message` (D3). `UNAVAILABLE` (D1) also covers a status and code pair that `login-api@v1` does not give for the endpoint, a 200 body in which a field of its table is missing or not a string, and a body that is not JSON.
  - Test the client with `stubFetch` against every fixture case that `signIn` or `fetchProfile` can send, and against a rejected `fetch` and a 502 answer with a text body.
  - Create `web/src/session.ts` with `readToken()`, `saveToken(token)` and `forgetToken()`, which keep the session token in `sessionStorage` under the key `simple-login.token`, so that a reload keeps the user signed in (AC-2.2, RFC §6).
- **Size estimate:** ~4 files (~300 lines), <= 4 tasks
- **Gate:** `cd web && npm run check && node src/api.ts`
- **Verification:** Node.js 24 loads `web/src/api.ts` directly, and a call to a port where nothing listens resolves to `UNAVAILABLE` instead of throwing.
- **Review tier:** spot-check
- **Dependencies:** simple-login.web.1, for the types and `stubFetch`. `login-api@v1` fixtures; simple-login.backend need not have shipped anything.

### simple-login.web.3: Screens and entry point

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Scope:**
  - Create the Login screen with the heading "Sign in", the fields Username and Password (a password field), the button Sign in and one message line below the button (PRD Screens). Sign in stays disabled while the username or the password has no characters (AC-1.3), and Login sends both values exactly as typed, with no trimming.
  - Show the message of a failed sign-in by its `code` (D3): "Incorrect username or password." for `INVALID_CREDENTIALS` (AC-1.2). If sign-in ends with `UNAVAILABLE`, Login keeps its fields and message line as they are (D5).
  - Create the Home screen with the heading "Hello, {display name}", the rows Username, Email and Member since, and the button Sign out (AC-2.1, PRD Screens). Home writes `memberSince` as "14 March 2024", built from the year, month and day of the string with English month names, so that no time zone shifts the day.
  - Make Home show only its Sign out button while the profile read of D4 is pending, and keep that view if the read ends with `UNAVAILABLE` (D5). An answer that arrives after Home is left changes nothing.
  - Create `web/src/App.tsx`, which shows Home if `sessionStorage` holds a session token and Login otherwise (AC-1.1, AC-2.2, RFC §6). After a successful sign-in, App saves the token and shows Home.
  - Make Sign out forget the token and show an empty Login, with no request (AC-3.1, ADR-001).
  - Make App forget the token and show Login with "Your session has expired. Please sign in again." if the profile read ends with `UNAUTHORIZED` (AC-2.3, D4).
  - Create the entry point `web/index.html` and `web/src/main.tsx`, which renders App with `createApiClient('')` (D1).
- **Size estimate:** ~11 files (~400 lines), <= 8 tasks
- **Gate:** node default
- **Verification:** In the browser, Login and Home show the headings, fields, rows and texts of this Scope. With the backend running, `ayu` signs in, a reload keeps Home and Sign out returns to Login. With the backend stopped, Sign in changes nothing on the screen.
- **Review tier:** full-review
- **Dependencies:** simple-login.web.2, for the API client and the token storage functions, and through it simple-login.web.1, for `stubFetch`. `login-api@v1` fixtures; simple-login.backend need not have shipped anything for the gate, and the browser check of Verification uses its running service once it has shipped.

### Phase dependency graph

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    B["simple-login.backend"]
    P1["simple-login.web.1<br/>Package, types and fixture stub"]
    P2["simple-login.web.2<br/>API client and token storage"]
    P3["simple-login.web.3<br/>Screens and entry point"]

    P1 --> P2
    P2 --> P3
    B -. "login-api@v1 (fixtures)" .-> P1
    B -. "login-api@v1 (fixtures)" .-> P2
    B -. "login-api@v1 (fixtures)" .-> P3

    style B fill:#fef3c7,stroke:#d97706,color:#1e293b
    style P1 fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style P2 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P3 fill:#d1fae5,stroke:#059669,color:#1e293b
```

## Governance updates (pending reconcile)

> Reconciled 2026-12-08 by hsdd-reconcile. Drained entries are in git history.

> Emitted by hsdd-phase-plan on 2026-12-08: rewrite of the unshipped phase
> simple-login.web.3, whose Scope now cites D5. No governance changes.
> Drained by hsdd-reconcile; do not apply by hand.
