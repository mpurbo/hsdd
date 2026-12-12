// Effort estimate over a plan model. Pure: no file access. The CLI reads the
// tree and the verification docs, this module only counts and renders.

import { toLines, headings, tables, column, plain } from "./md.mjs";

const TIERS = ["gate-only", "spot-check", "full-review"];
const TASK_CAP = 8;

export function parseSize(size) {
  const text = size ?? "";
  const num = (re) => {
    const m = re.exec(text);
    return m ? Number(m[1]) : null;
  };
  return {
    files: num(/~?\s*(\d+)\s+files?/i),
    lines: num(/~?\s*(\d+)\s+lines?/i),
    tasks: num(/(?:<=|≤)\s*(\d+)/),
  };
}

// Longest chain by phase count over the listed phases. A dependency on an id
// that is not listed is dropped.
export function criticalPath(phases) {
  const deps = new Map(phases.map((p) => [p.id, (p.dependsOn ?? []).filter((d) => phases.some((q) => q.id === d))]));
  const best = new Map();
  const visiting = new Set();
  const stack = [];
  let cycle = null;
  const visit = (id) => {
    if (best.has(id)) return best.get(id);
    if (visiting.has(id)) {
      cycle ??= [...stack.slice(stack.indexOf(id)), id];
      return [];
    }
    visiting.add(id);
    stack.push(id);
    let longest = [];
    for (const d of deps.get(id)) {
      const c = visit(d);
      if (c.length > longest.length) longest = c;
    }
    stack.pop();
    visiting.delete(id);
    const chain = [...longest, id];
    best.set(id, chain);
    return chain;
  };
  let top = [];
  for (const id of deps.keys()) {
    const c = visit(id);
    if (c.length > top.length) top = c;
  }
  return cycle ? { cycle } : { length: top.length, ids: top };
}

function notCounted(nodes, missingChildren) {
  const out = [];
  for (const n of nodes.filter((x) => x.status !== "retired")) {
    const planned = n.phases.length > 0;
    if ((n.kind === "leaf-parent" || n.kind === "integration") && !planned) out.push({ id: n.id, reason: "leaf-parent with no phase plan" });
    else if ((n.kind === "root" || n.kind === "internal" || !n.kind) && !planned && n.children.length === 0) out.push({ id: n.id, reason: "no children and no phase plan" });
    for (const t of n.tableOnly ?? []) out.push({ id: t.id, reason: "in the summary table, no phase section" });
  }
  for (const id of missingChildren) out.push({ id, reason: "in the child-node table, no spec file" });
  return out;
}

// Ids in the Node column of a spec's "## Child nodes" table that no spec file
// answers. The plan model holds node ids only, so the table is read here.
export function childRowsWithoutSpec(text, nodeIds) {
  const ls = toLines(text);
  const hs = headings(ls);
  const h = hs.find((x) => x.level === 2 && /^child nodes\b/i.test(x.text));
  if (!h) return [];
  const end = hs.find((x) => x.line > h.line && x.level <= 2)?.line ?? ls.length;
  return tables(ls, h.line, end).flatMap((t) => {
    const c = column(t, "node");
    return c < 0 ? [] : t.rows.map((r) => plain(r.cells[c] ?? "")).filter((id) => id && !nodeIds.has(id));
  });
}

const NOT_A_PHASE = /^the phase section "([^"]*)" could not be read/;

// An unparsed entry for a section heading that holds no number is a section
// that is not a phase ("Decisions"). It is shown in the file and does not
// block the count. Every other entry blocks.
export function splitUnparsed(unparsed) {
  const ignored = [];
  const blocking = [];
  for (const u of unparsed) {
    const m = u.path === "/phases/-" ? NOT_A_PHASE.exec(u.reason) : null;
    if (m && !/\d/.test(m[1])) ignored.push({ file: u.file, line: u.line, heading: m[1] });
    else blocking.push(u);
  }
  return { ignored, blocking };
}

// A node without a Team line takes the team of its nearest parent that has one.
function teamFor(node, byId) {
  for (let n = node, hops = 0; n && hops < 50; n = byId.get(n.parent), hops++) if (n.team) return n.team;
  return "unassigned";
}

