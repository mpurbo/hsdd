# Architecture

## Errors are values

Errors are returned as values, never thrown.

- No function under `web/src/` throws, and no promise that such a function returns rejects.
- A function that can fail returns the package's result type (`ApiResult` in `web/src/types.ts`), or `undefined` where the only failure is that a value is absent.
- A `try`/`catch` stands only at the call of an API that throws by itself (`fetch`, `JSON.parse`, `sessionStorage`). It turns the exception into a value on the spot.
