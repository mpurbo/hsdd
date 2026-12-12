# `hsdd-summary estimate`: effort from the planned tree

Status: draft for approval. Target release: v0.16.0.

## Intent

The guide's "Estimating in PE before the first spec" recipe sizes a PRD with
a model, before any spec exists. Once `hsdd-auto` (or a person) has planned
every leaf-parent, the sizes are already written in the phase plans, and a
model run to recount them costs tokens and is less accurate than the plans.
The owner wants the effort figure computed from the specs, by script, with
the model doing almost nothing.

## Goals

- One command computes the effort from `hsdd/spec/` with no model step in the
  data path.
- Works on a full tree (all leaf-parents planned) and on a partial tree. A
  partial tree reports what it counted and what it could not.
- Refuses to print a total it cannot stand behind (parse gaps, failed
  cross-checks).

## Non-goals

- No new skill and no new slash command file beyond a mode of `hsdd-summary`.
- No estimate before a tree exists. The guide's PRD recipe stays as it is.
- No calendar outlook or velocity calibration. `hsdd-checkpoint` owns those
  and its report supersedes any estimate.
- No prose slots, no `prose.json`, no HTML page.

## Anti-goals

- A number that looks exact and is not: a node with no plan must never be
  silently counted as zero.
- A second copy of the plan extractor.

## Approaches considered

1. **Mode of `hsdd-summary` (chosen).** Imports `extractPlan`, the schema and
   the cross-checks that already live there. Read-only, derived, stamped:
   what the skill already is. Cost: the skill is described as a reading aid,
   so a planner may not look there. Mitigated by a guide pointer.
2. **Mode of `hsdd-spec`.** Would need a fourth copy of `extract-plan.mjs` and
   `md.mjs` plus a sync test, and gives a planning skill a reporting job.
3. **New `hsdd-estimate` skill.** Same extractor copy as 2, plus a new skill
   and command to maintain, for about 150 lines of script.

Chosen by the owner: option 1.

## Design

### Command

`node hsdd/scripts/summary/summary.mjs estimate [--rate PE/manday] [-o path]`

Run from the project root. Extracts the plan model in memory (the same call
as `extract plan`), runs `crossCheckPlan`, and writes
`hsdd/summary/estimate.md`. Exit 0 on success, 1 on a refusal with the
findings printed, 2 on a usage error, like the other modes.

### Counted units

A phase is one PE (spec: Phase Equivalent). Everything below is a sum or a
grouping of model fields, never a judgement:

| Section | Source |
|---------|--------|
| Total PE, planned | `phases` length |
| PE by leaf-parent | `phases` grouped by `node` |
| PE by review tier | `phases.tier` |
| PE by team | `nodes.team` of the phase's node, `unassigned` when empty |
| Tasks and lines | parsed from `phases.size` (`~N files (~N lines), <= N tasks`); a phase whose size does not parse is listed, not guessed |
| Phases at the task cap | `taskCap` equal to 8, or the highest cap in the tree when the plan uses a lower limit: the likeliest to split |
| Critical path | longest chain of `dependsOn` within each node, then across nodes through contract `phaseIds: final` edges; length in phases |
| Shipped / remaining | a phase is shipped when `hsdd/verify/{phase-id}.verification.md` exists in the working tree |
| Not counted | every `leaf-parent` node with no phases, and every `internal` node with no children, each by id |

Mandays: printed only when `--rate` is given or the newest progress report in
`hsdd/management/` has a parseable velocity row. Otherwise the file says
"no rate known". The checkpoint's calibration supersedes it when both exist.

### Refusals

The command refuses, and prints why, when:

- the model has `unparsed` entries, or `crossCheckPlan` returns errors;
- `hsdd/spec/` is missing;
- the critical path cannot be computed because a `dependsOn` entry is
  unresolved (the path section is replaced by the reason; counts still print
  only when the model itself validated).

### Output file

`hsdd/summary/estimate.md`, plain Markdown, no model prose. It opens with a
generated header: date, spec SHA, and one input hash line from `planInputs`.
`summary.mjs check` is extended to compare that hash and report the estimate
fresh or stale, as it does for the pages. Owner call: this path sits inside
the tree because the file is generated and stamped; `hsdd-seal` and
`hsdd-adopt` must therefore treat `hsdd/summary/` as generated, which the
implementation checks and a test pins.

### Skill and docs

- `skills/hsdd-summary/SKILL.md` gains an `estimate` mode of about 15 lines:
  when to use it, the command, "show the file, add nothing". The skill's
  description gains the triggers "estimate the tree", "how many PE",
  "effort from the specs".
- `commands/hsdd-summary.md` mentions the mode.
- The guide's estimating section keeps the PRD recipe and adds the after-spec
  path with a pointer to this command. The interactive guide is updated the
  same way if it repeats the recipe.
- The script lives in `skills/hsdd-summary/scripts/estimate.mjs`; no other
  skill carries a copy. Existing copy-sync rules for `hsdd/scripts/summary/`
  apply unchanged.

### Tests

On the `06-planned` auto fixture and a new partial fixture (one planned
leaf-parent, one leaf-parent without a plan, one internal node without
children): exact totals, grouping, the not-counted list, a shipped phase from
a verify file, `--rate`, refusal on `unparsed`, no write outside
`hsdd/summary/`, `check` fresh and stale, and a text test that the skill
names the command.

## Constraints and assumptions

- Zero model tokens in the data path; the model's only step is to run the
  command and show the file.
- "Shipped" reads the working tree, not git history. A phase merged on another
  branch that this checkout has not pulled counts as remaining. The file says
  which branch it was computed on.
- Counts are exact only when every leaf-parent is planned. A phase that fits
  the plan but exceeds one PE in reality is not detectable by a script; the
  task-cap list is the proxy.

## Left to the builder

- Exact Markdown layout of the file, within: tables, no model prose, ids as
  `code`.
- Task-cap rule when plans use different caps (use each plan's own `taskCap`
  and list phases equal to it).
- Whether `--rate` also accepts per-team rates (default: one rate, later if
  asked).

## Release

v0.16.0, branch `feat/v0.16.0-estimate`, CHANGELOG entry, spec chapter added
to `spec/hsdd-spec-v0_16.md` only if the output file is made normative; the
default is that it is not (a derived reading aid, like the pages).
