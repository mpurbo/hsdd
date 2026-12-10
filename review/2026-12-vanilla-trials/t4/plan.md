<!-- hsdd-plan {"method":"vanilla","phase":"simple-login.backend.1"} -->
# Plan: simple-login.backend.1 - Package, types and fixture rig

Starts from: 62fd5cd

## Tasks

- [x] 1. Create the `backend/` package (TypeScript, Node 24 type stripping, Fastify 5, Vitest, `typecheck` and `test` scripts) and define the `login-api@v1` body types, `Account`, `Session` and the sign-in outcome union.
  - Delivers: Goal items 1 and 2
  - Test first: `src/domain.test.ts` builds a value of each outcome variant and of each body type and narrows the union on its tag. It fails `npm run typecheck` because `src/domain.ts` does not exist.
- [x] 2. Define `Clock`, `RandomSource`, `CredentialCheck` and `SessionStore`.
  - Delivers: Goal items 3 and 4
  - Test first: `src/ports.test.ts` implements each interface with a small fake. It fails `npm run typecheck` because `src/ports.ts` does not exist.
- [x] 3. Add the fixture rig: load every case of `hsdd/contract/fixture/login-api/` in place, and check a body against a named definition of the schema.
  - Delivers: Goal item 5
  - Test first: `src/fixture-rig.test.ts` expects the rig to load 20 cases and to accept and reject bodies against `loginSuccess`, `profile` and `errorBody`. It fails because `src/fixture-rig.ts` does not exist.
- [x] 4. Check each fixture file against the schema root.
  - Delivers: Goal item 6
  - Test first: `src/fixture-schema.test.ts` expects every loaded case to match the root, and a mutated case to fail. It fails because the rig has no root check.
- [x] 5. Write the verification doc
