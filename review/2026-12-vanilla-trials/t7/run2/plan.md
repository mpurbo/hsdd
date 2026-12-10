<!-- hsdd-plan {"method":"vanilla","phase":"simple-login.web.2"} -->
# Plan: simple-login.web.2 - API client and token storage

Starts from: 8e5b866

## Tasks

- [x] 1. `createApiClient(baseUrl)` with `signIn`, deciding by status and `error.code`
  - Delivers: Goal 1 (api.ts, type-only imports), Goal 2 (status/code decision, UNAVAILABLE rules) for signIn, Goal 3 (fixture tests for signIn, rejected fetch, 502 text body)
  - Test first: `web/test/api.test.ts` signIn over login-ayu, login-budi and every 400/401 login fixture; fails because `src/api.ts` does not exist
- [x] 2. `fetchProfile(token)`, plus UNAVAILABLE for unlisted pairs, bad 200 bodies, non-JSON
  - Delivers: Goal 2 and Goal 3 for fetchProfile
  - Test first: me-ayu, me-budi, me-no-header, me-not-bearer, me-unknown-token, me-expired-token (replayed as a plain 401 UNAUTHORIZED answer) and mutated 200 bodies; fails because `fetchProfile` is missing
- [x] 3. `web/src/session.ts`: `readToken`, `saveToken`, `forgetToken`
  - Delivers: Goal 4
  - Test first: `web/test/session.test.ts` round trip under key `simple-login.token`; fails because the module does not exist
- [x] 4. Write the verification doc

## Design notes

- Mutated 200 bodies and the 502 text body are written in the test, not taken from fixtures: they are answers `login-api@v1` does not describe, so no fixture exists for them (ADR-003 covers answers the contract describes).
- Task 2 found that `stubFetch` (web.1) did not resolve `{{token}}` for `given: expired-session:ayu`, so `me-expired-token` could not be replayed. It is fixed in `web/test/fixtures.ts` with a failing test first, because Goal 3 needs the case.
