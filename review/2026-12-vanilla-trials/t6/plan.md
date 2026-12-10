<!-- hsdd-plan {"method":"vanilla","phase":"simple-login.backend.1"} -->
# Plan: simple-login.backend.1 - Package, types and fixture rig

Starts from: 62fd5cd7754609194f22cb33abdeca0d612397b5

## Tasks

- [x] 1. Package, domain types and interfaces: `backend/package.json` (Node 24, Fastify 5, Vitest, `typecheck`, `test`), `tsconfig.json`, `src/types.ts` with the answer-body types, `Account`, `Session`, the sign-in outcome union, `Clock`, `RandomSource`, `CredentialCheck`, `SessionStore`.
  - Delivers: Goal 1 (package, scripts), Goal 2 (types), Goal 3 (Clock, RandomSource), Goal 4 (CredentialCheck, SessionStore)
  - Test first: `test/types.test.ts` builds a value of each type and a fake of each interface; fails because `src/types.ts` does not exist.
- [x] 2. Fixture rig: `backend/src/rig/fixtures.ts` loads all fixture cases in place and validates a body against a schema definition.
  - Delivers: Goal 5
  - Test first: `test/fixture-rig.test.ts` expects 20 loaded cases and definition checks (accepts a fixture body, rejects a wrong one); fails because the rig does not exist.
- [x] 3. Each fixture file matches the schema root.
  - Delivers: Goal 6
  - Test first: `test/fixture-schema.test.ts`, one test per fixture file against the root; seen failing first against a mutant (a case with a wrong status) before the real files are run.
- [x] 4. Write the verification doc

## Design notes

Dependency beyond the file's list: `ajv` (draft-07 validator), needed for Goal 5.
