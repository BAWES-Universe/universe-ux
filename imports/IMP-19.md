---
id: "IMP-19"
title: "Engineering know-how: local setup, CI, review bots, Orbit review lessons, release mechanics"
pack: "Claude project notes of kind engineering reference (40 notes, 29 Sep to 7 Dec 2026)"
revision: "Notes dated 29 Sep to 7 Dec 2026; read and rewritten on 15 Dec 2026"
maturity: "Reference facts and lessons from single notes. None is a decision or a proposal."
authority: "None needed for facts. Rules written as rules are owner directions already recorded elsewhere (see handbook/owner-directions.md); the engineering files say where the guide wins."
built: "Not applicable. PR numbers named in the files are quoted from the notes; this export did not re-read them on GitHub."
disposition: "Exported 15 Dec 2026 as handbook/engineering/ (index.md and five topic files), label `imported from Claude notes` (universe-ux #76, item P7, batch 5)."
records: "handbook/engineering/index.md, local-setup.md, ci-and-review-bots.md, orbit-review-lessons.md, branches-and-release.md, game-notes.md"
scanned: "2026-12-15"
carried_open: "Each fact is single source and may be out of date; every file says so at the top. The harness scripts, render kits and style kit live only in the Claude project folder and are not public yet (batch 6)."
withheld:
  - "Session ids, Claude-side artifact links, project-folder paths."
  - "Account, project and organisation identifiers, server addresses, any key or token value, trial minutes and throwaway project names."
  - "Never-agreed proposals (CodeRabbit learnings idea for Bricks) and mock notes (voice setup, style kit): backlog and batch 6."
  - "Security notes (private until fixed) and access notes (summary only)."
  - "Network, proxy, token and build-credential mechanics of the Claude working environment (removed after the gpt. read of 15 December; recipes are labelled historical)."
---

# IMP-19 · Engineering know-how

**Pack (private notes):** 40 working notes of kind engineering reference.
**Revision:** written 29 Sep to 7 Dec 2026, exported 15 Dec 2026.

Four separate facts, as the decision record requires:

- **Maturity:** reference facts and lessons, each from one note. Not decisions.
- **Authority:** none needed for facts. Where a file states a rule, the guide and the owner directions already cover it, and the file says the guide wins.
- **Built / released / verified:** not applicable. PR numbers are quoted from the notes and were not re-read on GitHub in this export.
- **Carried open:** every fact may have aged. Scripts and harnesses behind these notes are in the private folder and not public yet.

**Disposition:** `handbook/engineering/` (index plus five topic files), label `imported from Claude notes`.

**Withheld, and why:** identifiers, addresses and token values (access details); never-agreed proposals (they live in the backlog export); mock notes (batch 6); security and access notes.
