# HSDD: Hierarchical Spec-Driven Development (v0.18 delta: publishing the phases to JIRA)

> Delta specification. It adds `hsdd-jira`, a fourteenth skill that
> publishes the open phases of a spec tree to JIRA Cloud by script: one
> Epic, one Story per phase, a Blocks link for each dependency, and the
> phase's context file as an attachment when the file exists. A dry run
> shows every write first, and a second run creates nothing twice. The
> skill runs the script and adds no judgment; it helps the operator only to
> set up the connection. Read it against v0.10.2, v0.11.0, v0.12.0,
> v0.13.1, v0.14.0, v0.15.2 and v0.17.0; only the changes are stated here.
> Everything in those documents not touched below still stands.

**Version:** 0.18.0
**Status:** For review
**Date:** 2026-12-15
**Owner:** Purbo Mohamad
**Drafted from:** the owner's request for a mechanical path from the phase
plan to JIRA tickets, with no model in the data path, and his go-ahead of
2026-12-15, given by offering a JIRA test project for the tests; the design
record `docs/superpowers/specs/2026-12-15-hsdd-jira-design.md`, whose
rulings and calls chapter 9 separates; and the implementation, tested
against an in-process fake of JIRA written from Atlassian's published
OpenAPI file. Where the implementation states a rule more exactly than the
design record, this document follows the implementation. One run against a
real JIRA Cloud project passed on 2026-12-16 (chapter 8). This document and
the seven named above are the whole input for implementing the release.
**Supersedes (in part):** v0.10.0 §1.5's skill count (thirteen, as
v0.12.0 §7.3 left it, becomes fourteen), its table and its chain diagram
(one row and one line added), §14.1's layout tree (paths added), §15.1's
compatibility table (rows added), chapter 18 (rows added) and chapter 19
(terms added). All other provisions are unchanged.

---

## 1. What 0.18 Changes and Why

### 1.1 The problem

The README sizes a phase as "about one JIRA ticket", and on a team that
tracks its work in JIRA somebody writes those tickets by hand. The phase
plan already holds what a ticket needs: the phase's scope, its
verification, its gate, its dependencies, the contracts it touches and the
decisions that govern it. Copying that text by hand is slow, the copies
drift from the plan, and nobody can say which ticket belongs to which phase
once a phase is renamed.

An agent with a JIRA connector could write the tickets, but then the text
of a ticket would vary from run to run, a second run could create a second
ticket for the same phase, and the feature would work only on clients that
have such a connector. The owner asked for a script.

### 1.2 What this release adds

- **The publication rules** (chapter 3): which phases get a ticket, which
  Epic they go under, what a Story says, which Blocks links exist, and
  which file is attached.
- **A zero-dependency Node CLI** (chapter 4) with three commands: `login`
  stores the connection, `plan` shows every write without making one, and
  `apply` makes them. `apply` is safe to run again: an interrupted run
  resumes and creates no duplicate.
- **`hsdd-jira`**, a fourteenth skill (chapter 5), that runs the CLI, shows
  the plan as printed, asks for a go-ahead and then applies. It interprets
  nothing the CLI prints, except "not configured", which starts the setup
  of the connection.

### 1.3 What it does not change

- **The definition of done.** Status in JIRA never changes a phase. A
  signed verification doc stays the only meaning of done (v0.10.0 §10.2),
  and nothing is read back from JIRA into the tree.
- **Any existing skill or script.** No existing skill, command or script
  changes, `hsdd-auto` included (chapter 6). The plan extractor the CLI
  reads the tree with is a copy of `hsdd-summary`'s, kept byte-identical by
  a test, as for `hsdd-seal`.
- **Any project that does not use it.** A project that never runs
  `hsdd-jira` sees no change.
- **Git.** The CLI commits nothing. The skill tells the operator what to
  commit.

### 1.4 Versions

The release is 0.18.0. It is additive: reinstalling the skills is the whole
upgrade, and no existing artifact is rewritten.

### 1.5 How to read this document

Chapters 2 to 7 are normative. Chapter 8 is the evidence the design rests
on and is informative. Chapter 9 states the decisions and what is deferred,
chapter 10 the acceptance criteria. **Must** and **never** are
requirements; **should** is a default. A section number without a version
prefix refers to this document; "v0.10.0 §n" reads that section's 0.10.2
text.

---

## 2. Vocabulary

| Term | Meaning |
|------|---------|
| **Ready phase** | A phase that has a record under a `## Phase Plan` section, as `hsdd-phase-plan` writes it. |
| **Open phase** | A ready phase that is not done, not dropped, not in a retired node and not a retro phase (§3.1). Only an open phase gets a Story. |
| **Epic, Story** | The JIRA issue types the CLI creates, by their names in the project. The names are configurable (§4.3). |
| **Run** | One `plan` or `apply` with one set of flags. |
| **Current Epic** | The Epic a run uses when no flag names one (§3.3). |
| **Sidecar** | `hsdd/jira/tickets.json`, which records the site and the project, each Epic and each phase's ticket, the links and the attachments. `apply` writes it; nobody edits it by hand except to repair it after a stop. |
| **Context file** | The phase's implementation context that `hsdd-config` writes at the start of the phase, uploaded as the Story's attachment (§3.6). |
| **Pending entry** | The sidecar's record of a create call whose answer has not been recorded yet (§4.8). |
| **Stop** | A finding of reconcile that ends a run before any write, with exit code 1 (§4.7). An error, such as a refused token or a failed call during `apply`, also exits 1. |
| **Warning** | A finding that is reported and never changes the exit code. |

---

## 3. What Is Published

### 3.1 Ready and open phases

The CLI reads the working tree, so a plan on a branch is published from
that branch. Of the ready phases, a run publishes those that are open. The
state of a phase is read in this order:

| State | How it is read | Story created | Story edited | Takes part in links |
|-------|----------------|---------------|--------------|---------------------|
| retired | the node's status is `retired` | no | no | no |
| dropped | `- **Status:** dropped` on the phase record | no | no | no |
| done | `hsdd/verify/{phase-id}.verification.md` has a signed `Reviewer / date` | no | no | its existing ticket still blocks the phases that depend on it |
| retro | the phase name ends with `(retro)` | no | no | no |
| open | none of the rows above | yes | yes | yes |

