# simple-login.backend.2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Accounts, passwords and sessions for `backend/`: the two demo accounts stored as `scrypt` hashes, the credential check, the profile of a user id and the in-memory session store.

**Architecture:** Three source files behind the `CredentialCheck` and `SessionStore` interfaces of `simple-login.backend.1` (`backend/src/ports.ts`). `accounts.ts` is data plus one pure lookup; `credentials.ts` owns hashing and the check; `sessions.ts` owns the `Map`, token minting and expiry. Every effect (time, randomness, the hash function) is injected, so tests count `scrypt` calls and move the clock without timers. No HTTP in this phase.

**Tech Stack:** TypeScript 7 (`tsc --noEmit`), Vitest 5, Node.js 24 `node:crypto` (`scryptSync`, `timingSafeEqual`, `randomBytes`).

**Spec:** `hsdd-context/superpowers/simple-login.backend.2.md` (self-contained phase context). Fixtures read in place from `hsdd/contract/fixture/login-api/` through `loadFixtures()`.

**Gate:** `cd backend && npm run typecheck && npm test`

**Commits:** the caller commits after the phase. Each "Commit" step records the message; every message names `simple-login.backend.2`.

## Global Constraints

1. Every plan task except the last follows superpowers:test-driven-development:
   it starts with a step that writes a failing test and records its failing
   output. Implementation follows. When a merged dependency phase already
   delivers the behavior a test covers, the step runs the test against the
   commit before that phase, or against a named mutant, and records which.
2. The last task writes the verification doc, and it is the only task without
   a failing-test step.
3. The plan has at most 7 tasks: the phase is sized to one review sitting.
4. Before the last task, run the gate `cd backend && npm run typecheck && npm test` and keep its output for
   the verification doc's Observed section.
5. The last task writes hsdd/verify/simple-login.backend.2.verification.md from
   hsdd/templates/verification.md at full-review depth, fills every section
   the template asks for at that depth, writes "- none" or dispositioned
   entries under Learnings, and leaves Sign-off for a human reviewer.
6. Nothing under hsdd/ changes except that verification doc. Contracts, ADRs,
   specs and conventions change only through hsdd-contract, hsdd-adr and
   hsdd-reconcile.
7. Build against the Interface and Guarantees of each consumed or produced
   contract in the Contracts section below (if any), test against the
   fixtures their Validation names, and never build against another node's
   internals. Use a `referenced` contract only as the phase's Scope says.
8. Review tier full-review: design rationale for every non-obvious choice; full verification doc.
9. Every claim that a task is done, a test passes or a defect is fixed
   follows superpowers:verification-before-completion: it cites the command
   that was run and the output it printed, never an inference from the diff.
10. A test that fails when it should pass, or behavior the plan did not
    expect, goes through superpowers:systematic-debugging: find the root
    cause before any fix.

Phase-local rules, from the context:
- Every command that runs `node`, `npm` or `npx` starts with `export PATH="/Users/mohamad.purbo/.local/share/fnm/node-versions/v24.18.0/installation/bin:$PATH" && ` (Node.js 24).
- ADR-003: no test writes a request or answer of `login-api@v1` by hand. Usernames, passwords and profile bodies in tests come from the fixtures (`login-ayu`, `login-budi`, `login-wrong-password`, `login-unknown-username`, `login-username-case`, `login-password-case`, `login-username-spaces`, `me-ayu`, `me-budi`, `me-unknown-token`).

## Review Focus

1. A username that differs from a demo account only by case or a trailing space (`login-username-case`, `login-username-spaces`) must not match (G1). Pinned in Task 3.
2. An unknown username sent with another account's real password (`login-unknown-username` sends `sunrise-42`) must fail and still cost exactly one `scrypt`. Pinned in Task 3.
3. A lookup at exactly `expiresAt` must fail, and 1 ms before must succeed (G3 says "from `expiresAt` on"). Pinned in Task 5.
4. A token that was never issued (the token of `me-unknown-token`) must not resolve. Pinned in Task 4.
5. A `RandomSource` that repeats itself must not let a second sign-in silently replace another session (G4). The store throws instead of overwriting. Pinned in Task 4.

## Design decisions (full-review rationale)

