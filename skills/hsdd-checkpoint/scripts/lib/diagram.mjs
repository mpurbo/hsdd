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
  const styleLines = members.map((n) => styleLine(ids(n.id), treePalette(n, n.parent === null || n.parent === undefined)));
  return assemble("TD", nodeLines, edgeLines, styleLines);
};

const subtreeOf = (top, kids) => [top, ...kids.get(top.id).flatMap((c) => subtreeOf(c, kids))];

export function treeDiagrams(view) {
  const nodes = view.nodes;
  const kids = childrenOf(nodes);
  const order = new Map(nodes.map((n, i) => [n.id, i]));
  const inViewOrder = (xs) => [...xs].sort((a, b) => order.get(a.id) - order.get(b.id));
  const roots = nodes.filter((n) => n.parent === null || n.parent === undefined || !kids.has(n.parent));
  const top = roots[0];
  if (!top) return [];

  const draw = (node, heading) => {
    const whole = inViewOrder(subtreeOf(node, kids));
    if (whole.length <= MAX_NODES) return [{ heading, text: renderTree(whole) }];
    const first = { heading, text: renderTree(inViewOrder([node, ...kids.get(node.id)])) };
    return [first, ...kids.get(node.id).filter((c) => kids.get(c.id).length > 0).flatMap((c) => draw(c, c.id))];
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

// Edges between the children of one scope. A contract without a producer in the tree comes
// from `external`. An end outside the scope is left out.
function contractEdges(view, scopeKids, parentOf) {
  const pairs = new Map();
  const add = (from, to, ref) => {
    if (from === to) return;
    const key = `${from}\u0000${to}`;
    pairs.set(key, { from, to, refs: [...(pairs.get(key)?.refs ?? []), ref] });
  };
  for (const c of view.contracts) {
    const consumers = [...new Set(c.consumers.map((x) => holderIn(scopeKids, parentOf, x)).filter((x) => x !== null))];
    if (c.producers.length === 0) {
      for (const to of consumers) add(EXTERNAL, to, c.ref);
      continue;
    }
    const producers = [...new Set(c.producers.map((x) => holderIn(scopeKids, parentOf, x)).filter((x) => x !== null))];
    for (const from of producers) for (const to of consumers) add(from, to, c.ref);
  }
  return [...pairs.values()].map((e) => ({ ...e, refs: [...new Set(e.refs)].sort() }));
}

function renderContracts(scopeKids, edges) {
  const index = new Map(scopeKids.map((n, i) => [n.id, i]));
  const rank = (id) => (id === EXTERNAL ? -1 : index.get(id));
  const sorted = [...edges].sort((a, b) => rank(a.from) - rank(b.from) || rank(a.to) - rank(b.to));
  const used = new Set(sorted.flatMap((e) => [e.from, e.to]));
  const ids = idAssigner();
  const members = scopeKids.filter((n) => used.has(n.id));
  const nodeLines = members.map((n) => `    ${ids(n.id)}["${escapeLabel(n.id)}"]`);
  if (used.has(EXTERNAL)) nodeLines.push(`    ${EXTERNAL}["${EXTERNAL}"]`);
  const idOf = (id) => (id === EXTERNAL ? EXTERNAL : ids(id));
  const edgeLines = sorted.map((e) => `    ${idOf(e.from)} -->|"${e.refs.map(escapeLabel).join("<br/>")}"| ${idOf(e.to)}`);
  const styleLines = [
    ...members.map((n) => styleLine(ids(n.id), PALETTE.other)),
    ...(used.has(EXTERNAL) ? [styleLine(EXTERNAL, PALETTE.root)] : []),
  ];
  return assemble("LR", nodeLines, edgeLines, styleLines);
}

const parentMap = (nodes) => new Map(nodes.map((n) => [n.id, n.parent]));

export function contractOverview(view) {
  if (view.contracts.length === 0) return null;
  const kids = childrenOf(view.nodes);
  const root = view.nodes.find((n) => n.parent === null || n.parent === undefined || !kids.has(n.parent));
  if (!root) return null;
  const scopeKids = kids.get(root.id);
  const edges = contractEdges(view, scopeKids, parentMap(view.nodes));
  return edges.length ? renderContracts(scopeKids, edges) : null;
}

export function contractDetails(view) {
  const kids = childrenOf(view.nodes);
  const root = view.nodes.find((n) => n.parent === null || n.parent === undefined || !kids.has(n.parent));
  const parents = parentMap(view.nodes);
  return view.nodes
    .filter((n) => n !== root && kids.get(n.id).length > 0)
    .map((n) => {
      const scopeKids = kids.get(n.id);
      // Only exchanges between the children count; a producerless contract alone does not.
      const edges = contractEdges(view, scopeKids, parents);
      return { parent: n.id, edges };
    })
    .filter(({ edges }) => edges.some((e) => e.from !== EXTERNAL))
    .map(({ parent, edges }) => ({ parent, text: renderContracts(kids.get(parent), edges) }));
}