Done and dropped mean exactly what `hsdd-seal`'s scanner means by them, and
a test holds the two readers to the same answers on the same fixtures. A
phase in any of the first four states (retired, dropped, done, retro) that
has a ticket in the sidecar is the warning `closed-phase-ticket` and is
left alone: closing a ticket is the operator's act in JIRA.

A retro phase records code that already exists (v0.10.0 §11.8, v0.17.0
chapter 4), and `hsdd-phase-plan` writes no phase context for it. Its one
remaining act is a gate run and a sign-off, which is not a ticket. A phase
that depends on a retro phase shows the dependency in its description and
gets no link for it, since nothing blocks it.

A run with no open phase to publish prints `nothing to publish` and exits
0.

### 3.2 Unparsed items

An item of a phase record that the extractor could not parse never stops a
run. Each one is the warning `unparsed`, which names the file, the line and
the effect: a field left out of the description, a review tier left out,
the dependencies not linked, or the phase not published. The fix belongs to
`hsdd-phase-plan`, and the next run after the fix publishes what it can
then read. A phase heading carries its id or its number, so a level-3
section under `## Phase Plan` whose title holds no digit, such as
`### Decisions`, is not a phase section and gives no warning. A phase is
reported as not published in two cases: a section whose title holds a
digit but cannot be read as a phase, and a row of the summary table that
has no readable section.

### 3.3 The Epic

One run uses one Epic. By default every selected open phase without a
ticket goes under it.

| Flag | The Epic of this run |
|------|----------------------|
| none | the current Epic of the sidecar; when the sidecar has none, a new one |
| `--epic new` | a new one, which becomes the current Epic |
| `--epic KEY` | the existing Epic `KEY`, which becomes the current Epic and is never edited by this run |
| `--title TEXT` | the summary of a new Epic; the default is the root node's name. It is trimmed, and a title that is empty after trimming is a usage error. It names a new Epic only, so it is a usage error whenever the run would use an existing Epic: with `--epic KEY`, and with no `--epic` when the sidecar has a current Epic. |
| `--only ID,ID` | restricts the run to these phases; a node id stands for every phase under it. An id that is neither a phase nor a node is a usage error. |

A new Epic is created only when the run creates at least one Story.

A published phase stays in its Epic for good. Moving a ticket to another
Epic is done by hand, in JIRA and in the sidecar. An operator who wants
several Epics says so in the prompt, and the skill runs one plan and one
apply per Epic: for example `--epic new --title "Order API" --only shop.api`,
and then `--epic new` for the rest, which makes a second Epic named after
the root. A run with no flag after the first of these would put the rest
under "Order API", because that Epic is then the current one. The first
campaign of a tree needs no flag at all; a later campaign starts with
`--epic new` and a `--title`.

**A new Epic is identified by its summary.** When `--epic new`, or a run
with no flag and no current Epic, resolves to a summary that an Epic the
CLI created already has, that Epic is used and nothing is created. The plan
says so, names the key, and adds that another `--title` makes a new one. So
a rerun of an interrupted `apply --epic new` with the same flags resumes
under the same Epic, and two Epics the CLI created never share a summary.

A created Epic has the summary above, the same labels as a Story (§3.4),
and a fixed description with three headings: **About** (the root's name
and purpose), **Source** (the path of the root spec) and **Stories** (each
of its Stories as `{phase-id}: {name}`). Its description is rewritten when
that list or a Story summary changes. Only an Epic that holds a phase this
run selected, or that receives one of this run's Stories, is looked at, so
`--only` keeps to its own Epics. An Epic given by `--epic KEY` that the CLI
did not create gets no label and no edit.

### 3.4 The Story

- **Summary:** `{phase-id}: {phase name}`, as in
  `shop.api.2: Order endpoints`. A summary over 255 characters is cut to
  255, with the phase id kept whole.
- **Labels:** `hsdd`, `hsdd-{root id}`, then the configured labels, each
  once.
- **Parent:** the run's Epic.
- **Description**, as Atlassian Document Format, with these headings in
  order. A heading whose source is empty is left out.

  | Heading | Source |
  |---------|--------|
  | Scope | the phase's `Scope` |
  | Verification | the phase's `Verification` |
  | Gate | the resolved gate command, as inline code when it is one line |
  | Review tier and size | `Review tier`, `Size estimate` |
  | Depends on | each dependency as `{phase-id}: {name}`, with its state in brackets when it is not open, and the sentence "These tickets are linked as blockers." |
  | Contracts | `Consumes` and `Produces`, by reference |
  | Governed by | the ADR ids |
  | Waits on | the open question a contingent phase names |
  | Source | the phase id and the path of the node's spec file |
  | Implementation context | "Attached as `{file}`." naming the attached file, or a sentence saying that `hsdd-config` writes the phase context at the start of the phase and that it is not attached yet |

  Field text is read through a small Markdown subset: `- ` and `1. `
  lists, nested by two spaces, inline code, bold, and bare `http` and
  `https` links. Everything else, such as a table, a code fence or a
  heading, becomes plain paragraph text, so no phase text produces a
  document JIRA would refuse. Ids are shown as they are, because the
  ticket's reader has the repository.

A Story is edited (summary and description in one call) when the digest of
its rendered description differs from the one in the sidecar, or when its
summary in JIRA differs. A Story the CLI adopted (§4.7) has no digest yet:
it is edited only when its summary differs or the run attaches a new file
to it.

### 3.5 Links

A Blocks link goes from each dependency to the phase that depends on it,
when the phase is selected and open, the dependency is open or done, and
both have a ticket after this run. A phase that names itself as a
dependency gets no link. A link counts as present only in that direction:
a link in the other direction does not stand for it. A Blocks link between
two tickets of the sidecar that the plan does not derive is the warning
`link-stale` and is never deleted.

### 3.6 The attachment

The context file of a phase is the first of these files that exists, where
`{dir}` is `contextDir` of the config (default `hsdd-context`) and
`{method}` is the coding method of `hsdd/conventions.md`:

1. `{dir}/{method}/{phase-id}.md`, the derivative of the methods
   `superpowers` and `vanilla`; the `openspec` method has none
