# {project} · Atlas

- **Generated:** {date} by `hsdd-checkpoint`
- **Baselines:**
  - `{repo}@{sha}` (branch `{branch}`)
  - `{repo}@{sha}` (branch `{branch}`)
  - main branch: `{ref}@{sha}`

This file is generated. Do not edit it. To refresh it, run a checkpoint.

## The tree

{diagram: the nodes from the root down to the leaf-parents, each with its
status and its count of done phases}

| Node | Phases | Done | In progress | Planned | Waiting |
|---|---:|---:|---:|---:|---:|
| `{node-id}` | {count} | {count} | {count} | {count} | {count} |
| **Total** | **{count}** | **{count}** | **{count}** | **{count}** | **{count}** |

### {node-id}

| Phase | Status |
|---|---|
| `{phase-id}` {phase title} | planned |
| `{phase-id}` {phase title} | in progress |
| `{phase-id}` {phase title} | done |
| `{phase-id}` {phase title} | waits on {OQ-id} |

### Retired

- `{node-id}`

<!-- Retired: left out when no node is retired -->

## Contracts

{diagram: one node per subsystem, one arrow per contract from its producer to
each consumer}

| Contract | Status | Producer | Consumers |
|---|---|---|---|
| `{contract-id}@{version}` | {status} | `{node-id}` | `{node-ids}` |

### {parent-node-id}

{diagram: the contracts between the children of this node}

<!-- one detail diagram per parent node; a diagram that would have more than 20 nodes is not drawn, and a sentence says so -->

## ADR coverage

| ADR | Title | Governs |
|---|---|---|
| ADR-{nnn} | {title} | `{node-ids}`, `{contract-ids}` |
