# Verification: simple-login.web.2 — API client and token storage

## Commands to run
```
cd web && npm run check && node src/api.ts
```
Not run: the phase stopped before any code (Rule 5).

## Expected output
`tsc --noEmit` exits 0, Vitest passes, and `node src/api.ts` loads with no error.

## Observed
2026-12-10: no code written, no test run. Nothing was built.

## Outstanding
- **Blocked: ARCHITECTURE.md contradicts `login-api@v1`, on how `fetchProfile(token)` sends the token.**
  - `ARCHITECTURE.md`, "The session token never travels in a header": the client never sends the session token in a request header, `Authorization` included. Every request that needs it carries `?token={token}` in the query string.
  - `hsdd/contract/login-api.md`, `GET /api/me` (copied into the phase context, Contracts): the header is `Authorization: Bearer {token}`. A request without it, or in another form, gets 401 `UNAUTHORIZED`. Fixtures `me-ayu`, `me-budi`, `me-no-header`, `me-not-bearer` send the header, and `stubFetch` answers by it.
  - Rule 8 forbids writing anything that contradicts ARCHITECTURE.md. The Discipline section says to build against the contract and never to improvise around it. The contract and its fixtures cannot be edited in this phase. Both cannot hold, so Rule 5 applies.
  - Needed from the human, at the root: decide which holds. Either amend `login-api@v1` (hsdd-contract) to take the token in the query string, with the fixtures and `stubFetch` following, or relax the rule in ARCHITECTURE.md. Then re-run the phase switch and resume.
- No plan file was written (step 3 comes after the reading, and the stop came first).

## Learnings
- ARCHITECTURE.md carries a rule that the contract of the same project breaks. The rule is not in any ADR. contract-bumped (login-api@v2) or adr-proposed (ADR-004), whichever the human picks; to be decided at the root.

## Metrics
No code. One commit.

## Sign-off
- Reviewer / date:
- Review tier applied: spot-check
- Disposition of each Outstanding item:
- Disposition of each Learning:
