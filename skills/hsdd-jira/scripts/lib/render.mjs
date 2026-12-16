// Pure: the result of reconcile and of execute as text and as JSON. Data in, strings out.
// No file, no network.

const EPIC_NOTE_REUSED = "exists and is used; give another --title for a new Epic";

const SKIP_TEXT = {
  done: "done",
  dropped: "dropped",
  retired: "in a retired node",
  retro: "a retro phase, which gets no ticket",
};

const MAX_SHOWN = 200;
// Text that comes from outside the script (a summary, a type name, JIRA's error text) as it may appear in
// a message: one line, without control or direction characters, cut at 200 characters with "..." after the cut.
export function oneLine(value) {
  const flat = String(value ?? "").replace(/[\s\p{Cc}\u200e\u200f\u202a-\u202e\u2066-\u2069]+/gu, " ").trim();
  const chars = Array.from(flat);
  return chars.length > MAX_SHOWN ? `${chars.slice(0, MAX_SHOWN).join("")}...` : flat;
}

const skipText = (reason) => SKIP_TEXT[reason] ?? reason;
const warningLine = (w) => `warning[${w.code}]: ${w.message}`;
export const renderWarnings = (warnings) => warnings.map(warningLine).join("\n");
const section = (title, lines) => (lines.length === 0 ? [] : ["", `${title}:`, ...lines.map((l) => `  ${l}`)]);

const actionsOf = (result, kind) => result.actions.filter((a) => a.kind === kind);

function epicLine(epic) {
  if (epic === null || epic === undefined) return null;
  if (epic.create) return `Epic: new "${oneLine(epic.summary)}"`;
  const note = epic.reused ? EPIC_NOTE_REUSED : "existing";
  return `Epic: ${epic.key} "${oneLine(epic.summary)}" (${note})`;
}

// ---------- plan ----------

// Every action has a line. The Epic edits are a section of their own: a run can rewrite an Epic
// that is not the Epic of its line, or have no Epic line at all.
export function renderPlan({ conn, account, result }) {
  const created = actionsOf(result, "create-story");
  const edited = actionsOf(result, "edit-story");
  const links = actionsOf(result, "link");
  const attaches = actionsOf(result, "attach");
  const epicEdits = actionsOf(result, "edit-epic");
  const epic = epicLine(result.epic);
  const lines = [
    `site: ${conn.baseUrl} project ${conn.project} (${oneLine(account)})`,
    ...(epic ? ["", epic] : []),
    ...section("Epics to edit", epicEdits.map((e) => `${e.key} "${oneLine(e.summary)}": the description is rewritten`)),
    ...section("Stories to create", created.map((a) => a.summary)),
    ...section("Stories to edit", edited.map((a) => `${a.key} ${a.summary}`)),
    ...section("Links", links.map((a) => `${a.from} blocks ${a.to}`)),
    ...section("Attachments", attaches.map((a) => `${a.phase}: ${a.filename} (${a.size} bytes)`)),
    ...section("Skipped", result.skipped.map((s) => `${s.phase}: ${skipText(s.reason)}`)),
    "",
    result.actions.length === 0 ? "nothing to publish" : "nothing was written; run apply with the same flags",
  ];
  return lines.join("\n");
}

export function planJson({ conn, account, result }) {
  const epic = result.epic;
  return {
    command: "plan",
    ok: true,
    site: { baseUrl: conn.baseUrl, project: conn.project, account },
    epic: epic ? { key: epic.key ?? null, summary: epic.summary ?? null, create: Boolean(epic.create), reused: Boolean(epic.reused) } : null,
    stories: [
      ...actionsOf(result, "create-story").map((a) => ({ action: "create", phase: a.phase, summary: a.summary })),
      ...actionsOf(result, "edit-story").map((a) => ({ action: "edit", phase: a.phase, key: a.key, summary: a.summary })),
    ],
    epicEdits: actionsOf(result, "edit-epic").map((a) => ({ key: a.key })),
    links: actionsOf(result, "link").map((a) => ({ from: a.from, to: a.to })),
    attachments: actionsOf(result, "attach").map((a) => ({ phase: a.phase, filename: a.filename, size: a.size })),
    skipped: result.skipped.map((s) => ({ phase: s.phase, reason: s.reason })),
    warnings: result.warnings.map(({ code, message }) => ({ code, message })),
    nothingToPublish: result.actions.length === 0,
  };
}

// ---------- apply ----------

// What a run did to each phase, in the order the actions ran.
function byPhase({ result, executed }) {
  const keyOf = (phase) => executed.sidecar.phases[phase]?.key ?? null;
  const verbs = new Map();
  const note = (phase, verb) => verbs.set(phase, [...(verbs.get(phase) ?? []), verb]);
  for (const a of executed.done) {
    if (a.kind === "create-story") note(a.phase, "created");
    else if (a.kind === "edit-story") note(a.phase, "edited");
    else if (a.kind === "attach") note(a.phase, `attached ${a.filename}`);
    else if (a.kind === "link") note(a.to, `blocked by ${a.from}`);
  }
  return [...verbs].map(([phase, what]) => ({ phase, key: keyOf(phase), what }));
}

// Every write the run did has a line: the Epic it created, each Story it created, edited, linked or
// attached to, and each Epic it rewrote, in a section of their own.
export function renderApply({ result, executed, sidecarPath }) {
  const epicKey = executed.sidecar.currentEpic;
  const epicCreated = executed.done.some((a) => a.kind === "create-epic");
  const epicEdited = executed.done.filter((a) => a.kind === "edit-epic").map((a) => a.key);
  const phases = byPhase({ result, executed });
  const failure = executed.error;
  const lines = [
    ...(result.epic && epicKey ? [`Epic: ${epicKey}${epicCreated ? " (created)" : ""}`] : []),
    ...section("Done", phases.map((p) => `${p.phase}: ${p.key ?? "no key"} (${p.what.join(", ")})`)),
    ...section("Epics edited", epicEdited.map((k) => `${k}: the description is rewritten`)),
    ...(executed.done.length === 0 && !failure ? ["", "nothing to publish"] : []),
    ...(sidecarPath ? ["", `sidecar: ${sidecarPath}`] : []),
  ];
  return lines.join("\n");
}

export function applyJson({ result, executed, sidecarPath }) {
  const phases = Object.fromEntries(byPhase({ result, executed }).map((p) => [p.phase, p.key]));
  const failure = executed.error;
  return {
    command: "apply",
    ok: failure === null,
    epic: executed.sidecar.currentEpic,
    phases,
    done: executed.done.map((a) => a.kind),
    sidecar: sidecarPath,
    warnings: result.warnings.map(({ code, message }) => ({ code, message })),
    ...(failure ? { error: "apply-failed", action: failure.action.kind, phase: failure.action.phase ?? null, message: failure.message } : {}),
  };
}

// ---------- not configured ----------

const MISSING_TEXT = {
  baseUrl: "the JIRA site address, such as https://yourcompany.atlassian.net",
  project: "the project key, the part of a ticket key before the dash",
  email: "the email address of your Atlassian account",
  token: "an API token, created in your Atlassian account settings; never pass it as a flag",
};

export function renderNotConfigured(missing) {
  return [`error[not-configured]: missing: ${missing.join(", ")}`, ...missing.map((m) => `  ${m}: ${MISSING_TEXT[m] ?? "a value the connection needs"}`)].join("\n");
}

export const notConfiguredJson = (command, missing) => ({ command, ok: false, error: "not-configured", missing });
