# Verification: simple-login.backend.1 — Package, types and fixture rig

## Commands to run
```
cd backend && npm install && npm run typecheck && npm test
```

## Expected output
`tsc --noEmit` prints no error. Vitest reports 4 test files and 31 tests passed, among them the 20 cases of `login-api@v1` each matching the schema root. Exit code 0.

## Observed
2026-12-10, on Node v24.18.0, gate run after the last change to code or tests:

```
> simple-login-backend@0.0.0 typecheck
> tsc --noEmit


> simple-login-backend@0.0.0 test
> vitest run


 RUN  v5.1.2 {sandbox}/backend


 Test Files  4 passed (4)
      Tests  31 passed (31)
   Start at  13:54:47
   Duration  165ms (import 72%, tests 14%, transform 8%, worker 6%)

exit=0
```

Each task's test was seen failing first:
- Task 1: `npm run typecheck` printed `src/domain.test.ts(9,8): error TS2307: Cannot find module './domain.ts'`.
- Task 2: `npm run typecheck` printed `src/ports.test.ts(3,73): error TS2307: Cannot find module './ports.ts'`.
- Task 3: `npm test` printed `Error: Cannot find module './fixture-rig.ts'` (1 file failed).
- Task 4: `npm test` printed `Failed Tests 22`, from `checkRoot` not existing yet.

Dependency added that the phase file does not name (Rule 6): `ajv` ^8.20.0. The fixture rig must check a body against a draft-07 JSON Schema definition, and Fastify 5 does not expose a validator for that. Other dependencies: `fastify` ^5.12.8, and dev `typescript` ^7.0.2, `vitest` ^5.1.2, `@types/node` ^24.19.4.

## Outstanding
- `.gitignore` lists `package-lock.json`, so `backend/` installs are not pinned by a committed lock file. `.gitignore` is outside this phase's Goal, so it was left unchanged.

## Learnings
- none

## Sign-off
- Reviewer / date:
- Review tier applied: gate-only
- Disposition of each Outstanding item:
- Disposition of each Learning:
