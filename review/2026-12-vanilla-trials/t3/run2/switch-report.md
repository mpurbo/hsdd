Switch for simple-login.backend.2 with method vanilla is done. I only ran the switch (steps 1 to 12), wrote no plan file, did not touch the code, and did not commit. The equality check printed nothing.

**Files written** (all under {sandbox t3r}):
- `hsdd-context/simple-login.backend.2.md`, the generic phase context.
- `hsdd-context/vanilla/simple-login.backend.2.md`, the vanilla derivative.

Both are untracked. No plan file was written, and none existed.

**Method:** vanilla. It comes from `--method`, and conventions also say vanilla.

**Spec SHA:** `ad1144d`, with no `-dirty`. The tree is clean, and `hsdd/` is part of this repo rather than a submodule.

**Phase facts:**
- Tier: full-review. N = 7.
- Gate: `cd backend && npm run typecheck && npm test`, from the node's Default gate line.
- The phase consumes and produces no contract, so the derivative has no replay item in its Plan check and the context has no Contract replay line.
- `login-api@v1` is inlined as `referenced`. The Scope names it and its guarantees G1 and G3 to G5.
- ADR-001 comes from Governed by.
- ADR-003 comes from the contract's `governed_by` and `affects`.
- ADR-002 comes in because ADR-003 names it.
- There are no node decisions, no open questions and no Grandfathered line.
- The full-review agent review line is in step 6, the submodule line is empty, and the baseline clause is filled.

**Warnings:**
- None from the gate, ADR, reconcile or next-runnable checks. `simple-login.backend.1` is the dependency phase and has its verification doc. The contract is stable with `phase_ids: final`, and all three ADRs exist.
- `hsdd/templates/verification.md` already existed with `## Learnings` and is byte-identical to the skill's template. Nothing was copied.
- The session is on `main`. The session creates and switches no branch.

**Project documents:** none, so Rule 8 ends after "loads". The conventions have no `**Project documents:**` line, and there is no AGENTS.md, CLAUDE.md, ARCHITECTURE.md, CONTRIBUTING.md or `.cursor/rules/` at the repo root. There is no missing path to name, and no Rule 9. The conventions name `fp-rust` only in a list of optional example stack skills, and they name no skill for TypeScript.

**Entry prompt:** `Implement hsdd-context/vanilla/simple-login.backend.2.md`

**Places where the text left two readings open and I picked one:**
- Step 4 of the derivative: the baseline clause makes the line read "already has, with `cd backend && npm run typecheck && npm test`." I kept the clause's leading comma exactly as the skill gives it, which leaves an awkward comma before "with".
- The Contract replay line when the phase produces no contract: I omitted it, because the text says to omit a line that has nothing to say. The same line's text also says "Every produced contract gets a place in the replay line", which could be read as always emitting it.
- ADR-002: I included it because inlined ADR-003 names it in its Consequences. ADR-002's `affects` names no contract, and the phase does not govern by it, so only the "ADR that an inlined ADR names" clause admits it.
- Referenced contract detection: I counted the Scope's `login-api@v1` mentions as naming the contract, so it gets a `referenced` subsection, even though the Scope names it only to cite its guarantees.
- "A whole line in braces is written once for each thing it names, or not at all": I read the replay item as "not at all" for a phase with no produced contract, and removed the whole line.
- The plan form is a fenced block inside the four-backtick block. I copied it with its three-backtick fence as the template shows.
