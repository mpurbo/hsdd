/hsdd-config simple-login.web.1 --method vanilla: done. Nothing committed, nothing outside t5 touched.

**Files written** (all under {sandbox t5}):
- hsdd-context/simple-login.web.1.md: the generic phase context.
- hsdd-context/vanilla/simple-login.web.1.md: the vanilla derivative.
- hsdd/templates/verification.md: copied verbatim from the skill, because it was missing. The copy has `## Learnings`.
- No plan file was written, and none existed.

**Method:** vanilla, taken from `--method` and matching conventions `**Coding method:** vanilla`.

**Spec SHA:** 51ed97e, with no `-dirty` warning. `hsdd/` is not a submodule or a separate repo here, so `git -C hsdd` resolves to the project repo. The profile is not standalone-spec-repo, so there was no pointer check.

**Gate:** `node default` resolved to `cd web && npm run check` from the plan's `**Default gate:**` line.

**Checks:**
- Self-contained gate: passed.
  - login-api@v1 is inlined as `consumes`.
  - ADR-001, ADR-002 and ADR-003 are inlined, all accepted. ADR-001 came through the contract's `governed_by`.
  - Node decisions D1 and D2 are inlined, cited by the Scope.
  - There are no OQ ids and no referenced contracts.
- Equality check: `diff` printed nothing.
- No stops. Every ADR has a file, and the default gate line exists.
- Next-runnable: no verification doc exists, and the phase has no dependency phase.
- Reconcile: login-api@v1 is stable with `phase_ids: final`, and there are no requests. No warning.

**Warnings:** none.

**Rule 8 project documents:** none.
- The conventions have no `**Project documents:**` line.
- None of AGENTS.md, CLAUDE.md, ARCHITECTURE.md, CONTRIBUTING.md or .cursor/rules/ exists at the repo root.
- No path of the line was missing, so none is reported.
- Rule 9 is not written.

**Entry prompt:** `Implement hsdd-context/vanilla/simple-login.web.1.md`

**Where the skill's text left two readings open (I picked one for each):**
- Rule 9 and the stack skills: conventions line 113 lists `fp-rust` and `fp-kstream-*` as "Stack skills (optional)" with no language attached. I read that as naming no tech skill for this phase and wrote no Rule 9. The other reading emits "When writing Rust, use the skill fp-rust".
- The rfc Source line: the node's Sources field names the PRD with ids and the RFC with ids. I wrote one Source line for each, and the RFC line says "defines RFC §1 to §10".
- Tier line under vanilla: Rule 1 reads "no design discussion in the plan; slim verification doc" with "the plan" copied as written. The skill says "the plan" means the plan file there but gives no reworded line.
- Baseline clause with no code: step 4 gets ", with `cd web && npm run check`" because the node plan has a Default gate line. The same step says a node with no code has no tests to run. I kept both sentences as the template has them.
- Gate backticks in step 7: I wrote the gate in backticks. The template shows `{gate command}` bare, and the fill rule allows backticks for one bare command, so I took that as a bare command.
- `git -C hsdd rev-parse` for the spec SHA: since `hsdd/` is a plain directory of the project repo, I used the project HEAD. The skill does not say what to do when `hsdd/` is not its own repo.
