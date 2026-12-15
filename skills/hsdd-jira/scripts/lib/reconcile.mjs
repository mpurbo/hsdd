// Pure core: the tree, the sidecar and a snapshot of JIRA, reconciled into the
// actions of one run, with its warnings and its stops. No file, no network.
//
// Every stop is written as a `{ code: "...", message }` literal and every
// warning goes through warning(): the skill's text test collects the stop
// codes from the sources by that form.

import { isDeepStrictEqual } from "node:util";
import { digest } from "./adf.mjs";
import {
  epicChoice, selectPhases, labels, storySummary, storyDescription, epicDescription, attachmentName, compareIds, MAX_ATTACHMENT,
} from "./desired.mjs";
import { oneLine } from "./render.mjs";

const SIDECAR = "hsdd/jira/tickets.json";

const warning = (code, message) => ({ code, message });
const ref = (phaseId, key) => (key ? `${phaseId} (${key})` : phaseId);
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const unique = (list) => [...new Set(list)];
const byId = (a, b) => compareIds(a.id, b.id);

const highestId = (items, idOf) =>
  items.reduce((best, x) => (best === null || Number(idOf(x)) > Number(idOf(best)) ? x : best), null);

// The issue under a key: what JIRA answered for it (null when JIRA has none),
// else what the label search found, else undefined (not read).
function issueLookup(remote) {
  const byKey = remote.byKey ?? {};
  const labelled = new Map((remote.labelled ?? []).map((i) => [i.key, i]));
  return (key) => (byKey[key] !== undefined ? byKey[key] : labelled.get(key));
}

// ---------- site ----------

// A base URL as a site: the scheme and the host as URL parsing gives them (in lower case), and the
// path without a trailing slash. Two spellings of one host are one site.
const siteOf = (baseUrl) => {
  try {
    const url = new URL(baseUrl);
    return `${url.protocol}//${url.host}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    return String(baseUrl);
  }
};

function siteCheck(sidecar, conn) {
  const differs = (k, same = (a, b) => a === b) => Boolean(sidecar[k]) && !same(sidecar[k], conn[k]);
  if (differs("baseUrl", (a, b) => siteOf(a) === siteOf(b)) || differs("project")) {
    return {
      stop: {
        code: "sidecar-site-mismatch",
        message: `${SIDECAR} records ${oneLine(sidecar.baseUrl)} project ${oneLine(sidecar.project)}, but the connection is ${conn.baseUrl} project ${conn.project}. Run from the repository that publishes to this site, or correct hsdd/jira/config.json.`,
      },
    };
  }
  return { sidecar: { ...sidecar, baseUrl: sidecar.baseUrl || conn.baseUrl, project: sidecar.project || conn.project } };
}

// ---------- pending ----------

// A pending entry is accounted for by an issue of its kind's type that the label search finds
// with its summary, so that adoption binds it, or by a key the sidecar already holds.
function settlePending(sidecar, labelled, config) {
  const p = sidecar.pending;
  if (!p) return { sidecar, stops: [] };
  const isEpic = p.kind === "epic";
  const type = isEpic ? config.epicType : config.storyType;
  const found = labelled.some((i) => i.summary === p.summary && i.type === type);
  const recorded = isEpic
    ? Object.values(sidecar.epics).some((e) => e.created && e.summary === p.summary)
    : Boolean(p.phase && sidecar.phases[p.phase]?.key);
  if (found || recorded) return { sidecar: { ...sidecar, pending: null }, stops: [] };
  const what = isEpic ? `the Epic "${oneLine(p.summary)}"` : `the Story "${oneLine(p.summary)}"`;
  return {
    sidecar,
    stops: [{
      code: "create-unconfirmed",
      message: `An earlier run was creating ${what} and did not record JIRA's answer, and JIRA does not show it yet. Check JIRA: when the issue is there, run again in a moment; when it is not, remove the pending entry from ${SIDECAR}.`,
    }],
  };
}

// ---------- adoption ----------

