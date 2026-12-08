# v0.14.0 release brief: documents an engineer can read

This document is the starting point for a new session that takes branch
`feat/readable-artifacts` to a release. It holds what the earlier sessions
learned and decided. It is not the task-level plan: step 3 below writes
that one.

Read these before anything else:

1. This document.
2. `CHANGELOG.md`, the `## [Unreleased]` entry: what the branch changes.
3. `review/2026-12-07-readable-simple-login/README.md`: the third review
   sample, its rules, its lengths and what it showed.
4. The section `## Writing for the Reader` in `skills/hsdd-spec/SKILL.md`.
   The same text is in `hsdd-phase-plan`, `hsdd-adr` and `hsdd-contract`.

## 1. The problem and the method

Reviewers of generated specs, ADRs, contracts and phase contexts said the
documents were hard to read. Their complaints:

- statements of the obvious (a "Decomposition axis" section for an obvious
  split);
- words of the method in the text ("axis", "Where it sits");
- compressed sentences ("no token shows Login, a token shows Home");
- references with no place ("see D5");
- a phase Goal written as one block.

The owner chose two methods: fix the shape of the documents in the
templates, and describe the reader in the skills. No script changes a skill
that already works; the edits are text.

Three samples of the first tutorial's planning were written and reviewed.
The first was clear and three times as long as the published one. The
second was short and carried a References list. The third has the
structure the owner accepted on 2026-12-08, and it is the one in the
review folder.

## 2. The owner's rulings

These are settled. Do not reopen them.

- **Each fact is stated once.** This is a hard rule. A section has no
  opening paragraph that its list repeats.
- **The Overview is a list of labelled items** with no paragraph before it.
  About 150 words at the root and 120 in any other node.
- **Length stays near the published documents.** Short, plain and boring is
  the goal.
- **A property may be a fragment** ("No database."). **Behaviour is a full
  sentence** that names who acts and on what condition.
- **A word that gets its meaning from the project is introduced on first
  use** ("the session token that `POST /api/login` returns"). A general
  word (database, endpoint) is not.
- **An id is written bare. No document has a References section.** A source
  id (US-1, AC-2.3, RFC §4) is placed by the root's `## Sources`. ADRs and
  contracts have fixed places in the method.
- **`## Sources` is the last section of the root.** Each source is a
  labelled item: Authority, Governs, Defines. A root that lists each source
  on one line keeps that form.
- **A parent states each fact about its children once.** One child-node
  table (Node, Team, Purpose, Consumes, Produces, Spec file), then
  `## Dependencies` with the diagram and the order of work. No embedded
  child field blocks, no edge table, no contract matrix. An existing parent
  keeps the sections it has.
- **A phase context is configuration for the coding agent.** It must be
  complete and self-contained. Its readability is not a goal.
- **The user's guide does not describe the reader** as someone who reads
  English as a second language. The skills do.
- **Published tutorials stay untouched until reviewers agree.** The owner
  accepted the third sample's structure, which opens step 11.

## 3. State of the branch

- Branch `feat/readable-artifacts`, pushed, no PR. `main` is at v0.13.1.
- Changed against `main`: `skills/hsdd-{spec,phase-plan,adr,contract,
  config,reconcile}/SKILL.md`, `test/readable-skill-text.test.mjs`,
  `CHANGELOG.md`, small edits in `docs/users-guide.md` and
  `docs/guide/guide.js`, and the review folder.
- Tests: `node --test test/*.test.mjs`, 1165 passing, about five minutes. A
  bare `node --test` also runs the tutorials' tests and fails.
- `test/readable-skill-text.test.mjs` holds the reader section equal in the
  four authoring skills and pins the main rules. Change the test with the
  text.
- No script was changed. The plan extractors read a child's own file first
  and use an embedded block only as a fallback, so both parent forms parse.

Not done yet:

- No method specification for this release exists under `spec/`.
- `hsdd-auto` still speaks of a parent's embedded summaries (see step 6).
- The user's guide, the interactive guide and the three tutorials show the
  old shapes.
- The gaps in section 6 are open.

## 4. Decisions for this release

Accepted by the owner on 2026-12-08:

- **Version 0.14.0.** Templates change shape and no existing artifact is
  rewritten.
