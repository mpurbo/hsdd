// The pure core of the atlas script: the status of each phase and the view
// the renderer prints. No file access and no git here.

const has = (set, id) => set instanceof Set && set.has(id);

// The first rule that matches gives the status (specification 5.4).
export function phaseStatus(phase, evidence) {
  const id = phase.id;
  if (has(evidence.dropped, id)) return { kind: "dropped", oq: [] };
  if (has(evidence.onMain, id)) return { kind: "done", oq: [] };
  if (has(evidence.offMain, id) || has(evidence.started, id)) return { kind: "in progress", oq: [] };
  // A question that no spec defines is never in resolvedOq, so it counts as not resolved.
  const open = (phase.contingentOn ?? []).filter((q) => !has(evidence.resolvedOq, q));
  if (open.length) return { kind: "waits on", oq: open };
  return { kind: "planned", oq: [] };
}

export const emptyCounts = () => ({ phases: 0, done: 0, inProgress: 0, planned: 0, waiting: 0 });

const COUNT_KEY = { done: "done", "in progress": "inProgress", planned: "planned", "waits on": "waiting" };

// A dropped phase is in no count.
const countOf = (phases) =>
  phases.reduce((c, p) => {
    const key = COUNT_KEY[p.kind];
    return key ? { ...c, phases: c.phases + 1, [key]: c[key] + 1 } : c;
  }, emptyCounts());

const addCounts = (a, b) =>
  Object.fromEntries(Object.keys(emptyCounts()).map((k) => [k, a[k] + b[k]]));

const sortedUnique = (xs) => [...new Set(xs)].sort();

export function atlasView(input) {
  const { model, evidence } = input;
  const phaseById = new Map(model.phases.map((p) => [p.id, p]));
  const nodeOf = (ref) => phaseById.get(ref)?.node ?? ref;

  const nodes = model.nodes
    .filter((n) => n.status !== "retired")
    .map((n) => {
      const phases = n.phases
        .map((id) => phaseById.get(id))
        .filter(Boolean)
        .map((p) => {
          const s = phaseStatus(p, evidence);
          return { id: p.id, name: p.name, kind: s.kind, oq: s.oq };
        });
      return {
        id: n.id,
        parent: n.parent,
        kind: n.kind,
        tag: n.adopted ?? "",
        state: phases.length ? "phase-planned" : "specified",
        counts: countOf(phases),
        phases,
      };
    });

  return {
    name: input.name,
    date: input.date,
    baselines: input.baselines,
    nodes,
    total: nodes.reduce((t, n) => addCounts(t, n.counts), emptyCounts()),
    retired: model.nodes.filter((n) => n.status === "retired").map((n) => n.id),
    contracts: model.contracts.map((c) => ({
      ref: c.ref,
      status: c.status,
      producers: sortedUnique(c.producedBy.map(nodeOf)),
      consumers: sortedUnique(c.consumers.map(nodeOf)),
    })),
    adrs: model.adrs.map((a) => ({ id: a.id, title: a.title, governs: [...a.affects] })),
  };
}
