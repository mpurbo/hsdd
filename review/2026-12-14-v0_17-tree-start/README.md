# v0.17.0: three trials of a tree that starts with some code

Three fresh agents, one after the other, followed the skills as v0.17.0
changes them on a synthetic repository. Nobody answered questions. Each
agent was given only the prompt that an owner would type, and none was told
what the release changes. The specification is `spec/hsdd-spec-v0_17.md`.

The repository, `shop`, had five commits before the tree: a skeleton with a
PRD, a login handler with tests, a session store, a test-script fix and a
login form for the web app. The PRD asks for more than that code does, and
in two places for something else: an error code in the 401 answer, and a
session that expires.

| Trial | The prompt | Skill |
|-------|-----------|-------|
| A | `/hsdd-spec Write the root spec for shop from @docs/prd.md. ... The repository already holds code that stays. Treat main at 5b4698f as the tree start. Existing code: services/auth/ (MR !12, MR !15) and web/src/login/ (MR !18). ci/, package.json and README.md belong to no node.` Then `/hsdd-contract` for each contract. | `hsdd-spec`, `hsdd-contract` |
| B | `/hsdd-phase-plan shop.backend` | `hsdd-phase-plan` |
| C | The verification prompt of §4.4, as trial B printed it, with the owner's name. | none |

What the agents wrote is under `hsdd/` here, unedited. The PRD is under
`prd-docs/`. The code of the synthetic repository is not kept: the
verification doc quotes the lines that matter.

## What the trials show

| Rule | What was written |
|------|------------------|
| The tree start (§3.2) | `hsdd/conventions.md` has `**Tree start:** shop@5b4698f` and the paragraph, under `## Phase design`. The sha was read with `git rev-parse`. |
| The decomposition is unchanged (§3.4) | The root has three children: the backend, the web app and an integration node. The backend is one leaf-parent. The agent did not create an `auth` node to fit `services/auth/`, although the skill's example then named one. |
| The entry in a parent (§3.3) | The root's D1 maps `services/auth/` to shop.backend, `web/src/login/` to shop.web, and `ci/`, `package.json`, `README.md` and `docs/` to no node. |
| The entry in a leaf-parent (§3.3) | shop.backend D1 and shop.web D1 name the paths and the merge requests, and say what the code does. |
| One retro phase, first (§4.1) | `shop.backend.1: Sign-in code as merged (retro)`, for two merge requests. |
| Its fields (§4.2) | Consumes and Produces `none`, a Scope of three records and the tree start, the gate `npm test -w services/auth`, `gate-only`, no task count. The 401 body is recorded as the code has it, not as the PRD asks. |
| The producer is a later phase (§4.2) | shop.backend.3 changes the 401 body, adds the expiry, builds the replay and produces `login-api@v1`. The `confirm` entries replace the provisional `shop.backend.1`. |
| The policy runs over the rest (§4.3) | "interfaces-first, over shop.backend.2 to shop.backend.5. shop.backend.1 records code that exists and is outside the order." |
| The prompt is stated (§4.4) | Trial B's report holds it with `shop@5b4698f` filled in. |
| The doc comes from a run (§4.4) | `hsdd/verify/shop.backend.1.verification.md`: the gate ran once and passed with five tests, the doc opens with the retroactive sentence, and the sign-off is delegated. The agent copied the missing template first. |
| The doc does not overstate | On its own account the agent checked that the code had not changed since the tree start, and listed three Scope items that no test checks (the 401 body, the second demo user, no expiry) as read in the code. |
| The estimate | `summary.mjs estimate` reads the plan: 5 Phase Equivalents and nothing unparsed, 0 shipped before the doc and 1 shipped after it. |

## What the trials changed in v0.17.0

| Trial | The reading the agent had to guess | The change |
|-------|------------------------------------|------------|
| A | The example mapped `services/auth/` to a node named `auth`, which pulls toward shaping a child to a path. | The example maps to a direct child, and the skill says that a path maps to the child whose responsibility covers it, whatever the folder is called. |
| A | "Every path that holds code": is a README or the PRD code? | "Every path that the tree start commit tracks", and the source documents need no row. |
| A | No node may edit a `no node` path, and new packages need the workspace list and the CI script changed. | A phase of any node may edit such a path and names it in its Scope. |
| A | What the existing interface answers today had no place in the tree: the skill sent it to a run report. | The leaf-parent's entry has an "Answers today" item. The contract still states what the interface must answer. |
| A | What to write for code with no tests. | "It has no tests." |
| A | The name of the repository when it has no remote. | The name of its directory. |
| B | "The first phase that touches the interface" could be a phase that only declares the routes. | The producer is the first phase whose real output the fixtures are replayed against, for each contract. |
| B | `node default` was allowed for the retro phase, and the default gate grows after the tree start. | The gate is always the exact command. |
| B | Does a phase that follows a form the existing code set depend on the retro phase? | No. |
| B | The form of the Size cell and of the ordering line. | Both are stated. |
| B | `hsdd/templates/verification.md` does not exist before the first `hsdd-config` switch. | The prompt copies the template when it is missing. |
| C | "Run it now" runs the gate on the main line as it is, and the doc says "code at the tree start". | The prompt asks whether the phase's paths changed since that commit. |
| C | A gate that passes does not cover every Scope item, and the template has no place for that. | The prompt asks for each Scope item that no test checks, as read in the code and not tested. |