2. `{dir}/{phase-id}.md`, the generic phase context

The vanilla plan file, `{phase-id}.plan.md`, is never attached. Only a
regular file whose real path is inside the repository is attached. A
symbolic link, anything else that is not a regular file, and a file reached
through a link out of the repository are refused: the warning
`context-refused` names the phase, the path and why, and the description is
built as if no file existed. The first candidate that exists decides, so a
refused derivative does not fall back to the generic file. When no
file exists, nothing is uploaded and the description says so. The operator
then uploads the file by hand, or runs `apply` again once `hsdd-config` has
written it.

The file is uploaded with the media type `text/markdown; charset=utf-8` as
`{phase-id}.{digest8}.md`, where `digest8` is the first eight hex
characters of the SHA-256 of its bytes. `apply` reads the file again for
the upload; when its SHA-256 is no longer the one of the plan, because the
file changed while `apply` ran, nothing is uploaded and the run stops with
`error[apply-failed]`, which says to run `plan` again. A file whose name
is already on the issue is not uploaded again. A changed file is uploaded
under its new name, the description is edited to name it, and the old
attachment stays. A recorded attachment stays current when a later run
finds no file, so a run from another repository or branch never turns the
description back. A file over 10 MiB (10,485,760 bytes) is measured and not
read, is not uploaded, and is the warning `attachment-too-large`.
`--no-attachments` uploads nothing in that run and is the warning
`no-attachments`.

---

## 4. The CLI

### 4.1 Commands and flags

The CLI is `jira.mjs`, run as `node hsdd/scripts/jira/jira.mjs` followed by
a command and its flags, from the project root.

| Command | Flags | Does |
|---------|-------|------|
| `login` | `--base-url URL`, `--project KEY`, `--email ADDRESS`, `--dialog`, `--json` | Stores the connection (§4.5). Writes no ticket. |
| `plan` | `--epic KEY` or `--epic new`, `--title TEXT`, `--only ID,ID`, `--no-attachments`, `--json` | The dry run. Reads the tree and JIRA. Writes nothing, anywhere. |
| `apply` | `--epic KEY` or `--epic new`, `--title TEXT`, `--only ID,ID`, `--no-attachments`, `--json` | Creates, edits, links and attaches. Saves the sidecar after every call. |

Each command accepts only its own flags: a flag of another command is a
usage error (`plan does not take --project`), as are an unknown flag, a
flag without its value, and a second command word. `--token` is refused
with its own message, because the token is never a flag (§4.5).

`apply` computes the plan again from its flags, and the skill passes
`apply` exactly what it passed `plan`. `apply` does not compare its plan
with the plan that was shown: if the tree, the sidecar or JIRA changed
between the two commands, `apply` does what the new plan says, and its
output lists every write (§4.10). So `apply` runs right after its `plan`,
with the same flags, and `plan` runs again after a pull, a branch switch or
an edit of a spec. A check that would close this gap is deferred (§9.3).

### 4.2 Exit codes and output

| Exit code | Meaning |
|-----------|---------|
| 0 | Success. A warning never changes the exit code. |
| 1 | An error or a stop. Nothing further is written. |
| 2 | A usage error. |
| 3 | The connection is not configured: the error `not-configured`. The output names each missing value. |

The plan, the result of `apply` and the result of `login` go to stdout.
Every diagnostic goes to stderr, as `error[code]: message` or
`warning[code]: message`; the output of exit code 3, `error[not-configured]`,
adds one line for each missing value, and a plan's warnings come before
its text. With `--json`, stdout carries exactly one JSON object, also on
failure. On failure the object has `ok: false` and the code under `error`,
with the `message`, or with the `missing` values for exit code 3; a run
stopped by findings also lists them under `errors`. The token never
appears in any output.

### 4.3 Files

```text
hsdd/jira/config.json                    the repository's JIRA site and project; committed
hsdd/jira/tickets.json                   the sidecar, written by apply; committed
hsdd/scripts/jira/                       the copied scripts
{config}/hsdd/jira-credentials.json      base URL, email, token; mode 600
```

`{config}` is `XDG_CONFIG_HOME` when that variable is set and not empty.
Otherwise it is `.config` under the home directory, which is `HOME`, else
`USERPROFILE`, else the home directory the operating system reports. So the
file is `~/.config/hsdd/jira-credentials.json` on macOS and Linux, and under
the user profile on Windows. A location that is not an absolute path,
because no home directory is found, or the home directory or
`XDG_CONFIG_HOME` is relative, is the error `credentials-path`: the CLI then
reads no credentials file and writes none, since a relative path would put
the token in whatever directory the command runs from. The directory has
mode 700, and the file is written with mode 600 and renamed into place, so
on macOS and Linux the token is never in a file another user can read. On
Windows these modes do not restrict access, and the file relies on the
protection of the user profile.

`config.json` keys: `baseUrl`, `project`, and optionally `epicType`
(default `Epic`), `storyType` (default `Story`), `linkType` (default
`Blocks`), `labels`, `contextDir` (default `hsdd-context`) and
`extraFields`. An unknown key, or a value of the wrong type, is the error
`config-invalid`. So is a `project` that is not a JIRA project key (ASCII
letters, digits and underscore, starting with a letter), and a `contextDir`
that is not a relative path inside the repository: an absolute path, or a
path with a `..` segment. `extraFields` has the keys `epic` and `story`,
each a map of field id to JSON value merged into the create call of that
kind of issue. A value that is exactly the string `"{summary}"` becomes the
issue's summary; `{summary}` inside a longer string is sent as written. A
field the CLI sets itself keeps the CLI's value.

The sidecar holds `version: 1`, the base URL and the project, the Epics
(key, id, summary, whether the CLI created it, description digest), the
current Epic, each phase's key, id, Epic, description digest and
attachments (file name, id, digest, which one is current), the links, and
at most one pending entry. A file with no `version` or another version than
1, or whose `epics` or `phases` is not an object or whose `links` is not an
array, is `sidecar-invalid`, with a message that says which. `config.json`,
the sidecar and the credentials file are each written through a temporary
file and a rename; when a step fails, the temporary file is removed.
`apply` writes the sidecar only when the run does something or binds a
ticket it found (§4.7); a run with nothing to do writes no file.

### 4.4 The connection

The connection is configured when the base URL, the project, the email and
the token are all known. The path of the credentials file is resolved
before the file is read (§4.3), so `credentials-path` comes before any
other finding about the connection. The base URL comes from
`JIRA_BASE_URL`, then `config.json`, then the credentials file. The email
and the token come from `JIRA_EMAIL` and `JIRA_API_TOKEN`, then the
credentials file. The project comes from `config.json` only.

Two rules keep a committed `config.json` from sending the token elsewhere:

- A base URL must be `https`, or `http` only for the hosts `localhost`,
  `127.0.0.1` and `[::1]`. It is trimmed and loses a trailing slash, and
  its scheme and host are put in lower case, so two spellings of one host
  are one site, for the token and for the sidecar's site check (§4.7). A
  URL with a user name, a password, a query or a fragment is refused.
  Anything else is refused by `login` and stops `plan` and `apply` with
  `base-url-invalid`.
- A token from the credentials file goes only to the host it was stored
  with. Any other base URL stops with `credentials-host-mismatch`, naming
  both hosts; a credentials file that names no host stops the same way. A
  token from the environment is exempt.

`JIRA_API_TOKEN` is set in the operator's own shell before the agent
starts, never through the chat. A token from it that JIRA rejects is
`credentials-rejected` with a message that names the variable, because
`login` does not replace it.

### 4.5 `login`

`login` writes the base URL, the email and the token to the credentials
file, which holds one site at a time, and then `baseUrl` and `project` to
`hsdd/jira/config.json`, keeping every other key. The credentials file
comes first, so a failed write of it leaves the committed `config.json`
unchanged. Before it asks for anything, `login` resolves the path of the
credentials file and stops with `credentials-path` when it has none (§4.3).
Each of the first three values is its flag when one is given, otherwise the
known value (the email only when it was stored for the same host). On a
terminal without `--dialog`, an unknown value is asked for. With
`--dialog`, or without a terminal, an unknown value is the error
`missing-value`, which names its flag. A project key must be a JIRA project
key, as in §4.3; a key with a dash is refused as a ticket key.

The token is never a flag. It comes from one of three places:

1. `--dialog`: a native dialog, `osascript` on macOS and `zenity` on Linux
   when `DISPLAY` or `WAYLAND_DISPLAY` is set; there is none on Windows. An
   agent uses this route, so the CLI never prompts on a terminal. On
   macOS the dialog shows the text "Paste the JIRA API token. It is stored
   in your home directory, mode 600."; on Linux it shows a password field
   only. A cancelled or empty dialog is the error `token`, writes nothing
   and says so; a cancel is error -128 of `osascript` or status 1 of
   `zenity`. Any other failure means that the dialog could not open: the
   error `token` gives the program's status or error number, never its
   output, and names the route through the operator's own terminal.
2. A terminal: a prompt whose input is not echoed. A prompt that is closed
   without an answer (Ctrl-C, Ctrl-D, the end of the input) ends the login
   with nothing written: `missing-value` for a value, `token` for the
   token. Every exit closes the prompt and takes the terminal out of raw
   mode.
3. `JIRA_API_TOKEN`, when there is neither a dialog nor a terminal. Without
   it, the error is `token`.

`login` always asks for the token, also when the credentials file holds
one for the same site (§9.3). A second repository on the same site runs
`login` with its own project key, and the operator types the token again or
creates a second token; the credentials file keeps the last one.

The token is trimmed, and a token that is empty after trimming is the error
`token`, as for an empty dialog. Before writing anything, `login` reads
`/myself` with the new values. A rejected token writes nothing and says that
JIRA rejected the credentials. On success the output names the account's
display name and each file it wrote. The token appears only in the
`Authorization` header and in the credentials file.

### 4.6 `plan` and `apply`

Both run the same steps up to the first write:

1. **Read the configuration and the tree** into the phases, their states
   and their context files, and read the sidecar. A missing `hsdd/spec/` is
   the error `no-tree`, and a sidecar that cannot be read, or that §4.3
   refuses, is `sidecar-invalid`, both before any network call. A usage
   error of the flags (§3.3) also comes here.
2. **Resolve the connection** (§4.4): the path of the credentials file
   first, which is `credentials-path` when there is none, then the four
   values, or exit 3.
3. **Preflight.** Read `/myself`, the project, the issue types by name and
   the link type by name. A project the account cannot see is the error
   `preflight`. So is a type or link name the project does not offer, and
   that message lists the names the project does offer.
4. **Read JIRA.** Each key of the sidecar and the key of `--epic KEY` is
   read directly. A search on the label `hsdd-{root id}` in the project
   finds what the sidecar lacks, and the parent of a found issue is read
   when the search did not return it. Every page has a shape the CLI
   checks, and a search ends on its last page or on an empty page; a
   repeated page token, and a search that has not ended after 100 pages, are
   the error `http`, since a partial result could miss a Story.
5. **Reconcile** the tree, the sidecar and what JIRA holds into a list of
   actions, warnings and stops (§4.7). This step is pure.
6. **Check the required fields** of each issue type the run will create. A
   required field with no default that the CLI does not set and
   `extraFields` does not supply is `error[preflight]`, naming each field
   and where to supply it. Metadata that cannot be read is the warning
   `preflight-fields-unknown`.
7. `plan` prints the result (§4.10). `apply` runs the actions in this
   order: the Epic, the Stories in dependency order, the links, the
   attachments, then the description edits. A stop means no action runs.

### 4.7 Reconcile