- **Tutorials:** simple-login is regenerated in 0.14.0. simple-login-update
  and meeting-rooms follow in 0.14.1. The tutorial index says which
  release each tutorial was recorded with.
- **The reader section goes into `hsdd-adopt` only.** `hsdd-intake`,
  `hsdd-checkpoint` and `hsdd-milestone` wait for a complaint.
- **What one node needs from a sibling without a contract is stated before
  planning.** The specification adds a rule: such a fact (a script name,
  the path and exports of a shared module, a port) is written in an ADR or
  in a decision of the node that provides it, so that the planners of both
  nodes read it. The samples showed why: short Scopes left gaps between
  plans, and `hsdd-reconcile` may only report them.
- **The owner answers the tutorial's decisions** (section 7) before step
  11, so that the published tutorial does not say "owner proxy".

## 5. Steps

| # | Step | Model | Effort | After |
|---|------|-------|--------|-------|
| 1 | Write `spec/hsdd-spec-v0_14.md` | Fable 5.2 | high | none |
| 2 | Check the specification in a fresh session | Opus 5.5 | high | 1 |
| 3 | Write the task-level plan in `docs/superpowers/plans/` | Fable 5.2 | medium | 2 |
| 4 | Close the gaps of section 6 in the authoring skills and `hsdd-config`, with tests | Fable 5.2 | high | 3 |
| 5 | Align `hsdd-adopt` | Opus 5.5 | medium | 3 |
| 6 | Update `hsdd-auto` | Opus 5.5 | medium | 3 |
| 7 | Portability trial | Sonnet 5.5 | medium | 4 |
| 8 | User's guide | Opus 5.5 | high | 4 to 6 |
| 9 | Interactive guide | Opus 5.5 | medium | 8 |
| 10 | README, `commands/`, final changelog entry | Sonnet 5.5 | low | 8 |
| 11 | Regenerate the simple-login tutorial | Sonnet 5.5 and Opus 5.5 | medium and high | 4 to 7, section 7 answered |
| 12 | Full suite, then a whole-branch review | Fable 5.2 | xhigh | 4 to 11 |
| 13 | PR, the owner's merge, tag `v0.14.0` | any | low | 12 |
| 14 | Docs site | Sonnet 5.5 | low | 13 |
| 15 | Reviewers read the regenerated tutorial | people | none | 13 |

The rule behind the model column: Fable 5.2 for text that sets a rule or
wording that others copy, and for the final review. Opus 5.5 for writing
from a settled specification and for an independent check. Sonnet 5.5 for
following a skill or a plan step.

Steps 1, 3 and 12 run in the main session. The other steps run as
subagents with the model and effort of the table. Steps 4, 5 and 6 can run
in parallel, and so can 8 and 11.

Notes per step:

**Step 1.** A delta specification in the form of `spec/hsdd-spec-v0_13.md`:
what changes and why, vocabulary, the rules, the document shapes, edits to
existing skills, compatibility, evidence, decisions, acceptance. It must
supersede the texts of v0.11 appendix C.3 that step 6 changes, and it holds
the new rule of section 4 on sibling needs. Evidence is the three samples.
Take the decisions here and record them in its Decisions chapter instead of
asking.

**Step 2.** The reviewer answers two questions: can a builder implement the
release from this document and the earlier ones alone, and does anything
contradict v0.10 to v0.13. Give the reviewer the documents, not a
conclusion.

**Step 4.** Rule wording is where quality matters most. After the edits,
run one skill per changed area in a sandbox (section 8) to see that the
text is followed.

**Step 5.** `hsdd-adopt` writes as-built node specs. Check whether it uses
`hsdd-spec`'s template or describes its own, and give it the reader section
and the parent shape.

**Step 6.** The files:

- `skills/hsdd-auto/scripts/templates/steps/graft.md`,
  `mid-level-spec.md`, `citation-touch.md` and `root-spec.md`;
- `skills/hsdd-auto/scripts/lib/facts.mjs`, the lines that say a parent
  "embeds no summary" of a node;
- `skills/hsdd-auto/scripts/dispatch.mjs`, the `source_separator` entry,
  which describes a one-line Sources entry.

