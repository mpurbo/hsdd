**Report (/hsdd-config simple-login.backend.1 --method vanilla)**

Files written, all in {sandbox t1}:
- hsdd-context/simple-login.backend.1.md (generic phase context)
- hsdd-context/vanilla/simple-login.backend.1.md (vanilla derivative)
- hsdd/templates/verification.md. It was missing, so I copied the skill's template verbatim, and it has `## Learnings`.

Method: vanilla, from `--method` (conventions also say vanilla).

Spec SHA: fbaf656. There is no `-dirty` warning, because `git status --porcelain` on spec, contract, adr and conventions was clean. `hsdd/` is part of the project repo, not a submodule, and the conventions do not declare the standalone-spec-repo profile, so there was no pointer check.

Warnings: none.
- The Gate is `node default`, and the plan's Default gate is `cd backend && npm run typecheck && npm test`.
- The ADRs 001, 002 and 003 all have files.
- There is no verification doc on main yet.
- The phase has no dependencies.
- `login-api@v1` is stable with `phase_ids: final`, and the plan has no pending governance entries.

Self-contained gate: passed.
- `login-api@v1` is inlined as `referenced`, because the Scope names it and the phase neither consumes nor produces it.
- ADR-001, ADR-002 and ADR-003 are inlined.
- D1 of simple-login.backend is inlined.
- There are no open questions.

Equality check: the diff printed nothing.

Project documents that Rule 8 names: AGENTS.md, ARCHITECTURE.md.
- The conventions have no `**Project documents:**` line, so no listed path is missing.
- CLAUDE.md, CONTRIBUTING.md and `.cursor/rules/` do not exist at the root.

No plan file was written. `hsdd-context/vanilla/simple-login.backend.1.plan.md` does not exist.

Start the session with:
`Implement hsdd-context/vanilla/simple-login.backend.1.md`

## Readings I had to guess

**(A) The vanilla derivative, its template, its filling rules, the project documents, and steps 10 to 12 for vanilla**
1. The step 6 slot `{agent review line}`. At gate-only it is "empty", but the template has `Rules. {agent review line}Fix each`. I wrote `Rules. Fix each`, with one space and no doubled space. The text does not say which one to use.
2. The line breaks of lines that were filled in. The filling rules say each slot is filled where it stands and the text is not wrapped again. I followed that, so step 4's `has, with ...` and Rule 1 became long lines. The same rule left a short, oddly wrapped `Referenced: login-api@v1. Not consumed or` line in the Discipline section. I took this as intended.
3. The Plan check lists the replay item as "third", but the Plan check items are bullets without numbers. I dropped the item for a phase that produces no contract and renumbered nothing. I read "third item" as "the replay item".
4. Rule 9. The conventions name `fp-rust` and `fp-kstream-*` only as examples under "Stack skills (optional)", with no language of the node. I read that as "a list of examples with no language of the node" and wrote no Rule 9. The node's language, TypeScript, is named by no skill.
5. Whether the `Profile: standalone-spec-repo` words in the conventions declare the profile. They sit inside a descriptive sentence, and the text covers this case. I read them as declaring nothing, so the submodule line is empty.
6. The Plan check item 4 text. It follows the template as it stands, including its wrap, with N = 6 from `<= 6 tasks`.
7. Step 11's equality check for vanilla includes the body's final newline. I put the body so that the diff came out empty, with the end marker on the line after the body's last line.

**(B) Everything else (the generic phase context and the other steps)**
1. Goal when the Scope is a list. I copied the six items at the left margin, with the two leading spaces removed. The nested Scope in the Phase block keeps its indentation.
2. The Node field "Node:" line. I wrote `Node: simple-login.backend · {Purpose}`, and took the Purpose from the node's own spec field block, without a trailing note.
3. Contract section bodies. I trimmed the blank lines at the start and end, and kept the contract's own `### Errors`, `### POST /api/login` and `### GET /api/me` headings as written. The contract's `## Guarantees / invariants` heading counts as "starts with `## Guarantees`", and I took its body.
4. The list of Decisions. The ADRs are in number order: ADR-001 (from the contract's `governed_by` and `affects`), ADR-002 and ADR-003. I wrote each ADR's status as `accepted`, taken from its frontmatter.
5. The heading `### simple-login.backend D1 · node decision`. The template writes `{node-id} {D-id}`, so I used the full node id. I copied the D1 entry, with its five sub-bullets, verbatim.
6. The Source lines. I used the template's `- Source: {path}, defines {ids}` with the root spec's Defines ids, without the closing period. The node's `Sources` field lists the ids it uses (US-1, US-2 and so on), and I dropped them as "section notes" after the path.
7. Whether a referenced contract needs a `Contract replay` or `Grandfathered` line. The phase produces nothing, so I omitted both, and wrote the Referenced line.
8. Whether the Gate's `node default` replacement applies to the Verification line. It does not, and I changed only the Gate line.
