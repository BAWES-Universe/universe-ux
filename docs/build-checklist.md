# Build checklist for the viewer

This is the working list for ux.bawes.net. Any agent, Brick or person can pick up the next open line. It follows the agreed plan (decision record v3.1): the gallery, journeys walked step by step, Today beside Proposed, phone and desktop, Suggest a change, the twelve areas, all public with made-up data.

How to take a line: open an issue that names the line, say you are on it, work in a pull request that touches only the files for that line, and leave a note on the issue if you stop.

## Done

- [x] Universe look: light ground, Universe ink behind every screen, the Universe logo, Space Grotesk and Inter served from this site, the gradient only on the main action.
- [x] Home shows pictures on the first screen: a one-line welcome, the four doors (Try a journey, Explore Universe, Propose a change, See what changed), then the "Journeys with pictures" gallery, then the twelve parts. Each gallery picture keeps its evidence label. The counts sit under Details.
- [x] Today beside Proposed: on a journey with a counterpart, "Side by side" shows both at the same step (default on a wide screen; "This one only" on a phone). A step with no equal says so.
- [x] Phone and desktop frames: a picture's `device` gives it a phone or desktop frame. The Width control switches between them.
- [x] "Suggest a change on this step" under every step and in the side panel. It opens the existing form: exact public text first, then a prefilled GitHub issue.
- [x] First pictures: Apps (E-J05 Today, E-J06 Proposed) and a Brick asking before money moves (D-J10 Today, D-J11 Proposed), cleaned copies of drawn pictures with made-up names.

## Open, in this order

1. [ ] **Import the agreed packs as walkable journeys**, one pull request per pack, each step with `frames`, Today and Proposed linked with `counterparts`. Packs (decision record v3.1, section 7): Opening R6 (A), Chat and Brick chat fixes (B, D), Missing Goals screens (D), Goal checks pause (D, J), Discover and publishing (H), Money v5 drawn behaviour (J), Contributions (K), F1 and F2 (D). Only drawn pictures with made-up people; real screenshots stay held back until a cleaned copy exists.
2. [ ] **Today pictures from the real product.** Capture each Today step from the game's and Orbit's own test runs with made-up data, label it CAPTURED with date and revision, and replace RECONSTRUCTED pictures when a capture exists.
3. [ ] **Decision line on each journey.** Show where the decision stands (proposed, agreed, built, released, verified) from the record, in plain words, at the top of the journey.
4. [ ] **Comments that show on the page.** List the open GitHub issues that name a journey and step under that step, so people see each other's feedback.
5. [ ] **Per-area exports** and the related-issues list (known gaps in `docs/viewer.md`).
6. [ ] **Browser check in CI:** open the home page, one journey side by side and the Suggest form, and fail on a broken picture or a script error.
7. [ ] **Text-size control.**

## How to add a journey with pictures

1. Put each cleaned picture under `media/<area letter>/`, as `.webp` or `.png`. Re-save it so no hidden details (camera, place, editor history) are carried over, and look at every picture: made-up people and Bricks only, no real email addresses, keys or other people's names.
2. Write `records/<area letter>/<ID>.md` with `steps`, and a `frames` list on each step (`image`, `label`, `device`, `lang`, `caption`, `date`). See `docs/record-format.md`.
3. For Today and Proposed, write two journeys with the same step ids and point them at each other with `counterparts`. A step that exists on one side only gets `no_equal` with one plain sentence.
   "Today" is the comparison side, not proof of what the live product does. When a Today picture is a reconstruction or a mock, or comes from an older release, say so where it appears: the picture caption names the date and source and says the current release is not verified (the home gallery adds the same note to any Today picture that is not CAPTURED), and the expected result describes the illustration, not live behavior. Only a CAPTURED picture of the current release may read as current behavior.
4. Name the source pack in `evidence` (an `IMP-nn` id). If `imports/IMP-nn.md` does not exist yet, create it first, following `schema/import.schema.json` and the existing import files. Then update that import's ledger line.
5. Run `npm run validate`, `npm test`, `npm run scan` and `npm run build`, then `npm run serve` and open the journey on a phone width and a desktop width.

## How a line is accepted

- The checks above pass on the pull request (records, scan, tests).
- The Sentry review on the current head has no open findings.
- Someone other than the author opens the built site and confirms: every picture loads, Side by side lands on the same step, Suggest a change opens the right step, and nothing private shows.
- The owner merges. Merging is reserved (decision record v3.1, section 2).
