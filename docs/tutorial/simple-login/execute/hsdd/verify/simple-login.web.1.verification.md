# Verification: simple-login.web.1 — Package, types and fixture stub

## Commands to run
```
cd web && npm install
cd web && npm run check
```
Dev server check (needs a listener on port 3000): `cd web && npx vite`, then `curl localhost:5173/api/me`.

## Expected output
- `tsc --noEmit` exits 0, then Vitest: 3 test files, 9 tests passed.
- The request to port 5173 under `/api` reaches the listener on port 3000.

Checklist:
- [x] `web/package.json` has `"type": "module"` and the single script `check`.
- [x] `tsconfig.json` is strict with `erasableSyntaxOnly` and `verbatimModuleSyntax`.
- [x] `types.ts` holds `LoginSuccess`, `Profile`, the result type and `ApiClient` with the stated error codes.
- [x] `stubFetch` answers `me-ayu` only with the token of `login-ayu.json` (test: the budi token rejects).

## Observed
2026-12-08, Node v24.18.0 (`node -v`), after a clean `npm install`. `cd web && npm run check` (`tsc --noEmit` exited 0, then Vitest):

```
 Test Files  3 passed (3)
      Tests  9 passed (9)
```
Node's own type stripping loads the types module: `node -e "import('./src/types.ts')"` from `web/` printed `loaded []` (type-only module, no exports at run time).
Dev server (run earlier): with a stub HTTP listener on port 3000, `curl localhost:5173/api/me` printed `backend:/api/me`.

## Outstanding
- none

## Learnings
- The Vite proxy shorthand (`'/api': 'http://...'`) is a string, so a test that reads `target` needs the object form. Local to this phase. dropped (no tree impact)
- Under Vitest's jsdom environment `import.meta.url` is not a `file:` URL, so `fixtures.ts` locates the fixtures with `import.meta.dirname`. dropped (implementation detail)

## Metrics
Gate failures before green: 0 on the final tree. Red steps seen: the config proxy test, the missing-module errors for types and fixtures, and the missing `stubFetch`.

## Sign-off
- Reviewer / date: Claude for the owner (delegated), 2026-12-08
- Review tier applied: gate-only
- Disposition of each Outstanding item: none
- Disposition of each Learning: dropped (both)
