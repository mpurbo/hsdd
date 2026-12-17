# {project} · Milestones ({date})

- **Date:** {date}
- **Campaign:** «write: the name of the campaign, one line»
- **Basis:** [{progress-file}]({progress-file})
- **Rate:** {rate} PE per manday, the rate used for planning in the Basis report
- **Companion docs:** [{plan-file}]({plan-file}) · [atlas.md](atlas.md)
- **Supersedes:** [{old-file}]({old-file})

<!-- variants of the header lines
Basis, when no progress report exists:            - **Basis:** none. No progress report exists yet.
Rate, when no rate was observed:                  - **Rate:** {rate} PE per manday, assumed from the phase plans
Rate, with more than one lane:                    - **Rate:** {lane} {rate}, {lane} {rate} PE per manday, the rate used for planning in the Basis report
Companion docs, when no checkpoint has run yet:   left out
Supersedes:                                       written only when the dates moved and this document replaces an older one
-->

## Launch window

- **Launch gate:** M1 to M{n}, {count} phases.
- **Slip tolerance:** {days} days. A milestone that misses its target by more than this is late.
- **Previous window:** base week {week} ({date}), in [{old-file}]({old-file}).
- **Why it moved:** «write: one or two sentences»

<!-- Previous window and Why it moved: written only in a document that has a Supersedes line -->

| Case | Week | Date | Assumes |
|---|---|---|---|
| Optimistic | {week} | {date} | «write: one sentence» |
| Base | {week} | {date} | «write: one sentence» |
| Pessimistic | {week} | {date} | «write: one sentence» |

## Milestones

A box is ticked when the verification document of its phase is merged to `{main-branch}`.

| Milestone | Target | Phases |
|---|---|---:|
| M1: {name} | week {week} ({date}) | {count} |
| M2: {name} | week {week} ({date}) | {count} |
| Waiting on an external answer | after its answer | {count} |
| **Total** | | **{count}** |

<!-- Waiting on an external answer: when no phase waits on an external answer, leave this row out. -->

<!-- one section per milestone -->

### M{n}: {name}

- **Target:** week {week} ({date})
- **Demo:** «write: what a stakeholder sees working, and where. One to three
  sentences. Example: "On staging, a merchant publishes a page through the
  API and opens the public link."»

**Gate:**

- [ ] `{phase-id}` {phase title}
- [ ] `{phase-id}` {phase title}
- [ ] {decision}: {owner} decides by {date}

<!-- the decision line: only for a decision of our own organisation that a
phase in this gate waits on. {decision} is the id of its open question and
the decision in a few words. The box is ticked when that question is
RESOLVED in its spec. -->

## Waiting on an external answer

These phases are outside the launch gate. Each one starts when its answer arrives.

| Phase | Waits on | Starts when | Estimate | What ships without it |
|---|---|---|---:|---|
| `{phase-id}` {phase title} | {OQ-id}, {who answers} | «write: one sentence» | {pe} PE | «write: one or two sentences» |

<!-- when no phase waits on an external answer, the section holds one word: None. -->

## Change log

- {date}: created from [{progress-file}]({progress-file}).
- {date}: finding, not fixed here: «write: one or two sentences». The next checkpoint takes it.

<!-- the first line, when no progress report exists:   - {date}: created from the phase plans.
the finding line is written only when the run found a problem that it does not fix. -->
