# Review sample: simple-login, planned again with the readable-artifacts skills

This folder holds the planning documents of the first tutorial
(`docs/tutorial/simple-login/`), written again from the same two inputs with
the skills on branch `feat/readable-artifacts`. It exists so that reviewers
can compare the new documents with the published ones. It is not a tutorial
and it replaces nothing.

## What to read first

Reviewers of the published tutorials named three files. These are the same
three files in this sample, each next to the published one.

| Complaint | Published file | This sample |
|-----------|----------------|-------------|
| A "Decomposition axis" section that states the obvious | `docs/tutorial/simple-login/execute/hsdd/spec/simple-login.md` | `hsdd/spec/simple-login.md` |
| A compressed Overview, and "see D5" with no place | `docs/tutorial/simple-login/execute/hsdd/spec/simple-login.web.md` | `hsdd/spec/simple-login.web.md` |
| A Goal written as one block, and the heading "Where it sits" | `docs/tutorial/simple-login/execute/hsdd-context/simple-login.web.1.md` | `hsdd-context/simple-login.web.1.md` |

The ADRs are in `hsdd/adr/` and the contract is `hsdd/contract/login-api.md`.

## How it was made

- The inputs are the tutorial's own: `hsdd/context/prd-simple-login.md` and
  `hsdd/context/rfc-simple-login.md`, unchanged.
- The steps and the prompts are the ones in the tutorial's process log
  (`docs/tutorial/simple-login/walkthrough/process-log.md`), steps 1 to 7:
  `hsdd-spec`, `hsdd-adr`, `hsdd-contract`, `hsdd-phase-plan` for three
  nodes in parallel, `hsdd-reconcile`, `hsdd-config` Setup, and one
  `hsdd-config` switch per phase. No code was written.
- Each step ran in a fresh agent session (Claude Fable 5.2) that read one
  skill from `skills/` at commit `05d4062`.
- No person answered questions. Where a skill stops for a person, the agent
  decided in the owner's place. Those decisions are marked "owner proxy" in
  the documents. They are not the owner's decisions.

## What a reviewer should know before judging

- **The documents are about three times as long as the published ones.**
  The four spec files have about 11,500 words here and about 3,700 in the
  published tutorial. Most of the difference comes from the model and the
  run, not from the new writing rules: trial runs with the old skills and
  the same model were as long as the runs with the new skills. This run
  also planned ten phases where the published run planned six, and three
  ADRs where it had one. Whether this level of detail is wanted is a
  question for the review.
- **Some lines of a phase say "the Decisions section above" or "below".**
  The phase context copies those lines word for word, and there the section
  is in another place. This run found the problem. The phase plan skill now
  tells the writer to name the section without "above" or "below". The
  documents here were written before that fix.
- **An item of a Scope can be long.** Each item is a full sentence that
  starts with a verb, but some items hold four or five sentences on one
  line.
- **The agents also followed the owner's personal writing rules**, which
  every session on this machine loads. A run on another machine may write
  less plainly than this one.
- **`hsdd-config` gave three agents the same four doubts.** They are about
  the phase context template, not about the new rules: a double period in
  constraint 8 of the superpowers derivative, whether an optional stack
  skill adds constraint 11 (one agent added it, two did not), whether an
  open question that only an ADR cites gets a line, and blank lines around
  copied sections.
