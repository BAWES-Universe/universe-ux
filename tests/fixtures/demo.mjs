// A small, clearly made-up record set used by the tests and for looking at the viewer.
// Nothing here describes the real product. Everything is "Sample".
import { mkdirSync, writeFileSync, cpSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
/** A plain gradient PNG with no metadata chunks. */
export function makePng(w = 90, h = 160, tint = [120, 100, 220]) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const o = y * (w * 3 + 1) + 1 + x * 3;
      raw[o] = Math.floor(tint[0] * (0.4 + 0.6 * y / h)); raw[o + 1] = Math.floor(tint[1] * (0.4 + 0.6 * x / w)); raw[o + 2] = tint[2];
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

export const DEMO_FILES = {
  'records/a/A-S01.md': `---
id: A-S01
kind: surface
area: A
title: "Sample: start screen"
status: Observed
reach: Open the app with no link.
evidence:
  - label: CAPTURED
    source: media/sample-start.png
    date: 2026-12-04
    revision: "Sample build"
---
The first screen a person sees. Made-up sample.
`,
  'records/a/A-ST01.md': `---
id: A-ST01
kind: state
area: A
title: "Sample: start screen, signed out"
status: Discovered
surface: A-S01
reach: Open the app while signed out.
unknowns:
  - text: "Is there a different start for a returning guest?"
---
`,
  'records/a/A-ST02.md': `---
id: A-ST02
kind: state
area: A
title: "Sample: room, just arrived"
status: Discovered
surface: A-S01
flags: [Missing]
reach: Follow a link to a room.
---
`,
  'records/a/A-TR01.md': `---
id: A-TR01
kind: transition
area: A
title: "Sample: tap a room link"
status: Discovered
from: A-ST01
to: A-ST02
reach: Tap a room link while signed out.
---
`,
  'records/a/A-J01.md': `---
id: A-J01
kind: journey
area: A
title: "Sample: open a link to a room"
driver: A
acknowledges: [F, C]
status: Observed
maturity: Today
class: Ordinary
epic: E3
queue: [Q-14]
counterparts: [A-J02]
reserved_authority: [default]
summary: A person taps a link to a room. This is a made-up sample for testing the viewer.
evidence:
  - label: CAPTURED
    source: media/sample-start.png
    date: 2026-12-04
    revision: "Sample build"
steps:
  - id: tap-link
    title: Tap the link
    text: The person taps a room link in a message.
    expected: The app opens on the room, not on the map.
    allowed_actions: [Go back, Reset]
    items: [A-S01, A-TR01]
    frames:
      - image: media/sample-start.png
        label: CAPTURED
        device: phone
        lang: en
        caption: Start, made-up.
      - image: media/sample-start-desktop.png
        label: CAPTURED
        device: desktop
        lang: en
  - id: pick-name
    title: Pick a name
    text: A guest is asked for a name.
    expected: The name sheet appears over the room.
    no_equal: The proposed flow asks later.
    frames:
      - image: media/sample-name.png
        label: MOCK
        device: phone
        lang: ar
---
Prose for the sample journey. It can use **bold** and lists:

- one
- two
`,
  'records/a/A-J02.md': `---
id: A-J02
kind: journey
area: A
title: "Sample: open a link to a room (proposed)"
status: Discovered
maturity: Proposed
counterparts: [A-J01]
summary: The same made-up journey with the name asked later.
steps:
  - id: tap-link
    title: Tap the link
    text: The person taps a room link in a message.
    expected: The app opens on the room at once.
    frames:
      - image: media/sample-proposed.png
        label: MOCK
        device: phone
        lang: en
  - id: ask-name-later
    title: Ask for a name later
    text: The name is asked only when the person first speaks.
    moved_to: pick-name
---
`,
  'records/d/D-J01.md': `---
id: D-J01
kind: journey
area: D
title: "Sample: find a Brick's goals"
status: Checked
maturity: Candidate
flags: [Stale]
evidence:
  - label: BUILT RENDER
    source: https://example.com/render
    date: 2026-12-04
required_checks: [sample-goals-reach]
checks:
  - id: sample-goals-reach
    result: first pass
    date: 2026-12-04
    revisions: {platform: "ux-0.1", game: "0.5.4", browser: "chromium 130"}
  - id: sample-goals-back
    result: failed
    date: 2026-12-04
---
`,
  'queue/Q-14.md': `---
id: Q-14
title: "Sample queue item"
type: Import
area: A
class: Ordinary
next_action: Sample.
---
Queue body.
`,
  'imports/IMP-04.md': `---
id: IMP-04
title: "Sample import pack"
---
Import body.
`,
};

/** Writes the real area files plus the sample records and pictures into `dir`. */
export function writeDemo(dir, { withMedia = true } = {}) {
  for (const f of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l']) {
    mkdirSync(join(dir, 'records', f), { recursive: true });
    cpSync(join(REPO, 'records', f, '_area.md'), join(dir, 'records', f, '_area.md'));
  }
  for (const [rel, text] of Object.entries(DEMO_FILES)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  if (withMedia) {
    mkdirSync(join(dir, 'media'), { recursive: true });
    for (const [n, tint, w, h] of [['sample-start', [120, 100, 220], 90, 160], ['sample-start-desktop', [100, 150, 200], 160, 100], ['sample-name', [200, 120, 120], 90, 160], ['sample-proposed', [90, 190, 140], 90, 160]]) {
      writeFileSync(join(dir, 'media', `${n}.png`), makePng(w, h, tint));
    }
  }
  return dir;
}