| Finding | Result |
|---------|--------|
| The sidecar's base URL or project differs from the connection; base URLs that differ only in the case of the scheme or the host are the same site | stop `sidecar-site-mismatch` |
| A labelled issue of the Story type, not in the sidecar, whose summary starts with a known `{phase-id}: ` | bound to that phase, warning `adopted` naming phase and key. This is how a lost sidecar, or a crash between JIRA's answer and the sidecar write, is repaired. |
| A labelled issue of the Epic type, not in the sidecar | bound as an Epic the CLI created, warning `adopted` |
| A labelled issue of any other type, or a labelled Story whose summary starts with no phase id | warning `orphan-ticket`, left alone |
| An adopted Story whose parent is not in the sidecar and was not returned by the label search | the parent, read directly, is recorded as an Epic the CLI created when it is of the Epic type and carries the label `hsdd-{root id}`; otherwise as an Epic the CLI did not create, which is never edited |
| The sidecar names no current Epic after adoption | the current Epic is the parent of the adopted Story with the highest issue id, or, with no such Story, the adopted Epic with the highest issue id. The `adopted` warning names it. |
| A file on a phase's issue, named as §3.6 names it, that the sidecar lacks | recorded; it becomes the current attachment when it is the newest of the phase's files on the issue |
| A Blocks link JIRA shows that the tree derives and the sidecar lacks | recorded |
| A pending entry that neither the sidecar's keys nor the label search accounts for | stop `create-unconfirmed`, naming the summary |
| Two or more Stories for one phase; the label search also finds a closed one | stop `duplicate-tickets`, naming each |
| A sidecar key JIRA no longer has | stop `ticket-missing`. The operator restores the ticket or removes the entry. Nothing is recreated on the CLI's own judgment. |
| A sidecar phase that is no longer in the tree | warning `orphan-ticket`, left alone |
| A phase that gets no Story (retired, dropped, done or retro) with a ticket in the sidecar | warning `closed-phase-ticket`, left alone |
| `--epic KEY` that JIRA does not have, or that is not of the Epic type | stop `epic-invalid`; a valid key is recorded as JIRA answers it, not as typed |
| A context file that §3.6 refuses, for a selected open phase | warning `context-refused`, naming the phase, the path and why |

### 4.8 The pending entry

JIRA's search can lag a create by some seconds, so the label search alone
does not protect a rerun that follows a crash at once. Before each call
that creates an Epic or a Story, `apply` writes a pending entry to the
sidecar with the kind, the summary and the phase, and replaces it with the
key when JIRA answers. A run that finds a pending entry looks for an issue
of that kind's type with that summary and the label. Found, it is bound
like any adopted ticket. Not found, the run stops with
`create-unconfirmed`: the operator checks JIRA, then reruns after a moment
or removes the entry.

A create that JIRA refused with a 4xx answer leaves no pending entry. Any
other failure keeps it, because a 5xx answer, an answer without a key or a
lost connection may follow a create that JIRA did apply.

### 4.9 Retries and failures

HTTP 429 and 503 are retried up to three times. A `Retry-After` header is
honored, each wait capped at 30 seconds; without one the waits are 1, 2
and 4 seconds. A call that creates something (an issue, a link, an
attachment) is retried on 429 only: a 503 may follow a create that JIRA
did apply, and a blind retry would make a second one.

An empty or unreadable `Retry-After` counts as absent.

JIRA's answer 401 is `credentials-rejected`, 403 is `forbidden`, and any
other failed answer is `http`, each with JIRA's own message. Before the
message is cut, the token, the base64 credential of the `Authorization`
header and the base64 of the token alone are removed from the whole answer.
Each value of the message is then put on one line, without control
characters, and cut at 200 characters; the same holds for every summary and
type name from JIRA that a message or the plan shows. The CLI does not
follow redirects: a 3xx answer is `http`, naming the status and the target
host only. Every request has a timeout of 60 seconds, and an upload one of
300 seconds. A site that cannot be reached, a request that timed out and an
answer whose body cannot be read are `unreachable`: the message names the
host, then that the request timed out or the error code of the cause (such
as `ENOTFOUND`) when there is one, and says that behind a proxy
`NODE_USE_ENV_PROXY=1` is needed where the Node version supports it, since
Node's built-in `fetch` may ignore `HTTPS_PROXY`. A failure of a write
during `apply` ends the run with `error[apply-failed]`, exit 1, the phase
and the call named, and the sidecar holding every key created so far.

The other errors, each with exit 1, are `write-failed`, when `login` cannot
write `config.json` or the credentials file, or `apply` cannot write the
sidecar before its first call; `credentials-path` (§4.3); `missing-value`
and `token` (§4.5); and `internal`, a fault of the CLI itself, with the
message of the fault; any other throw inside `login`, `plan` or `apply`
ends as `internal`, with one JSON object under `--json`. A usage error is
`usage`, with exit 2, apart from a project key that is not a JIRA project
key and that `login` reads from its prompt, which is `usage` with exit 1.

### 4.10 The output of `plan`

The plan's text lists, in order: the site, the project and the account;
the Epic (new, or existing with its key and summary); the Epics whose
description is rewritten, in a part of their own, also when the run has no
Epic line; the Stories to create and to edit; the links; the attachments
with their sizes in bytes; the phases that are skipped and why. Every
action has a line. Its last line is
`nothing was written; run apply with the same flags`, or
`nothing to publish` when there is no action. The warnings are on stderr
(§4.2).

The output of `apply` lists every write: the Epic, with `(created)` when
the run created it; each phase it wrote, with its key and what was done;
and the Epics whose description it rewrote, in a part of their own.

---

## 5. The Skill

### 5.1 Role and packaging

`hsdd-jira` is the fourteenth skill. Its `SKILL.md` tells the agent that
the script does everything and that the skill only runs it and shows what
it printed. Its `scripts/` directory holds `jira.mjs`, `VERSION` and
`lib/`, Node 20 or later with no dependency, and two files copied from
`hsdd-summary/scripts/`, `md.mjs` and `extract-plan.mjs`, kept
byte-identical by a test. The directory is copied verbatim to
`hsdd/scripts/jira/` when that directory is missing or its `VERSION`
differs from the skill's, under the bundled-script copy rule (v0.11.0
§4.3). Every command runs from the project root, the directory that holds
`hsdd/`; under the standalone-spec-repo profile that is an implementation
repository, because the context files live there. The skill text names no
client-specific feature as required.

### 5.2 Invocation

The slash command is `/hsdd-jira`. The skill:

1. **Plans.** It maps the request to flags and runs `plan`. The only
   mapping is what the operator states: which Epic and which phases.

   ```text
   node hsdd/scripts/jira/jira.mjs plan [--epic KEY|new] [--title TEXT] [--only ID,ID] [--no-attachments]
   ```

