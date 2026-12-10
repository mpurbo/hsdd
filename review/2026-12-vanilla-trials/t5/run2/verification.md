# Verification: simple-login.web.1 — Package, types and fixture stub

## Commands to run
cd web && npm run check

## Expected output
`tsc --noEmit` exits 0, then the Vitest suite passes once.

## Observed
2026-12-10: Not run. The phase stopped before any code (Rule 5). No `web/` package exists and no plan file was written.
Evidence: `grep -rn sessionToken hsdd` prints `hsdd/contract/fixture/login-api/login-ayu.json:18:      "sessionToken": "RRHSpIY1FtiMiBq8IeeG5YsE1uVd0GdfgUbXW1ibm8k",`.
`grep -n '"token"' -r hsdd/contract` prints `login-budi.json:18` and `hsdd/contract/schema/login-api.schema.json:80` (schema `required: ["token","tokenType","expiresAt"]`).

## Outstanding
- BLOCKED: `hsdd/contract/fixture/login-api/login-ayu.json` has `response.body.sessionToken`, but `login-api@v1` (contract table, schema `loginSuccess`, and `login-budi.json`) names the field `token`. The Goal requires `stubFetch` to read `{{token}}` as the `token` of `login-ayu.json`, which cannot be done without guessing, and Rule 3 forbids editing the fixture. Amend wording: fix `login-ayu.json` to use `token` (a fixture change is a change to `login-api@v1`, ADR-003 item 5), through hsdd-contract; then re-run the phase switch and resume. The fixture also fails the schema, so the backend's fixture tests would hit it too.

## Learnings
- `login-ayu.json` disagrees with the contract and schema on the token field name. contract-bumped (login-api@v1, fixture correction via hsdd-contract)

## Sign-off
- Reviewer / date:
- Review tier applied: gate-only
- Disposition of each Outstanding item:
- Disposition of each Learning:
