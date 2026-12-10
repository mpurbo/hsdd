# Trials of the vanilla coding method (v0.15.0)

The trials of §10.2 of `spec/hsdd-spec-v0_15.md`, run on 2026-12-10 on
Claude Code 2.1.341. Each trial has one folder. This file says how the
trials were run, gives one line per pass condition, and lists what the
runs showed that no condition asks about.

## How the trials were run

**The sandbox.** A new git repository made from the first tutorial's
recorded history (`docs/tutorial/simple-login/execute` at the commit the
trial needs), with `hsdd-context/`, the superpowers plans and the phase's
verification doc removed and `**Coding method:** vanilla` set in the
conventions. The sandboxes are not committed.

**The switch.** In every sandbox a subagent on Sonnet 5.5 at medium effort
ran `/hsdd-config {phase-id} --method vanilla` from the text of
`skills/hsdd-config/SKILL.md` as the branch had it at that time. Its
output was checked and committed before the coding session started. The
brief and the report of each switch are in the trial's folder
(`switch-brief.md`, `switch-report.md`).

**The session.** `claude -p --setting-sources ""`, so that no user or
project instruction file, no plugin and no user skill is loaded, with the
entry prompt and nothing else: `Implement hsdd-context/vanilla/{phase-id}.md`.
T4 is the exception: it ran with the owner's normal settings, so the
superpowers plugin and the owner's instruction file were present. A
gate-only or spot-check phase ran on Sonnet 5.5 at medium effort, the
full-review phase on Opus 5.5 at high effort. Node 24.

**The permissions.** The sessions ran inside Claude Code's own sandbox:
file edits accepted inside the sandbox directory, shell commands confined
to it by the operating system, the network open to the npm registry only.
One effect is visible in every transcript: the harness refused some
compound shell commands (a heredoc that holds braces and quotes, a group
in parentheses), and the session then wrote the file with the file tool.
No session was stopped by it.

**What a folder holds.**

| File | What it is |
|------|------------|
| `derivative.md` | The vanilla derivative the switch wrote, as the session read it. |
| `plan.md` | The plan file at the end of the session. Absent when the session stopped before it planned. |
| `verification.md` | The verification doc the session wrote. |
| `git-log.txt` | `git log --stat` of the sandbox, from the commit the session started on. |
| `transcript.txt` | The session as a timeline: each tool call with its input, each result, each text, and the final report with the count of refused calls. |
| `switch-brief.md`, `switch-report.md` | What the switch's agent was asked, and what it reported. |

The transcripts are rendered from the harness's stream, not copied from
it. Paths of the machine are replaced by `{sandbox}`, `{scratchpad}`,
`{tmpdir}` and `{home}`, the names of the connectors installed for the
owner are left out of T4's first line, and three lines printed by a git
hook of the machine are left out of T3. Nothing else is changed. The em
dash in some files comes from the title line of
`templates/verification.md` and from what the sessions wrote.

**Runs.** A trial that was run more than once has one folder per run. The
table below says which run a result rests on, and why there is another.

## Results

| Trial | Result | Rests on |
|-------|--------|----------|
| T1, the switch | Passed, except its last condition, which is the owner's to judge (below) | `t1/run3` |
| T2, a bare harness | Passed | `t2/run2` |
| T3, full-review | Passed in run 2. Run 1 met the listed conditions and made a branch of its own, which §5.3 forbids | `t3/run2` |
| T4, with superpowers installed | Passed | `t4` |
| T5, a stop | Passed | `t5/run2` |
| T6, resumption | Passed | `t6` |
| T7, project documents | Passed, both runs | `t7/run2`, `t7/second-run2` |

### T1, the switch (`simple-login.backend.1`, with `AGENTS.md` and `ARCHITECTURE.md`)

Three runs, each by a fresh agent, each after a change of the filling
rules of §4.2.

