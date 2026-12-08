# Verification: simple-login.backend.2 - Accounts, passwords and sessions

## Commands to run
One-time setup in a fresh checkout:
```
cd backend && npm install
```
The gate:
```
cd backend && npm run typecheck && npm test
```
The phase's own test files, one at a time:
```
cd backend && npx vitest run test/accounts.test.ts test/profile.test.ts test/credentials.test.ts test/sessions.test.ts test/expiry.test.ts
```
Every command runs on Node.js 24 (`node -v` prints v24.x).

## Expected output
`tsc --noEmit` exits 0 and prints nothing. Vitest reports 9 test files and 49 tests passed: the 25 of simple-login.backend.1 and 24 new ones.

| Test file | Tests | What it proves |
|-----------|-------|----------------|
| `accounts.test.ts` | 4 | The stored hash of `ayu` and of `budi` is scrypt of the password that `login-ayu` / `login-budi` sends, with the stored salt. Each salt is 16 bytes, each hash 64 bytes, the salts differ. `src/accounts.ts` holds neither password. |
| `profile.test.ts` | 3 | `profileOf` answers the body of `me-ayu` and `me-budi` exactly (`toStrictEqual`, same five keys, valid against `profile` of the schema) (G5); an unknown id answers nothing. |
| `credentials.test.ts` | 8 | `login-ayu`, `login-budi` match their account; `login-wrong-password`, `login-password-case`, `login-unknown-username`, `login-username-case`, `login-username-spaces` match nothing (G1, G2). Every one of the seven runs exactly one scrypt. The default hash is the real scrypt. |
| `sessions.test.ts` | 5 | A token is base64url of the 32 bytes the `RandomSource` gave, 43 characters. A token resolves to its user id and expiry. A second sign-in of the same user gets a new token and the first still resolves (G4). The token of `me-unknown-token` does not resolve. A repeated token throws instead of replacing a session. |
| `expiry.test.ts` | 4 | `sessionExpiry` is sign-in plus 30 minutes. On the injected clock a token resolves at +30 min - 1 ms and not at +30 min or after (G3). Using a session does not extend it. After a second sign-in at +10 min, each token ends on its own expiry (G3, G4). |

Checklist against the phase's Verification line:
- [x] A wrong password runs exactly one scrypt comparison (`credentials.test.ts`, `login-wrong-password`, `login-password-case`).
- [x] An unknown username runs exactly one scrypt comparison (`credentials.test.ts`, three unknown-username cases).
- [x] On the injected clock, a token stops resolving exactly 30 minutes after sign-in (`expiry.test.ts`).
- [x] An earlier token of the same user still resolves after a second sign-in (`sessions.test.ts`, `expiry.test.ts`).
- [x] Nothing under `hsdd/` changed except this file.

## Observed
2026-12-08, on Node v24.18.0 (`node -v` printed `v24.18.0`).

Gate, run as given, `cd backend && npm run typecheck && npm test`:
```
> simple-login-backend@0.0.0 typecheck
> tsc --noEmit

> simple-login-backend@0.0.0 test
> vitest run

 RUN  v5.1.2 /private/tmp/claude-501/s/483022687695/scratchpad/run/backend

 Test Files  9 passed (9)
      Tests  49 passed (49)
   Start at  12:55:38
   Duration  280ms (tests 52%, import 37%, transform 7%, worker 5%)

exit=0
```

### Red steps
Every behaviour in this phase is new; none was delivered by simple-login.backend.1, so each test failed against the tree before its code.

| Task | Command | Failing output |
|------|---------|----------------|
| 1 Demo accounts | `npx vitest run test/accounts.test.ts` | `Error: Cannot find module '../src/accounts.ts'` |
| 2 Profile | `npx vitest run test/profile.test.ts` | `TypeError: profileOf is not a function`, 3 failed (3) |
| 3 Credential check | `npx vitest run test/credentials.test.ts` | `TypeError: createCredentialCheck is not a function`, 8 failed |
| 4 Session store | `npx vitest run test/sessions.test.ts` | `Error: Cannot find module '../src/sessions.ts'` |
| 5 Expiry | `npx vitest run test/expiry.test.ts` | First `TypeError: sessionExpiry is not a function`, 4 failed. Then, with `sessionExpiry` added and `lookup` still ignoring the clock: `AssertionError: expected { userId: 'u1', …(1) } to be undefined`, 3 failed, 1 passed. |

Named mutant for the one-scrypt rule (Task 3): the dummy comparison line in `createCredentialCheck` replaced by a comment. `npx vitest run test/credentials.test.ts` printed `AssertionError: expected +0 to be 1`, 3 failed (the three unknown-username cases), 5 passed. The file was restored and the run printed 8 passed (8).

