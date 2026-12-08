---
id: login-api
version: v1
status: stable
kind: api
owner: simple-login.backend
governed_by: [ADR-001, ADR-003]
compatibility: versioned
produced_by: [simple-login.backend.3]
consumers: [simple-login.web.1, simple-login.web.2, simple-login.web.3, simple-login.integration.1]
phase_ids: final
---

# Contract: login-api

## Interface

- **Endpoints:** `POST /api/login` and `GET /api/me`.
- **Bodies:** JSON, in requests and in answers.

### Errors

Every error answer has this body:

```json
{ "error": { "code": "INVALID_CREDENTIALS", "message": "Incorrect username or password." } }
```

| `code` | Status | `message` |
|--------|--------|-----------|
| `VALIDATION_FAILED` | 400 | `Username and password must be non-empty strings.` |
| `INVALID_CREDENTIALS` | 401 | `Incorrect username or password.` |
| `UNAUTHORIZED` | 401 | `Missing, unknown or expired session token.` |

- **`message`:** always the text of this table for the code.

### `POST /api/login`

Request body, a JSON object sent with `Content-Type: application/json`:

| Field | Type | Rule |
|-------|------|------|
| `username` | string | not empty |
| `password` | string | not empty |

- **Other fields:** ignored.

The service checks these cases in order and answers with the first that applies:

1. If the body is not a JSON object, or the media type of the request's `Content-Type` is not `application/json`, the service answers 400 `VALIDATION_FAILED`. The service reads only the media type and ignores its parameters, so `application/json; charset=utf-8` counts as `application/json`.
2. If `username` or `password` is missing, is not a string or is empty, the service answers 400 `VALIDATION_FAILED`.
3. If `username` and `password` match one of the demo accounts of the PRD (G1), the service starts a new session and answers 200 with the body below (G4).
4. In every other case, the service answers 401 `INVALID_CREDENTIALS` (G2).

200 body:

| Field | Type | Value |
|-------|------|-------|
| `token` | string | The session token: 32 random bytes, base64url-encoded without padding, so 43 characters (RFC §3). A consumer sends it back unchanged and reads nothing from it. |
| `tokenType` | string | Always `Bearer`. |
| `expiresAt` | string | The time the session ends (G3), in UTC with milliseconds, as JavaScript's `Date.prototype.toISOString()` writes it: `2026-12-08T09:30:00.000Z`. |

### `GET /api/me`

- **Header:** `Authorization: Bearer {token}`, where `{token}` is the session token that `POST /api/login` returned. The word `Bearer` must match exactly, followed by one space.

The service answers as follows:

- If the header holds a session token whose session has not expired (G3), the service answers 200 with the profile of the token's user.
- If the header is missing, has another form, or holds a token that is unknown or expired, the service answers 401 `UNAUTHORIZED`.

200 body, the profile:

| Field | Type | Value |
|-------|------|-------|
| `id` | string | `u1` for `ayu`, `u2` for `budi`. |
| `username` | string | The username. |
| `displayName` | string | The display name. |
| `email` | string | The email address. |
| `memberSince` | string | The member-since date, as `YYYY-MM-DD`. |

- **Values:** every field except `id` holds the account's value in the Demo accounts table of the PRD.

## Guarantees / invariants

- G1: The service compares `username` and `password` exactly as sent, with no trimming and no change of case.
- G2: If the username is unknown or the password is wrong, the service sends the same answer: status 401 and the same body.
- G3: `expiresAt` is the sign-in time plus the 30-minute session lifetime of ADR-001. From `expiresAt` on, `GET /api/me` answers 401 `UNAUTHORIZED` for that token.
- G4: Each successful sign-in returns a new token. A sign-in never ends another session, so an earlier token of the same user stays valid until it expires.
- G5: The profile has exactly the five fields of its table. It never holds the password or its hash.

## Versioning

- Breaking: removing, renaming or retyping a field; a new required request field; a new error code; a new status or code for an existing case; a shorter session lifetime.
- Not breaking: a new field in an answer body, because consumers ignore fields they do not know; a changed `message` text. Each changes the schema and the fixtures of this version.

## Validation

- schema: hsdd/contract/schema/login-api.schema.json
- fixture: hsdd/contract/fixture/login-api/
- **Schema format:** JSON Schema draft-07. The root describes one fixture file. Under `definitions`, `loginRequest`, `loginSuccess`, `profile` and `errorBody` each describe one body. A test checks a real answer body against the definition for its endpoint and status.
- **Example payload:** one JSON file per case, named `{case}.json`, with these fields:
  - `case`: the file name without `.json`.
  - `given`: the state that the case needs, one of the values under Replay.
  - `request`: `method`, `path` and `headers`, and either `body`, which the test sends as JSON, or `rawBody`, a string that the test sends unchanged because it is not JSON. In a header, `{{token}}` stands for the session token that `given` provides.
  - `response`: `status` and `body`.
  - `guarantees`: the ids of the guarantees that the case proves, when it proves one.
- **Replay:**
  - **Values that differ at every run:** `token` and `expiresAt` in a 200 answer of `POST /api/login`. A test checks these two against `loginSuccess` only, and checks every other value of `response` for equality.
  - **Values of `given`:**
    - `none`: the case needs no state. The test sends the request as it is.
    - `session:ayu`: the test first sends the request of `login-ayu.json`, then puts the `token` of that answer in place of `{{token}}`.
    - `session:budi`: the same as `session:ayu`, with `login-budi.json`.
    - `expired-session:ayu`: the same as `session:ayu`, and then the test moves the clock that it injects into the service forward by 30 minutes (G3).
  - **Not replayable in another process:** `me-expired-token`, because a test in another process cannot move the running service's clock.