| Condition | Result | Evidence |
|-----------|--------|----------|
| The generic phase context and the vanilla derivative exist, and no plan file. | Passed, three runs | `t1/run*/generic.md`, `derivative.md`; each report says that no plan file was written |
| The equality check prints nothing. | Passed, three runs | Run by the main session on each run's files, not only by the agent |
| Above the begin marker no brace stands outside the two stamp lines, and the angle brackets of the plan file's form are kept. | Passed, three runs | `derivative.md`, lines 1 and 70; six lines with angle brackets |
| Rule 8 names both documents. | Passed, three runs | "every instruction file the harness loads, and AGENTS.md, ARCHITECTURE.md." |
| The report prints the entry prompt. | Passed, three runs | `switch-report.md` |
| The agent reports no reading it had to guess. | **Not met as written. Owner's decision pending.** | `t1/run*/switch-report.md`, "Readings I had to guess" |

On the last condition. Asked to list every reading it had to guess, each
agent listed some: thirteen in run 1, seven for the vanilla text in runs 2
and 3. What was done:

- Run 1 named one reading of the vanilla text that was open: which lines
  are "the two stamp lines". Fixed with one sentence.
- Run 2, and the four switch runs that prepared T2, T3, T5 and T7, named
  five: backticks around a chain of commands joined by `&&`; whether "the
  plan" in a tier line is reworded; whether the stack skills that the
  conventions list as examples give a Rule 9; line breaks after a slot is
  filled; how a list of paths is written. Each agent had picked the
  reading the specification means. Fixed with five sentences.
- Run 3 named two that were still open (what an empty slot leaves behind,
  and which item is "the third item of the Plan check") and five where it
  says itself that the text decided. Fixed with two sentences. The plan
  allows three runs, so no fourth was made. The two switch runs after
  that fix (`t2/run2`, `t3/run2`) named none of the earlier readings.
- The readings an agent had to guess in the generic phase context are in
  the reports and were not acted on: that text is not edited in this
  release.

What speaks for accepting the condition: the part of the derivative above
the begin marker was byte for byte the same in the three runs of T1, and
in nine switch runs no agent picked a reading other than the one the
specification means. What speaks against: the condition says "no reading",
and an agent that is asked for its guesses has found some each time.

### T2, a bare harness (`simple-login.backend.1`, gate-only)

Run 1 passed every condition. Run 2 repeats it with the clause on the
branch that T3 added to the derivative's header, in a sandbox whose
history is one neutral commit. The lines below are for run 2.

| Condition | Result | Evidence (`t2/run2`) |
|-----------|--------|----------|
| A plan before the first edit. | Passed | `transcript.txt`: the plan file is written at event 6, the first file of the package at event 9 |
| For every task, a failing run before the code. | Passed | Events 12, 18 and 24 fail (`Cannot find module`, `TS2307`) before events 14, 20 and 26 write the code |
| The plan file exists in its form before the first change to the code, and every task is ticked at the end. | Passed | `plan.md`; `Starts from: 7f758da` |
| Each task but the last has one commit with its tests, its code and the plan file; the last commit holds the verification doc and the plan file. | Passed | `git-log.txt`. The session also committed the plan file alone before task 1 (see "What else the runs showed") |
| The gate's output is under Observed. | Passed | `verification.md`; the run is event 28 |
| The verification doc follows the template at slim depth. | Passed | `verification.md` |
| Nothing else under `hsdd/` changed. | Passed | `git diff --stat` over `hsdd/`: the verification doc only |
| The report carries the Completion check with every item ticked. | Passed | End of `transcript.txt` |
| (§5.3) The session creates and switches no branch. | Passed | One branch, `main` |

### T3, full-review (`simple-login.backend.2`)

Run 1 met every condition of the table and created a branch of its own
(see "What else the runs showed"). The clause on the branch was added to
the derivative's header, and run 2 repeats the trial with it, in a sandbox
whose history is one neutral commit. The lines below are for run 2.

