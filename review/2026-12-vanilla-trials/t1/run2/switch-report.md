## Report: /hsdd-config simple-login.backend.1 --method vanilla

Project: {sandbox t1}. Nothing was committed.

**Files written**
- {sandbox t1}/hsdd-context/simple-login.backend.1.md (generic phase context)
- {sandbox t1}/hsdd-context/vanilla/simple-login.backend.1.md (vanilla derivative)
- {sandbox t1}/hsdd/templates/verification.md. It was missing, so I copied the skill's template verbatim. It has `## Learnings`.

**Method:** vanilla. It comes from `--method` and from the conventions' `**Coding method:**` line.

**Spec SHA:** fbaf656. There is no `-dirty` warning, because `git -C hsdd status --porcelain -- spec contract adr conventions.md` printed nothing. `hsdd/` is a plain directory of the implementation repo, so the SHA is the repo's HEAD.

**Phase:** simple-login.backend.1, "Package, types and fixture rig". Tier gate-only, at most 6 tasks. The gate is `cd backend && npm run typecheck && npm test`, taken from the plan's Default gate.

**Equality check:** the diff printed nothing. No template brace is left in the derivative. The only braces left are the two stamp lines and the JSON example inside the inlined contract.

**Contents**
- The phase consumes and produces no contract.
- `login-api@v1` is inlined as `referenced`, because the Scope names it.
- ADR-001, ADR-002 and ADR-003 are inlined. ADR-001 and ADR-003 come in through the contract. All three are accepted.
- Node decision D1 is inlined, because the Scope cites it.
- There are no open questions, so that section is omitted.
- There is no Contract replay line, no Grandfathered line and no replay item in the Plan check, because the phase produces no contract.
- Rule 8 names the project documents AGENTS.md and ARCHITECTURE.md.
  - The conventions have no `**Project documents:**` line, so there is no missing path to report.
  - CLAUDE.md, CONTRIBUTING.md and `.cursor/rules/` do not exist.
- There is no Rule 9 (see (A) below).
- The agent review line and the submodule line are empty.

**Warnings:** none. The profile is not standalone-spec-repo. The Default gate line exists. All ADR files exist. No verification doc exists for this phase. The phase has no dependency phases. The contract is `stable` with `phase_ids: final`, and the plan has no unresolved request.

**The plan file** hsdd-context/vanilla/simple-login.backend.1.plan.md does not exist, and I did not write it.

**Start the session with:**
`Implement hsdd-context/vanilla/simple-login.backend.1.md`

## Readings I had to guess

**(A) The vanilla derivative, its template, its filling rules, the project documents, and steps 10 to 12 for the vanilla method**

1. Rule 9 (tech skills). `conventions.md` names `fp-rust` and `fp-kstream-*` only as optional "Stack skills", and there is no CLAUDE.md. This project is TypeScript. I read "names a tech skill" as "names a skill for a language the phase uses" and wrote no Rule 9. The text could also mean any tech skill named anywhere, which would give a Rule 9 for `fp-rust`.
2. The gate command's backticks in step 7. The rule says to write backticks "only when it is one bare command". The gate is three commands joined by `&&`. I treated it as one bare command string and wrote a single pair of backticks. The other reading is no backticks, because it is a compound.
3. The tier line under vanilla. The text says that "the plan" in a tier line is the plan file. I copied the superpowers line unchanged and did not reword "plan" to "plan file". The other reading is to substitute the words.
4. The empty `{baseline clause}`, `{agent review line}` and `{submodule line}`. I left no extra space where a clause is empty. I did not re-wrap lines, so some lines are longer than the template's wrapping. Text that stays, such as `, with `cmd``, was inserted inline. The skill gives no wrapping rule.
5. The Plan check's third item. I removed the whole line, because the phase produces nothing. The text says a phase that produces no contract has no such item.
6. `{each project document path}`. I wrote bare paths without backticks, in the order AGENTS.md, ARCHITECTURE.md, which is the order of step 2's fixed list. The text gives no formatting for the paths.
7. Step 4 of the Procedure for a node with no code. I copied the baseline clause as written, since this phase's Default gate exists. The text does not say how to treat a node that has none of the code yet. It leaves that to the session.

**(B) Everything else (generic phase context and other steps)**

1. The Referenced line with a single contract. I wrote the template's text literally, "use each only as this phase's Scope says", for one contract.
2. The format of the Source lines. I wrote `- Source: {path}, defines {ids}`, with the ids copied from the root's `**Defines:**` line minus the closing period. The template shows `defines {the ids ...}` and the filling rule describes the content, so I took the format from the template.
3. The order of the ADR Links lines and the ADR subsections. I used ADR number order for both. The Links rule does not say an order for ADRs.
4. The Node section. I wrote the field values without the node's own bold markup, as `- Owns: ...`, as the template shows.
5. The Goal when the Scope is a nested list. I de-indented each item by two spaces and kept the text verbatim.
6. Which `D{n}` the Phase block cites. I took "the `typecheck` and `test` scripts of D1" as a citation of D1 of this node. I inlined the whole D1 entry, nested bullets included, under `### simple-login.backend D1 · node decision`.
7. The SHA when `hsdd/` is not a separate repository. `git -C hsdd` resolves to the outer repo, and I used its short HEAD.
8. The ADR heading uses the frontmatter `status` (`accepted`) after the ` · `. The template says only `{status}`.
