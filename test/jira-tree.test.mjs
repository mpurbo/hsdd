import { test } from "node:test";
import assert from "node:assert/strict";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readTree, isSignedDoc, droppedIds } from "../skills/hsdd-jira/scripts/lib/tree.mjs";
import { MAX_ATTACHMENT } from "../skills/hsdd-jira/scripts/lib/desired.mjs";
import { parseVerificationDoc, droppedPhaseIds } from "../skills/hsdd-seal/scripts/lib/scan.mjs";
import { jiraTree, write } from "./helpers/jira-fixture.mjs";
import { sealTree } from "./helpers/seal-fixture.mjs";

const stateOf = (t, id) => t.phases.find((p) => p.id === id).state;
const edit = (root, rel, fn) => write(root, rel, fn(readFileSync(join(root, rel), "utf8")));

test("states", () => {
  const t = readTree(jiraTree());
  assert.deepEqual(Object.fromEntries(t.phases.map((p) => [p.id, p.state])), {
    "shop.api.1": "open", "shop.api.2": "open", "shop.api.3": "dropped",
    "shop.api.4": "done", "shop.web.1": "retro", "shop.web.2": "open" });
  assert.equal(t.root.id, "shop"); assert.equal(t.root.name, "Shop"); assert.equal(t.method, "vanilla");
});

test("the context file is the method's derivative, then the generic one, then none", () => {
  const t = readTree(jiraTree());
  const ctx = (id) => t.phases.find((p) => p.id === id).context;
  assert.equal(ctx("shop.api.2").path, "hsdd-context/vanilla/shop.api.2.md");
  assert.equal(ctx("shop.web.2").path, "hsdd-context/shop.web.2.md");
  assert.equal(ctx("shop.api.1"), null);
  assert.match(ctx("shop.api.2").digest, /^[0-9a-f]{64}$/);
  assert.equal(ctx("shop.web.2").size, readFileSync(join(jiraTree(), "hsdd-context/shop.web.2.md")).length);
});

test("method openspec picks the generic file even when the method directory exists", () => {
  const root = jiraTree({ method: "openspec" });
  write(root, "hsdd-context/openspec/shop.api.2.md", "derivative\n");
  const t = readTree(root);
  assert.equal(t.method, "openspec");
  assert.equal(t.phases.find((p) => p.id === "shop.api.2").context.path, "hsdd-context/shop.api.2.md");
});

test("a plan file is never the context file", () => {
  const root = jiraTree();
  write(root, "hsdd-context/shop.api.1.plan.md", "plan\n");
  assert.equal(readTree(root).phases.find((p) => p.id === "shop.api.1").context, null);
});

test("the contextDir option is honored", () => {
  const root = jiraTree();
  write(root, "ctx/vanilla/shop.api.1.md", "x\n");
  const t = readTree(root, { contextDir: "ctx" });
  assert.equal(t.phases.find((p) => p.id === "shop.api.1").context.path, "ctx/vanilla/shop.api.1.md");
  assert.equal(t.phases.find((p) => p.id === "shop.api.2").context, null);
});

test("the phase fields come through from the extractor", () => {
  const t = readTree(jiraTree());
  const p = t.phases.find((x) => x.id === "shop.api.2");
  assert.deepEqual(p.produces, ["order-api@v1"]);
  assert.deepEqual(p.governedBy, ["ADR-001"]);
  assert.deepEqual(p.dependsOn, ["shop.api.1"]);
  assert.equal(p.sourceFile, "hsdd/spec/shop.api.md");
  const w = t.phases.find((x) => x.id === "shop.web.2");
  assert.deepEqual(w.dependsOn, ["shop.web.1", "shop.api.2"]);
  assert.deepEqual(w.contingentOn, ["OQ1"]);
  assert.deepEqual(t.nodeIds.sort(), ["shop", "shop.api", "shop.web"]);
  assert.deepEqual(t.warnings, []);
});

test("a phase gate that says node default is the node's default gate", () => {
  const t = readTree(jiraTree());
  assert.equal(t.phases.find((p) => p.id === "shop.api.1").gate, "npm test");
  assert.equal(t.phases.find((p) => p.id === "shop.web.1").gate, "npm run check");
});

