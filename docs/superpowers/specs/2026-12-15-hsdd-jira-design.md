# `hsdd-jira`: publish the phase plan to JIRA

Status: the owner gave the go-ahead to build on 2026-12-15, by offering his
JIRA test project for the tests. He has not commented on the calls listed in
the last section. Target release: v0.18.0.

## Intent

The README sizes a phase as "about one JIRA ticket", and today the operator
writes those tickets by hand. The owner wants the tree's phases published to
JIRA by a script, with no model in the data path, and a skill that does
nothing but run that script. The one place the skill helps is the first
run, when the JIRA connection is not configured yet.

## Goals

- One zero-dependency Node CLI publishes the planned phases: one Epic, one
  Story per phase, a Blocks link per dependency, and the phase's
  implementation context as an attachment when the file exists.
- A dry-run `plan` shows every write before it happens. `apply` is safe to
  rerun: an interrupted run resumes and creates no duplicate.
- A fourteenth skill, `hsdd-jira`, delegates to the CLI at once. It
  interprets nothing the CLI prints, except "not configured", which starts
  the setup.
- The token never passes through the chat, a command argument or a file the
  agent writes.

## Non-goals

- JIRA Data Center or Server. The CLI speaks to JIRA Cloud (REST v3, email
  and API token).
- Transitions, comments, deletes, sprints, story points, assignees. The CLI
  issues GET, POST and PUT only.
- Reading JIRA back into the tree. Status in JIRA never changes a phase,
  and a signed verification doc stays the only meaning of done.
- An offline plan. `plan` always reads JIRA, so it needs the connection.
- Parsing management documents (milestones, intake records) to find a
  campaign. Which Epic a run uses is stated by flags, not inferred.
- Git. The CLI commits nothing. The skill tells the operator what to commit.
- Any change to an existing skill or script, `hsdd-auto` included.

## Anti-goals

- A ticket created twice for one phase.
- A ticket written before the operator saw the plan that creates it.
- A skill that grows judgment: summarizing the plan, picking phases, or
  fixing the tree to make a publish pass.
- A token sent to a host other than the one it was stored for.

## Constraints

- Node 20 or later, no npm dependency, the built-in `fetch`, `FormData` and
  `node:test`. This is the convention of every other HSDD script.
- A script may ship with a new skill. No script may change how an existing
  skill behaves. The plan extractor is vendored, byte-identical to
  `hsdd-summary`'s copy, and a test holds it there, as for `hsdd-seal`.
- The scripts are copied verbatim to `hsdd/scripts/jira/` on first use, and
  every command runs from the project root, the directory that holds
  `hsdd/`. Under the standalone-spec-repo profile that is an implementation
  repo, because the context files live there.
- HSDD is installed on many agents. The skill text names no client-specific
  feature as required.
- Pure core, imperative shell: the planner is a pure function from data to
  a list of actions, and only the client, the file store and the dialog
  touch the outside.

## Approaches considered

1. **A new skill with its own CLI and a vendored extractor (chosen).** The
   CLI lives in `skills/hsdd-jira/scripts/`, reads the tree through the
   vendored `extract-plan.mjs`, and owns everything about JIRA. Nothing
   that works today is touched. The cost is a fourth copy of the extractor,
   which the vendor test already makes cheap to keep in step.
2. **A mode of `hsdd-summary`.** It would reuse the extractor without a
   copy. It was rejected because a reading aid that writes nothing outside
   `hsdd/summary/` would gain a network client, a credentials store and
   outward-facing writes, and because it changes an existing skill.
3. **The agent writes tickets through a JIRA connector.** No CLI at all.
   It was rejected because the owner asked for a mechanical path: a model
   in the loop makes ticket text vary between runs, makes a rerun unsafe,
   and ties the feature to one client.

Within the chosen approach, the scripts could run in place from the skill's
directory instead of being copied into the project. The copy was kept: it
is what `hsdd-seal`, `hsdd-summary` and `hsdd-auto` do, it pins the code a
repository publishes with, and it gives the operator a stable path for the
one command they may have to run in their own terminal, the login.

## What is published

### Ready phases

A phase is **ready** when it has a record under a `## Phase Plan` section,
which is what `hsdd-phase-plan` writes. The CLI reads the working tree, so
a plan on a branch is published from that branch. Of the ready phases, a
run publishes those that are **open**:

| Phase state | How it is read | Create | Edit | Link |
|-------------|----------------|--------|------|------|
| open | none of the rows below | yes | yes | yes |
| done | `hsdd/verify/{phase-id}.verification.md` has a signed `Reviewer / date` | no | no | its existing ticket still takes part |
| dropped | `- **Status:** dropped` on the phase record | no | no | no |
| retired node | the node's status is `retired` | no | no | no |
| retro | the phase name ends with `(retro)` | no | no | no |

Done and dropped mean exactly what `hsdd-seal`'s scanner means by them. A
done or dropped phase that has a ticket is reported and left alone: closing
a ticket is the operator's act in JIRA.

A retro phase records code that already exists, and `hsdd-phase-plan`
writes no phase context for it. Its one remaining act is a gate run and a
sign-off, which is not a ticket. A phase that depends on a retro phase
shows the dependency in its description and gets no link for it, since
nothing blocks it.

An item the extractor could not parse never stops a run. Each one that
concerns a phase is a warning that names the file, the line and the effect:
a field left out of the description, a dependency not linked, or a phase
not published. The fix belongs to `hsdd-phase-plan`, and the next run
catches up.

### The Epic

One run uses one Epic. By default every open phase without a ticket goes
under it.

| Flag | The Epic of this run |
|------|----------------------|
| none | the current Epic of the sidecar; when the sidecar has none, a new one |
| `--epic new` | a new one, which becomes the current Epic |
| `--epic KEY` | the existing Epic `KEY`, which becomes the current Epic and is never edited |
| `--title TEXT` | the summary of a new Epic; the default is the root node's name |
| `--only ID,ID` | restricts the run to these phases; a node id stands for every phase under it |

A published phase stays in its Epic for good. Moving a ticket to another
Epic is done by hand, in JIRA and in the sidecar. So an operator who wants
several Epics says so in the prompt, and the skill runs one plan and one
apply per Epic, for example `--epic new --title "Order API" --only shop.api`
and then `--epic new` for the rest, which makes a second Epic named after
the root. A run with no flag after the first of these would put the rest
under "Order API", because that Epic is then the current one. The first
campaign of a tree needs no flag at all. A later campaign starts with
`--epic new` and a `--title`.

A created Epic has the summary above, the same labels as a Story, and a
fixed description: the root's name and purpose, the path of the root spec,
and the list of its Stories. It is rewritten when that list or a Story
summary changes. An Epic given by `--epic KEY` gets no label and no edit.

**A new Epic is identified by its summary.** When `--epic new` resolves to
a summary that an Epic created by the CLI already has, that Epic is used
and nothing is created. The plan says so and names the key, and adds that
another `--title` makes a new one. So a rerun of an interrupted
`apply --epic new` with the same flags resumes under the same Epic, and
two CLI-created Epics never share a summary.

### The Story

- **Summary:** `{phase-id}: {phase name}`, as in
  `shop.api.2: Order endpoints`.
- **Labels:** `hsdd`, `hsdd-{root id}`, then the configured labels.
- **Parent:** the Epic.
- **Description**, as Atlassian Document Format, with these headings in
  order. A heading whose source is empty is left out.

  | Heading | Source |
  |---------|--------|
  | Scope | the phase's `Scope` |
  | Verification | the phase's `Verification` |
  | Gate | the resolved gate command |
  | Review tier and size | `Review tier`, `Size estimate` |
  | Depends on | each dependency as `{phase-id}: {name}`, and that those tickets are linked as blockers |
  | Contracts | `Consumes` and `Produces`, by reference |
  | Governed by | the ADR ids |
  | Waits on | the open question a contingent phase names |
  | Source | the path of the node's spec file and the phase id |
  | Implementation context | the name of the attached file, or one sentence saying that `hsdd-config` writes it at the start of the phase and that it is not attached yet |

  Field text is read through a small Markdown subset: `- ` and `1. ` lists,
  inline code, bold, and bare links. Nothing else is interpreted. Ids are
  shown, because the ticket's reader has the repository.

A Story is edited (summary and description in one call) when the digest of
its rendered description differs from the one in the sidecar.

### Links

A Blocks link goes from each dependency to the phase that depends on it,
when both have a ticket after this run. A link counts as present only in
that direction. A Blocks link between two tickets of the sidecar that the
plan does not derive is the warning `link-stale` and is never deleted.

### The attachment

The implementation context is the first of these files that exists, where
`{dir}` is `contextDir` of the config (default `hsdd-context`) and
`{method}` is the coding method of `hsdd/conventions.md`:

1. `{dir}/{method}/{phase-id}.md`, for the methods `superpowers` and
   `vanilla`
2. `{dir}/{phase-id}.md`, the generic phase context

The vanilla `{phase-id}.plan.md` is never attached. Only a regular file
whose real path is inside the repository is attached: a symbolic link,
anything else that is not a regular file, and a file outside the repository
are refused with the warning `context-refused`, and the description is
built as if no file existed. When no file exists, nothing is uploaded and
the description says so. The operator then uploads the file by hand, or
runs `apply` again once `hsdd-config` has written it.

The file is uploaded as `{phase-id}.{digest8}.md`, where `digest8` is the
first eight hex characters of the SHA-256 of its bytes. A file whose name
is already on the issue is skipped. A changed file is uploaded under its
new name, the description is edited to name it, and the old attachment
stays. A recorded attachment stays current when a later run finds no file,
so a run from another repository or branch never turns the description
back. A file over 10 MB is skipped with a warning. `--no-attachments`
uploads nothing.

## The CLI

`node hsdd/scripts/jira/jira.mjs <command>`

| Command | Flags | Does |
|---------|-------|------|
| `login` | `--base-url`, `--project`, `--email`, `--dialog`, `--json` | Stores the connection. Writes no ticket. |
| `plan` | `--epic`, `--title`, `--only`, `--no-attachments`, `--json` | Dry run. Reads JIRA. Writes nothing, anywhere. |
| `apply` | the same flags | Creates, edits, links and attaches. Saves the sidecar after every call. |

`apply` computes the plan again from the same flags, so the skill passes
`apply` exactly what it passed `plan`. `apply` does not compare its plan
with the plan that was shown: when the tree, the sidecar or JIRA changed in
between, it does what the new plan says, and its output lists every write.
So `apply` runs right after its `plan`.

| Exit code | Meaning |
|-----------|---------|
| 0 | Success. A warning never changes the exit code. |
| 1 | An error or a stop. Nothing further is written. |
| 2 | A usage error. |
| 3 | The connection is not configured. The output names each missing value. |

Human output goes to stdout, diagnostics to stderr as
`error[code]: message` and `warning[code]: message`. With `--json`, stdout
carries exactly one JSON object, also on failure.

### Files

```text
hsdd/jira/config.json     the repository's JIRA site and project; committed
hsdd/jira/tickets.json    the sidecar, written by apply; committed
hsdd/scripts/jira/        the copied scripts
~/.config/hsdd/jira-credentials.json    base URL, email, token; mode 600
```

`config.json` keys: `baseUrl`, `project`, and optionally `epicType`
(default `Epic`), `storyType` (default `Story`), `linkType` (default
`Blocks`), `labels`, `contextDir`, `extraFields`. An unknown key is an
error, and so are a `project` that is not a JIRA project key and a
`contextDir` that is not a relative path inside the repository.
`extraFields` has the keys `epic` and `story`, each a map of field id to
JSON value merged into the create call of that kind of issue. A string
value equal to `{summary}` becomes the issue's summary. A field the CLI
sets itself keeps the CLI's value.

