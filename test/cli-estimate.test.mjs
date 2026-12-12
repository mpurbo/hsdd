import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, cpSync, readFileSync, writeFileSync, appendFileSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { main } from "../skills/hsdd-summary/scripts/summary.mjs";

const PLANNED = fileURLToPath(new URL("./fixtures/auto/tree/06-planned", import.meta.url));
const TREE = fileURLToPath(new URL("./fixtures/tree", import.meta.url));

function run(root, ...argv) {
  const lines = [];
  const log = console.log;
  console.log = (...a) => lines.push(a.join(" "));
  try {
    return { code: main(argv, root), out: lines.join("\n") };
  } catch (e) {
    return { code: 1, out: lines.join("\n"), error: e.message };
  } finally {
    console.log = log;
  }
}

function project(from = PLANNED) {
  const root = mkdtempSync(join(tmpdir(), "hsdd-est-"));
  cpSync(from, root, { recursive: true });
  return root;
}

function files(dir, base = dir) {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? files(join(dir, e.name), base) : [join(dir, e.name).slice(base.length)]))
    .sort();
}

const OUT = "hsdd/summary/estimate.md";

test("estimate writes the file and nothing else", () => {
  const root = project();
  const before = files(root);
  const r = run(root, "estimate");
  assert.equal(r.code, 0, r.error ?? r.out);
  assert.deepEqual(files(root), [...before, `/${OUT}`].sort());
  assert.match(readFileSync(join(root, OUT), "utf8"), /\| `shop\.api` \| 2 \|/);
});

test("a verification doc makes its phase shipped", () => {
  const root = project();
  mkdirSync(join(root, "hsdd/verify"), { recursive: true });
  writeFileSync(join(root, "hsdd/verify/shop.api.1.verification.md"), "# verified\n");
  run(root, "estimate");
  assert.match(readFileSync(join(root, OUT), "utf8"), /\| 4 \| 1 \| 3 \|/);
});

test("--rate adds mandays", () => {
  const root = project();
  run(root, "estimate", "--rate", "2");
  assert.match(readFileSync(join(root, OUT), "utf8"), /is 2 mandays/);
});

test("a rate that is not a positive number is refused and writes nothing", () => {
  for (const bad of ["0", "abc", "-1"]) {
    const root = project();
    const r = run(root, "estimate", "--rate", bad);
    assert.notEqual(r.code, 0);
    assert.match(r.error ?? "", /--rate/);
    assert.equal(existsSync(join(root, OUT)), false);
  }
});

test("a tree with unparsed entries is refused and writes nothing", () => {
  const root = project(TREE);
  const r = run(root, "estimate");
  assert.equal(r.code, 1);
  assert.match(r.out, /unparsed/);
  assert.equal(existsSync(join(root, OUT)), false);
});

test("a project without hsdd/spec is refused", () => {
  const root = mkdtempSync(join(tmpdir(), "hsdd-est-"));
  const r = run(root, "estimate");
  assert.notEqual(r.code, 0);
  assert.match(r.error ?? "", /hsdd\/spec/);
});

test("a leaf-parent without a plan is listed as not counted", () => {
  const root = project();
  const p = join(root, "hsdd/spec/shop.web.app.md");
  const text = readFileSync(p, "utf8");
  writeFileSync(p, text.slice(0, text.indexOf("## Phase Plan")));
  const r = run(root, "estimate");
  assert.equal(r.code, 0, r.error ?? r.out);
  const out = readFileSync(join(root, OUT), "utf8");
  assert.match(out, /\| 2 \| 0 \| 2 \|/);
  assert.match(out, /## Not counted[\s\S]*`shop\.web\.app`/);
});

test("-o must be an .md file under hsdd/summary", () => {
  const root = project();
  assert.equal(run(root, "estimate", "-o", "hsdd/summary/x.md").code, 0);
  assert.ok(existsSync(join(root, "hsdd/summary/x.md")));
  for (const bad of ["docs/x.md", "hsdd/summary/x.html"]) {
    assert.notEqual(run(root, "estimate", "-o", bad).code, 0);
  }
  assert.equal(existsSync(join(root, "docs/x.md")), false);
});

test("check reports the estimate fresh, then stale after a spec edit or a new verification doc", () => {
  const root = project();
  run(root, "estimate");
  assert.match(run(root, "check").out, /estimate\.md: fresh/);
  appendFileSync(join(root, "hsdd/spec/shop.api.md"), "\nA changed line.\n");
  const stale = run(root, "check").out;
  assert.match(stale, /estimate\.md: stale/);
  assert.match(stale, /hsdd\/spec\/shop\.api\.md/);
  run(root, "estimate");
  mkdirSync(join(root, "hsdd/verify"), { recursive: true });
  writeFileSync(join(root, "hsdd/verify/shop.api.1.verification.md"), "# verified\n");
  const added = run(root, "check").out;
  assert.match(added, /estimate\.md: stale/);
  assert.match(added, /hsdd\/verify\/shop\.api\.1\.verification\.md/);
});

test("check says so when the estimate has no readable stamp", () => {
  const root = project();
  mkdirSync(join(root, "hsdd/summary"), { recursive: true });
  writeFileSync(join(root, OUT), "# Effort estimate\n");
  assert.match(run(root, "check").out, /estimate\.md: no readable stamp/);
});

test("a Decisions subsection inside a phase plan does not block the estimate", () => {
  const root = project(fileURLToPath(new URL("../docs/tutorial/meeting-rooms/execute", import.meta.url)));
  const r = run(root, "estimate");
  assert.equal(r.code, 0, r.error ?? r.out);
  assert.match(readFileSync(join(root, OUT), "utf8"), /## Sections not read as phases[\s\S]*Decisions/);
});

test("a child row with no spec file is listed as not counted", () => {
  const root = project();
  appendFileSync(join(root, "hsdd/spec/shop.api.md"), "\n## Child nodes\n\n| Node | Kind |\n|---|---|\n| shop.api.ghost | leaf-parent |\n");
  const r = run(root, "estimate");
  assert.equal(r.code, 0, r.error ?? r.out);
  assert.match(readFileSync(join(root, OUT), "utf8"), /## Not counted[\s\S]*`shop\.api\.ghost`/);
});

test("a phase left in the summary table only is listed as not counted", () => {
  const root = project();
  const p = join(root, "hsdd/spec/shop.api.md");
  const text = readFileSync(p, "utf8");
  const at = text.indexOf("### shop.api.2");
  const next = text.indexOf("\n## ", at);
  writeFileSync(p, text.slice(0, at) + (next === -1 ? "" : text.slice(next + 1)));
  const r = run(root, "estimate");
  assert.equal(r.code, 0, r.error ?? r.out);
  const out = readFileSync(join(root, OUT), "utf8");
  assert.match(out, /\| 3 \| 0 \| 3 \|/);
  assert.match(out, /## Not counted[\s\S]*`shop\.api\.2`/);
});
