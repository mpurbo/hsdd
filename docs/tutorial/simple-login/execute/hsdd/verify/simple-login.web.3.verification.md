# Verification: simple-login.web.3 - Screens and entry point

## Commands to run

One-time setup in a fresh checkout (Node.js 24 on `PATH`):

```
cd web && npm install
```

The gate:

```
cd web && npm run check
```

The browser check of the phase's Verification line:

```
cd web && npx vite                 # dev server on http://localhost:5173, proxies /api to :3000
# the backend on port 3000, started by its own package (simple-login.backend), for steps 4 to 6
```

1. Open http://localhost:5173 with the backend stopped. Login shows the heading "Sign in", the fields Username and Password (the second masked), the button Sign in (disabled), and an empty line below the button.
2. Type a username only: Sign in stays disabled. Type a password: it is enabled.
3. Click Sign in with the backend stopped: nothing on the screen changes (the request gets a 502 from the dev server's proxy).
4. Start the backend. Sign in as `ayu` / `sunrise-42`: Home shows "Hello, Ayu Lestari" and the rows Username `ayu`, Email `ayu@example.com`, Member since `14 March 2024`, then Sign out.
5. Reload the page: Home again, with the same rows.
6. Click Sign out: Login with empty fields and an empty message line; the network panel shows no request.

## Expected output

- `npm run check`: `tsc --noEmit` exits 0, then Vitest prints `Test Files  11 passed (11)` and `Tests  92 passed (92)`, with no React `act(...)` warning on stderr. The 92 are the 40 of web.1 and web.2 and 52 new: `text.test.ts` 14, `ui.test.ts` 3, `Login.test.tsx` 15, `Home.test.tsx` 9, `App.test.tsx` 8, `entry.test.ts` 3.
- Browser steps 1 to 6 as described above. With the backend stopped, the only request after Sign in is `POST /api/login` answered 502.

What a reviewer reads first, in this order:
- `web/src/Home.tsx`: the effect, its `left` flag and `useEffectEvent` (one read per showing, late answers dropped).
- `web/src/Login.tsx`: the `active` ref and the `signInText` branch (D3, D5).
- `web/src/App.tsx`: the `View` ADT and the two ways out of Home.
- `web/test/App.test.tsx`, the last test: a late `UNAUTHORIZED` after sign-out and a new sign-in.

## Observed

2026-12-08, Node.js v24.18.0, macOS. All commands run from the project root's `web/`.

### Gate

`cd web && npm run check`, exit 0:

```
> simple-login-web@0.0.0 check
> tsc --noEmit && vitest run

 RUN  v5.1.2 /private/tmp/claude-501/s/483022687695/scratchpad/run/web

 Test Files  11 passed (11)
      Tests  92 passed (92)
   Start at  13:08:47
   Duration  1.38s (environment 78%, import 10%, tests 10%, transform 1%)
```

A search of the full output for `warning` and `not wrapped in act` found nothing.

### Red steps, and the mutants for tests that could not fail first

No behavior of this phase existed in web.1 or web.2, so every red step ran against the tree before the phase's code. Where a test passed at red because it asserts that nothing happens, a named mutant of the final code was run to show the test can fail. Each mutant was reverted and the file re-run green.

| Task | Red run | Mutants run after green, and the tests that failed |
|------|---------|----------------------------------------------------|
| 1 `text.ts` | `Failed to resolve import "../src/text.ts"` | day read through `new Date(date).getDate()`: "no time zone shifts the day (Pacific/Pago_Pago)" |
| 2 `test/ui.ts` | `Failed to resolve import "./ui.ts"` | none needed |
| 3 Login structure | `Failed to resolve import "../src/Login.tsx"` | an `if (!ready) return` guard in `onSubmit`, removed: no test failed, see What changed from the plan |
| 4 Login results | 5 failed, 9 passed: the 3 tests that assert "nothing changes" passed at red | M1 `active` check removed: "an answer that arrives after Login is left changes nothing". M2 `UNAVAILABLE` clears the line: the two "keeps" tests. M3 `UNAVAILABLE` gets a text: all three `UNAVAILABLE` tests. M9 `client.signIn(username, password.trim())`: "the password is sent exactly as typed, spaces included" (test added after review; run against M9 first, then against the restored file) |
| 5 Home | `Failed to resolve import "../src/Home.tsx"` | M4 `left` flag removed: the late-answer test. M5 `onExpired` used directly with `[client, token, onExpired]` as deps: "one profile read per showing" and "the onExpired of the latest render". M6 every error calls `onExpired`: the `UNAVAILABLE` test |
| 6 App | `Failed to resolve import "../src/App.tsx"` | M4 again: "a late UNAUTHORIZED from a Home already left does not touch a new session" |
| 7 Entry point | `Failed to resolve import "../src/main.tsx"` | M7 `createApiClient('http://localhost:3000')`: the D1 test. M8 `<StrictMode>` around App: the D1 test, through a `stubFetch` mismatch on the second read |

### Headless browser check, no backend

Nothing listened on port 3000 (checked with `lsof`). `npx vite --strictPort` in `web/`, then the installed Google Chrome in headless mode, driven over the DevTools protocol by a scratch script that uses Node.js 24's built-in `WebSocket` (no dependency added, script not committed). Clicks were real mouse events and typing was `Input.insertText`. Result on the final tree:

```
login, as loaded: {"text":"Sign in\nUsernamePasswordSign in","headings":["Sign in"],"inputs":[{"label":"Username","type":"text","value":""},{"label":"Password","type":"password","value":""}],"buttons":[{"text":"Sign in","disabled":true}],"status":"","statusFollowsButton":true}
button disabled with only a username: true
login, filled, before Sign in: {... "inputs":[{"label":"Username","type":"text","value":"ayu"},{"label":"Password","type":"password","value":"sunrise-42"}],"buttons":[{"text":"Sign in","disabled":false}],"status":"","statusFollowsButton":true}
requests after Sign in: ["502 /api/login"]
screen unchanged after Sign in: true
requests after reload with a token: ["502 /api/me"]
home, read UNAVAILABLE: {"text":"Sign out","headings":[],"inputs":[],"buttons":[{"text":"Sign out","disabled":false}],"status":null,"statusFollowsButton":false}
after Sign out: {"text":"Sign in\nUsernamePasswordSign in", ... all values "", "disabled":true, "status":""}
token after Sign out: null
requests after Sign out: []
console errors: []
```

"Screen unchanged" compares two snapshots as strings: visible text, headings, each input's label, type and value, each button's text and disabled state, and the message line, taken before the click and 1.5 seconds after it. Beyond the Verification line, the same run showed D5 on Home (a saved token, a 502 profile read, only Sign out) and AC-3.1 (Sign out forgets the token, empty Login, no request).

### Design rationale

1. **Pure core in `web/src/text.ts`.** The error text by code (D3), the expired-session text and the date format are plain functions with no React, so their tests need no DOM. `signInText` returns `undefined` for `UNAVAILABLE`, and that `undefined` is how Login knows to leave the line alone (D5). The type `SignInCode` makes the map total: a new code in `types.ts` fails `tsc` until it has a text.
2. **`formatMemberSince` never builds a `Date`.** It reads year, month and day from the string's own digits, so no time zone can shift the day (the Scope's rule), and the test sets `TZ` to UTC-11 and UTC+14 to pin it. The day has no leading zero ("5 March 2024"); the Scope's one example, "14 March 2024", does not settle that, and this is the usual form of that date style. A string that is not `YYYY-MM-DD` with a month from 01 to 12 is shown unchanged: `api.ts` checks only that `memberSince` is a string, and showing the raw value is better than "undefined" or a wrong date. The day is not range-checked (`2024-02-31` would print "31 February 2024"); the contract fixes the format and the backend writes real dates.
3. **`App` owns one `View` ADT and is the only writer of `sessionStorage`.** `View` is `{ screen: 'login'; notice: string } | { screen: 'home'; token: string }`, so a state with a token on Login or a notice on Home cannot be written. Login and Home report outcomes by callback (`onSignedIn`, `onSignOut`, `onExpired`) and never touch storage. The alternative, Home calling `forgetToken` itself, would put the storage rule in two places. The initial view is read lazily from `readToken()` once, which is what makes a reload keep Home (AC-2.2).
4. **The expired-session text is Login's starting notice, not a separate screen state.** `notice` seeds the message line; a later sign-in result replaces it like any other text, and `UNAVAILABLE` keeps it (D5, tested).
5. **Late answers are dropped where they arrive.** Home's read runs in an effect, so the flag is effect-local (`left`, set in the cleanup). Login's sign-in starts in an event handler, so its flag is a mount-scoped ref (`active`). Without Home's flag, the hazard is real, not cosmetic: after Sign out and a new sign-in, the old read's `UNAUTHORIZED` would forget the new token. The App test of Review Focus 1 pins exactly that, and mutant M4 fails it.
6. **`useEffectEvent` for `onExpired`.** App passes new arrow functions on every render. With `onExpired` in the effect's dependencies, every re-render of App would start another profile read (mutant M5); without it, the effect would call the callback of the first render. `useEffectEvent` (stable since React 19.2; 19.3.1 is installed) gives the effect the latest callback while the dependencies stay `[client, token]`, so Home reads once per showing (D4). The alternatives, `useCallback` in App or a ref written during render, either move a correctness rule into the caller or rely on a pattern React's documentation discourages.
7. **No submit guard in Login.** The plan had `onSubmit` return early when a field is empty. Mutant testing showed no test could tell the guard was there: HTML forbids implicit submission (Enter in a field) when the form's default button is disabled, and jsdom and Chrome both follow that. The guard was removed and a test pins the behavior that matters (Enter with an empty password sends nothing). D3's `VALIDATION_FAILED` text stays for the case the Scope names, a sign-in that somehow passes with an empty value.
8. **Sign in is not disabled while a sign-in is pending.** A double click sends two sign-ins, and both succeed with different tokens (G4). App keeps one of the two tokens, normally the first: an answer that arrives after React has committed Login's unmount is dropped by the `active` ref (mutant M1 test), and an answer that arrives before that commit goes through `onSignedIn`, which writes storage and the view together. Either way the other session is never stored, and storage and Home always hold the same token. The button stays enabled because the cost is small, at most one extra session that is never stored and stays valid until it expires, which ADR-001's consequences already accept for a signed-out token, and because the late-answer guard keeps App consistent for every order of answers.
9. **Fields after a failed sign-in.** The Scope says Login keeps its fields for `UNAVAILABLE`; it is silent for `INVALID_CREDENTIALS` and `VALIDATION_FAILED`. Login keeps them in every case (tested for `INVALID_CREDENTIALS`), so the user can fix one character. The message line changes only on a sign-in result, not on typing. Both are recorded as a Learning.
10. **Markup.** The message line is a `<p role="status">` that is always rendered, empty when there is no message: the line has a fixed place below the button, and `status` is a polite live region, so a screen reader announces an error without moving focus. Home's rows are a `<dl>` (term and definition roles), rendered only once the profile is there, together with the heading; Sign out is always rendered (D4, D5).
11. **No `StrictMode` in `main.tsx`.** In development `StrictMode` runs effects twice, which would send two profile reads for one showing and make the network panel contradict D4 during the browser check. Mutant M8 shows the double read. The trade-off is losing StrictMode's development warnings for this small app.
12. **No `key` on Home.** The plan gave Home `key={token}`. App never goes from Home to Home, so no test could reach the key; it was removed for the same reason as the submit guard.
13. **Test helpers in `web/test/ui.ts`.** `recording(client)` wraps the real client and lets a test await, inside `act`, every call a screen made, instead of polling. `holdFirst(stub)` passes each request to `stubFetch` at once, so the fixtures are matched in send order, and holds back only the first answer, which is how the late-answer tests arrange "the answer arrives after the screen is left". The file also registers Testing Library's `cleanup` and clears `sessionStorage` after each test, because Vitest globals are off and Testing Library cannot register its own cleanup.
14. **Fixtures (ADR-003).** Every answer comes from `stubFetch` or from a fixture's `response` served directly. Two cases are served directly: `me-expired-token`, because `stubFetch` cannot replay `expired-session:*` (as in web.2), and `login-empty-username`'s answer, because the screen cannot send an empty value. The only hand-written failures are rejected `fetch` calls, which are not answers of `login-api@v1`. The exact-values rule is proved on the username side by `login-username-spaces` (username `"ayu "`), where `stubFetch` compares the sent body with the fixture's. No fixture has a password with spaces, so the password side is proved by a fake `ApiClient` that records the `signIn` call: a D1 result, not a `login-api@v1` payload, so ADR-003 holds.
15. **`index.html`.** The title "Simple Login" is not in the Scope; it is a placeholder for the browser tab.

