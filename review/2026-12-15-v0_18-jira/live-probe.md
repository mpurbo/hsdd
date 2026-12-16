# hsdd-jira v0.18.0: first run against a real JIRA Cloud project

- **Date:** 2026-12-16
- **Code:** branch `feat/v0.18.0-jira` at `3777bdf`, scripts installed to `hsdd/scripts/jira/` by a verbatim copy
- **Site:** the owner's JIRA Cloud site and test project. Their names and the ticket keys are left out of this report.
- **Node:** 22.23.5, macOS
- **Run by:** the agent, with the owner typing the API token into the dialog of `login --dialog`

## The tree

A scratch copy, outside the repository, of `docs/tutorial/meeting-rooms/template` (`hsdd/` and `hsdd-context/` only).
Every phase of that tree is signed off, so three verification documents were removed to reopen the phases of the
phone-number request: `simple-login.backend.3`, `simple-login.web.4` and `simple-login.integration.2`. This is the
state right after `hsdd-phase-plan`. The coding method of the tree is `superpowers`, so the context files come from
`hsdd-context/superpowers/`.

## What ran, and the result

| Step | Result |
|---|---|
| `plan` before any login | `error[not-configured]`, exit code 3, the four missing values named |
| `login --dialog --base-url … --project … --email …` | the dialog opened, JIRA accepted the token on `/myself`, the credentials file was written with mode 600, `hsdd/jira/config.json` holds the base URL and the project only |
| `plan` | one new Epic "Simple Login", three Stories to create, two links, three attachments, six phases skipped as done; nothing written |
| `apply` | the Epic, the three Stories, the two Blocks links and the three attachments were created; the sidecar was written; `pending` is null |
| `plan`, then `apply` again | "nothing to publish" both times; the sidecar is unchanged |
| `plan` with the sidecar moved away | the Epic and the three Stories were found by their labels; nothing to publish |
| one phase renamed, `plan`, `apply` | two Stories edited (the renamed one and the one that names it as a dependency) and the Epic description rewritten |
| the name restored, `apply` | the same three edits back; the sidecar equals the one after the first `apply` |
| `HSDD_TEST_JIRA_PROJECT=… node --test test/jira-live.test.mjs` | the live scenario passed in 13 seconds: plan, apply, parents, the link, one attachment, a second apply without a write, the label search, and a sidecar rebuilt with the same keys after it was deleted. The cleanup did not work: JIRA answered 403 to each DELETE, so the four tickets of the suite stay until the owner removes them |

No output of any step showed the token or the credential.

## What a read of the tickets confirmed

The four tickets were read back with `GET /rest/api/3/issue/{key}`.

- **Link direction.** Each blocking Story reads `blocks` the dependent Story, and the dependent Story reads
  `is blocked by` both. The direction that the code took from the documentation is right.
- **Parent.** Each Story has the Epic as its `parent`. `parent: { key }` on create is accepted.
- **Labels.** `hsdd` and `hsdd-simple-login` are on the Epic and on each Story.
- **Attachments.** One file on each Story, with the name `{phase id}.{eight characters of the digest}.md` and the
  exact size of the context file.
- **Description.** JIRA accepted the document on create and on edit: level 3 headings, paragraphs and bullet lists.
- **Issue types and link type.** Epic, Story and Blocks exist under those names in this project, and no field
  beyond the ones the CLI sends is required.
- **Create and edit answers.** Create answered with a key and an id, and edit answered without a body, as the
  client expects.
- **Search.** `POST /rest/api/3/search/jql` by label found all four tickets a few minutes after they were created.
  In the live suite the search returned every created key within its first polls, seconds after the creates.

## Findings

1. **A false `unparsed` warning.** Each run printed `warning[unparsed]` twice: the `### Decisions` section that
   follows the phases in two node specs is taken for a phase section that could not be read, and the message ends
   with "phase not published". No phase is lost. The tutorial trees all carry such a section, so an operator meets
   this warning on a first run.
2. **Attachment media type.** JIRA stores each context file as `application/octet-stream`, because the upload
   names no media type. The file downloads correctly. A `text/markdown` type would let JIRA show it as text.

## Not covered by this run

- An `apply` interrupted after the Epic and run again at once, which is the case the pending entry exists for.
- The cleanup of the live suite. The token of this run may not delete issues through the API, although the
  account may delete them in the browser. The suite reports each ticket it could not delete and does not fail.
- `login` typed into a real terminal, without the dialog.
- A 429 answer, a description over the size limit, a summary of 255 characters, a site in another display language.
- The walkthrough of the skill text by an agent that has only the skill.

## Addendum: after the fixes

The two findings were fixed after this run, with other small fixes, in the commits that follow `3777bdf`.

- **Finding 1, confirmed on the real site.** The fixed scripts were installed in the same scratch tree and one
  read-only `plan` ran against the same project. It printed no `unparsed` warning and ended with
  "nothing to publish". It wrote nothing.
- **Finding 2 and the other fixes ran against the fake only.** No upload was made with the fixed scripts, so the
  `text/markdown` type of an attachment and the longer upload timeout are not confirmed on a real site.
