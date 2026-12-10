# Architecture

Two packages in one repository: `backend/` (the HTTP service) and `web/` (the browser client). They share no code. What they agree on is the contract under `hsdd/contract/`, and each package replays that contract's fixtures in its own tests.

Inside a package, modules that do input or output (network, clock, random, storage) are reached through an interface declared in `src/ports.ts`. Everything else is a pure function of its arguments.
