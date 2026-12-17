// The atlas script's one module that reads files and asks git. Every git
// call is a read: nothing here fetches, checks out or writes. It returns plain
// data; the status of a phase is decided elsewhere, from this data.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { toLines, headings } from "../md.mjs";
import { extractPlan } from "../extract-plan.mjs";

// An error the command prints as one line before it exits 1.
export class AtlasError extends Error {
  constructor(message) {
    super(message);
    this.name = "AtlasError";
  }
}

export function runGit(cwd, args) {
  try {
    return execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    const err = String(e.stderr ?? "").trim();
    throw new Error(`git ${args[0]} failed in ${cwd}${err ? `: ${err}` : ""}`);
  }
}

const out = (git, cwd, args) => git(cwd, args).trim();

const readIf = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "");

const isDir = (path) => existsSync(path) && statSync(path).isDirectory();

const subdirs = (dir) => (isDir(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : []);

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The branch that the conventions' `**Main line:**` names, `main` when the
// line is absent or empty.
const MAIN_LINE = /^\s*(?:[-*+]\s+)?\*\*Main line:\*\*(.*)$/;
export function mainBranch(conventionsText) {
  const m = String(conventionsText ?? "").split(/\r?\n/).map((l) => MAIN_LINE.exec(l)).find(Boolean);
  const branch = m?.[1].replace(/`/g, "").trim().split(/\s+/)[0].replace(/[.,;:]+$/, "");
  return branch || "main";
}

const isCommit = (git, cwd, ref) => {
  try {
    git(cwd, ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]);
    return true;
  } catch {
    return false;
  }
};

// The ref the atlas reads as the main branch: the override, else origin's
// copy of the branch, else the local branch. No fetch: the skill fetches first.
export function resolveMainRef(cwd, branch, override = null, git = runGit) {
  if (override != null && !isCommit(git, cwd, override)) throw new AtlasError(`--main-ref ${override}: not a commit in ${cwd}`);
  const ref = override ?? [`origin/${branch}`, branch].find((r) => isCommit(git, cwd, r));
  if (!ref) throw new AtlasError(`main branch not found: neither origin/${branch} nor ${branch} is a commit in ${cwd}`);
  return { ref, sha: out(git, cwd, ["rev-parse", "--short", `${ref}^{commit}`]) };
}

// One baseline line: the repository's top-level directory name, the short hash
// of HEAD, and the branch, or `(detached)` on a detached HEAD.
function baseline(git, dir) {
  let top;
  let sha;
  try {
    top = out(git, dir, ["rev-parse", "--show-toplevel"]);
    sha = out(git, dir, ["rev-parse", "--short", "HEAD"]);
  } catch {
    throw new AtlasError(`${dir}: not a git repository with a commit at HEAD`);
  }
  let branch = "";
  try {
    branch = out(git, dir, ["symbolic-ref", "-q", "--short", "HEAD"]);
  } catch {
    branch = "";
  }
  return `\`${basename(top)}@${sha}\` ${branch ? `(branch \`${branch}\`)` : "(detached)"}`;
}

// Phase ids with `verify/{id}.verification.md` in the tree of `ref`. `cwd` is
// `hsdd/`, so `verify/` is relative to it whether `hsdd/` is a submodule or a
// directory at any depth of the project's repository.
function verifiedOn(git, cwd, ref, phaseIds) {
  const listed = new Set(
    git(cwd, ["ls-tree", "-r", "-z", "--name-only", ref, "--", "verify/"])
      .split("\0")
      .map((p) => /^verify\/([^/]+)\.verification\.md$/.exec(p)?.[1])
      .filter(Boolean),
  );
  return new Set(phaseIds.filter((id) => listed.has(id)));
}

// Started work in one directory, from its phase context files:
// `hsdd-context/{id}.md` and `hsdd-context/{method}/{id}.md`.
function contextIds(dir, phaseIds) {
  const base = join(dir, "hsdd-context");
  const dirs = [base, ...subdirs(base).map((m) => join(base, m))];
  return phaseIds.filter((id) => dirs.some((d) => existsSync(join(d, `${id}.md`))));
}

// How an entry under `openspec/changes/` is matched to a phase (spec v0.19
// §5.3 leaves the rule to this script; hsdd-config names no rule for a change).
// A change names a phase when the name of its directory holds the phase's full
// id, dotted (`acme.api.2`) or with each dot as a dash (`acme-api-2`,
// `2026-10-01-acme-api-2-tokens`), and not as the start of a longer id
// (`acme-api-21`, `acme.api.2.1`). This is the rule of hsdd-seal's scan, and
// hsdd-config names a phase's own files by the full id as well. The short form
// of a phase heading (`api-2`) is not matched, because two nodes may share it.
const changeNames = (entry, id) =>
  new RegExp(`(?<![\\w.])${escapeRe(id)}(?![\\w]|\\.\\d)`).test(entry) ||
  new RegExp(`(?<![\\w])${escapeRe(id.replace(/\./g, "-"))}(?![\\w]|-\\d)`).test(entry);

// Started work in one directory, from its OpenSpec changes: only the
// directories directly under `openspec/changes/` count, and an archived change
// (under `archive/`) is not started work.
function changeIds(dir, phaseIds) {
  const entries = subdirs(join(dir, "openspec", "changes")).filter((e) => e !== "archive");
  return phaseIds.filter((id) => entries.some((e) => changeNames(e, id)));
}

// The rule of hsdd-seal's droppedPhaseIds: a `- **Status:** dropped` line
// between the phase's level-3 heading and the next heading of level 3 or above.
// The heading is the one the plan model records for the phase, so a short
// heading (`### api.3: ...`) is read as well as a full one.
const DROPPED = /^\s*-?\s*\*\*Status:\*\*\s*dropped\b/i;
function droppedIn(text, phases) {
  const ls = toLines(text);
  const hs = headings(ls);
  return phases
    .filter((p) => {
      const at = p.line - 1;
      const next = hs.find((h) => h.line > at && h.level <= 3);
      return ls.slice(at + 1, next ? next.line : ls.length).some((l) => DROPPED.test(l));
    })
    .map((p) => p.id);
}

function droppedIds(root, phases) {
  const files = [...new Set(phases.map((p) => p.sourceFile))];
  const ids = new Set(files.flatMap((f) => droppedIn(readIf(join(root, f)), phases.filter((p) => p.sourceFile === f))));
  return phases.map((p) => p.id).filter((id) => ids.has(id));
}

export function readInput(root, { date, repos = [], mainRef = null, git = runGit } = {}) {
  const hsdd = join(root, "hsdd");
  const model = isDir(join(hsdd, "spec")) ? extractPlan(root) : null;
  if (!model?.project.root) throw new AtlasError("no root spec found under hsdd/spec/");
  const repoDirs = repos.map((r) => {
    const dir = resolve(root, r);
    if (!isDir(dir)) throw new AtlasError(`--repo ${r}: not a directory`);
    return dir;
  });

  const main = resolveMainRef(hsdd, mainBranch(readIf(join(hsdd, "conventions.md"))), mainRef, git);
  const repoBaselines = [root, ...(existsSync(join(hsdd, ".git")) ? [hsdd] : []), ...repoDirs].map((d) => baseline(git, d));

  const phaseIds = model.phases.map((p) => p.id);
  const onMain = verifiedOn(git, hsdd, main.ref, phaseIds);
  const offMain = new Set(phaseIds.filter((id) => !onMain.has(id) && existsSync(join(hsdd, "verify", `${id}.verification.md`))));
  const startedIds = new Set([root, ...repoDirs].flatMap((d) => [...contextIds(d, phaseIds), ...changeIds(d, phaseIds)]));

  return {
    name: model.project.name,
    date,
    baselines: [...repoBaselines, `main branch: \`${main.ref}@${main.sha}\``],
    model,
    evidence: {
      onMain,
      offMain,
      started: new Set(phaseIds.filter((id) => startedIds.has(id))),
      dropped: new Set(droppedIds(root, model.phases)),
      resolvedOq: new Set(model.nodes.flatMap((n) => n.openQuestions).filter((q) => q.status === "RESOLVED").map((q) => q.id)),
    },
    warnings: model.unparsed.map((u) => `${u.file}:${u.line}: ${u.reason}`),
  };
}
