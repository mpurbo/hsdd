Switch for simple-login.backend.1 with method vanilla is done. The equality check printed nothing. I did not commit, did not write the plan file, and made no change under {hsdd}.

**Report (step 12)**
- **Method:** vanilla. The conventions line already says `vanilla`, and `--method vanilla` agrees with it.
- **Spec SHA:** 74616f0, with no `-dirty` warning. `hsdd/` is part of the project repo, not a submodule, and the Profile line is not declared, so there was no pointer check.
- **Files written**, all under {sandbox t2r}:
  - `hsdd-context/simple-login.backend.1.md`, the generic phase context.
  - `hsdd-context/vanilla/simple-login.backend.1.md`, the vanilla derivative.
  - `hsdd/templates/verification.md`. It was missing, so I copied the skill's template verbatim. It has `## Learnings`.
- **Contents of the context:** `login-api@v1` is the only contract and is inlined as `referenced`, because the Scope names it while Consumes and Produces say none. ADR-001, ADR-002 and ADR-003 are inlined as accepted. Node decision D1 is inlined. No open questions exist in the tree, so that section is omitted.
- **Derivative settings:** N is 6. The review tier is gate-only, so the agent review line in step 6 is empty. The submodule line in step 8 is empty. The gate is `cd backend && npm run typecheck && npm test`, and the step 4 baseline uses the same command from the node's `**Default gate:**` line. The Plan check has no replay item, because the phase produces no contract. There is no Rule 9, because the only tech skills the conventions name are `fp-rust` and `fp-kstream-*`, and the node is TypeScript.
- **Project documents:** Rule 8 names none. The conventions have no `**Project documents:**` line, and no `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md` or `.cursor/rules/` exists at the repo root. The sentence ends after "loads". No path from the conventions line is missing.
- **Plan file:** `hsdd-context/vanilla/simple-login.backend.1.plan.md` does not exist, and I did not write it.
- **Warnings:** none. There is no verification doc yet, there are no dependency phases, the contract is stable with `phase_ids: final`, and there are no pending requests.
- **Entry prompt:** `Implement hsdd-context/vanilla/simple-login.backend.1.md`

**Places where the text left two readings open**
- Rule 1's tier line says "the plan" is the plan file under vanilla, but the same sentence says the tier line is copied with no word replaced. I copied it unchanged: `no design discussion in the plan; slim verification doc`.
- The Contracts section says a contract's headings are copied at the level they have, while the Interface body begins with a `### Errors` heading. I copied the body as written, so `### Errors`, `### POST /api/login` and `### GET /api/me` sit at the same level as the `### login-api@v1 · referenced · stable` heading and the ADR headings. The ` · ` in the heading tells them apart.
- The Referenced line template wraps awkwardly once the braces are filled. I filled it in place and kept the template's line breaks, which leaves a short first line: `Referenced: login-api@v1. Not consumed or`.
- The generic Discipline "Commits" line and the "Verification doc" line take {phase-id} and {review tier}. I filled them in place without re-wrapping.
- The text does not say how to classify `login-api@v1`, which the Scope names only inside backticks. I read it as named in the Phase block, so it gets a `referenced` subsection, and I took the ADR set from the phase's Governed by plus the contract's `governed_by` frontmatter.
- A Source line's ids come from the root's Defines line without its closing period: `defines US-1 to US-3, AC-1.1 to AC-3.1` and `defines RFC §1 to §10`. The path stands alone, without the section notes the node field adds.
