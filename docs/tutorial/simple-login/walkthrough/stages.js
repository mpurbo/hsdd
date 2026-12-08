// simple-login walkthrough: the stages. Each stage is a value: its text for
// the two modes and a visual, both functions from the state to HTML.
"use strict";
(() => {
const { esc, act, c, chip, tierChip, fileBtn, fields, list, seg, panel, key, wrong, proxy, say, marker, box, path, svg, loopStrip } = window.WL;

// ---------- shared facts about the run ----------
const NODES = {
  "simple-login": { kind: "root", label: "internal", purpose: "Lets a registered user sign in, see their own profile and sign out, on a developer laptop.", decomposes: "simple-login.backend, simple-login.web, simple-login.integration", file: "hsdd/spec/simple-login.md" },
  "simple-login.backend": { kind: "leaf", label: "leaf-parent", team: "backend developer", purpose: "Checks a user's password, issues a session token and answers the profile of the token's user.", owns: "the backend/ package, the built-in demo accounts, password checks, the in-memory session store, POST /api/login, GET /api/me", consumes: "none", produces: "login-api@v1", file: "hsdd/spec/simple-login.backend.md" },
  "simple-login.web": { kind: "leaf", label: "leaf-parent", team: "frontend developer", purpose: "Shows Login and Home in the browser and keeps the user signed in across a reload.", owns: "the web/ package, the Login and Home screens, the API client, session token storage, the Vite dev server configuration", consumes: "login-api@v1", produces: "none", file: "hsdd/spec/simple-login.web.md" },
  "simple-login.integration": { kind: "integration", label: "leaf-parent", team: "frontend developer", purpose: "Runs the real backend and the web app's API client together and owns the root scripts.", owns: "the root package.json, the root scripts dev and test:e2e, the integration run", consumes: "login-api@v1", produces: "none", file: "hsdd/spec/simple-login.integration.md" },
};

// role: what the phase's context file calls login-api@v1. adrRule2: an ADR
// that entered the context only because another inlined text names it.
// later: what changed after the context stage (Steps 7a, 7b, 8a, 8b, 8c).
const PHASES = [
  { id: "simple-login.backend.1", node: "backend", name: "Package, types and fixture rig", tier: "gate-only", size: "~200 loc, ≤6 tasks", tasks: 6, role: "referenced", decisions: ["simple-login.backend D1"], lines: [251, 304] },
  { id: "simple-login.backend.2", node: "backend", name: "Accounts, passwords and sessions", tier: "full-review", size: "~280 loc, ≤7 tasks", tasks: 7, role: "referenced", decisions: [], adrRule2: "ADR-002", lines: [244, 297] },
  { id: "simple-login.backend.3", node: "backend", name: "HTTP service and scripts", tier: "full-review", size: "~350 loc, ≤7 tasks", tasks: 7, role: "produces", decisions: ["simple-login.backend D1"], lines: [251, 304],
    later: "Step 8a rewrote this phase for a Learning of backend.2 (now ~390 loc, ≤8 tasks), and Step 8b switched it again." },
  { id: "simple-login.web.1", node: "web", name: "Package, types and fixture stub", tier: "gate-only", size: "~250 loc, ≤5 tasks", tasks: 5, role: "consumes", decisions: ["simple-login.web D1", "simple-login.web D2"], lines: [250, 303] },
  { id: "simple-login.web.2", node: "web", name: "API client and token storage", tier: "spot-check", size: "~300 loc, ≤4 tasks", tasks: 4, role: "consumes", decisions: ["simple-login.web D1", "simple-login.web D3"], adrRule2: "ADR-002", lines: [248, 301] },
  { id: "simple-login.web.3", node: "web", name: "Screens and entry point", tier: "full-review", size: "~400 loc, ≤8 tasks", tasks: 8, role: "consumes", decisions: ["simple-login.web D1", "simple-login.web D3", "simple-login.web D4"], missing: "simple-login.web D5", lines: [260, 313],
    later: "Step 7a rewrote this phase so that its Scope cites D5, and Step 7b switched it again. The new context carries D5." },
  { id: "simple-login.integration.1", node: "integration", name: "Root scripts and integration run", tier: "full-review", size: "~220 loc, ≤6 tasks", tasks: 6, role: "consumes", decisions: ["simple-login.integration D1", "simple-login.integration D2", "simple-login.backend D1", "simple-login.web D1", "simple-login.web D2"], lines: [276, 329],
    later: "The first switch gave four warnings about dependency phases that had not shipped. Step 8c switched it again after all six had shipped, and put web D1 before web D2." },
];
const PHASE = Object.fromEntries(PHASES.map((p) => [p.id, p]));

// [case, given, request, answer, guarantees]
const FIXTURES = {
  login: [
    ["login-ayu", "none", "POST, JSON body: ayu / sunrise-42", "200 token, tokenType Bearer, expiresAt", ""],
    ["login-budi", "none", "POST, JSON body: budi / harbor-17", "200 token, tokenType Bearer, expiresAt", ""],
    ["login-wrong-password", "none", "POST, JSON body: ayu / harbor-17", "401 INVALID_CREDENTIALS", "G2"],
    ["login-unknown-username", "none", "POST, JSON body: citra / sunrise-42", "401 INVALID_CREDENTIALS", "G2"],
    ["login-username-case", "none", "POST, JSON body: Ayu / sunrise-42", "401 INVALID_CREDENTIALS", "G1"],
    ["login-username-spaces", "none", "POST, JSON body: \"ayu \" / sunrise-42", "401 INVALID_CREDENTIALS", "G1"],
    ["login-password-case", "none", "POST, JSON body: ayu / Sunrise-42", "401 INVALID_CREDENTIALS", "G1"],
    ["login-empty-username", "none", "POST, JSON body: (empty) / sunrise-42", "400 VALIDATION_FAILED", ""],
    ["login-empty-password", "none", "POST, JSON body: ayu / (empty)", "400 VALIDATION_FAILED", ""],
    ["login-missing-password", "none", "POST, JSON body with no password", "400 VALIDATION_FAILED", ""],
    ["login-username-not-string", "none", "POST, JSON body: username 42", "400 VALIDATION_FAILED", ""],
    ["login-body-array", "none", "POST, JSON body that is an array", "400 VALIDATION_FAILED", ""],
    ["login-body-not-json", "none", "POST, rawBody that is not JSON", "400 VALIDATION_FAILED", ""],
    ["login-form-encoded", "none", "POST, Content-Type application/x-www-form-urlencoded", "400 VALIDATION_FAILED", ""],
  ],
  me: [
    ["me-ayu", "session:ayu", "GET, Authorization: Bearer {{token}}", "200 Ayu's profile, id u1", "G5"],
    ["me-budi", "session:budi", "GET, Authorization: Bearer {{token}}", "200 Budi's profile, id u2", "G5"],
    ["me-expired-token", "expired-session:ayu", "GET, Authorization: Bearer {{token}}", "401 UNAUTHORIZED", "G3"],
    ["me-no-header", "none", "GET, no Authorization header", "401 UNAUTHORIZED", ""],
    ["me-not-bearer", "session:ayu", "GET, Authorization: Token {{token}}", "401 UNAUTHORIZED", ""],
    ["me-unknown-token", "none", "GET, Bearer and a token that was never issued", "401 UNAUTHORIZED", ""],
  ],
};

const ADRS = {
  "ADR-001": { title: "Session model", file: "hsdd/adr/001-session-model.md", affects: "simple-login.backend, simple-login.web, login-api@v1",
    decision: "The backend keeps sessions in memory and names each one by an opaque bearer token.",
    items: ["A session starts when POST /api/login succeeds.", "A session lasts 30 minutes from sign-in. Using the session does not extend it.", "There is no logout endpoint. To sign out, the web app forgets its session token and sends no request."] },
  "ADR-002": { title: "One repository, one origin in development", file: "hsdd/adr/002-one-repository-one-origin.md", affects: "simple-login.backend, simple-login.web, simple-login.integration",
    decision: "The backend and the web app share one repository, and in development the browser reaches both through one origin.",
    items: ["The root holds backend/, web/ and a root package.json. npm manages all three.", "The Vite dev server proxies every request under /api to the backend.", "The backend does not enable CORS."] },
  "ADR-003": { title: "Shared example payloads", file: "hsdd/adr/003-shared-example-payloads.md", affects: "simple-login.backend, simple-login.web, simple-login.integration, login-api@v1",
    decision: "Every test of the API uses one set of example payloads: the fixtures of login-api@v1, one JSON file per case.",
    items: ["The backend's tests prove that each answer of the real service matches its fixture.", "The web app's tests stub fetch with the fixtures as the answers.", "A change to a fixture is a change to login-api@v1."] },
};

// The nine entries of the three pending sections, and what reconcile did.
const ENTRIES = [
  { from: "backend", kind: "confirm", text: "login-api@v1 produced_by: [simple-login.backend.3]", result: "applied", why: "replaces the provisional simple-login.backend.1" },
  { from: "backend", kind: "amend", text: "check 1 reads only the media type, so application/json; charset=utf-8 counts as application/json", result: "applied", why: "written into check 1; kept at v1" },
  { from: "backend", kind: "note", text: "new npm package backend/", result: "dropped", why: "repeats the backend spec's Owns and D1" },
  { from: "web", kind: "confirm", text: "login-api@v1 consumers: [web.1, web.2, web.3]", result: "applied", why: "" },
  { from: "web", kind: "note", text: "new package web/", result: "dropped", why: "same reason as the backend's package note" },
  { from: "web", kind: "note", text: "web/src/api.ts imports only with import type", result: "dropped", why: "restates web.2's Scope" },
  { from: "integration", kind: "confirm", text: "login-api@v1 consumers: [integration.1]", result: "applied", why: "both sides are now confirmed" },
  { from: "integration", kind: "note", text: "e2e/, and a root package.json with only concurrently and no workspaces", result: "dropped", why: "the integration node owns the root package.json; no other plan claims e2e/" },
  { from: "integration", kind: "note", text: "needs from simple-login.web: web/src/api.ts loads in Node.js 24 by type stripping, without Vite or Vitest", result: "dropped", why: "the web plan states the same fact", needs: true },
];

// ---------- visuals ----------
function screensView(withShots) {
  const shots = withShots && window.WALK_RUN && window.WALK_RUN.screens;
  if (shots) {
    return `<div class="screens">${shots.map((s) => `<figure class="screen" style="margin:0"><div class="screen-bar"><i></i><i></i><i></i><span>${esc(s.url)}</span></div><img src="${s.src}" alt="${esc(s.alt)}"><figcaption class="hint" style="padding:6px 10px">${esc(s.caption)}</figcaption></figure>`).join("")}</div>`;
  }
  return `<div class="screens">
    <div class="screen"><div class="screen-bar"><i></i><i></i><i></i><span>Login</span></div><div class="screen-body">
      <h4>Sign in</h4>
      <div class="mini-field">Username<span>ayu</span></div>
      <div class="mini-field">Password<span>••••••••••</span></div>
      <span class="mini-btn">Sign in</span>
      <span class="mini-err">Incorrect username or password.</span>
    </div></div>
    <div class="screen"><div class="screen-bar"><i></i><i></i><i></i><span>Home</span></div><div class="screen-body">
      <h4>Hello, Ayu Lestari</h4>
      ${fields([["Username", "ayu"], ["Email", "ayu@example.com"], ["Member since", "14 March 2024"]])}
      <span class="mini-btn ghost">Sign out</span>
    </div></div>
  </div>
  <p class="hint">The two screens as the PRD sketches them.</p>
  <div class="cols">
    ${panel("flow", "Two endpoints", `<p>${c("POST /api/login")} signs in. ${c("GET /api/me")} answers the profile.</p>`)}
    ${panel("flow", "No database", `<p>Two demo accounts are built in: ${c("ayu")} and ${c("budi")}.</p>`)}
    ${panel("flow", "Two people", `<p>One backend developer and one frontend developer work in parallel and ship separately.</p>`)}
  </div>`;
}

function treeView(s) {
  const sel = NODES[s.ui.node] ? s.ui.node : "simple-login.backend";
  const edges = s.ui.edges || "all";
  const show = (t) => edges === "all" || edges === t;
  const op = (t) => (show(t) ? 1 : 0.2);
  const n = NODES[sel];
  const inner = `${marker("a1")}
    ${box({ x: 300, y: 16, w: 200, kind: "root", title: "simple-login", sub: "root · internal", action: "node", value: "simple-login", selected: sel === "simple-login" })}
    ${path("M400,66 C400,96 130,96 130,128", "", "a1")}${path("M400,66 L400,128", "", "a1")}${path("M400,66 C400,96 670,96 670,128", "", "a1")}
    ${box({ x: 40, y: 130, w: 180, kind: "leaf", title: "simple-login.backend", sub: "leaf-parent", action: "node", value: "simple-login.backend", selected: sel === "simple-login.backend" })}
    ${box({ x: 310, y: 130, w: 180, kind: "leaf", title: "simple-login.web", sub: "leaf-parent", action: "node", value: "simple-login.web", selected: sel === "simple-login.web" })}
    ${box({ x: 580, y: 130, w: 180, kind: "integration", title: "simple-login.integration", sub: "leaf-parent", action: "node", value: "simple-login.integration", selected: sel === "simple-login.integration" })}
    ${path("M220,160 L306,160", `contract ${show("contract") ? "" : "dim"}`, "a1")}
    <text class="t-edge" x="263" y="152" text-anchor="middle" opacity="${op("contract")}">login-api@v1</text>
    ${path("M490,160 L576,160", `hard ${show("hard") ? "" : "dim"}`, "a1")}
    <text class="t-edge" x="533" y="198" text-anchor="middle" opacity="${op("hard")}">hard: web D1, D2</text>
    ${path("M140,180 C140,250 640,250 650,184", `contract ${show("contract") ? "" : "dim"}`, "a1")}
    <text class="t-edge" x="395" y="228" text-anchor="middle" opacity="${op("contract")}">contract: login-api@v1</text>
    ${path("M100,180 C100,300 700,300 710,184", `hard ${show("hard") ? "" : "dim"}`, "a1")}
    <text class="t-edge" x="405" y="296" text-anchor="middle" opacity="${op("hard")}">hard: the start and replay scripts (backend D1)</text>`;
  const rows = n.kind === "root"
    ? [["Kind", esc(n.label)], ["Purpose", esc(n.purpose)], ["Decomposes into", esc(n.decomposes)], ["File", fileBtn(n.file)]]
    : [["Kind", esc(n.label)], ["Team", esc(n.team)], ["Purpose", esc(n.purpose)], ["Owns", esc(n.owns)], ["Consumes", esc(n.consumes)], ["Produces", esc(n.produces)], ["File", fileBtn(n.file)]];
  return `<div class="bar"><span class="label">Edges</span>${seg("edges", edges, [["all", "All"], ["contract", "contract"], ["hard", "hard"]])}</div>
    ${svg("0 0 800 310", "The simple-login tree", inner)}
    <p class="hint">Dashed blue: a ${c("contract")} edge. The consumer builds against the contract's fixtures and never waits. Solid amber: a ${c("hard")} edge. The consumer needs the real thing, and the label names the decision it relies on. Click a node.</p>
    ${panel(n.kind === "root" ? "flow" : n.kind === "integration" ? "decision" : "impl", esc(sel), fields(rows))}`;
}

function adrView(s) {
  const id = ADRS[s.ui.adr] ? s.ui.adr : "ADR-001";
  const a = ADRS[id];
  return `<div class="bar"><span class="label">ADR</span>${seg("adr", id, Object.keys(ADRS).map((k) => [k, k]))}</div>
    ${panel("decision", `${id}: ${esc(a.title)} ${chip("done", "accepted")}`,
      fields([["affects", esc(a.affects)], ["Decision", esc(a.decision)]]) + list(a.items.map(esc)))}
    <div class="cols">
      ${panel("ghost", "## Context", `<p class="hint">Why the decision was needed. Kept for people. A phase context does not carry it.</p>`)}
      ${panel("done", "## Decision", `<p class="hint">Copied word for word into every phase context that the ADR governs.</p>`)}
      ${panel("done", "## Consequences", `<p class="hint">Copied too, under the Decision.</p>`)}
    </div>
    <p class="hint">The frontmatter (${c("id")}, ${c("status")}, ${c("affects")}, ${c("date")}) feeds ${c("hsdd/adr/INDEX.md")}, which a script generates. No ADR has an Alternatives section. For ADR-001, RFC §3 already compares the options.</p>
    <p class="files-line">Files: ${fileBtn(a.file)} ${fileBtn("hsdd/adr/INDEX.md")}</p>`;
}

function contractView(s) {
  const group = FIXTURES[s.ui.slug] ? s.ui.slug : "login";
  const rows = FIXTURES[group];
  const row = rows.find((f) => f[0] === s.ui.fixture) || rows[0];
  const side = s.ui.side === "consumer" ? "consumer" : "producer";
  return `<div class="cols">
      ${panel("flow", "Frontmatter", `<p class="hint">id, version, status, kind, owner, governed_by, compatibility, produced_by, consumers, phase_ids. The registry ${c("INDEX.md")} is generated from it.</p><p>${chip("decision", "status: draft")} ${chip("decision", "phase_ids: provisional")}</p>`)}
      ${panel("done", "Interface and Guarantees", `<p class="hint">Errors, ${c("POST /api/login")}, ${c("GET /api/me")}, then G1 to G5. Copied into every phase context that consumes or produces the contract.</p>`)}
      ${panel("observed", "Validation", `<p class="hint">The schema, the fixture folder, the Schema format, the Example payload and the Replay rules. A contract cannot become ${c("stable")} without them.</p>`)}
    </div>
    <div class="bar"><span class="label">Endpoint</span>${seg("slug", group, [["login", "POST /api/login (14)"], ["me", "GET /api/me (6)"]])}</div>
    <div class="bar"><span class="label">Fixture</span>${seg("fixture", row[0], rows.map((f) => [f[0], f[0].replace(/^(login|me)-/, "")]))}</div>
    ${panel("plain", `${esc(row[0])}.json ${row[4] ? chip("done", esc(row[4])) : ""}`,
      fields([["given", c(row[1])], ["Request", esc(row[2])], ["Answer", esc(row[3])]]) +
      `<div class="bar"><span class="label">Who uses it</span>${seg("side", side, [["producer", "Backend tests"], ["consumer", "Web tests"]])}</div>
       <p>${side === "producer"
         ? `The backend's tests send this request to the real service and compare the answer with the fixture. Only ${c("token")} and ${c("expiresAt")} of a 200 sign-in are checked against the schema, because they differ at every run.`
         : `The web app's tests stub ${c("fetch")} with this answer (ADR-003). Nobody writes a mock by hand, so a mock cannot drift from the contract.`}</p>`)}
    <p class="files-line">Files: ${fileBtn("hsdd/contract/login-api.md")} ${fileBtn("hsdd/contract/schema/login-api.schema.json")} ${fileBtn(`hsdd/contract/fixture/login-api/${row[0]}.json`)}</p>`;
}

function plansView(s) {
  const view = s.ui.floor === "pending" ? "pending" : "phases";
  const nodes = ["backend", "web", "integration"];
  const phaseCard = (p) => `<div class="panel ${p.tier === "full-review" ? "decision" : p.tier === "spot-check" ? "impl" : "done"}">
      <div class="bar" style="justify-content:space-between"><span class="mono" style="font-size:12px">${esc(p.id.replace("simple-login.", ""))}</span>${tierChip(p.tier)}</div>
      <p style="font-size:13.5px">${esc(p.name)}</p><p class="hint">${esc(p.size)}</p></div>`;
  const entryCard = (e) => `<div class="panel ${e.kind === "confirm" ? "flow" : e.kind === "amend" ? "process" : "plain"}" style="padding:6px 10px"><p style="font-size:13px"><b>${e.kind}</b><br>${esc(e.text)}</p></div>`;
  const lane = (n) => `<div class="panel"><h4>simple-login.${n}</h4>${view === "phases"
    ? PHASES.filter((p) => p.node === n).map(phaseCard).join("")
    : ENTRIES.filter((e) => e.from === n).map(entryCard).join("")}</div>`;
  return `<div class="bar"><span class="label">Show</span>${seg("floor", view, [["phases", "Phase Plan"], ["pending", "Governance updates (pending reconcile)"]])}</div>
    <div class="cols">${nodes.map(lane).join("")}</div>
    ${view === "phases"
      ? `<p class="hint">${tierChip("gate-only")} the gate passing is the review. ${tierChip("spot-check")} a short look at the diff. ${tierChip("full-review")} the whole diff is read before the commit.</p>`
      : `<p class="hint">No planner edits a contract. Each plan ends with this section, and only hsdd-reconcile applies it.</p>`}`;
}

function reconcileView(s) {
  const step = [0, 1, 2, 3].includes(Number(s.ui.rstep)) ? Number(s.ui.rstep) : 0;
  const steps = [["0", "1. Read"], ["1", "2. Check"], ["2", "3. Apply"], ["3", "4. Flip status"]];
  const cls = (e) => {
    if (step === 0) return e.kind === "confirm" ? "flow" : e.kind === "amend" ? "process" : "plain";
    if (step === 1) return e.needs || e.kind === "amend" ? "decision" : "ghost";
    return e.result === "applied" ? "done" : "ghost";
  };
  const tag = (e) => (step >= 2 ? ` ${chip(e.result === "applied" ? "done" : "plain", e.result)}` : "");
  const status = step >= 3
    ? fields([["status", chip("done", "stable")], ["produced_by", c("[simple-login.backend.3]")], ["consumers", c("[web.1, web.2, web.3, integration.1]")], ["phase_ids", chip("done", "final")]])
    : fields([["status", chip("decision", "draft")], ["produced_by", c("[simple-login.backend.1]")], ["consumers", c("[web.1, integration.1]")], ["phase_ids", chip("decision", "provisional")]]);
  return `<div class="bar"><span class="label">Reconcile</span>${seg("rstep", step, steps)}</div>
    <div class="cols">
      ${panel("plain", "login-api@v1", status)}
      ${["backend", "web", "integration"].map((n) => `<div class="panel"><h4>from ${n}</h4>${ENTRIES.filter((e) => e.from === n).map((e) =>
        `<div class="panel ${cls(e)}" style="padding:6px 10px"><p style="font-size:13px"><b>${e.kind}</b>${tag(e)}<br>${esc(e.text)}${step >= 2 && e.why ? `<br><span class="hint">${esc(e.why)}</span>` : ""}</p></div>`).join("")}</div>`).join("")}
    </div>
    <p>${[
      "Three plans emitted nine entries: three confirms, one amend and five notes.",
      "No collision: no two nodes claim the same file, and the confirms agree. Two entries needed a closer look. Is the amend breaking? And does the web plan already state what the integration plan needs from it?",
      "Four entries were applied: the three confirms and the amend. Five notes were dropped, because each states a fact that a spec or a plan already holds. Each pending section became one line: Reconciled 2026-12-08 by hsdd-reconcile.",
      "Both sides are confirmed, and the schema and fixtures exist. So the contract is final and stable, still at v1. From now on every phase can build against it.",
    ][step]}</p>
    ${step === 1 ? proxy("The amend is not breaking, so the contract stays at v1. No fixture was added for the charset case. The needs from note counts as the same fact that the web plan states, so it needs no answer from the owner.") : ""}`;
}

function contextView(s) {
  const id = PHASE[s.ui.phase] ? s.ui.phase : "simple-login.web.3";
  const p = PHASE[id];
  const adrs = ["ADR-001", "ADR-002", "ADR-003"].map((a) => (a === p.adrRule2 ? `${a} <span class="hint">(named inside another inlined text)</span>` : a)).join(", ");
  const rows = [
    ["## Goal, ## Node, ## Phase", "the phase's own lines and its node's boundaries", chip("done", "copied")],
    ["## Contracts", "login-api@v1", chip(p.role === "referenced" ? "decision" : "done", `login-api@v1 · ${p.role}`)],
    ["## Decisions: ADRs", "Decision and Consequences of each", adrs],
    ["## Decisions: node decisions", "the D{n} the Phase block cites", p.decisions.length ? p.decisions.map(esc).join(", ") : `<span class="hint">none</span>`],
    ["## Discipline", "test-first, the gate, the verification doc", chip("done", "fixed text")],
    ["## Links", "one Source line per source document", chip("done", "copied")],
  ];
  return `<div class="bar"><span class="label">Phase</span>${seg("phase", id, PHASES.map((x) => [x.id, x.id.replace("simple-login.", "")]))}</div>
    <p>${tierChip(p.tier)} ${esc(p.name)} · ${esc(p.size)} · context ${p.lines[0]} lines, superpowers file ${p.lines[1]} lines</p>
    <div class="table-wrap"><table class="data"><thead><tr><th>Section of the context</th><th>What it holds</th><th>For this phase</th></tr></thead><tbody>
    ${rows.map(([h, what, v]) => `<tr><td class="mono" style="font-size:12.5px">${esc(h)}</td><td class="hint">${esc(what)}</td><td>${v}</td></tr>`).join("")}
    ${p.missing ? `<tr><td class="mono" style="font-size:12.5px">not carried</td><td class="hint">a decision the phase's Verification tests</td><td>${chip("fail", esc(p.missing))}</td></tr>` : ""}
    </tbody></table></div>
    <p class="hint">Not in the file: the PRD, the RFC, the other phases and any code.</p>
    ${p.later ? `<p class="hint"><b>Later:</b> ${esc(p.later)}</p>` : ""}
    <p class="files-line">Written by the switch: ${fileBtn(`hsdd-context/${id}.md`)} ${fileBtn(`hsdd-context/superpowers/${id}.md`)}</p>`;
}

// ---------- the stages ----------
const STAGES = [
  {
    id: "start", group: "Start", title: "The exercise", short: "PRD and RFC in, running code out",
    lede: "A login backend with two endpoints and a web app with two screens, taken from a one-page PRD to running, tested code with every HSDD step, and recorded as it happened.",
    loop: [],
    present: () => `
      <p>Every artifact you will see was written by a real run on 8 December 2026 with the v0.14.0 skills, not written for the slides. Each step was done by a fresh agent that saw only the skill, the project and the owner's answers. The right-hand panel is the repository as each step left it. Click any file to read it.</p>
      ${say([
        "The product is small on purpose, so we can see every HSDD step in one sitting.",
        "Watch for three things: what each step writes, what the next step reads, and where a person has to decide.",
        "At the end we look at the cost honestly. For a product this small the process outweighs the code. The question is what it bought.",
      ])}
      ${proxy("The owner answered the open questions before the run, so most stops for a person were answered by the owner. Where an agent decided something the owner had not answered, the agent took the call as the owner's proxy and said so. Those calls are marked like this one. They are decisions to check, not facts.")}
      <p class="files-line">Inputs: ${fileBtn("hsdd/context/prd-simple-login.md")} ${fileBtn("hsdd/context/rfc-simple-login.md")}</p>`,
    self: () => `
      <p>You rebuild this project yourself, step by step, in your own repository, and compare each result with the recorded run.</p>
      ${checks("start", [
        "Install the HSDD skills, version 0.14.0 (see the repository README), and the superpowers plugin.",
        "Create an empty git repository and copy template/hsdd/ into it, so that it has hsdd/context/ with the PRD and the RFC.",
        "Read the PRD (two minutes) and skim the RFC.",
      ])}
      <p class="hint">Each stage gives you the prompt to type, what to check, and the recorded file to compare with. When a skill asks you a question, you are the owner: answer it. Your wording will differ from ours. The structure should not.</p>`,
    visual: () => `<h3>What we build</h3>${screensView(false)}`,
  },
  {
    id: "decompose", group: "Plan", title: "Decompose the root", short: "hsdd-spec", skill: "hsdd-spec",
    lede: "hsdd-spec turns the PRD and the RFC into a tree of nodes joined by one named contract. The split follows who builds what.",
    loop: ["spec"],
    present: () => `
      ${list([
        `The PRD answers the question hsdd-spec must otherwise stop and ask: <em>who builds what?</em> One backend developer and one frontend developer. So the split follows the two people.`,
        `The root spec is short: a field block, an ${c("## Overview")} with the primary flows, hard constraints and success criteria, a ${c("## Child nodes")} table, a ${c("## Dependencies")} diagram and ${c("## Decisions")}.`,
        `One contract, ${c("login-api@v1")}, carries both endpoints. It is named here, not written yet.`,
        `A third child, ${c("simple-login.integration")}, runs the real backend with the web app's API client. Its ${c("hard")} edges name the decisions they rely on: ${c("simple-login.backend D1")} for the start and replay scripts, ${c("simple-login.web D1, D2")} for the API client and the dev server.`,
        `Each child spec has its own ${c("D{n}")} decisions. A sibling cites them with the node id in front.`,
        "The root proposes three ADRs in its Decisions section, each one a decision that the owner had already made.",
      ])}
      ${say([
        "The tree is drawn along ownership, not along layers. Two people, two nodes, and one node where their work meets.",
        "Contract edges are why the web developer never waits for the backend.",
        "Look at the Sources section of the root: each source has an Authority, what it Governs and what it Defines.",
      ])}
      ${proxy("One contract for both endpoints, not one per endpoint. Two edges from the backend to the integration node: one carries the contract, one is hard. The owner's answer on npm went into ADR-002. A 400 answer uses the code VALIDATION_FAILED, and an exact username match also means no change of case.")}
      ${wrong(["The first run of hsdd-spec reported places where the skill left a choice open. One: it wrote the owner's answers about the API as backend decisions, because no contract existed yet. The skill was fixed, the first result was discarded, and the step was run again. In the recorded run, hsdd-spec passed those facts on to hsdd-contract."])}`,
    self: () => `
      ${prompt("Write a high-level spec for simple-login from @hsdd/context/prd-simple-login.md and @hsdd/context/rfc-simple-login.md.")}
      ${checks("decompose", [
        "hsdd/conventions.md exists and says Coding method: superpowers.",
        "hsdd/spec/simple-login.md has the sections Overview, Child nodes, Dependencies, Decisions and Sources.",
        "The Child nodes table has one row per child, with the columns Node, Team, Purpose, Consumes, Produces and Spec file.",
        "Each hard edge in the Dependencies diagram names a decision, such as simple-login.backend D1.",
        "One file per child under hsdd/spec/, each with Kind: leaf-parent.",
      ])}
      <p class="files-line">Compare: ${fileBtn("hsdd/spec/simple-login.md")} ${fileBtn("hsdd/spec/simple-login.web.md")} ${fileBtn("hsdd/conventions.md")}</p>`,
    visual: (s) => `<h3>The tree and its edges</h3>${treeView(s)}`,
  },
  {
    id: "adr", group: "Plan", title: "Record the cross-cutting decisions", short: "hsdd-adr", skill: "hsdd-adr",
    lede: "Three decisions bind more than one node, so each becomes an ADR: a file of its own, not a paragraph in a spec.",
    loop: ["adr"],
    present: () => `
      ${list([
        "ADR-001 is the session model. ADR-002 is one repository and one origin in development. ADR-003 is the shared example payloads.",
        "The owner had accepted all three, so each file is written as accepted.",
        `Each ADR has ${c("## Context")}, ${c("## Decision")} as a numbered list, and ${c("## Consequences")}. Only the Decision and the Consequences go into phase contexts.`,
        "The root's Decisions section now lists only the id and the title of each ADR. The text lives in one place.",
        "ADR-002 leaves out the ports 3000 and 5173, because simple-login.backend D1 and simple-login.web D2 already state them.",
      ])}
      ${say(["ADRs are few on purpose. A choice that only one node makes stays in that node's spec as a D{n}.", "Pick an ADR in the panel to see what a phase context gets from it."])}
      ${proxy("The affects list of each ADR. ADR-001 affects the backend, the web app and the contract, and not the integration node. The date is the day the ADRs were written.")}`,
    self: () => `
      ${prompt("Write the three ADRs that hsdd-spec proposed in the root spec: ADR-001, ADR-002 and ADR-003. I accept all three as proposed.")}
      ${checks("adr", [
        "Three files under hsdd/adr/, each with the frontmatter id, status: accepted, affects and date.",
        "Each has the sections Context, Decision and Consequences.",
        "The root spec's Decisions section now holds only ids and titles.",
        "hsdd/adr/INDEX.md was generated by hsdd/scripts/gen-registry.mjs, not written by hand.",
      ])}
      <p class="files-line">Compare: ${fileBtn("hsdd/adr/001-session-model.md")} ${fileBtn("hsdd/adr/INDEX.md")}</p>`,
    visual: (s) => `<h3>The three ADRs</h3>${adrView(s)}`,
  },
  {
    id: "contracts", group: "Plan", title: "Write the contract", short: "hsdd-contract", skill: "hsdd-contract",
    lede: "The contract is a file with an interface, guarantees, a JSON Schema and 20 example payloads. The example payloads are the mocks.",
    loop: ["contract"],
    present: () => `
      ${list([
        `One contract, ${c("login-api@v1")}: the error body, ${c("POST /api/login")} and ${c("GET /api/me")}, then five guarantees, G1 to G5.`,
        `20 fixtures: 14 for sign-in and 6 for the profile. Each has a ${c("given")}: ${c("none")}, ${c("session:ayu")}, ${c("session:budi")} or ${c("expired-session:ayu")}.`,
        `The ${c("## Validation")} section says how a test replays a fixture. Two values differ at every run: ${c("token")} and ${c("expiresAt")}. One case, ${c("me-expired-token")}, cannot be replayed from another process, because only the service's own tests can move its clock.`,
        `It starts as ${c("status: draft")} with ${c("phase_ids: provisional")}. Only reconcile may change that.`,
      ])}
      ${say(["The backend proves its answers against these files, and the web app tests against the same files. That is what keeps two parallel lanes honest.", "Pick a fixture in the panel, then switch between the two sides that use it."])}
      ${proxy("The message text of each error code: \"Incorrect username or password.\" is the RFC's, the other two were written by the agent. The provisional phase ids. A Content-Type other than application/json gets 400, not Fastify's 415. The Authorization header must be exactly Bearer, one space and the token.")}
      <p class="hint">No JSON Schema validator was installed. The agent checked all 20 fixtures against the schema with a small throwaway validator.</p>`,
    self: () => `
      ${prompt("Define the login-api contract: the backend produces it, the web app and the integration node consume it.")}
      ${checks("contracts", [
        "hsdd/contract/login-api.md has status: draft and phase_ids: provisional.",
        "It has the sections Interface, Guarantees / invariants, Versioning and Validation.",
        "A schema under hsdd/contract/schema/ and one fixture per case under hsdd/contract/fixture/login-api/.",
        "hsdd/contract/INDEX.md was regenerated.",
      ])}
      <p class="files-line">Compare: ${fileBtn("hsdd/contract/login-api.md")} ${fileBtn("hsdd/contract/INDEX.md")}</p>`,
    visual: (s) => `<h3>Contract anatomy and fixtures</h3>${contractView(s)}`,
  },
  {
    id: "plan", group: "Plan", title: "Plan the phases", short: "hsdd-phase-plan ×3", skill: "hsdd-phase-plan",
    lede: "Each leaf-parent becomes a few phases, each one review sitting. The planners read only frozen governance and write their changes as data.",
    loop: ["plan"],
    present: () => `
      ${list([
        "Seven phases: backend 3, web 3, integration 1. Three planners ran at the same time, one per node.",
        `Each node spec gained a ${c("## Phase Plan")}: a ${c("Default gate")} line, a summary table, the ordering policy, one section per phase and a phase dependency graph.`,
        "Each phase has Consumes, Produces, Governed by, a Scope written as a list of deliverables, a size estimate, a gate, a Verification line, a review tier and its dependencies.",
        "No planner edited the contract. Each plan ends with a pending section of confirms, amends and notes. Toggle the panel to see them.",
        `The integration planner wrote a ${c("needs from")} note: it needs the web app's API client to load in Node.js 24 with no build tool.`,
      ])}
      ${say(["Phases are sized to human review, not to code. Nobody reads a gate-only phase. A full-review phase is read in full before its commit.", "Three planners worked from the same frozen snapshot without seeing each other. That is what lets them run in parallel."])}
      ${proxy("web.2, the API client, is spot-check and not full-review. Login and Home stay in one phase, web.3, because one frontend developer gives no second lane. The session token is kept in sessionStorage under the key simple-login.token.")}`,
    self: () => `
      ${prompt("simple-login.backend is small enough to phase. Write its phase plan.")}
      ${prompt("simple-login.web is small enough to phase. Write its phase plan.")}
      ${prompt("simple-login.integration is small enough to phase. Write its phase plan.")}
      ${checks("plan", [
        "Each node spec has a Phase Plan with a Default gate line, a summary table and a Phase dependency graph.",
        "Each phase's Scope is a list of deliverables.",
        "Each node spec ends with Governance updates (pending reconcile).",
        "Nothing under hsdd/contract/ changed.",
      ])}
      <p class="files-line">Compare: ${fileBtn("hsdd/spec/simple-login.backend.md")} ${fileBtn("hsdd/spec/simple-login.web.md")} ${fileBtn("hsdd/spec/simple-login.integration.md")}</p>`,
    visual: (s) => `<h3>Seven phases in three nodes</h3>${plansView(s)}`,
  },
  {
    id: "reconcile", group: "Plan", title: "Reconcile", short: "hsdd-reconcile", skill: "hsdd-reconcile",
    lede: "One writer applies every planner's changes at the root. A disagreement between plans would surface here, before any code exists. This run had none.",
    loop: ["reconcile"],
    present: () => `
      ${list([
        "Nine entries from three plans.",
        "No collision. The amend was applied to check 1 of the contract, and the version stays v1.",
        `The ${c("needs from")} note of the integration plan was checked against the web plan. web.1 sets ${c("erasableSyntaxOnly")} and ${c("verbatimModuleSyntax")}, and web.2's gate runs ${c("node src/api.ts")}. That is the same fact, so the note was dropped.`,
        `Result: the contract is ${c("stable")} with ${c("phase_ids: final")}, and the registry shows four consumers.`,
      ])}
      ${say(["If the web plan had not covered the note, this is where it would have gone to the owner, before any code.", "Step through the four steps in the panel."])}`,
    self: () => `
      ${prompt("Reconcile the phase plans: drain the pending governance updates.")}
      ${checks("reconcile", [
        "hsdd/contract/login-api.md has status: stable and phase_ids: final.",
        "produced_by names simple-login.backend.3, and consumers names web.1, web.2, web.3 and integration.1.",
        "Each pending section is one line: Reconciled 2026-12-08 by hsdd-reconcile. Drained entries are in git history.",
        "hsdd/contract/INDEX.md was regenerated.",
      ])}
      <p class="files-line">Compare: ${fileBtn("hsdd/contract/login-api.md")} ${fileBtn("hsdd/contract/INDEX.md")}</p>`,
    visual: (s) => `<h3>Nine entries, no collision</h3>${reconcileView(s)}`,
  },
  {
    id: "context", group: "Execute", title: "Switch the phase context", short: "hsdd-config", skill: "hsdd-config",
    lede: "Before a phase is built, one file gathers everything that phase needs, copied word for word, and nothing else. That file is the coding session's whole world.",
    loop: ["config"],
    present: () => `
      ${list([
        `Setup ran once: ${c("Coding method: superpowers")} was already set, so it added only the verification template.`,
        `The generic context has ${c("## Goal")}, ${c("## Node")}, ${c("## Phase")}, ${c("## Contracts")}, ${c("## Decisions")}, ${c("## Discipline")} and ${c("## Links")}. Each node decision it carries is headed with its node, such as ${c("simple-login.web D3 · node decision")}.`,
        `The superpowers file puts ten Global Constraints and a Plan check of six boxes in front of it. Its header names the execution skill by review tier: ${c("superpowers:executing-plans")} for gate-only and spot-check, ${c("superpowers:subagent-driven-development")} for full-review.`,
        "Three agents switched the seven phases, one per node, at the same time.",
        "Pick a phase in the panel to see what it carries.",
      ])}
      ${wrong([
        "The switch of web.3 found a gap: its Verification tests D5, \"With the backend stopped, Sign in changes nothing\", but its Phase block does not cite D5. So the context would not carry D5. A switch may not fix a plan, so it reported the gap.",
        "Step 7a: hsdd-phase-plan rewrote the unshipped phase web.3 so that its Scope cites D5. Step 7b: the switch ran again, and D5 is now in the context. Both happened before any code of web.3 existed.",
      ])}
      ${say(["This is the token saving: a phase reads one file of about 250 to 330 lines, not the whole tree.", "It also carries the discipline: test-first and the verification doc travel in the file, not in someone's memory.", "Look at web.3: the gap was found by reading the plan, not by a failed test."])}`,
    self: () => `
      ${prompt("Set up HSDD for superpowers.")}
      ${prompt("/hsdd-config simple-login.backend.1")}
      ${checks("context", [
        "hsdd/templates/verification.md exists.",
        "hsdd-context/simple-login.backend.1.md and hsdd-context/superpowers/simple-login.backend.1.md exist.",
        "The superpowers file has the sections Global Constraints and Plan check, then the same body as the generic file.",
        "Every contract, ADR and decision id in the file has its text in the file.",
      ])}
      ${prompt("Rewrite the unshipped phase simple-login.web.3 so that it covers the unreachable-backend behaviour of D5. Change nothing else in the plan.")}
      <p class="hint">Type the rewrite only if your switch of web.3 reported the same gap. Then switch web.3 again.</p>
      <p class="files-line">Compare: ${fileBtn("hsdd-context/superpowers/simple-login.backend.1.md")} ${fileBtn("hsdd/templates/verification.md")}</p>`,
    visual: (s) => `<h3>What a phase sees</h3>${contextView(s)}`,
  },
];

// ---------- self-guided helpers (stateful through the shell) ----------
function prompt(text) {
  return `<div class="prompt"><div class="prompt-head"><b>Type this</b><button class="btn small" ${act("copy", text)}>Copy</button></div><pre>${esc(text)}</pre></div>`;
}
function checks(stage, items) {
  const done = (window.WALK_CHECKS && window.WALK_CHECKS[stage]) || {};
  return `<div><h2>Check your result</h2><ul class="checks">${items.map((t, i) => `<li><label><input type="checkbox" ${act("check", `${stage}:${i}`)} ${done[i] ? "checked" : ""}><span>${t}</span></label></li>`).join("")}</ul></div>`;
}

window.WALK_STAGES = STAGES;
window.WALK_PARTS = { PHASES, PHASE, prompt, checks, screensView };
})();
