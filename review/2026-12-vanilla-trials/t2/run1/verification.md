# Verification: simple-login.backend.1 — Package, types and fixture rig

## Commands to run
```
cd backend && npm install
cd backend && npm run typecheck && npm test
```

## Expected output
`tsc --noEmit` prints no error. Vitest: 3 test files pass, 27 tests pass. The rig loads all 20 fixture cases, and each one matches the schema root.

## Observed
2026-12-10. Gate `cd backend && npm run typecheck && npm test`, run after the last change to code and tests, exit 0:

```
> simple-login-backend@0.0.0 typecheck
> tsc --noEmit

> simple-login-backend@0.0.0 test
> vitest run

 RUN  v5.1.2 .../backend

 Test Files  3 passed (3)
      Tests  27 passed (27)
```

- Test-first: `test/types.test.ts` failed on `npm run typecheck` with `TS2307: Cannot find module '../src/types.ts'` before `src/types.ts` existed (Vitest alone passed it, as type-only imports are erased). `test/fixture-rig.test.ts` failed with `Cannot find module '../src/rig/fixtures.ts'`. `test/fixture-schema.test.ts` tests code that task 2 already delivered, so it was run against a named mutant, `validateRoot` returning `{ valid: true }` for every file: `FAIL ... rejects a case with a status the schema does not allow`, 1 failed | 26 passed. The mutant was reverted.
- Dependency beyond the phase file (Rule 6): `ajv` 8, a draft-07 validator, needed to check a body against a definition of `login-api.schema.json` (Goal 5). It is a devDependency, and the rig lives in `src/rig/` for the `replay` script of a later phase, so it moves to `dependencies` if `replay` runs without dev installs.
- Nothing under `hsdd/` changed except this file.

## Outstanding
- none

## Learnings
- none. Disposition: dropped (nothing found about the tree)

## Sign-off
- Reviewer / date:
- Review tier applied: gate-only
- Disposition of each Outstanding item: none
- Disposition of each Learning: none
