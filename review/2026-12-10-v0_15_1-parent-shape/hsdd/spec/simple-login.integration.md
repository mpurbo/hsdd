# simple-login.integration: Integration

- **Kind:** leaf-parent
- **Purpose:** Proves that the web app's API client and the real service work together.
- **Team:** frontend developer
- **Owns:** the end-to-end tests, the root `package.json` and its scripts
- **Does not own:** the code of the service, the code of the web app, the body of `login-api@v1`
- **Consumes:** [login-api@v1]
- **Produces:** none
- **Sources:** [hsdd/context/prd-simple-login.md (US-1, US-2, Demo accounts, Success), hsdd/context/rfc-simple-login.md (§1, §2, §7, §8)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** None. This node is built after simple-login.backend and simple-login.web ship, because it runs their real code.

## Overview

- **What it runs:**
  - The tests start the real service with its start script
    (simple-login.backend D1).
  - The tests of the user stories call the service through the web app's
    API client (simple-login.web D1) (RFC §7).
- **Rules:**
  - The tests send the request of each example payload of `login-api@v1`
    to the real service and compare the answer with the payload.
  - The tests run sign in (US-1) and the profile (US-2) with both demo
    accounts of the PRD.
  - One test measures that a demo user gets the profile in under 3 seconds
    after the sign-in request is sent.
- **Limits:** No browser. Sign out (US-3) calls no endpoint, so it and the
  acceptance criteria about what a screen shows are tested in
  simple-login.web.
