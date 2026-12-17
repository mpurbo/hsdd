import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const skill = (s) => readFileSync(join(ROOT, "skills", s, "SKILL.md"), "utf8");
const norm = (t) => t.replace(/\s+/g, " ").trim();

// The shared text of spec 12.1, read from the spec's quoted block so the skills cannot drift from it.
const spec = readFileSync(join(ROOT, "spec", "hsdd-spec-v0_11.md"), "utf8");
const quoted = spec.split("\n").slice(spec.split("\n").findIndex((l) => l.startsWith("> When your arguments contain")))
  .filter((l, i, a) => a.slice(0, i + 1).every((x) => x.startsWith(">"))).map((l) => l.replace(/^> ?/, ""));
const SHARED = quoted.join("\n");
const ITEMS = SHARED.split(/\n(?=\d\. )/).slice(1).map((s) => norm(s));

const SIX = ["hsdd-spec", "hsdd-adr", "hsdd-contract", "hsdd-phase-plan", "hsdd-reconcile", "hsdd-intake"];
const GATE = { "hsdd-phase-plan": "## Phase Design Checklist" };

function unattended(s) {
  const t = skill(s);
  const i = t.indexOf("\n## Unattended runs\n");
  assert.ok(i >= 0, `${s} has no ## Unattended runs`);
  const rest = t.slice(i + 1);
  const next = rest.slice(3).search(/\n## /) + 3;
  return { section: rest.slice(0, next), next: rest.slice(next + 1).split("\n")[0] };
}

test("the spec's shared block has six numbered items", () => assert.equal(ITEMS.length, 6));

for (const s of SIX) test(`${s} has ## Unattended runs immediately before its quality gates`, () => {
  const { section, next } = unattended(s);
  assert.equal(next, GATE[s] ?? "## Quality Gates");
  assert.ok(norm(section).includes(norm(SHARED.split("\n\n")[0])), "opening paragraph");
  for (const item of ITEMS) assert.ok(norm(section).includes(item), `item: ${item.slice(0, 40)}`);
  assert.ok(section.includes("| Ask point | Disposition | Class |"));
  assert.ok(section.indexOf("| Ask point") > section.indexOf("6. Where the table says"));
});

test("hsdd-spec carries Touch and Citation touch", () => {
  const t = norm(skill("hsdd-spec"));
  assert.ok(t.includes("**Touch.** Invoked as `touch {node}: {reason}`"));
  assert.ok(t.includes("Never edit the node's `## Phase Plan`, except under the Citation touch paragraph"));
  assert.ok(t.includes("**Citation touch.**") && t.includes("`citation touch {file}: move its citations to the current versions`"));
  assert.ok(t.includes("(accepted RFC | approved PRD | draft | braindump | ticket | incident)"));
  assert.ok(t.includes("Promote `{node}` from as-built to governed with this decomposition?"));
  assert.ok(t.includes("informative only, not decomposed"));
});

test("hsdd-adr and hsdd-contract carry Citation touch; adr carries Amendments and governed_by", () => {
  for (const s of ["hsdd-adr", "hsdd-contract"]) assert.ok(norm(skill(s)).includes("**Citation touch.**"), s);
  const a = norm(skill("hsdd-adr"));
  assert.ok(a.includes("front-matter field `governed_by: [ADR-NNN, ...]`"));
  assert.ok(a.includes("**Amendments.**") && a.includes("`- {YYYY-MM-DD}: {what changed and why}` under `## Amendments`"));
});

test("hsdd-contract quotes its own breaking-amend rule", () => {
  const c = norm(skill("hsdd-contract"));
  const rule = "under an unattended run, a breaking change to a `stable` contract under `compatibility: versioned` is returned to the orchestrator";
  assert.ok(norm(unattended("hsdd-contract").section).includes(rule));
  assert.ok(c.includes("governed_by: [ADR-001]") && c.includes("G1:") && c.includes("- Breaking:"));
  assert.ok(c.includes("reads \"in this step's changes\""));
});

test("conventions template names hsdd-auto's report step as a management writer", () => {
  const t = readFileSync(join(ROOT, "skills", "hsdd-spec", "templates", "conventions.md"), "utf8");
  assert.ok(t.includes("and `hsdd-auto`'s report step, for an intake record's `## Produced`"));
});

test("hsdd-phase-plan append mode may rewrite an unshipped phase in place", () => {
  const t = norm(skill("hsdd-phase-plan"));
  assert.ok(t.includes("When the invoking prompt names an unshipped phase, append mode may rewrite it in place; the phase keeps its id, and the new emission date line of the pending section names the rewrite."));
});

test("hsdd-reconcile has align as the step after 13", () => {
  const t = skill("hsdd-reconcile");
  const i13 = t.indexOf("\n13. **Sweep resolved questions.**");
  const i14 = t.indexOf("\n14. **Align.**");
  assert.ok(i13 > 0 && i14 > i13, "step 14 follows step 13");
  assert.ok(t.indexOf("\n## Entry Handling") > i14);
  const n = norm(t);
  assert.ok(n.includes("/hsdd-reconcile align {node ids or all} after {what changed}"));
  for (const part of ["moves every live citation of a contract version", "re-derives each phase gate's contract and guarantee arguments", "checks that every phase id named in a contract's `produced_by`", "as a routed item for the owning skill, never rewriting a phase's scope itself", "It drains nothing and flips nothing unless the invocation also names those steps."]) assert.ok(n.includes(part), part);
  assert.ok(n.includes("- [ ] Every change align made is a citation or a gate argument."));
  assert.ok(n.includes("No step kind invokes reconcile's grandfather marking, discharge, the migrated-consumer move or retirement (its steps 8 and 9)"));
  assert.match(t.slice(0, t.indexOf("\n---\n", 4)), /align the plans after the contract moved/);
  assert.ok(n.includes("step 13's sweep of resolved open questions and its trigger words are unchanged"));
});

test("hsdd-intake carries the handoff block section with the kind table", () => {
  const t = skill("hsdd-intake");
  const n = norm(t);
  assert.ok(t.includes("\n## Handoff block\n"));
  assert.ok(t.indexOf("\n## Handoff block\n") < t.indexOf("\n## Unattended runs\n"));
  assert.ok(t.includes("```hsdd-handoffs") && n.includes('"version": 1'));
  for (const kind of ["mid-level-spec", "graft", "promote", "spec-touch", "adr-update", "contract-touch", "citation-touch", "phase-plan-append", "align"]) assert.ok(t.includes(`\`${kind}\``), kind);
  assert.ok(t.includes("| Kind | Skill | Target |"));
  assert.ok(n.includes("**`cites-superseded`** holds when any of the target's files contains a superseded string"));
  assert.ok(n.includes("A `structural` record's block has an empty `handoffs` list"));
  assert.ok(n.includes("The handoff block, when present, lists the same handoffs as the prose, in the same order, with the same prompts."));
  assert.ok(n.includes("ticket | incident | braindump"));
});

test("hsdd-intake's record template lists what the report step appends to ## Produced (run finding R-5)", () => {
  const n = norm(skill("hsdd-intake"));
  assert.ok(n.includes("{a ledger: nodes grafted, contracts bumped (id@v), contracts added (id@v), ADRs proposed, ADRs amended, phases appended (ids)."), "the ledger line");
  const s = norm(spec);
  assert.ok(s.includes("the contracts bumped (`id@v`), the contracts added (`id@v`), the ADRs proposed and amended, and the nodes grafted"), "spec 10.9");
});

// Run finding R-6: who moves the copy of a child's lines in its parent's file.
const COPY_RULE = "A copy of a child node's header lines in its parent's spec (the parent's embedded summary of the child, child-node table or DAG) is the parent's text: the citation touch on the parent moves the source citations in it, matching the child's own `Sources` entry when that has already moved, and a citation touch on the child changes only the child's own file.";

test("the citation-touch rule says the parent's touch moves the copies of a child's lines (run finding R-6)", () => {
  for (const s of ["hsdd-spec", "hsdd-adr", "hsdd-contract"]) assert.ok(norm(skill(s)).includes(`- ${COPY_RULE}`), s);
  assert.ok(norm(spec).includes(`- ${COPY_RULE}`), "spec 12.4");
  const template = norm(readFileSync(join(ROOT, "skills", "hsdd-auto", "scripts", "templates", "steps", "citation-touch.md"), "utf8"));
  assert.ok(template.includes("On a child node, change only its own file: the copy of its lines in the parent's spec is the parent's touch's (§12.4)."), "template");
  assert.ok(norm(spec).includes("On a child node, change only its own file: the copy of its lines in the parent's spec is the parent's touch's (§12.4)."), "spec C.3");
  assert.ok(norm(spec).includes("| `citation-touch` | the target's file (on a node, never its parent's spec, whose copy of the node's lines the parent's own touch moves, §12.4);"), "spec 7.3");
});

// The ask-point table of each skill, as a spec's 12.1 gives it: the bold skill heading, then its pipe
// lines. v0.11.0 gives each of the six skills a table; v0.14.0 gives four of them rows to add.
const specLines = spec.split("\n");
const spec14 = readFileSync(join(ROOT, "spec", "hsdd-spec-v0_14.md"), "utf8");
const spec14Lines = spec14.slice(spec14.indexOf("\n### 12.1 The unattended tables\n"), spec14.indexOf("\n### 12.2 Step texts\n")).split("\n");
const tableIn = (lines, s) => {
  const i = lines.findIndex((l) => l === `**\`${s}\`**`);
  if (i < 0) return null;
  const rows = [];
  for (let k = i + 1; k < lines.length; k++) {
    if (lines[k].startsWith("|")) rows.push(lines[k]);
    else if (rows.length > 0) break;
  }
  return rows;
};
// v0.19 chapter 7 supersedes the ask point of one hsdd-phase-plan row: §8.3 gives its new words.
const spec19 = readFileSync(join(ROOT, "spec", "hsdd-spec-v0_19.md"), "utf8");
const WAIT_ASK_POINT = spec19.match(/the row of its unattended table reads "([^"]+)"/)?.[1];
const supersede = (s, rows) => {
  if (s !== "hsdd-phase-plan") return rows;
  assert.ok(WAIT_ASK_POINT, "the ask point of v0.19 8.3");
  const i = rows.findIndex((r) => / on a question with no minted id \|/.test(r));
  assert.ok(i >= 0, "the v0.11.0 row that v0.19 supersedes");
  return rows.with(i, rows[i].replace(/^\| [^|]+\|/, `| ${WAIT_ASK_POINT} |`));
};
const specTable = (s) => {
  const rows = tableIn(specLines, s);
  assert.ok(rows !== null, `no table heading for ${s}`);
  return supersede(s, rows);
};
// The rows v0.14.0 adds, without the table's two header lines.
const addedRows = (s) => (tableIn(spec14Lines, s) ?? []).slice(2);
const GAIN_ROWS = ["hsdd-spec", "hsdd-phase-plan", "hsdd-contract", "hsdd-reconcile"];

