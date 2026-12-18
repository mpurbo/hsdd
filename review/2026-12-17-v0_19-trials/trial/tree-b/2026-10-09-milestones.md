# acme · Milestones (2026-10-09)

- **Date:** 2026-10-09
- **Campaign:** merchant console launch: sign-in, the outlet list and the outlet page, over the phase-planned nodes `acme.api` and `acme.web.console`
- **Basis:** [2026-10-09-progress.md](2026-10-09-progress.md)
- **Rate:** API lane 0.15, Web lane 0.13 PE per manday, the rate used for planning in the Basis report
- **Companion docs:** [2026-10-09-execution-plan.md](2026-10-09-execution-plan.md) · [atlas.md](atlas.md)
- **Supersedes:** [2026-09-25-milestones.md](2026-09-25-milestones.md)

## Launch window

- **Launch gate:** M1 to M2, 5 phases.
- **Slip tolerance:** 2 days. A milestone that misses its target by more than this is late.
- **Previous window:** base week 2 (Fri Oct 2), in [2026-09-25-milestones.md](2026-09-25-milestones.md).
- **Why it moved:** The old dates assumed 1 PE per manday, and the Web lane has worked at 0.13 PE per manday. The outlet list is not done, so the launch moves from Fri Oct 2 to Mon Nov 2.

| Case | Week | Date | Assumes |
|---|---|---|---|
| Optimistic | week 4 | Mon Oct 26 | The 5 mandays already spent on `acme.web.console.2` count, so it lands on Wed Oct 14, and `acme.web.console.3` follows at 0.13 PE per manday. |
| Base | week 5 | Mon Nov 2 | The Web lane works at 0.13 PE per manday from Mon Oct 12, so `acme.web.console.2` lands on Wed Oct 21 and `acme.web.console.3` on Mon Nov 2. |
| Pessimistic | week 5 | Fri Nov 6 | The Web lane works at 0.13 PE per manday, and each phase is signed off at the Friday weekly, so `acme.web.console.2` is done on Fri Oct 23 and `acme.web.console.3` on Fri Nov 6. |

## Milestones

A box is ticked when the verification document of its phase is merged to `main`.

| Milestone | Target | Phases |
|---|---|---:|
| M1: A merchant signs in and sees their outlets | week 3 (Wed Oct 21) | 4 |
| M2: A merchant opens one outlet's page | week 5 (Mon Nov 2) | 1 |
| Waiting on an external answer | after its answer | 1 |
| **Total** | | **6** |

### M1: A merchant signs in and sees their outlets

- **Target:** week 3 (Wed Oct 21)
- **Demo:** On staging, a merchant signs in to the console with a known account, sees an error after a wrong password, and then sees the list of their outlets.

**Gate:**

- [x] `acme.api.1` Types
- [x] `acme.api.2` Token issuance
- [x] `acme.web.console.1` Sign-in screen
- [ ] `acme.web.console.2` Outlet list

### M2: A merchant opens one outlet's page

- **Target:** week 5 (Mon Nov 2)
- **Demo:** On staging, a merchant opens one outlet from the list and sees its page with the outlet's status.

**Gate:**

- [ ] `acme.web.console.3` Outlet detail

## Waiting on an external answer

These phases are outside the launch gate. Each one starts when its answer arrives.

| Phase | Waits on | Starts when | Estimate | What ships without it |
|---|---|---|---:|---|
| `acme.api.3` Session store | OQ1, the infra team | The infra team chooses the session region, OQ1 is `RESOLVED` in `hsdd/spec/acme.md`, and ADR-002 records the region. | 1 PE | The console launches with token-only sign-in, so a merchant signs in again when the 24-hour token expires. Sessions ship after the launch. |

## Change log

- 2026-10-09: created from [2026-10-09-progress.md](2026-10-09-progress.md).
