# shop.backend: Shop API

- **Kind:** leaf-parent
- **Purpose:** Serves the HTTP API of the shop: sign-in, the product list and orders.
- **Owns:** `services/`, the HTTP server, the demo users, the sessions, the product list, the orders in memory
- **Does not own:** the files of the web app under `web/`, the contract files
- **Consumes:** none
- **Produces:** [login-api@v1, products-api@v1, orders-api@v1]
- **Sources:** [docs/prd.md (US-1: AC-1.1 to AC-1.3; US-2: AC-2.1; US-3: AC-3.2; Constraints)]
- **Decomposes into:** phases (see hsdd-phase-plan)
- **Isolation strategy:** Unit tests call each handler as a function. One test starts the server on a free port and replays the fixtures of the three contracts.

## Overview

- **Endpoints:** Exactly three (`POST /api/login`, `GET /api/products`,
  `POST /api/orders`). The three contracts state what each one answers
  (AC-1.1 to AC-1.3, AC-2.1, AC-3.2).
- **Limits:**
  - Node.js 20, no framework.
  - No database.
  - Products are a fixed list in a file.
  - Orders are kept in memory, so a restart loses them.

## Decisions

- **D1: Existing code.** At the tree start (`shop@5b4698f`),
  `services/auth/` holds this node's code (MR !12, MR !15). It checks a
  username and a password against a fixed list of demo users and answers
  `POST /api/login` as a status and a body. It keeps sessions in memory
  with no expiry, and it has no HTTP server. It has unit tests, run by
  `npm test -w services/auth`.
- **D2: Start script, port and product file.**
  - `services/api/` is the package `@shop/api`. It holds the HTTP server.
  - `npm start -w services/api` starts the server.
  - The server listens on port 3000, or on the port that the environment
    variable `PORT` names.
  - The server reads the product list from the JSON file that the
    environment variable `PRODUCTS_FILE` names, or from its own product
    file when the variable is not set. The file holds a list of
    `{ id, name, priceCents }`.
  - The server serves the three endpoints and, as ADR-001 proposes, the
    files of `web/` at `/`.

## Phase Plan

**Default gate:** `npm test --workspaces`

| Phase | Name | Tier | Size | Depends on |
|------:|------|------|------|------------|
| shop.backend.1 | Sign-in code as merged (retro) | gate-only | ~6 files, ~53 lines | none |
| shop.backend.2 | API package and server skeleton | gate-only | ~200 loc, ≤6 tasks | none |
| shop.backend.3 | Sign-in over HTTP and session expiry | full-review | ~330 loc, ≤7 tasks | shop.backend.1, shop.backend.2 |
| shop.backend.4 | Product list and orders | spot-check | ~330 loc, ≤5 tasks | shop.backend.2, shop.backend.3 |
| shop.backend.5 | Start script, product file and web files | full-review | ~250 loc, ≤6 tasks | shop.backend.2, shop.backend.4 |

**Ordering policy:** interfaces-first, over shop.backend.2 to
shop.backend.5. shop.backend.1 records code that exists and is outside
the order.

### shop.backend.1: Sign-in code as merged (retro)

- **Consumes:** none
- **Produces:** none
- **Scope:**
  - Record the `login` function, which answers status 200 with `{ token }` for a demo user with the right password, where `token` is the session token of that user, and status 401 with `{ "message": "bad credentials" }` otherwise (MR !12).
  - Record the list of demo users, `dewi` and `budi`, with their passwords in plain text (MR !12).
  - Record the session store in memory and its unit tests: `issueToken(username)` answers a new session token, `userOf(token)` answers the user of a session token or `null`, and no session token expires (MR !15).
  - This phase records the code at `shop@5b4698f`, the tree start (D1).
- **Size estimate:** ~6 files (~53 lines)
- **Gate:** `npm test -w services/auth`
- **Verification:** The unit tests show that `login` answers 200 with a session token for `dewi` with `rahasia`, and 401 for a wrong password or an unknown user. They show that `userOf` answers the user of an issued session token and `null` for an unknown one.
- **Review tier:** gate-only
- **Dependencies:** none

### shop.backend.2: API package and server skeleton

