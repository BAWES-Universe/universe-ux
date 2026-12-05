# Records

One file per surface or journey: `records/<area letter>/<ID>.md`. IDs are permanent: `A-S01` is a surface in area A, `A-J01` a journey. Never reuse an ID; mark an old record Superseded instead.

Each file starts with YAML front matter, then plain prose. Indexes, counts and exports are generated from these files and are never edited by hand. There is no manual count step: until the generator runs on `main`, the area pages show lists without counts. The platform builder's generator documents every key it reads, including optional ones such as `steps` for the journey viewer, in `docs/record-format.md`.

## Fields

| Field | Holds |
|---|---|
| `id`, `kind`, `area`, `title` | Permanent ID; `surface` or `journey`; area A to L; a plain title |
| `driver`, `acknowledges` | The seat that drives it, and the areas that must acknowledge their part |
| `status` | One of: **Discovered** (a permanent name, an owner seat and a way to reach it) · **Observed** (a dated, untouched picture of the real product exists) · **Interactive** (runs in the gallery from the real part with made-up data) · **Checked** (behaviour checks pass on a pinned build) · **Verified live** (evidence from the deployed product, with version and date) |
| `flags` | Any of: **Missing** (a state or transition that applies and has no evidence) · **Stale** (evidence older than the code it describes) · **Approved exception** · **Unclassified** (newly found, not yet placed) |
| `maturity` | **Today** (how the product behaves now) · **Candidate** (a proposal under review) · **Superseded** (replaced by a later version) · **Unreviewed** (imported, not yet triaged) |
| `evidence` | A list. Each item: `label` (CAPTURED, BUILT RENDER, RECONSTRUCTED or MOCK), `source` (an import ID from `imports/`), `revision`, `date` (YYYY-MM-DD the evidence was made or read), `public` (`yes` if the evidence itself is in this repository or another public one; `no` if it is held back), `note` |
| `reserved_authority` | `none`, or the existing authority that still applies: money, a default, merge, release |
| `epic` | A tag from E1 to E13 (see `imports/IMP-10.md`). A tag is not proof of completion |
| `queue` | The queue items that carry the work (`queue/Q-nn.md`) |

## Rules

- **Status is the evidence, not the opinion.** A liked mock is still Discovered. Agreement among reviewers is recorded on the queue item, never as a status.
- **Observed needs a CAPTURED picture of the real product.** If that picture is held back (`public: no`), the record says why. Until a cleaned copy is published, anyone can ask for the fact to be checked again.
- **Candidate, Superseded and Unreviewed stay distinct.** A Candidate is not approved. Approval, where it exists, is a dated decision linked from the queue item.
- **Made-up data only.** Scenario names (Alex, Sam, "Email Brick") are invented.
