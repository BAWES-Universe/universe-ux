# The checks, and what they do not do

Everything a pull request adds is treated as **untrusted**, whoever wrote it, members included. A "safe" label proves nothing.

## What runs

| Workflow | Job | What it does |
|---|---|---|
| `scan.yml` | scan | Reads every new file and **every earlier version of every file in the pull request's history**, every commit message and author line, every file name, the pull request title, description and branch name, links, pictures and their hidden details. **Blocks** secrets, private keys, tokens in links, personal email addresses, forbidden file kinds and hidden picture data. Warns on phone numbers, server addresses and local paths. |
| `scan.yml` | scan | **Self-test.** Plants a fake API key in a throwaway repository, expects the scan to block it, expects it to still block after the file is deleted (the history holds it), and expects a pass once the key was never in the history. If the scan ever stops catching it, this fails. |
| `scan.yml` | scan | Link check: relative links, images and `#anchors` always block; external links block only on 404 or 410 and only for files the pull request changed. |
| `scan.yml` | tests | Unit tests for the scan and the link check. |
| `records.yml` | records | Unit tests, record validation, and the generator (see `record-format.md`). |

## How it is kept safe

- GitHub's own disposable machines. **Never a self-hosted runner**: GitHub's guidance is that they "should almost never be used for public repositories".
- `pull_request` only, never `pull_request_target`. A fork's code gets no write token and no secret.
- Read-only token (`contents: read`). No secrets are used. Nothing is deployed. Nothing is written back.
- The scanner and the link checker that judge a pull request come from the **base branch**, not from the pull request. A pull request that edits the checks is judged by the old checks, and the log says it changed them. The pull request's own files are only read by git, never run.
- `.uxscan.json` (the reviewed exceptions) is also read from the base branch. To let one false positive through, open a separate small pull request that adds one entry (the fingerprint is printed in the log, never the match) with a reason; once that is merged, rebase.
- Actions are pinned to a commit, not a tag.
- The log never prints a full match (a public run's log is public). It prints the rule, the place, the first four characters, the length and a fingerprint.
- Running a *preview* of a pull request is never done here. A preview needs an approved exact commit, an isolated place and made-up services: a separate step.

## If the scan blocks you

1. If it is a real credential: **revoke it first.** Then remove it from the history: squash or rewrite your commits so it was never in them. Deleting the file in a new commit is not enough, and the scan says so.
2. If it is a hidden detail in a picture: export the picture again without metadata (a screenshot tool that makes a fresh PNG, or `exiftool -all=`), then recommit.
3. If it is a false positive: say so in the pull request. Do not rewrite the pattern to pass.

## What the checks do not do

Say this out loud, because a green check is easy to over-trust.

- **They do not read the pixels of a picture.** A screenshot that shows a key, a real name or a real chat on screen is not caught. **Look at every picture before you commit it.** (Reading text out of pictures needs an extra tool; not added.)
- **They cannot recognise the details of an unfixed security problem written in plain words.** Those go to private reporting (`SECURITY.md`), never into a pull request.
- A key in a format the rules do not know, with no secret-looking name next to it, can pass. The rules cover the common providers and any long random value next to a name like `key`, `secret`, `token` or `password`.
- Personal data is checked for email addresses only (and warned for phone numbers). A real person's name or story in plain text is a human call.
- Archives, PDFs and programs are refused, because their content cannot be read here. Pictures, short videos and fonts are accepted and read piece by piece.
- Setting a rule that a check must pass before merge is a repository setting. It is not something a pull request can switch on.

## Run it yourself

```
node tools/scan.mjs --all                           # the whole history
node tools/scan.mjs --base <sha> --head <sha>       # one pull request's commits
node tools/scan-selftest.mjs                        # the deliberate test
node tools/check-links.mjs [--external]
node --test tests/scan-*.test.mjs tests/links.test.mjs
```
