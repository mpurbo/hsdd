---
id: orders-api
version: v1
status: draft
kind: api
owner: shop.backend
compatibility: versioned
produced_by: [shop.backend.1]
consumers: [shop.web.1, shop.integration.1]
phase_ids: provisional
---

# Contract: orders-api

## Interface

- **Endpoint:** `POST /api/orders`. The request body and every answer body
  are JSON.
- **Request:** It carries the session token, which is the token that
  `POST /api/login` returns, in the header that login-api@v1 names (OQ1).
- **Request body:** a JSON array with one object per line of the order,
  at least one.

  | Field | Type | Meaning |
  |-------|------|---------|
  | `productId` | string | The `id` of a product of products-api@v1. |
  | `quantity` | integer, 1 or more | How many of that product the customer orders. |

- **Body of a 201 answer:**

  | Field | Type | Meaning |
  |-------|------|---------|
  | `orderId` | string | The id of the new order. |
  | `totalCents` | integer, 0 or more | The total of the order, in the unit of `priceCents` of products-api@v1. |

- **Body of a 422 answer:**

  | Field | Type | Meaning |
  |-------|------|---------|
  | `error.code` | string | `unknown_product` or `invalid_order`. |

- **Body of a 401 answer:**

  | Field | Type | Meaning |
  |-------|------|---------|
  | `error.code` | string | Always `invalid_token`. |

## Guarantees / invariants

- G1: If every `productId` of the body names a product of the product
  list, the backend keeps the order and answers 201. `totalCents` is the
  sum, over the lines, of `quantity` times the `priceCents` of the product
  (AC-3.2).
- G2: If any `productId` of the body names no product of the product
  list, the backend answers 422 with the code `unknown_product` and keeps
  no order (AC-3.2).
- G3: If the body is not an array of at least one line, or a line lacks a
  field, or a `quantity` is not an integer of 1 or more, the backend
  answers 422 with the code `invalid_order` and keeps no order.
- G4: If the request carries no token, a token that the backend did not
  issue, or a token that has expired (login-api@v1 G3), the backend
  answers 401 with the code `invalid_token` and keeps no order (OQ1).
- G5: No two orders get the same `orderId` while the backend runs.

## Versioning

- Breaking: removing, renaming or retyping a field of the request or of an
  answer, changing the unit of `totalCents`, wrapping the request array in
  an object, changing a status or an error code, no longer requiring the
  token or starting to require it.
- Not breaking: adding an optional field to an answer body.

## Validation

- schema: hsdd/contract/schema/orders-api.schema.json
- fixture: hsdd/contract/fixture/orders-api/
- **Schema format:** JSON Schema, draft 2020-12. The root of the schema
  holds only `$defs`. A test checks the request body of a case that
  answers 201 against `$defs/request`, and the body of an answer with
  status N against `$defs/response{N}`.
- **Example payload:** One JSON file per case, named `{case}.json`. Its
  fields are `case`, `given`, `request` (`method`, `path`, `headers`,
  `body`), `response` (`status`, `body`) and `guarantees`.
- **Replay:**
  - `response.body.orderId` differs at every run. The fixture holds an
    example value, and a test checks the real value against the schema
    only. A test compares every other value of `response` exactly.
  - `given.session` and `given.products` have the values and the setup
    that the Replay item of products-api@v1 states.
  - In a request header, `{token}` stands for the token that
    `given.session` provides.
  - A test in another process can replay every case.
