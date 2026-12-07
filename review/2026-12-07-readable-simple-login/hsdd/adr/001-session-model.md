---
id: ADR-001
status: accepted
affects: [simple-login.backend, simple-login.web, simple-login.integration, login-api@v1]
date: 2026-12-07
---

# ADR-001: Session model

## Context

After a sign-in, the service must know which user sends a request to
`GET /api/me`. The PRD allows no database and fixes the API at exactly two
endpoints. So the service cannot store sessions on disk, and sign out cannot
have its own endpoint. The decision affects four things. The service creates
and checks the sessions. The web app keeps the token and signs the user out.
The integration tests check an expired session against the real service. The
contract `login-api@v1` carries the token. When this ADR was written, the
contract had no file yet.

- RFC §3 (`hsdd/context/rfc-simple-login.md`) states this decision and
  compares it with two other options.
- RFC §9 states the entropy of a token and its lifetime.
- The PRD (`hsdd/context/prd-simple-login.md`), section "Scope", fixes the
  API at two endpoints and puts a database out of scope.
- US-3 of the PRD asks for sign out.
- `hsdd-spec` proposed this ADR in the Decisions section of the root spec
  (`hsdd/spec/simple-login.md`).
- The RFC has the status accepted. The owner accepted this ADR on
  2026-12-07, as the RFC states the decision.

## Decision

A session is an opaque bearer token, and the service keeps every session in
memory.

1. The service creates one token at each successful sign-in. A token is 32
   random bytes, encoded as base64url.
2. The token is opaque. It contains no user data, and the web app does not
   read any meaning from it.
3. The service keeps a session store in memory. The store maps each token to
   a user id and an expiry time.
4. A session lasts 30 minutes from sign-in. A request with the token does
   not extend the session.
5. The web app sends the token with each profile request. The contract
   `login-api@v1` (`hsdd/contract/login-api.md`) defines the request header
   and the fields of the sign-in response.
6. The API has no endpoint for sign out. To sign the user out, the web app
   forgets its token and sends no request. The session stays in the store
   of the service until it expires.

## Consequences

- A restart of the service ends every session, and every user must sign in
  again. The PRD accepts this, because it asks for a local demo without a
  database.
- The sessions work with one service process only. A second process does
  not know the tokens of the first process.
- The service needs no signing keys.
- After sign out, the token is still valid on the service until its 30
  minutes end. A copy of the token still works during that time.
- A user who stays signed in for more than 30 minutes must sign in again,
  even when the user was active the whole time.
- A test of session expiry must not wait 30 minutes. The service can be
  started with a test clock. `simple-login.integration` uses the same test
  clock to check expiry against the real service.
- Review this decision when the API gets more endpoints, or when a
  deployment beyond a developer laptop is planned. OQ1 in the Open questions
  section of the root spec (`hsdd/spec/simple-login.md`) tracks the
  deployment.

## Alternatives considered

- **Signed JWT, with no session store on the service.** It survives a
  restart, and any service instance can check it. It was rejected for three
  reasons. It needs key management. A token cannot be ended before it
  expires. It is easy to get wrong, for example with algorithm confusion or
  clock differences.
- **Server session in an httpOnly cookie.** Scripts on the page cannot read
  the token. It was rejected because it needs CSRF protection and cookie
  settings for each environment. It is also harder to call from scripted
  tests.
