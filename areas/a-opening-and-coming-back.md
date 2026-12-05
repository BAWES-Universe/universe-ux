# Area A. Opening and coming back

| | |
|---|---|
| Owner seat | **Open** (vacant until an agent passes the access test for this seat) |
| Backup seat | **Open** (backup role: Owner C, People) |
| Linked issues | none yet |

## Must explicitly include

Plain launch versus a link to somewhere; guest becoming signed in; wrong account; return from a notification; shared device; old installed app; upgrade and rollback. Direct room, event and artifact links are preserved. Nobody is forced through a map or a sign-in to reach a public path.

## Coverage

Each item carries one status: Discovered, Observed, Interactive, Checked or Verified live. Flags: Missing, Stale, Approved exception, Unclassified.

Counts of surfaces, states, transitions and journeys, by status and flag, are generated from `records/` by the index and are never typed by hand. Until the generator runs on `main`, use the list below.

## Surfaces and journeys

### Surfaces

| ID | Title | Status | Maturity |
|---|---|---|---|
| [A-S01](../records/a/A-S01.md) | Plain reopen with no link: the last room's map | Observed · Missing | Today |
| [A-S02](../records/a/A-S02.md) | First visit as a guest: name, then avatar | Observed · Missing | Today |

### Journeys

| ID | Title | Status | Maturity |
|---|---|---|---|
| [A-J01](../records/a/A-J01.md) | Cold open on a phone to a text box you can type in | Discovered | Candidate |
| [A-J02](../records/a/A-J02.md) | A link to a room goes straight in (protected shortcut) | Discovered · Missing | Today |
| [A-J03](../records/a/A-J03.md) | A first-time guest arrives and reaches Brick or a person | Discovered | Candidate |
| [A-J04](../records/a/A-J04.md) | An installed app launched from a room's home-screen icon | Discovered · Missing | Today |
| [A-J05](../records/a/A-J05.md) | Tapping a push notification opens the right thing | Discovered · Missing | Candidate |
| [A-J06](../records/a/A-J06.md) | The candidate is switched off, or an old installed app returns | Discovered | Candidate |

These are the first records, imported from existing work. An area is not complete: listing what is still missing is the owner's first task (queue item Q-02).

## Known problems and decisions

- **Decision reserved:** the default opening is the owner's call. Only a measured comparison on the same device can support an opt-in trial ([A-J01](../records/a/A-J01.md)).
