# Verification: simple-login.backend.1 — Package, types and fixture rig

## Commands to run
```
cd backend && npm install
cd backend && npm run typecheck && npm test
```

## Expected output
`tsc --noEmit` exits 0 with no output. Vitest reports 4 test files and 25 tests passed: 20 fixture-vs-root tests, 1 loader test (20 cases), 1 body-check test, 1 mutant-root test, 1 types test, 1 ports test.

Checklist:
- [x] The rig loads all 20 fixture cases in place from `hsdd/contract/fixture/login-api/`.
- [x] Each fixture file matches the schema root.
- [x] `checkBody` accepts a fixture body and rejects an extra `password` field on `profile` and a wrong-definition body.
- [x] `typecheck` passes on the types and interfaces alone.
- [x] Nothing under `hsdd/` changed except this file.

## Observed
2026-12-08, on Node v24.18.0 (`node -v` printed v24.18.0), after `npm ci` in `backend/`. Gate run as given, `cd backend && npm run typecheck && npm test`: `tsc --noEmit` printed no errors, then
```
 Test Files  4 passed (4)
      Tests  25 passed (25)
```
Red step for the ports task: with `backend/src/ports.ts` moved away, `npm run typecheck` failed:
```
test/ports.test.ts(2,73): error TS2307: Cannot find module '../src/ports.ts' or its corresponding type declarations.
test/ports.test.ts(10,44): error TS7006: Parameter 'n' implicitly has an 'any' type.
```
The file was restored and the gate was green again.

## Outstanding
- The `start` and `replay` scripts of D1 are not in this phase's scope and do not exist yet.

## Learnings
- Vitest strips type-only imports, so a test that imports only types passes before the source exists. The failing-first signal for the types and ports tasks was `npm run typecheck`, not `npm test`. dropped (a property of the tooling, handled by running typecheck in the failing step)
- The phase scope names the `typecheck` and `test` scripts, while D1 lists four; `start` and `replay` are left to a later phase. dropped (later phases in the node spec own them)

## Metrics
5 tasks, 105 source lines, 69 test lines, 0 gate failures before green.

## Sign-off
- Reviewer / date: Claude for the owner (delegated), 2026-12-08
- Review tier applied: gate-only
- Disposition of each Outstanding item:
  - `start` and `replay` scripts not yet in scope: verified (simple-login.backend.3 added both; `backend/test/main.test.ts` pins `start` as `node src/main.ts` and `backend/test/replay-main.test.ts` pins `replay` as `node src/replay-main.ts`; both passed in the gate run of 2026-12-08, 16 files, 158 tests)
- Disposition of each Learning:
  - Vitest strips type-only imports: dropped (a property of the tooling, handled by running typecheck in the failing step)
  - `start` and `replay` left to a later phase: dropped (later phases in the node spec own them)