for (const s of SIX) test(`${s} carries every row of its spec 12.1 table`, () => {
  const rows = specTable(s);
  assert.ok(rows.length >= 4, `rows found for ${s}`);
  const section = norm(unattended(s).section);
  for (const row of rows) assert.ok(section.includes(norm(row)), `${s}: ${row.slice(0, 70)}`);
});

test("v0.14.0 12.1 gives rows to four skills, six rows in all", () => {
  assert.ok(spec14Lines.length > 10, "the section of the v0.14 specification");
  assert.deepEqual(SIX.filter((s) => addedRows(s).length > 0).sort(), [...GAIN_ROWS].sort());
  assert.equal(GAIN_ROWS.reduce((n, s) => n + addedRows(s).length, 0), 6);
});

// hsdd-intake is left out: v0.13.0 gave its table a row, which the sweep tests hold.
for (const s of SIX.filter((x) => x !== "hsdd-intake")) test(`${s}'s table is the rows of v0.11.0 12.1 followed by the rows of v0.14.0 12.1, word for word`, () => {
  const mine = unattended(s).section.split("\n").filter((l) => l.startsWith("|"));
  assert.deepEqual(mine, [...specTable(s), ...addedRows(s)]);
});

test("hsdd-spec's Touch paragraph is the one v0.14.0 12.1 quotes", () => {
  const open = "**Touch** paragraph (v0.11.0 §12.1) reads: \"";
  const i = spec14.indexOf(open);
  assert.ok(i >= 0, "the quoted paragraph");
  const quoted = norm(spec14.slice(i + open.length, spec14.indexOf("\"\n", i + open.length)));
  assert.ok(quoted.startsWith("Invoked as `touch {node}: {reason}`") && quoted.endsWith("record each change as a decision."), quoted);
  assert.ok(quoted.includes("its row of the child-node table, the labels of its edges, and its embedded child block in a parent that has one."));
  const t = skill("hsdd-spec");
  const j = t.indexOf("**Touch.**");
  assert.equal(norm(t.slice(j, t.indexOf("\n\n", j))), `**Touch.** ${quoted}`);
});

