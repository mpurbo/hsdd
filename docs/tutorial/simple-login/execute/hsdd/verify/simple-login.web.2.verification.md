# Verification: simple-login.web.2 — API client and token storage

## Commands to run
```
cd web && npm install
cd web && npm run check && node src/api.ts
```

## Expected output
- `tsc --noEmit` exits 0, then Vitest: 5 test files, 40 tests passed.
- `node src/api.ts` exits 0 and prints nothing: Node.js 24 loads the module with no build step.

Eyeball:
- [x] `web/src/api.ts` imports only with `import type`, uses only global `fetch`, and never reads `message`.
- [x] The decision table in `decide` holds exactly three pairs: 400 `VALIDATION_FAILED` and 401 `INVALID_CREDENTIALS` for sign-in, 401 `UNAUTHORIZED` for the profile.
- [x] `session.ts` uses the key `simple-login.token`.

## Observed
2026-12-08, Node v24.18.0. `cd web && npm run check && node src/api.ts`:

```
 Test Files  5 passed (5)
      Tests  40 passed (40)
gate exit 0
```
A call to `http://127.0.0.1:1`, where nothing listens, resolves to `{ ok: false, code: 'UNAVAILABLE' }` for both calls (test "a port where nothing listens, with the real fetch"). Red step: both new test files failed first because `../src/api.ts` and `../src/session.ts` did not exist.

## Outstanding
- none

## Learnings
- `stubFetch` replays `session:*` cases only. For `me-expired-token` (`given` is `expired-session:ayu`) it cannot resolve `{{token}}`, so it records a header mismatch. The test serves that fixture's answer directly with `loadCase`. Fix in `web/test/fixtures.ts` (web.1) if later phases need it. dropped (workaround local to one test, no tree impact)
- Fixtures `login-body-array`, `login-body-not-json`, `login-form-encoded`, `login-missing-password`, `login-username-not-string`, `me-no-header` and `me-not-bearer` cannot be sent by the client, so no test replays them. dropped (as the phase Scope says: only cases `signIn` or `fetchProfile` can send)

## Metrics
Gate failures before green: 0 on the final tree.

## Sign-off
- Reviewer / date: Claude for the owner (delegated), 2026-12-08
- Review tier applied: spot-check
- Disposition of each Outstanding item: none
- Disposition of each Learning: dropped (both)
