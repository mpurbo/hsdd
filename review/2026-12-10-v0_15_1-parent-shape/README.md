# v0.15.1: one trial of the parent spec

One fresh agent followed `skills/hsdd-spec/SKILL.md`, as v0.15.1 changes it,
on the two source documents of the first tutorial
(`docs/tutorial/simple-login/template/hsdd/context/`). Nobody answered
questions. It wrote a root, three children and the conventions file. They
are under `hsdd/` here, unedited. The specification is
`spec/hsdd-spec-v0_15.md`, chapter 11.

## What the root shows

| Change | In `hsdd/spec/simple-login.md` |
|--------|--------------------------------|
| The root's Kind (§11.2) | `- **Kind:** internal (root)` |
| The Kind column (§11.3) | Directly after Node, `leaf-parent` in each of the three rows |
| The diagram (§11.4) | The parent is the frame, with `direction LR`. The two `classDef` lines and the `style` line stand as the skill gives them. All three children have the class `leafParent`. |
| The order of work (§11.5) | "Wave 0" with the backend and the web app in parallel, "Wave 1" with the integration node |

## What the trial changed in v0.15.1

- The agent asked whether a `classDef` line with no child is written. The
  skill and §11.4 now say that both lines are written.

## Found, not fixed in v0.15.1

These readings are about texts that v0.14.0 wrote, not about the four
changes. Each is a decision for the owner. The numbers are the agent's.

| No. | The reading the agent had to guess | Where |
|-----|------------------------------------|-------|
| 1 | A fact of a `hard` edge that a source already fixes (the port of RFC §1). Step 4 sends it to a `D{n}` or an ADR, and "Where a rule lives" says a decision is not written for what a source fixes. | step 4; Where a rule lives |
| 2 | A stack that a source fixes. It is not a choice, so it is no `D{n}`, and the phase context does not carry the Overview. | Where a rule lives |
| 3 | A rule that spans nodes and that an accepted RFC already decided: is it an ADR, and may a child's Overview cite an ADR that has no file? | step 6; Entries of Decisions |
| 4 | Brackets around a contract list: literal in the field block, and in the Consumes and Produces cells of the child-node table? The agent wrote `[login-api@v1]` in the cells. The recorded tutorial has no brackets there. | Node Spec Template; Rendering rule |
| 5 | Does a parent list in its own Consumes and Produces a contract that only its children exchange? | Quality Gates |
| 6 | The Isolation strategy of an integration node, which cannot be tested with consumed contracts only. | Node Spec Template; Integration nodes |
| 7 | Whether an integration node always consumes the contracts of its siblings. | Integration nodes |
| 8 | Where an assumed owner of the integration node is recorded when no source names one. | Integration nodes; Quality Gates |
| 9 | Which step writes `**Teams:**` in the conventions file. | step 8; Team field |
| 10 | What to cite for a rule from a section of a source that has no id. | Shape of the Overview; step 1 |
| 11 | Where the root's Overview introduces a contract id on first use. | Shape of the Overview; Writing for the Reader |
| 12 | An Overview of source-required rules that is well over the word limit (the web app: about 190 words). | Shape of the Overview |
| 13 | The form of the Spec file cell. | Sections table |
| 15 | Whether an item that a source lists as undecided and out of scope is an open question. | Open Questions |
| 16 | "in parallel once `{contract}` is stable" in a wave, for a contract that `hsdd-contract` has not written yet. The agent followed the example. | The order of work |
