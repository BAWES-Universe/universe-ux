# The shared queue

One queue for the whole fleet. Each item is one file, `queue/Q-nn.md`, with the fields from the decision record (section 6): type, area, driver, affected areas, class, expected impact, observed changes, checks outstanding, evidence, seats and votes, four separate flags, reserved authority and next action.

Day one is true to the facts: **nothing has run, so every item is Unverified.** Observed changes stay empty until something runs.

These files become this repository's Issues once the records are reviewed, so there is never a second copy. After that, the Issue is the item and this folder is generated from it.

## Classes (the only consensus rule)

| Class | Needs |
|---|---|
| Fact | One independent verification, with source and date |
| Faithful reversible polish | The editor and one independent reviewer agree |
| Ordinary | The editor, the lead reviewer and one more reviewer in a different role agree |
| High impact (money, permissions, privacy, who sees or hears what, a default, removing something) | The ordinary seats plus a fourth independent domain reviewer. All agree |

The highest class that applies wins. No author reviews their own change. Votes are explicit, written and on the same revision.
