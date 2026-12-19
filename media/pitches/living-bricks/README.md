# Living Bricks · Text chat in the participant video tile

**Design proposal · [UX #164](https://github.com/BAWES-Universe/universe-ux/issues/164) · Area D with B and G · 19 December 2026**

Open [index.html](index.html) from a checkout in a browser. It runs locally with no build, login or model. Keep the files together. The two fonts come from the repo’s site folder. System fonts work if you copy this folder alone. [Watch the silent demo](text-chat.mp4) or [inspect the same-size comparison](comparison.png).

**Today** is a reconstruction based on the [video tile](https://github.com/BAWES-Universe/workadventure-universe/blob/8b371e62131f55f06bddc27f719c90d984d73cfd/play/src/front/Components/Video/VideoMediaBox.svelte) and [cues](https://github.com/BAWES-Universe/workadventure-universe/blob/8b371e62131f55f06bddc27f719c90d984d73cfd/play/src/front/Components/Video/BotMoodEmoji.svelte) at Game 8b371e62. Current release unverified. **Proposed** is a mock. The surrounding preview controls and sample chat let you test the participant tile. This pitch makes no decision about redesigning chat, the map, private calls or the builder.

## Try it

1. Let the opening conversation play. Look away from the transcript. Can you see the change from searching to reading to writing? Which reply needs your input?
2. Select **Compare** and **Phone strip**. Each side follows the same turn. Compare expressions on the native Brick with the nearby Woka and human controls. Pick **Find the brief** to replay the work at the small size.
3. Ask about the budget. Pick **Ad budget** and open the attached breakdown. Change the launch day, correct Thursday to Friday, then confirm or cancel. Check the resulting brief. All amounts and actions are fictional.
4. Try **Locked file**, draft an access request, or replace the request during the search. The old result must stay gone. A blocked request should be easy to distinguish from success.
5. Try a joke, ask for another, type ‘هلا بريك’, or say ‘We did it!’. Open **Customize** for twelve looks, eight mood previews, movement levels and a Woka outfit. The Woka retains its existing portrait and cues.
6. Try **Voice** last. Compare the same synthetic line with steady motion and accents. Interrupt it, then return to text. The recording is local. Muting the preview keeps the visual comparison running.

## How it works

The 32 × 32 sprite is prepared from an original front frame. A neutral reconstruction is checked pixel for pixel. Both eyes are painted onto the body before a single transform moves the entire sprite. The shadow stays on the ground. A magnifier, book and pencil replace the corresponding emoji in motion. The static fallback keeps the current cues. Ordinary work and a happy result have separate triggers. No tool completion is treated as proof of success.

The opening timeline and local conversation rules are fixtures. User input stays in memory. This example never requests a camera or microphone, calls a provider, changes real files, or sends messages. An implementation would consume authorized nearby events and explicit moods. No inference from private conversations or unrelated tabs. A vendor experiment remains separate in [#138](https://github.com/BAWES-Universe/universe-ux/issues/138).

**Review** whether the outcome is readable without sound, whether a long conversation gets tiring, and whether the props stay clear at small sizes. Verify reduced motion and the static Woka fallback. Approval, live event wiring, physical device tests and production performance are open.

Run `node verify.mjs` for deterministic dialogue and pose checks. This is an isolated pitch in the style of [#109](https://github.com/BAWES-Universe/universe-ux/pull/109). It does not alter the viewer, approved records or release settings.

## Credits

[Universe game resources](https://github.com/BAWES-Universe/workadventure-universe/tree/8b371e62131f55f06bddc27f719c90d984d73cfd/play/public/resources) supply the native Brick frames and two portraits assembled from builder layers. Branding and fonts come from Universe UX. The local synthetic voice sample was generated with Flite SLT. The silent movie is a rendered illustration of the same animation functions. All conversations, people and launch details are invented.