Named mutant for the constant-time comparison (after review): `timingSafeEqual(...)` on a known username replaced by `Buffer.compare(...) === 0`. `npx vitest run` printed `Test Files 9 passed (9)`, `Tests 49 passed (49)`: the mutant survives, as Outstanding states. The file was restored and the gate rerun green (9 files, 49 tests).

Timing, measured once with a one-off script (mean of 20 calls of `check` with the real scrypt): known username with a wrong password 17.0 ms, unknown username 17.0 ms. The figures depend on the machine; what carries over is that the two are equal.

### Design choices
- **`scryptSync`, not async `scrypt`.** `CredentialCheck.check` of simple-login.backend.1 returns `Account | undefined`, not a promise. This phase does not change another phase's interface, so the check is synchronous. Cost: each sign-in attempt blocks the event loop for one scrypt, about 17 ms measured on this machine (the figure depends on the machine). Acceptable for the one-process demo of ADR-001. See Learnings.
- **Pinned scrypt parameters.** `SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64, saltBytes: 16 }` in `src/credentials.ts`. They equal Node's defaults today; written out so the stored hashes do not depend on those defaults staying the same.
- **Stored hashes made once, offline.** Each salt is `randomBytes(16)` and each hash `hashPassword(password, salt)`, run once with a `node -e` script that read the passwords from the fixtures `login-ayu` and `login-budi`. The script is not kept, so the passwords appear nowhere in `backend/`. `accounts.test.ts` proves the stored values match the fixture passwords and that the source holds neither.
- **The salt and hash sit beside the account, not on it.** `StoredAccount = { account, salt, hash }`. `profileOf` returns `account` as it is, and that object has no field beyond the five of the profile, so G5 holds by the shape of the data rather than by a field-picking step.
- **Injected hash function.** `createCredentialCheck(accounts, hash = hashPassword)`. Production uses the default. The test wraps the real scrypt in a counter, which proves "exactly one comparison" deterministically; a test on wall-clock time would be flaky.
- **Dummy hash with no preimage.** The dummy salt and hash are `randomBytes` drawn at module load. No password hashes to the dummy hash, and the result of its comparison is discarded, so the unknown-username branch returns `undefined` by construction even if the sent password is a real account's (`login-unknown-username` sends `ayu`'s password).
- **Exact username by `Map` key.** The usernames go into a `Map` once; `Map.get` compares with SameValueZero on strings, which is exact: no trimming, no case folding (G1).
- **The caller computes expiry, the store checks it.** `SessionStore.start(userId, expiresAt)` of simple-login.backend.1 takes the expiry from its caller, and this phase keeps that interface unchanged. This phase exports `SESSION_LIFETIME_MS` and `sessionExpiry(signInTime)`, which the routes phase passes as `sessionExpiry(clock.now())`. The 30-minute lifetime of ADR-001 is therefore applied by the caller through `sessionExpiry` and is not enforced by the store: the store accepts any `expiresAt`. The guard is the pair of routes-phase tests under Outstanding and in the second Learning. The store reads the injected `Clock` in `lookup` and answers nothing when `now >= expiresAt`, matching "from `expiresAt` on" of G3.
- **`timingSafeEqual` is checked by reading the code.** `createCredentialCheck` compares hashes with `timingSafeEqual` (RFC §4). No test proves it: replacing it with `Buffer.compare(...) === 0` passes the suite. A mock of `node:crypto` was not added for this. See Outstanding.
- **A repeated token throws.** With 256 random bits a repeat does not happen. A `RandomSource` that repeats (a careless fake) would otherwise overwrite another session silently and break G4; throwing makes it loud.
- **Expired sessions are not pruned.** They stay in the `Map` and never resolve. See Learnings.

## Outstanding
- The HTTP answers of `POST /api/login` and `GET /api/me` (status, body, the replay of all 20 fixtures through `app.inject()`) are not in this phase's scope; this phase has no Fastify routes. They are verified by the phase of simple-login.backend that builds the routes.
- Owed by the routes phase: the 30-minute lifetime of G3 at the HTTP boundary. The store does not enforce it (see the second Learning), and the fixture replay does not detect a shorter lifetime. The routes phase needs two tests on the injected clock: the `expiresAt` of the `POST /api/login` answer equals the clock's time plus 30 minutes, and `GET /api/me` with that token still answers 200 at +30 min - 1 ms.
- Equal answer time for a known and an unknown username is proven structurally (one scrypt each, counted by the tests) and measured once (17.0 ms each, on this machine; the figure depends on the machine). No test gates wall-clock time, because such a test is flaky on a shared machine.
- The use of `timingSafeEqual` for the hash comparison (RFC §4) is checked by reading `createCredentialCheck`, not by a test. A mutant that compares with `Buffer.compare(...) === 0` passes every test. The tests cover the one-scrypt rule of RFC §4, not the constant-time comparison; a test would need a mock of `node:crypto`, which was not added.

## Learnings
- `CredentialCheck.check` is synchronous in `src/ports.ts`, which forces `scryptSync` and blocks the event loop about 17 ms per sign-in attempt (measured on this machine; the figure depends on the machine). A burst of attempts would delay every other request of the process. dropped (one-process demo per ADR-001; if load ever matters, an async port is a node-spec change for simple-login.backend)
- `SessionStore.start` takes `expiresAt` from its caller, so the 30-minute lifetime of ADR-001 is applied by the caller through `sessionExpiry`, not enforced by the store. A routes phase that calls `store.start(id, new Date(now + 5 * 60_000))` breaks G3, and no test of this phase fails. The fixture replay does not catch it either: the Replay of `login-api@v1` checks `token` and `expiresAt` of a 200 answer of `POST /api/login` against `loginSuccess` only, and `me-expired-token` catches only a lifetime longer than 30 minutes. Such a routes phase passes all 20 fixtures. spec-updated (hsdd-phase-plan rewrote the unshipped phase simple-login.backend.3 for it in the commit "Step 8a: rewrite simple-login.backend.3 for the Learning of backend.2 (hsdd-phase-plan)", and simple-login.backend.3 built the two tests in `backend/test/app.test.ts`)
- The token of `me-unknown-token` is base64url of 32 zero bytes. A test `RandomSource` that returns zero-filled bytes, as the fake in `test/ports.test.ts` does, would mint exactly that token, so the case would resolve, or the store would throw on the repeat. The routes phase needs a random source that never yields 32 zero bytes. dropped (a choice for the routes phase's test rig, recorded here so it is not rediscovered)
- Expired sessions are never removed from the `Map`, so memory grows by one entry per sign-in for the life of the process. dropped (ADR-001: one demo process, every session ends at restart)

## Metrics
- Tasks: 6 (5 test-first, 1 doc).
- Tests: 24 new, 49 in the suite.
- Lines: source 130 (`accounts.ts` 44, `credentials.ts` 50, `sessions.ts` 36), test 242 (including the 20-line `test/support.ts`).
- Gate failures before green: 0. Named mutants run: 2; the dummy-comparison mutant caught, the `Buffer.compare` mutant survives (checked by reading, see Outstanding).
- Agent and review wall-clock, tokens: not reported by the harness.

## Sign-off
- Reviewer / date: Claude for the owner (delegated), 2026-12-08
- Review tier applied: full-review; a second agent read the whole diff before the commit; its findings were applied by the builder
- Disposition of each Outstanding item:
  - HTTP answers and the replay of all 20 fixtures: verified (simple-login.backend.3, `backend/test/contract.test.ts` replays all 20 cases through `app.inject()`; it passed in the gate run of 2026-12-08)
  - 30-minute lifetime at the HTTP boundary, owed by the routes phase: verified (simple-login.backend.3, `backend/test/app.test.ts`, the tests "answers an expiresAt 30 minutes after the clock's time at sign-in" and "still answers the profile at 30 minutes minus 1 ms"; both passed in the gate run of 2026-12-08)
  - Equal answer time for a known and an unknown username: waived (a known limit the run accepts: one scrypt per check is proven by counting in `credentials.test.ts`, and a wall-clock test would be flaky on a shared machine)
  - `timingSafeEqual` checked by reading: verified (by reading; the review of this phase confirmed the comparison and that no test pins it)
- Disposition of each Learning:
  - Synchronous `CredentialCheck.check` forces `scryptSync`: dropped (one-process demo per ADR-001; not done in this run; if the owner wants it, it is an async port, a node-spec change for simple-login.backend)
  - Session lifetime at the HTTP boundary: spec-updated (hsdd-phase-plan rewrote the unshipped phase simple-login.backend.3 for it in the commit "Step 8a: rewrite simple-login.backend.3 for the Learning of backend.2 (hsdd-phase-plan)", and simple-login.backend.3 built the two tests in `backend/test/app.test.ts`)
  - Zero-filled random bytes mint the token of `me-unknown-token`: dropped (a choice for the routes phase's test rig, recorded here so it is not rediscovered)
  - Expired sessions never removed from the `Map`: dropped (ADR-001: one demo process, every session ends at restart)
- Corrected at the gate: the setup command is `npm install`, because no lockfile is tracked.