- **Consumes:** none
- **Produces:** none
- **Scope:**
  - Create the `services/api/` package as `@shop/api` (D2), with a `test` script, so that `npm test --workspaces` runs its tests and the tests of `services/auth/`.
  - Add the function that builds the HTTP server from a clock and a product list, so that a test passes its own. The clock is a function that answers the current time, and the product list is a list of `{ id, name, priceCents }`.
  - Add the routes of the three endpoints (`POST /api/login`, `GET /api/products`, `POST /api/orders`), each with a handler that answers 501 until a later phase replaces it. Any other request answers 404.
  - Define the shape of a handler: it receives the headers and the parsed JSON body of a request and answers `{ status, body }`, as the `login` function of `services/auth/` already does. The server writes `body` as JSON.
  - Pass the handler no body when the request body is not valid JSON, so that the handler decides the answer (login-api@v1 G2, orders-api@v1 G3).
  - Add a test that starts the server on a free port and checks the three 501 answers and one 404 answer.
- **Size estimate:** ~5 files (~200 lines), <= 6 tasks
- **Gate:** node default
- **Verification:** A person reads the test output and confirms that the server started on a free port, answered 501 on each of the three endpoints and 404 on another path.
- **Review tier:** gate-only
- **Dependencies:** none

### shop.backend.3: Sign-in over HTTP and session expiry

- **Consumes:** none
- **Produces:** [login-api@v1]
- **Scope:**
  - Change the `login` function of `services/auth/` so that its 401 answer has the body that login-api@v1 states. Today the body is `{ "message": "bad credentials" }`.
  - Make `login` answer that 401 when it receives no body, or a body that is not a JSON object with both fields as strings (login-api@v1 G2). Today `login` throws when it receives no body.
  - Change the session store of `services/auth/` so that a session token stops being valid at the moment that login-api@v1 G3 states. The store reads the time from the clock of the server.
  - Add the token check that the other two endpoints use: it reads the session token from the header that login-api@v1 names and answers whether the session token is valid.
  - Replace the 501 handler of `POST /api/login` with `login`.
  - Create the fixture replay helper in `services/api/test/`: for each case file of a contract, it sends `request` to a server that the test built with its own clock and product list, and checks the answer against `response` and the schema. The Validation section of the contract states which values the helper compares exactly and which it checks against the schema only.
  - Add the replay test `services/api/test/login-api.replay.test.js`, which replays every case of login-api@v1.
- **Size estimate:** ~7 files (~330 lines), <= 7 tasks
- **Gate:** node default plus contract replay for login-api: `node --test services/api/test/login-api.replay.test.js`
- **Verification:** A person confirms that the replay ran the four cases of login-api@v1. No case covers G3, so a person also confirms in the unit tests that a session token is refused once it has expired, and that using it earlier does not extend it.
- **Review tier:** full-review
- **Dependencies:**
  - shop.backend.1: the `login` function and the session store, which this phase changes.
  - shop.backend.2: the function that builds the server, its clock, and the route of `POST /api/login`.

### shop.backend.4: Product list and orders

- **Consumes:** [login-api@v1]
- **Produces:** [products-api@v1, orders-api@v1]
- **Scope:**
  - Replace the 501 handler of `GET /api/products` with a handler that answers the product list of the server, as products-api@v1 states. It answers the 401 of G2 when the token check of shop.backend.3 refuses the request.
  - Replace the 501 handler of `POST /api/orders` with a handler that checks the order, computes `totalCents`, keeps the order in memory and answers as orders-api@v1 states. A request that the token check refuses answers the 401 of G4 (assumed, OQ1).
  - Make the orders handler check the session token first (G4), then the shape of the order (G3), then the products (G2). The first check that fails decides the answer.
  - Extend the replay helper of shop.backend.3 with `given.session` and `given.products`, as the Replay item of products-api@v1 states.
  - Add the replay tests `services/api/test/products-api.replay.test.js` and `services/api/test/orders-api.replay.test.js`, which replay every case of the two contracts.
- **Size estimate:** ~7 files (~330 lines), <= 5 tasks
- **Gate:** node default plus contract replay for products-api: `node --test services/api/test/products-api.replay.test.js`, and for orders-api: `node --test services/api/test/orders-api.replay.test.js`
- **Verification:** A person confirms that the replay ran the four cases of products-api@v1, with `expired-token` among them, and the five cases of orders-api@v1. No endpoint reads the orders back, so a person confirms in the unit tests that a refused order is not kept.
- **Review tier:** spot-check
- **Dependencies:**
  - shop.backend.2: the function that builds the server, its product list, and the routes of the two endpoints.
  - shop.backend.3: the token check, the sign-in that gives a test a valid session token, and the replay helper.

