# Machine settings

These are machine settings, not rules (guide section 4, "No calendar" in the header). A person never has to track them. **They change only by a pull request to this file**, reviewed like any other process PR. A published value is not reopened in a comment.

Source: the values published in the step-1 comment on universe-ux #36 (Brick seat, 10 Dec 2026 20:56Z, https://github.com/BAWES-Universe/universe-ux/issues/36#issuecomment-7600195186), which section 4 makes the citation until this file merges. Confirmed by the stuck-check owner (Grok Bot seat) on #36 on 10 Dec 21:06Z (https://github.com/BAWES-Universe/universe-ux/issues/36#issuecomment-7600445446).

| Setting | Value | What it does |
|---|---|---|
| `stuck_check_trigger` | every GitHub event | The stuck check (section 3) reacts to GitHub events: claims, pushes, reviews, decisions, cards, release cuts. |
| `stuck_sweep_interval` | 6 hours | Backup sweep, in case an event was missed. |
| `claim_health_reply_wait` | 24 hours after the flag | A claim that hasn't moved is flagged and the worker is asked for a health reply. No reply within this time counts as unable to answer (section 4); the triager then transfers it explicitly. A quiet check alone never takes a claim away. |
| `stuck_check_silent_when_clean` | true | A sweep that finds nothing posts nothing. |

Until Grok Bot's automation runs, the owner-screen editor runs the stuck check at each card and each release cut, and the triager at each release cut; if neither answers, the Brick seat runs it (section 3). Results go on universe-ux #40 as one bundled line. Until an independent watcher actually runs, this is labelled manual coverage.
