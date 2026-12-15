# PRD: Shop

**Status:** approved. **Team:** one team builds the API and the web app.

Shop is a small web shop for one merchant. A customer signs in, browses a
catalog, puts items in a cart and places an order. It runs on one laptop
for a demo; there is no production deployment yet.

## User stories

- **US-1 Sign in.** A customer signs in with a username and a password.
  - AC-1.1: `POST /api/login` with a known username and password answers
    200 with `{ "token": "<opaque string>" }`.
  - AC-1.2: an unknown username or a wrong password answers 401 with
    `{ "error": { "code": "invalid_credentials" } }`.
  - AC-1.3: a token expires 30 minutes after it was issued.
  - AC-1.4: the web app shows "Incorrect username or password." on 401.
- **US-2 Browse the catalog.** A signed-in customer sees the products.
  - AC-2.1: `GET /api/products` answers 200 with a list of
    `{ id, name, priceCents }`; without a valid token it answers 401.
  - AC-2.2: the web app shows the list with each price in rupiah.
- **US-3 Cart and order.** A customer adds products to a cart and orders.
  - AC-3.1: the cart lives in the browser until the order is placed.
  - AC-3.2: `POST /api/orders` with a list of `{ productId, quantity }`
    answers 201 with `{ orderId, totalCents }`; an unknown product answers
    422.
  - AC-3.3: the web app shows the order id after a successful order.

## Constraints

- Node.js 20, no framework on the backend, no database: products are a
  fixed list in a file, orders are kept in memory.
- The web app is plain JavaScript modules, no build step.