### shop.backend.5: Start script, product file and web files

- **Consumes:** none
- **Produces:** none
- **Governed by:** [ADR-001]
- **Scope:**
  - Add the entry point that `npm start -w services/api` runs (D2). It builds the server with the system clock and listens on the port that D2 names.
  - Add the product file `services/api/products.json` with `kopi-susu` (Kopi Susu, 1800000), `teh-botol` (Teh Botol, 600000) and `roti-bakar` (Roti Bakar, 2250000). Each `priceCents` is in hundredths of a rupiah (assumed, OQ2).
  - Load the product list from the file that D2 names. If the file cannot be read or does not hold a list of `{ id, name, priceCents }`, the entry point prints the reason and exits with a code other than 0.
  - Serve at `/` the files of a directory that the caller passes to the function that builds the server, with the `index.html` of that directory at `/` itself; the entry point passes `web/` (D2, shop.web D2). A path outside `/api/` that names no file of the directory, or that leaves the directory, answers 404.
  - Answer a `.html` file as `text/html`, a `.js` file as `text/javascript` and a `.css` file as `text/css`. The web app is plain JavaScript modules with no build step (docs/prd.md Constraints), and a browser loads a module only with that type.
  - Add a test that starts the entry point in another process with `PORT` and `PRODUCTS_FILE` set, signs in as `dewi` with `rahasia`, and checks that `GET /api/products` answers the products of that file.
- **Size estimate:** ~6 files (~250 lines), <= 6 tasks
- **Gate:** node default
- **Verification:** A person runs the start script, signs in as `dewi`, lists the products and places an order from the command line. If `web/index.html` exists by then, the person opens `http://localhost:3000/` in a browser and sees the page load its modules.
- **Review tier:** full-review
- **Dependencies:**
  - shop.backend.2: the function that builds the server, which this phase extends with the directory of web files.
  - shop.backend.4: the product list endpoint, through which the test reads the product file.

### Phase dependency graph

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    P1["shop.backend.1<br/>Sign-in code as merged (retro)"]
    P2["shop.backend.2<br/>API package and server skeleton"]
    P3["shop.backend.3<br/>Sign-in and session expiry"]
    P4["shop.backend.4<br/>Product list and orders"]
    P5["shop.backend.5<br/>Start script, product file, web files"]

    P1 --> P3
    P2 --> P3
    P2 --> P4
    P3 --> P4
    P2 --> P5
    P4 --> P5

    style P1 fill:#d1fae5,stroke:#059669,color:#1e293b
    style P2 fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style P3 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P4 fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style P5 fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
```

## Governance updates (pending reconcile)

> Emitted by hsdd-phase-plan on 2026-12-14. Drained by hsdd-reconcile;
> do not apply by hand.

- confirm `login-api@v1` produced_by: [shop.backend.3]
  - shop.backend.1 records code that was written before the contract and
    replays no fixture.
- confirm `products-api@v1` produced_by: [shop.backend.4]
- confirm `orders-api@v1` produced_by: [shop.backend.4]
- note: shop.backend.2 creates the package `services/api/` (`@shop/api`).
  `services/auth/` (`@shop/auth`) stays a package of its own.
- note: the gates of this plan run `npm test --workspaces`. `ci/test.sh`
  runs only the tests of `services/auth/`. No node owns `ci/` (shop D1),
  so no phase of this plan changes it.
- note: shop.backend.5 is governed by ADR-001, which has no file under
  `hsdd/adr/` yet. The phase builds on D2, which states the same
  behaviour.
- note: shop.backend.5 cites `shop.web D2` for the name of the entry page
  (`web/index.html`). The Dependencies of shop has no edge from shop.web
  to shop.backend. The phase does not wait for shop.web.
- amend `orders-api@v1`: the backend checks the token first (G4), then
  the shape of the order (G3), then the products (G2). The first check
  that fails decides the answer.
  - Not breaking: every fixture already agrees.
- amend `login-api@v1`: a request body that is not valid JSON gets the
  answer that G2 states for a body that is not a JSON object.
  - Not breaking: it narrows a case that the contract left open.
- amend `orders-api@v1`: a request body that is not valid JSON gets the
  answer that G3 states for a body that is not an array.
  - Not breaking: it narrows a case that the contract left open.