`test/auto-render.test.mjs` pins the step texts to appendix C of
`spec/hsdd-spec-v0_11.md`. An earlier attempt to edit two templates failed
that test and was reverted. Change the texts only after step 1 supersedes
them, and point the test at the new text.

**Step 7.** All three samples were written by Fable 5.2 under the owner's
personal writing rules. This step plans simple-login (steps 1 to 4 of the
tutorial) on Sonnet 5.5 in a profile without those rules, for example with
a clean configuration directory. Compare the result with the third sample.
If it is clearly worse, the skills lean on the model and need more text.

**Step 8.** Sections of `docs/users-guide.md` that show a document: "Step
1: Spec it", "Step 1: Decompose the root", "Step 3: Contracts and a
decision", "Context", "Step 5: Configure and switch phase context", the
as-built steps, "Reading aids", and a new "From 0.13.1 to 0.14.0" under
"Upgrading". The guide is for people: plain words, full sentences. Keep
the text of any heading that `guide.js` links to.

**Step 9.** `docs/guide/guide.js` has a control labelled with the word
"axis" and cards that show a root spec. The docs site build fails if the
shape of GLOSSARY, FAQ or CHAPTERS changes, or the text of the constants
SPEC, SPEC11 or UG.

**Step 11.** The tutorial has three folders: `template/` (the two inputs),
`execute/` (the tree, the contexts, the plans, the verification docs and
the code) and `walkthrough/` (an interactive page whose data
`build-data.mjs` generates from git history by `stages.json`, and
`process-log.md`). A regeneration is therefore a new recorded run with one
commit per stage, not an edit. Planning uses the trial method of section 8
with the owner's answers of section 7. Execution uses the project's coding
method: Sonnet 5.5 at medium for gate-only and spot-check phases, Opus 5.5
at high for full-review phases. simple-login-update builds on this tree
and is not touched in this release.

**Step 12.** The review reads the specification against the skills, the
guide and the tutorial, and looks for a rule that one of them states
differently.

**Step 14.** The generator is in a separate local repository; the project
notes say where. Add v0.14 to its build script and page list, and rebuild
from `main`. Publishing is the owner's call.

## 6. Known gaps in the skills

Reported by the trial agents. Each needs a decision in step 1 or an edit in
step 4. Items marked (design) need a rule, not only wording.

`hsdd-spec`:

- What the root's Team field holds when its children belong to different
  teams.
- The root has both a `Sources` field and a `## Sources` section.
- The heading format of an open question's detail subsection has a dash
  between id and title, and so does the "informative only" mark in
  Sources. The owner bans that dash in prose, and agents under his rules
  replaced it. Decide one format.
- After the ADR files exist, the root's list of proposed ADRs repeats them.
- (design) Where behaviour rules live. `hsdd-config` copies a decision into
  a phase context and never the Overview. One run put the rules in
  decisions and left the Overview thin; another kept them in the Overview
  and the plan repeated them in Scope.
- The bundled conventions template speaks of OpenSpec in a project that
  uses another coding method.

`hsdd-adr`:

- Context must say what the decision affects, which repeats the `affects`
  field.
- Decision opens with a sentence and then lists its parts, which overlap.
- A project word is introduced on first use, normally in Context, but only
  Decision and Consequences reach a phase context.
- The gate on `Governed by` has no exception for a contract that is not
  written yet, though the linking rule allows it.
- Where the `Governed by` line goes in a node's field block.

`hsdd-contract`:

- The Versioning template opens with a line that repeats the frontmatter.
- (design) The shape of an example payload is not defined: a body or a
  request with its response, how to replay a value that changes per run,
  how to replay a case that needs state.
- Closing an open question needs an edit in the owning spec, which the
  skill does not allow.
- The Validation section has no slot for the owner of the schema and the
  example payloads, though a gate asks for it.

`hsdd-phase-plan`:

- Dependencies says "contracts only", but phases of one node depend on
  each other without a contract.
- No heading is given for the dependency graph. Planners used
  `## Phase dependency graph`.
- A node with one phase cannot have a gate-only first phase.
- The checklist item on testing a phase without the phase before it cannot
  hold for a producing phase or a composing phase.
- The summary table's id form, and what "Depends on" holds for a
  dependency on another node. A node id there is reported as not parsed.
