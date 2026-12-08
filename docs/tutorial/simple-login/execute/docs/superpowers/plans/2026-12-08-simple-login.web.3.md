# simple-login.web.3 Screens and entry point Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the Login and Home screens, `App` (which screen, from the token in `sessionStorage`) and the browser entry point (`web/index.html`, `web/src/main.tsx`).

**Architecture:** A pure core in `web/src/text.ts` (error text by code, the expired-session text, the member-since date). Three React components over the `ApiClient` of web.2: `Login` and `Home` hold only their own screen state and report outcomes by callback; `App` holds the one `View` ADT (`login` with a notice, or `home` with a token) and is the only component that touches `sessionStorage`. Each screen ignores an answer that arrives after it is left, through an effect cleanup flag.

**Tech Stack:** TypeScript, React 19, Vitest with jsdom, Testing Library (`react`, `user-event`, `jest-dom`), fixtures of `login-api@v1` through `stubFetch` (web.1).

**Spec:** hsdd-context/superpowers/simple-login.web.3.md

## Global Constraints

1. Every plan task except the last follows superpowers:test-driven-development:
   it starts with a step that writes a failing test and records its failing
   output. Implementation follows. When a merged dependency phase already
   delivers the behavior a test covers, the step runs the test against the
   commit before that phase, or against a named mutant, and records which.
2. The last task writes the verification doc, and it is the only task without
   a failing-test step.
3. The plan has at most 8 tasks: the phase is sized to one review sitting.
4. Before the last task, run the gate `cd web && npm run check` and keep its output for
   the verification doc's Observed section.
5. The last task writes hsdd/verify/simple-login.web.3.verification.md from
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
- Exact texts: heading "Sign in"; labels "Username", "Password"; button "Sign in"; "Incorrect username or password." (INVALID_CREDENTIALS); "Enter your username and password." (VALIDATION_FAILED); "Your session has expired. Please sign in again." (UNAUTHORIZED on the profile read); heading "Hello, {displayName}"; rows "Username", "Email", "Member since"; button "Sign out".
- The app never shows the API's `message` (D3), sets no timer and never reads `expiresAt` (D4).
- No test writes a `login-api@v1` request or answer by hand (ADR-003). Answers come from `stubFetch`, or from `loadCase(...).response` served directly where `stubFetch` cannot replay the case (`expired-session:*`, or a request the UI cannot send). A rejected `fetch` is not a contract answer and may be written by hand.
- Commands that run `node`, `npm` or `npx` start with the Node.js 24 `PATH` export of the brief. No new dependency.

## Review Focus

1. Sign out, then a new sign-in, before the old Home's profile read answers `UNAUTHORIZED`: the late answer must not forget the new token. Test in Task 6.
2. A double click on Sign in, the second success arriving after Login is left: nothing changes. Test in Task 4 (late answer after unmount).
3. A `memberSince` that is not `YYYY-MM-DD` (the client checks only that it is a string): Home shows the string as it came, never "undefined" or a shifted day. Test in Task 1.
4. A username or password of spaces only: it has characters, so Sign in is enabled and the spaces are sent (no trimming). Test in Task 3.
5. Enter in the Password field submits like the button, and does nothing while the button is disabled. Test in Task 3.

---

### Task 1: Pure texts

**Files:** Create `web/src/text.ts`, `web/test/text.test.ts`.

**Interfaces:** Produces
- `signInText(code: SignInCode): string | undefined` (undefined for `UNAVAILABLE`: keep the message line, D5)
- `EXPIRED_TEXT: string`
- `formatMemberSince(date: string): string`

- [ ] **Step 1: Write the failing test** `text.test.ts`:
  - `signInText('INVALID_CREDENTIALS')` is `'Incorrect username or password.'`, `signInText('VALIDATION_FAILED')` is `'Enter your username and password.'`, `signInText('UNAVAILABLE')` is `undefined`.
  - `EXPIRED_TEXT` is `'Your session has expired. Please sign in again.'`.
  - `formatMemberSince('2024-03-14')` is `'14 March 2024'`; `'2024-03-05'` gives `'5 March 2024'`; `'2025-01-01'` gives `'1 January 2025'`, `'2023-12-31'` gives `'31 December 2023'`.
  - With `process.env.TZ` set to `Pacific/Pago_Pago` (UTC-11) and then `Pacific/Kiritimati` (UTC+14), `'2024-03-14'` still gives `'14 March 2024'` (kills the mutant that reads the day through `new Date(date)`).
  - Not `YYYY-MM-DD` (`'14/03/2024'`, `'2024-13-01'`, `''`): returned unchanged.
- [ ] **Step 2: Run** `cd web && npx vitest run test/text.test.ts`. Expected: FAIL, `../src/text.ts` missing.
- [ ] **Step 3: Implement** `text.ts`. `formatMemberSince` matches `^(\d{4})-(\d{2})-(\d{2})$`, picks the month from a 12-name array, writes the day as a number (no leading zero), and never builds a `Date`.
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 2: Test helper for screens

