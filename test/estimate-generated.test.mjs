import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, cpSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { main } from "../skills/hsdd-summary/scripts/summary.mjs";
import { readTree } from "../skills/hsdd-seal/scripts/lib/scan.mjs";
import { walk } from "../skills/hsdd-adopt/scripts/walk.mjs";

const PLANNED = fileURLToPath(new URL("./fixtures/auto/tree/06-planned", import.meta.url));

function withEstimate() {
  const root = mkdtempSync(join(tmpdir(), "hsdd-gen-"));
  cpSync(PLANNED, root, { recursive: true });
  mkdirSync(join(root, "src"), { recursive: true });
  writeFileSync(join(root, "src/app.js"), "export {};\n");
  const log = console.log;
  console.log = () => {};
  try {
    assert.equal(main(["estimate"], root), 0);
  } finally {
    console.log = log;
  }
  return root;
}

test("hsdd-seal does not read the estimate file", () => {
  const root = withEstimate();
  assert.ok(!JSON.stringify(readTree(root)).includes("estimate.md"));
});

test("hsdd-adopt's walk does not list the estimate file", () => {
  const root = withEstimate();
  assert.deepEqual(walk(root), ["src/app.js"]);
});
