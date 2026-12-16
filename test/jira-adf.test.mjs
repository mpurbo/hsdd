import { test } from "node:test";
import assert from "node:assert/strict";
import { inline, blocks, doc, digest } from "../skills/hsdd-jira/scripts/lib/adf.mjs";

const t = (text, marks) => (marks ? { type: "text", text, marks } : { type: "text", text });
const p = (...content) => ({ type: "paragraph", content });
const li = (...content) => ({ type: "listItem", content });

function walk(node, f) {
  f(node);
  for (const c of node.content ?? []) walk(c, f);
}

test("inline: code, bold and a URL in one line", () => {
  assert.deepEqual(inline("run `npm test` and **stop** at https://a.io/x now"), [
    t("run "), t("npm test", [{ type: "code" }]), t(" and "), t("stop", [{ type: "strong" }]),
    t(" at "), t("https://a.io/x", [{ type: "link", attrs: { href: "https://a.io/x" } }]), t(" now"),
  ]);
});

test("inline: a full stop after a URL stays out of the link", () => {
  assert.deepEqual(inline("see https://a.io/x."), [
    t("see "), t("https://a.io/x", [{ type: "link", attrs: { href: "https://a.io/x" } }]), t("."),
  ]);
});

test("inline: unbalanced markers stay literal", () => {
  assert.deepEqual(inline("a ** b ` c"), [t("a ** b ` c")]);
  assert.deepEqual(inline(""), []);
});

test("blocks: a paragraph joins consecutive lines with a space", () => {
  assert.deepEqual(blocks("one\ntwo\n\nthree"), [p(t("one two")), p(t("three"))]);
});

test("blocks: a list after a paragraph", () => {
  assert.deepEqual(blocks("Intro\n- a\n- b"), [
    p(t("Intro")),
    { type: "bulletList", content: [li(p(t("a"))), li(p(t("b")))] },
  ]);
});

test("blocks: an ordered list, and CRLF input", () => {
  assert.deepEqual(blocks("1. a\r\n2. b"), [
    { type: "orderedList", content: [li(p(t("a"))), li(p(t("b")))] },
  ]);
});

test("blocks: a nested list", () => {
  assert.deepEqual(blocks("- a\n  - b\n  - c\n- d"), [
    { type: "bulletList", content: [
      li(p(t("a")), { type: "bulletList", content: [li(p(t("b"))), li(p(t("c")))] }),
      li(p(t("d"))),
    ] },
  ]);
});

test("blocks: a blank line ends a list", () => {
  const out = blocks("- a\n\n- b");
  assert.equal(out.length, 2);
});

test("doc: a level-3 heading then blocks; blank sections are left out", () => {
  const d = doc([
    { heading: "Scope", text: "hello" },
    { heading: "Gate", text: null },
    { heading: "Waits on", text: "  \n " },
    { heading: "Source", nodes: [p(t("x"))] },
  ]);
  assert.deepEqual(d, { type: "doc", version: 1, content: [
    { type: "heading", attrs: { level: 3 }, content: [t("Scope")] }, p(t("hello")),
    { type: "heading", attrs: { level: 3 }, content: [t("Source")] }, p(t("x")),
  ] });
});

test("digest: equal for equal input, different for one changed character", () => {
  assert.equal(digest({ a: "x" }), digest({ a: "x" }));
  assert.notEqual(digest(doc([{ heading: "S", text: "abc" }])), digest(doc([{ heading: "S", text: "abd" }])));
  assert.match(digest("x"), /^[0-9a-f]{64}$/);
});

test("Review Focus 2: text outside the subset still yields only allowed nodes", () => {
  const ALLOWED = new Set(["doc", "heading", "paragraph", "bulletList", "orderedList", "listItem", "text"]);
  for (const text of ["| a | b |\n|---|---|\n| 1 | 2 |", "```js\nconst x = 1;\n```", "a ** b ` c", "x".repeat(20000), "ok 🙂\r\nnext", "- \n-", "1. a\n   - b\n      - c", "# heading in a field"]) {
    walk(doc([{ heading: "Scope", text }]), (n) => {
      assert.ok(ALLOWED.has(n.type), n.type);
      if (n.type === "text") assert.ok(n.text.length > 0);
      if (n.type === "listItem") assert.equal(n.content[0]?.type, "paragraph");
      if (n.type === "bulletList" || n.type === "orderedList") assert.ok(n.content.length > 0);
      if (n.type === "paragraph") assert.ok(n.content.length > 0);
      for (const m of n.marks ?? []) if (m.type === "code") assert.equal(n.marks.length, 1);
    });
  }
});
