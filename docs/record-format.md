# Record format

Every journey, surface, state and transition is one file. The viewer, the index, the coverage counts and the one markdown export are **generated** from these files. Never edit a generated file, and never type a count.

```
records/<letter a-l>/_area.md      area seats and what the area must include
records/<letter a-l>/<ID>.md       one journey, surface, state or transition
queue/Q-nn.md                      one queue item
imports/IMP-nn.md                  one import ledger entry per pack
status/<section>.md                one status board section (see status/README.md)
media/                             cleaned pictures only (see "Pictures")
schema/                            the rules each file is checked against
```

A file is **front matter** between two `---` lines (a small, strict YAML subset), then free prose. The prose is kept and shown as written.

## Ids

`<area letter>-<kind code><number>`: `A-J01` journey, `A-S01` surface, `A-ST01` state, `A-TR01` transition. The id is the file name, and the letter is the folder. Ids are permanent: a renamed thing keeps its id.

## Keys

| Key | Needed | Meaning |
|---|---|---|
| `id`, `kind`, `area`, `title`, `status` | yes | `kind` is journey, surface, state or transition |
| `maturity` | journeys | Today, Proposed, Candidate, Superseded or Unreviewed |
| `class` | no | Fact, Polish, Ordinary or High impact. When unsure, the higher one. (On a queue item `class` is free text, so a note such as "Ordinary (High impact if any way in is removed)" fits) |
| `driver`, `acknowledges` | no | The seat that drives it, in words (for example `Owner A (seat open)`), and the area letters that acknowledge their part |
| `flags` | no | Missing, Stale, Approved exception, Unclassified |
| `evidence` | to claim a status above Discovered | list of `{label, source, date, revision, public}` |
| `checks` | to claim Checked | list of `{id, result, date, revisions}` |
| `public` | no | `no` keeps the whole record out of the published site and its data. A public record may not point at it (the build stops). Default: public |
| `required_checks` | no | The ids of the checks this record needs before it can be Checked. Every one must be in `checks` with the result `first pass`. When absent, every listed check is required |
| `reserved_authority`, `epic`, `queue` | no | An existing authority that still applies, in words; an epic tag E1 to E13 or `none`; queue ids |
| `summary`, `reach` | no | One paragraph; how to get to it (part of what Discovered means) |
| `unknowns` | no | List of `{text, issue}`: identified gaps, counted per area |
| `counterparts` | no | Journeys only: the same journey at another maturity, so the viewer can switch Today / Proposed / Candidate at the same point |
| `surface` | states | The id of the state's surface |
| `from`, `to` | transitions | The ids of the states it moves between |
| `steps` | journeys, for the viewer | See below |

Unknown keys are warned about, not rejected. A typo in a *known* key's value is an error and names what was allowed.

## A status needs evidence behind it

Missing evidence never passes. `npm run validate` refuses a status that is not backed.

| Status | Needs |
|---|---|
| Discovered | A permanent name (the id) and the area's owner. For a surface, state or transition, `reach` (a way to get there) is expected and its absence is a warning; a journey is its own path, so it needs none |
| Observed | An evidence entry labelled CAPTURED with a date: a dated, untouched picture of the real product |
| Interactive | An evidence entry labelled BUILT RENDER with a date: the real part rendered with made-up data. Not proof of a journey |
| Checked | **Every** required check has the result `first pass`, with `revisions` pinning the platform, the game or Orbit, and the browser. One pass is not enough while another required check failed, was skipped, is not run, passed only on retry, or is missing: the error names each group separately. A check that is not in `required_checks` may fail without blocking |
| Verified live | An evidence entry with `live: true`, the deployed `version` and a `date` |

Evidence labels: CAPTURED, BUILT RENDER, RECONSTRUCTED, MOCK. They stay visible everywhere. A cleaned-up capture says `cleaned_copy: true`. A picture that is held back until a cleaned copy exists uses an import id as its `source` and `public: no`.

Check results are never flattened: first pass, passed on retry, failed, skipped, known gap, manual, not run.

## Steps (for the journey viewer)

```yaml
steps:
  - id: tap-link            # names the same point in Today, Proposed and Candidate
    title: Tap the link
    text: What the person does.
    expected: What should happen.
    allowed_actions: [Go back, Reset]
    items: [A-S01, A-TR01]  # surfaces, states, transitions shown at this step
    moved_to: other-step    # where it went in a counterpart; or no_equal: why there is none
    frames:                 # optional pictures, each a cleaned file under media/
      - image: media/a-j01-tap-link-phone-en.png
        label: CAPTURED
        device: phone       # small-phone, phone, phone-landscape, tablet, narrow-pane, desktop, wide
        lang: en
        role: guest         # optional: role, state, network (normal, slow, offline)
```

The viewer's Width, Picture language, Role, State and Network controls come from the values the frames carry. Where a step has no picture in the chosen language, the page says so and names the language it shows instead; the choice stays for the next step. Where a step has no equal in the other maturity, the page says what moved.

## Pictures

The site is built from an allowlist: only pictures that an included record, queue item or import names are copied, and the finished build is checked against the exact list of files it should hold and for the ids of withheld records. An orphan file in `media/` is never published.

Only cleaned copies go under `media/`. A scan of pictures and their hidden details is added in a separate change. Until it is merged, nothing checks hidden metadata: inspect and strip it by hand. Pixels are never read: look at every picture before it is committed.

## Commands

```
npm run validate     check every record
npm run generate     build generated/ (index.json, coverage.json, records.json, export.md)
npm run build        build the viewer into dist/ (see docs/viewer.md)
npm test             unit tests
```

`generated/` is never committed. Each run builds it fresh from the records.
