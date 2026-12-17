import { mkdtempSync, cpSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { extractCheckpoint } from "../../skills/hsdd-summary/scripts/extract-checkpoint.mjs";
import { crossCheckCheckpoint } from "../../skills/hsdd-summary/scripts/checks-checkpoint.mjs";
import { stakeholderBottomLine } from "../../skills/hsdd-summary/scripts/summary.mjs";
import { TREE } from "./plan-fixture.mjs";

// The fixture tree's progress report and execution plan of 2026-10-02,
// rewritten into the v0.19 templates.
export const V19 = fileURLToPath(new URL("../fixtures/management-v19/", import.meta.url));
export const V19_FILES = ["2026-10-02-progress.md", "2026-10-02-execution-plan.md"];

// The checkpoint model of the fixture tree with those two files in place of
// its v0.18 ones, extracted from a throwaway copy. `texts` gives the text of
// a file by its name, in place of the fixture's.
export function extractV19(texts = {}) {
  const dir = mkdtempSync(join(tmpdir(), "hsdd-forms-"));
  try {
    cpSync(TREE, dir, { recursive: true });
    for (const f of V19_FILES) {
      if (Object.hasOwn(texts, f)) writeFileSync(join(dir, "hsdd/management", f), texts[f]);
      else cpSync(join(V19, f), join(dir, "hsdd/management", f));
    }
    return extractCheckpoint(dir, { specSha: "abc1234" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// The checkpoint model as the agent leaves it: C-6's "both" owner filled
// from the plan's Operating model (both build lanes).
export function completedCheckpoint(m = extractCheckpoint(TREE, { specSha: "abc1234" })) {
  m.plan.steps.find((s) => s.id === "C-6").lanes = ["API", "Web"];
  m.unparsed = [];
  return m;
}

// Page data as render builds it for the checkpoint page.
export function checkpointPage(model = completedCheckpoint(), extra = {}) {
  const checked = crossCheckCheckpoint(model);
  const prose = { "cp:verdict": "The first milestone landed on time; the second waits on one open question about where sessions live." };
  for (const ms of model.progress.milestones) prose[`cp:milestone:${ms.id}`] = "Plain words about what this milestone means for merchants.";
  for (const b of model.progress.blockers) prose[`cp:blocker:${b.rank}`] = "Plain words about what could slip and why.";
  const safe = stakeholderBottomLine(model);
  return { kind: "checkpoint", project: model.project, model, prose, gloss: {}, findings: checked.findings, computed: checked.computed, safe, readability: [], generated: "2026-10-02", ...extra };
}
