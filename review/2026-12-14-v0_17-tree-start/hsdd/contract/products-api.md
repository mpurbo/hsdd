---
id: products-api
version: v1
status: draft
kind: api
owner: shop.backend
compatibility: versioned
produced_by: [shop.backend.1]
consumers: [shop.web.1, shop.integration.1]
phase_ids: provisional
---

# Contract: products-api

## Interface

- **Endpoint:** `GET /api/products`. Every answer body is JSON.
- **Request:** no body. It carries the session token, which is the token
  that `POST /api/login` returns, in the header that login-api@v1 names.
- **Body of a 200 answer:** a JSON array with one object per product.

  | Field | Type | Meaning |
  |-------|------|---------|
  | `id` | string | The id of the product. No two products of the list share one. |
  | `name` | string | The name that the web app shows. |
  | `priceCents` | integer, 0 or more | The price in hundredths of a rupiah: 1800000 is Rp 18.000 (OQ2). |

- **Body of a 401 answer:**

  | Field | Type | Meaning |
  |-------|------|---------|
  | `error.code` | string | Always `invalid_token`. |

## Guarantees / invariants

- G1: If the request carries a valid token, the backend answers 200 with
  every product of its product list, in the order of the list (AC-2.1).
- G2: If the request carries no token, a token that the backend did not
  issue, or a token that has expired (login-api@v1 G3), the backend
  answers 401 with the code `invalid_token` (AC-2.1).
- G3: The list does not change while the backend runs.

## Versioning

- Breaking: removing, renaming or retyping a field of a product, changing
  the unit of `priceCents`, wrapping the array in an object, changing a
  status or an error code.
- Not breaking: adding an optional field to a product.

## Validation

- schema: hsdd/contract/schema/products-api.schema.json
- fixture: hsdd/contract/fixture/products-api/
- **Schema format:** JSON Schema, draft 2020-12. The root of the schema
  holds only `$defs`. A test checks the body of an answer with status N
  against `$defs/response{N}`.
- **Example payload:** One JSON file per case, named `{case}.json`. Its
  fields are `case`, `given`, `request` (`method`, `path`, and `headers`
  when the case sends one), `response` (`status`, `body`) and
  `guarantees`.
- **Replay:**
  - No value of `response` differs between runs. A test compares the
    status and the body exactly.
  - `given.session` says which token the test holds before the case runs:
    - `valid`: the test first replays the case `known-user` of
      login-api@v1 and keeps the token of the answer.
    - `expired`: the test holds a token that the backend issued more than
      30 minutes ago. A test in the process of the backend gets one by
      moving the clock that the backend reads.
    - `none`: the test holds no token.
  - `given.products` is the product list that the backend holds. A test
    in the process of the backend passes the list to the code it tests. A
    test in another process writes the list to a JSON file and starts the
    backend with `PRODUCTS_FILE` set to that file (shop.backend D2). A
    case without `given.products` does not depend on the list.
  - In a request header, `{token}` stands for the token that
    `given.session` provides.
  - A test in another process cannot replay the case `expired-token`,
    because it cannot move the clock of the backend.
