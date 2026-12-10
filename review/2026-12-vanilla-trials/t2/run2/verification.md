# Verification: simple-login.backend.1 — Package, types and fixture rig

## Commands to run
```sh
cd backend && npm install && npm run typecheck && npm test
```

## Expected output
`typecheck` exits 0 with no diagnostics. `test` runs 3 files and 30 tests, all passing: 1 loads all 20 fixture cases, 25 check the fixture files and bodies against the schema, 4 are type tests.

## Observed
2026-12-10, gate `cd backend && npm run typecheck && npm test` after the last change:

```
> simple-login-backend@0.1.0 typecheck
> tsc --noEmit

> simple-login-backend@0.1.0 test
> vitest run

 RUN  v5.1.2 .../t2r/backend

 Test Files  3 passed (3)
      Tests  30 passed (30)
   Start at  14:05:21
   Duration  153ms (import 63%, tests 18%, transform 12%, worker 6%)
```

Each test was seen failing first: `test/fixtures.test.ts` and `test/schema.test.ts` with `Cannot find module '../src/fixtures.ts'` / `'../src/schema.ts'` under `npm test`; `test/types.test.ts` with `error TS2307: Cannot find module '../src/types.ts'` under `npm run typecheck`.

Dependency not named by the phase file: `ajv` 8 (runtime dependency of `backend/`), because the rig must check a body against a draft-07 schema definition and Fastify exposes no supported API for that. Also installed: `typescript`, `vitest`, `@types/node` (dev), which the stack and D1 require.

## Outstanding
- none

## Learnings
- `backend/package-lock.json` is ignored by the root `.gitignore`, so installs are not reproducible from the repository alone. dropped (the root `.gitignore` is outside this node's ownership; the integration run can decide)

## Sign-off
- Reviewer / date: 
- Review tier applied: gate-only
- Disposition of each Outstanding item: 
- Disposition of each Learning: 
