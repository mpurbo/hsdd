// The atlas document (specification 3.4): a pure function of the view. No file
// access and no git here.
import { MAX_NODES, contractDetails, contractOverview, treeDiagrams } from "./diagram.mjs";

const GENERATED = "This file is generated. Do not edit it. To refresh it, run a checkpoint.";
const LEFT_OUT = `The diagram is left out because it would have more than ${MAX_NODES} nodes. The table lists every contract.`;

const span = (s) => `\`${s}\``;
// Text from the tree on one line; a missing value is empty.
const oneLine = (s) => String(s ?? "").replace(/\s*\n\s*/g, " ");
// A pipe inside a table cell is written `\|`, in a code span too. A GFM table
// reader (and md.mjs) drops the one backslash before a pipe and no other, so a
// code span gets its text back whole, a backslash before a pipe included.
const pipes = (s) => s.replace(/\|/g, "\\|");
const codeCell = (s) => span(pipes(oneLine(s)));
const codeCells = (xs) => (xs.length ? xs.map(codeCell).join(", ") : "none");
// Outside a code span the text is read again for inline escapes, so a backslash
// before a pipe is doubled first: it still shows once the table reader is done.
const textCell = (s) => pipes(oneLine(s).replace(/\\(?=\|)/g, "\\\\"));
const row = (cells) => `| ${cells.join(" | ")} |`;
const table = (head, align, rows) => [row(head), `|${align.join("|")}|`, ...rows.map(row)].join("\n");
const fence = (text) => ["```mermaid", text, "```"].join("\n");

const status = (p) => (p.kind === "waits on" ? `waits on ${p.oq.join(", ")}` : p.kind);
const marked = (n) => (n.tag ? `${n.id} (${n.tag})` : n.id);
const COUNTS = ["phases", "done", "inProgress", "planned", "waiting"];

function header(view) {
  return [
    `- **Generated:** ${view.date} by \`hsdd-checkpoint\``,
    "- **Baselines:**",
    ...view.baselines.map((b) => `  - ${b}`),
  ].join("\n");
}

// Each tree diagram; a diagram of a split tree that has a heading stands under it.
const treeBlocks = (view) => treeDiagrams(view).flatMap((d) => (d.heading ? [`**${d.heading}**`, fence(d.text)] : [fence(d.text)]));

// The summary table keeps the bare id in its Node cell: the checkpoint page
// resolves that cell to a node.
function summary(planned, total) {
  const rows = planned.map((n) => [codeCell(n.id), ...COUNTS.map((k) => n.counts[k])]);
  const totalRow = ["**Total**", ...COUNTS.map((k) => `**${total[k]}**`)];
  return table(["Node", "Phases", "Done", "In progress", "Planned", "Waiting"], ["---", "---:", "---:", "---:", "---:", "---:"], [...rows, totalRow]);
}

const nodeSection = (n) => [
  `### ${marked(n)}`,
  table(["Phase", "Status"], ["---", "---"], n.phases.map((p) => [`${codeCell(p.id)} ${textCell(p.name)}`, textCell(status(p))])),
];

const retiredSection = (view) => (view.retired.length ? ["### Retired", view.retired.map((id) => `- ${span(id)}`).join("\n")] : []);

// Retired nodes are in no table: a contract or an ADR lists the active nodes only.
// A contract with no active producer comes from `external`, as in the diagram.
// The overview is null when it would have more than 20 nodes, and also when the
// root has no child; then the table stands alone, with no sentence.
function contractBlocks(view, active, root) {
  if (!view.contracts.length) return ["None."];
  const overview = contractOverview(view);
  const rootHasChild = Boolean(root) && view.nodes.some((n) => n.parent === root.id);
  const rows = view.contracts.map((c) => {
    const producers = c.producers.filter((id) => active.has(id));
    return [codeCell(c.ref), textCell(c.status), producers.length ? codeCells(producers) : "external", codeCells(c.consumers.filter((id) => active.has(id)))];
  });
  return [
    ...(overview ? [fence(overview)] : rootHasChild ? [LEFT_OUT] : []),
    table(["Contract", "Status", "Producer", "Consumers"], ["---", "---", "---", "---"], rows),
    ...contractDetails(view).flatMap((d) => [`### ${d.parent}`, d.text ? fence(d.text) : LEFT_OUT]),
  ];
}

// Governs: the active nodes first, then the contracts and any other id, each in
// the order of the ADR's `affects`.
function adrBlock(view, active) {
  if (!view.adrs.length) return "None.";
  const retired = new Set(view.retired);
  const governs = (ids) => [...ids.filter((id) => active.has(id)), ...ids.filter((id) => !active.has(id) && !retired.has(id))];
  return table(["ADR", "Title", "Governs"], ["---", "---", "---"], view.adrs.map((a) => [textCell(a.id), textCell(a.title), codeCells(governs(a.governs))]));
}

// The title's `{project}` is the id of the root node (specification chapter 3).
export function renderAtlas(view) {
  const root = view.nodes.find((n) => n.parent === null);
  const active = new Set(view.nodes.map((n) => n.id));
  const planned = view.nodes.filter((n) => n.phases.length > 0);
  const blocks = [
    `# ${root?.id ?? view.name} · Atlas`,
    header(view),
    GENERATED,
    "## The tree",
    ...treeBlocks(view),
    summary(planned, view.total),
    ...planned.flatMap(nodeSection),
    ...retiredSection(view),
    "## Contracts",
    ...contractBlocks(view, active, root),
    "## ADR coverage",
    adrBlock(view, active),
  ];
  return `${blocks.join("\n\n")}\n`;
}
