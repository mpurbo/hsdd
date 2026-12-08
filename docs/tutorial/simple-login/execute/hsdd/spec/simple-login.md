# simple-login: Simple Login

- **Kind:** internal
- **Purpose:** Lets a registered user sign in, see their own profile and sign out, on a developer laptop.
- **Owns:** the split into backend, web app and integration, the cross-cutting decisions ADR-001 to ADR-003
- **Does not own:** the service, the web app, the root `package.json` and its scripts
- **Consumes:** none
- **Produces:** none
- **Sources:** [hsdd/context/prd-simple-login.md, hsdd/context/rfc-simple-login.md]
- **Decomposes into:** simple-login.backend, simple-login.web, simple-login.integration
- **Isolation strategy:** The backend and the web app each test against the fixtures of `login-api@v1`; simple-login.integration runs the two together.

## Overview

- **Primary flows:** A user signs in (US-1), sees their profile on Home (US-2) and signs out (US-3).
- **Hard constraints:**
  - Exactly two endpoints (`POST /api/login`, `GET /api/me`).
  - No database. Two built-in demo accounts.
  - Local laptop only.
  - No sign-up, password reset, profile editing, remember-me, multi-factor sign-in or rate limiting.
- **Success criteria:**
  - A demo user reaches Home in under 3 seconds after pressing Sign in.
  - Every acceptance criterion passes in a scripted test.

## Child nodes

| Node | Team | Purpose | Consumes | Produces | Spec file |
|------|------|---------|----------|----------|-----------|
| simple-login.backend | backend developer | Checks a user's password, issues a session token and answers the profile of the token's user. | none | login-api@v1 | `hsdd/spec/simple-login.backend.md` |
| simple-login.web | frontend developer | Shows Login and Home in the browser and keeps the user signed in across a reload. | login-api@v1 | none | `hsdd/spec/simple-login.web.md` |
| simple-login.integration | frontend developer | Runs the real backend and the web app's API client together and owns the root scripts. | login-api@v1 | none | `hsdd/spec/simple-login.integration.md` |

## Dependencies

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart LR
    backend["simple-login.backend"]
    web["simple-login.web"]
    integration["simple-login.integration"]

    backend -- "contract: login-api@v1" --> web
    backend -- "contract: login-api@v1" --> integration
    backend -- "hard: the service's start and replay scripts (simple-login.backend D1)" --> integration
    web -- "hard: the web app's API client and dev server (simple-login.web D1, D2)" --> integration

    style backend fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style web fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style integration fill:#d1fae5,stroke:#059669,color:#1e293b
```

- **Lane 1:** simple-login.backend and simple-login.web run in parallel once `login-api@v1` is stable.
- **Lane 2:** simple-login.integration waits until simple-login.backend and simple-login.web have shipped.

## Decisions

- **ADR-001: Session model.** The session is an opaque bearer token that the backend holds in memory and that lasts 30 minutes from sign-in, and there is no logout endpoint, so signing out means the web app forgets its token (RFC §3). It spans the backend, which issues and checks the token, and the web app, which stores it and signs out without a request.
- **ADR-002: One repository, one origin in development.** One repository holds the `backend/` and `web/` packages, each with its own `package.json`, and a root `package.json`, all managed with npm; in development the Vite dev server on port 5173 proxies `/api` to the backend on port 3000, so the browser sees one origin and CORS stays off (RFC §1, §8, §9). It fixes how all three child nodes lay out and start their code.
- **ADR-003: Shared example payloads.** Both sides test against the same example payloads, one JSON file per case, kept as the fixtures of `login-api@v1`: the backend proves that its real answers match them, and the web app uses them as its stubbed answers (RFC §7). It binds the backend's tests, the web app's tests and the integration run to one set of files.

## Sources

- `hsdd/context/prd-simple-login.md`
  - **Authority:** approved PRD.
  - **Governs:** product scope, screens, demo accounts, teams, success criteria.
  - **Defines:** US-1 to US-3, AC-1.1 to AC-3.1.
- `hsdd/context/rfc-simple-login.md`
  - **Authority:** accepted RFC.
  - **Governs:** the API and its error envelope, session model, passwords, both stacks, testing, repository layout, security notes.
  - **Defines:** RFC §1 to §10.
