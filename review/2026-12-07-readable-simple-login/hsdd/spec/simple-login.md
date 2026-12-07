# simple-login: Simple Login

- **Kind:** internal
- **Purpose:** Let a registered user sign in with a username and password, see their own profile, and sign out.
- **Owns:** the split into backend, web app and integration, the contract between backend and web app, the decisions that apply to more than one node
- **Does not own:** sign-up, password reset, profile editing, remembering the user across browser sessions, a database, multi-factor sign-in, rate limiting, deployment beyond a developer laptop
- **Consumes:** none
- **Produces:** none
- **Sources:** [`hsdd/context/prd-simple-login.md`, `hsdd/context/rfc-simple-login.md`]
- **Decomposes into:** simple-login.backend, simple-login.web, simple-login.integration
- **Isolation strategy:** The backend and the web app are each built and tested against the example payloads of `login-api@v1`. Only `simple-login.integration` runs the real service and the real web app code together.

## Overview

Simple Login lets a registered user sign in with a username and password, see
their own profile on a Home screen, and sign out. It is two programs in one
repository: an HTTP service (the backend) and a single-page web app. The two
programs meet at one HTTP API with two endpoints, `POST /api/login` and
`GET /api/me`. One backend developer and one frontend developer build the two
programs at the same time. Everything runs on a developer laptop.

Primary flows:

- **Sign in.** The user types a username and a password on the Login screen
  and presses Sign in. The web app sends them to `POST /api/login`. If they
  are correct, the web app gets a session token, stores it and shows the Home
  screen (AC-1.1 of the PRD).
- **Wrong username or password.** The user stays on the Login screen and
  sees "Incorrect username or password." The message never says which of the
  two was wrong (AC-1.2).
- **Empty field.** The form cannot be submitted while the username or the
  password is empty (AC-1.3).
- **See the profile.** The Home screen sends the token to `GET /api/me` and
  shows the display name, the username, the email and the join date
  (AC-2.1).
- **Reload.** After a reload of the page the user is still signed in and
  sees Home (AC-2.2).
- **Expired session.** If the session has expired, the user is sent back to
  the Login screen and sees "Your session has expired. Please sign in
  again." (AC-2.3).
- **Sign out.** The user presses Sign out on Home. The web app forgets the
  token and shows the Login screen (AC-3.1).

Hard constraints:

- The API has exactly two endpoints, sign in and get my profile (PRD, section
  "Scope"). There is no endpoint for sign out.
- There is no database. The two demo accounts of the PRD, section "Demo
  accounts", are built into the service. There is no sign-up.
- A failed sign-in must not show whether the username exists. The response
  and the response time are the same for an unknown username and for a wrong
  password (AC-1.2, RFC §4, RFC §9).
- A session lasts 30 minutes from sign-in. Nothing extends it. A restart of
  the service ends every session (RFC §3).
- The user is not remembered across browser sessions. When the tab closes,
  the user is signed out (PRD, section "Scope", and RFC §6).
- Passwords and tokens are never written to a log. The profile never
  contains the password or its hash (RFC §2.2, RFC §9).
- Both programs are written in TypeScript. The backend runs on Node.js 24
  with Fastify 5. The web app uses React 19 and Vite. Both use Vitest for
  tests (RFC §5, RFC §6).
- Both programs run on a developer laptop. The browser talks to one origin,
  and CORS is not enabled (RFC §1, RFC §9).

Success criteria:

- A demo user reaches Home in under 3 seconds after pressing Sign in (PRD,
  section "Success").
- Every acceptance criterion of the PRD passes in a scripted test (PRD,
  section "Success"). The tests of `simple-login.web` cover what the screens
  do. The tests of `simple-login.backend` cover what the API answers.
  `simple-login.integration` proves that the two sides agree.

Assumptions:

- The PRD names one backend developer and one frontend developer. This spec
  treats them as two teams. Each node has exactly one of them as owner.
- The accounts do not change while the service runs.
- The 3-second target is measured on a developer laptop.

## Sources

- `hsdd/context/prd-simple-login.md`, approved PRD. It governs the product
  scope, the user stories US-1 to US-3 with their acceptance criteria, the
  two screens, the demo accounts, the teams and the success criteria.
