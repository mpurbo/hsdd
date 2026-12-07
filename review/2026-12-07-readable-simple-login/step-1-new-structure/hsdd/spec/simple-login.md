# simple-login: Simple Login

- **Kind:** internal
- **Purpose:** Lets a registered user sign in with a username and password, see their own profile, and sign out.
- **Owns:** the split into a backend and a web app, the `login-api` contract boundary, the decisions that bind more than one child node
- **Does not own:** sign-up, password reset, profile editing, remember-me across browser sessions, multi-factor sign-in, rate limiting
- **Consumes:** none
- **Produces:** none
- **Sources:** [`hsdd/context/prd-simple-login.md`, `hsdd/context/rfc-simple-login.md`]
- **Decomposes into:** `simple-login.backend`, `simple-login.web`, `simple-login.integration`
- **Isolation strategy:** The backend and the web app are each built and tested against `login-api@v1` and its example payloads (ADR-003). Only `simple-login.integration` runs the two together.

## Overview

- **Primary flows:** A registered user signs in (US-1), sees their own profile (US-2) and signs out (US-3).
- **Hard constraints:**
  - No database.
  - Exactly two endpoints (`POST /api/login`, `GET /api/me`).
  - Local laptop only.
- **Success criteria:**
  - A user of a built-in demo account reaches the Home screen in under 3 seconds after pressing Sign in.
  - Every acceptance criterion (AC-1.1 to AC-3.1) passes in a scripted test.
- **Assumptions:** Each of the two developers is one team (PRD, Team and delivery).

## Child nodes

| Node | Team | Purpose | Consumes | Produces | Spec file |
|------|------|---------|----------|----------|-----------|
| `simple-login.backend` | backend developer | Checks a username and password, issues a session token, and returns the profile of the user who holds a valid token. | none | `login-api@v1` | `hsdd/spec/simple-login.backend.md` |
| `simple-login.web` | frontend developer | Shows the Login screen and the Home screen, signs the user in and out, and keeps the session token that `POST /api/login` returns. | `login-api@v1` | none | `hsdd/spec/simple-login.web.md` |
| `simple-login.integration` | frontend developer | Proves that the real backend and the real web app work together for sign-in, profile and sign-out. | `login-api@v1` | none | `hsdd/spec/simple-login.integration.md` |

## Dependencies

An arrow points from a node to the node that it depends on.

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart LR
    backend["simple-login.backend"]
    web["simple-login.web"]
    integration["simple-login.integration"]

    web -- "contract: login-api@v1" --> backend
    integration -- "hard: login-api@v1, served by the running backend" --> backend
    integration -- "hard: the API client of the web app" --> web

    style backend fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style web fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style integration fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
```

- **First:** `login-api@v1` is written and made stable. Both developers wait for it.
- **Backend developer:** builds `simple-login.backend`.
- **Frontend developer, in parallel:** builds `simple-login.web`.
- **After both have shipped:** the frontend developer builds `simple-login.integration`.

## Decisions

Proposed ADRs. Each one records a decision of the accepted RFC, so the owner proxy accepted all three. `hsdd-adr` writes the files.

- **ADR-001: Session model** (RFC §3). Affects `simple-login.backend`, `simple-login.web`, `login-api@v1`.
  - A session is an opaque bearer token that the backend keeps in memory.
  - A session lasts a fixed 30 minutes from sign-in. Nothing renews it.
  - The web app signs the user out by forgetting the token. There is no logout endpoint.
- **ADR-002: One repository, one origin in development** (RFC §1, §8, §9). Affects all three child nodes.
  - `backend/` and `web/` are separate packages. Root scripts run both.
  - The Vite dev server (port 5173) passes each `/api` request to the backend (port 3000).
  - No CORS.
- **ADR-003: Shared example payloads** (RFC §7). Affects all three child nodes and `login-api@v1`.
  - `login-api@v1` has one JSON file per case.
  - The backend tests prove that its real responses match the files.
  - The web app tests use the files as stubbed responses. Neither side writes mocks by hand.

## Open questions

| ID | Question | Status | Waits on | Affects |
|----|----------|--------|----------|---------|
| OQ1 | How is simple-login deployed beyond a developer laptop? | OPEN | ext: product | ADR-002 |
| OQ2 | Which side owns the text of the messages that the user sees? | OPEN | the authoring of `login-api@v1` | `login-api@v1`, `simple-login.backend`, `simple-login.web` |

### OQ1: Deployment beyond a laptop

- The PRD limits delivery to a local demo "for now". RFC §10 leaves deployment undecided.
- A deployed setup that keeps no proxy has two origins, so it needs a CORS decision (RFC §9).
- No child node waits for the answer.

### OQ2: Owner of the message texts

- AC-1.2 and AC-2.3 each fix the text of one message.
- Every error answer of the API has an `error.code` and an `error.message` (RFC §2). The RFC example for `INVALID_CREDENTIALS` holds the text of AC-1.2.
- The RFC gives no `error.message` for `UNAUTHORIZED`. That code also covers a request with no token, where the text of AC-2.3 would be wrong.
- The contract must say whether the web app shows `error.message` or shows its own text, chosen by `error.code`.

## Sources

- `hsdd/context/prd-simple-login.md`
  - **Authority:** approved PRD.
  - **Governs:** product scope, screens, demo accounts, teams, success criteria.
  - **Defines:** US-1 to US-3, AC-1.1 to AC-3.1.
- `hsdd/context/rfc-simple-login.md`
  - **Authority:** accepted RFC (RFC-001).
  - **Governs:** API, session model, passwords, both stacks, testing, repository layout, security notes.
  - **Defines:** RFC §1 to §10.

## References

- ADR-001 to ADR-003: `hsdd/adr/`.
- `login-api@v1`: `hsdd/contract/login-api.md`.
