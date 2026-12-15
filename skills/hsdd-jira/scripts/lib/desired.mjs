// Pure core: what a run wants. Which Epic, which phases, and the summary and description of each ticket.

import { doc } from "./adf.mjs";

export const MAX_ATTACHMENT = 10 * 1024 * 1024;
const MAX_SUMMARY = 255;

const usageError = (message) => Object.assign(new Error(message), { code: "usage" });
const present = (list) => (list ?? []).filter((x) => x != null && String(x).trim() !== "");

export function epicChoice({ epic, title }, sidecar, rootName) {
  if (epic !== undefined && epic !== "new") {
    if (title !== undefined) throw usageError("--title cannot be used with --epic KEY: the Epic already exists.");
    return { kind: "existing", key: epic, given: true };
  }
  const summary = title ?? rootName;
  if (epic === "new") {
    const reused = Object.entries(sidecar.epics ?? {}).find(([, e]) => e.created && e.summary === summary);
    return reused ? { kind: "existing", key: reused[0], reused: true } : { kind: "create", summary };
  }
  if (!sidecar.currentEpic) return { kind: "create", summary };
  if (title !== undefined) {
    throw usageError(`--title names a new Epic, but this run uses the current Epic ${sidecar.currentEpic}. Add --epic new to create another Epic.`);
  }
  return { kind: "existing", key: sidecar.currentEpic };
}

const matches = (p, id) => p.id === id || p.node === id || p.node.startsWith(`${id}.`);

export function selectPhases(tree, only) {
  if (only !== undefined) {
    const known = (id) => tree.phases.some((p) => matches(p, id)) || (tree.nodeIds ?? []).includes(id);
    const unknown = only.find((id) => !known(id));
    if (unknown !== undefined) throw usageError(`"${unknown}" is neither a phase nor a node of the spec tree.`);
  }
  const selected = only === undefined ? tree.phases : tree.phases.filter((p) => only.some((id) => matches(p, id)));
  return {
    open: selected.filter((p) => p.state === "open"),
    skipped: selected.filter((p) => p.state !== "open").map((phase) => ({ phase, reason: phase.state })),
  };
}

export const labels = (rootId, config) => [...new Set(["hsdd", `hsdd-${rootId}`, ...(config.labels ?? [])])];

export function storySummary(phase) {
  const head = `${phase.id}: `;
  const cut = (head + phase.name).slice(0, Math.max(MAX_SUMMARY, head.length));
  return cut.replace(/[\uD800-\uDBFF]$/, "").replace(/\s+$/, "");
}

const bullets = (lines) => lines.map((l) => `- ${l}`).join("\n");

// Inline code when the gate is one line that can sit between backticks, else plain text.
const gateText = (gate) => {
  if (gate == null || String(gate).trim() === "") return null;
  const g = String(gate).trim();
  return /[\n`]/.test(g) ? g : `\`${g}\``;
};

const tierAndSize = (phase) => present([phase.tier, phase.size]).join(", ");

function dependsText(phase, tree) {
  if (present(phase.dependsOn).length === 0) return null;
  const lines = phase.dependsOn.map((id) => {
    const dep = tree.phases.find((p) => p.id === id);
    if (!dep) return id;
    return `${dep.id}: ${dep.name}${dep.state === "open" ? "" : ` [${dep.state}]`}`;
  });
  return `${bullets(lines)}\n\nThese tickets are linked as blockers.`;
}

function contractsText(phase) {
  const lines = [];
  if (present(phase.consumes).length) lines.push(`Consumes: ${phase.consumes.join(", ")}`);
  if (present(phase.produces).length) lines.push(`Produces: ${phase.produces.join(", ")}`);
  return lines.length ? bullets(lines) : null;
}

const joined = (list) => (present(list).length ? list.join(", ") : null);

export function storyDescription(phase, tree, attachmentFile) {
  const context = attachmentFile
    ? `Attached as \`${attachmentFile}\`.`
    : "Not attached yet. `hsdd-config` writes the phase context at the start of the phase. Attach it by hand, or publish again once it exists.";
  return doc([
    { heading: "Scope", text: phase.scope },
    { heading: "Verification", text: phase.verification },
    { heading: "Gate", text: gateText(phase.gate) },
    { heading: "Review tier and size", text: tierAndSize(phase) },
    { heading: "Depends on", text: dependsText(phase, tree) },
    { heading: "Contracts", text: contractsText(phase) },
    { heading: "Governed by", text: joined(phase.governedBy) },
    { heading: "Waits on", text: joined(phase.contingentOn) },
    { heading: "Source", text: `Phase \`${phase.id}\` in \`${phase.sourceFile}\`.` },
    { heading: "Implementation context", text: context },
  ]);
}

// Two phase ids: the node part as a string, then the phase number as a number, so shop.api.2 comes before shop.api.10.
export function compareIds(a, b) {
  const split = (id) => {
    const at = id.lastIndexOf(".");
    return [id.slice(0, at), id.slice(at + 1)];
  };
  const [an, ap] = split(a);
  const [bn, bp] = split(b);
  if (an !== bn) return an < bn ? -1 : 1;
  const x = Number(ap);
  const y = Number(bp);
  if (Number.isNaN(x) || Number.isNaN(y)) return ap < bp ? -1 : ap > bp ? 1 : 0;
  return x - y;
}

export function epicDescription(root, stories) {
  return doc([
    { heading: "About", text: [root.name, root.purpose].filter((x) => x != null && String(x).trim() !== "").join("\n\n") },
    { heading: "Source", text: `Root spec \`${root.sourceFile}\`.` },
    { heading: "Stories", text: bullets([...stories].sort((a, b) => compareIds(a.id, b.id)).map((s) => `${s.id}: ${s.name}`)) || null },
  ]);
}

export const attachmentName = (phaseId, digestHex) => `${phaseId}.${digestHex.slice(0, 8)}.md`;
