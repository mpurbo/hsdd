# Agent instructions

- Each package (`backend/`, `web/`) is self-contained: no import crosses from one package into the other.
- Test files live in `{package}/test/` and are named `{module}.test.ts` after the module under `{package}/src/` that they test.
- Source files use named exports only. No default export.
