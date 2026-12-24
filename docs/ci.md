# The checks, and what they do not do

Everything a pull request adds is treated as **untrusted**, whoever wrote it, members included. A "safe" label proves nothing.

## What runs

| Workflow | Job | What it does |
|---|---|---|
| `scan.yml` | scan | Reads every new file and **every earlier version of every file in the pull request's history**, every commit message and author line, every file name, the pull request title, description and branch name, links, pictures and their hidden details. **Blocks** secrets (in files, commit messages, author names, file names and the pull request text), private keys, tokens in links, personal email addresses in files, forbidden file kinds and hidden picture data. **Warns** (does not block) on a personal-looking email in a commit author or committer line, phone numbers, server addresses and local paths. It runs again when the pull request is opened, pushed to, reopened or when its title or description is edited, and on every push to `main`. |
| `scan.yml` | scan | **Self-test.** Plants a fake API key in a throwaway repository, expects the scan to block it, expects it to still block after the file is deleted (the history holds it), and expects a pass once the key was never in the history. If the scan ever stops catching it, this fails. |
| `scan.yml` | scan | Link check: relative links, images and `#anchors` always block (a link such as `#123`, only digits after the `#`, is read as an issue number and its heading is not checked; a link that leads out of the repository through a symbolic link blocks); external links block only on 404 or 410 and only for Markdown files the pull request added, changed or renamed. Files under `generated/` and `dist/` and symbolic links are not checked, and `--only` cannot bring them back. An external check never reaches a private or special address (IPv4 or IPv6), looks the name up itself and connects to that exact answer, and checks every redirect before following it; a redirect to a private or non-https address is reported as not confirmed. |
| `scan.yml` | tests | Unit tests for the scan and the link check. **This job runs the pull request's own test files and the modules they import**, so it is the one place pull request code runs. It has no secrets and a read-only token on a disposable machine, and it is not what judges the pull request. |
| `records.yml` | records | Arrives with the record-format pull request, not with this one: unit tests, record validation, and the generator (see `record-format.md`). |
| `records.yml` | numbering | Status board row numbers against the board being replaced (the pull request's base, the `main` a queued merge lands on when the merge queue is on, or `main` just before a push): `next_id` never goes down and a new row never takes a retired number. Its own job, so a failure elsewhere never skips it; it reads the base, the base's full git history of `status/` (every number ever issued there), and the commits the change brings in (every number they name is issued once merged), as data only. A failed push check means `main` now holds what failed: later checks compare against it, so the fix is checked against the push's predecessor, as `status/README.md` rule 1 says. It runs the validator from the change itself, so a change to `tools/validate.mjs`, `tools/lib/rules.mjs` or `records.yml` is a change to the check: its green result is not independent proof, and the reviewer reads those files as the control they are. `CODEOWNERS` names the owner for the validator, everything it imports (`tools/lib/`, `site/status-lib.mjs`), `schema/status.schema.json` and its tests, so with "Require review from Code Owners" on for `main` such a change cannot merge without the owner's review; that review, not the green check, is the approval for the check's own logic. |
| `records.yml` | artifacts | Keeps the generated files and the built viewer as run artifacts, built again from the same commit, only when `records` passed and `numbering` passed (or had nothing to compare with, on the first push to a new `main`). A board the numbering check refused is never packaged. The hosted site is not built from these artifacts: Cloudflare Pages builds `main` itself, so after a refused push the site shows that board until the repair in `status/README.md` rule 1 lands. |

## How it is kept safe

- GitHub's own disposable machines. **Never a self-hosted runner**: GitHub's guidance is that they "should almost never be used for public repositories".
- `pull_request` only, never `pull_request_target`. A fork's code gets no write token and no secret.
- Read-only token (`contents: read`). No secrets are used. Nothing is deployed. Nothing is written back.
- In the `scan` job, the scanner and the link checker that judge a pull request come from the **base branch**, not from the pull request. A pull request that edits the checks is judged by the old checks, and the log says it changed them (the notice covers the workflow, the scanner, the link check, the self-test, the exceptions file, CODEOWNERS and their tests). That job only reads the pull request's files with git, never runs them. **One exception, once:** while the base branch has no scanner yet (the very first pull request that adds it), the job uses the pull request's own copy, and the log says so. That first pull request must be reviewed by a person as if no check had run.
- `.uxscan.json` (the reviewed exceptions) is also read from the base branch. To let one false positive through, open a separate small pull request that adds one entry (the fingerprint is printed in the log, never the match) with a reason; once that is merged, rebase.
- Actions are pinned to a commit, not a tag.
- The log never prints a full match, and never prints a file name that looks like it holds a secret (a public run's log is public). It prints the rule, the place, the first four characters, the length and a fingerprint.
- Running a *preview* of a pull request is never done here. A preview needs an approved exact commit, an isolated place and made-up services: a separate step.

## If the scan blocks you

1. If it is a real credential: **revoke it first.** Then remove it from the history: squash or rewrite your commits so it was never in them. Deleting the file in a new commit is not enough, and the scan says so.
2. If it is a hidden detail in a picture: export the picture again without metadata (a screenshot tool that makes a fresh PNG, or `exiftool -all=`), then recommit. Because every earlier version is scanned too, replacing the picture in a new commit is **not enough**: squash or rewrite your commits so the old picture is not in the history.
3. If it is a false positive: say so in the pull request. Do not rewrite the pattern to pass.

## What the checks do not do

Say this out loud, because a green check is easy to over-trust.

- **They do not read the pixels of a picture.** A screenshot that shows a key, a real name or a real chat on screen is not caught. **Look at every picture before you commit it.** (Reading text out of pictures needs an extra tool; not added.)
- **They cannot recognise the details of an unfixed security problem written in plain words.** Those go to private reporting (`SECURITY.md`), never into a pull request.
- A key in a format the rules do not know, with no secret-looking name next to it, can pass. The rules cover the common providers and any long random value next to a name like `key`, `secret`, `token` or `password`.
- Personal data is checked for email addresses only (and warned for phone numbers). A real person's name or story in plain text is a human call.
- Archives, PDFs and programs are refused, because their content cannot be read here. Pictures, short videos (MP4 and MOV only; WebM is not accepted) and fonts are accepted and read piece by piece.
- Setting a rule that a check must pass before merge is a repository setting. It is not something a pull request can switch on.

## Run it yourself

```
node tools/scan.mjs --all                           # every commit reachable from HEAD that this checkout holds (fetch full history first; a shallow clone or another branch is not covered)
node tools/scan.mjs --base <sha> --head <sha>       # one pull request's commits
node tools/scan-selftest.mjs                        # the deliberate test
node tools/check-links.mjs [--external]
node --test tests/scan-*.test.mjs tests/links.test.mjs
```
