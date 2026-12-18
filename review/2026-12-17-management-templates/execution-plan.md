# {project} · Execution plan ({date})

- **Date:** {date}
- **Supersedes:** [{old-plan-file}]({old-plan-file})
- **Repo baselines:**
  - `{repo}@{sha}` (branch `{branch}`)
  - `{repo}@{sha}` (branch `{branch}`)
- **Companion docs:** [{progress-file}]({progress-file}) · [atlas.md](atlas.md)

<!-- variants of the header lines
Supersedes, for the first plan:                                     - **Supersedes:** none
Repo baselines, for a project of one repository:                    one item
Repo baselines, for a repository that holds hsdd/ as a submodule:   - `{repo}@{sha}` (branch `{branch}`, `hsdd` at `{sha}`)
-->

## Legend

| Code | Name | Meaning | Defined in |
|---|---|---|---|
| {prefix}-n | Step | One piece of work in this plan. | [Step tables](#step-tables) below, group "{group name}" |
| D-n | Decision | A question that a sync must answer. | The Agenda of its sync section below |
| E-n | External track | An answer that the project waits for from outside the team. | [External tracks](#external-tracks) below |
| F-n | Finding | A problem that the checkpoint found. | Findings register in [{progress-file}]({progress-file}) |
| Mn | Milestone | A demo for stakeholders, with the phases it needs. | [{milestones-file}]({milestones-file}) |
| OQn, OQ-Xn | Open question | A question that nobody has answered yet. | Open questions in the spec of its node, under `hsdd/spec/` |
| ADR-nnn | Architecture decision record | A decision that applies to several nodes. | `hsdd/adr/` |
| PE | Phase Equivalent | The size of one phase: about half a working day, with one review. | none, it is a unit |

<!-- the Code table
A row is written only for a code that this plan uses.
Step: one row per prefix letter that the step tables use (S-n, C-n, H-n ...), with the name of its group.
A step carried from an older plan keeps its ID even when its prefix is a letter that the plan's decisions use, E, F or M. The row of that prefix then lists the IDs one by one (F-1), not as F-n.
Decision: the row shows the form that the plan's decisions have, D-n unless the previous plan uses another letter.
The letter n is written as it is: a code cell shows the form of the code, not one code.
Outside the code cells, the file names in the Finding row and the Milestone row and the group name in a Step row are slots, and every other cell is fixed text.
-->

How a step is run:

- 🤖 delegate: paste the prompt into a new agent session, then check its Validate line.
- 🤝 interactive: run the prompt with a person present. The person answers the agent's questions.
- 👤 human-only: a person does the work from the briefing. There is no prompt.

## Current state

«write: what changed since the previous plan, as a list. At most six items,
one sentence each, with the number where there is one. The first plan lists
the state instead of the changes. Nothing that a table or the graph below
already shows.»

- {done} of {planned} phases are done.
- «item»

## Ownership split

| | {lane} | {lane} |
|---|---|---|
| **Nodes** | {node-ids} | {node-ids} |
| **Contracts** | {contract-ids} | {contract-ids} |
| **External tracks** | {E-ids} | {E-ids} |

## Sync points

| Sync | When | Who | Agenda |
|---|---|---|---|
| Sync {id} | {date}, {minutes} min | {people} | «write: one line» |
| Weekly | {weekday} | everyone | review of the newest plan |

## Plan graph

{diagram: one node per sync and per batch of steps, drawn from the Depends
column and the Unblocks lines}

<!-- one section per sync that a step, a decision or a lane waits on -->

## Sync {id} · {name}, {date} (gating)

### Entry

- [ ] {step-id} is done.
- [ ] «write: what a person brings to the sync, one sentence»

### Agenda

**{D-id} · «write: the question, one sentence»**

- (a) «write: one option, one line»
- (b) «write: one option, one line»

**Lands in:** {artifact}

### Exit

- [ ] {D-id} is decided and written in {artifact}.

### Unblocks

- **{lane}:** {step-ids} can start.

<!-- a step that also waits on another step is not listed here: its Depends cell names this sync and that step -->

## Step tables

### {lane or group}

| ID | Owner | Action | Depends | Finding | Done |
|---|---|---|---|---|---|
| {step-id} | {owner} 🤖 | «write: one sentence that starts with a verb» | {step-ids or sync} | {F-ids} | ☐ |

### Waived

| Finding | Reason |
|---|---|
| {F-id} | «write: one sentence» |

<!-- Waived: left out when no finding is waived -->

## Step details

<!-- one block per step; the first form for 🤖 and 🤝, the second for 👤 -->

### {step-id} · {title} 🤖 ({owner})

**When:** «write: the condition under which the step runs, one sentence»

**Prompt:**

```
/{skill} {arguments}
```

**Validate:** «write: one thing a person can check, one sentence»

### {step-id} · {title} 👤 ({owner})

**When:** «write: the condition under which the step runs, one sentence»

**Why:** «write: one or two sentences» ({F-ids})

**Do:**

- [ ] «write: one action, with the file, branch or person it applies to»

**Done when:** «write: one thing a person can check, one sentence»

<!-- variants of a step detail
When:                                                 left out when the step runs as soon as its Depends cell is met
Prompt, for a step that needs more than one prompt:   one code block, one prompt on each line, in the order to run them
-->

## External tracks

| Track | Owner | Status | Waits on | When the answer arrives | Phases waiting |
|---|---|---|---|---|---|
| E-{n} | {owner} | {status} | {OQ-id}, {who answers} | «write: one sentence» | {phase-ids} |

<!-- when there is no external track, the section holds one word: None. -->

## Timeline

| Week | {lane} | {lane} |
|---|---|---|
| {week} ({date}) | {step-ids} | {step-ids} |

## Guardrails

1. {rule copied from the previous plan, same number}
2. Proposed: «write: one rule, one sentence, and the finding it comes from»

## Change log

- {date}: created by the checkpoint of {date}.