// Every section or paragraph the build added, from its marker to the next `## ` heading (or end of file).
const BANNED = new RegExp(["load", "bearing"].join("-"), "i");
const ADDED = {
  "hsdd-spec": ["## Touch and Citation Touch", "## Unattended runs"],
  "hsdd-adr": ["**Amendments.**", "## Unattended runs"],
  "hsdd-contract": ["**Citation touch.**", "## Unattended runs"],
  "hsdd-phase-plan": ["## Unattended runs"],
  "hsdd-reconcile": ["## Align Mode", "## Unattended runs"],
  "hsdd-intake": ["## Handoff block", "## Unattended runs"],
};
test("everything the build added is free of em dashes and the banned phrase", () => {
  for (const [s, markers] of Object.entries(ADDED)) {
    const text = skill(s);
    for (const m of markers) {
      const i = text.indexOf(m);
      assert.ok(i >= 0, `${s}: ${m}`);
      const j = text.indexOf("\n## ", i + m.length);
      const body = text.slice(i, j < 0 ? undefined : j);
      assert.ok(!body.includes("\u2014") && !BANNED.test(body), `${s}: ${m}`);
    }
  }
  for (const s of ["hsdd-adr", "hsdd-contract", "hsdd-spec"]) {
    const text = skill(s), i = text.indexOf("**Citation touch.**");
    assert.ok(i >= 0 && !text.slice(i, text.indexOf("\n## ", i)).includes("\u2014"), s);
  }
});
