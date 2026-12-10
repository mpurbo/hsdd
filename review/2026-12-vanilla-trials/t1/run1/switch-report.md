Phase context switch for simple-login.backend.1, method vanilla (from `--method`; conventions also say vanilla).

**Files written** (all under {sandbox t1}, nothing committed):
- hsdd-context/simple-login.backend.1.md (generic phase context)
- hsdd-context/vanilla/simple-login.backend.1.md (vanilla derivative)
- hsdd/templates/verification.md: it was missing, so I copied the skill's template verbatim, and the copy is identical.
- No plan file was written, and none existed.

**Spec SHA:** fbaf656. `git status --porcelain -- spec contract adr conventions.md` printed nothing, so there is no `-dirty` and no warning.

**Equality check:** the diff printed nothing, so the generic body equals the text between the markers.

**Contents:**
- Contracts: login-api@v1 as `referenced`. The phase consumes and produces none, but its Scope names the contract.
- Decisions: ADR-001, ADR-002 and ADR-003, all accepted, plus node decision D1, cited in the Scope.
- Other sections: there are no open questions, and no Contract replay or Grandfathered lines. The Referenced line names login-api@v1.
- Gate: `cd backend && npm run typecheck && npm test`, from the node's Default gate.
- Review tier: gate-only. The size ceiling is 6 tasks.
- Rule 8 names AGENTS.md and ARCHITECTURE.md. Conventions have no `**Project documents:**` line, so no listed path is missing.

**Warnings:**
- None from the next-runnable and reconcile checks.
- The phase has no dependency phases and no verification doc yet.
- login-api@v1 is stable, with `phase_ids` final.
- The profile is not standalone-spec-repo.

**Start the session with:** `Implement hsdd-context/vanilla/simple-login.backend.1.md`

## Readings I had to guess

1. **Spec SHA:** `hsdd/` is not its own git repo here, so `git -C hsdd rev-parse` returns the parent repo's HEAD (fbaf656). I used it as the skill says, and I treated "dirty" as clean, since the repo is clean for those paths.
2. **Gate wrapping:** the Default gate line already carries backticks. I wrote the Gate as `**Gate:** \`cd backend && ...\`` and put the command in backticks once. The same command appears in step 4 as `, with \`...\``.
3. **Goal as a list:** I copied the Scope items as a list at the left margin, with the two-space indent removed.
4. **login-api@v1 status label:** the template's `{status}` slot is the contract's frontmatter status, so I wrote `stable`.
5. **Contract heading levels:** the contract's `### Errors` heading is copied at its own level, as the skill says. It sits under `**Interface**` in the context.
6. **ADR headings:** for `· {status}` I used `accepted`, and I took each title from the ADR's `# ADR-nnn: title` line.
7. **Node decision body:** the skill says to copy the decision's entry. D1 is the only decision in the Decisions section, so I copied that section's whole body, which is D1 with its sub-bullets.
8. **Source lines:** the template text `defines {ids}` took the Defines value with its trailing period removed, so I wrote `defines US-1 to US-3, AC-1.1 to AC-3.1` and `defines RFC §1 to §10`. I left out the Authority and Governs notes.
9. **Plan file JSON stamp:** the plan-file form has `{"method":"vanilla","phase":...}` with the phase filled. The skill's "no brace left" rule only excepts the two stamp lines, but that form is a literal template, so I left its JSON braces.
10. **Tier line:** the Rule 1 line is `Review tier gate-only: no design discussion in the plan; slim verification doc.` The phrase "the plan" stays, as the skill says. It ends with a period, which is Rule 1's own.
11. **Next-runnable and dependency checks:** `hsdd/verify/` does not exist, so I treated "no verification doc on main" as nothing to warn about.
12. **Ranges and ids in the Phase block:** the Phase block names "D1" only in the Scope. I took that as a cited bare D1 of the own node. Its heading is `### simple-login.backend D1 · node decision`.
13. **Contract-wrong bullet and others:** all other Discipline bullets are the template's text with the phase id and tier filled. I kept the template's line wrapping, which leaves a few short lines where a filled value replaced a longer placeholder.
