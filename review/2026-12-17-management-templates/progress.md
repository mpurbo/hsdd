# {project} · Progress report ({date})

- **Date:** {date}
- **Supersedes:** [{old-progress-file}]({old-progress-file})
- **Mode:** full
- **Repo baselines:**
  - `{repo}@{sha}` (branch `{branch}`)
  - `{repo}@{sha}` (branch `{branch}`)
- **Companion docs:** [{plan-file}]({plan-file}) · [atlas.md](atlas.md)
- **Stale summaries:** none

<!-- variants of the header lines
Supersedes, for the first report:                                   - **Supersedes:** none
Mode, for a scoped run:                                             - **Mode:** scoped to {commits or documents}. Every other number is carried from the previous report.
Repo baselines, for a project of one repository:                    one item
Repo baselines, for a repository that holds hsdd/ as a submodule:   - `{repo}@{sha}` (branch `{branch}`, `hsdd` at `{sha}`)
Stale summaries:                                                    written only when hsdd/summary/ exists
Stale summaries, when a page is stale:                              - **Stale summaries:** {pages}
-->

## Bottom line

«write: one sentence that a manager can repeat: where the project stands and
the main risk»

| | |
|---|---:|
| **Phases planned** | {planned} |
| **Phases done** | {done} ({percent} %) |
| **Phases remaining** | {remaining} |
| **Waiting on an external answer** | {count} |
| **Claimed, not verified** | {count} |
| **Dropped** | {count}: {phase-ids} |
| **Observed rate** | {lane}: {rate} PE per manday · {lane}: {rate} PE per manday |
| **Remaining effort** | {pe} PE |
| **Expected finish** | {date, or the reason there is no date} |
| **Grandfathered contracts** | {count} (previous: {count}) · set source: {source} |

<!-- variants
Observed rate, for a lane with no measured rate:   {lane}: not measured
-->

## Milestone gate status

| Milestone | Gate | Not met yet |
|---|---|---|
| M{n} · {name} ({target date}) | {met} / {total} | ☐ `{phase-id}`, waits on {phase-id or OQ-id} · ☐ `{phase-id}`, waits on {phase-id or OQ-id} |
| M{n} · {name} ({target date}) | {total} / {total}, reached | |

- **Late for two reports in a row:** {milestones, or none}
- **Dates need a new plan:** no

<!-- variants
No milestone document:                                      the section holds one line: No milestone document yet.
A phase that is in progress:                                ☐ `{phase-id}`, in progress
A phase that can start now:                                 ☐ `{phase-id}`, not started
An item that is not a phase:                                ☐ {item}, waits on {who or what}
Until two reports have evaluated this milestone document:   - **Late for two reports in a row:** cannot be checked before the second report.
The dates need a new plan:                                  - **Dates need a new plan:** yes. Run `hsdd-milestone`. Reason: {reason}
-->

## What is done

A phase is done when its verification document is merged to `{main-branch}` and a person signed it.

### {node-id}

| Phase | Tier | Verification document | Sign-off |
|---|---|---|---|
| `{phase-id}` {phase title} | {tier} | `{path}` | {person} |
| `{phase-id}` {phase title} | {tier} | claimed, no document | none |

## Velocity

| Lane | Phases done | PE done | Mandays | Observed rate | Rate used for planning |
|---|---:|---:|---:|---:|---:|
| {lane} | {count} | {pe} | {mandays} | {rate} | {rate} |

- **Left out of the rate:** {count} retro phases.
- «write: one item per reason that the rate may be wrong, one sentence each. No item when there is none.»

<!-- variants
A lane with no measured rate:    | {lane} | {count} | {pe} | not measured | not measured | not measured |
-->

## Blockers

1. **«write: the blocker, one sentence».** Blocks {phase-ids, step-ids or milestones}. Fix: step {step-id}.

<!-- most urgent first; when there is no blocker, the section holds one word: None.
For more than one step, the item ends with Fix: steps {step-ids}.
A problem that blocks no phase, no step and no milestone is a finding, not a blocker. -->

## Findings register

| ID | Severity | Area | Finding |
|---|---|---|---|
| F-{n} | {severity} | {area} | **«write: what is wrong, one short sentence».** «write: where it is and what it affects, one sentence» |

<!-- {severity}: High, Medium or Low -->

## Verdict

«write: at most three sentences. Is the way of working holding, and what is
the biggest threat to the dates.»

## Change log

- {date}: created.
