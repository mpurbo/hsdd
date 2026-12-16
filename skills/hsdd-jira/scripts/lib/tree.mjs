// Read an HSDD spec tree into the phases hsdd-jira publishes. Reads files;
// the extractor does the parsing, this module adds a state and a context file.
import { existsSync, lstatSync, readFileSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { isAbsolute, join, relative, sep } from "node:path";
import { toLines, headings, plain, sections, sectionName } from "../md.mjs";
import { extractPlan, codingMethod } from "../extract-plan.mjs";
import { MAX_ATTACHMENT } from "./desired.mjs";

const PLACEHOLDER = /[{}]/;
const EMPTY_VALUE = /^(none|tbd|n\/a|-)?$/i;

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Known ids present in a text, in order of first appearance. A boundary on
// both sides keeps `shop.api.1` out of `shop.api.10`.
function idsIn(text, ids) {
  return ids
    .map((id) => ({ id, m: new RegExp(`(?<![\\w.])${escapeRe(id)}(?![\\w]|\\.\\d)`).exec(text) }))
    .filter((f) => f.m)
    .sort((a, b) => a.m.index - b.m.index)
    .map((f) => f.id);
}

// A verification doc is signed when its Sign-off section has a Reviewer / date
// line with a real value: not empty, not a placeholder, not none.
export function isSignedDoc(text) {
  const ls = toLines(text);
  const sec = sections(ls, 2).find((s) => /^sign-off/i.test(sectionName(s.title)));
  if (!sec) return false;
  const re = /^\s*-?\s*\*{0,2}Reviewer\s*\/\s*date\*{0,2}:\s*/i;
  const line = ls.slice(sec.start, sec.end).find((l) => re.test(l));
  if (line === undefined) return false;
  const v = plain(line.replace(re, "").trim()).trim();
  return v !== "" && !PLACEHOLDER.test(v) && !EMPTY_VALUE.test(v);
}

// Phase ids whose section carries a `- **Status:** dropped` line.
export function droppedIds(specText, phaseIds) {
  const ls = toLines(specText);
  const all = headings(ls);
  const out = [];
  all.filter((h) => h.level === 3).forEach((h) => {
    const [id] = idsIn(h.text, phaseIds);
    if (!id) return;
    const next = all.find((x) => x.line > h.line && x.level <= 3);
    const stop = next ? next.line : ls.length;
    if (ls.slice(h.line + 1, stop).some((l) => /^\s*-?\s*\*\*Status:\*\*\s*dropped\b/i.test(l))) out.push(id);
  });
  return out;
}

// Whether `path` lies inside the directory `dir`; both are real paths.
const inside = (dir, path) => {
  const rel = relative(dir, path);
  return rel !== "" && !isAbsolute(rel) && rel.split(sep)[0] !== "..";
};

// The context file of a phase: { context, refused }. The method's derivative first, then the generic
// file; the first candidate that exists decides, and a refused derivative does not fall back to the
// generic file. The openspec method has no derivative directory. `{id}.plan.md` is never picked.
// Only a regular file whose real path is inside the repository is used: a symbolic link, anything
// else that is not a regular file, and a file reached through a link out of the repository are
// refused, with why. A file over the attachment limit is measured and not read (its digest is null).
export function contextFile(root, dir, method, phaseId) {
  const candidates = method === "openspec" ? [`${dir}/${phaseId}.md`] : [`${dir}/${method}/${phaseId}.md`, `${dir}/${phaseId}.md`];
  for (const rel of candidates) {
    const full = join(root, rel);
    let stat;
    try {
      stat = lstatSync(full);
    } catch {
      continue; // no such file
    }
    const refuse = (why) => ({ context: null, refused: { path: rel, why } });
    if (stat.isSymbolicLink()) return refuse("a symbolic link");
    if (!stat.isFile()) return refuse("not a regular file");
    if (!inside(realpathSync(root), realpathSync(full))) return refuse("outside the repository");
    if (stat.size > MAX_ATTACHMENT) return { context: { path: rel, size: stat.size, digest: null }, refused: null };
    const bytes = readFileSync(full);
    return { context: { path: rel, size: bytes.length, digest: createHash("sha256").update(bytes).digest("hex") }, refused: null };
  }
  return { context: null, refused: null };
}

const WHAT = [
  [/\/tier$/, "review tier left out"],
  [/\/dependsOn$/, "dependencies not linked"],
  [/^\/phases\/-$/, "phase not published"],
];

const warningOf = (u) => {
  const what = WHAT.find(([re]) => re.test(u.path))?.[1] ?? "phase field left out";
  return { code: "unparsed", message: `${u.file}:${u.line}: ${u.reason}; ${what}` };
};

// The extractor reports every level-3 section with a bullet list under the Phase Plan that is not a
// phase. A phase heading carries its id or its number, so a section whose title holds no digit, such
// as "Decisions", is not a phase section and gives no warning. A reason that quotes no title is kept.
const notAPhaseSection = (u) => {
  if (u.path !== "/phases/-") return false;
  const title = /^the phase section "(.*)" could not be read/s.exec(u.reason)?.[1];
  return title !== undefined && !/\d/.test(title);
};

// A row of a node's summary table that has no readable section, and that no section warning above
// covers: its phase is not published, so it warns. A heading without a digit lands here.
const tableOnlyWarnings = (node) => (node.tableOnly ?? []).map((row) => ({
  code: "unparsed",
  message: `${node.sourceFile}${row.line ? `:${row.line}` : ""}: the phase ${row.id} is in the summary table, but no section of it can be read; phase not published`,
}));

const stateOf = (phase, node, signed, dropped) => {
  if (node?.status === "retired") return "retired";
  if (dropped) return "dropped";
  if (signed) return "done";
  if (/\(retro\)\s*$/i.test(phase.name)) return "retro";
  return "open";
};

const readIf = (path) => (existsSync(path) ? readFileSync(path, "utf8") : null);

export function readTree(root, { contextDir = "hsdd-context" } = {}) {
  if (!existsSync(join(root, "hsdd", "spec"))) {
    throw Object.assign(new Error(`no hsdd/spec directory under ${root}`), { code: "no-tree" });
  }
  const plan = extractPlan(root);
  const method = codingMethod(readIf(join(root, "hsdd", "conventions.md")) ?? "");
  const nodes = new Map(plan.nodes.map((n) => [n.id, n]));
  const phaseIds = plan.phases.map((p) => p.id);
  const droppedByFile = new Map();
  const droppedIn = (file) => {
    if (!droppedByFile.has(file)) droppedByFile.set(file, new Set(droppedIds(readIf(join(root, file)) ?? "", phaseIds)));
    return droppedByFile.get(file);
  };
  const phases = plan.phases.map((p) => {
    const node = nodes.get(p.node);
    const doc = readIf(join(root, "hsdd", "verify", `${p.id}.verification.md`));
    const found = contextFile(root, contextDir, method, p.id);
    return {
      id: p.id,
      node: p.node,
      name: p.name,
      state: stateOf(p, node, doc !== null && isSignedDoc(doc), droppedIn(p.sourceFile).has(p.id)),
      scope: p.scope,
      verification: p.verification,
      gate: p.resolvedGate,
      tier: p.tier,
      size: p.size,
      dependsOn: p.dependsOn,
      consumes: p.consumes.map((c) => c.ref),
      produces: p.produces.map((c) => c.ref),
      governedBy: p.governedBy,
      contingentOn: p.contingentOn,
      sourceFile: p.sourceFile,
      context: found.context,
      contextRefused: found.refused,
    };
  });
  const rootNode = nodes.get(plan.project.root);
  return {
    root: { id: plan.project.root, name: plan.project.name, purpose: rootNode?.purpose ?? null, sourceFile: rootNode?.sourceFile ?? null },
    method,
    phases,
    nodeIds: plan.nodes.map((n) => n.id),
    warnings: [
      ...plan.unparsed.filter((u) => u.path.startsWith("/phases") && !notAPhaseSection(u)).map(warningOf),
      ...plan.nodes.flatMap(tableOnlyWarnings),
    ],
  };
}
