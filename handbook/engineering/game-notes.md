# Game repo notes

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 5). Label: `imported from Claude notes`.**
**Single source, historical.** Each fact comes from one Claude working note written between September and December 2026. The notes cite PR numbers and test counts that this export did not re-read on GitHub. Check the code and the repo before relying on one, and say what you checked. Nothing here is an approval, a decision or a release record.

**Historical recipes (dated September to December 2026).** The commands, reruns and workarounds below were written for the repositories and tools of that time. Before you run anything, check the repository manifest, the current workflow files and your own permissions. Do not rerun a recipe on trust. The current review checks are in [the guide, section 6](../how-we-work.md#6-checks). The release order (Orbit first, then the game) is in [the guide, section 3, step 7](../how-we-work.md#3-the-pipeline).

## Phaser only redraws a dirty scene

The play front end skips Phaser rendering unless something marks the scene dirty (`isDirty`, `DirtyScene.markDirty`). Any tool that moves or redraws game objects on pointer events or store changes must call `scene.markDirty()`. Otherwise the change appears only when an unrelated animation triggers a redraw, which looks like lag or jumpy drawing. The bot editor placement preview trailed the mouse for exactly this reason and was fixed (game PR #543, per the note). Mark the scene dirty on every visible change in any new overlay (bot editor, quest markers, map editor tools).

Also noted there: a local-only rule in the bots admin API service limits where local docker sends admin calls. Read the code before relying on it.

## Dev environment quirks

- **Chat off on dev.** In early October the dev play service ran with chat disabled (inferred from behaviour), so on phones the chat button opened straight into the proximity thread with no back arrow and the People list was unreachable. Stock behaviour with chat off: the chat menu item forces the proximity room, the timeline hides the back arrow, and the separate People button shows only on wide screens. Production had chat on. The owner approved turning chat on for dev play and back (leaving the Matrix settings unset, so the front uses the void chat connection); a hosting agent applies such environment changes on the owner's go. When testing chat or People UI on dev, check that the chat flag is on first.
- **Missing analytics events on dev.** A quiet stretch of dev analytics was resolved as **not a bug**: the environment was correct and events resumed. Testing is often done in browsers that block tracking, and dev has few users. The game starts analytics only when both the key and URL variables are set in the play environment at runtime (it ignores a host variable; only the bot server reads that). Before calling dev analytics broken, check for any events since, by browser.

## Testing on real phones

A hosted real-device connector (Mobile Next) was tried in October and November 2026: it works for guest flows on a real iPhone (name, avatar, camera and microphone prompts, keyboard, add to home screen, standalone app). Facts that matter more than the vendor:

- **Ask the owner before each use.** It is a metered trial service, and the notes say never run it unprompted. This export does not record whether the trial still exists.
- Only one phone can be allocated at a time. Tools run one at a time, so a screenshot while a finger is held is impossible: the joystick ring (shown only while a finger is down) needs a human eye. A long press of about 10 s errored and the game showed "Reconnecting". Swipe speed is fixed, so there is no flick test. Guests have no chat composer, so GIF picker tests need a test account.
- Clicks use points (a 402x874 or 440x956 screen), while screenshots are wider, so scale the coordinates. Check the element rect before assuming a size. Listing available devices or apps returns huge output, so avoid it.
- A restricted-network session could not reach the dev server, and a throwaway test page on a hosted platform could not be used for the test.
- Result of the one background-microphone test (8 Nov): in a Safari tab, with a call active, the orange mic indicator stayed on while backgrounded about 55 seconds and the call was intact. In the installed app the indicator went off about 25 seconds after Home, but the run was alone (the game releases the mic when hidden and alone), so it was inconclusive.
- Ruled out in the notes: BrowserStack's MCP (cannot tap or read), a hosted real-device service that needs an enterprise plan, a test-lab MCP, and cloud simulators. A device-farm Appium endpoint was named as a backup. No signups or spending without the owner's word.
