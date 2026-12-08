<!-- default_invocation: Citation touch {target_file}: move its citations to the current versions. -->
## Your step: {step} ({kind}{handoff_suffix})

- **step_ref:** {step}
- **Skill:** `{skill}`{skill_mode}. Invoke it with the Skill tool; its
  arguments are the invocation below followed by ` --unattended {step}` (a
  leading `/hsdd-...` in the invocation is dropped: the tool names the skill).
- **Target:** {target_line}
- **Report:** `{report}`
- **Decide command:** `{decide_command}`
- **Write set:** {write_set_list}, your report files, and `{experiments_dir}/`.

### Invocation

{invocation}

### Facts

Read from the repository at commit `{head}` when this prompt was rendered.
Each line names its file; check it there before relying on it.

{fact_lines}

### Routed to this step

{routed_lines}

### Predecided answers

{predecided_lines}

### Continuing

{continuing_lines}

### Context from the orchestrator

{context_lines}

### What to do

apply §12.4's citation-touch rule exactly: never move a contract version in a
node header's `Produces` or `Consumes` line, a copy of it above the node, or
an ADR's `affects`; leave every citation of a live earlier version
(`coexisting`) and route a `consider` item for it; move the source citations
in this file's copies of a child node's lines (a child-node table or diagram,
and an embedded child block in a parent that has one), matching the child's
own `Sources` entry when that has already moved. On the root, move the path
of a moved source in `## Sources` and bring its Defines line up to the ids
the new version defines. On a child node, change only its own file: the copy
of its lines in the parent's spec is the parent's touch's (§12.4). Report the
counts moved and kept in `notes`.

### Done when

- No citation the rule moves names a superseded string, and every sentence
  that restates another artifact is true against its current text.
- Your report validates and lists every routed item above in `closes`.
- `node hsdd/scripts/auto/gate.mjs --step {step}` passes. You may run it
  yourself before ending.
