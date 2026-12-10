# simple-login: Simple Login

- **Kind:** internal (root)
- **Purpose:** Lets a registered user sign in, see their own profile and sign out.
- **Owns:** the split into the service, the web app and their integration, the decisions that span them
- **Does not own:** the code of either package, the body of `login-api@v1`
- **Consumes:** none
- **Produces:** none
- **Sources:** [hsdd/context/prd-simple-login.md, hsdd/context/rfc-simple-login.md]
- **Decomposes into:** simple-login.backend, simple-login.web, simple-login.integration
- **Isolation strategy:** Each child is built against `login-api@v1` and its example payloads. Only simple-login.integration runs the real service and the real API client.

## Overview

- **Primary flows:** A registered user signs in with a username and a
  password (US-1), sees their own profile on Home (US-2) and signs out
  (US-3).
- **Hard constraints:**
  - Two deployables in one repository: an HTTP service and a web app (RFC §1).
  - Exactly two endpoints (`POST /api/login`, `GET /api/me`). The contract
    `login-api@v1` states what they answer.
  - No database. Two built-in demo accounts.
  - No sign-up, password reset, profile editing, remember-me, multi-factor
    sign-in or rate limiting.
  - Local laptop only.
- **Success criteria:**
  - A demo user reaches Home in under 3 seconds after pressing Sign in.
  - Every acceptance criterion of the PRD passes in a scripted test.
- **Assumptions:** The frontend developer owns simple-login.integration,
  because the web app is the part that the user sees. No source names its
  owner.

## Child nodes

| Node | Kind | Team | Purpose | Consumes | Produces | Spec file |
|------|------|------|---------|----------|----------|-----------|
| simple-login.backend | leaf-parent | backend developer | Checks a username and password, issues a session token and returns the signed-in user's profile over HTTP. | none | [login-api@v1] | `hsdd/spec/simple-login.backend.md` |
| simple-login.web | leaf-parent | frontend developer | Lets a user sign in, see their own profile and sign out in the browser. | [login-api@v1] | none | `hsdd/spec/simple-login.web.md` |
| simple-login.integration | leaf-parent | frontend developer | Proves that the web app's API client and the real service work together. | [login-api@v1] | none | `hsdd/spec/simple-login.integration.md` |

## Dependencies

```mermaid
flowchart LR
    subgraph parent["simple-login"]
        direction LR
        backend["simple-login.backend"]
        web["simple-login.web"]
        integration["simple-login.integration"]
    end

    backend -- "contract: login-api@v1" --> web
    backend -- "contract: login-api@v1" --> integration
    backend -- "hard: the service's start script (simple-login.backend D1)" --> integration
    web -- "hard: the web app's API client (simple-login.web D1)" --> integration

    classDef internal fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    classDef leafParent fill:#d1fae5,stroke:#059669,color:#1e293b
    class backend,web,integration leafParent
    style parent fill:#dbeafe,stroke:#2563eb,color:#1e293b
```

- **Wave 0:** simple-login.backend and simple-login.web, in parallel once `login-api@v1` is stable.
- **Wave 1:** simple-login.integration.

## Decisions

- **ADR-001: Session model.** A session is an opaque bearer token of 32
  random bytes that the service keeps in memory for a fixed 30 minutes with
  no renewal, and sign out only makes the web app forget the token, because
  there is no logout endpoint (RFC §3). It spans simple-login.backend,
  simple-login.web and `login-api@v1`.
- **ADR-002: Repository layout and one origin.** The repository holds two
  packages, `backend/` and `web/`, and a root `package.json` whose scripts
  run both; in development the browser calls only the Vite dev server on
  port 5173, which proxies `/api` to the service on port 3000, and CORS
  stays off (RFC §1, §8, §9). It fixes how both packages are built and how
  simple-login.integration finds them.

## Sources

- `hsdd/context/prd-simple-login.md`
  - **Authority:** approved PRD.
  - **Governs:** product scope, user stories, screens, demo accounts, who
    builds what, success criteria.
  - **Defines:** US-1 to US-3, AC-1.1 to AC-3.1.
- `hsdd/context/rfc-simple-login.md`
  - **Authority:** accepted RFC.
  - **Governs:** the API, the session model, password storage, both stacks,
    testing, repository layout, security notes.
  - **Defines:** RFC §1 to §10.
