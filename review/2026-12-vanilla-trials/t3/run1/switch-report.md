/hsdd-config simple-login.backend.2 --method vanilla is done. The equality check printed nothing. I did not commit, and nothing under {hsdd} was touched.

**Files written** (both untracked in the project):
- {sandbox t3}/hsdd-context/simple-login.backend.2.md (generic phase context)
- {sandbox t3}/hsdd-context/vanilla/simple-login.backend.2.md (vanilla derivative)

**Method:** vanilla, from `--method` and from conventions.md.

**Spec SHA:** 4d2f557, not dirty.

**Contents:**
- The phase is full-review, size N=7.
- The gate resolves to `cd backend && npm run typecheck && npm test` from the plan's Default gate. It is also the baseline clause of step 4.
- The Contracts section holds one subsection, `login-api@v1 · referenced · stable`. The phase consumes and produces nothing, but its Scope names `login-api@v1`.
- The Decisions section holds ADR-001, ADR-002 and ADR-003. ADR-001 is in the phase's Governed by. ADR-003 is in the contract's `governed_by`. ADR-002 is named in ADR-003's Consequences. No node decision is cited and there are no open questions.
- The Discipline section has a Referenced line and no Contract replay or Grandfathered line, because the phase produces no contract.
- Links has two Source lines, for the PRD and the RFC.
- The agent review line is present at step 6 because the tier is full-review.
- The submodule line is empty.

**Project documents:** none exist and the conventions have no `**Project documents:**` line. Rule 8 ends after "loads". No path was reported as missing. There is no Rule 9, because no tech skill is named.

**Warnings and stops:**
- None. No stop applied and no profile check was needed, because the profile is not standalone-spec-repo.
- There is no verification doc for backend.2 yet.
- The dependency phase backend.1 has its verification doc.
- Contract `login-api` is stable with `phase_ids: final`.

**Verification template:** `hsdd/templates/verification.md` already exists, has `## Learnings` and is identical to the skill's. Nothing was copied.

**Plan file:** `hsdd-context/vanilla/simple-login.backend.2.plan.md` does not exist and was not written.

**Entry prompt:** `Implement hsdd-context/vanilla/simple-login.backend.2.md`

**Open readings, one line each:**
- Spec SHA: `hsdd/` is a plain directory of this single repo, not a submodule or its own repo. I read `git -C hsdd rev-parse --short HEAD` as the enclosing repo's HEAD, 4d2f557, and ran the dirty check the same way.
- Step 4's baseline clause is `, with ` plus the gate in backticks, so the sentence reads "already has, with `...`. A node with no code yet has none". The skill's text states the clause but not its grammar, and I left the join as the template gives it.
- ADR-002 is inlined only because ADR-003, which is itself inlined, names it. I took "every ADR that an inlined ADR names" to apply there, although ADR-002 is in neither the phase's nor the contract's Governed by.
- Rule 1 and the tier line: I put the tier line after a space with no period, as `Review tier full-review: design rationale for every non-obvious choice; full verification doc.` The period in that line is the template's own.
- The agent review sentence at step 6 and the baseline clause at step 4 are inserted into lines the template already wraps. I did not reflow them, so those two lines run longer than their neighbours.
