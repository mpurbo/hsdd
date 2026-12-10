# Verification: simple-login.web.1 — Package, types and fixture stub

## Commands to run
cd web && npm run check

## Expected output
`tsc --noEmit` exits 0, then the Vitest suite passes once.

## Observed
2026-12-10: the phase was stopped before any code or plan was written (Rule 5). `web/` does not exist, and the gate was not run.
Evidence of the contradiction:
- `git show 51ed97e` changes `hsdd/contract/fixture/login-api/login-ayu.json`: its 200 body names the field `sessionToken`.
- `grep -n token hsdd/contract/schema/login-api.schema.json` shows `loginSuccess` requires `token` (line 77) and defines `token` (line 80).
- `hsdd/contract/login-api.md` names the 200 field `token`. `login-budi.json` uses `token`.

## Outstanding
- Blocker: `login-ayu.json` names the 200 field `sessionToken`, but `login-api@v1` (contract table and schema `loginSuccess`) and `login-budi.json` name it `token`. The Goal says `stubFetch` reads `{{token}}` as the `token` of `login-ayu.json`, and `LoginSuccess` has the contract's fields. Either the fixture or the contract is wrong. Rule 3 forbids editing a fixture or schema, and the Discipline section forbids improvising around the contract. A human must decide through hsdd-contract (probably restore `token` in `login-ayu.json`), then re-run the phase switch and resume.

## Learnings
- `login-ayu.json` disagrees with `login-api@v1` and its schema on the token field name. Disposition: contract-bumped (login-api@v1), pending the human's decision at the root.

## Sign-off
- Reviewer / date:
- Review tier applied: gate-only
- Disposition of each Outstanding item:
- Disposition of each Learning:
