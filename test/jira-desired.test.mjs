import { test } from "node:test";
import assert from "node:assert/strict";
import { readTree } from "../skills/hsdd-jira/scripts/lib/tree.mjs";
import { emptySidecar } from "../skills/hsdd-jira/scripts/lib/store.mjs";
import { digest } from "../skills/hsdd-jira/scripts/lib/adf.mjs";
import {
  epicChoice, selectPhases, labels, storySummary, storyDescription, epicDescription, attachmentName, MAX_ATTACHMENT,
} from "../skills/hsdd-jira/scripts/lib/desired.mjs";
import { jiraTree } from "./helpers/jira-fixture.mjs";

const tree = readTree(jiraTree());
const phase = (id) => tree.phases.find((p) => p.id === id);
const headings = (d) => d.content.filter((n) => n.type === "heading").map((n) => n.content[0].text);
const flat = (n) => Array.isArray(n) ? n.map(flat).join("\n")
  : n.type === "text" ? (n.marks?.some((m) => m.type === "code") ? `\`${n.text}\`` : n.text)
  : n.type === "paragraph" ? (n.content ?? []).map(flat).join("")
  : flat(n.content ?? []);
const sectionText = (d, heading) => {
  const at = d.content.findIndex((n) => n.type === "heading" && n.content[0].text === heading);
  const rest = d.content.slice(at + 1);
  const end = rest.findIndex((n) => n.type === "heading");
  return flat(end < 0 ? rest : rest.slice(0, end));
};
const withEpics = (currentEpic, epics) => ({ ...emptySidecar(), currentEpic, epics });
const usage = (fn) => assert.throws(fn, (e) => e.code === "usage");

test("epicChoice: a key is existing and given", () => {
  assert.deepEqual(epicChoice({ epic: "SHOP-1" }, emptySidecar(), "Shop"), { kind: "existing", key: "SHOP-1", given: true });
});

test("epicChoice: --title with --epic KEY is a usage error", () => {
  usage(() => epicChoice({ epic: "SHOP-1", title: "X" }, emptySidecar(), "Shop"));
});

test("epicChoice: new reuses a created Epic with the resolved title", () => {
  const sc = withEpics(null, { "SHOP-2": { id: "2", summary: "Shop", created: true, descriptionDigest: "d" } });
  assert.deepEqual(epicChoice({ epic: "new" }, sc, "Shop"), { kind: "existing", key: "SHOP-2", reused: true });
  assert.deepEqual(epicChoice({ epic: "new", title: "Shop" }, sc, "Other"), { kind: "existing", key: "SHOP-2", reused: true });
});

test("epicChoice: new creates when the title differs or the Epic was not created by the tool", () => {
  const sc = withEpics(null, { "SHOP-2": { id: "2", summary: "Shop", created: true, descriptionDigest: "d" } });
  assert.deepEqual(epicChoice({ epic: "new", title: "Spring" }, sc, "Shop"), { kind: "create", summary: "Spring" });
  const given = withEpics(null, { "SHOP-3": { id: "3", summary: "Shop", created: false, descriptionDigest: "d" } });
  assert.deepEqual(epicChoice({ epic: "new" }, given, "Shop"), { kind: "create", summary: "Shop" });
  assert.deepEqual(epicChoice({ epic: "new" }, emptySidecar(), "Shop"), { kind: "create", summary: "Shop" });
});

test("epicChoice: --title with no --epic and a current Epic is a usage error naming the Epic", () => {
  assert.throws(
    () => epicChoice({ title: "Other" }, withEpics("SHOP-2", {}), "Shop"),
    (e) => e.code === "usage" && e.message === "--title names a new Epic, but this run uses the current Epic SHOP-2. Add --epic new to create another Epic.",
  );
});

test("epicChoice: undefined uses currentEpic or creates", () => {
  assert.deepEqual(epicChoice({}, withEpics("SHOP-2", {}), "Shop"), { kind: "existing", key: "SHOP-2" });
  assert.deepEqual(epicChoice({}, emptySidecar(), "Shop"), { kind: "create", summary: "Shop" });
  assert.deepEqual(epicChoice({ title: "Spring" }, emptySidecar(), "Shop"), { kind: "create", summary: "Spring" });
});

test("selectPhases: all, with the three skips and their reasons", () => {
  const r = selectPhases(tree);
  assert.deepEqual(r.open.map((p) => p.id), ["shop.api.1", "shop.api.2", "shop.web.2"]);
  assert.deepEqual(r.skipped.map((s) => [s.phase.id, s.reason]).sort(),
    [["shop.api.3", "dropped"], ["shop.api.4", "done"], ["shop.web.1", "retro"]]);
});

test("selectPhases: only by node id and by phase id", () => {
  assert.deepEqual(selectPhases(tree, ["shop.api"]).open.map((p) => p.id), ["shop.api.1", "shop.api.2"]);
  assert.deepEqual(selectPhases(tree, ["shop.api.2", "shop.web"]).open.map((p) => p.id), ["shop.api.2", "shop.web.2"]);
  assert.deepEqual(selectPhases(tree, ["shop.api.3"]).skipped.map((s) => s.reason), ["dropped"]);
  assert.deepEqual(selectPhases(tree, ["shop.api", "shop.api.1"]).open.map((p) => p.id), ["shop.api.1", "shop.api.2"]);
});

test("selectPhases: an unknown id or a node prefix without a dot is a usage error naming the id", () => {
  assert.throws(() => selectPhases(tree, ["nope"]), (e) => e.code === "usage" && e.message.includes("nope"));
  usage(() => selectPhases(tree, ["shop.ap"]));
});