- `hsdd/context/rfc-simple-login.md`, accepted RFC (RFC-001). It governs the
  API with its two endpoints and its error format, the session model,
  password storage, the stack of each side, the testing approach, the
  repository layout and the security notes.

## Child nodes

| Node | Kind | Team | Consumes | Produces |
|------|------|------|----------|----------|
| `simple-login.backend` | leaf-parent | backend developer | none | `login-api@v1` |
| `simple-login.web` | leaf-parent | frontend developer | `login-api@v1` | none |
| `simple-login.integration` | leaf-parent | frontend developer | `login-api@v1` | none |

Each child has its own file, `hsdd/spec/{node-id}.md`. That file is the full
spec of the child. The blocks below are copies of its fields.

### simple-login.backend: Backend service

- **Kind:** leaf-parent
- **Purpose:** Check a username and password, issue a session token, and return the signed-in user's profile over the HTTP API.
- **Team:** backend developer
- **Owns:** the `backend/` package, the two HTTP endpoints, the built-in demo accounts, password hashing and checking, the in-memory session store, a way to start the service with a test clock and a test random source
- **Does not own:** the screens, token storage in the browser, the `/api` proxy of the dev server, the root `package.json`, tests that run the web app against the real service
- **Consumes:** none
- **Produces:** [login-api@v1]
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [`hsdd/context/prd-simple-login.md` (US-1, AC-2.3, Demo accounts, Scope, Success), `hsdd/context/rfc-simple-login.md` (§2, §3, §4, §5, §7, §8, §9)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Call the HTTP routes in-process with Fastify's `app.inject()` and compare each real response with the example payloads of `login-api@v1`. Inject the clock and the random source, so that tests control session expiry and token values.

### simple-login.web: Web app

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

### simple-login.integration: Integration

- **Kind:** leaf-parent
- **Purpose:** Prove that the real service and the real web app work together for the sign-in, profile and sign-out flows.
- **Team:** frontend developer
- **Owns:** the replay of the `login-api@v1` example payloads against the running service, the runs of the web app's API client against the running service, the check of the 3-second target, the root `package.json` with the scripts that run both packages
- **Does not own:** fixes inside `backend/` or `web/`, the content of `login-api@v1`, the screens, a deployment
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-001, ADR-002, ADR-003]
- **Sources:** [`hsdd/context/prd-simple-login.md` (User stories, Demo accounts, Success), `hsdd/context/rfc-simple-login.md` (§1, §2, §7, §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** The test scripts can be written against the example payloads of `login-api@v1` before the service exists. A test counts as passed only when it runs against the real service and the real API client of the web app.

## Dependency DAG

An arrow points from a node to the node that it depends on.

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart LR
    web["simple-login.web<br/>frontend developer"]
    backend["simple-login.backend<br/>backend developer"]
    integration["simple-login.integration<br/>frontend developer"]

    web -- "contract: login-api@v1" --> backend
    integration -- "hard" --> backend
    integration -- "hard" --> web

    style web fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style backend fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style integration fill:#d1fae5,stroke:#059669,color:#1e293b
```

| From | To | Type | What the edge carries | Can "From" start before "To" ships? |
|------|----|------|-----------------------|-------------------------------------|
| `simple-login.web` | `simple-login.backend` | contract | `login-api@v1` | Yes, when `login-api@v1` is stable. |
| `simple-login.integration` | `simple-login.backend` | hard | the running service | No. |
| `simple-login.integration` | `simple-login.web` | hard | the API client of the web app | No. |

## Dev flow

- **First:** write the contract `login-api@v1` with `hsdd-contract`, with one
  example payload per case. Both developers review it. Nothing else starts
  before this contract is stable.
- **Lane A, backend developer:** `simple-login.backend`. It starts when
  `login-api@v1` is stable.
- **Lane B, frontend developer:** `simple-login.web`. It runs at the same
  time as lane A.
- **Last, frontend developer:** `simple-login.integration`. It waits until
  lane A and lane B have shipped.

## Contract matrix

| Contract | Kind | Producer | Consumers |
|----------|------|----------|-----------|
| `login-api@v1` | HTTP API with JSON bodies | `simple-login.backend` | `simple-login.web`, `simple-login.integration` |

`login-api@v1` has no file yet. `hsdd-contract` writes it as
`hsdd/contract/login-api.md`. It must cover these parts of the RFC:

- `POST /api/login` with its three outcomes (RFC §2.1).
- `GET /api/me` with its two outcomes (RFC §2.2).
- The error format that every error uses, and the three error codes
  `VALIDATION_FAILED`, `INVALID_CREDENTIALS` and `UNAUTHORIZED` (RFC §2).
- One example payload per case, as a JSON file (RFC §7). ADR-002 in the
  Decisions section below says how both sides use these files.

## Decisions

### Proposed ADRs

The RFC is accepted, so these three decisions are already made. Each one
applies to more than one node. The owner accepted all three on 2026-12-07,
and `hsdd-adr` wrote each one as a file. The file holds the full decision.
The table below is a short copy.

- ADR-001 is `hsdd/adr/001-session-model.md`.
- ADR-002 is `hsdd/adr/002-shared-example-payloads.md`.
- ADR-003 is `hsdd/adr/003-one-repository-one-origin.md`.

| ID | Decision | Source | Affects |
|----|----------|--------|---------|
| ADR-001 | **Session model.** A session is an opaque bearer token of 32 random bytes. The service keeps the sessions in memory. A session lasts 30 minutes from sign-in and is not extended. The API has no endpoint for sign out: the web app forgets its token, and the session on the service expires later. | RFC §3 | `simple-login.backend`, `simple-login.web`, `simple-login.integration`, `login-api@v1` |
| ADR-002 | **One set of example payloads for all tests.** The example payloads of `login-api@v1` are the only test data for the API, one JSON file per case. The backend proves that its real responses match them. The web app uses them as its stubbed responses. Neither side writes its own mock data. | RFC §7 | `simple-login.backend`, `simple-login.web`, `simple-login.integration`, `login-api@v1` |
| ADR-003 | **One repository, one origin in development.** The repository has a `backend/` package and a `web/` package, each with its own `package.json`, and a root `package.json` with scripts that run both. The Vite dev server (port 5173) passes `/api` to the service (port 3000), so the browser sees one origin. The service does not enable CORS. | RFC §1, §8, §9 | `simple-login.backend`, `simple-login.web`, `simple-login.integration` |

### Decisions of this node

An entry marked "owner proxy" was decided while this spec was written, without
the owner, because the sources do not answer it. The owner should confirm or
change it.

- **D1. The web app owns the text that the user reads (owner proxy,
  2026-12-07).**
  - The web app chooses each message on screen by the error `code` and by
    the request that failed. It does not show the `message` field of the API
    error.
  - Every API error still has a `message`, as RFC §2 shows. That text is for
    developers.
  - Reason: `UNAUTHORIZED` has three causes, which are no header, an unknown
    token and an expired token (RFC §2.2). The PRD has one text for the user,
    "Your session has expired. Please sign in again." (AC-2.3). That text is
    wrong for a request without a header, so the API should not send it.
- **D2. The profile `id` is an opaque string (owner proxy, 2026-12-07).**
  - RFC §2.2 lists `id` in the profile but gives no type and no values. The
    demo accounts in the PRD have no id.
  - The `id` is a string that stays the same for an account. The web app
    does not show it and does not depend on its format.
  - `login-api@v1` sets the `id` of each demo account in its example
    payloads.
- **D3. The frontend developer owns `simple-login.integration` (owner proxy,
  2026-12-07).**
  - The sources name no owner for the tests that run both sides together.
  - The end-to-end test runs the web app's API client against the real
    service (RFC §7), and the web app is the part that the user sees. So the
    frontend developer owns this node.
  - This node also owns the root `package.json`. The backend and the web app
    each change only their own package, so the two developers do not edit
    the same file.

## Open questions

| ID | Question | Status | Waits on | Affects |
|----|----------|--------|----------|---------|
| OQ1 | How is Simple Login deployed beyond a developer laptop? | OPEN | product owner | ADR-003, `simple-login.backend`, `simple-login.web` |

### OQ1: Deployment beyond a developer laptop

The PRD asks for a local demo only, and RFC §10 does not decide a
deployment. No node waits for this answer. When a deployment is planned,
these points need a decision:

- If the browser reaches the service on a different origin, the service
  needs a CORS decision (RFC §9), and ADR-003 changes.
- The sessions are in memory. They are lost on a restart and they work with
  one process only (RFC §3). ADR-001 would need a review.
