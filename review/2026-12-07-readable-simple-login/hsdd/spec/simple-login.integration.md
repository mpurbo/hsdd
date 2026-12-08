# simple-login.integration: Integration

- **Kind:** leaf-parent
- **Purpose:** Proves that the real backend and the web app's API client work together on the three user flows.
- **Team:** frontend
- **Owns:** the end-to-end run, the root `package.json` and its scripts
- **Does not own:** the code of the backend, the code of the web app, the example payloads of `login-api@v1`
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Sources:** [hsdd/context/prd-simple-login.md (User stories, Success), hsdd/context/rfc-simple-login.md (§1, §7, §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** None. This node runs the real backend and the web app's real API client, and it adds no mocks.

## Overview

- **Runs:**
  - Replay each example payload of `login-api@v1` against the running
    backend.
  - Run sign-in (US-1), the profile read (US-2) and sign-out (US-3)
    through the web app's API client against the running backend (RFC §7).
  - Measure the time from the sign-in request to the profile answer
    against the 3-second success criterion of simple-login.
- **Root scripts:** Start the backend and the web app together on one
  laptop (ADR-002).
- **Limits:** No browser automation. The tests of simple-login.web cover
  the screens.

## Decisions

- **D1: Owner.** The owner proxy chose the team of this node. The web app
  is the part that the user sees, and the frontend team builds it.
- **D2: Root `package.json`.** The owner proxy gave the root
  `package.json` to this node. RFC §8 names no owner for it, and neither
  the backend nor the web app needs it to run alone.

## Phase Plan

| Phase | Name | Tier | Size | Depends on |
|------:|------|------|------|------------|
| simple-login.integration.1 | End-to-end run | full-review | ~350 loc, ≤8 tasks | simple-login.backend, simple-login.web |

**Ordering policy:** interfaces-first. The node has one phase, because it produces no interface and its work fits one review.

### simple-login.integration.1: End-to-end run

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the root `package.json` with the script `dev`, which starts the backend on port 3000 and the Vite dev server on port 5173 together (ADR-002). The root `package.json` declares no npm workspaces, so `backend/` and `web/` keep their own installs.
  - Add the root script `test:e2e`, the end-to-end run: it starts both servers, runs the Vitest tests in `e2e/` and stops both servers.
  - Add the replay test, which sends the request of each example payload of `login-api@v1` (one JSON file per case of the API) to the backend on port 3000 and compares the response by the rules of that contract (Replay against the backend). The test leaves out `me-401-expired-token`, because it cannot set the clock of a backend that runs in another process.
  - Make the web app's API client (the module of `web/` that sends the two requests of `login-api@v1`) send its requests to `http://localhost:5173` in the sign-in, profile and sign-out tests, so that each request passes through the `/api` proxy (ADR-002).
  - Add the sign-in test (US-1): the API client signs in as the demo account `ayu` with the request body of the example payload `login-200`, and receives the session token that `POST /api/login` returns. With a wrong password, the API client reports `INVALID_CREDENTIALS` (AC-1.2).
  - Add the profile test (US-2): the API client reads the profile with that session token and receives the response body of the example payload `me-200`. With a session token that the backend does not know, the API client reports `UNAUTHORIZED`, the same answer as for an expired session (AC-2.3).
  - Add the sign-out test (US-3): the API has no logout endpoint, so the test discards the session token and sends no request. It then signs in again and reads the profile again.
  - Measure the time from the sign-in request to the profile answer, and fail the end-to-end run if it is 3 seconds or more.
- **Size estimate:** ~7 files (~350 lines), <= 8 OpenSpec tasks
- **Gate:** `npm run test:e2e`, run at the repository root
- **Verification:** A person runs `npm run dev`, opens `http://localhost:5173`, signs in as `ayu`, sees the Home screen in under 3 seconds and signs out. After the end-to-end run, nothing listens on port 3000 or port 5173.
- **Review tier:** full-review
- **Dependencies:** No earlier phase. simple-login.backend and simple-login.web have shipped: the backend serves `login-api@v1`, and the web app has its API client and its `/api` proxy setting.

## Phase dependency graph

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    P1["simple-login.integration.1<br/>End-to-end run"]
    XB["simple-login.backend<br/>Backend Service"]
    XW["simple-login.web<br/>Web App"]

    XB -. "login-api@v1" .-> P1
    XW -. "API client, /api proxy setting" .-> P1

    style P1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style XB fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style XW fill:#dbeafe,stroke:#2563eb,color:#1e293b
```

## Governance updates (pending reconcile)

> Reconciled 2026-12-08 by hsdd-reconcile. Drained entries are in git history.