test("labels: no duplicates", () => {
  assert.deepEqual(labels("shop", { labels: ["hsdd", "team-a"] }), ["hsdd", "hsdd-shop", "team-a"]);
  assert.deepEqual(labels("shop", { labels: [] }), ["hsdd", "hsdd-shop"]);
});

test("storySummary", () => {
  assert.equal(storySummary(phase("shop.api.2")), "shop.api.2: Order endpoints");
  const long = storySummary({ id: "shop.api.1", name: "x".repeat(300) });
  assert.equal(long.length, 255);
  assert.ok(long.startsWith("shop.api.1: "));
});

test("storySummary: a cut never ends inside an emoji or on a space", () => {
  const head = "shop.api.1: ";
  const emoji = storySummary({ id: "shop.api.1", name: `${"x".repeat(255 - head.length - 1)}\u{1F600}tail` });
  assert.ok(emoji.length <= 255);
  assert.ok(!/[\uD800-\uDBFF]$/.test(emoji));
  assert.ok(emoji.startsWith(head));
  const spaced = storySummary({ id: "shop.api.1", name: `${"x".repeat(255 - head.length - 2)}  more` });
  assert.ok(!/\s$/.test(spaced) && spaced.length <= 255);
});

test("selectPhases: the root node selects every phase under it, a node without phases selects none", () => {
  assert.equal(selectPhases(tree, ["shop"]).open.length, 3);
  const bare = { ...tree, nodeIds: [...tree.nodeIds, "shop.empty"] };
  assert.deepEqual(selectPhases(bare, ["shop.empty"]), { open: [], skipped: [] });
  usage(() => selectPhases(bare, ["shop.emp"]));
});

test("storyDescription: shop.web.2 headings and dependencies", () => {
  const d = storyDescription(phase("shop.web.2"), tree, null);
  assert.deepEqual(headings(d), ["Scope", "Verification", "Gate", "Review tier and size", "Depends on", "Waits on", "Source", "Implementation context"]);
  const deps = sectionText(d, "Depends on");
  assert.ok(deps.includes("shop.web.1: Cart as merged (retro) [retro]"));
  assert.ok(deps.includes("shop.api.2: Order endpoints"));
  assert.ok(!deps.includes("shop.api.2: Order endpoints ["));
  assert.ok(deps.includes("These tickets are linked as blockers."));
  assert.ok(sectionText(d, "Source").includes("Phase `shop.web.2` in `hsdd/spec/shop.web.md`."));
  assert.ok(sectionText(d, "Implementation context").includes("Not attached yet."));
  assert.ok(sectionText(d, "Review tier and size").includes("spot-check, ~3 files (~100 lines), <= 4 tasks"));
});

test("storyDescription: shop.api.2 with contracts, ADR and an attachment", () => {
  const d = storyDescription(phase("shop.api.2"), tree, "shop.api.2.1a2b3c4d.md");
  assert.deepEqual(headings(d), ["Scope", "Verification", "Gate", "Review tier and size", "Depends on", "Contracts", "Governed by", "Source", "Implementation context"]);
  assert.ok(sectionText(d, "Implementation context").includes("Attached as"));
  assert.ok(sectionText(d, "Implementation context").includes("shop.api.2.1a2b3c4d.md"));
  assert.ok(sectionText(d, "Contracts").includes("Produces: order-api@v1"));
  assert.ok(!sectionText(d, "Contracts").includes("Consumes"));
  assert.ok(sectionText(d, "Governed by").includes("ADR-001"));
});

test("storyDescription: an unknown dependency is the bare id, tier and size left out when null", () => {
  const p = { ...phase("shop.api.1"), dependsOn: ["ghost.1"], tier: null, size: null, consumes: ["a@v1", "b@v1"], governedBy: ["ADR-1", "ADR-2"] };
  const d = storyDescription(p, tree, null);
  assert.ok(!headings(d).includes("Review tier and size"));
  assert.ok(sectionText(d, "Depends on").includes("ghost.1"));
  assert.ok(sectionText(d, "Contracts").includes("Consumes: a@v1, b@v1"));
  assert.ok(sectionText(d, "Governed by").includes("ADR-1, ADR-2"));
});

test("storyDescription: the digest changes with the attachment name", () => {
  const p = phase("shop.api.2");
  assert.notEqual(digest(storyDescription(p, tree, null)), digest(storyDescription(p, tree, "a.md")));
  assert.equal(digest(storyDescription(p, tree, "a.md")), digest(storyDescription(p, tree, "a.md")));
});

test("epicDescription: headings and numeric order", () => {
  const stories = [{ id: "shop.api.10", name: "Ten" }, { id: "shop.api.2", name: "Two" }, { id: "shop.web.1", name: "Web" }];
  const d = epicDescription(tree.root, stories);
  assert.deepEqual(headings(d), ["About", "Source", "Stories"]);
  const s = sectionText(d, "Stories");
  assert.ok(s.indexOf("shop.api.2: Two") < s.indexOf("shop.api.10: Ten"));
  assert.ok(s.indexOf("shop.api.10: Ten") < s.indexOf("shop.web.1: Web"));
  assert.ok(sectionText(d, "Source").includes("Root spec `hsdd/spec/shop.md`."));
  assert.ok(sectionText(d, "About").includes("Shop\nsell goods to customers online"));
  const bare = epicDescription({ ...tree.root, purpose: null }, stories);
  assert.deepEqual(headings(bare), ["About", "Source", "Stories"]);
  assert.equal(sectionText(bare, "About"), "Shop");
});

test("attachmentName and MAX_ATTACHMENT", () => {
  assert.equal(attachmentName("shop.api.2", "1a2b3c4d5e6f"), "shop.api.2.1a2b3c4d.md");
  assert.equal(MAX_ATTACHMENT, 10485760);
});
