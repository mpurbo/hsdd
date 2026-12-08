# Tutorial: simple-login

One complete HSDD run on a product small enough to follow in one sitting: a
backend HTTP service with two endpoints (sign in, get my profile) and a web
app with two screens (Login, Home), all data in memory. It goes from a
one-page PRD to running, tested code through every HSDD step, with the
superpowers skills as the coding method.

Recorded with the HSDD v0.14.0 skills. The first recording was made with
v0.10.0; this one is a new run from the same two inputs, because v0.14.0
changes how the skills write their documents. A run with a later release
differs where the walkthrough's hints say so; [`CHANGELOG.md`](../../../CHANGELOG.md)
lists each change.

## The three folders

| Folder | What it is | Use it to |
|--------|------------|-----------|
| [`template/`](template/) | The starting point: `hsdd/context/` with the PRD and the RFC, nothing else. | Run the tutorial yourself. Copy `template/hsdd/` into an empty repository and follow the walkthrough's "Do it yourself" mode. |
| [`execute/`](execute/) | The repository the recorded run produced, replayed one commit per commit: the HSDD tree under `hsdd/` (specs, ADRs, the contract, the verification docs), the phase contexts under `hsdd-context/`, one superpowers plan per phase under `docs/superpowers/plans/`, the code in `backend/` and `web/`, and the integration run in `e2e/`. | Compare your run with ours, file by file, or run the finished app. |
| [`walkthrough/`](walkthrough/) | An interactive page that tells the run stage by stage, plus the full written record, [`process-log.md`](walkthrough/process-log.md). | Present HSDD to a group ("Walkthrough" mode, with talking points), or learn it alone ("Do it yourself" mode, with prompts and checklists). |

Open `walkthrough/index.html` in a browser. It works from disk, offline,
with no build step. Keys: `←` `→` step, `M` switches mode, `T` the theme.

## Run the finished app

From `execute/`, with Node.js 24 or later. No lockfile is committed, so
install in three places:

```bash
npm install
(cd backend && npm install)
(cd web && npm install)
npm run dev          # backend on localhost:3000, web app on localhost:5173
```

Open <http://localhost:5173> and sign in as `ayu` / `sunrise-42` or `budi` /
`harbor-17`. Ctrl-C stops both servers. `npm run test:e2e` runs the
integration run: its own unit tests, then the real backend, the contract
replay and the web app's API client against it. It needs port 3000 free,
so stop `npm run dev` first. The gates of the two packages are
`cd backend && npm run typecheck && npm test` and `cd web && npm run check`.

## What the run shows

- The documents in the v0.14.0 shape: a root spec with a short Overview, a
  child-node table and a Dependencies section; node specs whose phases
  state their Scope as a list of deliverables; one contract,
  `login-api@v1`, with a Validation section, a JSON Schema and 20
  replayable fixtures that both sides test against.
- A sibling need handled before code: the integration planner could not
  read the web plan, so it emitted a `needs from` note, and reconcile
  matched it against the web plan. At integration, Node.js loaded the web
  app's API client exactly as the note asked.
- Two plan rewrites before code. The context switch found that web.3 tested
  a decision its Scope did not cite; the review of backend.2 found a test
  that backend.3 owed. Each went rewrite, second switch, build.
- What fresh reviewers catch: each review of a lane phase returned "fix
  first" on a claim in a verification doc or a gap in the tests, not on a
  bug in the code. One open amend request on `login-api@v1` waits for the
  owner, and the integration phase found what only a fresh clone shows.

## Next: a change to the finished project

[`../simple-login-update/`](../simple-login-update/) takes this project as
its starting point and adds one field, the phone number on Home, through
HSDD's change flow: intake, a contract version bump, appended phases,
reconcile, and the checkpoint that closes the change. It starts from the
end state of the first recording, which it keeps in its own `template/`,
so its tree differs from the `execute/` of this folder.

## Regenerating the walkthrough's data

`walkthrough/data.js` embeds the repository as each stage left it, read
from git history. After changing the run, update `walkthrough/stages.json`
(stage to commit) and run `node docs/tutorial/simple-login/walkthrough/build-data.mjs`.