2. **Sets up the connection on exit code 3.** It asks for each value the
   output names as missing and says what it is: the base URL is the site
   address up to and including `.atlassian.net`, the project is the key
   before the dash of a ticket, the email is the one of the operator's
   Atlassian account. It tells the operator to create an API token at
   `https://id.atlassian.com/manage-profile/security/api-tokens`, says
   that a dialog will ask for it and that it must not be pasted into the
   chat, and waits until the operator says the token is created. Then it
   runs the login with the longest timeout the client allows, since the
   operator types the token into a dialog. It passes as flags only the
   values the operator gave; `login` keeps the stored or configured value
   of a flag that is left out:

   ```text
   node hsdd/scripts/jira/jira.mjs login --dialog [--base-url URL] [--project KEY] [--email ADDRESS]
   ```

   When no dialog can open, the operator runs
   `node hsdd/scripts/jira/jira.mjs login` in their own terminal and says
   when it is done. Then the skill runs `plan` again. When the operator
   asks to set up the connection again, for example after a rejected
   token, the skill runs the same login and stops: no `plan`, no `apply`.
3. **Shows the plan as printed** and asks for a go-ahead. This is a hard
   gate: `apply` runs only after the operator has seen this plan and said
   yes in this session.
4. **Applies** with the same flags, prints the output as it is, and says
   which path to commit: `hsdd/jira/`, inside the submodule under the
   standalone-spec-repo profile.

   ```text
   node hsdd/scripts/jira/jira.mjs apply [the same flags]
   ```

The skill never asks for a token, never reads one from the chat, never
passes one to a command, never writes one to a file, never reads the
credentials file, never edits `tickets.json`, and never changes a spec to
make a run pass. When a token appears in the chat anyway, it is not used
and not repeated: the operator is told to revoke it and create a new one.
After any stop or error, the skill shows the CLI's message as printed and
waits. It runs no command again on its own, and it never fixes or
explains away a stop. Exit code 3 is the only output it acts on.

### 5.3 Files

| Path | Written by | Holds |
|------|-----------|-------|
| `skills/hsdd-jira/SKILL.md`, `commands/hsdd-jira.md` | this release | the skill and its slash command |
| `hsdd/scripts/jira/` | the first run, by copy | the scripts |
| `hsdd/jira/config.json` | `login`; the operator may add the optional keys | the site, the project and the options of §4.3 |
| `hsdd/jira/tickets.json` | `apply` | the sidecar |
| `{config}/hsdd/jira-credentials.json` (§4.3) | `login` | the base URL, the email and the token, outside the repository |

---

## 6. Edits to Existing Skills

No existing skill, command or script changes. `hsdd-phase-plan` and
`hsdd-config` write what `hsdd-jira` publishes, and neither of them knows
about it. `hsdd-auto` does not run it. The vendored `md.mjs` and
`extract-plan.mjs` are copies, and `hsdd-summary`'s originals are
unchanged.

---

## 7. Compatibility

### 7.1 Upgrading to v0.18.0 is additive

Upgrading means reinstalling the fourteen skills. No existing artifact is
rewritten. v0.10.0 §15.1's table gains these rows:

| Change | Effect on an existing project | Implemented in v0.18.0 by |
|--------|-------------------------------|---------------------------|
| `hsdd-jira` and `hsdd/scripts/jira/` (chapters 4, 5) | Opt-in. A project that never runs it is unaffected. | `hsdd-jira` |
| `hsdd/jira/config.json` and `hsdd/jira/tickets.json` (§4.3) | New files, written only by `login` and `apply`, read by no other skill. | `hsdd-jira` |
| The credentials file (§4.3) | Outside the repository, under the operator's home directory or `XDG_CONFIG_HOME`. | `hsdd-jira` |

### 7.2 Artifact stability

The keys of `config.json` and the shape of the sidecar (`version: 1`) are
new. They are not yet part of v0.10.0 §15.3's frozen set: the live
acceptance (§10.3) may still change the client, and the sidecar's shape is
frozen only after it (§9.3).

### 7.3 Edits to earlier text

- v0.10.0 §1.5, as v0.12.0 §7.3 amended it: "Thirteen skills" becomes
  "Fourteen skills"; the table gains this document's §5.1 row; the chain
  diagram gains the line
  `hsdd-jira (any time after phase planning) -> publishes the open phases as tickets, by script`.
- v0.10.0 §14.1: the layout tree gains `hsdd/jira/` and
  `hsdd/scripts/jira/`.
- v0.10.0 §15.1: the rows of §7.1 are appended.
- v0.10.0 §18.1: the rows of §9.1 and §9.2 are appended, with the
  provenance `reasoned-only` until the live acceptance.
- v0.10.0 chapter 19: the terms of §7.4 are appended.

### 7.4 Glossary additions

Ready phase, open phase, current Epic, sidecar, context file, pending
entry: each as chapter 2 defines them.

---

## 8. Evidence (informative)

### 8.1 What was tested, and how

The CLI was built test first, one module at a time, and a fresh reviewer
read the work of each task.

- **The pure modules** (the description, the Markdown subset, the Epic
  choice, the selection, the summaries, reconcile and the rendering) are
  tested with data: each reconcile rule on its own, the description for
  each combination of fields, phase text that is not the subset (a table,
  a code fence, a pipe, an emoji, 20,000 characters), the Epic flags,
  `--only`, and the choice and naming of the attachment.
- **The shell** is tested against an in-process fake of JIRA on `node:http`
  at a loopback address. The fake was written from Atlassian's published
  OpenAPI file for JIRA Cloud REST v3, not from a live site, and it answers
  only the endpoints the CLI uses. The tests run a full `plan` and `apply`,
  a second `apply` that writes nothing, an `apply` that loses JIRA's
  answers after a number of calls and is then rerun, an `apply` after the
  sidecar is deleted, a rerun under a search that lags a lost create, a
  429 with `Retry-After`, the preflight errors, both token rules, and exit
  code 3 with each value missing.
- **Text tests** hold the skill's fixed sentences and its table of codes
  against the codes in the scripts, the vendored copies, the hard gate, and
  this release's documents.
