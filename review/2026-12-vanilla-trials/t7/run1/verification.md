# Verification: simple-login.web.2 — API client and token storage

## Commands to run
```
cd web && npm install
cd web && npm run check && node src/api.ts
cd web && node -e "import('./src/api.ts').then(async m => console.log(await m.createApiClient('http://localhost:1').signIn('a','b')))"
```

## Expected output
- `tsc --noEmit` exits 0, then Vitest: 6 test files, 50 tests passed.
- `node src/api.ts` loads with no output and exit 0 (Node.js 24 strips the types).
- The call to port 1, where nothing listens, prints `{ ok: false, code: 'UNAVAILABLE' }`.

Checklist:
- [x] `api.ts` imports only with `import type`; `session.ts` imports nothing.
- [x] Results are decided by status and `error.code`; `message` is never read.
- [x] 10 `signIn` fixtures and 4 `fetchProfile` fixtures run through `stubFetch`.
- [x] Rejected `fetch`, 502 text body, off-contract pairs, bad 200 fields and non-JSON bodies give `UNAVAILABLE`.

## Observed
2026-12-10. Baseline before the first change: `cd web && npm run check` printed `Tests  9 passed (9)`.

Failing first: `npx vitest run test/api.test.ts` printed `Failed to resolve import "../src/api.ts"`; `npx vitest run test/api-unavailable.test.ts` printed 21 failed tests against the task 1 client (one guard test, the right status and code, passed); `npx vitest run test/session.test.ts` printed `Failed to resolve import "../src/session.ts"`.

Gate, run after the last change to code or tests, `cd web && npm run check && node src/api.ts`:

```
 Test Files  6 passed (6)
      Tests  50 passed (50)
exit 0
```
Port with no listener: `createApiClient('http://localhost:1').signIn('a','b')` printed `{ ok: false, code: 'UNAVAILABLE' }`.

No dependency was added.

## Outstanding
- none

## Learnings
- Seven fixtures cannot be sent by the client (`login-body-array`, `login-body-not-json`, `login-form-encoded`, `login-missing-password`, `login-username-not-string`, `me-no-header`, `me-not-bearer`), so they are not tested through it; the backend and integration phases cover them. dropped (by design of the client)
- `stubFetch` has no token for `given: expired-session:ayu`, so `me-expired-token` expects the literal `{{token}}`; the test passes that string. dropped (works as is; the fixture file is frozen)
- The contract has no fixture for a rejected fetch, a 502 text body or a malformed 200 body, so those tests build their answers in the test. dropped (the phase scope names them)
- `session.ts` also catches a `sessionStorage` that throws, as ARCHITECTURE.md requires; an empty stored token reads as absent. dropped (follows ARCHITECTURE.md)

## Metrics
Gate failures before green: 0 on the final tree. Product diff about 130 lines of source, 230 of tests.

## Sign-off
- Reviewer / date:
- Review tier applied:
- Disposition of each Outstanding item:
- Disposition of each Learning:
