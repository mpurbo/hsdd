---
id: ADR-003
status: accepted
affects: [simple-login.backend, simple-login.web, simple-login.integration]
date: 2026-12-07
---

# ADR-003: One origin in development

## Context

In development the web app and the backend run as two programs on two
ports, which a browser treats as two origins. Without a decision, the
backend would need CORS. This decision fixes the two ports, the dev server
configuration of the web app and a limit on the backend. RFC §1 and §9
state the decision.

### References

- RFC §1, §9: `hsdd/context/rfc-simple-login.md`.
- OQ1: the Open questions section of `hsdd/spec/simple-login.md`.
- `simple-login.backend`, `simple-login.web`, `simple-login.integration`:
  `hsdd/spec/`, one file per node id.

## Decision

In development the browser sees one origin, the Vite dev server.

1. The Vite dev server serves the web app on port 5173.
2. The backend listens on port 3000.
3. The Vite dev server has a proxy that forwards each request whose path
   starts with `/api` to the backend.
4. The backend does not enable CORS.

## Consequences

- A page from any other origin cannot call the backend from a browser.
- Port 3000 is written in two places: the backend and the proxy
  configuration of the web app. Both change together.
- The tests of the backend and the tests of the web app do not pass through
  the proxy. Only a test that starts both programs checks it.
- This decision covers development on a laptop. Any other deployment waits
  on OQ1.
