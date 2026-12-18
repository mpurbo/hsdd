// Mermaid source for the atlas: the tree diagrams, the contract overview and the
// contract details. Pure functions of the view. No file access and no git here.

export const MAX_NODES = 20;

const INIT =
  "%%{init:{'theme':'base','themeVariables':{'primaryTextColor':'#1e293b','lineColor':'#475569','edgeLabelBackground':'#ffffff','tertiaryTextColor':'#1e293b'}}}%%";

const PALETTE = {
  root: { fill: "#e0e7ff", stroke: "#4f46e5" },
  done: { fill: "#d1fae5", stroke: "#059669" },
  other: { fill: "#dbeafe", stroke: "#2563eb" },
};

export const mermaidId = (id) => `n_${String(id).replace(/[^A-Za-z0-9_]/g, "_")}`;

// Text inside a quoted Mermaid label: entity codes for what ends the label or opens markup.
const escapeLabel = (s) =>
  String(s)
    .replace(/#/g, "#35;")
    .replace(/"/g, "#quot;")
    .replace(/</g, "#lt;")
    .replace(/>/g, "#gt;")
    .replace(/\s*\n\s*/g, " ");

// Gives each id its own Mermaid identifier within one diagram. The first id to claim
// an identifier keeps it; a later id that maps to the same one gets a numeric suffix.
const idAssigner = () => {
  const byId = new Map();
  const used = new Set();
  return (id) => {
    if (!byId.has(id)) {
      const base = mermaidId(id);
      let candidate = base;
      for (let k = 2; used.has(candidate); k++) candidate = `${base}_${k}`;
      used.add(candidate);
      byId.set(id, candidate);
    }
    return byId.get(id);
  };
};

const styleLine = (mid, p) => `    style ${mid} fill:${p.fill},stroke:${p.stroke},color:#1e293b`;

const assemble = (direction, nodeLines, edgeLines, styleLines) =>
  [INIT, `flowchart ${direction}`, ...nodeLines, ...(edgeLines.length ? ["", ...edgeLines] : []), ...(styleLines.length ? ["", ...styleLines] : [])].join("\n");

const childrenOf = (nodes) => {
  const m = new Map();
  for (const n of nodes) m.set(n.id, []);
  for (const n of nodes) if (n.parent !== null && n.parent !== undefined && m.has(n.parent)) m.get(n.parent).push(n);
  return m;
};

// The root is the node whose parent is null.
const rootOf = (view) => view.nodes.find((n) => n.parent === null);

// ---- tree ----

const treeLabel = (n) => {
  const tag = n.tag ? ` (${n.tag})` : "";
  const progress = n.counts.phases > 0 ? `<br/>${n.counts.done} / ${n.counts.phases} done` : "";
  return `${escapeLabel(n.id)}${escapeLabel(tag)}<br/>${escapeLabel(n.kind)} · ${escapeLabel(n.state)}${progress}`;
};

const treePalette = (n, isRoot) =>
  isRoot ? PALETTE.root : n.counts.phases > 0 && n.counts.done === n.counts.phases ? PALETTE.done : PALETTE.other;

const renderTree = (members) => {
  const ids = idAssigner();
  const inSet = new Set(members.map((n) => n.id));
  const nodeLines = members.map((n) => `    ${ids(n.id)}["${treeLabel(n)}"]`);
  const edgeLines = members.filter((n) => inSet.has(n.parent)).map((n) => `    ${ids(n.parent)} --> ${ids(n.id)}`);
  const styleLines = members.map((n) => styleLine(ids(n.id), treePalette(n, n.parent === null)));
  return assemble("TD", nodeLines, edgeLines, styleLines);
};

const subtreeOf = (top, kids) => [top, ...kids.get(top.id).flatMap((c) => subtreeOf(c, kids))];

export function treeDiagrams(view) {
  const nodes = view.nodes;
  const kids = childrenOf(nodes);
  const order = new Map(nodes.map((n, i) => [n.id, i]));
  const inViewOrder = (xs) => [...xs].sort((a, b) => order.get(a.id) - order.get(b.id));
  const top = rootOf(view);
  if (!top) return [];

  const groups = (xs, size) => (xs.length === 0 ? [[]] : Array.from({ length: Math.ceil(xs.length / size) }, (_, i) => xs.slice(i * size, (i + 1) * size)));

  // A parent and its children in one diagram, or, past the limit, in groups of
  // MAX_NODES - 1 children that each repeat the parent.
  const own = (node, heading) => {
    const gs = groups(kids.get(node.id), MAX_NODES - 1);
    return gs.map((g, i) => ({
      heading: gs.length === 1 ? heading : `${node.id} (${i + 1} of ${gs.length})`,
      text: renderTree(inViewOrder([node, ...g])),
    }));
  };

  const draw = (node, heading) => {
    const whole = inViewOrder(subtreeOf(node, kids));
    if (whole.length <= MAX_NODES) return [{ heading, text: renderTree(whole) }];
    return [...own(node, heading), ...kids.get(node.id).filter((c) => kids.get(c.id).length > 0).flatMap((c) => draw(c, c.id))];
  };
  return draw(top, null);
}

// ---- contracts ----

// The node of `scope` children that holds `id`, the id itself when it is a scope child,
// or null when `id` is not below the scope.
const holderIn = (scopeKids, parentOf, id) => {
  const ids = new Set(scopeKids.map((n) => n.id));
  for (let cur = id; cur !== null && cur !== undefined; cur = parentOf.get(cur)) if (ids.has(cur)) return cur;
  return null;
};

const EXTERNAL = "external";

// Edges between the children of one scope. An end outside the scope is left out. With
// `fromExternal`, a contract that has no active producer comes from `external`.
function contractEdges(view, scopeKids, parentOf, fromExternal) {
  const pairs = new Map();
  const add = (from, to, ref) => {
    if (from === to) return;
    const key = `${from}\u0000${to}`;
    pairs.set(key, { from, to, refs: [...(pairs.get(key)?.refs ?? []), ref] });
  };
  const holders = (ids) => [...new Set(ids.map((x) => holderIn(scopeKids, parentOf, x)).filter((x) => x !== null))];
  for (const c of view.contracts) {
    const consumers = holders(c.consumers);
    if (c.producers.every((p) => !parentOf.has(p))) {
      if (fromExternal) for (const to of consumers) add(EXTERNAL, to, c.ref);
      continue;
    }
    for (const from of holders(c.producers)) for (const to of consumers) add(from, to, c.ref);
  }
  return [...pairs.values()].map((e) => ({ ...e, refs: [...new Set(e.refs)].sort() }));
}

// The diagram of the scope's children and the edges between them: every child, or, past the
// limit, only the ends of an edge. null when that is still more than MAX_NODES.
function renderContracts(scopeKids, edges) {
  const index = new Map(scopeKids.map((n, i) => [n.id, i]));
  const rank = (id) => (id === EXTERNAL ? -1 : index.get(id));
  const sorted = [...edges].sort((a, b) => rank(a.from) - rank(b.from) || rank(a.to) - rank(b.to));
  const ends = new Set(sorted.flatMap((e) => [e.from, e.to]));
  const external = ends.has(EXTERNAL) ? 1 : 0;
  const members = scopeKids.length + external <= MAX_NODES ? scopeKids : scopeKids.filter((n) => ends.has(n.id));
  if (members.length + external > MAX_NODES || members.length + external === 0) return null;
  const ids = idAssigner();
  const nodeLines = members.map((n) => `    ${ids(n.id)}["${escapeLabel(n.id)}"]`);
  if (external) nodeLines.push(`    ${EXTERNAL}["${EXTERNAL}"]`);
  const idOf = (id) => (id === EXTERNAL ? EXTERNAL : ids(id));
  const edgeLines = sorted.map((e) => `    ${idOf(e.from)} -->|"${e.refs.map(escapeLabel).join("<br/>")}"| ${idOf(e.to)}`);
  const styleLines = [...members.map((n) => styleLine(ids(n.id), PALETTE.other)), ...(external ? [styleLine(EXTERNAL, PALETTE.root)] : [])];
  return assemble("LR", nodeLines, edgeLines, styleLines);
}

const parentMap = (nodes) => new Map(nodes.map((n) => [n.id, n.parent]));

export function contractOverview(view) {
  if (view.contracts.length === 0) return null;
  const root = rootOf(view);
  if (!root) return null;
  const scopeKids = childrenOf(view.nodes).get(root.id);
  return renderContracts(scopeKids, contractEdges(view, scopeKids, parentMap(view.nodes), true));
}

export function contractDetails(view) {
  const kids = childrenOf(view.nodes);
  const root = rootOf(view);
  const parents = parentMap(view.nodes);
  return view.nodes
    .filter((n) => n !== root && kids.get(n.id).length > 0)
    .map((n) => ({ parent: n.id, edges: contractEdges(view, kids.get(n.id), parents, false) }))
    .filter(({ edges }) => edges.length > 0)
    .map(({ parent, edges }) => ({ parent, text: renderContracts(kids.get(parent), edges) }));
}
