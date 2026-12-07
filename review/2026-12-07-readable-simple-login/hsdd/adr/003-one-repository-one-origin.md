---
id: ADR-003
status: accepted
affects: [simple-login.backend, simple-login.web, simple-login.integration]
date: 2026-12-07
---

# ADR-003: One repository, one origin in development

## Context

Simple Login is two programs, a service and a web app, and two developers
build them at the same time. In development the web app is served on port
5173 and the service listens on port 3000. A browser treats two ports as two
origins, and it blocks a call from a page to another origin unless the
service enables CORS. The developers also need to know where each program
lives and who may change which files. The decision affects the service, the
web app and the integration tests. All of them run on a developer laptop.

- RFC §1 (`hsdd/context/rfc-simple-login.md`) states that both programs are
  in one repository and that the Vite dev server passes `/api` to the
  service. It also gives the two ports.
- RFC §8 gives the repository layout.
- RFC §9 states that CORS is not enabled.
- The PRD (`hsdd/context/prd-simple-login.md`), section "Team and delivery",
  asks for a local demo only.
- `hsdd-spec` proposed this ADR in the Decisions section of the root spec
  (`hsdd/spec/simple-login.md`).
- The RFC has the status accepted. The owner accepted this ADR on
  2026-12-07, as the RFC states the decision.

## Decision

Both programs live in one repository, and in development the browser reaches
the service through the Vite dev server, so the browser sees one origin.

1. The directory `backend/` holds the service. It has its own
   `package.json`.
2. The directory `web/` holds the web app. It has its own `package.json`.
3. The `package.json` in the root of the repository holds the scripts that
   run both programs.
4. In development the Vite dev server listens on port 5173. The service
   listens on port 3000.
5. The Vite dev server passes each request under the path `/api` to the
   service.
6. The service does not enable CORS.

## Consequences

- The web app calls the API on the path `/api` of its own origin. The
  address of the service appears only in the proxy settings of the Vite dev
  server.
- A page that is served from another origin cannot call the service from a
  browser.
- The two developers do not change the same files. The backend developer
  changes only `backend/`. The frontend developer changes `web/`, which
  includes the proxy settings, and the root `package.json`.
- The root `package.json` belongs to `simple-login.integration`. D3 in the
  Decisions section of the root spec (`hsdd/spec/simple-login.md`) records
  this.
- This decision covers development on a laptop only. If a deployment puts
  the service on another origin than the web app, the service needs a
  decision about CORS, and a new ADR must replace this one. OQ1 in the Open
  questions section of the root spec tracks the deployment.
