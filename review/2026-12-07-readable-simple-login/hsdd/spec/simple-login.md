# simple-login: Simple Login

- **Kind:** internal
- **Purpose:** Lets a registered user sign in, see their own profile and sign out.
- **Owns:** the split into child nodes, the `login-api@v1` boundary, decisions that bind more than one node
- **Does not own:** the internals of any child node, deployment beyond a laptop
- **Consumes:** none
- **Produces:** none
- **Sources:** [`hsdd/context/prd-simple-login.md`, `hsdd/context/rfc-simple-login.md`]
- **Decomposes into:** `simple-login.backend`, `simple-login.web`, `simple-login.integration`
- **Isolation strategy:** `simple-login.backend` and `simple-login.web` are each built and tested against the fixtures of `login-api@v1`, which are the example payloads of ADR-002. Only `simple-login.integration` starts both.

## Overview

- **Primary flows:** A registered user signs in (US-1), sees their own profile
  on the Home screen (US-2) and signs out (US-3).
- **Hard constraints:**
  - No database. Two built-in demo accounts (PRD, Demo accounts).
  - Exactly two endpoints (`POST /api/login`, `GET /api/me`).
  - Two deployables in one repository: `backend/` and `web/` (RFC §8).
  - Local laptop only.
  - Out of scope: sign-up, password reset, profile editing, remember me
    across browser sessions, multi-factor sign-in, rate limiting.
- **Success criteria:**
  - A demo user reaches the Home screen in under 3 seconds after pressing
    Sign in.
  - Every acceptance criterion (AC-1.1 to AC-3.1) passes in a scripted test.
- **Assumptions:**
  - The `hsdd/` tree stays in the same repository as the code.
  - A scripted test does not need a real browser (RFC §7).

### References

- US-1 to US-3, AC-1.1 to AC-3.1, PRD sections by name:
  `hsdd/context/prd-simple-login.md`.
- RFC §1 to §10: `hsdd/context/rfc-simple-login.md`.
- D1 to D4: the Decisions section of this document.
- ADR-001 to ADR-003: `hsdd/adr/`.
- OQ1: the Open questions section of this document.
- `login-api@v1`: `hsdd/contract/login-api.md`.
- `simple-login.backend`, `simple-login.web`, `simple-login.integration`:
  `hsdd/spec/`, one file per node id.

## Sources

- `hsdd/context/prd-simple-login.md`: approved PRD. Governs the product
  scope, the user stories and acceptance criteria, the two screens, the demo
  accounts, the two teams and the success criteria.
- `hsdd/context/rfc-simple-login.md`: accepted RFC. Governs the API (§2), the
  session model (§3), password handling (§4), the two stacks (§5, §6),
  testing (§7), the repository layout (§8) and the security notes (§9).

## Child nodes

| Node | Team | Spec file |
|------|------|-----------|
| `simple-login.backend` | backend developer | `hsdd/spec/simple-login.backend.md` |
| `simple-login.web` | frontend developer | `hsdd/spec/simple-login.web.md` |
| `simple-login.integration` | frontend developer | `hsdd/spec/simple-login.integration.md` |

### simple-login.backend: Backend service

- **Kind:** leaf-parent
- **Purpose:** Checks a username and password, issues a session token and returns the profile of the user who holds that token.
- **Team:** backend developer
- **Owns:** `backend/` package, demo accounts, password hashing, session store, the two endpoints
- **Does not own:** screens, token storage in the browser, dev proxy, end-to-end tests
- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [`hsdd/context/prd-simple-login.md` (US-1, US-2, Demo accounts, Scope), `hsdd/context/rfc-simple-login.md` (§1 to §5, §7 to §9)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Tests call the service through Fastify's `app.inject()` and open no port. The clock and the random source are injected, so a test reaches session expiry without waiting (RFC §7).

### simple-login.web: Web app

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

### simple-login.integration: Integration

- **Kind:** leaf-parent
- **Purpose:** Proves that the real backend and the API client of the web app work together.
- **Team:** frontend developer
- **Owns:** end-to-end tests, replay of the `login-api@v1` fixtures against the real backend, the 3-second check, root `package.json`
- **Does not own:** backend internals, screens, the fixtures
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Sources:** [`hsdd/context/prd-simple-login.md` (User stories, Demo accounts, Success), `hsdd/context/rfc-simple-login.md` (§1, §7, §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** None. This node starts the real backend and runs the real API client of `web/` against it, so it starts after `simple-login.backend` and `simple-login.web` ship.

## Dependency DAG

An arrow points from the producer to the consumer.

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart LR
    backend["simple-login.backend"]
    web["simple-login.web"]
    integration["simple-login.integration"]

    backend -- "contract: login-api@v1" --> web
    backend -- "hard: login-api@v1" --> integration
    web -- "hard: API client" --> integration

    style backend fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style web fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style integration fill:#d1fae5,stroke:#059669,color:#1e293b
```

| Producer | Consumer | Type | Carries |
|----------|----------|------|---------|
| `simple-login.backend` | `simple-login.web` | contract | `login-api@v1` |
| `simple-login.backend` | `simple-login.integration` | hard | `login-api@v1`, served by the real backend |
| `simple-login.web` | `simple-login.integration` | hard | the API client module of `web/`, which has no contract |

## Dev flow

- **Before both lanes:** `hsdd-contract` writes `login-api@v1` and makes it
  stable.
- **Lane of the backend developer:** `simple-login.backend`.
- **Lane of the frontend developer:** `simple-login.web`, in parallel with
  the backend lane.
- **After both lanes ship:** `simple-login.integration`.

## Contract matrix

| Contract | Kind | Producer | Consumers |
|----------|------|----------|-----------|
| `login-api@v1` | HTTP API | `simple-login.backend` | `simple-login.web`, `simple-login.integration` |

## Decisions

- **ADRs:** ADR-001 (session model), ADR-002 (shared example payloads) and
  ADR-003 (one origin in development). Accepted by owner proxy, because
  each one restates a decision of the accepted RFC.
- **D1:** Teams mode is `multi-team`, with two teams of one developer each:
  backend developer and frontend developer (PRD, Team and delivery).
- **D2 (owner proxy):** The frontend developer owns
  `simple-login.integration`, because that developer owns what the user
  sees.
- **D3:** One contract, `login-api@v1`, covers both endpoints, the error
  envelope and the example payloads (RFC §2, §7). The two endpoints have the
  same producer and the same consumers.
- **D4 (owner proxy):** The coding method (`openspec`) and the ordering
  policy (`interfaces-first`) keep the defaults of `hsdd/conventions.md`.

## Open questions

| ID | Question | Status | Waits on | Affects |
|----|----------|--------|----------|---------|
| OQ1 | What changes when the system runs somewhere other than a developer laptop? | OPEN | product: a deployment target | ADR-003, `simple-login.backend`, `simple-login.web` |

### OQ1: Deployment beyond a laptop

- The RFC does not decide deployment (RFC §10).
- A deployed setup without the dev proxy needs a decision on CORS (RFC §9).
- OQ1 blocks no node of this tree, because the PRD asks for a local demo
  only.