- **The live suite**, `test/jira-live.test.mjs`, is written and is skipped
  unless `HSDD_TEST_JIRA_PROJECT` is set. Its scenario also runs against
  the fake on every test run, so its own code is exercised.

At commit `2bd1147`, the fifteen files `test/jira-*.test.mjs` that test
the code (all but `jira-release-text`, which tests this release's
documents) held 322 tests: 321 passed, and one, the live suite, was
skipped. Without `HSDD_TEST_JIRA_PROJECT`, no test reaches beyond the
loopback address.

The build and its reviews found these defects and unsafe rules, and each
became a rule of this document:

| Finding | Rule |
|---------|------|
| A create that JIRA answered with 503 may have been applied, and a retry could make a second ticket. | A call that creates something is retried on 429 only (§4.9). |
| Clearing the pending entry on any error answer to a create would let a rerun after a 5xx answer create the ticket again. | The pending entry is cleared only on a 4xx answer (§4.8). |
| A labelled Bug whose summary started with a phase id was taken over as the phase's ticket and edited. | Only an issue of the Story type is adopted for a phase (§4.7). |
| `plan` and `apply` accepted `login`'s flags and ignored them. | Each command accepts only its own flags (§4.1). |
| Warnings were printed inside the plan on stdout, and a failed `apply` printed its error there too. | Every diagnostic goes to stderr (§4.2). |
| A credentials file that named no host let its token go to any host. | Such a file stops with `credentials-host-mismatch` (§4.4). |
| `login` overwrote a `config.json` that did not parse, losing its keys. | `login` refuses with `config-invalid` and writes nothing. |
| The Epic's description left out the root's name. | The About heading holds the name and the purpose (§3.3). |
| With no home directory in the environment, the credentials file went to a relative path, inside the directory the command ran from. | The path is always absolute, or the run stops with `credentials-path` and writes nothing (§4.3). |
| A `--title` given with no `--epic` while a current Epic existed was ignored. | It is a usage error (§3.3). |
| The login in a terminal crashed when it opened its prompt, and left the terminal in raw mode. | The prompt is tested over streams, and every exit closes it and leaves raw mode (§4.5). |
| An error text that echoed the request carried the base64 credential, and a cut could leave the start of the token. | Every form of the token is removed from the whole answer before any cut (§4.9). |
| A context file that was a symbolic link, or a `contextDir` outside the repository, uploaded a file from outside the repository. | Only a regular file inside the repository is attached (§3.6), and `contextDir` is a relative path inside it (§4.3). |
| Run through a symbolic link to its directory, the CLI printed nothing and exited 0. | The CLI compares real paths to know that it was run. |
| A run with no Epic line could rewrite an Epic's description that the plan did not show. | The Epic edits are a part of their own in the plan and in the output of `apply` (§4.10). |

### 8.2 The live run, and what no test has shown yet

One run against a real JIRA Cloud project happened on 2026-12-16, with the
code at `3777bdf`, and it passed. Its report is
`review/2026-12-15-v0_18-jira/live-probe.md`. It covered the login by the
dialog on macOS, `plan`, `apply`, a second `apply` without a write, the
tickets found by their label without the sidecar, edits, and the scenario
of the live suite. It confirmed the direction of a Blocks link, the parent
on create, the labels, the attachment upload, the description on create
and on edit, the answers to a create and an edit, and the label search,
which returned each new ticket within seconds. Its two findings are fixed.
The fix of the false `unparsed` warning (§3.2) makes no JIRA call, and a
later read-only `plan` on the same site printed no such warning. The media
type of an attachment (§3.6) and the timeout of an upload (§4.9) are
tested against the fake only.

Not yet confirmed on a real site:

- an `apply` interrupted in the middle of its run;
- `login` typed into a real terminal;
- the token dialog on Linux, and the lack of one on Windows: the run was
  on macOS;
- a 429 answer;
- a summary of 255 characters, and a description over JIRA's size limit;
- that JIRA lists an issue's attachments in upload order: the run had one
  file on each Story, and reconcile takes the last file on an issue as the
  newest (§4.7);
- a site in another display language;
- the walkthrough of the skill text by an agent that has only the skill;
- the cleanup of the live suite: JIRA answered 403 to each delete, and the
  token of that run may lack the right to delete issues through the API.

No test runs behind a real proxy. The owner decides whether this run is
the acceptance before the release is merged (§10.3); until then, every
decision of chapter 9 is `reasoned-only`.

---

## 9. Decisions

### 9.1 Settled: the owner's rulings

| Decision | By | Evidence |
|----------|----|----------|
| The publication is a Node CLI, with no model in the data path. | The owner, 2026-12-15. | reasoned-only |
| The skill is a thin wrapper that runs the CLI and helps only with the setup of the connection. | The owner, 2026-12-15. | reasoned-only |
| One Epic by default; any other grouping is stated in the prompt. | The owner, 2026-12-15. | reasoned-only |
| Only ready phases are published. | The owner, 2026-12-15. | reasoned-only |
| The implementation context is attached only when the file exists. | The owner, 2026-12-15. | reasoned-only |

### 9.2 Settled: the other calls

These are the author's calls, in the design record or during the build.
The owner has not commented on them; each is open to his correction.