function adopt(sidecar, tree, labelled, config, issueOf) {
  const rootLabel = `hsdd-${tree.root.id}`;
  const known = new Set([...Object.keys(sidecar.epics), ...Object.values(sidecar.phases).map((r) => r.key)]);
  const labelledKeys = new Set(labelled.map((i) => i.key));
  const fresh = labelled.filter((i) => !known.has(i.key));
  const foundEpics = fresh.filter((i) => i.type === config.epicType);
  // Only a Story is a phase's ticket: a labelled Bug or Task with the same prefix is left alone.
  const otherTypes = fresh.filter((i) => i.type !== config.epicType && i.type !== config.storyType);
  // The id is matched whole: "shop.api.1: " is no prefix of "shop.api.10: ...".
  const phaseFor = (summary) => tree.phases.find((p) => String(summary ?? "").startsWith(`${p.id}: `));
  const matched = fresh.filter((i) => i.type === config.storyType).map((issue) => ({ issue, phase: phaseFor(issue.summary) }));

  const claims = new Map();
  for (const { issue, phase } of matched.filter((m) => m.phase)) claims.set(phase.id, [...(claims.get(phase.id) ?? []), issue]);
  const stops = [];
  const stories = [];
  for (const [phaseId, issues] of claims) {
    const own = sidecar.phases[phaseId]?.key;
    const keys = [...(own ? [own] : []), ...issues.map((i) => i.key)];
    if (keys.length > 1) {
      stops.push({
        code: "duplicate-tickets",
        message: `${phaseId} has more than one ticket: ${keys.join(", ")}. Keep one: remove the label ${rootLabel} from the others in JIRA, and make ${SIDECAR} name the one that stays.`,
      });
    } else {
      stories.push({ phaseId, issue: issues[0] });
    }
  }

  const epics = {
    ...sidecar.epics,
    ...Object.fromEntries(foundEpics.map((i) => [i.key, { id: i.id, summary: i.summary, created: true, descriptionDigest: null }])),
  };
  // The parent of an adopted Story that the label search did not return was read directly. It counts as
  // an Epic the CLI created when it is of the Epic type and carries the root's label (the search can lag
  // behind a create); otherwise it is an Epic the CLI did not create, and it is never edited.
  const parentKeys = unique(stories.map((s) => s.issue.parent).filter((p) => p && !(p in epics) && !labelledKeys.has(p)));
  const parents = Object.fromEntries(parentKeys.map((key) => {
    const issue = issueOf(key);
    const created = Boolean(issue && issue.type === config.epicType && (issue.labels ?? []).includes(rootLabel));
    return [key, { id: issue?.id ?? null, summary: issue?.summary ?? null, created, descriptionDigest: null }];
  }));
  const unlabelled = parentKeys.filter((key) => !parents[key].created);
  const phases = {
    ...sidecar.phases,
    ...Object.fromEntries(stories.map(({ phaseId, issue }) => [phaseId, {
      key: issue.key, id: issue.id, epic: issue.parent ?? null, descriptionDigest: null, attachments: [], // filled by bindAttachments
    }])),
  };

  // With no current Epic: the parent of the adopted Story with the highest issue id, else the adopted Epic with the highest id.
  const fromStory = sidecar.currentEpic ? null : highestId(stories.filter((s) => s.issue.parent), (s) => s.issue.id);
  const fromEpic = sidecar.currentEpic || fromStory ? null : highestId(foundEpics, (i) => i.id);
  const currentEpic = sidecar.currentEpic || fromStory?.issue.parent || fromEpic?.key || null;

  const warnings = [
    ...foundEpics.map((i) => warning("adopted",
      `${i.key} "${oneLine(i.summary)}": an Epic with the label ${rootLabel}, now recorded as one hsdd-jira created.${i === fromEpic ? " It is now the current Epic." : ""}`)),
    ...stories.map((s) => {
      const { parent } = s.issue;
      const notes = [
        unlabelled.includes(parent) ? ` Its Epic ${parent} has no label, so it is recorded as an Epic hsdd-jira did not create, and it is never edited.` : "",
        parentKeys.includes(parent) && !unlabelled.includes(parent) ? ` Its Epic ${parent} carries the label ${rootLabel}, so it is recorded as one hsdd-jira created.` : "",
        s === fromStory ? ` Its Epic ${parent} is now the current Epic.` : "",
      ].join("");
      return warning("adopted", `${s.phaseId}: ${s.issue.key} carries the label ${rootLabel} and a summary that starts with the phase id, and is now recorded as the phase's ticket.${notes}`);
    }),
    ...matched.filter((m) => !m.phase).map(({ issue }) => warning("orphan-ticket",
      `${issue.key} "${oneLine(issue.summary)}" carries the label ${rootLabel}, but its summary starts with no phase id of the spec tree. It is left alone.`)),
    ...otherTypes.map((i) => warning("orphan-ticket",
      `${i.key} "${oneLine(i.summary)}" carries the label ${rootLabel}, but it is of the type ${oneLine(i.type)}, and only the types ${config.storyType} and ${config.epicType} are adopted. It is left alone.`)),
  ];
  return { sidecar: { ...sidecar, epics: { ...epics, ...parents }, phases, currentEpic }, warnings, stops };
}

