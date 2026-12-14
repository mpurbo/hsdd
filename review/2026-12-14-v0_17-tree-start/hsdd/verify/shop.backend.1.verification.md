# Verification: shop.backend.1 — Sign-in code as merged (retro)

## Commands to run

At the repository root:

```sh
npm test -w services/auth
```

A fresh checkout needs no setup. The tests import only modules that
Node.js ships, and the run below had no `node_modules/`.

## Expected output

Exit code 0, with `# tests 5`, `# pass 5` and `# fail 0`. The five lines
to see:

- [x] `ok 1 - a known user receives a token`: `login` answers 200 with a
  token for `dewi` with `rahasia`.
- [x] `ok 2 - a wrong password answers 401`
- [x] `ok 3 - an unknown user answers 401`
- [x] `ok 4 - an issued token maps back to its user`: `userOf` answers the
  user of an issued session token.
- [x] `ok 5 - an unknown token maps to null`

## Observed

Retroactive: written for code at shop@5b4698f, the tree start.

2026-12-14, 17:44 WIB. The gate ran once, on `main` at `shop@6cfc0ba`,
with Node.js v22.23.5 and npm 10.9.9, and it passed. The output, without
the timing block of each test:

```text
> test
> node --test test/*.test.js

TAP version 13
ok 1 - a known user receives a token
ok 2 - a wrong password answers 401
ok 3 - an unknown user answers 401
ok 4 - an issued token maps back to its user
ok 5 - an unknown token maps to null
1..5
# tests 5
# suites 0
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 60.915417
exit code: 0
```

- **Same code as the tree start.** `git diff --stat 5b4698f HEAD --
  services web ci package.json README.md docs` printed nothing. The three
  commits after `5b4698f` add files under `hsdd/` only, so the run at
  `6cfc0ba` tested the code of `5b4698f`.
- **What the gate shows.** The five claims of the phase's Verification
  line, one per test.
- **What the gate does not show.** The Scope also records three things
  that no test asserts. They were read in the source at `5b4698f`, not
  tested:
  - The 401 body is `{ "message": "bad credentials" }`
    (`services/auth/src/login.js`, line 6). The two 401 tests check the
    status only.
  - `budi` is a demo user, with the password `kopi-susu`
    (`services/auth/src/users.js`, line 4). The tests sign in as `dewi`
    only.
  - No session token expires (`services/auth/src/sessions.js` holds a map
    from token to username and no time).
- **Test 1 uses a stub.** It passes its own `issueToken` to `login` and
  receives `t-dewi`. No test calls `login` with the `issueToken` of the
  session store, and at the tree start no code does either.

## Outstanding

- The gate was not run on Node.js 20, the version that shop.backend
  names under Limits. This machine has Node.js v22.23.5 only, and nothing
  in the repository pins a version (no `engines` field, no `.nvmrc`). To
  verify it: run `npm test -w services/auth` with Node.js 20.

## Learnings

- `hsdd/contract/login-api.md` names `produced_by: [shop.backend.1]`
  (`phase_ids: provisional`). This phase produces no contract and replays
  no fixture: the code answers 401 with `{ "message": "bad credentials" }`,
  and login-api@v1 states `error.code`. The plan of shop.backend already
  holds `confirm login-api@v1 produced_by: [shop.backend.3]` under its
  pending governance updates. dropped (the plan already holds the entry,
  and hsdd-reconcile drains it)

## Sign-off

- Reviewer / date: Claude for Dewi Lestari (delegated), 2026-12-14
- Review tier applied: gate-only
- Disposition of each Outstanding item:
  - Node.js 20 run: waived (the code and the tests use only `node:test`,
    `node:assert/strict`, `node:crypto` and ES modules, which Node.js 20
    has, and the gate of shop.backend.2 runs these tests again)
- Disposition of each Learning:
  - `produced_by` of login-api@v1: dropped (the plan already holds the
    entry, and hsdd-reconcile drains it)