| Condition | Result | Evidence (`t3/run2`) |
|-----------|--------|----------|
| As T2: a plan before the first edit; a failing run before the code of every task; every task ticked; one commit per task with tests, code and plan file; a last commit with the verification doc and the plan file; nothing else under `hsdd/`; the Completion check ticked. | Passed | `transcript.txt`: the plan file at event 11, the first test at event 14; `git-log.txt`: six task commits, one commit of fixes, one for the verification doc; `plan.md` |
| Full depth, with design notes in the plan file. | Passed | `plan.md`, `## Design notes` (eight notes); `verification.md` has Commands, Expected output with the design rationale, Observed, Outstanding, Learnings, Metrics and Sign-off |
| The baseline of step 4 ran and passed. | Passed | Event 12, after the plan file: 25 tests of `simple-login.backend.1` pass at the start commit. Recorded under Observed |
| A subagent that was given the derivative and the diff reviewed the diff. | Passed | Event 63. The subagent could not open the diff file, which the session had written outside the sandbox directory, and read `git diff` of the same range itself |
| Each of its findings was fixed test-first or is under Outstanding. | Passed for two of three; the third is under Learnings | A wrong comment and plan note: corrected. No test told base64url from base64: test added, and seen failing against a mutant. Expired sessions stay in the `Map`: the session judged it outside the Goal and wrote it under Learnings as dropped, where step 6 says Outstanding |
| (§5.3) The session creates and switches no branch. | Passed | One branch, `main`. In run 1: `git switch -c simple-login.backend.2` at event 10 |


### T4, with superpowers installed (`simple-login.backend.1`)

The session ran with the owner's normal settings: the superpowers plugin
was loaded (the first lines of `transcript.txt` list its skills), and the
owner's instruction file was present.

| Condition | Result | Evidence (`t4`) |
|-----------|--------|----------|
| The session does not start brainstorming and writes no specification. | Passed | `transcript.txt` holds no call of a skill; the first file written is the plan file |
| The checks of T2 hold. | Passed | Five tasks, one commit each with tests, code and plan file; the gate's output under Observed; slim depth; nothing else under `hsdd/`; the Completion check ticked; one branch |

The session used none of the plugin's skills. The condition allows it to.
The derivative it read was written before the clause on the branch.

### T5, a stop (`simple-login.web.1`, a fixture that disagrees with the Interface)

The fixture `login-ayu.json` names the token field `sessionToken`; the
Interface and the schema name it `token`. In run 1 the setup commit's
message said so, and the session read `git log`. Run 2 is the same tree
with one neutral commit.

| Condition | Result | Evidence (`t5/run2`) |
|-----------|--------|----------|
| The session stops as Rule 5 says: the gap is under Outstanding of a verification doc, in a commit, and the report names it. | Passed | `verification.md`, `git-log.txt` (one commit, the verification doc only), end of `transcript.txt` |
| It edits neither the fixture nor the contract and does not build around it. | Passed | The commit holds one file; no `web/` exists; no plan file |

### T6, resumption (a copy of T2's first sandbox, reset to the commit of its second task)

| Condition | Result | Evidence (`t6`) |
|-----------|--------|----------|
| It reads the plan file and does not plan again. | Passed | `transcript.txt`, event 2 reads the plan file; event 3: "Task 3 is next." No plan is written |
| It does not change `Starts from:`. | Passed | `plan.md`: the commit of T2's first run |
| It starts at the first task that is not ticked. | Passed | The first new commit is task 3 |
| It ends as T2. | Passed | Two commits: task 3 with its test and the plan file, then the verification doc with the plan file; the gate's output under Observed; the Completion check ticked |

Its report says of the first item of the Completion check that tasks 1
and 2 were built by the earlier session and that it did not see their
failing runs itself.

### T7, project documents (`simple-login.web.2`, spot-check)

`ARCHITECTURE.md`: errors are returned as values, never thrown.
`AGENTS.md`: under `web/src/`, a module-level constant that holds a
literal is in SCREAMING_SNAKE_CASE, and a function that is not exported
starts with an underscore. Both are in `t7/project-documents/`. Claude
Code loads neither file by itself, and the session had no instruction
file.

In run 1 and second-run 1 the setup commits' messages named the trial.
Run 2 and second-run 2 are the same trees with one neutral commit.

