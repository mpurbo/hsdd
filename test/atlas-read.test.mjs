import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { atlasRepo, dropRepo, STATE } from "./helpers/atlas-fixture.mjs";
import { AtlasError, mainBranch, readInput, resolveMainRef } from "../skills/hsdd-checkpoint/scripts/lib/read.mjs";

const TREE = fileURLToPath(new URL("./fixtures/tree", import.meta.url));
const DATE = "2026-10-02";

// Writes to a test repository go through git with its own identity and no
// global or system configuration, as in the helper.
const git = (cwd, ...args) =>
  execFileSync(
    "git",
    ["-c", "user.name=test", "-c", "user.email=test@example.invalid",
      "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args],
    { cwd, encoding: "utf8", env: { PATH: process.env.PATH, HOME: tmpdir(), GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" } },
  ).trim();

const put = (root, rel, content) => {
  const full = join(root, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
};

// A fixture repository that is removed when the test ends.
const repo = (t, opts) => {
  const r = atlasRepo(opts);
  t.after(() => dropRepo(r));
  return r;
};

const tempDir = (t, prefix) => {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("evidence of the fixture state", (t) => {
  const { root, top } = repo(t, STATE);
  const i = readInput(root, { date: DATE });
  assert.deepEqual([...i.evidence.onMain].sort(), ["acme.api.1", "acme.api.2", "acme.web.console.1"]);
  assert.deepEqual([...i.evidence.offMain], []);
  assert.deepEqual([...i.evidence.started], ["acme.web.console.2"]);
  assert.deepEqual([...i.evidence.dropped], []);
  assert.deepEqual([...i.evidence.resolvedOq], ["OQ2"]);
  assert.equal(i.name, "Acme Platform");
  assert.equal(i.date, DATE);
  assert.equal(i.model.project.root, "acme");
  assert.equal(i.baselines.length, 2);
  assert.match(i.baselines[0], new RegExp(`^\`${esc(basename(top))}@[0-9a-f]{7,}\` \\(branch \`main\`\\)$`));
  assert.match(i.baselines.at(-1), /^main branch: `main@[0-9a-f]{7,}`$/);
});

test("each unparsed entry of the plan model is a warning", (t) => {
  const { root } = repo(t, STATE);
  const i = readInput(root, { date: DATE });
  assert.equal(i.warnings.length, i.model.unparsed.length);
  assert.match(i.warnings[0], /^hsdd\/spec\/acme\.web\.console\.md:\d+: review tier "medium" is not/);
});

test("a verification document on a branch only is off main", (t) => {
  const { root } = repo(t, { onMain: ["acme.api.1"], offMain: ["acme.api.2"] });
  const i = readInput(root, { date: DATE });
  assert.deepEqual([...i.evidence.onMain], ["acme.api.1"]);
  assert.deepEqual([...i.evidence.offMain], ["acme.api.2"]);
  assert.match(i.baselines[0], /\(branch `work`\)$/);
});

test("origin/main is read when there is no local main, on a detached HEAD", (t) => {
  const { root } = repo(t, { ...STATE, originOnly: true });
  const i = readInput(root, { date: DATE });
  assert.equal(i.evidence.onMain.size, 3);
  assert.match(i.baselines.at(-1), /^main branch: `origin\/main@/);
  assert.match(i.baselines[0], /\(detached\)$/);
});

test("origin/main wins over a local main that is behind", (t) => {
  const { root, top } = repo(t, STATE);
  git(top, "update-ref", "refs/remotes/origin/main", "main");
  git(top, "checkout", "-q", "--detach");
  git(top, "update-ref", "refs/heads/main", "main~1");
  const i = readInput(root, { date: DATE });
  assert.equal(i.evidence.onMain.size, 3);
  assert.equal(i.evidence.offMain.size, 0);
  assert.match(i.baselines.at(-1), /^main branch: `origin\/main@/);
  // The local main holds the tree only: read in its place, every document is off main.
  const local = readInput(root, { date: DATE, mainRef: "main" });
  assert.equal(local.evidence.onMain.size, 0);
  assert.equal(local.evidence.offMain.size, 3);
  assert.match(local.baselines.at(-1), /^main branch: `main@/);
});

test("the conventions' Main line names the branch", (t) => {
  assert.equal(mainBranch("# Conventions\n\n## Main line\n**Main line:** trunk\n\nThe spec repo's branch.\n"), "trunk");
  assert.equal(mainBranch("- **Main line:** `develop`\n"), "develop");
  assert.equal(mainBranch("# Conventions\n\nNo such line.\n"), "main");
  assert.equal(mainBranch(""), "main");
  const { root, top } = repo(t, STATE);
  git(top, "branch", "-q", "trunk", "main~1");
  appendFileSync(join(root, "hsdd/conventions.md"), "\n## Main line\n**Main line:** trunk\n");
  const i = readInput(root, { date: DATE });
  assert.equal(i.evidence.onMain.size, 0);
  assert.match(i.baselines.at(-1), /^main branch: `trunk@/);
});

test("the main branch that is not a commit is named in the error", (t) => {
  const { root } = repo(t, STATE);
  assert.throws(
    () => resolveMainRef(join(root, "hsdd"), "trunk"),
    (e) => e instanceof AtlasError && /^main branch not found: neither origin\/trunk nor trunk is a commit in .*hsdd$/.test(e.message),
  );
  assert.deepEqual(Object.keys(resolveMainRef(join(root, "hsdd"), "main")), ["ref", "sha"]);
});

test("the project may sit below the top level of its repository", (t) => {
  const { root, top } = repo(t, { ...STATE, subdir: "services/acme" });
  const i = readInput(root, { date: DATE });
  assert.equal(i.evidence.onMain.size, 3);
  assert.deepEqual([...i.evidence.started], ["acme.web.console.2"]);
  assert.match(i.baselines[0], new RegExp(`^\`${esc(basename(top))}@`));
});

test("errors", (t) => {
  const { root } = repo(t, STATE);
  assert.throws(() => readInput(root, { date: DATE, repos: [join(root, "nope")] }), /--repo .*nope: not a directory/);
  assert.throws(() => readInput(root, { date: DATE, mainRef: "release/9" }), AtlasError);
  assert.throws(() => readInput(tempDir(t, "atlas-"), { date: DATE }), /no root spec found under hsdd\/spec\//);
  const noRoot = tempDir(t, "atlas-");
  mkdirSync(join(noRoot, "hsdd/spec"), { recursive: true });
  assert.throws(() => readInput(noRoot, { date: DATE }), (e) => e instanceof AtlasError && /no root spec found/.test(e.message));
  assert.throws(() => readInput(root, { date: DATE, repos: [tempDir(t, "atlas-plain-")] }), (e) => e instanceof AtlasError && /not a git repository/.test(e.message));
});

test("a dropped phase and a second repository's context file", (t) => {
  const { root } = repo(t, STATE);
  const second = repo(t, {});
  // acme.web.console.3 is the last section of its file, and its heading uses the short form.
  appendFileSync(join(root, "hsdd/spec/acme.web.console.md"), "- **Status:** dropped (2026-10-01, the list is enough)\n");
  put(second.root, "hsdd-context/acme.api.3.md", "# Context for acme.api.3\n");
  const i = readInput(root, { date: DATE, repos: [second.root] });
  assert.deepEqual([...i.evidence.dropped], ["acme.web.console.3"]);
  assert.deepEqual([...i.evidence.started], ["acme.api.3", "acme.web.console.2"]);
  assert.equal(i.baselines.length, 3);
  assert.match(i.baselines[1], new RegExp(`^\`${esc(basename(second.top))}@[0-9a-f]{7,}\` \\(branch \`main\`\\)$`));
});

// The rule for openspec/changes/ is the one of hsdd-seal's scan: a change
// directory names a phase when its name holds the full phase id, dotted or
// with each dot as a dash, and not as the start of a longer id.
test("an OpenSpec change names its phase by the full id, dotted or dashed, and an archived one is not started work", (t) => {
  const { root } = repo(t, {});
  for (const dir of ["2026-10-01-acme-api-1-types", "acme.web.console.3", "acme-api-21", "archive/2026-09-01-acme-api-2"]) {
    mkdirSync(join(root, "openspec/changes", dir), { recursive: true });
  }
  put(root, "openspec/changes/acme-web-console-2.md", "a file, not a change\n");
  put(root, "hsdd-context/superpowers/acme.web.console.1.md", "# Superpowers context\n");
  put(root, "hsdd-context/vanilla/acme.api.3.plan.md", "# A plan file alone\n");
  const i = readInput(root, { date: DATE });
  assert.deepEqual([...i.evidence.started], ["acme.api.1", "acme.web.console.1", "acme.web.console.3"]);
});

test("a spec repository mounted at hsdd/ gives the main branch and its own baseline", (t) => {
  const spec = tempDir(t, "atlas-spec-");
  cpSync(join(TREE, "hsdd"), spec, { recursive: true });
  put(spec, "verify/acme.api.1.verification.md", "# Verification: acme.api.1\n");
  git(spec, "init", "-q", "-b", "main");
  git(spec, "add", "-A");
  git(spec, "commit", "-q", "-m", "spec");
  const impl = tempDir(t, "atlas-impl-");
  git(impl, "init", "-q", "-b", "main");
  git(impl, "-c", "protocol.file.allow=always", "submodule", "add", "-q", spec, "hsdd");
  git(impl, "commit", "-q", "-m", "mount the spec repository");
  const i = readInput(impl, { date: DATE });
  assert.deepEqual([...i.evidence.onMain], ["acme.api.1"]);
  assert.equal(i.baselines.length, 3);
  assert.match(i.baselines[0], new RegExp(`^\`${esc(basename(impl))}@[0-9a-f]{7,}\` \\(branch \`main\`\\)$`));
  assert.match(i.baselines[1], /^`hsdd@[0-9a-f]{7,}` \(branch `main`\)$/);
  const [, sha] = /^main branch: `origin\/main@([0-9a-f]{7,})`$/.exec(i.baselines[2]);
  assert.ok(git(spec, "rev-parse", "HEAD").startsWith(sha));
});
