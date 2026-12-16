// The release text of hsdd-jira (specification v0.18): the README's count, row, workflow line and
// documents list, the changelog entry, the user's guide chapter and upgrade note, the interactive
// guide's skill map and count, and the specification itself. A missing file reads as empty, so each
// test fails on its own claim.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { main, parseArgs } from "../skills/hsdd-jira/scripts/jira.mjs";
import { credentialsPath } from "../skills/hsdd-jira/scripts/lib/store.mjs";
import { createApi } from "../skills/hsdd-jira/scripts/lib/api.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");
const norm = (t) => t.replace(/\s+/g, " ").trim();
const has = (text, s) => assert.ok(norm(text).includes(norm(s)), s);
// The character that no added text may hold, written by its code so that this file holds none.
const EM_DASH = String.fromCharCode(0x2014);
// From the start of `a` to the start of the next `b` (or the end of the text), or "" when `a` is absent.
const between = (text, a, b) => {
  const i = text.indexOf(a);
  if (i < 0) return "";
  const j = b === null ? -1 : text.indexOf(b, i + a.length);
  return j < 0 ? text.slice(i) : text.slice(i, j);
};
const tableRows = (text) => text.split("\n").filter((l) => /^\| /.test(l) && !/^\|[-| ]+\|$/.test(l));

const README = read("README.md");
const CHANGELOG = read("CHANGELOG.md");
const GUIDE = read("docs/users-guide.md");
const GUIDE_JS = read("docs/guide/guide.js");
const SPEC = read("spec/hsdd-spec-v0_18.md");
const SOURCES = ["jira.mjs", ...["adf", "api", "client", "desired", "dialog", "execute", "reconcile", "render", "store", "tree"].map((m) => `lib/${m}.mjs`)]
  .map((f) => read(`skills/hsdd-jira/scripts/${f}`)).join("\n");

const README_SET = between(README, "\n## The skill set\n", "\n## How it works\n");
const README_ROW = README.split("\n").find((l) => l.startsWith("| `hsdd-jira` |")) ?? "";
const README_SPEC = README.split("\n").find((l) => l.startsWith("- [v0.18 specification](spec/hsdd-spec-v0_18.md):")) ?? "";
const ENTRY = between(CHANGELOG, "\n## [0.18.0] - 2026-12-15\n", "\n## [0.17.0]");
const CHAPTER = between(GUIDE, "\n## Publishing the phases to JIRA\n", "\n## Outside the loop\n");
const UPGRADE = between(GUIDE, "\n### From 0.17.0 to 0.18.0\n", "\n### From 0.16.0 to 0.17.0\n");
const SKILL_MAP_ROW = GUIDE_JS.split("\n").find((l) => l.trim().startsWith('["hsdd-jira", ')) ?? "";
const specChapter = (n, title) => between(SPEC, `\n## ${n}. ${title}\n`, `\n## ${n + 1}. `);
// The report of the one run against a real JIRA Cloud project.
const LIVE_REPORT = "review/2026-12-15-v0_18-jira/live-probe.md";

