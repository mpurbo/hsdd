---
id: login-api
version: v1
status: stable
kind: api
owner: simple-login.backend
governed_by: [ADR-001, ADR-002]
compatibility: versioned
produced_by: [simple-login.backend.3]
consumers: [simple-login.web.1, simple-login.web.2, simple-login.web.3, simple-login.web.4, simple-login.integration.1, simple-login.integration.2]
phase_ids: final
---

# Contract: login-api

## Interface

- **Transport:** HTTP. Every request body and every response body is JSON.
- **Outside this contract (owner proxy):** any other path or method, and
  any 5xx response.

### `POST /api/login`

- **Request body:** `{ "username": string, "password": string }`.
  - The backend compares both values as sent. It does not trim them and
    does not change their case (owner proxy).
  - The backend ignores any other field (owner proxy).
  - If the body is not valid JSON, or the request has a content type
    other than JSON, the backend handles the body as one that is not a
    JSON object. The backend never answers 415.
- **Session body:** `{ "token": string, "tokenType": "Bearer", "expiresAt": string }`.
  - `token`: the session token. It identifies the session, which is the
    sign in that this request starts. It has 43 base64url characters, which
    encode 32 random bytes (RFC §3). A consumer sends it back unchanged and
    does not read its content (ADR-001).
  - `expiresAt`: the UTC time at which the session expires (G2), written as
    `YYYY-MM-DDTHH:mm:ss.sssZ` (owner proxy).

| Outcome | Status | Body | Fixtures |
|---------|--------|------|----------|
| The username and the password belong to one demo account (PRD, Demo accounts). | 200 | session body | `login-success` |
| The body is not a JSON object, or `username` or `password` is missing, is not a string or is empty (owner proxy: the first and the third case). | 400 | error body, `VALIDATION_FAILED` | `login-missing-password`, `login-empty-username` |
| The username is unknown, or the password is wrong. | 401 | error body, `INVALID_CREDENTIALS` | `login-unknown-user`, `login-wrong-password` |

### `GET /api/me`

- **Request header:** `Authorization: Bearer {token}`, where `{token}` is a
  session token.
- **Profile body:** `{ "id", "username", "displayName", "email", "memberSince" }`,
  all strings. It describes the user who started the session.
  - `id`: `u1` for `ayu` and `u2` for `budi` (owner proxy).
  - `memberSince`: a calendar date, `YYYY-MM-DD`, without a time zone.
  - The other values: PRD, Demo accounts.

| Outcome | Status | Body | Fixtures |
|---------|--------|------|----------|
| The session token belongs to a session that has not expired. | 200 | profile body | `me-success-ayu`, `me-success-budi` |
| The request has no `Authorization` header, the header has another form (owner proxy), the session token is unknown, or the session has expired. | 401 | error body, `UNAUTHORIZED` | `me-no-header`, `me-header-without-bearer`, `me-unknown-token`, `me-expired-token` |

### Error body

`{ "error": { "code": string, "message": string } }`

| `code` | `message` |
|--------|-----------|
| `VALIDATION_FAILED` | `Username and password are required.` (owner proxy) |
| `INVALID_CREDENTIALS` | `Incorrect username or password.` |
| `UNAUTHORIZED` | `A valid session token is required.` (owner proxy) |

- `message`: English text for a developer. A consumer decides by the status
  and the `code` (owner proxy).

## Guarantees / invariants

- G1: For each endpoint, the 401 response is the same for every cause in its
  table row. A consumer cannot tell the causes apart (AC-1.2).
- G2: A session expires 30 minutes after its sign in, and no request extends
  it (ADR-001). From `expiresAt` on, `GET /api/me` answers 401 for its
  session token (owner proxy: the exact boundary).
- G3: Each successful sign in starts a new session with a new session token.
  An earlier session of the same user stays usable until it expires (owner
  proxy).
- G4: A response body has only the fields that Interface lists (owner
  proxy), so the profile never contains the password or its hash.

## Versioning

- A breaking change needs v2 and a migration note.
- Breaking (owner proxy):
  - Removing, renaming or retyping a field.
  - Changing a path, a method, a status or a `code`, or adding a status or a
    `code` to an endpoint of v1.
  - Changing the form of `token` or of `expiresAt`.
  - Making a session shorter than 30 minutes.
- Not breaking (owner proxy): a new endpoint, a new optional request field,
  a new response field, a new `message` text. The change amends v1, with its
  schema and its fixtures. A consumer ignores a response field that it does
  not know.

## Validation

- schema: hsdd/contract/schema/login-api.schema.json
  - JSON Schema draft-07, which the validator of Fastify 5 reads without
    configuration (owner proxy).
  - The root validates one fixture file. `#/definitions/loginRequest`,
    `#/definitions/session`, `#/definitions/profile` and
    `#/definitions/error` each validate one body.
- fixture: hsdd/contract/fixture/login-api/
  - One file per case, `{case}.json` (ADR-002). The tests of every node read
    the files at this path and do not copy them.
  - Fields of a file (owner proxy):
    - `given.now`: the time on the backend clock when the request arrives.
    - `given.session`: a sign in that happened before the request, with its
      `username` and its time `signedInAt`. Its session token is the sample
      session token.
    - `request`: `method` and `path`, and the `Authorization` header and the
      `body` when the request has them.
    - `response`: `status` and `body`.
  - Sample session token: `AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8`,
    which encodes the bytes 0x00 to 0x1f. `me-unknown-token` sends the
    bytes 0x20 to 0x3f.
  - Replay with an injected clock and an injected random source: Set the
    clock to the times of `given`, and make the random source return the
    bytes of the sample session token. The real response must equal
    `response`.
  - Replay against a running backend: Sign in as `given.session.username`,
    and send the session token of that sign in in place of the sample
    session token. The real response must equal `response`, except `token`
    and `expiresAt`, which must match the schema. `me-expired-token` cannot
    be replayed this way, because it needs the clock at `expiresAt`.
- owner of the schema and the fixtures: `hsdd-contract`. No phase of a node
  edits them.
- shared code: none. `backend/` and `web/` each declare their own TypeScript
  types (owner proxy).

## References

- ADR-001, ADR-002: `hsdd/adr/`.
- AC-1.2, PRD sections by name: `hsdd/context/prd-simple-login.md`.
- RFC §3: `hsdd/context/rfc-simple-login.md`.
- G1 to G4: the Guarantees / invariants section of this document.