- **Synchronous `scryptSync`.** `CredentialCheck.check` in `ports.ts` (backend.1) returns `Account | undefined`, not a promise. Changing a backend.1 interface is out of scope, so the check is synchronous. Cost: each sign-in blocks the event loop for one `scrypt` (~tens of ms at N=2^14). Acceptable for a single-process demo (ADR-001); the alternative, an async port, is a change to backend.1's interface and a finding, not an improvisation.
- **Pinned scrypt parameters.** `N=16384, r=8, p=1, keylen=64`, salt 16 bytes, written as constants rather than relying on Node defaults, so the stored hashes stay valid if Node's defaults change.
- **Injected hash function.** `createCredentialCheck(accounts, hash = hashPassword)`. Production uses the default; tests wrap it in a counter to prove "exactly one `scrypt` comparison" without timing measurements, which are flaky.
- **Stored record nests the account.** `StoredAccount = { account: Account; salt: string; hash: string }`. The salt and hash never sit on the object that becomes the profile, so G5 holds by construction, not by a field-picking step someone can forget.
- **Dummy hash without a preimage.** The dummy salt and hash are `randomBytes` at module load. No password hashes to it, and its compare result is discarded, so the unknown-username branch can never succeed.
- **Store checks expiry, caller computes it.** `SessionStore.start(userId, expiresAt)` (backend.1) takes the expiry from its caller, so this phase exports `sessionExpiry(signInTime)` (sign-in time plus 30 minutes) for backend.3 to pass in, and the store uses the injected `Clock` in `lookup`.
- **No pruning of expired sessions.** Expired entries stay in the `Map`. ADR-001 bounds the process to one demo instance; pruning is not in scope. Recorded under Learnings.

---

### Task 1: Password hash and the two demo accounts

**Files:**
- Create: `backend/src/credentials.ts` (only `hashPassword` and the scrypt constants in this task)
- Create: `backend/src/accounts.ts`
- Test: `backend/test/accounts.test.ts`

**Interfaces:**
- Consumes: `Account` from `src/types.ts`; `loadFixtures()` from `src/fixtures.ts`.
- Produces:
  - `type PasswordHash = (password: string, salt: Uint8Array) => Uint8Array` and `hashPassword: PasswordHash` (scryptSync, N=16384, r=8, p=1, keylen 64) in `credentials.ts`.
  - `type StoredAccount = { readonly account: Account; readonly salt: string; readonly hash: string }` (hex) and `demoAccounts: readonly StoredAccount[]` in `accounts.ts`.

- [ ] **Step 1: Write the failing test** `accounts.test.ts`:
  - for each of `login-ayu`, `login-budi`: the stored account with the request's `username` exists, and `Buffer.from(hashPassword(password, Buffer.from(salt, "hex"))).toString("hex") === hash`;
  - each salt decodes to 16 bytes, each hash to 64 bytes, and the two salts differ;
  - the text of `src/accounts.ts` contains neither request password.
- [ ] **Step 2: Run** `cd backend && npx vitest run test/accounts.test.ts`. Expected: FAIL, cannot resolve `../src/accounts.ts`.
- [ ] **Step 3: Implement** `hashPassword`, then generate each salt with `randomBytes(16)` and each hash with `hashPassword` in a one-off `node -e` command, and write the hex values into `demoAccounts` with the account fields from the context's Goal (`u1`/`ayu`/`Ayu Lestari`/`ayu@example.com`/`2024-03-14`, `u2`/`budi`/`Budi Santoso`/`budi@example.com`/`2025-01-09`).
- [ ] **Step 4: Run** the test and `npm run typecheck`. Expected: PASS, no type errors.
- [ ] **Step 5: Commit** message: `simple-login.backend.2: demo accounts stored as scrypt hashes`.

### Task 2: Profile of a user id

**Files:**
- Modify: `backend/src/accounts.ts`
- Test: `backend/test/profile.test.ts`

**Interfaces:**
- Consumes: `demoAccounts`, `StoredAccount` (Task 1); `checkBody` from `src/schema.ts`.
- Produces: `profileOf(accounts: readonly StoredAccount[], userId: string): Profile | undefined`.

- [ ] **Step 1: Write the failing test** `profile.test.ts`: for `me-ayu` and `me-budi`, `profileOf(demoAccounts, body.id)` `toStrictEqual` the fixture's response body, `checkBody("profile", …)` is `[]`, and its keys are exactly the five of the body; `profileOf(demoAccounts, "u3")` is `undefined`.
- [ ] **Step 2: Run** `npx vitest run test/profile.test.ts`. Expected: FAIL, `profileOf` is not exported.
- [ ] **Step 3: Implement** `profileOf` as a find by `account.id` returning `account`.
- [ ] **Step 4: Run** the test and typecheck. Expected: PASS.
- [ ] **Step 5: Commit** message: `simple-login.backend.2: profile of a user id`.

### Task 3: Credential check

**Files:**
- Modify: `backend/src/credentials.ts`
- Test: `backend/test/credentials.test.ts`

**Interfaces:**
- Consumes: `hashPassword`, `PasswordHash` (Task 1), `demoAccounts`, `StoredAccount` (Task 1), `CredentialCheck` from `src/ports.ts`.
- Produces: `createCredentialCheck(accounts: readonly StoredAccount[], hash?: PasswordHash): CredentialCheck`.

