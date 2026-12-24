# Universe mock style kit (for Codex)

Read this whole file before you write a mock. Then copy `starter.html` and build inside it.
Khalid judges a mock in seconds on his phone. It must look like the real game, not like a generic web page.

## 1. The one rule that matters most

**Never design from scratch.** Every colour, radius, shadow, font, icon and component is already in `starter.html`.
Copy them. Do not add new colours, gradients, emoji, illustrations, drop shadows or "nice touches".
If the screen you need has no component in the starter, build it from the tokens below and say so in your report.

Khalid's own rules (from his messages):
- Phone first. Phones are drawn at the real size **428 x 926**, plus **one desktop frame (1280 wide)** below them.
- **Today next to New**: every change shows the game as it is today beside the new version, same scene, same people.
- Exactly **one decision per page**, at the bottom, with a visible **Recommended** tag on one option.
- Plain short words. No code, file names, PR numbers or map/tile terms in the page text.
- Explain with pictures: a short caption above each phone says what the player sees and what changed.
- Add, never swap: old buttons stay; the new thing sits next to them.
- Never move or shrink existing content when something opens; popups cover the map.

## 2. Tokens (already in starter.html `:root`)

| Use | Value |
|---|---|
| Page background (ink) | `#0A0814` |
| Game panels (game ink) | `#14121E` (rgb 20 18 30) |
| Cards on the page | `--panel #15122A`, border `rgba(255,255,255,.10)` |
| Text | `#F5F3FF`; muted `rgba(245,243,255,.66)` |
| Brand gradient (main buttons, Recommended tag) | `linear-gradient(90deg,#8629fc,#4156f6)` |
| Lilac accent (eyebrows, small icons) | `#c4b5fd` |
| "New" marker | green `#4ADE80` ring / tag |
| Stop / danger | coral `#e96d51`, text `#ffd9cf` on `rgba(233,109,81,.22)` |
| Headings | Bricolage Grotesque 800 |
| Body | Figtree 400-700 |

Raised popup (the game's `u-surface`): `linear-gradient(160deg, rgba(31,28,47,.96), rgba(20,18,30,.97))`,
1px violet edge `rgba(167,139,250,.22)`, purple glow `0 0 32px -12px rgba(134,41,252,.55)`, radius 20.

## 3. Components in starter.html (class names)

| What the player sees | Class | Where it sits |
|---|---|---|
| Map background, walls, rug, desk, plant | `.map .wall .rug .desk-f .plant` | always behind everything |
| A player on the map + name tag | `.woka` (`.sel` = the tapped one, yellow ring) | positioned with `left/top` in `--u` |
| Player card (tap someone) | `.wcard` with `.top .x .wokabox .name .bar` | phone: bottom, left/right 22, bottom 24. desktop: top right 12, width 360 |
| Card button | `.ubtn` (`.sq` icon only, `.newb` = new, green ring) | in `.wcard .bar` |
| Popup that asks something | `.ucard` + `.ringface` (30 s countdown) | phone: top 52, left/right 8. desktop: top 88, centred, width 400 |
| Popup buttons | `.pill.cta` (main) + `.pill.sec` (secondary). Popup buttons are always pills | bottom of `.ucard` |
| Status / waiting pill | `.toast` (+ `.stop` inside for a Stop button) | top centre: phone top 56, desktop top 88 |
| People list (phone) | `.sheet .grab .title .chips .chip(.on) .sec-l .prow .ico` | bottom sheet, height 64-68% |
| Row icon buttons | `.ico` (`.newb` new, `.stop`, `.off` greyed) | right side of `.prow` |
| Tags | `.tag.today`, `.tag.new`, `.tag.rec` | captions and decision |
| Top summary box | `.answer` with `.big` | under the header |
| Compare table | `.compare .crow .lab .cells .cell(.good/.bad) .k .v` | page body |
| Rule cards | `.rules .rule` | page body |
| Decision | `#decide .options .opt(.rec)` | last section |
| Note printed on a phone screen | `.mocknote` | bottom of a screen, only if needed |

Icons: Tabler icons only (the game's set): stroke 2, round caps, plain white glyph, **no coloured tile behind icons**.
The sprite in the starter has walk, users-plus (Invite), user-plus (Add friend), message, dots, x, check, info,
send, pin, door, bell, ban. Need another? Copy its path from tabler.io/icons, same stroke style.

Faces in lists and popups are circles (`.facecircle`) on a game colour. Taps are at least 44 px.

## 4. Sizing inside a phone or desktop screen

Everything inside `.screen` is sized with `calc(var(--u)*N)` where N is real pixels on a 410 px wide phone screen
(or a 1280 px desktop). Never write plain `px` inside a screen, or the mock breaks when the page is narrower.
The page outside the frames uses normal px.

## 5. Page layout (always this order)

1. `header`: eyebrow (area · topic), `h1` plain title (2-5 words), one muted line saying who is in the scene.
2. `.answer`: one big sentence with the proposal, 2-4 bullets.
3. One `section.part` per step: intro, `.phones` with Today and New `.shot`s (caption above each phone), then the `.deskrow` desktop frame.
4. Optional compare rows or rule cards (only if the decision needs them).
5. `#decide`: the one question, options as `.opt`, the recommended one with `.opt.rec` and a `.tag.rec` "Recommended".

Use the same people in every scene (Sara purple shirt `#8b5cf6`, Ali teal `#14b8a6`, Mona amber `#f59e0b`,
Noor pink `#ec4899`) and the same map layout in Today and New, so only the change differs.

## 6. Before you send it (check every line)

- [ ] Opened it at 428 wide and 1280 wide (Playwright screenshot if you can) and looked at both.
- [ ] Nothing overlaps by accident, no text is cut off, no horizontal scroll at 428.
- [ ] Every phone is 428 x 926, there is one desktop frame, Today sits next to New.
- [ ] Only colours, fonts, icons and classes from starter.html. No emoji. No new gradients.
- [ ] New things carry the green ring (`.newb`) or the New tag; old things are unchanged.
- [ ] One decision at the bottom with a Recommended tag.
- [ ] Single self-contained HTML file (only Google Fonts loaded from outside), under 100 KB.
- [ ] Report in two lines: file name and size, and anything you had to build that the starter did not have.

You cannot publish pages. Send the full HTML text to the coordinator, who publishes it for Khalid's phone.
