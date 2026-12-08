# simple-login: Simple Login

- **Kind:** internal
- **Purpose:** Lets a registered user sign in with a username and password, see their own profile, and sign out.
- **Owns:** sign-in, the profile view, sign-out, the split into backend, web app and integration
- **Does not own:** sign-up, password reset, profile editing, remember-me across browser sessions, multi-factor sign-in, rate limiting
- **Consumes:** none
- **Produces:** none
- **Sources:** [hsdd/context/prd-simple-login.md, hsdd/context/rfc-simple-login.md]
- **Decomposes into:** simple-login.backend, simple-login.web, simple-login.integration
- **Isolation strategy:** simple-login.backend and simple-login.web are each built and tested against `login-api@v1` and its example payloads, without the other side. Only simple-login.integration runs both together.

## Overview

- **Primary flows:** A registered user signs in (US-1), sees their own
  profile (US-2) and signs out (US-3).
- **Hard constraints:**
  - No database.
  - Exactly two endpoints (`POST /api/login`, `GET /api/me`).
  - Two deployables in one repository, shipped separately.
  - Local laptop only (OQ1).
- **Success criteria:**
  - A demo user reaches Home in under 3 seconds after pressing Sign in.
  - Every acceptance criterion (AC-1.1 to AC-3.1) passes in a scripted test.
- **Assumptions:** The backend runs as one process.

## Child nodes

| Node | Team | Purpose | Consumes | Produces | Spec file |
|------|------|---------|----------|----------|-----------|
| simple-login.backend | backend | Checks a username and password, issues a session token, and returns the profile of the signed-in user over HTTP. | none | login-api@v1 | `hsdd/spec/simple-login.backend.md` |
| simple-login.web | frontend | Lets a registered user sign in, see their own profile on the Home screen, and sign out, in a browser. | login-api@v1 | none | `hsdd/spec/simple-login.web.md` |
| simple-login.integration | frontend | Proves that the real backend and the web app's API client work together on the three user flows. | login-api@v1 | none | `hsdd/spec/simple-login.integration.md` |

## Dependencies

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart LR
    backend["simple-login.backend"]
    web["simple-login.web"]
    integration["simple-login.integration"]

    backend -- "contract: login-api@v1" --> web
    backend -- "hard: login-api@v1, served by the running backend" --> integration
    web -- "hard: the web app's API client" --> integration

    style backend fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style web fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style integration fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
```

- **First:** Write `login-api@v1` with its example payloads. Both lanes
  wait for it.
- **Backend lane:** simple-login.backend. It runs in parallel with the
  frontend lane.
- **Frontend lane:** simple-login.web, then simple-login.integration.
  simple-login.integration waits until simple-login.backend and
  simple-login.web have shipped.

## Decisions

The owner proxy accepted all three ADRs.

- **ADR-001: Session model.** A session is an opaque bearer token that the
  backend keeps in memory for a fixed 30 minutes from sign-in. The API has
  no logout endpoint, so sign-out happens in the web app only (RFC §3).
  Affects simple-login.backend, simple-login.web and `login-api@v1`.
- **ADR-002: One repository, one origin in development.** `backend/` and
  `web/` are separate packages, and a root `package.json` runs both. The
  Vite dev server (port 5173) proxies `/api` to the backend (port 3000),
  and CORS stays off (RFC §1, §8, §9). Affects all three child nodes.
- **ADR-003: Shared example payloads.** `login-api@v1` has one JSON file
  per case. The backend proves that its real responses match the files,
  and the web app uses the files as its stubbed responses. Neither side
  writes mocks by hand (RFC §7). Affects all three child nodes and
  `login-api@v1`.

## Open questions

| ID | Question | Status | Waits on | Affects |
|----|----------|--------|----------|---------|
| OQ1 | Where does simple-login run beyond a laptop, and which CORS setting does that need? | OPEN | ext: product, a decision to deploy | ADR-002, simple-login.backend, simple-login.web |
| OQ2 | Which type and which values does the profile field `id` have? | RESOLVED (2026-12-08) | nothing: the answer is in `login-api@v1` | login-api@v1, simple-login.backend |
| OQ3 | Does the web app show the error `message` that the API sends, or its own text for each error `code`? | RESOLVED (2026-12-08) | nothing: the answer is in `login-api@v1` | login-api@v1, simple-login.web |

### OQ1: Deployment beyond a laptop

The PRD asks for a local demo only, and RFC §10 leaves deployment
undecided. RFC §9 says that a deployed setup needs a decision on CORS,
because ADR-002 holds only while the dev proxy gives the browser one
origin. Nothing in this tree waits for the answer.

### OQ2: Type and values of the profile `id`

RFC §2.2 lists `id` in the profile, but gives it no type. The demo
accounts in the PRD have no id column. The answer belongs in
`login-api@v1`, and the example payloads need it.

Resolved on 2026-12-08 by the owner proxy. `id` is a string, because a
string allows another way to make ids later without a change of type.
`login-api@v1` holds the type and the two values (`profile`) and the
rules for an `id` (G4).

### OQ3: Source of the error text on screen

The error envelope of RFC §2 carries a `code` and a `message`. The PRD
fixes two texts that the user reads (AC-1.2, AC-2.3). RFC §2 shows the
first text as the `message` of `INVALID_CREDENTIALS`, and gives no
`message` for `UNAUTHORIZED`. If the web app shows `message`, the text is
part of `login-api@v1` and the backend owns it. If the web app maps
`code` to its own text, `message` is for developers only.

Resolved on 2026-12-08 by the owner proxy. The web app shows its own
text, and `message` is for developers only. Two reasons: simple-login.web
owns the screens, and `UNAUTHORIZED` has three causes while AC-2.3 gives
one text. `login-api@v1` holds the rule (`error`).

## Sources

- `hsdd/context/prd-simple-login.md`
  - **Authority:** approved PRD.
  - **Governs:** product scope, user stories, screens, demo accounts,
    teams, success criteria.
  - **Defines:** US-1 to US-3, AC-1.1 to AC-1.3, AC-2.1 to AC-2.3, AC-3.1.
- `hsdd/context/rfc-simple-login.md`
  - **Authority:** accepted RFC.
  - **Governs:** the API, the session model, password handling, both
    stacks, testing, repository layout, security notes.
  - **Defines:** RFC §1 to §10.
