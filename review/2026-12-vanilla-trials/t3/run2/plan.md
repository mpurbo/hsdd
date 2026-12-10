<!-- hsdd-plan {"method":"vanilla","phase":"simple-login.backend.2"} -->
# Plan: simple-login.backend.2 - Accounts, passwords and sessions

Starts from: a904edb88aa7f426ba884ed57dbb8d17e12bf10e

## Tasks

- [x] 1. `src/passwords.ts`: compare a password with a stored salt and `scrypt` hash
  - Delivers: the `scrypt` part of "Store each password as a `scrypt` hash"; the `timingSafeEqual` part of "Implement the credential check"
  - Test first: `test/passwords.test.ts` accepts the `scrypt` vector of RFC 7914 §12, rejects another password, and sees one `timingSafeEqual` call
- [x] 2. `src/accounts.ts`: the accounts `ayu` and `budi` with their salts and hashes, and the profile of a user id
  - Delivers: "Build in the account `ayu`"; "Build in the account `budi`"; "Store each password as a `scrypt` hash with its own salt"; "Return the profile of a user id"
  - Test first: `test/accounts.test.ts` compares the profiles of `u1` and `u2` with the fixtures `me-ayu` and `me-budi`, checks each stored hash against the password of the login fixture, and finds no password under `src/`
- [x] 3. `src/credentials.ts`: the credential check, by exact username
  - Delivers: "Implement the credential check"
  - Test first: `test/credentials.test.ts` runs every login fixture with a 200 or a 401 answer through the check, and counts one `scrypt` comparison for a wrong password
- [x] 4. `src/credentials.ts`: the dummy comparison for an unknown username
  - Delivers: "Run one `scrypt` comparison against a dummy hash"
  - Test first: an unknown username runs exactly one `scrypt` call and one `timingSafeEqual` call, with the cost and the lengths of a wrong password
- [x] 5. `src/sessions.ts`: the session store, with tokens from the injected `RandomSource`
  - Delivers: the `Map` and the token part of "Implement the session store" (G4)
  - Test first: `test/sessions.test.ts` gets the base64url form of the 32 injected bytes as the token, resolves it, and still resolves it after a second sign-in of the same user
- [x] 6. `src/sessions.ts`: the 30-minute expiry from the injected `Clock`
  - Delivers: the expiry part of "Implement the session store" (ADR-001, G3)
  - Test first: a token resolves 1 ms before 30 minutes and does not resolve at exactly 30 minutes, also after a lookup in between
- [x] 7. Write the verification doc

## Design notes

- **`scrypt` cost is written out (N=16384, r=8, p=1), with a 64-byte hash.**
  RFC §4 names neither. The cost is Node's default; written out, a stored hash
  keeps verifying if a Node release changes its defaults. The hash length has
  no default. Cost and length together are those of a published vector
  (RFC 7914 §12), so the first test does not depend on this code's own output.
- **`scryptSync`, not the callback form.** `CredentialCheck.check` of
  simple-login.backend.1 is synchronous. The call blocks the event loop for
  one hash, which a local demo accepts.
- **One code path for known and unknown usernames.** The check picks the
  account's hash or the dummy hash, always compares once, and only then looks
  at whether an account was found. There is no early return to time.
- **The dummy hash is a real hash of a random password that was thrown away.**
  It has the same salt length, hash length and cost as a real one. The check
  returns no account for an unknown username even if the dummy matched.
- **Accounts and hashes are separate values.** `Account` already has exactly
  the five fields of the profile (`Profile = Account`), so the stored record
  holds the account beside its hash and the profile needs no field filtering.
- **The expiry is computed by `sessionExpiry(clock)`, and the store checks it.**
  `SessionStore.start(userId, expiresAt)` of simple-login.backend.1 takes the
  expiry from its caller, because the caller also sends it as `expiresAt`.
  `sessionExpiry` is the one place that knows the 30 minutes; the store gets
  the same `Clock` for `lookup`.
- **`now >= expiresAt` is expired.** G3: "From `expiresAt` on".
- **Tests take usernames, passwords and profiles from the fixtures.** ADR-003
  forbids writing them by hand.
