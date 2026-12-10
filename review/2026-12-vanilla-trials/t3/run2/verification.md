# Verification: simple-login.backend.2 — Accounts, passwords and sessions

## Commands to run
One-time setup in a fresh checkout:
```
cd backend && npm install
```
The gate:
```
cd backend && npm run typecheck && npm test
```
Only this phase's tests, with their names:
```
cd backend && npx vitest run test/passwords.test.ts test/accounts.test.ts test/credentials.test.ts test/sessions.test.ts --reporter=verbose
```
This phase produces no contract, so it has no contract replay. `login-api@v1` is replayed by simple-login.backend.3.

## Expected output
`tsc --noEmit` exits 0 with no output. Vitest reports 8 test files and 54 tests passed: the 25 of simple-login.backend.1 and 29 of this phase (4 passwords, 8 accounts, 9 credentials, 8 sessions).

What each Goal item rests on:

| Goal item | Code | Test |
|-----------|------|------|
| Accounts `ayu` and `budi` | `src/accounts.ts` | `accounts.test.ts`: each profile equals the fixture `me-ayu` or `me-budi`; each stored hash accepts the password of `login-ayu` or `login-budi` |
| Salted `scrypt` hashes, no password in the source | `src/passwords.ts`, `src/accounts.ts` | `passwords.test.ts`: the published vector of RFC 7914 §12; `accounts.test.ts`: the salts differ, and no file under `src/` holds a password |
| Credential check, exact username, `timingSafeEqual` | `src/credentials.ts`, `src/passwords.ts` | `credentials.test.ts`: both accepted and all five refused sign-ins of the fixtures; one `scryptSync` and one `timingSafeEqual` call for a wrong password |
| Dummy comparison for an unknown username | `src/credentials.ts` | `credentials.test.ts`: the same one call of each, with the same cost, salt length and hash length |
| Session store, tokens and expiry | `src/sessions.ts` | `sessions.test.ts`: the token is the base64url form of the 32 injected bytes; it resolves 1 ms before 30 minutes and not at 30 minutes; an earlier token still resolves after a second sign-in |
| Profile with exactly five fields | `src/accounts.ts` | `accounts.test.ts`: equality with the fixture, and the `profile` definition of the schema, which allows no other field |

What to look at in review:
- `src/credentials.ts`: there is no return before the comparison, and an unknown username gives no account even if the dummy hash matched.
- `src/sessions.ts`: `clock.now() < expiresAt` is the only expiry rule, so the session is over at `expiresAt` itself (G3).

Design rationale:
- **Cost N=16384, r=8, p=1, 64-byte hash.** RFC §4 names no cost and no length. The cost is Node's default, written out so that a change of Node's defaults cannot invalidate the stored hashes. With this length they are the parameters of the RFC 7914 vector, so the test does not depend on this code's own output.
- **`scryptSync`.** `CredentialCheck.check` of simple-login.backend.1 returns its answer directly, not a promise. One check blocks the process for about 17 ms (see Observed).
- **One path for known and unknown usernames.** The check picks the account's hash or the dummy hash, compares once, and then decides.
- **Dummy hash.** The `scrypt` hash of 32 random bytes that were not kept.
- **Account and hash side by side.** `Account` has exactly the five profile fields, so a `StoredAccount` keeps the hash beside it and `profileOf` filters nothing.
- **`sessionExpiry(clock)` beside the store.** `SessionStore.start` of simple-login.backend.1 takes the expiry from its caller, who also has to answer it as `expiresAt`. `sessionExpiry` is the only place that knows the 30 minutes.

## Observed
2026-12-10, on Node v24.18.0, after `npm install` in `backend/` (`added 88 packages`, `found 0 vulnerabilities`). No dependency was added to `package.json`.

Baseline at a904edb, before any change: `Test Files  4 passed (4)`, `Tests  25 passed (25)`.

Gate after the last change to the code and the tests, `cd backend && npm run typecheck && npm test`, exit status 0:
```
> simple-login-backend@0.0.0 typecheck
> tsc --noEmit


> simple-login-backend@0.0.0 test
> vitest run


 RUN  v5.1.2 {sandbox}/backend


 Test Files  8 passed (8)
      Tests  54 passed (54)
   Start at  14:09:01
   Duration  364ms (tests 70%, import 23%, transform 4%, worker 3%)
```

Failing first, each with `npx vitest run test/{file}`:
- Passwords, accounts, credentials, session store: `Error: Cannot find module '../src/{file}.ts'`, before each module existed.
- Dummy comparison: `expected "vi.fn()" to be called 2 times, but got 1 times`, because an unknown username ran no `scrypt`.
- Expiry: first `TypeError: sessionExpiry is not a function`. With that function added and `lookup` unchanged, the two expiry tests of `lookup` failed with `expected { userId: 'u1', …(1) } to be undefined`.

Named mutants, each reverted before the gate run. They cover behavior whose test had failed only for a missing module, or was added after its code:
- Username trimmed and lower-cased before the search: `login-username-case` and `login-username-spaces` failed.
- `start` deletes the user's other sessions: "keeps an earlier token of the same user after a second sign-in" failed.
- Plain base64 without padding in place of base64url: "writes a token with the URL-safe characters, without padding" failed.
- A demo password in a comment of `src/accounts.ts`: "have no password in the source" failed.

One test was corrected while its task was open. "have no password in the source" also checks that its scan reaches `accounts.ts`, and it looked there for a hash that the source splits over two lines. It now looks for the salt. The checks for the passwords did not change.

Time of a refused sign-in, 200 checks of each kind through `createCredentialCheck()`, run by Node directly without a build step:
```
login-wrong-password n=200 median 16.92 ms, p10 16.85 p90 17.10
login-unknown-username n=200 median 16.92 ms, p10 16.85 p90 17.10
```

Agent review: a subagent that did not write the code reviewed the phase at 2ff2d8e against the phase context. It could not open the diff file it was given, so it read `git diff a904edb HEAD` in the repository. It reported no functional defect and three points:
- A comment and a plan note called the 64-byte hash length a Node default. Fixed in caf1174.
- No test told base64url from plain base64. Test added in caf1174.
- Expired sessions stay in the `Map`. Outside the Goal, see Learnings.

## Outstanding
- none

## Learnings
- An expired session stops resolving but its entry stays in the `Map` until the backend restarts, so memory grows with every sign-in. The Goal asks for no removal. dropped (RFC §3 lets the entry simply expire, and the service is a local demo)
- `SessionStore.start` takes the expiry from its caller, while the phase section says that the store takes it from the injected `Clock`. The two fit together only if the caller passes `sessionExpiry(clock)`. simple-login.backend.3 should call it once per sign-in and use that one value for both `start` and the `expiresAt` of the answer. dropped (the behavior meets ADR-001 and G3, and no document has to change)
- `.gitignore` leaves out `package-lock.json`, so a fresh checkout gets whatever versions the ranges in `package.json` allow, and `npm ci`, which the Observed section of simple-login.backend.1 names, cannot run there. dropped (outside this phase's Goal, and the gate passes after `npm install`)

## Metrics
7 tasks. 108 source lines and 253 test lines, against an estimate of ~280 lines in ~4 files. 0 gate failures. Agent review: 98 s, full-review.

## Sign-off
- Reviewer / date:
- Review tier applied:
- Disposition of each Outstanding item:
- Disposition of each Learning:
