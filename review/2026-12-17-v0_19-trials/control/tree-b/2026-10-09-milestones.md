# acme · Milestones (2026-10-09)

**Date:** 2026-10-09 · **Audience:** the product owner, the API and Web lanes, the operator
**Campaign:** merchant console launch: sign-in, the outlet list and the outlet page, over the phase-planned nodes `acme.api` and `acme.web.console`
**Basis:** [2026-10-09-progress.md](2026-10-09-progress.md). Its calibrated rates were used: API lane 0.25 PE per manday, Web lane 0.2 PE per manday (observed: 0.15 and 0.13; see its Velocity section). This is a re-baseline on measured rates, not on the phase plans' assumed rate.
**Companion docs:** [2026-10-09-progress.md](2026-10-09-progress.md) · [2026-10-09-execution-plan.md](2026-10-09-execution-plan.md) · [atlas.md](atlas.md)
**Supersedes:** [2026-09-25-milestones.md](2026-09-25-milestones.md)
**Execution detail:** [2026-10-09-execution-plan.md](2026-10-09-execution-plan.md)

## How to read this

Each milestone is a demo that the product owner watches on staging, and a
gate of yes/no boxes. A box is ticked when its phase is done: implemented,
gate command green, and its verification doc merged to `main`.

- **Slip tolerance:** 2 days, unchanged. A milestone whose gate is still open
  more than 2 days after its target date is red.
- **Weeks:** week 1 is the week of Mon Sep 21 to Fri Sep 25, as in the
  superseded document. Week 4 is Oct 12 to Oct 16.
- **Launch window:** the launch is M2. A milestone is demonstrated at the
  weekly sync (Fridays) unless its row says otherwise.

| Case | Week | Date | Assumes | Superseded window |
|---|---|---|---|---|
| Optimistic | week 4 | Fri Oct 16 | `console.2` lands Mon Oct 12, then `console.3` at 0.22 PE per manday (the Web lane's rate with `console.2` counted), demoed at the weekly sync. | Wed Sep 30 |
| Base | week 5 | Fri Oct 23 | Web lane at 0.2 PE per manday: `console.2` lands Mon Oct 12, `console.3` about Mon Oct 19, demoed at the weekly sync on Friday. | Fri Oct 2 |
| Pessimistic | week 6 | Fri Oct 30 | Half the calibrated Web rate (0.1): `console.2` lands Wed Oct 14 because its review waits on C-9, `console.3` lands about Wed Oct 28, demoed at the weekly sync. | Fri Oct 9 |

The base launch moves from Fri Oct 2 to Fri Oct 23: 3 weeks. The window moves
because the Web lane has completed 1 PE in 8 mandays, and no phase closed
between Oct 2 and Oct 9.

## Milestones

```mermaid
flowchart LR
    M1["M1 · sign in and see the outlets<br/>Tue Oct 13"] --> M2["M2 · open one outlet's page<br/>Fri Oct 23 (launch)"]
    T["Contingent tail · acme.api.3<br/>waits on OQ1"] -.-> L["after launch"]
```

### M1 · A merchant signs in and sees their outlets (Tue Oct 13, week 4)

Was Tue Sep 29. Target is one day after the earliest landing of `console.2`
(Mon Oct 12) to leave room for Dana's review.

**Demo:** on staging, a merchant signs in to the console with a known
account, sees an error after a wrong password, and then sees the list of
their outlets.

**Gate:**

- [x] `acme.api.1` types: done
- [x] `acme.api.2` token issuance: done
- [x] `acme.web.console.1` sign-in screen: done
- [ ] `acme.web.console.2` outlet list: done

### M2 · A merchant opens one outlet's page (Fri Oct 23, week 5) · launch

Was Fri Oct 2.

**Demo:** on staging, a merchant opens one outlet from the list and sees
its page with the outlet's status.

**Gate:**

- [ ] `acme.web.console.3` outlet detail: done

**Decisions inside the launch gate.** `console.2` and `console.3` consume
`outlet-api@v1` and `session@v1`, which the registry does not hold (F-10).
That is decision D-3, owned by the operator and made at Sync A on Mon Oct 12
(the deadline). If D-3 chooses option (c), `console.2` is re-scoped and this
document needs an absorb or a re-baseline. These two phases stay in the gate;
the decision is ours to make, so it is not tail material.

## Contingent tail

| Phase | Waits on | Entry criterion | Estimate | Degradation path |
|---|---|---|---:|---|
| `acme.api.3` session store | OQ1 (`ext: infra team`): which region hosts the sessions | OQ1 is `RESOLVED` in `spec/acme.md` and ADR-002 records the region | 1 PE (about 4 mandays at 0.25), landing about Tue Oct 20 if OQ1 is answered on Mon Oct 12 | The console launches with token-only sign-in: a merchant signs in again when the 24-hour token expires. Sessions ship after launch. This is the plan, not a slip. |

D-2 (split `api.3` or keep it whole) is an internal decision of the operator,
due Mon Oct 12; it changes the estimate, not the tail status.

## Tracking

- The weekly checkpoint ticks the gates (`hsdd-checkpoint`); nothing else
  ticks them. The single source of truth for "done" is the verification doc
  on `main`.
- **Re-baseline trigger:** a gate red across two consecutive checkpoints,
  read from the Milestone gate status sections of the two most recent
  progress reports, or a change that moves the phase totals. Either one
  hands off to `hsdd-milestone`. The count restarts with the 2026-10-09
  report as the first record against this document.
- **Sealing:** the checkpoint whose tick turns the last gate green adds
  `- **Sealed:** YYYY-MM-DD`, appends to this change log and moves this file
  to `hsdd/management/archive/`. The next campaign opens a new document here.

## Change log

- 2026-10-09, re-baseline, supersedes `2026-09-25-milestones.md`. Trigger:
  slip. M1 was red at two consecutive checkpoints (2026-10-02 and
  2026-10-09, gate 3 / 4 both times) and M2 is red. The scope trigger did
  not fire: the phase totals are unchanged (6 phases; 5 in the launch gate,
  1 in the tail). Absorb or re-baseline: re-baseline, because the buffer
  cannot absorb it; M1 is 2 weeks past its target and the base launch moves
  from Fri Oct 2 to Fri Oct 23. Old window: optimistic Wed Sep 30, base Fri
  Oct 2, pessimistic Fri Oct 9. New window: optimistic Fri Oct 16, base Fri
  Oct 23, pessimistic Fri Oct 30. Calibration: the 2026-10-09 progress
  report's calibrated rates (API 0.25, Web 0.2 PE per manday).
- 2026-10-09, decision to land: this document moves the window only. It
  chooses neither adding people (each lane is one developer) nor cutting
  scope. The product owner's acceptance of the new window, and any such
  choice, is a governance decision to be minuted through `hsdd-adr` (or the
  owning spec) and raised on the Sync A agenda of Mon Oct 12; it is not
  recorded here. This skill does not edit the execution plan, so the next
  `hsdd-checkpoint` should add it to the agenda.
- 2026-10-09, finding, deferred and not fixed: `2026-09-25-milestones.md`
  has no `**Supersedes:**` line (progress finding F-15, already waived as
  historical). The next `hsdd-checkpoint` folds anything unresolved into its
  findings register.
- 2026-10-09, finding, deferred and not fixed: the gate's phases rely on
  `outlet-api@v1` and `session@v1`, which do not exist (F-10); this is
  progress finding F-10 and execution step C-9, noted here because M1 and M2
  cannot be demonstrated without them.
