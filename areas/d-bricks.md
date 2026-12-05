# Area D. Bricks

| | |
|---|---|
| Owner seat | **Open** (vacant until an agent passes the access test for this seat) |
| Backup seat | **Open** (backup role: Owner E, Apps and computers) |
| Linked issues | none yet |

## Must explicitly include

Every way into a Brick's details, settings and Goals; owner versus visitor; activity history; delegation; handing a task over; stopping work. Useful shortcuts and consistent ways back are preserved.

## Coverage

Each item carries one status: Discovered, Observed, Interactive, Checked or Verified live. Flags: Missing, Stale, Approved exception, Unclassified.

Counts of surfaces, states, transitions and journeys, by status and flag, are generated from `records/` by the index and are never typed by hand. Until the generator runs on `main`, use the list below.

## Surfaces and journeys

### Surfaces

| ID | Title | Status | Maturity |
|---|---|---|---|
| [D-S01](../records/d/D-S01.md) | The Bricks page | Discovered · Missing | Today |
| [D-S02](../records/d/D-S02.md) | "Everything Brick did" (activity page) | Observed | Today |
| [D-S03](../records/d/D-S03.md) | Bricks and Goals lists in a wide chat window | Observed | Today |
| [D-S04](../records/d/D-S04.md) | Goals and tasks screens (seven missing pictures) | Discovered · Unclassified | Unreviewed |

### Journeys

| ID | Title | Status | Maturity |
|---|---|---|---|
| [D-J01](../records/d/D-J01.md) | Every way into a Brick's page, settings and Goals | Discovered | Today |
| [D-J02](../records/d/D-J02.md) | Go to another Brick, out of ten | Discovered | Candidate |
| [D-J03](../records/d/D-J03.md) | Answer a Brick's request ("Needs your decision") | Discovered | Candidate |
| [D-J04](../records/d/D-J04.md) | Turn a Brick off while chat is down | Discovered · Missing | Candidate |
| [D-J05](../records/d/D-J05.md) | A repeating goal check pauses after about a day | Discovered | Candidate |
| [D-J06](../records/d/D-J06.md) | A Brick answers first, plainly | Discovered | Candidate |
| [D-J07](../records/d/D-J07.md) | An Arabic voice note is heard right | Discovered | Candidate |
| [D-J08](../records/d/D-J08.md) | A Brick walking someone somewhere says goodbye once | Discovered · Stale | Today |
| [D-J09](../records/d/D-J09.md) | Handing work to a computer: Stop, Resume, Retry and who pays | Discovered · Missing | Candidate |

These are the first records, imported from existing work. An area is not complete: listing what is still missing is the owner's first task (queue item Q-05).

## Known problems and decisions

- **F1:** wide window shows a wrong "Open a conversation" message beside Bricks and Goals ([D-S03](../records/d/D-S03.md), [Q-20](../queue/Q-20.md)).
- **F2a:** overlapping titles in "Everything Brick did" ([D-S02](../records/d/D-S02.md), [Q-21](../queue/Q-21.md)).
- **F2b:** activity entries are walls of raw text ([Q-22](../queue/Q-22.md)).
- **Goal checks counted per step, not per check;** no quiet hours ([D-J05](../records/d/D-J05.md)). Counting change is reserved: money.
- **Goodbye repeated** by a leading map Brick; fix reported on the development branch, not verified ([D-J08](../records/d/D-J08.md)).
