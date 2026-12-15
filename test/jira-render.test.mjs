import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyJson, renderWarnings, notConfiguredJson, planJson, renderApply, renderNotConfigured, renderPlan,
} from "../skills/hsdd-jira/scripts/lib/render.mjs";

const conn = { baseUrl: "https://x.atlassian.net", project: "ABC" };
const base = {
  sidecar: {}, epic: { key: null, summary: "Shop", create: true, reused: false, given: false },
  actions: [
    { kind: "create-epic", summary: "Shop" },
    { kind: "create-story", phase: "shop.api.1", summary: "shop.api.1: Order types and store" },
    { kind: "edit-story", phase: "shop.api.2", key: "ABC-5", summary: "shop.api.2: Order endpoints" },
    { kind: "link", from: "shop.api.1", to: "shop.api.2" },
    { kind: "attach", phase: "shop.api.2", filename: "shop.api.2.abcd1234.md", size: 321 },
  ],
  skipped: [{ phase: "shop.api.3", reason: "dropped" }],
  warnings: [{ code: "adopted", message: "shop.api.1: ABC-2 was adopted." }],
  stops: [], adopted: false,
};
const plan = (result) => renderPlan({ conn, account: "Dewi", result: { ...base, ...result } });

test("the sections come in the order of the design", () => {
  const text = plan({});
  const order = ["site:", "Epic: new", "Stories to create", "Stories to edit", "Links", "Attachments", "Skipped"]
    .map((h) => text.indexOf(h));
  assert.ok(order.every((n) => n >= 0), text);
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.ok(text.includes("shop.api.2.abcd1234.md (321 bytes)"));
  assert.ok(text.includes("shop.api.3: dropped"));
  assert.ok(!text.includes("warning["), "warnings go to stderr, not the plan text");
  assert.equal(renderWarnings(base.warnings), "warning[adopted]: shop.api.1: ABC-2 was adopted.");
  assert.equal(text.split("\n").at(-1), "nothing was written; run apply with the same flags");
});

test("the three Epic lines", () => {
  assert.ok(plan({}).includes('Epic: new "Shop"'));
  assert.ok(plan({ epic: { key: "ABC-1", summary: "Shop", create: false, reused: false } }).includes('Epic: ABC-1 "Shop" (existing)'));
  assert.ok(plan({ epic: { key: "ABC-1", summary: "Shop", create: false, reused: true } })
    .includes('Epic: ABC-1 "Shop" (exists and is used; give another --title for a new Epic)'));
});

test("empty sections are left out, and no action says there is nothing to publish", () => {
  const text = plan({ epic: null, actions: [], skipped: [], warnings: [] });
  for (const h of ["Epic", "Stories", "Links", "Attachments", "Skipped"]) assert.ok(!text.includes(h), h);
  assert.equal(text.split("\n").at(-1), "nothing to publish");
});

test("planJson names the stories by action, phase and summary", () => {
  const json = planJson({ conn, account: "Dewi", result: base });
  assert.deepEqual(json.stories[0], { action: "create", phase: "shop.api.1", summary: "shop.api.1: Order types and store" });
  assert.equal(json.command, "plan");
  assert.equal(json.nothingToPublish, false);
});

const executed = (error = null) => ({
  sidecar: { currentEpic: "ABC-1", phases: { "shop.api.1": { key: "ABC-2" } } },
  done: [{ kind: "create-epic" }, { kind: "create-story", phase: "shop.api.1" }],
  error,
});

test("renderApply and applyJson give the keys, the Epic, the sidecar path and the warnings", () => {
  const text = renderApply({ result: base, executed: executed(), sidecarPath: "hsdd/jira/tickets.json" });
  for (const part of ["Epic: ABC-1", "shop.api.1: ABC-2 (created)", "sidecar: hsdd/jira/tickets.json"]) {
    assert.ok(text.includes(part), `${part}\n${text}`);
  }
  const json = applyJson({ result: base, executed: executed(), sidecarPath: "hsdd/jira/tickets.json" });
  assert.equal(json.ok, true);
  assert.deepEqual(json.phases, { "shop.api.1": "ABC-2" });
  assert.equal(json.epic, "ABC-1");
  assert.equal(json.warnings.length, 1);
});

test("a failed apply names the action and the message", () => {
  const error = { action: { kind: "create-story", phase: "shop.api.2" }, message: "shop.api.2: the create call failed" };
  const json = applyJson({ result: base, executed: executed(error), sidecarPath: "p" });
  assert.equal(json.ok, false);
  assert.equal(json.action, "create-story");
  assert.equal(json.message, error.message);
  const text = renderApply({ result: base, executed: executed(error), sidecarPath: "p" });
  assert.ok(!text.includes("error["), "the failure line goes to stderr");
  assert.ok(!renderApply({ result: base, executed: executed(), sidecarPath: null }).includes("sidecar:"));
});

test("not-configured names each missing value with a line saying what it is", () => {
  const text = renderNotConfigured(["project", "token"]);
  assert.match(text, /^error\[not-configured\]: missing: project, token$/m);
  assert.equal(text.split("\n").length, 3);
  assert.deepEqual(notConfiguredJson("plan", ["token"]), { command: "plan", ok: false, error: "not-configured", missing: ["token"] });
});
