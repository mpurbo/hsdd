---
id: login-api
version: v1
status: draft
kind: api
owner: shop.backend
compatibility: versioned
produced_by: [shop.backend.1]
consumers: [shop.web.1, shop.integration.1]
phase_ids: provisional
---

# Contract: login-api

## Interface

- **Endpoint:** `POST /api/login`. The request body and every answer body
  are JSON.
- **Request body:**

  | Field | Type | Meaning |
  |-------|------|---------|
  | `username` | string | The username of the customer. |
  | `password` | string | The password of the customer. |

- **Body of a 200 answer:**

  | Field | Type | Meaning |
  |-------|------|---------|
  | `token` | string | The session token. It names the session of the customer. A consumer stores it and sends it back, and never reads inside it. |

- **Body of a 401 answer:**

  | Field | Type | Meaning |
  |-------|------|---------|
  | `error.code` | string | Always `invalid_credentials`. |

- **How a later request carries the token:** in the header
  `Authorization: Bearer {token}`.

## Guarantees / invariants

- G1: If the username is known and the password is the password of that
  user, the backend answers 200 with a new token (AC-1.1).
- G2: If the username is unknown, the password is wrong, or the body is
  not a JSON object with both fields, the backend answers 401 with the
  code `invalid_credentials`. The answer does not say which of the three
  happened (AC-1.2).
- G3: A token is valid from the moment the backend issues it until 30
  minutes later. Using the token does not move that moment (AC-1.3).

## Versioning

- Breaking: removing, renaming or retyping a field of the request or of an
  answer, changing a status or an error code, shortening the 30 minutes of
  G3, changing the header that carries the token.
- Not breaking: adding an optional field to an answer body.

## Validation

- schema: hsdd/contract/schema/login-api.schema.json
- fixture: hsdd/contract/fixture/login-api/
- **Schema format:** JSON Schema, draft 2020-12. The root of the schema
  holds only `$defs`. A test checks the request body of a case that
  answers 200 against `$defs/request`, and the body of an answer with
  status N against `$defs/response{N}`.
- **Example payload:** One JSON file per case, named `{case}.json`. Its
  fields are `case`, `given`, `request` (`method`, `path`, `headers`,
  `body`), `response` (`status`, `body`) and `guarantees`.
- **Replay:**
  - `response.body.token` differs at every run. The fixture holds an
    example value, and a test checks the real value against the schema
    only. A test compares every other value of `response` exactly.
  - `given.users` lists the users that the backend knows before the case
    runs. The demo user list of the backend holds `dewi` with the password
    `rahasia`, so a test sets up nothing.
  - No request of this contract carries a value from run time.
  - A test in another process can replay every case.
  - G3 has no case here, because this endpoint reads no token. The case
    `expired-token` of products-api@v1 proves it.
