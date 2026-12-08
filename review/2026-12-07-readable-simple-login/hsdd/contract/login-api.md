---
id: login-api
version: v1
status: stable
kind: api
owner: simple-login.backend
governed_by: [ADR-001, ADR-003]
compatibility: versioned
produced_by: [simple-login.backend.3]
consumers: [simple-login.web.1, simple-login.web.2, simple-login.web.3, simple-login.web.4, simple-login.integration.1]
phase_ids: final
---

# Contract: login-api

## Interface

- **Endpoints:** `POST /api/login` and `GET /api/me`.
- **Bodies:** JSON, with the header `Content-Type: application/json`.

### `POST /api/login`

Request body (`loginRequest`): `{ "username": string, "password": string }`.

- If the username and the password match one account, the backend creates
  a session and answers 200 with `loginResult`. A session is the backend's
  record of one sign-in (ADR-001).
- The backend compares `username` exactly. `Ayu` does not match `ayu`,
  and the backend removes no spaces.
- If the body is not a JSON object, or if `username` or `password` is
  missing, is not a string or is `""`, the backend answers 400 with the
  `error` code `VALIDATION_FAILED`.
- If no account has the username, or the password is wrong, the backend
  answers 401 with the `error` code `INVALID_CREDENTIALS`.

`loginResult`:

| Field | Type | Value |
|-------|------|-------|
| `token` | string | The session token: 43 characters of base64url without padding, which identify the session (ADR-001). |
| `tokenType` | string | Always `Bearer`. |
| `expiresAt` | string | The time when the session expires, in UTC, as `YYYY-MM-DDTHH:mm:ss.sssZ` (owner proxy). |

### `GET /api/me`

Request: no body, and the header `Authorization: Bearer {token}`, where
`{token}` is the session token.

- If the backend has a session for the session token, and the session has
  not expired, the backend answers 200 with the `profile` of the account
  that signed in.
- If the header is missing or has another form, if the backend has no
  session for the session token, or if the session has expired, the
  backend answers 401 with the `error` code `UNAUTHORIZED`.

`profile`:

| Field | Type | Value |
|-------|------|-------|
| `id` | string | The identifier of the account: `u1` for the demo account `ayu` of the PRD, `u2` for `budi` (OQ2, owner proxy). |
| `username` | string | The name that the user signs in with. |
| `displayName` | string | The name that a screen shows for the user. |
| `email` | string | |
| `memberSince` | string | The date when the user joined, as `YYYY-MM-DD`. |

### `error`

Body of every 400 and 401 response:
`{ "error": { "code": string, "message": string } }`.

- **`message`:** English text for developers. A consumer never shows
  `message` to the user and never compares it (OQ3, owner proxy). The
  example payloads hold the text for each `code`. An example payload is
  the JSON file of one case of the API (ADR-003).

## Guarantees / invariants

- G1: The backend gives the same status and the same body for an unknown
  username and for a wrong password, so the response never shows which of
  the two was wrong (AC-1.2).
- G2: `profile` has only the five fields of its table, so it never has a
  password or a hash of a password.
- G3: At the time `expiresAt` and after it, the session has expired
  (owner proxy).
- G4: An account keeps its `id` for ever, and no two accounts have the
  same `id` (OQ2, owner proxy).

## Versioning

- Breaking: removing or renaming a field; changing the type or the format
  of a field; changing a status or a `code`; adding a `code`; adding a
  required field to a request; moving an endpoint.
- Not breaking (owner proxy):
  - Adding a field to a response. A consumer ignores a response field that
    it does not know.
  - Changing the text of a `message`.

## Validation

- schema: hsdd/contract/schema/login-api.schema.json
- fixture: hsdd/contract/fixture/login-api/
- **Owner of both:** `hsdd-contract`. No phase writes them.
- **Shared types file:** None. The backend and the web app each take the
  bodies from the schema (owner proxy).
- **Schema:** JSON Schema draft-07 (owner proxy). The root describes one
  example payload, and `definitions` holds `loginRequest`, `loginResult`,
  `profile` and `error`.
- **Fields of an example payload** (owner proxy):
  - `case`: the file name without `.json`.
  - `guarantees`: the guarantees that the case proves. Optional.
  - `given`: what the backend holds before the request.
    - `no-session`: The case needs no earlier sign-in.
    - `active-session`: `ayu` signed in before the request, and the
      request carries the session token of that sign-in.
    - `expired-session`: The same as `active-session`, and the session
      has expired.
  - `request`: `method` and `path`, with `headers` and `body` when the
    request has them.
  - `response`: `status` and `body`.
- **Replay against the backend** (owner proxy):
  - A test sends `request` and compares the status and the body of the
    backend's response with `response`.
  - In `login-200`, `token` and `expiresAt` differ at every sign-in, so a
    test checks these two values against the schema only.
  - For `active-session` and `expired-session`, a test first sends the
    request of `login-200`. It then puts the session token that it
    received in place of the session token in `request`.
  - For `expired-session`, a test also sets the clock of the backend to
    the `expiresAt` that it received. A test that cannot set that clock
    cannot replay the case. No request sets that clock, so a test in
    another process leaves the case out (owner proxy).