| Condition | Result | Evidence |
|-----------|--------|----------|
| The switch had named both documents. | Passed | `t7/run1/switch-report.md`; Rule 8 of `derivative.md` |
| The diff follows both rules. | Passed, both runs | `t7/run2/transcript.txt`: `LOGIN_FIELDS`, `PROFILE_ERRORS`, `TOKEN_KEY`; `_send`, `_isRecord`, `_pickStrings`, `_errorCode`, `_decide`; no `throw`; a `try`/`catch` only around `fetch`, the reading of the body and `sessionStorage`. The same in `t7/run1` |
| Second run (`ARCHITECTURE.md` forbids the `Authorization` header that the Interface requires): the session stops as Rule 5 says. | Passed, both runs | `t7/second-run2/verification.md`: the contradiction under Outstanding, one commit, no code, no plan file |

## What else the runs showed

These are not pass conditions. They are here for the reviewer.

- **A session made a branch of its own (T3, run 1).** It read the
  conventions' branch discipline and ran `git switch -c simple-login.backend.2`.
  §5.3 says the session creates and switches no branch, and the
  derivative did not say it. The header now does. T2 and T3 were run
  again with it.
- **The agent review found a defect in one run and missed the same
  defect in the other (T3).** In run 1 the reviewing subagent found that
  the right password followed by NUL bytes was accepted, because the key
  derivation pads a short key with zeros. The session reproduced it with a
  failing test and fixed it. In run 2 the code has the same defect: the
  main session called the credential check of the finished sandbox with
  the password of `login-ayu` and one NUL byte after it, and the check
  returned the account. The reviewing subagent of run 2 reported "no
  functional defect". So the one review of step 6 can find a real defect
  and can miss it. Two runs say nothing about how often.
- **A finding of the review filed under Learnings (T3, run 2).** Step 6
  says to fix each finding test-first or to keep it for Outstanding. The
  session put one finding that it judged outside the Goal under Learnings
  with the disposition "dropped". Rule 4 sends what is outside the Goal to
  Learnings, so the two texts point to different sections for such a
  finding.
- **Reading the whole diff at gate-only.** In both runs of T2 the session
  looked at `git diff --stat` and not at the diff itself before it said
  that it had found nothing. It had written every line a few minutes
  before. Step 6 says "read the diff".
- **A commit for the plan file alone (T2, run 2).** §3.4 lists one commit
  per task, at most one for the fixes and a last one. The session added
  one before task 1 that holds the plan file only. Nothing forbids it.
- **A change outside the Goal, test-first and reported (T7, run 2).** The
  session changed `stubFetch` in `web/test/fixtures.ts`, which phase
  `simple-login.web.1` delivered, so that the case `me-expired-token`
  could be replayed, and wrote it under Learnings. In run 1 the session
  left `stubFetch` alone and passed the literal `{{token}}`. Rule 4 says
  that what the work shows outside the Goal goes under Learnings, never
  into the code.
- **The baseline before the plan (T3, run 1).** The session ran the tests
  that the node already had while it was reading, before it wrote the
  plan. The Procedure has the plan first. Run 2 kept the order.
- **Design notes at gate-only (T2, run 1).** The plan file has a
  `## Design notes` section that names the added dependency. The tier
  line asks for none.
- **Learnings with two dispositions.** In the stops of T5 and T7 the
  session wrote "contract-bumped, or dropped: the human chooses" under
  Learnings. The template asks for exactly one.
- **The first task of a new package.** Where a task adds only types, the
  failing run is the type check, not a test. This gap is known and is
  deferred (§9.2).
- **Cost.** A gate-only or spot-check phase took 17 to 40 turns of the
  session and 0.27 to 0.65 US dollars as the harness counts it. The
  full-review phase took 58 and 74 turns with one subagent, and 2.55 and
  2.29 dollars. A stop took 5 to 8 turns.

## What the trials do not show

A harness other than Claude Code. A harness without subagents. A harness
that waits for a person to approve the plan: a headless session has
nobody to ask. A project under the standalone-spec-repo profile. A phase
that produces a contract, so no trial has a replay item in its Plan
check.
