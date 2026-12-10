<!-- hsdd-plan {"method":"vanilla","phase":"simple-login.backend.2"} -->
# Plan: simple-login.backend.2 - Accounts, passwords and sessions

Starts from: 7b843c0bdf857aba3114039f80a7c8e09a5f69a0

Goal items, numbered in the order of the Goal: 1 account `ayu`, 2 account
`budi`, 3 salted `scrypt` hashes, 4 credential check, 5 dummy comparison,
6 session store, 7 profile of a user id.

## Tasks

- [x] 1. The two demo accounts and `profileOf(userId)`, in `backend/src/accounts.ts`
  - Delivers: Goal 7; Goal 1 and 2 without their passwords
  - Test first: `test/accounts.test.ts`: `profileOf("u1")` and `profileOf("u2")` equal the bodies of `me-ayu` and `me-budi` and match the `profile` definition; an unknown id gives `undefined`
- [x] 2. A salt and a `scrypt` hash per account, and the credential check, in `backend/src/credentials.ts`
  - Delivers: Goal 3, Goal 4; the passwords of Goal 1 and 2
  - Test first: `test/credentials.test.ts`: the credentials of `login-ayu` and `login-budi` give their accounts, and those of every 401 login fixture give `undefined`; a wrong password runs one `scrypt` and one `timingSafeEqual`; the salts differ; no file of `src/` holds a password
- [x] 3. One `scrypt` comparison against a dummy hash for an unknown username
  - Delivers: Goal 5
  - Test first: `test/credentials.test.ts`: an unknown username runs one `scrypt` and one `timingSafeEqual`, with the cost and the lengths of a wrong password
- [x] 4. The session store and the 30-minute expiry, in `backend/src/sessions.ts`
  - Delivers: Goal 6
  - Test first: `test/sessions.test.ts`: the token is the 32 bytes of the injected `RandomSource` in base64url; it resolves until 1 ms before 30 minutes after sign-in and not from 30 minutes on, also when it was used in between; a second sign-in of the same user gives a new token and the earlier one still resolves; an unknown token gives `undefined`
- [x] 5. Write the verification doc

## Design notes

- **The ports of simple-login.backend.1 stay as they are.** `SessionStore.start`
  takes `expiresAt` and returns only the token, so the caller knows the expiry
  it must put in the answer. The 30 minutes of ADR-001 live in one exported
  function, `sessionExpiry(clock)`, beside the store; the store reads the same
  clock in `lookup`. Phase simple-login.backend.3 calls both.
- **The expiry is exclusive.** G3 says "from `expiresAt` on", so a session
  resolves only while `now < expiresAt`.
- **Expired entries stay in the `Map`.** The Goal lists no eviction, and
  RFC §3 says that the entry simply expires.
- **No hash in `Account`.** `Account` is the profile and has no hash field;
  salt and hash sit beside it in a separate record, so neither `check` nor
  `profileOf` can return them (G5).
- **`scryptSync`, not `scrypt`.** `CredentialCheck.check` is synchronous. A
  sign-in blocks the event loop for one hash, which a local demo accepts.
- **Cost written out: N=16384, r=8, p=1, 16-byte salt, 64-byte hash.** The cost
  is Node's default. RFC §4 names none; writing it out means that a later
  change of a default cannot invalidate the stored hashes.
- **One code path for a known and an unknown username.** The check picks the
  account's record or the dummy record, then runs the same comparison, so both
  cost the same. The result is an account only when the username was found, so
  a match with the dummy can sign nobody in.
- **The dummy salt and hash are random bytes**, not the hash of some password,
  so no password is known to match it.
- **A password that ends in NUL never matches.** `scrypt` keys HMAC-SHA256 with
  the password, and HMAC pads a key of up to 64 bytes with zeros, so a password
  and the same password with NULs after it share one hash. The check refuses
  such a password after the comparison has run, so the number of comparisons
  stays one. Found by the review of step 6.
- **The tests count calls through a `node:crypto` spy** that calls the real
  functions, so the service needs no test-only parameter.
- **The tests read usernames, passwords and profiles from the fixtures** of
  `login-api@v1` (ADR-003), so no password is written in `backend/`.