- Under interfaces-first, a type in phase 1 and its behaviour in phase 2
  state one rule twice.
- The Size estimate says "OpenSpec tasks" under any coding method.
- (design) No entry type for an assumption on an open question that is not
  a contract gap.

`hsdd-config`. Each context writer needed these readings in its brief;
they belong in the skill:

- No tech skill means no constraint 11.
- Constraint 8 ends with one period.
- An open question that an inlined ADR cites gets its line. The order of
  those lines.
- Whether copied section bodies get blank lines. Without them a bold label
  after a list renders as part of the list.
- The Links "heading line as written" includes its `###` prefix.
- A Gate of the form "node default plus a replay command".
- The contract's `## Guarantees / invariants` heading against the
  template's "Guarantees".
- A contract's own `###` headings land at the level of the context's
  contract subsection.
- What a "dependency phase" is when Dependencies name nodes.
- A plain search for the profile line matches the explanatory text in
  conventions.

`hsdd-reconcile`:

- (design) Who writes the schema change and the example payloads that an
  amend needs.
- (design) A note that carries a fact for a sibling's plan is dropped, and
  no step checks one plan against another. The rule of section 4 addresses
  the cause.
- Whether the "emitted by" line stays when the entries are replaced.

## 7. Questions for the owner before step 11

The third sample's agent decided these in the owner's place. Its answer is
given as the default. A new run may raise others.

1. Accept ADR-001 (session in memory, opaque token, 30 minutes, no logout
   endpoint), ADR-002 (one repository, one origin in development) and
   ADR-003 (shared example payloads)? Default: yes.
2. Which team owns the integration node? Default: frontend.
3. Which node owns the root `package.json` and its scripts? Default:
   integration.
4. Type and values of the profile `id`? Default: a string, `u1` and `u2`.
5. Does the web app show the API's error `message` or its own text per
   error `code`? Default: its own text.
6. Is the username compared exactly, with no trimming? Default: yes.
7. Does a field that is not a string, or a body that is not JSON, get a
   400? Default: yes.
8. May the integration run leave out the expired-session case, because it
   cannot set the backend's clock? Default: yes.
9. Does Home notice an expired session only at the next profile read?
   Default: yes, no timer.
10. What does the app show when the backend is unreachable? Default: it
    changes no screen and shows no new text.
11. Package manager and script names? Default: npm; `check` in `web/`,
    `typecheck`, `test`, `replay` and `start` in `backend/`, `dev` and
    `test:e2e` at the root.

## 8. The trial method

A trial runs one skill in a fresh agent session against a sandbox.

- The sandbox is a new git repository outside this one, with only
  `hsdd/context/prd-simple-login.md` and `hsdd/context/rfc-simple-login.md`
  from `docs/tutorial/simple-login/template/`, committed as "Step 0:
  inputs". The caller commits after each step.
- The brief names the skill file by path, the sandbox as the project root,
  and the user request from the tutorial's process log. It tells the agent
  to do the work and not to review the skill, to write only inside the
  sandbox, not to commit, and to use only this one HSDD skill.
- Where the skill stops for a person, the brief says who decides: the
  owner's answers of section 7, or the agent as owner proxy with each
  decision listed in its report.
- The report is asked for by name: the files written, word counts, and
  anything in the skill that was unclear or that contradicted another part.
  That last item found most of section 6.
- The three planners of step 4 of the tutorial run in parallel and are told
  not to read a sibling's plan. The context writers of step 7 run one per
  node.
- After planning, `skills/hsdd-summary/scripts/summary.mjs extract plan`
  shows whether every phase parses.

## 9. Constraints

- Commit with the repository's personal identity, as the project notes
  say, and push after each step.
- End a commit message with the attribution line of the session that
  writes it.
- No company or company project is named in a committed file.
- No em dash in any text this release adds.
- A text edit to a skill comes with its test in
  `test/readable-skill-text.test.mjs` or the test that already pins it.
- The reader section stays word for word the same in the skills that
  carry it.

## 10. Deferred to a later release

- simple-login-update and meeting-rooms regenerated (0.14.1).
- The reader section in `hsdd-intake`, `hsdd-checkpoint` and
  `hsdd-milestone`.
- Any (design) item of section 6 that step 1 decides not to take.
