# simple-login.backend.1 Implementation Plan

> **For agentic workers:** execute this plan with superpowers:executing-plans.

**Goal:** Package, types and fixture rig for `backend/` (context: `hsdd-context/superpowers/simple-login.backend.1.md`).

**Gate:** `cd backend && npm run typecheck && npm test`

## Global Constraints

1. Every plan task except the last follows superpowers:test-driven-development:
   it starts with a step that writes a failing test and records its failing
   output. Implementation follows. When a merged dependency phase already
   delivers the behavior a test covers, the step runs the test against the
   commit before that phase, or against a named mutant, and records which.
2. The last task writes the verification doc, and it is the only task without
   a failing-test step.
3. The plan has at most 6 tasks: the phase is sized to one review sitting.
4. Before the last task, run the gate `cd backend && npm run typecheck && npm test` and keep its output for
   the verification doc's Observed section.
5. The last task writes hsdd/verify/simple-login.backend.1.verification.md from
   hsdd/templates/verification.md at gate-only depth, fills every section
   the template asks for at that depth, writes "- none" or dispositioned
   entries under Learnings, and leaves Sign-off for a human reviewer.
6. Nothing under hsdd/ changes except that verification doc. Contracts, ADRs,
   specs and conventions change only through hsdd-contract, hsdd-adr and
   hsdd-reconcile.
7. Build against the Interface and Guarantees of each consumed or produced
   contract in the Contracts section below (if any), test against the
   fixtures their Validation names, and never build against another node's
   internals. Use a `referenced` contract only as the phase's Scope says.
8. Review tier gate-only: no design discussion in the plan; slim verification doc.
9. Every claim that a task is done, a test passes or a defect is fixed
   follows superpowers:verification-before-completion: it cites the command
   that was run and the output it printed, never an inference from the diff.
10. A test that fails when it should pass, or behavior the plan did not
    expect, goes through superpowers:systematic-debugging: find the root
    cause before any fix.

### Task 1: Package and domain types

- [ ] Step 1: write `backend/test/types.test.ts` with `expectTypeOf` checks on `Account`, `Session`, `SignInOutcome` and the answer bodies; run `npx vitest run`, record the failing output (modules missing).
- [ ] Step 2: write `backend/src/types.ts`; run the test, then `npm run typecheck`.

### Task 2: Clock, RandomSource, CredentialCheck, SessionStore

- [ ] Step 1: write `backend/test/ports.test.ts` that builds fake implementations of the four interfaces; run it, record the failing output.
- [ ] Step 2: write `backend/src/ports.ts`; run the test and `npm run typecheck`.

### Task 3: Fixture loader

- [ ] Step 1: write `backend/test/fixtures.test.ts` asserting `loadFixtures()` returns 20 cases, each with `case` equal to its file name; run it, record the failing output.
- [ ] Step 2: write `backend/src/fixtures.ts` (reads `hsdd/contract/fixture/login-api/` in place); run the test.

### Task 4: Schema check and root test

- [ ] Step 1: write `backend/test/schema.test.ts`: every fixture matches the schema root; `checkBody` accepts a fixture body against its definition and rejects a mutant body (extra field on `profile`); run it, record the failing output.
- [ ] Step 2: write `backend/src/schema.ts` (`validateRoot`, `checkBody(definition, body)`) with ajv; run the test.

### Task 5: Gate and verification doc

- [ ] Step 1: run the gate, keep the output.
- [ ] Step 2: write `hsdd/verify/simple-login.backend.1.verification.md` at gate-only depth; leave Sign-off for a human.
