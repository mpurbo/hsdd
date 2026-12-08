// simple-login walkthrough: the recorded facts of the run, from the
// verification docs, the agents' reports and git (see process-log.md).
// Values only.
//
// How the numbers were counted:
// - Clock times are local time (WIB, UTC+7) on 8 December 2026. A phase
//   starts when its build agent was launched and ends when the last report
//   on it came back (the build, the second agent's review when the tier is
//   full-review, and the follow-up that applied the review's findings). The
//   replayed commit of the phase follows within a minute.
// - Lines per phase are the added lines of `git diff --numstat` between the
//   phase's replayed commit and its parent, under execute/:
//   source = files under src/, web/index.html and e2e/run.ts;
//   tests = files under test/ (helpers included) and e2e/run.test.ts;
//   config = package.json, tsconfig.json, vite.config.ts and .gitignore
//   (named in the Diff line, not drawn in the bars);
//   process = the phase's plan and verification doc (added in the phase's
//   commit) plus its two context files, counted as the added lines of
//   `git diff --numstat` from the Setup commit (Step 6) to the phase's
//   commit, which is their length when the phase was built.
// - Planning artifacts are counted with `wc -l` at the last commit, as in
//   process-log.md: the four node specs, the three ADRs and their registry,
//   the contract and its registry, the schema, the 20 fixtures and the
//   conventions. The copied generator script and template are not counted.
// - The gate's Sign-offs are not in the per-phase numbers. The commit of
//   Step 9 added 58 and removed 21 lines in the verification docs, 37 net.
"use strict";
window.WALK_RUN = {
  // Minutes after 12:00 WIB, 8 December 2026. The ticks sit at the two ends
  // and at even steps between them.
  axis: { start: 45, end: 125, ticks: ["12:45", "13:05", "13:25", "13:45", "14:05"] },
  // The two lanes alone: 12:48 to 13:28, ticks every 10 minutes.
  zoom: { start: 48, end: 88, ticks: ["12:48", "12:58", "13:08", "13:18", "13:28"] },
  phases: [
    {
      id: "simple-login.backend.1", lane: "backend", tier: "gate-only", start: 48.8, end: 51.4, clock: "12:48 to 12:51 (3 min, with a rerun of the gate on Node 24)", tasks: 5,
      model: "Sonnet 5.5, medium effort",
      plan: "docs/superpowers/plans/2026-12-08-simple-login.backend.1.md",
      tests: "25: 20 fixture files checked against the schema root, and 5 others", gate: "cd backend && npm run typecheck && npm test: 4 files, 25 tests passed",
      diff: "105 source, 69 test, 39 config", review: "gate-only: no second reader. The gate passing is the review.",
      wrong: [
        "The builders' brief named no Node.js version, and the shell had Node 22. A follow-up ran the gate again on Node 24.18.0 and set engines.node to >=24.",
        "Vitest strips imports of types, so a test of the types passed before the types existed. The failing step for the types and the ports was npm run typecheck.",
      ],
    },
    {
      id: "simple-login.web.1", lane: "web", tier: "gate-only", start: 48.8, end: 51.7, clock: "12:48 to 12:51 (3 min, with a rerun of the gate on Node 24)", tasks: 5,
      model: "Sonnet 5.5, medium effort",
      plan: "docs/superpowers/plans/2026-12-08-simple-login.web.1.md",
      tests: "9", gate: "cd web && npm run check: 3 files, 9 tests passed",
      diff: "25 source, 187 test, 54 config", review: "gate-only: no second reader. The gate passing is the review.",
      wrong: [
        "The first config test read target from the Vite proxy's short string form. The config now uses the object form.",
        "Under jsdom, import.meta.url is not a file: URL, so the fixture loader finds the fixtures with import.meta.dirname.",
      ],
    },
    {
      id: "simple-login.web.2", lane: "web", tier: "spot-check", start: 51.7, end: 53.3, clock: "12:51 to 12:53 (2 min)", tasks: 3,
      model: "Sonnet 5.5, medium effort",
      plan: "docs/superpowers/plans/2026-12-08-simple-login.web.2.md",
      tests: "31 new, 40 in web/", gate: "cd web && npm run check && node src/api.ts: 5 files, 40 tests passed, and Node 24 loads api.ts with no build",
      diff: "70 source, 155 test", review: "spot-check: no second reader.",
      wrong: [],
    },
    {
      id: "simple-login.backend.2", lane: "backend", tier: "full-review", start: 51.6, end: 60.1, clock: "12:51 to 13:00 (9 min: build 5, review 2, fixes 1)", tasks: 6,
      model: "Opus 5.5, high effort",
      plan: "docs/superpowers/plans/2026-12-08-simple-login.backend.2.md",
      tests: "24 new, 49 in backend/", gate: "cd backend && npm run typecheck && npm test: 9 files, 49 tests passed",
      diff: "130 source, 242 test", review: "Second agent: fix first. One must-fix in the verification doc, two minor findings.",
      wrong: [
        "Review, must-fix: the doc said the fixture replay would catch a wrong session expiry. It would not: a route that stores a 5-minute expiry passes all 20 fixtures. The Learning now names the two tests the route phase needs, and backend.3 was rewritten for it.",
        "Review: no test fails if timingSafeEqual is replaced by Buffer.compare. The doc now says that this is checked by reading the code.",
      ],
    },
    {
      id: "simple-login.web.3", lane: "web", tier: "full-review", start: 53.3, end: 69.6, clock: "12:53 to 13:09 (16 min: build 11, review 3, fixes 1)", tasks: 8,
      model: "Opus 5.5, high effort",
      plan: "docs/superpowers/plans/2026-12-08-simple-login.web.3.md",
      tests: "52 new, 92 in web/", gate: "cd web && npm run check: 11 files, 92 tests passed",
      diff: "189 source, 593 test", review: "Second agent: fix first. No behaviour gap and no bug; two claims in the doc and one test gap, all minor.",
      wrong: [
        "Mutant runs showed that no test could reach a planned guard in Login or a planned key on Home. Both were removed and the plan was amended.",
        "Review: a mutant that trims the password before sign-in survived every test. A new test kills it (M9).",
        "The browser check with a running backend had to wait: the backend was not built yet. The integration phase did it.",
      ],
    },
    {
      id: "simple-login.backend.3", lane: "backend", tier: "full-review", start: 64.0, end: 81.5, clock: "13:04 to 13:21 (17 min: build 12, review 4, fixes 1)", tasks: 7,
      model: "Opus 5.5, high effort",
      plan: "docs/superpowers/plans/2026-12-08-simple-login.backend.3.md",
      tests: "109 new, 158 in backend/; the contract replay is 21 of them", gate: "typecheck and test: 16 files, 158 tests passed; contract replay: 21 tests passed",
      diff: "329 source, 549 test, 3 config", review: "Second agent: fix first. One must-fix in the verification doc, two minor findings. The code did not change.",
      wrong: [
        "The plan assumed that Fastify logs its JSON parse error with the body in it. A mutant run showed that it does not. The plan, a code comment and the log test were corrected.",
        "Review, must-fix: Fastify's own 404, 400, 413 and 500 answers do not have the contract's error body. The builder had dropped this as a Learning. It is now an amend request on login-api@v1 under Outstanding, with three options for the owner.",
        "Review: with two Authorization headers, the answer depends on their order. It is one more line of the same amend request.",
      ],
    },
    {
      id: "simple-login.integration.1", lane: "integration", tier: "full-review", start: 85.1, end: 122.5, clock: "13:25 to 14:02 (37 min: build 16, review 4, fixes 17)", tasks: 6,
      model: "Opus 5.5, high effort",
      plan: "docs/superpowers/plans/2026-12-08-simple-login.integration.1.md",
      tests: "21 in e2e/run.test.ts: 16 before the review, 5 added by the fix", gate: "npm run test:e2e: 21 unit tests, the backend's replay (19 passed, 1 skipped), 7 steps passed; twice in a row",
      diff: "287 source, 312 test, 16 config", review: "Second agent: fix first. A claim in the doc, and the defect behind it: a signal to the run orphaned the backend.",
      wrong: [
        "Review: a SIGTERM sent to the run's process alone left the backend listening on port 3000. Fixed test-first with a signal handler.",
        "The first version of the fix stopped only the service. The replay child then crashed with write EPIPE in 7 of 10 signalled runs. A step that owns a process is now stopped first.",
      ],
    },
  ],
  // Plan rewrites and second switches, drawn on their own row of the timeline.
  events: [
    { id: "7a 7b", phase: "simple-login.web.3", start: 48.3, end: 52.0, title: "Step 7a and 7b, 12:48 to 12:52: rewrite web.3 to cite D5, then switch it again" },
    { id: "8a 8b", phase: "simple-login.backend.3", start: 60.4, end: 63.8, title: "Step 8a and 8b, 13:00 to 13:04: rewrite backend.3 for the Learning of backend.2, then switch it again" },
    { id: "8c", phase: "simple-login.integration.1", start: 81.8, end: 84.7, title: "Step 8c, 13:21 to 13:24: switch integration.1 again, now runnable" },
  ],
  gate: {
    reviews: [
      "backend.2: the doc claimed the fixture replay covers a wrong expiry. It does not, so the Learning became a rewrite of backend.3.",
      "web.3: a Learning claimed spec-updated for a spec edit that did not exist, and a test for the password side of \"exactly as typed\" was missing.",
      "backend.3: a contract gap was dropped as a Learning. It became an amend request on login-api@v1 under Outstanding.",
      "integration.1: a signal to the run orphaned the backend on port 3000. Fixed test-first before the commit.",
    ],
    dispositions: [
      "The Learning of backend.2 on the session lifetime: spec-updated. It became the rewrite of backend.3.",
      "The browser check that web.3 left under Outstanding: verified, by the integration phase.",
      "One Learning of web.3: spec-updated. It adds a sentence to decision D3 of the web node spec.",
      "The amend request on login-api@v1: waived to the owner, who chooses among its three options. The gate decides nothing about the contract.",
    ],
  },
  integration: {
    present: [
      "The root package.json has two scripts. npm run dev starts the backend's start script and the Vite dev server through concurrently --kill-others. npm run test:e2e is the integration run.",
      "The run is a Node script, e2e/run.ts, not a browser test suite. It refuses to start if port 3000 already answers, starts the service, runs the backend's replay script, then calls the service through the web app's own API client, and stops the service in a finally block.",
      "Seven steps, one per fixture case: both demo accounts sign in and read their own profile, a wrong password and an unknown username get INVALID_CREDENTIALS, an empty token and an unknown token get UNAUTHORIZED. Each sign-in and profile read took 20 to 40 ms against the PRD's 3 seconds.",
      "The readiness probe sends the request of me-no-header.json, whose 401 the contract defines. So the run relies on no answer outside the contract's error body.",
      "The browser check ran the installed Chrome, headless, against npm run dev: ayu signs in and sees Home, a reload keeps Home, and Sign out returns to Login with empty fields and sends no request. This closed the item that web.3 left under Outstanding.",
    ],
    wrong: [
      "Review: a signal sent to the run's process alone, as a CI cancel or timeout sends it, left the backend on port 3000, and every later run then refused to start. The run now has a handler for SIGTERM, SIGINT and SIGHUP, written test-first. SIGKILL cannot be caught; the doc gives the command that finds and stops the service.",
    ],
    say: "The gate failed 0 times before it was green, and it passed twice in a row with nothing left listening on port 3000.",
  },
  metrics: {
    stats: [["1,135", "lines of source"], ["2,107", "lines of tests"], ["271", "tests: backend 158, web 92, integration run 21"], ["0", "gate failures before green, in all seven phases"]],
    rows: [
      { id: "simple-login.backend.1", src: 105, test: 69, proc: 664 },
      { id: "simple-login.web.1", src: 25, test: 187, proc: 703 },
      { id: "simple-login.web.2", src: 70, test: 155, proc: 666 },
      { id: "simple-login.backend.2", src: 130, test: 242, proc: 827 },
      { id: "simple-login.web.3", src: 189, test: 593, proc: 909 },
      { id: "simple-login.backend.3", src: 329, test: 549, proc: 954 },
      { id: "simple-login.integration.1", src: 287, test: 312, proc: 1236 },
    ],
    planning: "1,491 lines: 4 node specs (410), 3 ADRs and their registry (117), the contract and its registry (122), its schema (188), 20 fixtures (471) and the conventions (183)",
  },
  catches: [
    ["A phase's Verification tests D5, but its Scope does not cite D5, so its context would not carry D5", "switch of web.3, before any code", "hsdd-config, which carries only the decisions a phase cites; fixed by a plan rewrite and a second switch"],
    ["An ADR named inside another ADR's text, but not selected for the context", "switch of backend.2 and web.2", "hsdd-config's rule that every id in the file has its text in the file"],
    ["The integration plan assumes the web app's API client loads in Node 24 with no build tool", "reconcile, before any code", "the needs from note, matched against the web plan"],
    ["A Content-Type of application/json; charset=utf-8 would get 400", "backend plan, applied at reconcile", "the backend planner's amend entry"],
    ["The session store accepts any expiry, and the fixture replay misses a shorter lifetime", "backend.2, before backend.3 existed", "second agent's review; became the rewrite of backend.3"],
    ["No test pins the use of timingSafeEqual", "backend.2", "second agent's review"],
    ["Planned code that no test could reach: a guard in Login, a key on Home", "web.3", "the builder's mutant runs"],
    ["A password trimmed before sign-in would pass every test", "web.3", "second agent's review"],
    ["Fastify's own 404, 400, 413 and 500 answers lack the contract's error body", "backend.3", "the builder, then the second agent on the running service"],
    ["With two Authorization headers, the answer depends on their order", "backend.3", "second agent, on the running service"],
    ["A signal to the run's process alone orphans the backend on port 3000", "integration.1", "second agent's review"],
    ["After the first fix, the replay child crashed with write EPIPE", "integration.1", "the real signal check, 7 of 10 runs"],
    ["No lockfile is tracked, so npm ci fails in a fresh clone", "integration.1", "the builder and the second agent"],
    ["Vite moves to port 5174 when 5173 is taken, and dev keeps running", "integration.1", "second agent's review; a Learning for simple-login.web"],
  ],
  worth: {
    present: [
      "Process outweighs product here. By their commits, the phases wrote 5,959 lines of process artifacts: 3,943 lines of generated phase contexts and 2,016 lines of plans and verification docs. The Sign-offs at the gate added 37 lines. Planning wrote 1,491 more. The product is 1,135 lines of source and 2,107 lines of tests.",
      "Time: 28 minutes from the first hsdd-spec launch to a stable contract, one rerun of the root spec included. 74 minutes from the first build to the last commit.",
      "What it bought: two plan rewrites, each made before the code it concerns; two lanes that built against one contract at the same time; a defect in the integration run found before its commit; and the catches in the table.",
      "Open for the owner at the end: ratify the seven delegated sign-offs, and decide the amend request on login-api@v1.",
      "A product this small, built by one person, does not need HSDD. The same steps pay off when the lanes are different teams and the tree outlives its first release.",
    ],
    say: [
      "Ask the room: which of these catches would your own process have found, and when?",
      "The contexts are generated. A phase reads one file of about 250 to 330 lines, not the whole tree.",
      "Look at the two rewrites. Both changed a plan before the code it concerns existed, and both went through the same skills as the first plan.",
    ],
    self: [
      "Compare your own numbers with the table, phase by phase.",
      "The process log lists every decision an agent took as the owner's proxy. Check which ones you would have made differently.",
    ],
  },
  // Findings about HSDD that agents of this run reported. process-log.md
  // lists the commit that fixed each one in v0.14.0, or that it is open.
  fixed: [
    "hsdd-spec: where the owner's answers about an API go before its contract exists, and how to draw a pair of nodes that has both a contract and a hard dependency.",
    "hsdd-contract: how a request carries a value that exists only at run time, such as the session token.",
    "hsdd-reconcile: whether a confirm replaces the provisional phase ids, and what to do with a needs from fact that follows from what the other node states.",
    "hsdd-config: an ADR named only inside another inlined ADR, the order of other nodes' decisions, and dependency phases over a hard edge.",
    "hsdd-phase-plan and hsdd-config: which rules apply to a rewrite of an unshipped phase, and the emission line of a rewrite that changes no governance.",
  ],
  findings: [
    "hsdd-config: the dependency check counts a verification doc with an empty Sign-off as shipped, while the review gate is not passed until every item has a disposition.",
    "hsdd-config: the reconcile check reads only a node plan's request entries, so it cannot see the amend request in the verification doc of backend.3.",
    "hsdd-config: the fixed Discipline text names a phase branch, but this run built every phase on main.",
    "The verification template has no place for design rationale at full-review depth, and no disposition for a Learning that the reviewer has not decided yet. The builders wrote dropped (pending the reviewer: ...).",
    "The test-first constraint does not say that a task with only types fails at the typecheck, not in the test run.",
    "hsdd-phase-plan: a Scope item must repeat what only the node's Overview states, which pulls against the rule to state each fact once.",
    "hsdd-contract: the example payload has no form for a request body that is not JSON. The contract defined rawBody itself.",
  ],
  screens: [
    { url: "localhost:5173", src: "screens/login-error.png", alt: "The Login screen after a wrong password, with the message Incorrect username or password.", caption: "AC-1.2: a wrong password, against the running backend" },
    { url: "localhost:5173", src: "screens/home.png", alt: "The Home screen: Hello, Ayu Lestari, with the rows Username ayu, Email ayu@example.com and Member since 14 March 2024.", caption: "AC-2.1: Home after signing in as ayu" },
  ],
};
