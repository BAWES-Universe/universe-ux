# Brick's computer on a phone: zoom and keyboard (SB-079, #122)

Status: **PROPOSED MOCK, awaiting the owner's yes.** Slices 2 and 3 only. All names and sites are made up.

| Picture | Shows |
|---|---|
| `1-see-and-zoom.png` | Slice 2: Today, fitted with a first-time hint, pinch to zoom |
| `2-tap-and-type.png` | Slice 3: Today, tap to click, phone keyboard with Esc, Tab, Enter |
| `3-sideways.png` | Slices 2 and 3 with the phone turned sideways |

Source: `mock.html` (uses `site-museum.webp`, a made-up website).

**Built on the 26 Nov mock.** Its screens, gestures and words are kept. The website in it was replaced, the corner button is now the Restore button of game #2296, and the pictures use the game's current header. No owner answer to the 26 Nov mock was found.

**Today (game 0.5.8, `ddc3a207`, read from code, not captured)**
- `BrickScreenHost.svelte`: under 1024 px the view covers the chat panel only, about two thirds of a phone.
- `BrickScreenSession.ts`: the picture is scaled to fit (`scaleViewport`), and is view only while watching. There is no zoom control and nothing opens the phone keyboard.
- One-finger drag selecting text comes from the 26 Nov findings, not a new test.
- Slice 1 (Brick's browser fills its screen) already shipped in Orbit #1076.

**What game #2296 covers** (open, not merged, checked 22 Dec): Watch at full phone width, with Expand and Restore. It has no zoom, keyboard, tap marker or hint. Turned sideways, its header and buttons leave about half the height for the screen. These slices sit on top of it.

**Gestures**

| Gesture | Watching | In control |
|---|---|---|
| Tap | Nothing is sent. Grey ring and "Just watching. Tap Take over to use it." | Click |
| Double-tap | Zoom in, or back to Fit | Double-click |
| Press and hold | Nothing | Right-click; keep holding and drag to select |
| One finger drag | Move your view when zoomed | Scroll the page |
| Two fingers | Zoom and move your view | Same |

**Must hold when built:** nothing leaves the phone while watching, proved by a test. Try it on a real iPhone and Android phone, both ways up. Beside the chat on a computer stays as today.

**Not in this pitch:** the keyboard opening by itself when you tap a text box (slice 4). Arabic is not drawn yet.

**How others do it:** [Chrome Remote Desktop](https://support.google.com/chrome/answer/7378542?hl=en) zooms with a two-finger pinch. [Omnissa Horizon](https://docs.omnissa.com/HorizonHTMLAccessGuide-V2309/GesturesinNativeTouchMode) uses tap to click, hold to right-click, one-finger drag to scroll and a keyboard button. This mock does the same.

**Question for the owner:** Build zoom and the keyboard like this? Recommended: **Yes**, after #2296 merges.
