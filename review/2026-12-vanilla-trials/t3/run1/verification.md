# Verification: simple-login.backend.2 — Accounts, passwords and sessions

## Commands to run
One-time setup in a fresh checkout, on Node 24 or later:
```
cd backend && npm install
```
The gate:
```
cd backend && npm run typecheck && npm test
```
No password in the source or the tests (prints nothing, exits 1):
```
grep -rnE "sunrise|harbor" backend/src backend/test
```
This phase produces no contract, so it has no contract replay. Phase
simple-login.backend.3 replays the fixtures of `login-api@v1` over HTTP.

## Expected output
`tsc --noEmit` exits 0 with no output. Vitest reports 7 test files and 51
tests passed: the 25 of simple-login.backend.1, 3 in `accounts.test.ts`, 17 in
`credentials.test.ts` and 6 in `sessions.test.ts`.

Where each Goal item and each claim of the phase's Verification line is tested:

| Claim | Test |
|-------|------|
| Accounts `ayu` and `budi`, and the profile with exactly five fields (G5) | `accounts.test.ts`: strict equality with `me-ayu` and `me-budi`, and the `profile` definition of the schema |
| Passwords of both accounts | `credentials.test.ts`: the credentials of `login-ayu` and `login-budi` give their accounts |
| Salt and hash per account, no password in the source | `credentials.test.ts`, "stored passwords" |
| Exact username and password (G1) | `credentials.test.ts`: the five 401 login fixtures, and the right password with a space or NULs added |
| A wrong password and an unknown username each run exactly one `scrypt` comparison | `credentials.test.ts`: both count `scryptSync` and `timingSafeEqual`; the second also compares cost and lengths |
| The dummy hash signs nobody in | `credentials.test.ts`: `timingSafeEqual` forced to `true` for an unknown username |
| Token of 32 injected random bytes, unpadded base64url | `sessions.test.ts` |
| A token stops resolving exactly 30 minutes after sign-in (G3) | `sessions.test.ts`: resolves at 30 min - 1 ms, not at 30 min |
| An earlier token still resolves after a second sign-in (G4) | `sessions.test.ts` |

### Design rationale
- **The ports of simple-login.backend.1 are unchanged.** `SessionStore.start`
  takes `expiresAt`, so the 30 minutes of ADR-001 live in `sessionExpiry(clock)`
  beside the store. The caller passes its result to `start` and puts the same
  value in the answer. `lookup` reads the injected clock.
- **The expiry is exclusive** (`now < expiresAt`), because G3 says "from
  `expiresAt` on".
- **Salt and hash sit beside `Account`, not in it**, so neither `check` nor
  `profileOf` can return them.
- **One code path for known and unknown usernames.** The check picks the stored
  record or the dummy record, runs the same comparison, and only then looks at
  whether the username was found.
- **The dummy salt and hash are random bytes**, so no password is known to match.
- **A password that ends in NUL never matches.** `scrypt` keys HMAC-SHA256 with
  the password, and HMAC pads a short key with zeros, so a password and the same
  password with NULs after it share one hash. The refusal comes after the
  comparison, so the count stays one.
- **`scryptSync`**, because `CredentialCheck.check` is synchronous. It blocks the
  event loop for one hash per sign-in, about 17 ms on this laptop.
- **The cost (N=16384, r=8, p=1) is written out**, though it is Node's default,
  so that a later change of the default cannot invalidate the stored hashes.

## Observed
2026-12-10, Node v24.18.0, macOS. No dependency added.

**Baseline**, before the first change, at 7b843c0: typecheck clean, 4 test files
and 25 tests passed.

**Gate**, after the last change to the code and the tests (543b497), exit 0:
```
> simple-login-backend@0.0.0 typecheck
> tsc --noEmit


> simple-login-backend@0.0.0 test
> vitest run


 RUN  v5.1.2 {sandbox}/backend


 Test Files  7 passed (7)
      Tests  51 passed (51)
   Start at  13:59:34
   Duration  404ms (tests 64%, import 27%, transform 6%, worker 3%)
```

**Tests seen failing first:**
- Accounts, against a stub that throws: 3 of 3 failed, `not implemented`.
- Credential check, against a stub that throws: 9 of 11 failed. Of the other
  two, one only lists the 401 fixtures; "are written in no source file" failed
  against a source file that held budi's password.
- Dummy comparison, against the code of task 2: 2 failed, `expected "vi.fn()" to
  be called 1 times, but got 0 times`.
- Session store, against a stub: 5 of 6 failed. "Gives nothing for an unknown
  token" failed against the mutant below.
- NULs after the password, against the code before the review fix: 2 failed,
  `expected { id: 'u1', … } to be undefined`. The two tests that add a space
  passed at once and failed against the mutants below.

**Mutants.** Each was applied alone, the whole suite ran, and the file was
restored. An unchanged control passed in both runs. Every mutant failed, in the
tests of the behavior it breaks:
- Sessions: expiry inclusive; `lookup` ignores the clock; an unknown token
  answers the last session; a second sign-in ends the first; padded base64.
- Credentials: no dummy comparison; a dummy match signs in; username compared
  without case; username trimmed; password lowercased; password trimmed at both
  ends; password trimmed at the end; the NUL refusal before the comparison.

**Timing**, under plain Node, median of 60 calls: wrong password 16.8 ms, unknown
username 16.9 ms.

**Agent review.** A subagent that did not write the code got the phase file and
the diff. It reported three findings, all fixed in 543b497: the right password
with NULs after it was accepted (medium, G1); no test caught a trimmed password
(low); the expiry test never looked up an unused token (nit).

## Outstanding
- none

## Learnings
- `scrypt` cannot tell a password from the same password with NULs after it, so RFC §4 followed to the letter breaks G1. dropped (the credential check refuses a password that ends in NUL, and the tests cover it)
- The fixtures of `login-api@v1` vary the case and the spaces of the username, but only the case of the password. A service that trims the password passes every fixture. dropped (`credentials.test.ts` covers it at the credential check; a fixture for it is the contract owner's choice)
- Expired sessions stay in the `Map` until the backend restarts, so memory grows with every sign-in. dropped (RFC §3 says the entry simply expires, and the service is a local demo)
- RFC §4 names no `scrypt` cost. Node's default, used here, is below what is usually advised for real accounts. dropped (the demo passwords are public in the PRD; real accounts would need a decision)

## Metrics
5 tasks, 120 source lines, 222 test lines, 0 gate failures before green, 3 review
findings, all fixed.

## Sign-off
- Reviewer / date:
- Review tier applied:
- Disposition of each Outstanding item:
- Disposition of each Learning:
