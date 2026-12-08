---
id: ADR-002
status: accepted
affects: [simple-login.backend, simple-login.web, simple-login.integration]
date: 2026-12-08
---

# ADR-002: One repository, one origin in development

## Context

Two developers build the backend and the web app in parallel and ship them
separately, and the demo runs both on one laptop. A browser blocks a page
that calls an API on another origin, unless the API enables CORS. The
answer sets the folders, the ports and the scripts that start both (RFC §1,
§8, §9).

## Decision

The backend and the web app are two packages in one repository, and in
development the browser reaches both through one origin.

1. **Packages:** `backend/` for the backend and `web/` for the web app,
   each with its own `package.json`.
2. **Root `package.json`:** scripts that run both packages.
3. **Ports:** 3000 for the backend, 5173 for the Vite dev server that
   serves the web app.
4. The web app sends every API request to its own origin, to a path under
   `/api`. The Vite dev server forwards each of these requests to the
   backend.
5. No CORS on the backend.

## Consequences

- The web app reaches the backend only when the Vite dev server serves the
  web app.
- The decision covers a laptop only. A deployed setup needs a decision on
  CORS (OQ1).
