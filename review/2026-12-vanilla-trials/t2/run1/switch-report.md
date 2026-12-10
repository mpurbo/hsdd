**/hsdd-config simple-login.backend.1 --method vanilla: done.** The equality check printed nothing, and the derivative has no template brace left outside its two stamp lines.

**Files written** (all under `{sandbox t2}`; nothing committed, `git status` shows only the new files):
- `hsdd-context/simple-login.backend.1.md`, the generic phase context (stamp `spec` 40a9096).
- `hsdd-context/vanilla/simple-login.backend.1.md`, the vanilla derivative.
- `hsdd/templates/verification.md`, copied verbatim from the skill's template because it was missing. `cmp` confirms the copy is identical.

**Method:** vanilla, from `--method` and from conventions.

**Spec SHA:** 40a9096. `git -C hsdd status --porcelain -- spec contract adr conventions.md` printed nothing, so there is no `-dirty`. `hsdd/` is not a separate repo here, so the SHA is the project repo's HEAD.

**Phase:** Package, types and fixture rig. Tier gate-only, at most 6 tasks. The default gate `cd backend && npm run typecheck && npm test` replaces `node default`.

**Contents of the context:**
- One contract: `login-api@v1`, as `referenced`. The phase neither consumes nor produces it, but its Scope names it.
- ADR-001, ADR-002 and ADR-003, all accepted. ADR-001 comes in through the contract's `governed_by`.
- Node decision `simple-login.backend D1`, which the Scope cites.
- No open questions, so that section is omitted.
- Two Source lines, for the PRD and the RFC.
- No Contract replay or Grandfathered line, because the phase produces no contract.

**Warnings:** none. The profile is not standalone-spec-repo. The phase has no verification doc yet, and it has no dependency phases. The contract is `stable`, with `phase_ids: final`, and the plan has no pending governance entries.

**Plan file:** `hsdd-context/vanilla/simple-login.backend.1.plan.md` did not exist, and I did not write it.

**Project documents named in Rule 8:** none. The repo has no `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md` or `.cursor/rules/`. The conventions have no `**Project documents:**` line, so there is no missing path to report. The words `, and {each project document path}` are left out.

**Rule 9:** none written.

**Start the session with:**
`Implement hsdd-context/vanilla/simple-login.backend.1.md`

**Places where the text left two readings open, and the one I picked:**
- **Backticks on the gate command in the vanilla derivative.** The vanilla template has no backticks around `{gate command}`, and the filling rule says to write them "only when it is one bare command". The gate is a `&&` chain. I read it as the plan's single default gate string and wrote it in backticks in step 4 and step 7.
- **Rule 9 and "stack skills".** `conventions.md` lists `fp-rust` and `fp-kstream-*` under "Stack skills (optional)" with no language attached, and this is a TypeScript node. I did not count that as naming a tech skill for a language, so there is no Rule 9.
- **Referenced contracts.** The skill says a `referenced` subsection comes from a `{contract-id}@{version}` named in the Phase block. `login-api@v1` appears only inside the Scope text, and the phase has empty Consumes and Produces. I included it as `referenced`.
- **Reflow of template lines that lose a filled-in part.** With the agent review line empty and `, and {each project document path}` removed, the template's hard line breaks do not reflow. I filled the text in place and kept the original line breaks, so some lines are short or long (Rule 8 and steps 4, 6 and 7).
- **Spec SHA when `hsdd/` is not its own repo.** `git -C hsdd` resolves to the enclosing repo, so I took its HEAD as the SHA.