// Each file on a phase's issue, named as the CLI names it, that the phase's record lacks is
// recorded: for an adopted Story, and after a crash between an upload and the sidecar write.
// An added file that is the last of the phase's files on the issue becomes the current one, so a
// later run without the file keeps naming it.
function bindAttachments(sidecar, issueOf) {
  const bound = Object.entries(sidecar.phases).map(([id, record]) => {
    const named = new RegExp(`^${escapeRe(id)}\\.[0-9a-f]{8}\\.md$`);
    const onIssue = ((record.key && issueOf(record.key)?.attachments) || []).filter((a) => named.test(a.filename));
    const held = new Set((record.attachments ?? []).map((a) => a.filename));
    const added = onIssue.filter((a) => !held.has(a.filename));
    if (added.length === 0) return [id, record];
    const newest = onIssue.at(-1);
    const takesOver = added.includes(newest);
    return [id, {
      ...record,
      attachments: [
        ...(record.attachments ?? []).map((a) => (takesOver ? { ...a, current: false } : a)),
        ...added.map((a) => ({ filename: a.filename, id: a.id, digest: null, current: a === newest })),
      ],
    }];
  });
  return bound.some(([id, record]) => record !== sidecar.phases[id]) ? { ...sidecar, phases: Object.fromEntries(bound) } : sidecar;
}

// Each link the tree derives that JIRA already shows is recorded, so a rebuilt sidecar lists it again.
function bindLinks(sidecar, tree, issueOf) {
  const have = new Set(sidecar.links.map((l) => `${l.from} ${l.to}`));
  const shown = [...tree.phases].sort(byId)
    .flatMap((p) => unique(p.dependsOn).map((dep) => ({ from: dep, to: p.id })))
    .filter(({ from, to }) => {
      const a = sidecar.phases[from]?.key;
      const b = sidecar.phases[to]?.key;
      return a && b && !have.has(`${from} ${to}`) && (issueOf(a)?.blocks ?? []).includes(b);
    });
  return shown.length ? { ...sidecar, links: [...sidecar.links, ...shown] } : sidecar;
}

// ---------- missing tickets ----------

// A key JIRA answered with nothing. A key that was not read (undefined) is not missing.
function missingTickets(sidecar, remote) {
  const byKey = remote.byKey ?? {};
  const fix = `Restore the ticket in JIRA, or remove its entry from ${SIDECAR}.`;
  const epicKeys = unique([...Object.keys(sidecar.epics), ...(sidecar.currentEpic ? [sidecar.currentEpic] : [])]);
  return [
    ...epicKeys.filter((k) => byKey[k] === null)
      .map((k) => ({ code: "ticket-missing", message: `The Epic ${k} of ${SIDECAR} is no longer in JIRA. ${fix}` })),
    ...Object.entries(sidecar.phases).filter(([, r]) => r.key && byKey[r.key] === null)
      .map(([id, r]) => ({ code: "ticket-missing", message: `${id}: its ticket ${r.key} is no longer in JIRA. ${fix}` })),
  ];
}

// ---------- the Epic of the run ----------

function runEpic(flags, sidecar, tree, issueOf, config) {
  // With no flag and no current Epic, a created Epic with the default summary is used, as under
  // --epic new: two Epics the CLI created never share a summary.
  const asked = flags.epic === undefined && !sidecar.currentEpic ? { ...flags, epic: "new" } : flags;
  const choice = epicChoice(asked, sidecar, tree.root.name);
  if (choice.kind === "create") {
    return { epic: { key: null, summary: choice.summary, create: true, reused: false, given: false }, sidecar, stops: [] };
  }
  const { key: asKey } = choice;
  const issue = issueOf(asKey);
  const epicOf = (key) => ({
    key, summary: issue?.summary ?? sidecar.epics[key]?.summary ?? null, create: false, reused: Boolean(choice.reused), given: Boolean(choice.given),
  });
  if (!choice.given) return { epic: epicOf(asKey), sidecar: { ...sidecar, currentEpic: asKey }, stops: [] };
  const problem = issue === undefined ? `${asKey} was not read from JIRA, so it cannot be checked`
    : issue === null ? `JIRA has no issue ${asKey}`
      : issue.type !== config.epicType ? `${asKey} is of the type ${oneLine(issue.type)}, not ${config.epicType}` : null;
  if (problem) return { epic: epicOf(asKey), sidecar, stops: [{ code: "epic-invalid", message: `--epic ${asKey}: ${problem}.` }] };
  // The key JIRA answered with, not the key as typed: another case, or the key the issue moved to.
  const { key } = issue;
  const record = sidecar.epics[key] ?? { id: issue.id, summary: issue.summary, created: false, descriptionDigest: null };
  return { epic: epicOf(key), sidecar: { ...sidecar, epics: { ...sidecar.epics, [key]: record }, currentEpic: key }, stops: [] };
}

// ---------- the Stories wanted ----------

// The attachment a phase wants: this run's context file when attachments are on and it fits,
// else the sidecar's current attachment, else none. A Story with no digest (adopted) is edited
// only when its summary differs or this run attaches a new file.
function storyPlan(phase, { sidecar, tree, issueOf, noAttachments }) {
  const record = sidecar.phases[phase.id];
  const key = record?.key ?? null;
  const issue = key ? issueOf(key) : undefined;
  const usable = phase.context && phase.context.size <= MAX_ATTACHMENT ? phase.context : null;
  const file = noAttachments ? null : usable;
  const filename = file ? attachmentName(phase.id, file.digest) : (record?.attachments ?? []).find((a) => a.current)?.filename ?? null;
  const onIssue = (issue?.attachments ?? record?.attachments ?? []).map((a) => a.filename);
  const attach = file && !onIssue.includes(filename)
    ? { kind: "attach", phase: phase.id, path: file.path, filename, digest: file.digest, size: file.size }
    : null;
  const withheld = Boolean(noAttachments && usable && !onIssue.includes(attachmentName(phase.id, usable.digest)));
  const tooLarge = Boolean(!noAttachments && phase.context && phase.context.size > MAX_ATTACHMENT);
  const summary = storySummary(phase);
  const description = storyDescription(phase, tree, filename);
  const renamed = Boolean(key && issue && issue.summary !== summary);
  const stale = Boolean(key) && (record.descriptionDigest == null ? attach !== null : digest(description) !== record.descriptionDigest);
  return { phase, key, summary, description, attach, withheld, tooLarge, create: !key, renamed, edit: renamed || stale };
}

// A phase after every phase it depends on that is also created in this run; ties by id.
function dependencyOrder(phases) {
  const out = [];
  let left = [...phases].sort(byId);
  while (left.length > 0) {
    const waiting = new Set(left.map((p) => p.id));
    const next = left.find((p) => p.dependsOn.every((d) => d === p.id || !waiting.has(d)));
    if (!next) return [...out, ...left]; // a cycle in the tree: the rest by id
    out.push(next);
    left = left.filter((p) => p !== next);
  }
  return out;
}

// A link for each dependency of a selected open phase, other than the phase itself, whose blocker
// is open or done and has a ticket after this run, unless JIRA already shows the blocker blocking
// the phase. A link in the other direction does not count.
function linkActions(open, { sidecar, tree, creating, issueOf }) {
  const state = new Map(tree.phases.map((p) => [p.id, p.state]));
  const keyOf = (id) => sidecar.phases[id]?.key ?? null;
  return open.flatMap((p) => unique(p.dependsOn)
    .filter((dep) => dep !== p.id)
    .filter((dep) => ["open", "done"].includes(state.get(dep)) && (keyOf(dep) || creating.has(dep)))
    .filter((dep) => !(keyOf(dep) && keyOf(p.id) && (issueOf(keyOf(dep))?.blocks ?? []).includes(keyOf(p.id))))
    .map((dep) => ({ kind: "link", from: dep, to: p.id })));
}

// An Epic the CLI created is rewritten when the list of its Stories changes. Only an Epic that
// holds a phase selected by this run, or receives one of its creates, is looked at, so --only
// keeps to its own Epics. A null digest (adopted) counts as current unless this run adds a Story
// to the Epic or renames one of its Stories.
function epicEdits({ sidecar, tree, epic, created, plans, selected, issueOf }) {
  const inTree = new Map(tree.phases.map((p) => [p.id, p]));
  const entry = (id, record) => {
    if (inTree.has(id)) return { id, name: inTree.get(id).name };
    const summary = String(issueOf(record.key)?.summary ?? "");
    return { id, name: summary.startsWith(`${id}: `) ? summary.slice(id.length + 2) : summary };
  };
  return Object.entries(sidecar.epics)
    .filter(([key, e]) => e.created && !(epic?.given && epic.key === key))
    .flatMap(([key, e]) => {
      const inEpic = Object.entries(sidecar.phases).filter(([, r]) => r.epic === key);
      const added = epic?.key === key ? created : [];
      if (added.length === 0 && !inEpic.some(([id]) => selected.has(id))) return [];
      const placed = inEpic.map(([id, r]) => entry(id, r));
      const description = epicDescription(tree.root, [...placed, ...added]);
      const changed = e.descriptionDigest == null
        ? added.length > 0 || plans.some((s) => s.renamed && sidecar.phases[s.phase.id]?.epic === key)
        : digest(description) !== e.descriptionDigest;
      return changed ? [{ kind: "edit-epic", key, summary: e.summary, description }] : [];
    });
}

// ---------- warnings ----------

function runWarnings({ sidecar, tree, skipped, plans, noAttachments, issueOf }) {
  const inTree = new Map(tree.phases.map((p) => [p.id, p]));
  const phaseOfKey = new Map(Object.entries(sidecar.phases).map(([id, r]) => [r.key, id]));
  const stateText = { done: "is done", dropped: "is dropped", retired: "is in a retired node", retro: "is a retro phase" };
  const withheld = plans.filter((s) => s.withheld).map((s) => ref(s.phase.id, s.key));
  return [
    ...Object.entries(sidecar.phases).filter(([id]) => !inTree.has(id)).map(([id, r]) => warning("orphan-ticket",
      `${id}: the phase is no longer in the spec tree, and its ticket ${r.key} is left alone.`)),
    ...skipped.filter((s) => sidecar.phases[s.phase.id]?.key).map((s) => warning("closed-phase-ticket",
      `${s.phase.id} ${stateText[s.reason] ?? `is ${s.reason}`} and has the ticket ${sidecar.phases[s.phase.id].key}. It is left alone: closing the ticket is done in JIRA.`)),
    ...plans.filter((s) => s.tooLarge).map((s) => warning("attachment-too-large",
      `${ref(s.phase.id, s.key)}: ${s.phase.context.path} is ${s.phase.context.size} bytes, over the limit of ${MAX_ATTACHMENT} bytes, and is not attached.`)),
    ...plans.filter((s) => s.phase.contextRefused).map((s) => warning("context-refused",
      `${ref(s.phase.id, s.key)}: the context file ${s.phase.contextRefused.path} is ${s.phase.contextRefused.why}, so it is not attached. Replace it with a regular file inside the repository.`)),
    ...(noAttachments ? [warning("no-attachments", withheld.length
      ? `--no-attachments: the implementation context of ${withheld.join(", ")} is not uploaded in this run.`
      : "--no-attachments: nothing is uploaded in this run.")] : []),
    ...Object.entries(sidecar.phases).flatMap(([id, r]) => (issueOf(r.key)?.blocks ?? [])
      .filter((k) => phaseOfKey.has(k) && phaseOfKey.get(k) !== id)
      .filter((k) => !(inTree.get(phaseOfKey.get(k))?.dependsOn ?? []).includes(id))
      .map((k) => warning("link-stale",
        `${ref(id, r.key)} blocks ${ref(phaseOfKey.get(k), k)}, but ${phaseOfKey.get(k)} does not depend on ${id} in the spec tree. The link is left alone; remove it in JIRA if it is wrong.`))),
  ];
}

// ---------- reconcile ----------

export function reconcile({ tree, config, sidecar: input, remote, flags = {}, conn }) {
  // Usage errors first, before any finding: an unknown --only id, --title with --epic KEY.
  const selection = selectPhases(tree, flags.only);
  epicChoice(flags, input, tree.root.name);
  const skipped = selection.skipped.map(({ phase, reason }) => ({ phase: phase.id, reason }));

  const site = siteCheck(input, conn);
  if (site.stop) {
    return { sidecar: structuredClone(input), epic: null, actions: [], skipped, warnings: [...tree.warnings], stops: [site.stop], adopted: false };
  }

  const labelled = remote.labelled ?? [];
  const issueOf = issueLookup(remote);
  const pending = settlePending(site.sidecar, labelled, config);
  const adoption = adopt(pending.sidecar, tree, labelled, config, issueOf);
  const bound = bindAttachments(bindLinks(adoption.sidecar, tree, issueOf), issueOf);
  const chosen = runEpic(flags, bound, tree, issueOf, config);
  const { sidecar } = chosen;

  const open = [...selection.open].sort(byId);
  const selected = new Set([...selection.open, ...selection.skipped.map((s) => s.phase)].map((p) => p.id));
  const plans = open.map((p) => storyPlan(p, { sidecar, tree, issueOf, noAttachments: Boolean(flags.noAttachments) }));
  const created = dependencyOrder(plans.filter((s) => s.create).map((s) => s.phase));
  const planOf = new Map(plans.map((s) => [s.phase.id, s]));
  // A new Epic is created only to hold a Story of this run.
  const epic = chosen.epic.create && created.length === 0 ? null : chosen.epic;
  const storyLabels = labels(tree.root.id, config);

  const actions = [
    ...(epic?.create ? [{ kind: "create-epic", summary: epic.summary, description: epicDescription(tree.root, created), labels: storyLabels }] : []),
    ...created.map((p) => ({ kind: "create-story", phase: p.id, summary: planOf.get(p.id).summary, description: planOf.get(p.id).description, labels: storyLabels })),
    ...linkActions(open, { sidecar, tree, creating: new Set(created.map((p) => p.id)), issueOf }),
    ...plans.filter((s) => s.attach).map((s) => s.attach),
    ...plans.filter((s) => s.edit).map((s) => ({ kind: "edit-story", phase: s.phase.id, key: s.key, summary: s.summary, description: s.description })),
    ...epicEdits({ sidecar, tree, epic, created, plans, selected, issueOf }),
  ];
  const stops = [...pending.stops, ...adoption.stops, ...missingTickets(input, remote), ...chosen.stops];
  const warnings = [
    ...tree.warnings,
    ...adoption.warnings,
    ...runWarnings({ sidecar, tree, skipped: selection.skipped, plans, noAttachments: Boolean(flags.noAttachments), issueOf }),
  ];
  return {
    sidecar,
    epic,
    actions: stops.length > 0 ? [] : actions,
    skipped,
    warnings,
    stops,
    adopted: !isDeepStrictEqual(sidecar, input),
  };
}
