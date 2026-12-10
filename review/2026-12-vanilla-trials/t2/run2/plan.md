<!-- hsdd-plan {"method":"vanilla","phase":"simple-login.backend.1"} -->
# Plan: simple-login.backend.1 - Package, types and fixture rig

Starts from: 7f758da

## Tasks

- [x] 1. Create the `backend/` package (TypeScript, Node 24 type stripping, Fastify 5, Vitest, `typecheck` and `test` scripts) and the fixture loader that reads every case of `hsdd/contract/fixture/login-api/` in place.
  - Delivers: Goal 1 (package and scripts), Goal 5 (loading the fixture cases)
  - Test first: `test/fixtures.test.ts` expects `loadFixtures()` to return 20 cases, each with its `case` equal to its file name; fails because `src/fixtures.ts` does not exist.
- [x] 2. Add the schema check of a body against a named definition, and the root check of each fixture file.
  - Delivers: Goal 5 (checking a body against a definition), Goal 6 (each fixture matches the schema root)
  - Test first: `test/schema.test.ts` expects every fixture file to match the schema root, a fixture's 200 body to match `loginSuccess` / `profile`, and a wrong body to fail; fails because `src/schema.ts` does not exist.
- [x] 3. Define the answer-body types, `Account`, `Session`, the sign-in outcome union, `Clock`, `RandomSource`, `CredentialCheck` and `SessionStore`.
  - Delivers: Goal 2, Goal 3, Goal 4
  - Test first: `test/types.test.ts` uses `expectTypeOf` on the types; `npm run typecheck` fails because `src/types.ts` does not exist.
- [x] 4. Write the verification doc
