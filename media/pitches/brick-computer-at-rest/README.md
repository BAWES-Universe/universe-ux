# A Brick's computer at rest, and its browser any time (SB-080, #89 #90 #91)

Status: **PROPOSED MOCK, awaiting the owner's yes.** All names and sites are made up.

| Picture | Shows |
|---|---|
| `1-open-browser.png` | #89 and #90: Today, the screen at rest with Open browser, you driving |
| `2-site-address.png` | #91: Today, the site address while you hold it, and the approved chat card |
| `3-desktop.png` | The same on a computer |

Source: `mock.html` (uses `site-museum.webp` and `screen-home.webp`).

**Found first:** no mock of these three existed, only the 10 Dec written comparison. The chat screen card approved on 16 Dec is redrawn with made-up content and is not changed. The Home page is the approved 5 Dec one, taken from Orbit's own `lib/agent37/home-page.ts`. The phone zoom and key row are from the SB-079 pitch (`../brick-computer-phone/`).

**Today (game 0.5.8, `ddc3a207`, read from code, not captured)**
- `ComputerGroup.svelte`: at rest the card says "Resting" and "It wakes by itself when a job or a goal needs it". No picture, no button. The rest of the Brick's page is simplified in the drawing.
- `BrickComputer.ts` `canWatch`: Watch needs a job that holds the computer.
- `BrickScreen.svelte`: in control, the line is "You're in control · {name} is waiting", with "Hand back to {name}" at the bottom. There is no address.

**For whoever builds it**
- A resting computer has no live screen. The picture at rest is the Home page drawn by the game. No screenshot is stored, which matches the 16 Dec card.
- Open browser wakes the computer, and the same take over checks apply, including "Something is still running · Restart first".
- While Brick works, Watch and Take over stay as they are, and Open browser is not offered.
- Show only the site name, never the full link, because links can hold private codes. Orbit has to send that name; it does not today.
- #90 asks for agent consensus on access and computer time before a build.

**How others do it:** ChatGPT's cloud browser asks the person to take over for steps like sign-in, then carries on ([MacStories hands-on](https://macstories.net/stories/hands-on-with-chatgpt-works-new-cloud-browser-feature/)). The address in the header follows the comparison in #91. Arabic is not drawn yet.

**Question for the owner:** When you open the browser yourself, should that time count as Brick's computer time, the same as a job? Recommended: **Yes**, because the computer is awake either way.