- [ ] **Step 1: Write the failing test** `credentials.test.ts`, with a counting wrapper around `hashPassword`:
  - `login-ayu`, `login-budi` request bodies: `check` returns the account whose `id` matches the `me-ayu` / `me-budi` body, after exactly 1 hash call;
  - `login-wrong-password`, `login-password-case`: `undefined`, exactly 1 hash call;
  - `login-unknown-username`, `login-username-case`, `login-username-spaces`: `undefined`, exactly 1 hash call.
- [ ] **Step 2: Run** `npx vitest run test/credentials.test.ts`. Expected: FAIL, `createCredentialCheck` is not exported.
- [ ] **Step 3: Implement** `createCredentialCheck`: a `Map` from exact username to record built once; on a hit, `timingSafeEqual(hash(password, salt), storedHash)`; on a miss, `timingSafeEqual(hash(password, dummySalt), dummyHash)` with the result discarded, returning `undefined`.
- [ ] **Step 4: Run** the test and typecheck. Expected: PASS.
- [ ] **Step 5: Commit** message: `simple-login.backend.2: credential check with one scrypt per attempt`.

### Task 4: Session store, tokens and G4

**Files:**
- Create: `backend/src/sessions.ts`
- Test: `backend/test/sessions.test.ts`

**Interfaces:**
- Consumes: `Clock`, `RandomSource`, `SessionStore` from `src/ports.ts`; `Session` from `src/types.ts`.
- Produces: `createSessionStore(deps: { readonly clock: Clock; readonly random: RandomSource }): SessionStore`.

- [ ] **Step 1: Write the failing test** `sessions.test.ts`, with a fixed clock and a counter random source (each call fills 32 bytes with the call number):
  - `start` asks the random source for 32 bytes and returns `Buffer.from(bytes).toString("base64url")`, 43 characters matching `/^[A-Za-z0-9_-]{43}$/`;
  - `lookup(token)` returns `{ userId, expiresAt }` as started;
  - two `start` calls for `u1` return different tokens and both resolve (G4);
  - the token in `me-unknown-token`'s `authorization` header (after `Bearer `) does not resolve;
  - with a random source that always returns the same bytes, the second `start` throws and the first session still resolves.
- [ ] **Step 2: Run** `npx vitest run test/sessions.test.ts`. Expected: FAIL, cannot resolve `../src/sessions.ts`.
- [ ] **Step 3: Implement** `createSessionStore` over a private `Map<string, Session>`; `start` throws `Error("session token collision")` when the token is already a key.
- [ ] **Step 4: Run** the test and typecheck. Expected: PASS.
- [ ] **Step 5: Commit** message: `simple-login.backend.2: in-memory session store`.

### Task 5: Session expiry on the injected clock (G3)

**Files:**
- Modify: `backend/src/sessions.ts`
- Test: `backend/test/expiry.test.ts`

**Interfaces:**
- Consumes: `createSessionStore` (Task 4).
- Produces: `SESSION_LIFETIME_MS = 30 * 60 * 1000` and `sessionExpiry(signInTime: Date): Date`.

- [ ] **Step 1: Write the failing test** `expiry.test.ts`, with a mutable clock starting at a fixed instant:
  - `sessionExpiry(t)` is `t + 30 min`;
  - a session started with `sessionExpiry(clock.now())` resolves at `+30 min − 1 ms` and not at `+30 min` nor later;
  - after a second sign-in at `+10 min`, the first token resolves at `+29 min` and stops at `+30 min`, the second resolves until `+40 min − 1 ms`.
- [ ] **Step 2: Run** `npx vitest run test/expiry.test.ts`. Expected: FAIL, `sessionExpiry` is not exported (and, if lookup ignores the clock, the expiry assertions fail).
- [ ] **Step 3: Implement** `sessionExpiry` and make `lookup` return `undefined` when `clock.now() >= expiresAt`.
- [ ] **Step 4: Run** the test and typecheck. Expected: PASS.
- [ ] **Step 5: Run the gate** `cd backend && npm run typecheck && npm test` and keep the output. Expected: no type errors, all test files pass.
- [ ] **Step 6: Commit** message: `simple-login.backend.2: 30-minute session expiry`.

### Task 6: Verification doc

**Files:**
- Create: `hsdd/verify/simple-login.backend.2.verification.md`

- [ ] **Step 1:** Write the doc from `hsdd/templates/verification.md` at full-review depth: Commands to run, Expected output, Observed (dated, gate output, each task's red output), Outstanding, Learnings with one disposition each, Metrics; Sign-off left empty for a human reviewer.
- [ ] **Step 2: Commit** message: `simple-login.backend.2: verification doc`.