`tickets.json` holds the base URL and the project, the Epics (key, id,
summary, whether the CLI created it, description digest), the current
Epic, each phase's key, id, Epic, description digest and attachments, the
links, and at most one pending entry, under `version: 1`; a file of another
version is refused.
It is written through a temporary file and a rename.

### Connection

The connection is configured when the base URL, the project, the email and
the token are all known. Precedence for the base URL: `JIRA_BASE_URL`,
then `config.json`, then the credentials file. For the email and the token:
`JIRA_EMAIL` and `JIRA_API_TOKEN`, then the credentials file. The project
comes from `config.json` only.

Two rules keep a committed `config.json` from sending the token elsewhere:

- A base URL must be `https`, except for a loopback host. Anything else is
  refused by `login` and stops `plan` and `apply` with `base-url-invalid`.
  Its scheme and host are kept in lower case, so two spellings of one host
  are one site.
- A token from the credentials file goes only to the host it was stored
  with. Any other base URL stops with `credentials-host-mismatch`, naming
  both hosts. A token from the environment is exempt.

### `login`

`login` writes the base URL, email and token to the credentials file, then
`baseUrl` and `project` to `hsdd/jira/config.json`, keeping every other key;
a failed write of the credentials file leaves `config.json` unchanged.
Each of the first three values is its flag when one is given, otherwise the
known value. A project key must be a JIRA project key, and a key with a
dash is refused as a ticket key.

The token is never a flag. It comes from one of three places:

1. `--dialog`: a native dialog, `osascript` on macOS and `zenity` where a
   display is set. An agent uses this route, so it never prompts on a
   terminal. A closed or empty dialog writes nothing and says so. When no
   dialog can open, the error names the own-terminal route.
2. A terminal: a prompt with the input hidden, also for any of the other
   three values that is unknown.
3. `JIRA_API_TOKEN`, when there is neither a dialog nor a terminal.

Before writing anything, `login` reads `/myself` with the new values. A
rejected token writes nothing and says that JIRA rejected the credentials.
On success the output names the account's display name and each file it
wrote. The token appears only in the `Authorization` header and in the
credentials file.

### `plan` and `apply`

Both run the same steps up to the first write:

1. **Read the tree** into the phases, their state and their context files.
2. **Resolve the connection**, or exit 3.
3. **Preflight.** Read `/myself`, the project, the issue types by name, the
   link type by name, and the create metadata of each issue type the run
   will create. A type or link name the project does not offer is an error
   that lists the names it does offer. A required field with no default
   that the CLI does not set and `extraFields` does not supply is
   `error[preflight]`, naming each field and where to supply it. Metadata
   that cannot be read is the warning `preflight-fields-unknown`.
4. **Read JIRA.** Each key of the sidecar is read directly. A search on the
   label `hsdd-{root id}` in the project finds what the sidecar lacks.
5. **Reconcile** the tree, the sidecar and what JIRA holds into a list of
   actions, warnings and stops. This step is pure.
6. `plan` prints the result. `apply` runs the actions in this order: the
   Epic, the Stories in dependency order, the links, the attachments, then
   the description edits. A stop means no action runs.

Reconcile rules:

| Finding | Result |
|---------|--------|
| A labelled issue of the Story type, not in the sidecar, whose summary starts with a known `{phase-id}:` | bound to that phase, warning `adopted` naming phase and key. This is how a lost sidecar, or a crash between JIRA's answer and the sidecar write, is repaired. |
| A labelled issue of the Epic type not in the sidecar | bound as an Epic the CLI created, warning `adopted` |
| An adopted Story whose parent is not in the sidecar and carries no label | the parent is recorded as an Epic the CLI did not create, and is never edited |
| The sidecar names no current Epic after adoption | the current Epic is the parent of the adopted Story with the highest issue id, or, with no Story, the adopted Epic with the highest issue id. The `adopted` warning names it. |
| A pending entry of the sidecar (see below) that neither the sidecar's keys nor the label search accounts for | stop `create-unconfirmed`, naming the summary |
| Two tickets for one phase | stop `duplicate-tickets`, naming both |
| A sidecar key JIRA no longer has | stop `ticket-missing`. The operator restores the ticket or removes the entry. Nothing is recreated on the CLI's own judgment. |
| A sidecar phase that is no longer in the tree, or a labelled ticket that matches no phase | warning `orphan-ticket`, left alone |
| A done or dropped phase with a ticket | warning `closed-phase-ticket`, left alone |
| The sidecar's base URL or project differs from the configuration | stop `sidecar-site-mismatch` |
| `--epic KEY` that JIRA does not have, or that is not of the Epic type | stop `epic-invalid` |
| `--only` naming an id that is no phase and no node | usage error |

