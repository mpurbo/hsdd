# simple-login.integration: Integration

- **Kind:** leaf-parent
- **Purpose:** Runs the real backend and the web app's API client together and owns the root scripts.
- **Team:** frontend developer
- **Owns:** the root `package.json`, the root scripts `dev` and `test:e2e`, the integration run
- **Does not own:** the service, the web app, the fixtures of `login-api@v1`
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Sources:** [hsdd/context/prd-simple-login.md (US-1, US-2, Success), hsdd/context/rfc-simple-login.md (§1, §7, §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Needs no mocks: it starts the shipped service by simple-login.backend D1 and calls it through simple-login.web D1, checking each answer against `login-api@v1`.

## Overview

- **Integration run:** `test:e2e` (D1) runs these steps:
  - Start the service with the backend's `start` script.
  - Run the backend's `replay` script against it.
  - Sign in as each demo account through the web app's API client, and read the profile (AC-1.1, AC-2.1).
  - Sign in with a wrong password and with an unknown username, and check that both fail with `INVALID_CREDENTIALS` (AC-1.2).
  - Read the profile with no token and with an unknown token, and check that both fail with `UNAUTHORIZED`.
  - Stop the service.
- **Success criteria:** Sign-in followed by the profile read finishes in under 3 seconds (PRD Success).

## Decisions

- **D1: Root package and scripts.** The root `package.json` has two npm scripts:
  - `dev` starts the service with the backend's `start` script and the web dev server (simple-login.web D2) side by side, and stops both when it is stopped.
  - `test:e2e` runs the integration run and exits with status 0 only if every step passes. It waits until the service answers on port 3000 before the first request.
- **D2: No expired-session case.** The integration run leaves out the expired-session case, because it cannot set the backend's clock. The backend's `test` script and the web app's `check` script cover AC-2.3.

## Phase Plan

| Phase | Name | Tier | Size | Depends on |
|------:|------|------|------|------------|
| simple-login.integration.1 | Root scripts and integration run | full-review | ~220 loc, ≤6 tasks | none |

Ordering policy: interfaces-first. The node has one phase, because it produces no interface for a later phase to build on, and all of its work fits one review.

### simple-login.integration.1: Root scripts and integration run

- **Consumes:** [login-api@v1]
- **Produces:** none
- **Governed by:** [ADR-002, ADR-003]
- **Scope:**
  - Create the root `package.json` with the two scripts of D1 and `concurrently` as its only dev dependency, with no npm workspaces. `dev` runs the backend's `start` script (simple-login.backend D1) and the web dev server (simple-login.web D2) through `concurrently --kill-others`.
  - Create `e2e/run.ts`, the integration run that `test:e2e` runs with Node.js 24, which starts the service with the backend's `start` script, waits at most 10 seconds for its first answer on port 3000 (D1), and stops it after the last step, also when a step fails. If port 3000 already answers before the run starts the service, the run fails at once, because it would test a service it did not start.
  - Add a step that runs the backend's `replay` script against the started service (simple-login.backend D1).
  - Add a step that signs in as each demo account with `signIn` and then reads the profile with `fetchProfile`, through `createApiClient("http://localhost:3000")` (simple-login.web D1), using the request body of `login-ayu.json` or `login-budi.json` in `hsdd/contract/fixture/login-api/` and expecting the response body of `me-ayu.json` or `me-budi.json` (AC-1.1, AC-2.1). Each sign-in and its profile read together must finish in under 3 seconds (PRD Success).
  - Add a step that signs in with the request bodies of `login-wrong-password.json` and `login-unknown-username.json`, and checks that both calls resolve to `{ ok: false, code: "INVALID_CREDENTIALS" }` (AC-1.2).
  - Add a step that reads the profile with an empty session token and with the session token of `me-unknown-token.json`, and checks that both calls resolve to `{ ok: false, code: "UNAUTHORIZED" }`, with no expired-session case (D2). The request with no `Authorization` header is `me-no-header.json`, which the `replay` step already sends.
- **Size estimate:** ~3 files (~220 lines), <= 6 tasks
- **Gate:** `npm run test:e2e`
- **Verification:**
  - `npm run test:e2e` passes twice in a row, and after each run nothing listens on port 3000.
  - While `npm run dev` is running, `npm run test:e2e` fails at once with a message about port 3000.
  - With `npm run dev`, a person signs in as `ayu` at `http://localhost:5173` and sees Home; after Ctrl-C nothing listens on port 3000 or 5173.
- **Review tier:** full-review
- **Dependencies:**
  - simple-login.backend: `login-api@v1` and the `start` and `replay` scripts (simple-login.backend D1), shipped.
  - simple-login.web: the API client (simple-login.web D1) and the dev server (simple-login.web D2), shipped.

### Phase dependency graph

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    P1["simple-login.integration.1<br/>Root scripts and integration run"]
    XB["simple-login.backend"]
    XW["simple-login.web"]

    XB -. "login-api@v1; start and replay scripts (simple-login.backend D1)" .-> P1
    XW -. "API client and dev server (simple-login.web D1, D2)" .-> P1

    style P1 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    style XB fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style XW fill:#dbeafe,stroke:#2563eb,color:#1e293b
```

## Governance updates (pending reconcile)

> Emitted by hsdd-phase-plan on 2026-12-08. Drained by hsdd-reconcile;
> do not apply by hand.

- confirm `login-api@v1` consumers: [simple-login.integration.1]
- note: the repository root gains an `e2e/` directory with the integration run `e2e/run.ts`, owned by simple-login.integration. The root `package.json` has `concurrently` as its only dev dependency and declares no npm workspaces, so each of the three packages keeps its own `node_modules` and lockfile.
- note: needs from `simple-login.web`: `web/src/api.ts` loads in Node.js 24 by type stripping when `e2e/run.ts` imports it by path, without Vite or Vitest. It uses only TypeScript syntax that Node.js can strip, and each relative import it has names its `.ts` file.
  - simple-login.web D1 says the module runs in Node.js 24, but not whether it runs without a build or test tool.