test("a phase in a retired node is retired", () => {
  const root = jiraTree();
  edit(root, "hsdd/spec/shop.web.md", (s) => s.replace("- **Kind:** leaf-parent\n", "- **Kind:** leaf-parent\n- **Status:** retired\n"));
  const t = readTree(root);
  assert.equal(stateOf(t, "shop.web.1"), "retired");
  assert.equal(stateOf(t, "shop.web.2"), "retired");
  assert.equal(stateOf(t, "shop.api.1"), "open");
});

test("a signed doc on a retro phase makes it done", () => {
  const root = jiraTree();
  write(root, "hsdd/verify/shop.web.1.verification.md", "# V\n\n## Sign-off\n- **Reviewer / date:** Dewi, 2026-12-03\n");
  assert.equal(stateOf(readTree(root), "shop.web.1"), "done");
});

test("a reviewer of {name}, {date} or none is not signed", () => {
  for (const reviewer of ["{name}, {date}", "none", ""]) {
    const root = jiraTree();
    write(root, "hsdd/verify/shop.api.1.verification.md", `# V\n\n## Sign-off\n- **Reviewer / date:** ${reviewer}\n`);
    assert.equal(stateOf(readTree(root), "shop.api.1"), "open", `reviewer "${reviewer}"`);
  }
});

test("no hsdd/spec throws no-tree", () => {
  const root = mkdtempSync(join(tmpdir(), "hsdd-jira-empty-"));
  assert.throws(() => readTree(root), (e) => e.code === "no-tree");
});

test("an unparsed tier gives one warning that names the file and line", () => {
  const root = jiraTree();
  edit(root, "hsdd/spec/shop.api.md", (s) => s
    .replace("- **Review tier:** gate-only\n- **Dependencies:** none\n", "- **Review tier:** sometimes\n- **Dependencies:** none\n")
    .replace("| Order types and store | gate-only |", "| Order types and store | sometimes |"));
  const t = readTree(root);
  const ws = t.warnings.filter((w) => /review tier left out/.test(w.message));
  assert.equal(ws.length, 1);
  assert.equal(ws[0].code, "unparsed");
  assert.match(ws[0].message, /hsdd\/spec\/shop\.api\.md:\d+/);
  assert.equal(t.phases.find((p) => p.id === "shop.api.1").tier, null);
});

test("an unparsed dependsOn says dependencies not linked", () => {
  const root = jiraTree();
  edit(root, "hsdd/spec/shop.api.md", (s) => s.replace("| shop.api.1 |\n| shop.api.3", "| nowhere.9 |\n| shop.api.3"));
  const t = readTree(root);
  const ws = t.warnings.filter((w) => /dependencies not linked/.test(w.message));
  assert.equal(ws.length, 1);
  assert.match(ws[0].message, /hsdd\/spec\/shop\.api\.md:\d+/);
});

test("a phase section that cannot be read says phase not published", () => {
  const root = jiraTree();
  // A dash where the colon belongs: the heading holds the phase number, so it is a phase section.
  edit(root, "hsdd/spec/shop.api.md", (s) => s.replace("### shop.api.4: Order audit", "### shop.api.4 - Order audit"));
  const t = readTree(root);
  const ws = t.warnings.filter((w) => w.code === "unparsed" && /phase not published/.test(w.message));
  assert.equal(ws.length, 1, JSON.stringify(t.warnings));
  assert.match(ws[0].message, /hsdd\/spec\/shop\.api\.md:\d+: the phase section "shop\.api\.4 - Order audit"/);
});

test("a section under the Phase Plan whose title holds no digit, such as Decisions, is not a phase section and gives no warning", () => {
  const root = jiraTree();
  const plain = jiraTree();
  try {
    edit(root, "hsdd/spec/shop.api.md", (s) => `${s}
### Decisions

- Orders stay in memory until the export phase.
- The audit trail is append-only.
`);
    const t = readTree(root);
    assert.deepEqual(t.warnings, []);
    assert.deepEqual(t.phases.map((p) => p.id), readTree(plain).phases.map((p) => p.id));
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(plain, { recursive: true, force: true });
  }
});

