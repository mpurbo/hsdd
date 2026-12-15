// Pure core: phase text to Atlassian Document Format, through a small Markdown subset.
// Subset: "- " and "1. " lists (nested by two spaces), `code`, **bold**, bare http(s) links.
// Everything else is paragraph text, so no input produces a node JIRA would reject.

import { createHash } from "node:crypto";

const text = (value, marks) => (marks ? { type: "text", text: value, marks } : { type: "text", text: value });
const paragraph = (content) => ({ type: "paragraph", content });

const TOKEN = /`([^`\n]+)`|\*\*([^*\n]+)\*\*|(https?:\/\/[^\s<>]+)/g;
const TRAILING = ".,;:!?'\"";
const count = (s, ch) => s.split(ch).length - 1;

// A URL loses trailing punctuation, and a closing bracket that has no opener inside it.
function trimUrl(url) {
  let end = url.length;
  for (;;) {
    const body = url.slice(0, end);
    const last = body[end - 1];
    if (TRAILING.includes(last)) end -= 1;
    else if (last === ")" && count(body, ")") > count(body, "(")) end -= 1;
    else if (last === "]" && count(body, "]") > count(body, "[")) end -= 1;
    else return body;
  }
}

// One match becomes a marked node and the length of source it consumed, or null to stay literal.
function markOf(m) {
  if (m[1] !== undefined) return { node: text(m[1], [{ type: "code" }]), length: m[0].length };
  if (m[2] !== undefined) return m[2].trim() === "" ? null : { node: text(m[2], [{ type: "strong" }]), length: m[0].length };
  const href = trimUrl(m[3]);
  return /^https?:\/\/[^/?#]/.test(href)
    ? { node: text(href, [{ type: "link", attrs: { href } }]), length: href.length }
    : null;
}

export function inline(source) {
  const out = [];
  let plain = "";
  let last = 0;
  for (const m of source.matchAll(TOKEN)) {
    if (m.index < last) continue;
    const mark = markOf(m);
    if (!mark) continue;
    plain += source.slice(last, m.index);
    if (plain) out.push(text(plain));
    plain = "";
    out.push(mark.node);
    last = m.index + mark.length;
  }
  plain += source.slice(last);
  if (plain) out.push(text(plain));
  return out;
}

const ITEM = /^( *)(-|\d+\.) +(\S.*)$/;

function classify(raw) {
  const m = ITEM.exec(raw.replace(/\s+$/, ""));
  if (!m) return { kind: "text", value: raw.trim() };
  return { kind: "item", type: m[2] === "-" ? "bulletList" : "orderedList", depth: Math.floor(m[1].length / 2), value: m[3] };
}

// A list at one depth: consecutive items of one type. Deeper items nest under the item before them.
function buildList(items, from, depth) {
  const type = items[from].type;
  const content = [];
  let i = from;
  while (i < items.length && items[i].depth === depth && items[i].type === type) {
    const own = items[i];
    const children = [];
    i += 1;
    while (i < items.length && items[i].depth > depth) {
      const [node, next] = buildList(items, i, depth + 1);
      children.push(node);
      i = next;
    }
    content.push({ type: "listItem", content: [paragraph(inline(own.value)), ...children] });
  }
  return [{ type, content }, i];
}

// Keeps a stray deep indent from skipping a level: an item is at most one deeper than the item before it.
function clampDepths(items) {
  let prev = -1;
  return items.map((it) => {
    const depth = Math.min(it.depth, prev + 1);
    prev = depth;
    return { ...it, depth };
  });
}

export function blocks(source) {
  const lines = source.replace(/\r\n?/g, "\n").split("\n").map(classify);
  const out = [];
  let words = [];
  const flushParagraph = () => {
    if (words.length) out.push(paragraph(inline(words.join(" "))));
    words = [];
  };
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.kind === "item") {
      flushParagraph();
      let j = i;
      while (j < lines.length && lines[j].kind === "item") j += 1;
      const items = clampDepths(lines.slice(i, j));
      let k = 0;
      while (k < items.length) {
        const [node, next] = buildList(items, k, items[k].depth);
        out.push(node);
        k = next;
      }
      i = j;
    } else {
      if (line.value === "") flushParagraph();
      else words.push(line.value);
      i += 1;
    }
  }
  flushParagraph();
  return out;
}

const blank = (value) => value == null || String(value).trim() === "";

export function doc(sections) {
  const content = [];
  for (const s of sections) {
    const body = s.nodes ?? (blank(s.text) ? [] : blocks(String(s.text)));
    if (body.length === 0) continue;
    content.push({ type: "heading", attrs: { level: 3 }, content: [text(s.heading)] }, ...body);
  }
  return { type: "doc", version: 1, content };
}

export function digest(value) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}
