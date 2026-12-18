# simple-login · Atlas

- **Generated:** 2026-11-01 by `hsdd-checkpoint`
- **Baselines:**
  - `hsdd@c03d264` (branch `feat/v0.19.0`)
  - main branch: `origin/main@083ecc4`

This file is generated. Do not edit it. To refresh it, run a checkpoint.

## The tree

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart TD
    n_simple_login["simple-login<br/>root · specified"]
    n_simple_login_backend["simple-login.backend<br/>leaf-parent · phase-planned<br/>7 / 7 done"]
    n_simple_login_integration["simple-login.integration<br/>leaf-parent · phase-planned<br/>5 / 5 done"]
    n_simple_login_web["simple-login.web<br/>leaf-parent · phase-planned<br/>9 / 9 done"]

    n_simple_login --> n_simple_login_backend
    n_simple_login --> n_simple_login_integration
    n_simple_login --> n_simple_login_web

    style n_simple_login fill:#e0e7ff,stroke:#4f46e5,color:#1e293b
    style n_simple_login_backend fill:#d1fae5,stroke:#059669,color:#1e293b
    style n_simple_login_integration fill:#d1fae5,stroke:#059669,color:#1e293b
    style n_simple_login_web fill:#d1fae5,stroke:#059669,color:#1e293b
```

| Node | Phases | Done | In progress | Planned | Waiting |
|---|---:|---:|---:|---:|---:|
| `simple-login.backend` | 7 | 7 | 0 | 0 | 0 |
| `simple-login.integration` | 5 | 5 | 0 | 0 | 0 |
| `simple-login.web` | 9 | 9 | 0 | 0 | 0 |
| **Total** | **21** | **21** | **0** | **0** | **0** |

### simple-login.backend

| Phase | Status |
|---|---|
| `simple-login.backend.1` Service skeleton, domain types, contract replay rig | done |
| `simple-login.backend.2` Sign-in, sessions and the two endpoints | done |
| `simple-login.backend.3` Phone number in the profile (profile-api@v2) | done |
| `simple-login.backend.4` Time zones, booking types, PostgreSQL and the booking replay rig | done |
| `simple-login.backend.5` Booking rules (pure core) | done |
| `simple-login.backend.6` The booking store on PostgreSQL | done |
| `simple-login.backend.7` Booking endpoints, the service on its database (booking-api@v1) | done |

### simple-login.integration

| Phase | Status |
|---|---|
| `simple-login.integration.1` End-to-end run and browser test | done |
| `simple-login.integration.2` Phone number end to end | done |
| `simple-login.integration.3` PostgreSQL rig, booking replay and the Success tests | done |
| `simple-login.integration.4` Home in the browser: time zone, my bookings, cancelling | done |
| `simple-login.integration.5` Rooms and booking in the browser, clock-change days included | done |

### simple-login.web

| Phase | Status |
|---|---|
| `simple-login.web.1` App skeleton, API client, session storage | done |
| `simple-login.web.2` Login screen | done |
| `simple-login.web.3` Home screen and the session flow | done |
| `simple-login.web.4` Phone number on Home | done |
| `simple-login.web.5` Booking API client, the time zone in the profile, the test rig | done |
| `simple-login.web.6` Time functions (pure core) | done |
| `simple-login.web.7` Home: time zone, my bookings and Cancel | done |
| `simple-login.web.8` Rooms on a date, moving between screens | done |
| `simple-login.web.9` Booking form | done |

## Contracts

```mermaid
%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%
flowchart LR
    n_simple_login_backend["simple-login.backend"]
    n_simple_login_integration["simple-login.integration"]
    n_simple_login_web["simple-login.web"]

    n_simple_login_backend -->|"auth-api@v1<br/>booking-api@v1<br/>profile-api@v1<br/>profile-api@v2"| n_simple_login_integration
    n_simple_login_backend -->|"auth-api@v1<br/>booking-api@v1<br/>profile-api@v1<br/>profile-api@v2"| n_simple_login_web

    style n_simple_login_backend fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style n_simple_login_integration fill:#dbeafe,stroke:#2563eb,color:#1e293b
    style n_simple_login_web fill:#dbeafe,stroke:#2563eb,color:#1e293b
```

| Contract | Status | Producer | Consumers |
|---|---|---|---|
| `auth-api@v1` | stable | `simple-login.backend` | `simple-login.integration`, `simple-login.web` |
| `booking-api@v1` | stable | `simple-login.backend` | `simple-login.integration`, `simple-login.web` |
| `profile-api@v1` | stable | `simple-login.backend` | `simple-login.integration`, `simple-login.web` |
| `profile-api@v2` | stable | `simple-login.backend` | `simple-login.integration`, `simple-login.web` |

## ADR coverage

| ADR | Title | Governs |
|---|---|---|
| ADR-001 | Session tokens | `simple-login`, `simple-login.backend`, `simple-login.web`, `auth-api@v1`, `profile-api@v1`, `profile-api@v2`, `booking-api@v1` |
| ADR-002 | Time model | `simple-login`, `simple-login.backend`, `simple-login.web`, `simple-login.integration`, `profile-api@v2`, `booking-api@v1` |