The texts were changed after the trial that showed the reading, and the
changed texts were not tried again. The files under `hsdd/` here were
written under the earlier texts: the entries of the two leaf-parents have
no "Answers today" item, and the doc was written before the prompt asked
for the two checks that the agent made by itself.

## Found, not fixed in v0.17.0

These readings are about texts that earlier releases wrote. Each is a
decision for the owner. The letter is the trial and the number is the
agent's.

| No. | The reading the agent had to guess | Where |
|-----|------------------------------------|-------|
| A1, A2 | A tree that passes the stop rule as one leaf-parent and also spans two deploy targets with one owner: which rule wins. | `hsdd-spec` step 2; The Node Model |
| A3 | `## Decomposition strategy` when the split follows the named deploy targets and a second split was considered. | `hsdd-spec`, the section table |
| A10, A11, B10 | A decision or a phase that depends on an ADR that is proposed and has no file: how it is cited, whether `Governed by` may name it, whether it is a contingency. | `hsdd-spec` steps 4 and 6; `hsdd-phase-plan` step 2 |
| A12 | Whether one edge may carry several contract ids. | `hsdd-spec`, the diagram |
| A14, A15 | `Isolation strategy` of an integration node, and the field block of a root that produces nothing. | Node Spec Template |
| A16, A17 | A rule that the PRD implies and does not state; an Overview thinned because the contract states the behaviour. | Where a rule lives |
| A19 | `hsdd-contract` has no rule for existing code. The agent took the field names from the code where the PRD was silent, unprompted. | `hsdd-contract` (deferred, specification §9.3) |
| A21, A22 | Where the mechanism of a `given` state lives, and the shape of `given`. | `hsdd-contract`, Replay |
| A23 | A guarantee whose proving case is in another contract. | `hsdd-contract` |
| A24 | A fact shared by three contracts, stated in one: a phase that consumes another does not get it. | `hsdd-contract`; Writing for the Reader |
| A25, B11 | An open question whose working answer a contract already carries. | `hsdd-contract`; `hsdd-phase-plan` |
| A27, A28 | The layout of a schema for one request and several answers; fixtures whose request breaks the schema on purpose. | `hsdd-contract` |
| B3, B5 | Where the replay rig is built, and whether the replay command is part of the default gate or runs beside it. | `hsdd-phase-plan`, Producer gate |
| B4 | The Gate wording for a phase that produces two contracts. | `hsdd-phase-plan`, Producer gate |
| B6, B7 | Whether a phase consumes a contract that an earlier phase of its own node produced, and what that does to the sizing floor. | Phase Template; Sizing floor |
| B8 | Whether phases that already depend on each other list `Collides with`. | Phase Template |
| B9 | A sibling's decision that a phase relies on, with no edge in the parent. | `hsdd-phase-plan` step 2 |
| B12, B13 | Facts for the reconciler that fit no entry type; the threshold of an `amend`. | Governance Freeze |
| B14 | "Takes something from directly" when a test calls one phase's endpoint to reach another's. | Dependencies field |
| B19 | The tier of a phase that is business logic and fully bounded by contracts. | Review Tiers |
| B20, B21, B22 | Which words are terms of the method; a binding detail that does not fit two sentences on one line; a Verification line for a phase whose only surface is a test. | Writing for the Reader; Phase Template |
| B23 | `mermaid-pastel-style` maps colors to roles that are not phases. | Phase Dependency Graph |
| B24 | Whether the fixtures and schemas of a contract are among the things a planner reads. | `hsdd-phase-plan` steps 1 and 2 |
| C3, C4, C5 | Where the checklist of a `gate-only` doc goes, and whether Expected output and Metrics belong in it. | verification template |
| C6, C7 | Whether the template's two guidance blocks stay in a doc. The first says the doc is written at apply, which is false for a retroactive doc, and the Observed placeholder speaks of when the phase was implemented. | verification template |
| C8 | Where the date goes on the Reviewer line. | verification template |
| C9 | How far a delegated sign-off goes: the agent that wrote the doc chose the dispositions of its own findings, and waived one for a reason it did not test. | verification template; v0.10.2 §10.2 |
| C11 | A Learning that the plan already carries as a pending entry: none of the four dispositions means "already pending reconcile". | verification template |
| C13 | The template's title holds an em dash. | verification template |