test("the meeting-rooms tutorial tree, whose node specs carry a Decisions section, reads with no warning", () => {
  const template = fileURLToPath(new URL("../docs/tutorial/meeting-rooms/template", import.meta.url));
  const t = readTree(template);
  assert.ok(t.phases.length > 0);
  assert.deepEqual(t.warnings, []);
});

// ---------- a row of the summary table with no readable section ----------

const ROW_4 = "| shop.api.4 | Order audit | spot-check | ~3 files, <= 3 tasks | shop.api.1 |\n";
const tableOnlyWarnings = (t) => t.warnings.filter((w) => w.code === "unparsed" && /in the summary table/.test(w.message));

test("a row of the summary table with no section warns that its phase is not published", () => {
  const root = jiraTree();
  try {
    edit(root, "hsdd/spec/shop.api.md", (s) => s.replace(ROW_4, `${ROW_4}| shop.api.5 | Order refunds | gate-only | ~2 files, <= 2 tasks | shop.api.2 |\n`));
    const row = readFileSync(join(root, "hsdd/spec/shop.api.md"), "utf8").split("\n").findIndex((l) => l.startsWith("| shop.api.5 |")) + 1;
    const t = readTree(root);
    assert.deepEqual(t.warnings, tableOnlyWarnings(t), JSON.stringify(t.warnings));
    assert.equal(t.warnings.length, 1);
    assert.equal(t.warnings[0].message,
      `hsdd/spec/shop.api.md:${row}: the phase shop.api.5 is in the summary table, but no section of it can be read; phase not published`);
    assert.ok(!t.phases.some((p) => p.id === "shop.api.5"));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("a phase heading without a digit, whose row is in the summary table, warns through its row", () => {
  const root = jiraTree();
  try {
    edit(root, "hsdd/spec/shop.api.md", (s) => s.replace("### shop.api.4: Order audit", "### Fourth: Order audit"));
    const t = readTree(root);
    const ws = tableOnlyWarnings(t);
    assert.equal(t.warnings.length, 1, JSON.stringify(t.warnings));
    assert.equal(ws.length, 1);
    assert.match(ws[0].message, /^hsdd\/spec\/shop\.api\.md:\d+: the phase shop\.api\.4 is in the summary table, .*; phase not published$/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("every tutorial tree reads with no warning, so none has a row of its summary table without a section", () => {
  const tutorials = fileURLToPath(new URL("../docs/tutorial", import.meta.url));
  const dirs = (dir) => readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(dir, e.name));
  const trees = dirs(tutorials).flatMap(dirs).filter((d) => existsSync(join(d, "hsdd", "spec")));
  assert.equal(trees.length, 5, trees.join(", "));
  for (const tree of trees) {
    const t = readTree(tree);
    assert.ok(t.phases.length > 0, tree);
    assert.deepEqual(t.warnings, [], tree);
  }
});

test("isSignedDoc and droppedIds agree with hsdd-seal on the seal fixture", () => {
  const { root } = sealTree();
  const files = (dir) => readdirSync(join(root, dir)).map((f) => `${dir}/${f}`);
  const specs = files("hsdd/spec").filter((f) => f.endsWith(".md"));
  const phaseIds = ["acme.api.1", "acme.api.2", "acme.api.3", "acme.api.4", "acme.web.1", "acme.web.2", "acme.web.3", "acme.legacy.1"];
  const verifies = files("hsdd/verify");
  assert.ok(verifies.length >= 3 && specs.length >= 3);
  for (const f of verifies) {
    const text = readFileSync(join(root, f), "utf8");
    assert.equal(isSignedDoc(text), parseVerificationDoc(text).signed, f);
  }
  assert.ok(verifies.some((f) => isSignedDoc(readFileSync(join(root, f), "utf8"))));
  assert.ok(verifies.some((f) => !isSignedDoc(readFileSync(join(root, f), "utf8"))));
  for (const f of specs) {
    const text = readFileSync(join(root, f), "utf8");
    assert.deepEqual(droppedIds(text, phaseIds), droppedPhaseIds(text, phaseIds), f);
  }
  const dropped = "### acme.api.1: A\n\n- **Status:** dropped (2026-12-01, cut)\n- **Scope:** x\n\n### acme.api.2: B\n\n- **Scope:** y\n";
  assert.deepEqual(droppedIds(dropped, phaseIds), ["acme.api.1"]);
  assert.deepEqual(droppedPhaseIds(dropped, phaseIds), ["acme.api.1"]);
});

// ---------- context files that are refused ----------

const phaseIn = (t, id) => t.phases.find((p) => p.id === id);
const outsideFile = () => {
  const dir = mkdtempSync(join(tmpdir(), "hsdd-jira-outside-"));
  writeFileSync(join(dir, "secret.md"), "outside the repository\n");
  return { dir, file: join(dir, "secret.md") };
};

test("a context file that is a symbolic link to a file outside the repository is refused", () => {
  const root = jiraTree();
  const outside = outsideFile();
  try {
    symlinkSync(outside.file, join(root, "hsdd-context/shop.api.1.md"));
    const p = phaseIn(readTree(root), "shop.api.1");
    assert.equal(p.context, null);
    assert.deepEqual(p.contextRefused, { path: "hsdd-context/shop.api.1.md", why: "a symbolic link" });
  } finally { rmSync(outside.dir, { recursive: true, force: true }); }
});

test("a context file that is a symbolic link to a file inside the repository is refused too: only a regular file is attached", () => {
  const root = jiraTree();
  write(root, "notes/inside.md", "inside\n");
  symlinkSync(join(root, "notes/inside.md"), join(root, "hsdd-context/shop.api.1.md"));
  const p = phaseIn(readTree(root), "shop.api.1");
  assert.equal(p.context, null);
  assert.deepEqual(p.contextRefused, { path: "hsdd-context/shop.api.1.md", why: "a symbolic link" });
  // The first candidate decides: a refused derivative does not fall back to the generic file.
  rmSync(join(root, "hsdd-context/vanilla/shop.api.2.md"));
  symlinkSync(join(root, "notes/inside.md"), join(root, "hsdd-context/vanilla/shop.api.2.md"));
  const q = phaseIn(readTree(root), "shop.api.2");
  assert.equal(q.context, null);
  assert.equal(q.contextRefused.path, "hsdd-context/vanilla/shop.api.2.md");
});

test("a context path that is a directory is refused as not a regular file", () => {
  const root = jiraTree();
  mkdirSync(join(root, "hsdd-context/shop.api.1.md"));
  const p = phaseIn(readTree(root), "shop.api.1");
  assert.equal(p.context, null);
  assert.deepEqual(p.contextRefused, { path: "hsdd-context/shop.api.1.md", why: "not a regular file" });
});

test("a regular file reached through a linked directory outside the repository is refused as outside the repository", () => {
  const root = jiraTree();
  const outside = outsideFile();
  try {
    writeFileSync(join(outside.dir, "shop.api.1.md"), "outside\n");
    symlinkSync(outside.dir, join(root, "ctx"), "dir");
    const p = phaseIn(readTree(root, { contextDir: "ctx" }), "shop.api.1");
    assert.equal(p.context, null);
    assert.deepEqual(p.contextRefused, { path: "ctx/shop.api.1.md", why: "outside the repository" });
  } finally { rmSync(outside.dir, { recursive: true, force: true }); }
});

test("a regular context file inside the repository has no refusal", () => {
  const t = readTree(jiraTree());
  assert.equal(phaseIn(t, "shop.api.2").contextRefused, null);
  assert.equal(phaseIn(t, "shop.api.1").contextRefused, null);
});

test("a context file over the attachment limit is measured and never read", () => {
  const root = jiraTree();
  const path = join(root, "hsdd-context/shop.web.2.md");
  truncateSync(path, MAX_ATTACHMENT + 1);
  // Unreadable: a read would throw, so the tree proves the file was only measured.
  chmodSync(path, 0o000);
  try {
    const p = phaseIn(readTree(root), "shop.web.2");
    assert.deepEqual(p.context, { path: "hsdd-context/shop.web.2.md", size: MAX_ATTACHMENT + 1, digest: null });
    assert.equal(p.contextRefused, null);
  } finally { chmodSync(path, 0o600); }
});
