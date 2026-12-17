# Acme Platform · Atlas

- **Generated:** 2026-10-02 by `hsdd-checkpoint`
- **Baselines:**
  - `REPO@SHA` (branch `main`)
  - main branch: `main@SHA`

This file is generated. Do not edit it. To refresh it, run a checkpoint.

## The tree

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    n_acme["acme<br/>root · specified"]
    n_acme_api["acme.api<br/>leaf-parent · phase-planned<br/>2 / 3 done"]
    n_acme_ops["acme.ops (as-built)<br/>leaf-parent · specified"]
    n_acme_web["acme.web<br/>internal · specified"]
    n_acme_web_console["acme.web.console<br/>leaf-parent · phase-planned<br/>1 / 3 done"]

    n_acme --> n_acme_api
    n_acme --> n_acme_ops
    n_acme --> n_acme_web
    n_acme_web --> n_acme_web_console

    style n_acme fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style n_acme_api fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style n_acme_ops fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style n_acme_web fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style n_acme_web_console fill:#dbeafe,stroke:#2563eb,color:#1e293b
```

| Node | Phases | Done | In progress | Planned | Waiting |
|---|---:|---:|---:|---:|---:|
| `acme.api` | 3 | 2 | 0 | 0 | 1 |
| `acme.web.console` | 3 | 1 | 1 | 1 | 0 |
| **Total** | **6** | **3** | **1** | **1** | **1** |

### acme.api

| Phase | Status |
|---|---|
| `acme.api.1` Types | done |
| `acme.api.2` Token issuance | done |
| `acme.api.3` Session store | waits on OQ1 |

### acme.web.console

| Phase | Status |
|---|---|
| `acme.web.console.1` Sign-in screen | done |
| `acme.web.console.2` Outlet list | in progress |
| `acme.web.console.3` Outlet detail | planned |

### Retired

- `acme.legacy`

## Contracts

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart LR
    n_acme_api["acme.api"]
    n_acme_ops["acme.ops"]
    n_acme_web["acme.web"]
    external["external"]

    external -->|"user-store@v1"| n_acme_api
    n_acme_api -->|"auth-token@v1<br/>session@v2"| n_acme_web

    style n_acme_api fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style n_acme_ops fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style n_acme_web fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style external fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
```

| Contract | Status | Producer | Consumers |
|---|---|---|---|
| `auth-token@v1` | stable | `acme.api` | `acme.api`, `acme.web.console` |
| `session@v2` | draft | `acme.api` | `acme.web.console` |
| `user-store@v1` | stable | external | `acme.api` |

## ADR coverage

| ADR | Title | Governs |
|---|---|---|
| ADR-001 | Token signing | `acme.api`, `auth-token@v1` |
| ADR-002 | Session store | `acme.api`, `session@v2` |