// The flags of each command, as the specification's CLI table states them.
const FLAGS = {
  login: ["--base-url", "--project", "--email", "--dialog", "--json"],
  plan: ["--epic", "--title", "--only", "--no-attachments", "--json"],
  apply: ["--epic", "--title", "--only", "--no-attachments", "--json"],
};
// Every `node hsdd/scripts/jira/jira.mjs ...` line of a text, as its arguments. An optional part in
// brackets, such as `[--json]` or `[the same flags]`, is left out.
const invocations = (text) => [...text.matchAll(/node hsdd\/scripts\/jira\/jira\.mjs ([^\n`]*)/g)]
  .map((m) => (m[1].replace(/\[[^\]]*\]/g, " ").match(/"[^"]*"|\S+/g) ?? []).map((a) => a.replace(/^"|"$/g, "")));

// ---------- the README ----------
test("the README counts fourteen skills and lists hsdd-jira in its table", () => {
  assert.ok(README.includes("# All fourteen HSDD skills"), "the install line");
  assert.ok(!/thirteen/i.test(README), "no present count of thirteen is left");
  assert.equal(tableRows(README_SET).length, 15, "the header and fourteen skills");
  for (const s of ["JIRA Cloud", "one Epic", "one Story per phase", "`plan`", "`apply`"]) assert.ok(README_ROW.includes(s), s);
  const rows = tableRows(README_SET).map((l) => l.split("|")[1].trim());
  assert.equal(rows.at(-1), "`hsdd-jira`", "the new row closes the table");
});

test("the README's workflow block and documents list name the release", () => {
  const block = between(README, "hsdd-auto (unattended) ->", "\n```");
  assert.ok(block.split("\n").includes("hsdd-jira (any time after phase planning) -> publishes the open phases as tickets, by script"), block);
  assert.ok(README_SPEC.length > 0, "the documents list has the v0.18 specification");
  assert.ok(README.indexOf("- [v0.17 specification]") < README.indexOf(README_SPEC), "after v0.17");
  assert.ok(README.indexOf(README_SPEC) < README.indexOf("- [User's guide]"), "before the user's guide");
});

// ---------- the changelog ----------
test("the changelog has the 0.18.0 entry between Unreleased and 0.17.0", () => {
  assert.ok(ENTRY.length > 0, "the entry");
  assert.ok(CHANGELOG.indexOf("## [Unreleased]") < CHANGELOG.indexOf("## [0.18.0]"));
  for (const s of ["### Upgrading from 0.17.0", "Reinstall the fourteen skills.", "Specification: `spec/hsdd-spec-v0_18.md`.", "### Added", "`hsdd-jira`", "One run against a real JIRA Cloud project passed on 2026-12-16", LIVE_REPORT]) has(ENTRY, s);
  assert.ok(between(ENTRY, "### Upgrading from 0.17.0\n", "\n### ").includes("Reinstall the fourteen skills."), "the sentence is in the upgrade part");
});

// ---------- the user's guide ----------
test("the user's guide installs fourteen skills and its reading map points to the chapter", () => {
  has(between(GUIDE, "\n## Before you start\n", "\n## How HSDD works\n"), "Install the fourteen skills");
  assert.ok(GUIDE.includes("| want the phases as tickets in JIRA | [Publishing the phases to JIRA](#publishing-the-phases-to-jira) |"), "the reading-map row");
});

test("the guide's chapter explains how it works, then the four cases, then the proxy and the upgrade", () => {
  assert.ok(CHAPTER.length > 0, "the chapter sits before Outside the loop");
  assert.ok(GUIDE.indexOf("\n## Unattended runs\n") < GUIDE.indexOf("\n## Publishing the phases to JIRA\n"), "after Unattended runs");
  assert.deepEqual([...CHAPTER.matchAll(/^### (.+)$/gm)].map((m) => m[1]), [
    "How it works",
    "The first publish",
    "Publishing again after the phase plan changed",
    "A second Epic",
    "When the script stops",
    "Behind a proxy",
    "Upgrading from 0.17.0",
  ]);
  const opening = between(CHAPTER, "## Publishing", "\n### How it works\n");
  for (const s of ["one Epic", "one Story", "`hsdd-jira`"]) has(opening, s);
  const how = between(CHAPTER, "\n### How it works\n", "\n### The first publish\n");
  for (const s of ["A phase gets a Story only when it is open.", "a retro phase", "dropped", "`hsdd/jira/tickets.json`", "the sidecar", "context file", "`hsdd-config`"]) has(how, s);
});

test("the guide says where the token goes, and that it never goes into the chat", () => {
  const first = between(CHAPTER, "\n### The first publish\n", "\n### Publishing again after the phase plan changed\n");
  for (const s of [
    "Never paste the token into the chat.",
    "https://id.atlassian.com/manage-profile/security/api-tokens",
    "node hsdd/scripts/jira/jira.mjs login --dialog",
    "~/.config/hsdd/jira-credentials.json",
    "nothing was written; run apply with the same flags",
    "hsdd/jira/config.json",
  ]) has(first, s);
});

// What the guide says about the credentials file, the dialog, the terminal login and the link
// direction, each against the code as it is.
test("the guide says where the credentials file is, by the rule of the code", () => {
  const first = between(CHAPTER, "\n### The first publish\n", "\n### Publishing again after the phase plan changed\n");
  for (const s of [
    "in the `.config/hsdd` directory of your home directory",
    "under your user profile",
    "`XDG_CONFIG_HOME`",
    "it stops with `credentials-path` and writes nothing",
    "On macOS and Linux, the file has mode 600",
    "On Windows, the file relies on the protection of your user profile.",
  ]) has(first, s);
  assert.equal(credentialsPath({ HOME: "/home/dewi" }), "/home/dewi/.config/hsdd/jira-credentials.json");
  assert.equal(credentialsPath({ USERPROFILE: "/profile/dewi" }, () => ""), "/profile/dewi/.config/hsdd/jira-credentials.json");
  assert.equal(credentialsPath({ HOME: "/home/dewi", XDG_CONFIG_HOME: "/xdg" }), "/xdg/hsdd/jira-credentials.json");
  assert.throws(() => credentialsPath({}, () => ""), (e) => e.code === "credentials-path");
  assert.throws(() => credentialsPath({ XDG_CONFIG_HOME: "relative" }, () => "/home/dewi"), (e) => e.code === "credentials-path");
  for (const text of [UPGRADE, ENTRY, specChapter(4, "The CLI")]) has(text, "`XDG_CONFIG_HOME`");
  has(specChapter(4, "The CLI"), "`USERPROFILE`");
});

test("the guide's dialog, terminal login and links say what holds on every system", () => {
  const first = between(CHAPTER, "\n### The first publish\n", "\n### Publishing again after the phase plan changed\n");
  has(first, "On macOS, a small window opens");
  has(first, "On Linux, the window shows only a field for the token");
  has(first, "from the root of the repository that holds `hsdd/`");
  has(between(CHAPTER, "\n### How it works\n", "\n### The first publish\n"), "A run against a real JIRA site has confirmed this direction.");
  has(between(CHAPTER, "## Publishing", "\n### How it works\n"), "In this chapter, a ticket is an Epic or a Story in JIRA.");
  has(CHAPTER, "a second Story for the same phase");
  assert.ok(!CHAPTER.includes("except when a stop tells you to"), "the sidecar's hand edits are named");
  for (const line of CHAPTER.split("\n").filter((l) => l.includes("JIRA_API_TOKEN"))) {
    assert.ok(line.includes("own terminal") && line.includes("never"), `JIRA_API_TOKEN is set in your own terminal: ${line}`);
  }
});

test("the guide's --title and {summary} rules are the code's", async () => {
  const second = between(CHAPTER, "\n### A second Epic\n", "\n### When the script stops\n");
  has(second, "`--title` without `--epic new` is a usage error when a current Epic exists");
  const stops = between(CHAPTER, "\n### When the script stops\n", "\n### Behind a proxy\n");
  has(stops, 'A value that is exactly `"{summary}"` becomes the summary of the ticket.');
  has(stops, "`{summary}` inside a longer text is sent as written.");
  has(specChapter(4, "The CLI"), 'A value that is exactly the string `"{summary}"` becomes the issue\'s summary; `{summary}` inside a longer string is sent as written.');
  let sent;
  const client = { post: async (_path, body) => { sent = body.fields; return { key: "SHOP-1", id: "1" }; } };
  await createApi(client, { project: "SHOP", linkType: "Blocks" })
    .createIssue({ typeId: "1", summary: "Shop", description: {}, labels: [], extra: { a: "{summary}", b: "Epic {summary}" } });
  assert.equal(sent.a, "Shop");
  assert.equal(sent.b, "Epic {summary}");
});

test("the guide's other cases name the flags and the proxy setting", () => {
  has(between(CHAPTER, "\n### A second Epic\n", "\n### When the script stops\n"), '--epic new --title "Order history"');
  has(between(CHAPTER, "\n### Behind a proxy\n", "\n### Upgrading from 0.17.0\n"), "NODE_USE_ENV_PROXY=1");
  for (const s of ["Reinstall the fourteen skills.", "a project that never runs `hsdd-jira` sees no change"]) has(UPGRADE, s);
  assert.ok(GUIDE.indexOf("\n### From 0.17.0 to 0.18.0\n") > GUIDE.indexOf("\n## Upgrading\n"), "the note is under Upgrading");
  assert.ok(GUIDE.indexOf("\n### From 0.17.0 to 0.18.0\n") < GUIDE.indexOf("\n### From 0.16.0 to 0.17.0\n"), "newest first");
});

test("every code the guide's stop table names is a code of the script", () => {
  const table = between(CHAPTER, "\n### When the script stops\n", "\n### Behind a proxy\n");
  const named = [...table.matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1]);
  assert.ok(named.length >= 15, `the table names ${named.length} codes`);
  for (const c of named) assert.ok(SOURCES.includes(`"${c}"`), c);
  const skill = read("skills/hsdd-jira/SKILL.md");
  for (const c of [...between(skill, "## When the script stops", "## Never").matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1])) {
    assert.ok(named.includes(c), `the guide names ${c}, as the skill does`);
  }
  for (const c of ["usage", "token", "missing-value", "write-failed", "http", "internal", "credentials-path"]) assert.ok(named.includes(c), c);
  const row = (code) => table.split("\n").find((l) => l.startsWith(`| \`${code}\` |`)) ?? "";
  for (const s of ["from every other Story", "a closed Story"]) has(row("duplicate-tickets"), s);
  for (const s of ["done", "dropped", "retired", "retro"]) has(row("closed-phase-ticket"), s);
  for (const s of ["a user name, a password, a query or a fragment", "loopback"]) has(row("base-url-invalid"), s);
  has(row("config-invalid"), "the wrong type");
  has(row("forbidden"), "JIRA's own text");
});

// ---------- the interactive guide ----------
test("the interactive guide lists hsdd-jira and counts fourteen skills", () => {
  for (const s of ["JIRA Cloud", "Epic", "Story", "when the file exists"]) assert.ok(SKILL_MAP_ROW.includes(s), s);
  assert.ok(between(GUIDE_JS, '  ["Run", [', "\n  ]],").includes('["hsdd-jira", '), "in the Run group");
  assert.ok(!/thirteen/i.test(GUIDE_JS), "no present count of thirteen is left");
  for (const s of ["The fourteen skills are enough for the vanilla method", "All fourteen skills, for Claude Code", 'title: "Fourteen skills, two ways in."']) {
    assert.ok(GUIDE_JS.includes(s), s);
  }
});

// ---------- the specification ----------
test("the specification is v0.18.0, has its ten chapters and names the fourteenth skill", () => {
  assert.ok(SPEC.includes("\n**Version:** 0.18.0\n"), "the version line");
  assert.deepEqual([...SPEC.matchAll(/^## (\d+)\. /gm)].map((m) => m[1]), ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
  has(SPEC, "`hsdd-jira` is the fourteenth skill.");
  has(specChapter(6, "Edits to Existing Skills"), "No existing skill, command or script changes.");
});

test("the specification names every code an operator can meet, and the --title rule", () => {
  const cli = specChapter(4, "The CLI");
  for (const c of ["token", "missing-value", "credentials-path", "write-failed", "internal", "http", "usage", "not-configured"]) assert.ok(cli.includes(`\`${c}\``), c);
  has(cli.split("\n").find((l) => l.startsWith("| 3 |")) ?? "", "`not-configured`");
  has(cli, "the output of exit code 3, `error[not-configured]`, adds one line for each missing value");
  const reconcile = between(cli, "\n### 4.7 Reconcile\n", "\n### 4.8 ");
  for (const s of ["retired", "retro", "`closed-phase-ticket`"]) has(reconcile.split("\n").find((l) => l.includes("closed-phase-ticket")) ?? "", s);
  const title = specChapter(3, "What Is Published").split("\n").find((l) => l.startsWith("| `--title TEXT` |")) ?? "";
  has(title, "a current Epic");
  assert.ok(!/one line each/.test(SPEC), "the output of exit code 3 has several lines");
});

test("the specification's CLI table gives each command its flags, and the script agrees", async () => {
  const cli = specChapter(4, "The CLI");
  for (const [cmd, flags] of Object.entries(FLAGS)) {
    const row = cli.split("\n").find((l) => l.startsWith(`| \`${cmd}\` |`)) ?? "";
    for (const f of flags) assert.ok(row.includes(`\`${f}`), `${cmd} ${f}`);
  }
  for (const code of ["| 0 |", "| 1 |", "| 2 |", "| 3 |"]) assert.ok(cli.includes(code), code);
  const silent = { log: () => {}, error: () => {} };
  for (const [cmd, other] of [["login", "--epic"], ["plan", "--dialog"], ["apply", "--project"]]) {
    const argv = [cmd, other, ...(other === "--dialog" ? [] : ["X"])];
    assert.equal(await main(argv, { out: silent, root: "/nonexistent", env: {} }), 2, argv.join(" "));
  }
});

test("every command line of the release text parses and uses only its command's flags", () => {
  const lines = [SPEC, CHAPTER, UPGRADE, ENTRY].flatMap(invocations);
  assert.ok(lines.length >= 8, `found ${lines.length} command lines`);
  for (const argv of lines) {
    const { cmd, opts, error } = parseArgs(argv);
    assert.equal(error, undefined, `${argv.join(" ")}: ${error}`);
    assert.ok(FLAGS[cmd], `${argv.join(" ")}: a known command`);
    for (const name of Object.keys(opts)) assert.ok(FLAGS[cmd].includes(`--${name}`), `${argv.join(" ")}: --${name}`);
  }
});

test("the evidence states the one live run, what it confirmed and what it has not", () => {
  const evidence = specChapter(8, "Evidence (informative)");
  for (const s of [
    "One run against a real JIRA Cloud project happened on 2026-12-16, with the code at `3777bdf`, and it passed.",
    `\`${LIVE_REPORT}\``,
    "Atlassian's published OpenAPI file",
    "It confirmed the direction of a Blocks link",
    "the acceptance before the release is merged",
  ]) has(evidence, s);
  has(evidence, "It covered the login by the dialog on macOS");
  const open = between(evidence, "Not yet confirmed on a real site:", "\nNo test runs behind a real proxy.");
  for (const s of [
    "interrupted", "a real terminal", "a 429 answer", "size limit", "display language", "the cleanup of the live suite",
    "upload order", "the token dialog on Linux", "Windows", "a summary of 255 characters", "an agent that has only the skill",
  ]) has(open, s);
  // The fix of the warning makes no JIRA call; only the fixes that do are tested against the fake alone.
  has(evidence, "The media type of an attachment (§3.6) and the timeout of an upload (§4.9) are tested against the fake only.");
  assert.ok(existsSync(join(ROOT, LIVE_REPORT)), "the report exists");
  has(SPEC.slice(0, SPEC.indexOf("\n---\n")), "One run against a real JIRA Cloud project passed on 2026-12-16 (chapter 8).");
  for (const s of ["one run against a real JIRA Cloud project, which passed", LIVE_REPORT, "an earlier build of this release, before its last small fixes"]) {
    has(between(CHAPTER, "\n### Upgrading from 0.17.0\n", null), s);
    has(UPGRADE, s);
  }
  for (const [name, text] of Object.entries({ SPEC, ENTRY, CHAPTER, UPGRADE })) {
    assert.ok(!/No run against a live JIRA site has happened|not yet been checked on a live site/.test(text), `${name} says no live run happened`);
    assert.ok(!/acceptance (has )?passed|release (is|was|has been) accepted/i.test(text), `${name} claims the acceptance`);
  }
});

test("the documents state the upload timeout, the media type, the sections without a phase number and a context file that changes during apply", () => {
  const cli = specChapter(4, "The CLI");
  has(cli, "Every request has a timeout of 60 seconds, and an upload one of 300 seconds.");
  has(cli, "a repeated page token, and a search that has not ended after 100 pages, are the error `http`");
  const published = specChapter(3, "What Is Published");
  has(published, "is not a phase section and gives no warning");
  has(published, "a section whose title holds a digit but cannot be read as a phase, and a row of the summary table that has no readable section");
  has(published, "`text/markdown; charset=utf-8`");
  has(published, "changed while `apply` ran");
  const stops = between(CHAPTER, "\n### When the script stops\n", "\n### Behind a proxy\n");
  has(stops.split("\n").find((l) => l.startsWith("| `unreachable` |")) ?? "", "300 seconds for an upload");
  has(stops.split("\n").find((l) => l.startsWith("| `apply-failed` |")) ?? "", "a context file changed while `apply` ran");
  const unparsed = stops.split("\n").find((l) => l.startsWith("| `unparsed` |")) ?? "";
  for (const s of ["a section whose title has a digit could not be read as a phase", "a row of the summary table has no section that can be read"]) has(unparsed, s);
  const skill = read("skills/hsdd-jira/SKILL.md");
  has(skill.split("\n").find((l) => l.startsWith("| `unreachable` |")) ?? "", "300 for an upload");
});

test("no added text holds an em dash or the banned phrase", () => {
  const added = {
    "the specification": SPEC,
    "the README's skill set": README_SET,
    "the README's documents line": README_SPEC,
    "the changelog entry": ENTRY,
    "the guide's chapter": CHAPTER,
    "the upgrade note": UPGRADE,
    "the skill-map row": SKILL_MAP_ROW,
  };
  for (const [name, text] of Object.entries(added)) {
    assert.ok(text.length > 0, `${name} is present`);
    assert.ok(!text.includes(EM_DASH), name);
    assert.ok(!/load-bearing/i.test(text), name);
    for (const phrase of ["is set back", "catches up"]) assert.ok(!text.includes(phrase), `${name}: ${phrase}`);
  }
  assert.ok(!/--epic KEY`[^.]*never edits it/.test(ENTRY), "the changelog does not say that --epic KEY never edits the Epic");
});