export function estimate(model, { shipped, rate, missingChildren = [], ignored = [] }) {
  const nodeOf = new Map(model.nodes.map((n) => [n.id, n]));
  const parsed = new Map(model.phases.map((p) => [p.id, parseSize(p.size)]));
  const teamOf = (p) => teamFor(nodeOf.get(p.node), nodeOf);

  const byTier = { "gate-only": 0, "spot-check": 0, "full-review": 0, unknown: 0 };
  const byTeam = {};
  for (const p of model.phases) {
    byTier[TIERS.includes(p.tier) ? p.tier : "unknown"] += 1;
    byTeam[teamOf(p)] = (byTeam[teamOf(p)] ?? 0) + 1;
  }

  const byNode = model.nodes
    .filter((n) => model.phases.some((p) => p.node === n.id))
    .map((n) => {
      const ps = model.phases.filter((p) => p.node === n.id);
      const sum = (key) => ps.reduce((a, p) => a + (parsed.get(p.id)[key] ?? 0), 0);
      return { node: n.id, team: teamOf(ps[0]), pe: ps.length, shipped: ps.filter((p) => shipped.has(p.id)).length, tasks: sum("tasks"), lines: sum("lines") };
    });

  const open = model.phases.filter((p) => !shipped.has(p.id));
  const done = model.phases.length - open.length;
  return {
    total: model.phases.length,
    shipped: done,
    remaining: open.length,
    byNode,
    byTier,
    byTeam,
    sizeNotParsed: model.phases.filter((p) => parsed.get(p.id).tasks === null && parsed.get(p.id).lines === null).map((p) => p.id),
    atCap: model.phases.filter((p) => p.taskCap === TASK_CAP).map((p) => p.id),
    path: criticalPath(open),
    notCounted: notCounted(model.nodes, missingChildren),
    ignored,
    rate: rate ?? null,
    mandays: rate ? Math.round((open.length / rate) * 10) / 10 : null,
  };
}

const code = (s) => `\`${s}\``;
const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");

export function renderEstimate(est, { generated, specSha, branch, inputs }) {
  const stamp = JSON.stringify({ generated, specSha, inputs });
  const parts = [
    "# Effort estimate",
    `<!-- hsdd-estimate-stamp: ${stamp} -->`,
    `Generated ${generated} from spec ${specSha}. Computed on branch ${branch}. Shipped means a verification doc exists in this working tree. The count is exact only when every leaf-parent is planned. It cannot see a phase that is bigger than one Phase Equivalent. The calibration in the newest progress report supersedes this file.`,
    `## Totals\n\n${table(["Phase Equivalents", "Shipped", "Remaining"], [[est.total, est.shipped, est.remaining]])}`,
    `## By leaf-parent\n\n${table(["Leaf-parent", "PE", "Shipped", "Tasks", "Lines", "Team"], est.byNode.map((r) => [code(r.node), r.pe, r.shipped, r.tasks, r.lines, r.team]))}`,
    `## By review tier\n\n${table(["Tier", "PE"], Object.entries(est.byTier).filter(([k, v]) => k !== "unknown" || v > 0).map(([k, v]) => [k, v]))}`,
    `## By team\n\n${table(["Team", "PE"], Object.entries(est.byTeam).map(([k, v]) => [k, v]))}`,
  ];
  if (est.atCap.length) parts.push(`## Phases at the task cap\n\nThese phases plan ${TASK_CAP} tasks, the most one PE allows, so they are the likeliest to split.\n\n${est.atCap.map((id) => `- ${code(id)}`).join("\n")}`);
  parts.push(
    "## Longest chain inside one plan\n\nCounts the remaining phases only. It follows the Depends on cells of one phase plan. Waits between nodes are not followed.\n\n" +
      (est.path.cycle ? `Not computed: the dependencies form a cycle (${est.path.cycle.map(code).join(" -> ")}).` : `${est.path.length} phases in sequence.${est.path.ids.length ? "\n\n" + est.path.ids.map(code).join(" -> ") : ""}`),
  );
  if (est.sizeNotParsed.length) parts.push(`## Size not parsed\n\nCounted as one PE each, left out of the task and line sums.\n\n${est.sizeNotParsed.map((id) => `- ${code(id)}`).join("\n")}`);
  if (est.ignored.length) parts.push(`## Sections not read as phases\n\nEach heading below has no phase number, so it is taken as a section that is not a phase. If one of them is a phase, give it a number.\n\n${est.ignored.map((r) => `- ${code(r.heading)} at ${r.file}:${r.line}`).join("\n")}`);
  if (est.notCounted.length) parts.push(`## Not counted\n\nThese are left out of every number above.\n\n${table(["Node", "Why"], est.notCounted.map((r) => [code(r.id), r.reason]))}`);
  parts.push(`## Effort\n\n${est.mandays === null ? "No rate known. Pass --rate with the Phase Equivalents per manday to get mandays." : `${est.remaining} remaining PE at ${est.rate} PE per manday is ${est.mandays} mandays.`}`);
  return parts.join("\n\n") + "\n";
}

export function readEstimateStamp(text) {
  const m = /<!-- hsdd-estimate-stamp: (.*?) -->/.exec(text);
  if (!m) return null;
  try {
    const s = JSON.parse(m[1]);
    return s && typeof s.inputs === "object" ? s : null;
  } catch {
    return null;
  }
}