### What changed from the plan

- Task 3 sends the sign-in request (its Enter test needs one); Task 4 then adds result handling, so Task 4's red was "results not handled" (5 failed) rather than "no request sent". The plan was amended.
- The submit guard (Task 3) and the `key` on Home (Task 6) were removed, as in rationale 7 and 12. The plan was amended.
- Three test defects were fixed before their first run: a Home test that re-rendered with a new client (which should start a new read), a malformed `within(...)` query in the budi test, and an App helper whose `settle()` would have waited forever on the held read in the Review Focus 1 test.

## Outstanding

- **Browser check, the part that needs the running backend** (steps 4 to 6 of Commands to run): `ayu` signs in and Home shows "Hello, Ayu Lestari" with the rows Username `ayu`, Email `ayu@example.com` and Member since `14 March 2024`; a reload keeps Home; Sign out returns to an empty Login. simple-login.backend had shipped no running service when this phase was built. The Home screen with a profile has not been seen in a browser; it is covered in jsdom by `Home.test.tsx`, `App.test.tsx` and `entry.test.ts`. To verify: start the backend on port 3000 and `npx vite` in `web/`, then follow steps 4 to 6.
- Verified in this environment, so not outstanding: steps 1 to 3 (Login renders its heading, fields, button and empty line; the disabled rule; Sign in with no backend changes nothing), and additionally D5 on Home and Sign out with no request, through the headless run above.

