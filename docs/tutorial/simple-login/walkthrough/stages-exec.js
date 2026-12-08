// simple-login walkthrough: the execution and result stages, built from the
// recorded facts of each phase (RUN). Appended to the planning stages.
"use strict";
(() => {
const { esc, act, c, chip, tierChip, fileBtn, fields, list, seg, panel, key, wrong, proxy, say } = window.WL;
const { PHASE, prompt, checks, screensView } = window.WALK_PARTS;
const STAGES = window.WALK_STAGES;

// Minutes after 12:00 WIB on 8 December 2026, for the lane timeline.
const RUN = window.WALK_RUN;
const tierPanel = (tier) => (tier === "full-review" ? "decision" : tier === "spot-check" ? "impl" : "done");

function laneView(s) {
  const events = RUN.events || [];
  const sel = RUN.phases.some((p) => p.id === s.ui.lanephase) || events.some((e) => e.id === s.ui.lanephase) ? s.ui.lanephase : "simple-login.web.3";
  const zoom = s.ui.metric === "all" ? "all" : "lanes";
  const ax = zoom === "all" ? RUN.axis : RUN.zoom;
  const span = ax.end - ax.start;
  const pos = (m) => ((Math.min(Math.max(m, ax.start), ax.end) - ax.start) / span) * 100;
  const block = (id, label, title, cls, start, end) => {
    if (end <= ax.start || start >= ax.end) return "";
    const width = pos(end) - pos(start) - 0.3;
    return `<button class="${cls}" style="left:${pos(start)}%;width:${width}%;padding:0;text-align:center" ${act("lanephase", id)} aria-pressed="${id === sel}" title="${esc(title)}">${width >= 3 ? esc(label) : ""}</button>`;
  };
  const lane = (label, who) => `<div class="lane"><span>${label}</span><div class="lane-track">${RUN.phases.filter((p) => p.lane === who).map((p) =>
    block(p.id, p.id.replace(/^simple-login\.[a-z]+\./, ""), `${p.id}, ${p.clock}`, p.tier, p.start, p.end)).join("")}</div></div>`;
  const eventLane = `<div class="lane"><span>Plan rewrites<br><small>and second switches</small></span><div class="lane-track">${events.map((e) =>
    block(e.id, e.id.split(" ")[0], e.title, "", e.start, e.end)).join("")}</div></div>`;
  const ev = events.find((e) => e.id === sel);
  const p = RUN.phases.find((x) => x.id === sel);
  const built = p && p.lane !== "integration";
  const detail = ev
    ? panel("process", esc(ev.title), `<p>Phase: ${c(ev.phase)}. The plan changed before its code existed, through hsdd-phase-plan, and hsdd-config wrote the context again.</p>`)
    : panel(tierPanel(p.tier), `${esc(p.id)} ${tierChip(p.tier)}`,
      `<p>${esc(PHASE[p.id].name)}</p>` +
      fields([
        ["Clock", esc(p.clock)],
        ["Builder", esc(p.model)],
        ["Plan", `${p.tasks} tasks ${built ? fileBtn(p.plan, "plan") : ""}`],
        ["Tests", esc(p.tests)],
        ["Gate", esc(p.gate)],
        ["Diff", esc(p.diff)],
        ["Review", esc(p.review)],
        ["Verification", built ? fileBtn(`hsdd/verify/${p.id}.verification.md`, "verification doc") : `<span class="hint">committed at 14:02; open it in the stage Join the halves</span>`],
      ]) + (p.wrong.length ? `<div class="went-wrong"><b>What went wrong</b>${list(p.wrong.map(esc))}</div>` : ""));
  return `<div class="bar"><span class="label">Time</span>${seg("metric", zoom, [["lanes", "12:48 to 13:28, the two lanes"], ["all", "12:45 to 14:05, the whole build"]])}</div>
    <div class="lanes">
      ${lane("Backend lane<br><small>backend/</small>", "backend")}
      ${lane("Web lane<br><small>web/, same tree</small>", "web")}
      ${eventLane}
      ${lane("Integration<br><small>after both</small>", "integration")}
      <div class="axis"><span></span><div>${ax.ticks.map((t) => `<span>${t}</span>`).join("")}</div></div>
    </div>
    <p class="hint">Each block runs from the launch of the build agent to the last report on it. Click a block for its numbers. A block too narrow for its label still opens on a click.</p>
    ${detail}`;
}

function verifyView(s) {
  const sel = RUN.phases.some((p) => p.id === s.ui.phase) ? s.ui.phase : "simple-login.backend.2";
  const p = RUN.phases.find((x) => x.id === sel);
  const what = {
    "Commands to run": "the exact commands, with the one-time setup of a fresh checkout",
    "Expected output": "what passing looks like: counts and exit codes",
    Observed: "dated: what happened when the gate ran",
    Outstanding: "what could not be verified here, and what it takes",
    Learnings: "findings about the tree, each with one disposition",
    Metrics: "tasks, lines, gate failures before green, mutants",
    "Sign-off": "the reviewer, the tier applied, and a disposition for every Outstanding item and every Learning",
  };
  const sections = Object.keys(what);
  const signoff = fields([
    ["Reviewer / date", esc("Claude for the owner (delegated), 2026-12-08")],
    ["Review tier applied", p.tier === "full-review" ? `${tierChip(p.tier)} <span class="hint">a second agent read the whole diff before the commit</span>` : tierChip(p.tier)],
  ]);
  return `<div class="bar"><span class="label">Phase</span>${seg("phase", sel, RUN.phases.map((x) => [x.id, x.id.replace("simple-login.", "")]))}</div>
    <p>${tierChip(p.tier)} <span class="hint">${p.tier === "gate-only" ? "the gate passing is the review; nobody reads the diff" : p.tier === "spot-check" ? "a short look at the diff; no second agent" : "a second agent reads the whole diff and the doc before the commit"}</span></p>
    <div class="cols" style="grid-template-columns:1fr">${sections.map((h) => panel(h === "Sign-off" ? "decision" : h === "Learnings" || h === "Outstanding" ? "process" : "done", `## ${h}`,
      h === "Sign-off" ? signoff : `<p class="hint">${what[h]}</p>`)).join("")}</div>
    ${panel(tierPanel(p.tier), "Review before the commit", `<p>${esc(p.review)}</p>`)}
    <p class="files-line">Open: ${fileBtn(`hsdd/verify/${sel}.verification.md`)}</p>`;
}

function worthView(s) {
  const m = RUN.metrics;
  const max = Math.max(...m.rows.map((r) => r.src + r.test + r.proc));
  const w = (n) => `${(n / max) * 100}%`;
  return `<div class="stat-row">
      ${m.stats.map(([v, label]) => `<div class="stat"><b>${esc(v)}</b><span>${esc(label)}</span></div>`).join("")}
    </div>
    <div class="legend"><span><i style="background:var(--impl)"></i>source</span><span><i style="background:color-mix(in srgb, var(--impl) 45%, var(--card))"></i>tests</span><span><i style="background:color-mix(in srgb, var(--process) 55%, var(--card))"></i>process artifacts (plan, context, verification doc)</span></div>
    <div class="bars">${m.rows.map((r) => `<div class="bar-row" style="grid-template-columns:120px minmax(0, 1fr) 84px"><span title="${esc(r.id)}">${esc(r.id.replace("simple-login.", ""))}</span><div class="stack"><i class="p-src" style="width:${w(r.src)}"></i><i class="p-test" style="width:${w(r.test)}"></i><i class="p-proc" style="width:${w(r.proc)}"></i></div><span class="num">${r.src + r.test} / ${r.proc}</span></div>`).join("")}</div>
    <p class="hint">Lines added per phase: product (source and tests) / process. The planning artifacts that all phases share are not in the bars: ${esc(m.planning)}.</p>
    <div class="table-wrap"><table class="data"><thead><tr><th>Caught</th><th>When</th><th>By</th></tr></thead><tbody>
      ${RUN.catches.map(([what, when, by]) => `<tr><td>${esc(what)}</td><td>${esc(when)}</td><td>${esc(by)}</td></tr>`).join("")}
    </tbody></table></div>`;
}

const EXEC = [
  {
    id: "lanes", group: "Execute", title: "Build in two lanes", short: "superpowers, per phase",
    lede: "Each phase is one superpowers cycle, run by a fresh agent whose only specification was the phase's superpowers context file: writing-plans, test-first tasks, the gate, the verification doc. The backend lane and the web lane ran at the same time.",
    loop: ["code"],
    present: () => `
      ${list([
        `The agent starts at ${c("superpowers:writing-plans")} with the context file's path, never at brainstorming: the design was already reviewed in HSDD. The plan goes under ${c("docs/superpowers/plans/")}.`,
        "The plan copies the ten Global Constraints word for word. Every task but the last starts with a failing test, and the last task writes the verification doc.",
        "Sonnet 5.5 at medium effort built the gate-only and spot-check phases. Opus 5.5 at high effort built the full-review phases. A full-review builder was one agent, so it ran the tasks itself, one at a time, and did not dispatch subagents.",
        `Both lanes worked in one working tree on one branch, with no git worktree: the backend lane in ${c("backend/")}, the web lane in ${c("web/")}. They touched different files.`,
        "Step 8a and 8b: the review of backend.2 found that the fixture replay cannot see a wrong session lifetime. The orchestrator accepted the Learning for the owner, which is an owner proxy decision. hsdd-phase-plan rewrote backend.3, still unbuilt, to test the 30 minutes at the HTTP boundary, and hsdd-config switched it again.",
      ])}
      ${say([
        "The web lane built its screens, web.3, against the fixtures and committed them at 13:09. The backend's HTTP service was committed at 13:21. That is the contract edge at work.",
        "Look at the timeline row of plan rewrites. Both changes reached a phase before its first line of code.",
      ])}`,
    self: () => `
      ${prompt("/hsdd-config simple-login.backend.1")}
      ${prompt("Use superpowers:writing-plans to plan hsdd-context/superpowers/simple-login.backend.1.md")}
      ${checks("lanes", [
        "The plan is under docs/superpowers/plans/, names the execution skill of the context file's header, and has at most the task cap.",
        "Its Global Constraints are the context file's constraints 1 to 10, word for word.",
        "Every task but the last starts with a failing test, and you saw it fail.",
        "The gate passes, and the last task wrote hsdd/verify/simple-login.backend.1.verification.md.",
        "Repeat per phase. Run the web lane in a second session at the same time.",
      ])}
      <p class="files-line">Compare: ${fileBtn("docs/superpowers/plans/2026-12-08-simple-login.backend.1.md")} ${fileBtn("hsdd/verify/simple-login.backend.1.verification.md")}</p>`,
    visual: (s) => `<h3>Two lanes, seven phases</h3>${laneView(s)}`,
  },
  {
    id: "gate", group: "Execute", title: "The review gate", short: "verification doc, sign-off",
    lede: "Every phase ends in a verification doc. A full-review phase was read by a second agent before its commit. Then the owner delegated the gate, and an agent signed all seven docs for the owner.",
    loop: ["gate"],
    present: () => `
      ${list([
        "The builder writes the verification doc at the end of the phase, from the template, never during planning.",
        "Each full-review phase was read by a second fresh agent before its commit. Every review answered fix first, and the builder applied the findings. The four reviews are listed below.",
        "Then the gate ran the three gates again: 158 backend tests, 92 web tests, and npm run test:e2e with the replay at 19 passed and 1 skipped and the run at 7 passed.",
        "The gate was signed by delegation. Every Sign-off reads Claude for the owner (delegated), 2026-12-08, with one disposition per Outstanding item and per Learning. A delegated sign-off counts, and the next checkpoint lists it for the owner to ratify.",
        `One tree change at the gate: decision D3 of the web node spec gained a sentence. After a failed sign-in, Login keeps both fields as typed, and its message line changes only when a sign-in ends with ${c("INVALID_CREDENTIALS")} or ${c("VALIDATION_FAILED")}.`,
      ])}
      <div><h2>What the reviews found</h2>${list(RUN.gate.reviews.map(esc))}</div>
      <div><h2>Some of the dispositions</h2>${list(RUN.gate.dispositions.map(esc))}</div>
      ${proxy("The whole gate was signed by an agent for the owner. Open for the owner: ratify the seven delegated sign-offs, and decide the amend request on login-api@v1.")}`,
    self: () => `
      ${checks("gate", [
        "For each phase, open its verification doc and fill its Sign-off yourself, at the tier the plan assigned.",
        "For a full-review phase, read the diff and run the doc's commands before you sign.",
        "Give every Outstanding item one disposition: verified, waived (reason) or deferred to a phase.",
        "Give every Learning one disposition: spec-updated, contract-bumped, adr-proposed or dropped (reason).",
      ])}
      <p class="files-line">Compare: ${fileBtn("hsdd/verify/simple-login.backend.2.verification.md")} ${fileBtn("hsdd/verify/simple-login.web.3.verification.md")}</p>`,
    visual: (s) => `<h3>What the verification doc holds</h3>${verifyView(s)}`,
  },
  {
    id: "integrate", group: "Execute", title: "Join the halves", short: "integration.1",
    lede: "The integration node's edges are hard: it starts the real service and calls it through the web app's real API client, checking each answer against the contract.",
    loop: ["config", "code", "gate"],
    present: () => `
      ${list(RUN.integration.present.map(esc))}
      ${RUN.integration.wrong.length ? wrong(RUN.integration.wrong.map(esc)) : ""}
      ${say(["This is the first time the web app's code met the real backend. Everything before it was built against fixtures.", RUN.integration.say])}`,
    self: () => `
      ${prompt("/hsdd-config simple-login.integration.1")}
      ${prompt("Use superpowers:writing-plans to plan hsdd-context/superpowers/simple-login.integration.1.md")}
      ${checks("integrate", [
        "npm install at the root, in backend/ and in web/.",
        "npm run test:e2e passes twice in a row, and afterwards nothing listens on port 3000.",
        "npm run dev, then http://localhost:5173: sign in as ayu with sunrise-42 and see Home.",
        "Wrong password, reload, sign out: each behaves as the PRD says.",
      ])}
      <p class="files-line">Compare: ${fileBtn("package.json")} ${fileBtn("hsdd/verify/simple-login.integration.1.verification.md")}</p>`,
    visual: () => `<h3>The running product</h3>${screensView(true)}`,
  },
  {
    id: "worth", group: "Result", title: "Was it worth it?", short: "cost, catches, findings",
    lede: "For a product this small, the process artifacts outweigh the code. What they bought is in the table: each gap and defect, and where it was caught.",
    loop: [],
    present: () => `
      ${list(RUN.worth.present.map(esc))}
      ${say(RUN.worth.say.map(esc))}
      <div><h2>Findings about HSDD, fixed in v0.14.0 during the run</h2>${list(RUN.fixed.map(esc))}</div>
      <div><h2>Findings about HSDD, not fixed yet</h2>${list(RUN.findings.map(esc))}</div>
      <p class="files-line">Full record: <button class="filelink" ${act("open-log", "")}>process-log.md</button></p>`,
    self: () => `
      ${checks("worth", [
        "Count your own: product lines, process lines, and what each gate or review caught.",
        "Note one place where your run differed from ours, and why.",
        "Try the same steps on a real ticket of your own, and compare the cost.",
      ])}
      ${list(RUN.worth.self.map(esc))}`,
    visual: (s) => `<h3>Cost and return</h3>${worthView(s)}`,
  },
];

STAGES.push(...EXEC);
})();