**Files:** Create `web/test/ui.ts`, `web/test/ui.test.ts`.

**Interfaces:** Produces
- side effects on import: `@testing-library/jest-dom/vitest` matchers; `afterEach` runs `cleanup()` and `sessionStorage.clear()` (Vitest globals are off, so Testing Library does not clean up by itself).
- `recording(client: ApiClient): { client: ApiClient; settle: () => Promise<void> }`: the client keeps every promise its calls return; `settle()` awaits them all inside `act`.
- `holdFirst(stub: typeof fetch): () => void`: installs a global `fetch` that passes every request to `stub` at once (so `stubFetch` sees requests in order) but delays the first answer until the returned `release()` is called.
- `ayuToken: string`: the token of `login-ayu`.

- [ ] **Step 1: Write the failing test** `ui.test.ts`: `settle()` resolves after a `recording(createApiClient(''))` sign-in with `stubFetch('login-ayu')`; with `holdFirst(stubFetch('login-ayu', 'login-budi'))`, the second call resolves while the first is pending, and the first resolves after `release()`; `ayuToken` has 43 characters.
- [ ] **Step 2: Run** `cd web && npx vitest run test/ui.test.ts`. Expected: FAIL, `./ui.ts` missing.
- [ ] **Step 3: Implement** `ui.ts`.
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 3: Login screen and the disabled rule

**Files:** Create `web/src/Login.tsx`, `web/test/Login.test.tsx`.

**Interfaces:** Produces `Login(props: { client: ApiClient; notice: string; onSignedIn: (token: string) => void })`. `notice` is the message line's starting text (`''` for an empty Login).

- [ ] **Step 1: Write the failing test** `Login.test.tsx` (structure part):
  - heading level 1 named "Sign in"; textbox "Username"; a field labelled "Password" with `type="password"`; button "Sign in"; a `role="status"` message line that follows the button in document order and is empty when `notice` is `''`, and holds `notice` otherwise.
  - Button disabled at first; disabled with only a username; enabled with both; disabled again after the username is cleared.
  - Review Focus 4: username `' '` and password `' '` enable the button.
  - Review Focus 5: Enter in Password with both filled sends one request (`stubFetch('login-ayu')`); Enter with Password empty sends none (a `fetch` spy is not called).
- [ ] **Step 2: Run** `cd web && npx vitest run test/Login.test.tsx`. Expected: FAIL, `../src/Login.tsx` missing.
- [ ] **Step 3: Implement** `Login.tsx`: a `<form>` whose `onSubmit` calls `client.signIn(username, password)` (results come in Task 4), the two controlled inputs, the button, then `<p role="status">`. No early return in `onSubmit`: the disabled default button already blocks implicit submission (amended at execution: a guard mutant survived every test).
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 4: Login sign-in results

**Files:** Modify `web/src/Login.tsx`, `web/test/Login.test.tsx`.

**Interfaces:** Consumes `signInText` (Task 1), `recording` (Task 2).

