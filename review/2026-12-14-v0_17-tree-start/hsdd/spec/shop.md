# shop: Shop

- **Kind:** internal (root)
- **Purpose:** A web shop for one merchant where a customer signs in, browses the catalog and places an order.
- **Owns:** the split into the API and the web app, the contracts between the two, the decisions that span both
- **Does not own:** the code of the API, the code of the web app
- **Consumes:** none
- **Produces:** none
- **Sources:** [docs/prd.md]
- **Decomposes into:** shop.backend, shop.web, shop.integration
- **Isolation strategy:** Each side is built and tested against the fixtures of the three contracts. Only shop.integration runs the two sides together.

## Overview

- **Primary flows:** A customer signs in (US-1), browses the catalog (US-2),
  fills a cart and places an order (US-3).
- **Hard constraints:**
  - Node.js 20 on the backend, no framework.
  - No database. Products are a fixed list in a file. Orders are kept in
    memory.
  - The web app is plain JavaScript modules, no build step.
  - One laptop, for a demo. No production deployment.
- **Assumptions:**
  - No sign-up, no sign-out and no product editing: the PRD has no story
    for them.
  - One currency, rupiah.

## Decomposition strategy

The tree is split by deploy target: the API (shop.backend) and the web app
(shop.web), joined by the API contracts. A split by capability across both
sides (sign-in, catalog, orders) was rejected: the PRD names the API and the
web app as the two things that are built, and their constraints differ, so
each side is planned and tested on its own.

## Child nodes

| Node | Kind | Purpose | Consumes | Produces | Spec file |
|------|------|---------|----------|----------|-----------|
| shop.backend | leaf-parent | Serves the HTTP API of the shop: sign-in, the product list and orders. | none | login-api@v1, products-api@v1, orders-api@v1 | `hsdd/spec/shop.backend.md` |
| shop.web | leaf-parent | Lets a customer sign in, browse the catalog, fill a cart and place an order in the browser. | login-api@v1, products-api@v1, orders-api@v1 | none | `hsdd/spec/shop.web.md` |
| shop.integration | leaf-parent | Proves that the web app and the API work together on the three primary flows. | login-api@v1, products-api@v1, orders-api@v1 | none | `hsdd/spec/shop.integration.md` |

## Dependencies

```mermaid
flowchart LR
    subgraph parent["shop"]
        direction LR
        backend["shop.backend"]
        web["shop.web"]
        integration["shop.integration"]
    end

    backend -- "contract: login-api@v1" --> web
    backend -- "contract: products-api@v1" --> web
    backend -- "contract: orders-api@v1" --> web
    backend -- "contract: login-api@v1" --> integration
    backend -- "contract: products-api@v1" --> integration
    backend -- "contract: orders-api@v1" --> integration
    backend -- "hard: the API's start script, port and product file (shop.backend D2)" --> integration
    web -- "hard: the web app's API client and entry page (shop.web D2)" --> integration

    classDef internal fill:#f3e8ff,stroke:#7c3aed,color:#1e293b
    classDef leafParent fill:#d1fae5,stroke:#059669,color:#1e293b
    class backend,web,integration leafParent
    style parent fill:none,stroke:#2563eb,stroke-dasharray: 5 5,stroke-width:2px,color:#2563eb
```

- **Wave 0:** shop.backend and shop.web, in parallel once `login-api@v1`,
  `products-api@v1` and `orders-api@v1` are stable. ADR-001 is still owed.
- **Wave 1:** shop.integration.

## Decisions

- **D1: Existing code.** At the tree start (`shop@5b4698f`):
  - `services/auth/`: shop.backend.
  - `web/src/login/`: shop.web.
  - `ci/`, `package.json`, `README.md`: no node. They belong to the
    repository, not to a capability.
  - `docs/`: no node. It holds the PRD, which is a source document.
- **ADR-001: One origin for the API and the web app.** Proposed: the API
  process also serves the directory `web/` at `/`, so the web app calls
  `/api/...` on its own origin and needs no CORS. It spans shop.backend,
  which serves the files, and shop.web, which uses relative URLs.

## Open questions

| ID | Question | Status | Waits on | Affects |
|----|----------|--------|----------|---------|
| OQ1 | Must a customer be signed in to place an order? | OPEN | the product owner | orders-api@v1, shop.backend, shop.web |
| OQ2 | What unit is `priceCents`, when the web app shows prices in rupiah? | OPEN | the product owner | products-api@v1, orders-api@v1, shop.web |

### OQ1: Sign-in for orders

AC-2.1 says that `GET /api/products` answers 401 without a valid token.
AC-3.2 says nothing about a token for `POST /api/orders`. The two readings:

- The order needs a valid token, as the product list does.
- Anyone can place an order.

Until the question is answered, orders-api@v1 takes the first reading.

### OQ2: Unit of priceCents

The PRD names the field `priceCents` and `totalCents` (AC-2.1, AC-3.2) and
asks for prices in rupiah (AC-2.2). Rupiah prices are normally whole
rupiah. The two readings:

- The value is in hundredths of a rupiah, so 1800000 is Rp 18.000.
- The value is in whole rupiah, and the name is a habit from other
  currencies.

Until the question is answered, products-api@v1 takes the first reading.

## Sources

- `docs/prd.md`
  - **Authority:** approved PRD.
  - **Governs:** product scope, the team, the user stories and their
    acceptance criteria, the technical constraints.
  - **Defines:** US-1 to US-3, AC-1.1 to AC-3.3.
