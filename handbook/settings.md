# Machine settings

Machine settings, not rules. They change by pull request to this file, never by a person tracking them.

| Setting | Value | What it does |
|---|---|---|
| `stuck_check_backup_sweep` | every 6 hours | Backup sweep by the stuck check; the main trigger is every GitHub event |
| `stuck_check_silent_sweep` | posts nothing | A sweep that finds nothing posts nothing |
| `claim_health_reply_wait` | 24 hours | After a claim is flagged, silence for this long counts as unable to answer |

Values as published in the step-1 comment on universe-ux #36, which is the citation until this file merges (guide revision 3, §4 and §11 step 1).

This file is a write-access test from the Brick seat, written on branch `brick-seat/write-access-test`. It is not a PR and not a claim on step 2.
