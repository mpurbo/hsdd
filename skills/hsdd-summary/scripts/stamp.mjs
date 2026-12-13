// Input stamps: which files a page was built from, and whether they changed.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { listMd } from "./extract-plan.mjs";
import { chainFiles, HISTORY } from "./extract-checkpoint.mjs";

export function fileHash(path) {
  return "sha256:" + createHash("sha256").update(readFileSync(path)).digest("hex");
}

// Every file the plan page reads, relative to the project root, sorted.
export function planInputs(root) {
  const out = [];
  if (existsSync(join(root, "hsdd/conventions.md"))) out.push("hsdd/conventions.md");
  for (const dir of ["spec", "contract", "adr"]) for (const f of listMd(join(root, "hsdd", dir))) out.push(`hsdd/${dir}/${f}`);
  for (const f of ["glossary.json", "prose.json"]) if (existsSync(join(root, "hsdd/summary", f))) out.push(`hsdd/summary/${f}`);
  return out.sort();
}

// Every file the checkpoint page reads: the chain it walks (newest first,
// bounded), the atlas, the specs its status view names, and the prose store.
// A newer report or plan changes the set, so the page reads stale.
export function checkpointInputs(root) {
  const c = chainFiles(root);
  const out = [...c.progress.slice(0, HISTORY), ...c.plans.slice(0, HISTORY)];
  if (c.atlas) out.push(c.atlas);
  for (const p of planInputs(root)) if (!p.startsWith("hsdd/summary/")) out.push(p);
  if (existsSync(join(root, "hsdd/summary/checkpoint-prose.json"))) out.push("hsdd/summary/checkpoint-prose.json");
  return [...new Set(out)].sort();
}

// Every file the estimate reads: the plan inputs without the summary files,
// and the verification docs, so a phase that ships makes the estimate stale.
export function estimateInputs(root) {
  const verify = join(root, "hsdd/verify");
  const docs = existsSync(verify) ? readdirSync(verify).filter((f) => f.endsWith(".verification.md")).map((f) => `hsdd/verify/${f}`) : [];
  return [...planInputs(root).filter((p) => !p.startsWith("hsdd/summary/")), ...docs].sort();
}

export function hashInputs(root, paths) {
  return Object.fromEntries(paths.map((p) => [p, fileHash(join(root, p))]));
}

export function diffInputs(stamped, current) {
  const changed = [];
  const added = [];
  const removed = [];
  for (const [p, h] of Object.entries(current)) {
    if (!(p in stamped)) added.push(p);
    else if (stamped[p] !== h) changed.push(p);
  }
  for (const p of Object.keys(stamped)) if (!(p in current)) removed.push(p);
  return { changed, added, removed, fresh: !changed.length && !added.length && !removed.length };
}

// JSON that is safe inside a <script> element: no "<", ">", "&" or line
// separators survive literally, and JSON.parse still reads it back exactly.
export function safeJson(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function readPageStamp(html) {
  const m = /<script type="application\/json" id="hsdd-stamp">([^<]*)<\/script>/.exec(html);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch {
    return null;
  }
}
