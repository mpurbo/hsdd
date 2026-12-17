# acme · Atlas

**Generated:** 2026-10-09 by `hsdd-checkpoint`. Regenerated whole at every checkpoint; never hand-patched.
**Derived from:** `hsdd/spec/` + `hsdd/contract/` + `hsdd/adr/` at spec-repo `df0cefc` · `hsdd/verify/` for **done** · `hsdd-context/` for **in-progress** (no `openspec/` directory) · `acme@df0cefc`, the one repository.
If this file disagrees with those artifacts, this file is wrong: regenerate it.

## 1 · The tree

```mermaid
flowchart TD
    acme["acme · specified"] --> api["acme.api · phase-planned · 2 / 3 done"]
    acme --> web["acme.web · specified"]
    acme --> ops["acme.ops (as-built) · specified"]
    web --> console["acme.web.console · phase-planned · 1 / 3 done, 1 in progress"]
```

### Phase status per node

| Phase | Node | Status |
|---|---|---|
| `acme.api.1` | `api` | done |
| `acme.api.2` | `api` | done |
| `acme.api.3` | `api` | contingent (OQ1) |
| `acme.web.console.1` | `web.console` | done |
| `acme.web.console.2` | `web.console` | in-progress |
| `acme.web.console.3` | `web.console` | planned |

Done means a verification doc merged to main (`hsdd/verify/`); in-progress means a `hsdd-context/` file and no verification doc.

| Node | Live | Done | In progress | Retired | Planned (remaining) |
|---|---:|---:|---:|---:|---|
| `api` | 3 | **2** | 0 | 0 | `api.3` contingent (OQ1) |
| `web.console` | 3 | 1 | 1 | 0 | `console.2` in progress; `console.3` planned |
| `ops` (as-built) | 0 | 0 | 0 | 0 | none |
| **Total** | **6** | **3** | **1** | **0** | **3** |

### Retired

- `acme.legacy`

## 2 · The contract graph

```mermaid
flowchart LR
    dir["ext:directory"] -->|user-store@v1 stable| api["acme.api"]
    api -->|auth-token@v1 stable| console["acme.web.console"]
    api -->|session@v2 draft| console
```

| Contract | Status | Producer | Consumers |
|---|---|---|---|
| `auth-token@v1` | stable | `acme.api` | `acme.api`, `acme.web.console` |
| `session@v2` | draft | `acme.api` | `acme.web.console` |
| `user-store@v1` | stable | `ext:directory` | `acme.api` |

Cited by specs and not in the registry: `session@v1`, `outlet-api@v1`.

## 3 · ADR coverage

| ADR | Status | Governs |
|---|---|---|
| ADR-001 | accepted | `acme.api`, `auth-token@v1` |
| ADR-002 | proposed | `acme.api`, `session@v2` |
| ADR-003 | cited by `acme.web.console`, no such file | none |
