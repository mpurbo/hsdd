# Verification: simple-login.web.2 — API client and token storage

## Commands to run
```
cd web && npm install
cd web && npm run check && node src/api.ts
cd web && node --input-type=module -e "const {createApiClient}=await import('./src/api.ts'); const c=createApiClient('http://localhost:1'); console.log(await c.signIn('a','b'), await c.fetchProfile('t'))"
```

## Expected output
- `tsc --noEmit` exits 0, then Vitest: 5 test files, 57 tests passed.
- `node src/api.ts` exits 0 and prints nothing (the module only exports).
- The call to port 1, where nothing listens, prints `{ ok: false, code: 'UNAVAILABLE' }` twice.

Checklist:
- [x] `api.ts` imports only with `import type`; Node.js 24 loads it directly.
- [x] Each result is decided by status and `error.code`; a test shows the `message` is ignored.
- [x] `session.ts` uses the key `simple-login.token`.

## Observed
2026-12-10, Node v24.18.0. `cd web && npm run check && node src/api.ts`: `tsc --noEmit` printed nothing and exited 0, then:

```
 Test Files  5 passed (5)
      Tests  57 passed (57)
```
`node src/api.ts` exited 0 (the shell printed `gate exit 0`). The port-1 call printed `{ ok: false, code: 'UNAVAILABLE' } { ok: false, code: 'UNAVAILABLE' }`.

Red steps seen: `api.test.ts` failed with "Failed to resolve import ../src/api.ts"; the `fetchProfile` tests failed (17 failed, `fetchProfile` missing); the `me-expired-token` case and its `stubFetch` test failed on the unresolved `{{token}}`; `session.test.ts` failed with "Failed to resolve import ../src/session.ts". No new dependency.

Fixture cases sent through the client: `login-ayu`, `login-budi`, `login-empty-password`, `login-empty-username`, `login-password-case`, `login-unknown-username`, `login-username-case`, `login-username-spaces`, `login-wrong-password`, `me-ayu`, `me-budi`, `me-unknown-token`, `me-expired-token`. Not sendable by `signIn(username, password)`: `login-body-array`, `login-body-not-json`, `login-form-encoded`, `login-missing-password`, `login-username-not-string`. Not sendable by `fetchProfile(token)`, which always sends `Bearer {token}`: `me-no-header`, `me-not-bearer`.

## Outstanding
- none

## Learnings
- `stubFetch` of web.1 did not resolve `{{token}}` for `given: expired-session:ayu`, so `me-expired-token` could not be replayed, against the web.1 spec ("for the account that `given` names"). Fixed in `web/test/fixtures.ts`, test first. dropped (fixed in this phase, no spec change)
- `signIn` and `fetchProfile` return only the fields of the contract's table, so extra fields of a 200 body are dropped. dropped (G5 and the tables fix the fields)

## Metrics
Gate failures before green: 0 on the final tree.

## Sign-off
- Reviewer / date:
- Review tier applied: spot-check
- Disposition of each Outstanding item:
- Disposition of each Learning:
