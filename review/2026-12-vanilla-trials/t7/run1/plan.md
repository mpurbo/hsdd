<!-- hsdd-plan {"method":"vanilla","phase":"simple-login.web.2"} -->
# Plan: simple-login.web.2 - API client and token storage

Starts from: a5b0808

## Tasks

- [x] 1. `createApiClient(baseUrl)` in `web/src/api.ts`: `signIn` and `fetchProfile` return 200 values and error codes decided by status and `error.code`, tested against every fixture the client can send
  - Delivers: Goal 1 (api.ts, type-only imports), Goal 2 (status + code decision), Goal 3 (fixture tests)
  - Test first: `web/test/api.test.ts` runs signIn over login-ayu, login-budi, login-empty-*, login-*-case, login-username-spaces, login-unknown-username, login-wrong-password, and fetchProfile over me-ayu, me-budi, me-unknown-token, me-expired-token; fails because `src/api.ts` does not exist
- [x] 2. `UNAVAILABLE` for a rejected fetch, a 502 text body, a status/code pair outside the contract, a 200 body with a missing or non-string field, and a body that is not JSON
  - Delivers: Goal 2 (UNAVAILABLE rules), Goal 3 (rejected fetch, 502 text)
  - Test first: one test per case, using answers made in the test (the contract has no fixture for them); each fails against the task 1 client
- [x] 3. `web/src/session.ts` with `readToken`, `saveToken`, `forgetToken` on `sessionStorage` key `simple-login.token`
  - Delivers: Goal 4
  - Test first: `web/test/session.test.ts` save/read/forget round trip and the raw key; fails because `src/session.ts` does not exist
- [x] 4. Write the verification doc

## Design notes

- The client cannot send these fixtures: login-body-array, login-body-not-json, login-form-encoded, login-missing-password, login-username-not-string (a body that is not a JSON object of two strings), me-no-header and me-not-bearer (always sends `Bearer`). They are not tested through the client.
- `me-expired-token` has `given: expired-session:ayu`, for which `stubFetch` has no token, so it expects the literal `{{token}}`; the test passes that string as the token.