| Choice | Reason |
|--------|--------|
| `plan` needs the connection; there is no offline plan. | A plan that does not read JIRA cannot say what exists, so it would show writes that `apply` does not make. |
| `login` checks the token against `/myself` before writing. | A wrong token is found at the setup, not at the first `apply`. |
| The token is never a flag. | A flag lands in the shell history and in the agent's transcript. |
| The Epic flags and the current-Epic rule (§3.3). | One Epic by default, as ruled; a later campaign is one flag away. |
| `--only` selects phases, and a node id stands for its phases. | The ruling leaves other groupings to the prompt; this is the one the prompt needs. |
| An unparsed item warns and never stops a run. | The fix belongs to `hsdd-phase-plan`, and the next run after the fix publishes what it can then read. |
| The generic phase context is the fallback attachment. | A project on the `openspec` method has no derivative. |
| A recorded attachment is never withdrawn. | A run from another branch or repository would otherwise turn the description back. |
| The files live under `hsdd/jira/` and under `.config/hsdd/` in the home directory. | The site and the sidecar belong to the repository; the token does not. |
| Exit code 3 for a connection that is not configured. | It is the one output the skill acts on. |
| JIRA Cloud only. | REST v3 with an email and an API token; Data Center and Server authenticate differently. |
| A retro phase gets no ticket. | Its one remaining act is a gate run and a sign-off, which is not a ticket. |
| Epics carry the labels and are adopted like Stories. | A lost sidecar is rebuilt from the label search alone. |
| A new Epic is identified by its summary. | A rerun of an interrupted `apply --epic new` resumes under the same Epic. |
| The pending entry and the `create-unconfirmed` stop. | The label search can lag a create by some seconds. |
| A call that creates something is retried on 429 only (build). | A ticket created twice is an anti-goal of the design, and it outranks one transient failure that the operator reruns. |
| The pending entry is kept unless JIRA refused the create with a 4xx answer (build). | The same reason. |
| Each command accepts only its own flags, and every diagnostic goes to stderr (build). | A flag that is silently ignored makes the operator believe it took effect. |
| Only an issue of the Story type is adopted for a phase (build). | A Bug or a Task that happens to carry the label is not the phase's ticket. |
| The credentials file is never read or written at a relative path; with no home directory the CLI stops with `credentials-path` (build). | A relative path would put the token inside whatever directory the command runs from, which may be a repository. |
| `--title` with no `--epic` is a usage error when a current Epic exists (build). | The run would use the current Epic and ignore the title, and a flag that is silently ignored makes the operator believe it took effect. |
| A refused derivative context file does not fall back to the generic file (build). | The derivative is the file the method writes for the session; attaching another file in its place would hide the refusal. |
| A sidecar with no `version` is `sidecar-invalid` (build). | The CLI always writes version 1, so a file without one was not written by it. |

### 9.3 Deferred

| Item | Why not now |
|------|-------------|
| Freezing the sidecar's shape and the keys of `config.json` in v0.10.0 §15.3. | After the live acceptance, which may still change the client. |
| Passing the sidecar's issue ids to the search for read-after-write consistency. | In the one live run the search returned each new ticket within seconds (§8.2); the pending entry already covers a crash. |
| Cutting a description that is longer than JIRA accepts. | JIRA's limit is not confirmed: the one live run sent no description over it (§8.2). |
| Transitions, comments, sprints, story points and assignees. | The CLI issues GET, POST and PUT only. Each of these is the team's own use of JIRA. |
| A step of `hsdd-auto` that publishes. | Publishing needs the operator's go-ahead on a plan, which an unattended run cannot give. |
| JIRA Data Center and Server. | A second authentication and a second API version; no project has asked. |
| A digest that `plan` prints and `apply` checks, so that `apply` stops when its plan differs from the plan that was shown (§4.1). | Proposed, not built. It adds a flag, so it is the owner's decision. |
| Reusing a stored token that still passes the check of `/myself`, so that `login` does not ask for it again (§4.5). | Proposed, not built. It changes what `login` asks, so it is the owner's decision. |

### 9.4 Rejected

| Alternative | Why |
|-------------|-----|
| A mode of `hsdd-summary`. | A reading aid that writes nothing outside `hsdd/summary/` would gain a network client, a credentials store and outward writes, and an existing skill would change. |
| The agent writes the tickets through a JIRA connector. | The ticket text would vary between runs, a rerun would not be safe, and the feature would depend on one client. |
| The scripts run in place from the skill's directory. | The copy pins the code a repository publishes with, as for `hsdd-seal`, `hsdd-summary` and `hsdd-auto`, and gives the operator a stable path for the login. |
| Reading JIRA's status back into the tree. | A signed verification doc stays the only meaning of done. |
| Deleting or closing a ticket. | Closing a ticket is the operator's act in JIRA; the CLI only warns. |

---

## 10. Acceptance

### 10.1 Tests

Under `test/`, with Node's built-in test runner, the fixture
`test/helpers/jira-fixture.mjs` (a synthetic tree in a temporary
directory) and the fake `test/helpers/jira-fake.mjs`:

- `jira-tree`, `jira-store`, `jira-client`, `jira-api`, `jira-dialog`,
  `jira-adf`, `jira-desired`, `jira-reconcile`, `jira-render`,
  `jira-execute`, `jira-login` and `jira-cli` test each module and the
  CLI end to end against the fake;
- `jira-vendor` holds `md.mjs` and `extract-plan.mjs` byte-identical to
  `hsdd-summary`'s;
- `jira-skill-text` holds the skill's fixed sentences, the hard gate and
  its table of codes against the scripts;
- `jira-release-text` holds this document's version line and chapters,
  its CLI table against the script, every command line of the release
  text against the flags of its command, the README's count of fourteen
  skills, its table row, its workflow line and its documents list, the
  changelog entry, the user's guide chapter and upgrade note, the guide's
  table of codes against the skill's and the scripts', the guide's
  statements about the credentials file, `--title` and `{summary}` against
  the code, the interactive guide's skill map and count, and the absence of
  an em dash;
- `jira-live` is skipped without `HSDD_TEST_JIRA_PROJECT` and runs its
  scenario against the fake.

The whole suite passes.

### 10.2 Documentation

`SKILL.md` has a body of at most 135 lines, with its triggers and its
do-not-use cases. The README's install line and table count fourteen
skills, its workflow block has the line of §7.3, and its documents list
names this document. The user's guide has the chapter "Publishing the
phases to JIRA" and the note "From 0.17.0 to 0.18.0". The interactive
guide's skill map lists `hsdd-jira`. The changelog entry names the upgrade
effects of §7.1.

### 10.3 Live acceptance

The owner enters the token of his test project through `login --dialog`,
so the token reaches neither the chat nor the builder. Then the live suite
runs with `HSDD_TEST_JIRA_PROJECT` set: the round trip of `plan` and
`apply`, a second `apply` that writes nothing, an `apply` after the sidecar
is deleted, the direction of one Blocks link, and the deletion of every
ticket the suite created. A difference the run shows is fixed in the client
and in the fake together. Its result is recorded in
`review/2026-12-15-v0_18-jira/`. This run is the acceptance before the
release is merged.