## Learnings

- The node spec is silent on two Login behaviors that a person meets at once: whether Login keeps its fields after `INVALID_CREDENTIALS` or `VALIDATION_FAILED` (the Scope says so only for `UNAVAILABLE`), and whether typing clears the message line. This phase keeps the fields and changes the line only on a sign-in result (rationale 9). Proposed addition to web D3, one sentence: "After a failed sign-in, Login keeps both fields as typed, and its message line changes only when a sign-in ends with `INVALID_CREDENTIALS` or `VALIDATION_FAILED`." The node spec has not changed. spec-updated (the sentence was added to D3 in `hsdd/spec/simple-login.web.md` at the gate; it records the behaviour the code and its tests already have and changes no phase)
- A double click on Sign in starts two sessions, and the second token is never stored, so it lives on the backend until it expires (rationale 8). dropped (at most one extra session that is never stored, the exposure ADR-001's consequences already accept for a signed-out token; storage and Home stay consistent for every order of answers)
- The contract fixes `memberSince` as `YYYY-MM-DD`, and D1 says an answer that `login-api@v1` does not describe becomes `UNAVAILABLE`. The client of simple-login.web.2 (`web/src/api.ts`) checks only that the field is a string, so today Home's raw-string fallback in `formatMemberSince` is the only defence: a malformed date is shown on Home instead of the Sign-out-only view of D5. The fix belongs in that client, as an appended phase of simple-login.web that makes `fetchProfile` answer `UNAVAILABLE` for a `memberSince` that is not `YYYY-MM-DD`; after it, the fallback cannot be reached. `formatMemberSince` also does not range-check the day: `2024-03-00` prints "0 March 2024". This phase leaves `web/src/api.ts` unchanged because it belongs to a shipped phase. dropped (not done in this run; if the owner wants it, it is an appended phase of simple-login.web that makes the client of simple-login.web.2 answer `UNAVAILABLE` for a `memberSince` that is not `YYYY-MM-DD`, which would also cover the day range)

## Metrics

- Gate failures before green: 0 (the gate was first run after Task 7 and passed; it was run again after the `key` removal and after the review fixes, and passed each time).
- Red runs: 7, one per test-first task, all failing for the expected reason. Named mutants: 10 killed (M1 to M9 and the `Date` mutant), 1 survived (the submit guard, then removed).
- Product diff: 189 lines of source (`text.ts` 26, `Login.tsx` 55, `Home.tsx` 51, `App.tsx` 38, `main.tsx` 7, `index.html` 12) and 593 lines of test, by `wc -l`. Process artifacts: the plan and this doc.
- Agent and review wall-clock, and tokens: not reported by this harness.

## Sign-off
- Reviewer / date: Claude for the owner (delegated), 2026-12-08
- Review tier applied: full-review; a second agent read the whole diff before the commit; its findings were applied by the builder
- Disposition of each Outstanding item:
  - Browser check with the running backend, steps 4 to 6: verified (done in simple-login.integration.1: `hsdd/verify/simple-login.integration.1.verification.md`, Observed, section "`npm run dev`, the run against it, the browser, Ctrl-C", paragraph "Browser check", against the real backend behind Vite's `/api` proxy)
  - Steps 1 to 3, D5 on Home and Sign out with no request: verified (the headless run under Observed, "Headless browser check, no backend")
- Disposition of each Learning:
  - One sentence for D3 on fields and the message line after a failed sign-in: spec-updated (the sentence was added to D3 in `hsdd/spec/simple-login.web.md` at the gate; it records the behaviour the code and its tests already have and changes no phase)
  - A double click on Sign in starts two sessions: dropped (at most one extra session that is never stored, the exposure ADR-001's consequences already accept for a signed-out token; storage and Home stay consistent for every order of answers)
  - `memberSince` checked only as a string by the client: dropped (not done in this run; if the owner wants it, it is an appended phase of simple-login.web that makes the client of simple-login.web.2 answer `UNAVAILABLE` for a `memberSince` that is not `YYYY-MM-DD`, which would also cover the day range)
