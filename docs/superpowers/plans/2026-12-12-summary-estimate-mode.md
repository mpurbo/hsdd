# `hsdd-summary estimate` Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `summary.mjs estimate` computes PE, tier, team, task, line, critical path and shipped counts from the plan model, with no model step, and writes `hsdd/summary/estimate.md`.

**Architecture:** A pure module `estimate.mjs` turns a validated plan model plus a set of shipped phase ids into an `Estimate` value and renders it as Markdown. The `estimate` command in `summary.mjs` is the imperative shell: it extracts and validates, reads `hsdd/verify/`, writes the file. `check` learns to compare the file's input stamp.

**Tech Stack:** Node 20 ESM, `node:test`, no dependencies. Tests run from the repository root with `node --test test/`.

**Spec:** `docs/superpowers/specs/2026-12-12-summary-estimate-mode-design.md`

## Global Constraints

- Zero model tokens in the data path; the skill text for the mode is at most 15 lines.
- Nothing is written outside `hsdd/summary/`; the file is `hsdd/summary/estimate.md`.
- The extractor is imported from `extract-plan.mjs`; no second copy anywhere.
- A node with no plan is never counted as zero: it is listed under "Not counted".
- The command refuses (exit 1, findings printed, no file written) when the model has `unparsed` entries, schema errors, or cross-check errors.
- Exit codes as the other modes: 0 success, 1 refusal, 2 usage error (the dispatcher's existing behaviour for thrown errors and unknown commands).
- No em-dash anywhere in files you write (project prose rule); "load-bearing" is banned too.
- No commits to `main`; work stays on `feat/v0.16.0-estimate`. Commit messages end with the attribution line the harness gives; never push.

## Review Focus

- A leaf-parent whose spec has no `## Phase Plan`: listed as not counted, never as 0 PE.
- An internal node whose child id has no spec file: listed as not counted.
- A tree where every phase is shipped: remaining is 0, critical path length 0, no division by zero with `--rate`.
- `--rate 0`, `--rate abc`, `--rate -1`: usage error, nothing written.
- A phase whose `size` does not parse: listed under "Size not parsed", excluded from task and line sums, still counted as one PE.

---

### Task 1: The pure estimate module

**Files:**
- Create: `skills/hsdd-summary/scripts/estimate.mjs`
- Test: `test/estimate.test.mjs`

**Interfaces:**
- Consumes: the plan model shape from `extractPlan` (`nodes[]` with `id, kind, status, team, children, phases`; `phases[]` with `id, node, tier, size, taskCap, dependsOn`).
- Produces (all exported from `estimate.mjs`):
  - `parseSize(size: string | null): { files: number | null, lines: number | null, tasks: number | null }`
  - `criticalPath(phases: {id: string, dependsOn: string[]}[]): { length: number, ids: string[] } | { cycle: string[] }`
  - `estimate(model, opts: { shipped: Set<string>, rate: number | null }): Estimate`
  - `renderEstimate(est: Estimate, header: { generated: string, specSha: string, branch: string, inputs: Record<string, string> }): string`
  - `readEstimateStamp(text: string): { generated: string, specSha: string, inputs: Record<string, string> } | null`
  - `Estimate` = `{ total, shipped, remaining, byNode: {node, team, pe, shipped, tasks, lines}[], byTier: Record<'gate-only'|'spot-check'|'full-review'|'unknown', number>, byTeam: Record<string, number>, sizeNotParsed: string[], atCap: string[], path: {length, ids} | {cycle}, notCounted: {id, reason}[], mandays: number | null, rate: number | null }`

- [ ] **Step 1: Write the failing tests** in `test/estimate.test.mjs`. Build the model with `extractPlan` on `test/fixtures/auto/tree/06-planned` (path via `fileURLToPath(new URL(..., import.meta.url))`). Tests:
  - `parseSize("~6 files (~350 lines), <= 7 OpenSpec tasks")` equals `{files: 6, lines: 350, tasks: 7}`; `parseSize(null)` and `parseSize("large")` give all `null`.
  - `criticalPath` on `[a<-[], b<-[a], c<-[a], d<-[b,c]]` has `length 3` and `ids ["a","b","d"]` or `["a","c","d"]`; on `[a<-[b], b<-[a]]` returns an object with `cycle`; a `dependsOn` id that is not in the list is ignored.
  - `estimate(model, {shipped: new Set(), rate: null})` on 06-planned: `total 4`, `shipped 0`, `remaining 4`, `byTier` `{gate-only:1, spot-check:1, full-review:2, unknown:0}`, `byTeam` `{unassigned:4}`, `byNode` rows for `shop.api` (pe 2, tasks 11, lines 550) and `shop.web.app` (pe 2, tasks 12, lines 630), `path.length 2`, `notCounted []`, `mandays null`, `atCap []`.
  - With `shipped = new Set(["shop.api.1"])`: `shipped 1`, `remaining 3`, the `shop.api` row `shipped 1`, and the path computed over remaining phases only (length still 2, via `shop.web.app`).
  - With every phase shipped: `remaining 0`, `path.length 0`, `mandays` equals `0` when `rate` is `2`.
  - `rate: 2` with 4 remaining gives `mandays 2`.
  - A model whose phase size is `"TBD"`: that phase id is in `sizeNotParsed`, still in `total`, excluded from the sums.
  - Not counted: a copy of the model with `nodes[1].phases = []` and its phases removed lists `{id: "shop.web.app", reason: "leaf-parent with no phase plan"}`; a node of kind `internal` with `children: ["x.y"]` where no node `x.y` exists lists `{id: "x.y", reason: "listed as a child, no spec file"}`; a node with `status: "retired"` is never listed.
  - `renderEstimate` output contains `# Effort estimate`, the table row `| shop.api | 2 |`, a "Not counted" section only when `notCounted` is non-empty, the line `No rate known` when `rate` is null, and `readEstimateStamp(renderEstimate(...))` returns the header's `generated`, `specSha` and `inputs`. It contains no `—`.
- [ ] **Step 2: Run** `node --test test/estimate.test.mjs`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement `estimate.mjs`** with the signatures above, pure functions only (no `fs`). Rules to pin:
  - A phase is one PE. `tier` outside the three values counts under `unknown`.
  - `team` of a phase is its node's `team`, or `"unassigned"` when empty or null.
  - `atCap`: phases whose `taskCap` is `8` (the PE task limit in `hsdd-phase-plan`).
  - `criticalPath` runs over the phases not in `shipped`, with edges to shipped or unknown ids dropped; longest chain by phase count, memoised DFS, cycle detection by the visiting-state pattern already in `checks-plan.mjs`. In `estimate`, pass only unshipped phases.
  - Not counted: a node (not retired) of kind `leaf-parent` or `integration` with no phases; a node of kind `root` or `internal` with no children and no phases; and each id in any node's `children` that is not a node id.
  - `mandays` is `remaining / rate` rounded to one decimal, `null` without a rate.
  - `renderEstimate`: header comment `<!-- hsdd-estimate-stamp: {JSON} -->` on line 2 (JSON with `generated`, `specSha`, `inputs`), then `Computed on branch {branch}. Shipped means a verification doc exists in this working tree.`, then sections Totals, By leaf-parent, By review tier, By team, Phases at the task cap, Critical path (remaining phases), Size not parsed, Not counted, Effort. Omit a section that has no rows except Totals, Critical path and Effort. Ids in `code`.
- [ ] **Step 4: Run** `node --test test/estimate.test.mjs`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(summary): pure estimate module`.

### Task 2: The `estimate` command, input stamp and `check`

**Files:**
- Modify: `skills/hsdd-summary/scripts/summary.mjs` (dispatcher before the final usage line; `check` branch; usage string)
- Modify: `skills/hsdd-summary/scripts/stamp.mjs` (add `estimateInputs`)
- Test: `test/cli-estimate.test.mjs`

**Interfaces:**
- Consumes: Task 1 exports; `extractPlan`, `crossCheckPlan`, `schemaErrors`, `specSha`, `hashInputs`, `diffInputs`, `list` already in `summary.mjs`; `planInputs`, `listMd` from `stamp.mjs` and `extract-plan.mjs`.
- Produces: `estimateInputs(root: string): string[]` in `stamp.mjs`: `planInputs(root)` without the `hsdd/summary/` entries, plus `hsdd/verify/*.verification.md`, sorted. CLI: `main(["estimate", "--rate", "N", "-o", path], root)`.

- [ ] **Step 1: Write the failing tests** in `test/cli-estimate.test.mjs`, reusing the `run(root, ...argv)` helper pattern of `test/cli.test.mjs` (copy it; it is six lines). Copy `test/fixtures/auto/tree/06-planned` into a temp dir for each test. Tests:
  - `estimate` returns code 0, writes `hsdd/summary/estimate.md`, the file contains `| shop.api | 2 |`, and no other file under the temp dir changed (compare the file list before and after, ignoring `hsdd/summary/estimate.md`).
  - Writing `hsdd/verify/shop.api.1.verification.md` first makes the file report 1 shipped and 3 remaining.
  - `--rate 2` adds a manday line; `--rate 0`, `--rate abc` and `--rate -1` each return a thrown error or exit code not 0 and write no file.
  - A temp copy of `test/fixtures/tree` (two known `unparsed` entries) returns code 1, prints `unparsed`, and writes no file.
  - A project with no `hsdd/spec/` returns an error mentioning `hsdd/spec`.
  - Partial tree: truncate `hsdd/spec/shop.web.app.md` at its `## Phase Plan` heading (keep everything before it). Result: code 0, 2 PE total, and the file's Not counted section lists `shop.web.app`.
  - `-o hsdd/summary/x.md` writes there; `-o docs/x.md` and `-o hsdd/summary/x.html` are refused.
  - `check` after `estimate` prints `estimate.md: fresh`; after editing `hsdd/spec/shop.api.md` it prints `estimate.md: stale` and names the changed file; after adding a verify file it prints stale with that file under `added`. The existing `check` output for `.html` pages is unchanged (run an existing page-check assertion unchanged: `node --test test/cli.test.mjs`).
- [ ] **Step 2: Run** `node --test test/cli-estimate.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement.** In `summary.mjs`, add the `estimate` command: parse `a.rate` (must match a positive finite number, else `throw new Error("estimate: --rate must be a positive number")`); require `hsdd/spec/` (throw naming it); `extractPlan(root, {specSha: specSha(root)})`; refuse like `validate` does when `unparsed`, `schemaErrors` or `crossCheckPlan(...).errors` are non-empty, printing them with `list(...)` and returning 1 before touching the disk; read shipped ids from `hsdd/verify/*.verification.md` (strip the suffix); branch from `git -C hsdd rev-parse --abbrev-ref HEAD`, `"n/a"` on failure; output path from `-o`, default `hsdd/summary/estimate.md`, accepted only when it ends in `.md` and `insideDir(join(root, "hsdd/summary"), out)`; write `renderEstimate(...)` with `inputs: hashInputs(root, estimateInputs(root))` and today's date; print `wrote hsdd/summary/estimate.md (N PE, M shipped)`. In the `check` branch, after the page loop, if `hsdd/summary/estimate.md` exists, read its stamp with `readEstimateStamp` and report `estimate.md: fresh|stale` with the same changed/added/removed lines, and `no readable stamp; regenerate it` when the stamp is missing. Extend the usage string with `estimate [--rate PE/manday] [-o hsdd/summary/estimate.md]`.
- [ ] **Step 4: Run** `node --test test/cli-estimate.test.mjs test/cli.test.mjs test/cli-checkpoint.test.mjs`. Expected: all PASS.
- [ ] **Step 5: Commit** `feat(summary): estimate command and stamp check`.

### Task 3: Generated-file handling, skill text, docs, release

**Files:**
- Modify: `skills/hsdd-summary/SKILL.md`, `commands/hsdd-summary.md`, `docs/users-guide.md` (section "Estimating in PE before the first spec"), `CHANGELOG.md`
- Modify if it repeats the recipe: `docs/guide/guide.js`
- Test: `test/estimate-skill-text.test.mjs`, plus a seal/adopt assertion in `test/estimate-generated.test.mjs`

**Interfaces:**
- Consumes: the command and file name from Task 2.
- Produces: nothing later tasks rely on.

- [ ] **Step 1: Write the failing tests.**
  - `estimate-skill-text.test.mjs`: `skills/hsdd-summary/SKILL.md` contains `summary.mjs estimate`, `hsdd/summary/estimate.md` and the triggers `how many PE` and `effort from the specs`; its `estimate` section is at most 15 non-blank lines; none of the changed docs contains `—` or `load-bearing` (check only the lines this change added: compare against `git diff main -U0` for the file).
  - `estimate-generated.test.mjs`: run `hsdd-seal`'s scan and `hsdd-adopt`'s walk (use the entry functions the existing `test/seal-scan.test.mjs` and `test/seams-walk.test.mjs` call, with a tree that contains `hsdd/summary/estimate.md`) and assert the file is not reported as an owner document, a stale claim or an adoptable artifact. If the existing code already ignores `hsdd/summary/`, the test only pins that; if not, record the failure and fix the scan to skip `hsdd/summary/`.
- [ ] **Step 2: Run** both files. Expected: FAIL on the skill text; the generated-file test either passes (pinning existing behaviour) or fails and drives a fix.
- [ ] **Step 3: Write the text.**
  - `SKILL.md`: add `estimate` to the description triggers ("estimate the tree", "how many PE", "effort from the specs"; keep the Do NOT use list), a row in the Pages table (`hsdd/summary/estimate.md`, built from specs and `hsdd/verify/`, regenerate after any plan change or merged phase), and a mode section of at most 15 lines: precondition (every leaf-parent planned for an exact total; a partial tree is reported with a Not counted list), run `node hsdd/scripts/summary/summary.mjs estimate [--rate N]`, show the file, add no prose and do no counting, on a refusal show the findings. State that `hsdd-checkpoint` calibration supersedes it.
  - `commands/hsdd-summary.md`: one line naming the mode.
  - Users guide: in "Estimating in PE before the first spec", keep the PRD recipe and add a short paragraph before it: once the tree is planned, run `/hsdd-summary estimate`; what the file holds; what it cannot know (a phase bigger than one PE; shipped means the verify doc is in this working tree). Plain words, full sentences, per the guide's reader rules.
  - `CHANGELOG.md`: a `## [0.16.0]` entry under Unreleased's convention: Added the mode; no existing artifact rewritten; reinstall the thirteen skills and recopy `hsdd/scripts/summary/`.
- [ ] **Step 4: Run the whole suite** `node --test test/`. Expected: all PASS, including the sync and text tests that exist today. Fix any text test that pins the skill's line count or description.
- [ ] **Step 5: Run the command end to end** in a temp copy of `06-planned` and read the file once for layout. Expected: the table rows and the stamp line match Task 1's description.
- [ ] **Step 6: Commit** `docs(summary): estimate mode in the skill, guide and changelog`. Leave version bumps and tagging to the owner.
