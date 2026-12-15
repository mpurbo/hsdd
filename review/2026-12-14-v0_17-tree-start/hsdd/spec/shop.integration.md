# shop.integration: Shop Integration

- **Kind:** leaf-parent
- **Purpose:** Proves that the web app and the API work together on the three primary flows.
- **Owns:** the end-to-end tests of the primary flows, the replay of the contract fixtures against the running API
- **Does not own:** the code of the API, the code of the web app, the contract files
- **Consumes:** [login-api@v1, products-api@v1, orders-api@v1]
- **Produces:** none
- **Sources:** [docs/prd.md (US-1 to US-3)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** The tests are written from the fixtures of the three contracts. They run only after shop.backend and shop.web have shipped, because they start the real server and call it through the real API client.

## Overview

- **Checks:**
  - The tests start the API with its start script (shop.backend D2) and
    replay the fixtures of the three contracts against it.
  - The tests sign in (US-1), list the products (US-2) and place an order
    (US-3) through the API client of the web app (shop.web D2).
  - The tests fetch the entry page of the web app from the running server
    (ADR-001).

## Decisions

- **D1: No browser automation.** The tests run in Node.js and call the API
  client of the web app. No test opens a browser, because the tree has no
  browser test tool and the web app has no build step. A person checks the
  three screens by hand in the manual verification of each phase.