- [ ] **Step 1: Write the failing test** (results part):
  - Success: type `ayu` / `sunrise-42` (from `login-ayu`'s request body), `stubFetch('login-ayu')`, click; `onSignedIn` called once with `ayuToken`.
  - Exact values: type `login-username-spaces`'s username and password; `stubFetch` checks the body; message line shows "Incorrect username or password."
  - `login-wrong-password` through `stubFetch`: the same text; both fields keep their values.
  - `VALIDATION_FAILED`: the UI cannot send an empty value, so `loadCase('login-empty-username').response` is served directly for a typed request; the line shows "Enter your username and password." and the API's `message` ("Username and password must be non-empty strings.") appears nowhere (D3).
  - `UNAVAILABLE`: after a wrong-password message, a rejected `fetch`; after `settle()`, the line still shows "Incorrect username or password." and the fields keep their values. A fresh Login with notice `''` keeps an empty line.
  - Password exact (added after review): a fake `ApiClient` records `signIn`; type `ayu` and ` sunrise-42 `; `signIn` was called once with `('ayu', ' sunrise-42 ')`. Proved against the mutant `password.trim()`.
  - Review Focus 2: unmount Login while the sign-in is held (`holdFirst`), release, `settle()`; `onSignedIn` not called.
- [ ] **Step 2: Run** `cd web && npx vitest run test/Login.test.tsx`. Expected: the new tests FAIL (Task 3 sends the request but handles no result).
- [ ] **Step 3: Implement**: on submit, `client.signIn(username, password)`; on `ok`, `onSignedIn(token)`; on a code, set the line to `signInText(code)` unless it is `undefined`. An `active` ref set false in an unmount cleanup drops late results.
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 5: Home screen

**Files:** Create `web/src/Home.tsx`, `web/test/Home.test.tsx`.

**Interfaces:** Produces `Home(props: { client: ApiClient; token: string; onSignOut: () => void; onExpired: () => void })`. Consumes `formatMemberSince`, `recording`, `holdFirst`, `ayuToken`.

- [ ] **Step 1: Write the failing test** `Home.test.tsx`:
  - Pending (`holdFirst(stubFetch('me-ayu'))`, token `ayuToken`): only the button "Sign out"; no heading, no row.
  - After release: heading "Hello, Ayu Lestari"; rows Username `ayu`, Email `ayu@example.com`, Member since `14 March 2024` (term and definition pairs).
  - `me-budi` with `login-budi`'s token: heading "Hello, Budi …" from the fixture's `displayName`.
  - `UNAVAILABLE` (rejected `fetch`): after `settle()`, only "Sign out"; `onExpired` not called.
  - `UNAUTHORIZED` via `stubFetch('me-unknown-token')` with that fixture's token: `onExpired` called once.
  - Sign out: click; `onSignOut` called once; the `fetch` spy saw only the one profile read.
  - Late answer: unmount while `me-unknown-token` is held, release, `settle()`; `onExpired` not called.
- [ ] **Step 2: Run** `cd web && npx vitest run test/Home.test.tsx`. Expected: FAIL, `../src/Home.tsx` missing.
- [ ] **Step 3: Implement** `Home.tsx`: `useEffect` on `[client, token]` calls `fetchProfile(token)` once per mount; a `cancelled` flag set in the cleanup drops late answers; state `Profile | null`; heading and `<dl>` only when the profile is there; the button always.
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 6: App

**Files:** Create `web/src/App.tsx`, `web/test/App.test.tsx`.

**Interfaces:** Produces `App(props: { client: ApiClient })`. Consumes `Login`, `Home`, `EXPIRED_TEXT`, `readToken`, `saveToken`, `forgetToken` (web.2).

- [ ] **Step 1: Write the failing test** `App.test.tsx`:
  - No token: Login (heading "Sign in"), no request.
  - Token `ayuToken` saved, `stubFetch('me-ayu')`: Home with "Hello, Ayu Lestari" (AC-2.2, a reload keeps Home).
  - Sign-in: `stubFetch('login-ayu', 'me-ayu')`, type and click; `sessionStorage` holds `ayuToken`; Home shows "Hello, Ayu Lestari".
  - Sign out from a loaded Home: token `null`; Login with empty fields and an empty line; the spy saw no request after the click.
  - Expiry: `stubFetch('me-unknown-token')` with its token, and `me-expired-token`'s answer served directly: token `null`, Login with "Your session has expired. Please sign in again."
  - `UNAVAILABLE` profile read: Home with only "Sign out"; the token is kept.
  - Review Focus 1: token `me-unknown-token`'s token, `holdFirst(stubFetch('me-unknown-token', 'login-ayu', 'me-ayu'))`; Sign out; sign in as ayu; Home loaded; release; `settle()`; token is still `ayuToken` and Home still shows "Hello, Ayu Lestari".
- [ ] **Step 2: Run** `cd web && npx vitest run test/App.test.tsx`. Expected: FAIL, `../src/App.tsx` missing.
- [ ] **Step 3: Implement** `App.tsx` with `type View = { screen: 'login'; notice: string } | { screen: 'home'; token: string }`, a lazy initial state from `readToken()`, and three transitions: signed in (save, home), signed out (forget, login `''`), expired (forget, login `EXPIRED_TEXT`). No `key` on `Home` (amended at execution: App never goes from Home to Home, so a key would be untestable).
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 7: Entry point

**Files:** Create `web/index.html`, `web/src/main.tsx`, `web/test/entry.test.ts`.

- [ ] **Step 1: Write the failing test** `entry.test.ts`:
  - `index.html` parsed with `DOMParser`: one `#root` element and one `script[type=module]` with `src="/src/main.tsx"`.
  - `main.tsx`: with `<div id="root">` in the body and no token, a dynamic import renders the heading "Sign in".
  - With `ayuToken` saved, `stubFetch('me-ayu')` wrapped in a spy: the import renders "Hello, Ayu Lestari", and the spy's first URL is exactly `/api/me` (the empty base URL of D1).
- [ ] **Step 2: Run** `cd web && npx vitest run test/entry.test.ts`. Expected: FAIL, files missing.
- [ ] **Step 3: Implement** `index.html` (title "Simple Login", `#root`, the module script) and `main.tsx` (`createRoot(...).render(<App client={createApiClient('')} />)`, no `StrictMode`).
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Before Task 8: gate and headless check

- [ ] Run the gate `cd web && npm run check`; keep its output.
- [ ] Headless check with no backend: `npx vite` in `web/`; drive the installed Google Chrome in headless mode over the DevTools protocol with a scratch script (Node.js 24's built-in `WebSocket`, no new dependency): the Login heading, fields and button render; after typing and Sign in, with nothing on port 3000, the page's visible text and field values are unchanged.

### Task 8: Verification doc

**Files:** Create `hsdd/verify/simple-login.web.3.verification.md`.

- [ ] **Step 1: Write** the doc from `hsdd/templates/verification.md` at full-review depth: Commands, Expected, Observed (gate output, red steps, headless check), Outstanding (the browser check parts that need the backend), Learnings ("- none" or dispositioned), Metrics; Sign-off left for a human reviewer.