**The pending entry.** JIRA's search can lag a create by some seconds, so
the label search alone does not protect a rerun that follows a crash at
once. Before each create call, `apply` writes a pending entry to the
sidecar with the kind and the summary, and replaces it with the key when
JIRA answers. A run that finds a pending entry looks for an issue with that
summary and the label. Found, it is bound like any adopted ticket. Not
found, the run stops with `create-unconfirmed`: the operator checks JIRA,
then reruns after a moment or removes the entry. A create that JIRA
refused with a 4xx answer leaves no pending entry. Any other failure keeps
it, because a 5xx answer or a lost connection may follow a create that
JIRA did apply.

HTTP 429 and 503 are retried up to three times, honoring `Retry-After`,
each wait capped at 30 seconds. A call that creates something (an issue, a
link, an attachment) is retried on 429 only: a 503 may follow a create
that JIRA did apply, and a blind retry would make a second one. Any other failure of a write ends the run
with exit 1, the phase and the call named, and the sidecar holding every
key created so far.

The plan's human output lists, in order: the site and project, the Epic
(new or existing, with its summary), the Epics whose description is
rewritten, the Stories to create and to edit, the links, the attachments
with sizes, and what is skipped and why. The warnings are not part of it:
each is printed on stderr as `warning[code]: message`, before the plan.

## The skill

`skills/hsdd-jira/SKILL.md` and `commands/hsdd-jira.md`. The skill body is
short on purpose:

1. **Setup.** When `hsdd/scripts/jira/` is missing or its `VERSION` differs
   from the skill's, copy the skill's `scripts/` directory verbatim.
2. **Run what was asked.** Map the request to flags and run `plan`. The
   only mapping is the one the operator states: which Epic, which phases.
3. **Not configured (exit 3).** Ask for each value the output names as
   missing, and say what it is: the base URL is the site address up to
   `.atlassian.net`, the project is the key before the dash of a ticket,
   the email is the Atlassian account's. Tell the operator to create an API
   token and where, then run `login --dialog` with the longest timeout the
   client allows. When no dialog can open, print the own-terminal command.
   Then run `plan` again.
4. **Show the plan as printed** and ask for a go-ahead. This is a hard
   gate: `apply` runs only on the operator's explicit yes, given in this
   session after they saw this plan.
5. **Apply** with the same flags, print the output, and say which paths to
   commit (`hsdd/jira/`, inside the submodule under the profile).

The skill never asks for a token, never passes one to a command, never
reads the credentials file, never edits `tickets.json`, and never changes a
spec to make a run pass. When a token appears in the chat anyway, it is not
repeated: the operator is told to revoke it. Every stop the CLI reports is
shown to the operator with the CLI's own message, and the skill waits.

## Module layout

```text
skills/hsdd-jira/scripts/
  jira.mjs            argument parsing, command dispatch, exit codes
  VERSION
  md.mjs              vendored, byte-identical to hsdd-summary's
  extract-plan.mjs    vendored, byte-identical to hsdd-summary's
  lib/tree.mjs        shell: the tree as phases, states and context files
  lib/desired.mjs     pure: the Epic, Stories, links and attachments wanted
  lib/adf.mjs         pure: description text to Atlassian Document Format
  lib/reconcile.mjs   pure: wanted + sidecar + JIRA snapshot -> actions
  lib/execute.mjs     shell: runs actions, saves the sidecar after each
  lib/client.mjs      shell: fetch, auth header, retry
  lib/store.mjs       shell: config, sidecar and credentials files
  lib/dialog.mjs      shell: the token dialog
  lib/render.mjs      pure: the plan and the result as text and as JSON
```

