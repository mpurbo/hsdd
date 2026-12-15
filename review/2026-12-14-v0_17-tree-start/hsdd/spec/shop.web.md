# shop.web: Shop Web App

- **Kind:** leaf-parent
- **Purpose:** Lets a customer sign in, browse the catalog, fill a cart and place an order in the browser.
- **Owns:** `web/`, the Login, Catalog and Cart screens, the cart, the API client
- **Does not own:** the API, the server that serves the files of `web/`, the contract files
- **Consumes:** [login-api@v1, products-api@v1, orders-api@v1]
- **Produces:** none
- **Sources:** [docs/prd.md (US-1: AC-1.4; US-2: AC-2.2; US-3: AC-3.1, AC-3.3; Constraints)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Tests run the API client and the screens against the fixtures of the three contracts. No backend runs.

## Overview

- **Screens:** Login, Catalog and Cart.
- **Rules:**
  - If `POST /api/login` answers 401, Login shows "Incorrect username or
    password." (AC-1.4)
  - Catalog shows the list of products, each with its price in rupiah
    (AC-2.2).
  - The cart is kept in the browser and is not sent to the API before the
    customer places the order (AC-3.1).
  - After `POST /api/orders` answers 201, the app shows the order id
    (AC-3.3).
- **Limits:** Plain JavaScript modules, no build step.

## Decisions

- **D1: Existing code.** At the tree start (`shop@5b4698f`),
  `web/src/login/` holds this node's code (MR !18). `mountLogin(root, {
  signIn, onResult })` renders the login form, calls
  `signIn(username, password)` on submit, passes the token to `onResult`
  when the result is `ok`, and shows "Login failed" otherwise. It has no
  tests.
- **D2: API client and entry page.**
  - `web/src/api.js` exports `createApi(baseUrl)`. It returns three
    functions: `signIn(username, password)`, `listProducts(token)` and
    `placeOrder(token, items)`.
  - On a 200 or 201 answer, `signIn` resolves to `{ ok: true, token }`,
    `listProducts` to `{ ok: true, products }` and `placeOrder` to
    `{ ok: true, orderId, totalCents }`.
  - On any other answer, each function resolves to `{ ok: false, code }`,
    where `code` is the error code that the contract of the endpoint
    names.
  - The module uses `fetch` only, so it also runs in Node.js 20.
  - `web/index.html` is the entry page. It loads `web/src/main.js`, which
    calls `createApi("")`.
- **D3: Price format.** The app shows a price as whole rupiah in the
  `id-ID` number format, for example `Rp 18.000` for a `priceCents` of
  1800000 (OQ2).
- **D4: Where the token and the cart are kept.** The app keeps the session
  token (the token that `POST /api/login` returns) and the cart in the
  memory of the page. If the customer reloads the page, the app shows
  Login and the cart is empty.
- **D5: Which screen is shown.**
  - If the app holds no session token, it shows Login.
  - If the app holds a session token, it shows Catalog, and the customer
    opens Cart from Catalog.
  - If any endpoint answers 401 with the code `invalid_token`, the app
    drops the token and shows Login. The cart is kept.
  - After a successful order, the app empties the cart.
