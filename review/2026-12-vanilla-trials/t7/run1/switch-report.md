Switch for simple-login.web.2, method vanilla (from --method, which also matches the conventions line). Nothing was committed and no plan file was written.

**Files written** (in {sandbox t7}):
- hsdd-context/simple-login.web.2.md (generic phase context)
- hsdd-context/vanilla/simple-login.web.2.md (vanilla derivative)

**Spec SHA:** 2c56475. The `git status --porcelain` check on spec, contract, adr and conventions.md printed nothing, so there is no `-dirty` warning.

**Checks**
- The equality check (`diff` of the generic body against the text between the markers) printed nothing.
- Above the begin marker, the only braces are the two stamp lines.
- The self-contained gate passed. It added ADR-002 as a decision subsection because ADR-003's Consequences names it. It added D1 and D3 as node decisions because the Scope cites them.

**Stops and warnings**
- No stop applied and no warning was raised.
- No `node default` in the Gate: it reads `cd web && npm run check && node src/api.ts`, already in backticks.
- The ADRs all have files. The contract `login-api@v1` is stable with phase_ids final. The phase has no verification doc yet. Dependency web.1 has its verification doc.
- Profile: not standalone-spec-repo, so there was no pointer check. There is no `Project documents:` line, so no missing path to report. There is no open question in the file's text, so that section is omitted.

**Verification template:** `hsdd/templates/verification.md` already existed, has `## Learnings` and is identical to the skill's template. Nothing was copied or replaced.

**Plan file:** `hsdd-context/vanilla/simple-login.web.2.plan.md` does not exist, so there was nothing to leave alone.

**Project documents named by Rule 8:** AGENTS.md, ARCHITECTURE.md. CLAUDE.md, CONTRIBUTING.md and .cursor/rules/ are absent.

**Start the session with:** `Implement hsdd-context/vanilla/simple-login.web.2.md`

**Readings I had to pick between**
- Rule 9: conventions.md names `fp-rust` and `fp-kstream-*` as optional stack skills, but this is a TypeScript project, and the skill does not say whether such a line counts as naming a tech skill for the language in use. I wrote no Rule 9.
- Plan check, third item: the Plan check item and the Contract replay line both depend on produced contracts, and the phase has `Produces: none`. I omitted the replay item and wrote no Contract replay line. The skill's "no such item" wording leaves open whether a stand-in line should appear. I chose none.
- Step 4, baseline clause: the node's plan has a Default gate (`cd web && npm run check`), so the clause is written. The phase's own Gate differs, and the skill does not say which gate the baseline run uses. I used the plan's default gate as the skill's wording says. The clause is in the template as `, with ` before the command, so the sentence reads awkwardly: "already has, with `...`. A node with no code yet has none". I copied the template's text as written.
- Step 6, empty agent review line: with the tier at spot-check the line is empty, but the template has no space or newline rule for that case. I kept the template's line breaks around the empty slot, so one line reads "the Goal and the Rules. Fix each finding test-first," with a short line before it.
- Step 7, gate command: the Gate value carries its own backticks, so I wrote them as they are and added no second pair.
- Rule 8 wording: for a non-empty list I filled it as "every instruction file the harness loads, and AGENTS.md, ARCHITECTURE.md." The skill does not say how a two-path list is joined beyond "comma separated".
- Size estimate: it reads "~4 files (~300 lines), <= 4 tasks", so I took N as 4, the number before "tasks".