An action is a tagged object: `create-epic`, `create-story`, `edit-story`,
`edit-epic`, `link`, `attach`. The file names are a proposal. The split
between pure and shell modules is not.

## Tests

- **Pure modules** are tested with data: reconcile rules one by one, the
  description for each field combination, the Markdown subset, the Epic
  flags, `--only`, the attachment choice and its naming.
- **The shell** is tested against an in-process fake JIRA on `node:http` at
  a loopback address: a full `plan` and `apply`, a second `apply` that
  writes nothing, an `apply` interrupted after the n-th call and resumed,
  an `apply` after the sidecar is deleted, a 429 with `Retry-After`, the
  preflight errors, both token rules, exit 3 with each value missing.
- **Text tests** hold the skill's fixed sentences, the vendor copy, the
  README's count of fourteen skills, and the hard gate.
- **A live suite** runs the round trip against a real JIRA Cloud project.
  It is skipped unless `HSDD_TEST_JIRA_PROJECT` is set, takes the rest of
  the connection the way the CLI does (the environment, then the stored
  credentials), and deletes every ticket it created. That cleanup is the only DELETE in the repository and lives in
  the test file. It also runs `apply` twice and after a deleted sidecar,
  and asserts the direction of one Blocks link.

The owner has a test project on JIRA Cloud for this build. He enters its
token through `login --dialog`, so the token reaches neither the chat nor
the builder, and that login is the first live test. The order of the build
follows from it: the client and `login` come first, then a live probe of
the endpoints and of the link direction, then the fake, written from what
the probe showed. The live suite runs again at the end, and its result is
recorded with the release. A difference a live run shows is fixed in the
client and in the fake together. One project is enough: a project whose
Epic type needs a field the CLI does not set is covered by the preflight
and `extraFields`, and both have tests on the fake.

## Release

`spec/hsdd-spec-v0_18.md` (a delta specification), the changelog entry, the
README (fourteen skills, the table row), a user's guide section with the
setup, the first publish, a later campaign and the upgrade from 0.17.0, and
the interactive guide where it lists skills. Existing tests that hold the
count at thirteen are updated to fourteen.

## Left to the builder

- The exact JIRA Cloud endpoints, checked against Atlassian's current
  documentation before coding: the JQL search endpoint in particular has
  been replaced once, and the create-metadata endpoints are per issue type.
- Which end of an issue link carries the blocker. Atlassian's documentation
  is not clear on it. The author's information is that JIRA Cloud shows
  "blocks" on the issue sent as `inwardIssue`, so that on the blocker's
  ticket the blocked issue reads back under `outwardIssue`. The fake starts
  from that, and the live suite asserts it.
- Whether Node's `fetch` honors proxy variables on the supported versions,
  and what the guide tells an operator behind a proxy.
- How the three small readers (signed verification doc, dropped status,
  coding method) are shared with or copied from `hsdd-seal`'s scanner, as
  long as a test holds them to the same answers on the same fixtures.
- The JSON shapes of `--json`, and the wording of every message.

## The author's calls, not the owner's rulings

The owner ruled: a Node CLI, a thin skill that helps only with setup, one
Epic by default with any other grouping stated in the prompt, ready phases
only, the implementation context attached only when it exists.

Everything else here is the author's call, for the owner to correct:
`plan` needs the connection (no offline mode); `login` checks the token
against `/myself`; the token is never a flag; the Epic flags and the
current-Epic rule; `--only`; unparsed items warn and never stop; the
generic phase context as the fallback attachment; a recorded attachment is
never withdrawn; the file locations under `hsdd/jira/` and `~/.config/hsdd/`;
exit code 3; JIRA Cloud only; a retro phase gets no ticket; Epics carry the
labels and are adopted like Stories; a new Epic is identified by its
summary; the pending entry and the `create-unconfirmed` stop.
