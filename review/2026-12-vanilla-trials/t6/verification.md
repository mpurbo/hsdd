# Verification: simple-login.backend.1 — Package, types and fixture rig

## Commands to run
```
cd backend && npm install
cd backend && npm run typecheck && npm test
```

## Expected output
`tsc --noEmit` exits 0. Vitest: 3 test files and 27 tests pass, including the
20 fixture files each matching the schema root.

Checklist:
- [x] `backend/` package with `typecheck` and `test` scripts
- [x] Types, `Clock`, `RandomSource`, `CredentialCheck`, `SessionStore` typecheck
- [x] Rig loads 20 cases in place and checks bodies against a schema definition
- [x] Each fixture file matches the schema root

## Observed
2026-12-10. Gate `cd backend && npm run typecheck && npm test`:

```
> simple-login-backend@0.0.0 typecheck
> tsc --noEmit

> simple-login-backend@0.0.0 test
> vitest run
 RUN  v5.1.2
 Test Files  3 passed (3)
      Tests  27 passed (27)
```

- Dependency beyond the context file's list: `ajv` (draft-07 validator), needed
  to check bodies against the schema (Rule 6).
- Test-first for task 3: the per-file test first ran against an in-memory mutant
  (response status 418); `npx vitest run test/fixture-schema.test.ts` printed
  `Tests 20 failed | 2 passed (22)`. With the real files it printed
  `Tests 22 passed (22)`. Fixtures were not edited.

## Outstanding
- none

## Learnings
- none

## Sign-off
- Reviewer / date:
- Review tier applied:
- Disposition of each Outstanding item:
- Disposition of each Learning:
