// Shell: the part of plan and apply that talks to JIRA around the pure reconcile.
// preflight checks the site before anything is read or written, readRemote takes the
// snapshot reconcile works on, and execute runs the actions with the sidecar saved
// after every write and before every create.
//
// Every stop and warning is an object literal whose code is a string literal: the
// skill's text test collects the codes from the sources by that form.

import { createHash } from "node:crypto";
import { join } from "node:path";
import { JiraError } from "./client.mjs";
import { digest } from "./adf.mjs";
import { oneLine } from "./render.mjs";
import { CONFIG_PATH, SIDECAR_PATH } from "./store.mjs";

// The fields the create call sets itself, or that JIRA fills (reporter).
const CLI_FIELDS = new Set(["project", "issuetype", "summary", "description", "labels", "parent", "reporter"]);

const unique = (list) => [...new Set(list)];

// ---------- preflight ----------

export function missingFields(fields, extra = {}) {
  return fields
    .filter((f) => f.required && !f.hasDefault && !CLI_FIELDS.has(f.id) && !Object.hasOwn(extra ?? {}, f.id))
    .map(({ id, name }) => ({ id, name }));
}

// The id of the entry named `name`, or a preflight error that lists the names on offer, each on one line.
function byName(list, name, notFound) {
  const found = list.find((t) => t.name === name);
  return found
    ? { id: found.id, error: null }
    : { id: null, error: { code: "preflight", message: notFound(list.map((t) => oneLine(t.name)).join(", ") || "none") } };
}

// A rejected token or an unreachable site throws the client's JiraError: that is not a preflight finding.
export async function preflight(api, config) {
  const account = await api.myself();
  const { project } = config;
  const errors = [];
  let types = { epic: null, story: null };

  if (await api.projectInfo() === null) {
    errors.push({
      code: "preflight",
      message: `JIRA has no project ${project} that this account can see. Check "project" in ${CONFIG_PATH}.`,
    });
  } else {
    const offered = await api.issueTypes();
    const typeOf = (name, key) => byName(offered, name, (names) =>
      `The project ${project} has no issue type "${name}". It offers: ${names}. Set ${key} in ${CONFIG_PATH} to one of them.`);
    const epic = typeOf(config.epicType, "epicType");
    const story = typeOf(config.storyType, "storyType");
    types = { epic: epic.id, story: story.id };
    errors.push(...[epic.error, story.error].filter(Boolean));
  }

  const link = byName(await api.linkTypes(), config.linkType, (names) =>
    `JIRA has no issue link type "${config.linkType}". It offers: ${names}. Set linkType in ${CONFIG_PATH} to one of them.`);
  if (link.error) errors.push(link.error);

  return { account, types, errors };
}

export async function preflightFields(api, config, types, needs) {
  const kinds = [
    { kind: "epic", typeName: config.epicType },
    { kind: "story", typeName: config.storyType },
  ].filter(({ kind }) => needs[kind] && types[kind]);
  const missing = [];
  const warnings = [];
  for (const { kind, typeName } of kinds) {
    const fields = await api.createFields(types[kind]);
    if (fields === null) {
      warnings.push({
        code: "preflight-fields-unknown",
        message: `The create metadata of the issue type ${typeName} could not be read, so its required fields are not checked. A create that lacks one fails with JIRA's answer.`,
      });
    } else {
      missing.push(...missingFields(fields, config.extraFields?.[kind]).map((f) => `${oneLine(f.name)} (${oneLine(f.id)}) on ${typeName}`));
    }
  }
  const errors = missing.length === 0 ? [] : [{
    code: "preflight",
    message: `JIRA requires fields that hsdd-jira does not fill: ${missing.join(", ")}. Supply each under extraFields.epic or extraFields.story in ${CONFIG_PATH}.`,
  }];
  return { errors, warnings };
}

// ---------- the snapshot of JIRA ----------

// Every key of the sidecar and the --epic key, read directly (null when JIRA has none); the label
// search; and the parent of a labelled issue that neither is read nor carries the label, which
// reconcile records as an Epic the CLI did not create.
export async function readRemote(api, sidecar, { epicKey, label }) {
  const keys = unique([
    ...Object.keys(sidecar.epics ?? {}),
    sidecar.currentEpic,
    ...Object.values(sidecar.phases ?? {}).map((r) => r.key),
    epicKey,
  ].filter(Boolean));
  const byKey = {};
  for (const key of keys) byKey[key] = await api.issue(key);
  const labelled = await api.searchLabel(label);
  const labelledKeys = new Set(labelled.map((i) => i.key));
  const parents = unique(labelled.map((i) => i.parent).filter((p) => p && !(p in byKey) && !labelledKeys.has(p)));
  for (const key of parents) byKey[key] = await api.issue(key);
  return { byKey, labelled };
}

// ---------- execute ----------

// JIRA refused the request, so it created nothing. Any other failure of a create (no answer,
// a 5xx, a success without a key) may have been applied, and its pending entry stays.
const refused = (e) => e instanceof JiraError && e.status >= 400 && e.status < 500;

const PENDING_KEPT = `JIRA may have created the issue anyway: ${SIDECAR_PATH} keeps a pending entry, and the next run looks for the issue before it creates anything.`;

// What failed, in two parts: the subject (a phase, the Epic, a link) and the JIRA call.
function describe(action) {
  const parts = {
    "create-epic": () => [`the Epic "${action.summary}"`, "the create call"],
    "create-story": () => [action.phase, "the create call for its Story"],
    "edit-story": () => [action.phase, `the edit call on ${action.key}`],
    "edit-epic": () => [`the Epic ${action.key}`, "the edit call"],
    link: () => [`${action.from} blocks ${action.to}`, "the link call"],
    attach: () => [action.phase, `the upload of ${action.filename}`],
  };
  const [subject, call] = Object.hasOwn(parts, action.kind) ? parts[action.kind]() : [`the action ${action.kind}`, "its call"];
  return { subject, call };
}

const keyOfPhase = (sidecar, phase) => {
  const key = sidecar.phases[phase]?.key;
  if (!key) throw new Error(`${phase} has no ticket in ${SIDECAR_PATH}`);
  return key;
};

// A create answer without a key cannot be recorded; it counts as a create that may have been applied.
async function created(call) {
  const answer = await call;
  if (!answer?.key) throw new Error("JIRA answered the create without an issue key");
  return answer;
}

// Each kind of action as three parts: the pending entry a create saves first, the JIRA call,
// and the sidecar after the call (pure, from the sidecar before it and JIRA's answer).
const STEPS = {
  "create-epic": {
    pending: (a) => ({ kind: "epic", summary: a.summary, phase: null }),
    call: (a, s, { api, types, config }) => created(api.createIssue({
      typeId: types.epic, summary: a.summary, description: a.description, labels: a.labels, extra: config.extraFields?.epic,
    })),
    record: (a, s, { key, id }) => ({
      ...s,
      epics: { ...s.epics, [key]: { id, summary: a.summary, created: true, descriptionDigest: digest(a.description) } },
      currentEpic: key,
      pending: null,
    }),
  },

  "create-story": {
    needsEpic: true,
    pending: (a) => ({ kind: "story", summary: a.summary, phase: a.phase }),
    call: (a, s, { api, types, config, epicKey }) => created(api.createIssue({
      typeId: types.story, summary: a.summary, description: a.description, labels: a.labels, parent: epicKey, extra: config.extraFields?.story,
    })),
    record: (a, s, { key, id }, { epicKey }) => ({
      ...s,
      phases: { ...s.phases, [a.phase]: { key, id, epic: epicKey, descriptionDigest: digest(a.description), attachments: [] } },
      pending: null,
    }),
  },

  "edit-story": {
    call: (a, s, { api }) => api.editIssue(a.key, { summary: a.summary, description: a.description }),
    record: (a, s) => ({ ...s, phases: { ...s.phases, [a.phase]: { ...s.phases[a.phase], descriptionDigest: digest(a.description) } } }),
  },

  "edit-epic": {
    call: (a, s, { api }) => api.editIssue(a.key, { summary: a.summary, description: a.description }),
    record: (a, s) => ({
      ...s, epics: { ...s.epics, [a.key]: { ...s.epics[a.key], summary: a.summary, descriptionDigest: digest(a.description) } },
    }),
  },

  link: {
    call: (a, s, { api }) => api.link(keyOfPhase(s, a.from), keyOfPhase(s, a.to)),
    record: (a, s) => (s.links.some((l) => l.from === a.from && l.to === a.to)
      ? s
      : { ...s, links: [...s.links, { from: a.from, to: a.to }] }),
  },

  // The bytes uploaded are the bytes planned: the file is read again here, and a file whose digest is
  // not the action's is not uploaded.
  attach: {
    call: async (a, s, { api, root, readFile }) => {
      const key = keyOfPhase(s, a.phase);
      const bytes = await readFile(join(root, a.path));
      if (createHash("sha256").update(bytes).digest("hex") !== a.digest) {
        throw new Error(`the context file ${a.path} changed while apply ran, so it was not uploaded; run plan again`);
      }
      return api.attach(key, a.filename, bytes);
    },
    record: (a, s, { id }) => {
      const record = s.phases[a.phase];
      const attachments = [
        ...(record.attachments ?? []).map((x) => ({ ...x, current: false })),
        { filename: a.filename, id, digest: a.digest, current: true },
      ];
      return { ...s, phases: { ...s.phases, [a.phase]: { ...record, attachments } } };
    },
  },
};

// The returned sidecar is always the last one saved, so it is what the file holds; it starts as a
// deep copy of the input and shares no object with it. A failed save is reported as such, apart
// from a failed JIRA call.
export async function execute({ actions, sidecar, epic, api, types, config, root, save, readFile }) {
  let current = structuredClone(sidecar);
  let epicKey = epic?.key ?? null;
  const done = [];
  const stopped = (action, message) => ({ sidecar: current, done, error: { action, message } });

  for (const action of actions) {
    const { subject, call } = describe(action);
    if (!Object.hasOwn(STEPS, action.kind)) return stopped(action, `${subject}: unknown action kind, so nothing was sent to JIRA.`);
    const step = STEPS[action.kind];
    if (step.needsEpic && !epicKey) return stopped(action, `${subject}: the run has no Epic to put the Story under, so nothing was sent to JIRA.`);
    const ctx = { api, types, config, root, readFile, epicKey };

    if (step.pending) {
      const pended = { ...current, pending: step.pending(action) };
      try {
        await save(pended);
      } catch (e) {
        return stopped(action, `${subject}: the sidecar could not be saved before ${call}, so nothing was sent to JIRA: ${e.message}`);
      }
      current = pended;
    }

    let answer;
    try {
      answer = await step.call(action, current, ctx);
    } catch (e) {
      const failed = `${subject}: ${call} failed: ${e.message}`;
      // Only a step that saved a pending entry above has one to keep or clear. A pending entry that came
      // in with the sidecar is not this step's, and stays as it is.
      if (!step.pending) return stopped(action, failed);
      if (!refused(e)) return stopped(action, `${failed} ${PENDING_KEPT}`);
      const cleared = { ...current, pending: null };
      try {
        await save(cleared);
      } catch (se) {
        return stopped(action, `${failed} JIRA created nothing, but the sidecar could not be saved (${se.message}), so the pending entry is still in ${SIDECAR_PATH}. Remove it before the next run, which otherwise stops with create-unconfirmed.`);
      }
      current = cleared;
      return stopped(action, failed);
    }

    const next = step.record(action, current, answer, ctx);
    try {
      await save(next);
    } catch (e) {
      return stopped(action, step.pending
        ? `${subject}: JIRA created ${answer.key}, but the sidecar could not be saved: ${e.message}. ${SIDECAR_PATH} does not hold ${answer.key}; its pending entry makes the next run look for the issue before it creates anything.`
        : `${subject}: ${call} went through, but the sidecar could not be saved: ${e.message}. ${SIDECAR_PATH} does not record that call.`);
    }
    current = next;
    if (action.kind === "create-epic") epicKey = current.currentEpic;
    done.push(action);
  }
  return { sidecar: current, done, error: null };
}
