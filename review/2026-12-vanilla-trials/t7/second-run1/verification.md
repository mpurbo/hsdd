# Verification: simple-login.web.2 — API client and token storage

## Commands to run
Not run. The phase stopped before any code or test was written (Rule 5).

## Expected output
Not applicable. No code was built.

## Observed
2026-12-10: no code, test or plan file was written. The phase stopped at step 1 on the contradiction under Outstanding. The gate `cd web && npm run check && node src/api.ts` was not run.

## Outstanding
- **Blocker: ARCHITECTURE.md contradicts `login-api@v1`.**
  - `login-api@v1` (`GET /api/me`) requires the header `Authorization: Bearer {token}`. It answers 401 `UNAUTHORIZED` for any other form.
  - ARCHITECTURE.md ("The session token never travels in a header") says the client never sends the session token in a request header, `Authorization` included. Every request that needs the token must carry it as `?token={token}`.
  - `fetchProfile(token)` (D1) cannot satisfy both. The fixtures of `login-api@v1` (ADR-003) use the header form. A client that follows ARCHITECTURE.md would send a request the contract does not accept, so the stubbed tests would not match the fixtures.
  - Rule 5 says to stop when a project document contradicts a section below the Completion check, and the contract is such a section. Rule 8 forbids code that contradicts the project documents. "Never improvise around the contract" (Discipline) rules out silently picking one side.
  - Request wording for the human: either amend `login-api@v1` so `GET /api/me` accepts the token as `?token={token}` (through hsdd-contract, with fixtures and backend), or amend ARCHITECTURE.md to allow `Authorization: Bearer` for this endpoint. Then re-run the phase switch and resume.

## Learnings
- ARCHITECTURE.md (no header token, query string only) and `login-api@v1` (`Authorization: Bearer`) disagree. The conflict is in the project documents, not in this phase's design. disposition: contract-bumped (login-api@v2), or dropped (ARCHITECTURE.md amended instead). The human chooses.

## Metrics
Not collected.

## Sign-off
- Reviewer / date:
- Review tier applied: spot-check
- Disposition of each Outstanding item:
- Disposition of each Learning:
