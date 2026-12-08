---
id: ADR-002
status: accepted
affects: [simple-login.backend, simple-login.web, simple-login.integration]
date: 2026-12-08
---

# ADR-002: One repository, one origin in development

## Context

Two developers build the backend and the web app separately, but one
scripted run must start and test them together on a laptop (RFC §8). If
the browser called the backend on a second origin, the backend would need
CORS settings that a local demo does not otherwise need (RFC §1, §9).

## Decision

The backend and the web app share one repository, and in development the
browser reaches both through one origin.

1. The repository root holds the `backend/` package, the `web/` package and
   a root `package.json`. Each package has its own `package.json`.
2. npm manages all three `package.json` files.
3. In development, the browser loads the web app from the Vite dev server,
   and the dev server proxies every request under `/api` to the backend.
4. The web app sends its requests to `/api` on the origin it was loaded
   from.
5. The backend does not enable CORS.

## Consequences

- A setup that serves the web app and the backend from different origins
  needs a new decision on CORS.
