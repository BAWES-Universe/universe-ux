# Living Bricks · Text chat in the participant video tile

**[UX #164](https://github.com/BAWES-Universe/universe-ux/issues/164) · [Draft #165](https://github.com/BAWES-Universe/universe-ux/pull/165) · Area D with B and G · 19 December 2026**

> “it should know when to be calm and when to be playful”

**Today** reconstructs the portrait and cues from Game source. The live release is unverified. **Proposed** is a local mock for native Bricks in nearby chat. The map, builder and Woka portraits stay as they are.

[Watch the silent exchange](text-chat.mp4) · [Compare the same moments side by side](comparison.png)

## Try it

Serve the repository root from a checkout, so the site fonts load too.

```sh
python3 -m http.server --bind 127.0.0.1
```

Then open <http://localhost:8000/media/pitches/living-bricks/>.

For an offline copy, run `node standalone.mjs > Living-Bricks.html` here and open the resulting `Living-Bricks.html` in a browser. It embeds the portraits, scripts and audio and uses system fonts. Opening the checkout’s `index.html` directly can block pixel reads in Chromium. If you see “Proposed preview unavailable: serve this folder”, use one of the two options above.

1. Choose **Compare**, **Cover chat** and **Silent test**. Watch one ten-turn exchange muted. Before uncovering the conversation, mark where Brick works, answers, hits trouble or needs your OK. Replay with the transcript visible to check.
2. Repeat in **Phone strip**. Check the Woka bot and the person with their camera off against Today. Both keep their portraits. The small Brick hops without tilt or particles.
3. Back on desktop, type “We did it!”, “We did it! Find the brief” and “We did it! Open the locked file”. Expect a hop, then confetti, then concern. Ask to move the launch to Thursday and leave the card open, then confirm or cancel.
4. In **Customize**, try another colour and a Woka outfit. Check the device’s reduced motion preference separately. It keeps the still picture and current cues. The product has no motion picker.
5. Try **Voice** last. The speaking pose holds steady. A pause releases it, and **Interrupt** cuts it immediately. The recording drives no audio-level effects.

## What to look for

| Moment, in priority order | Proposed |
| --- | --- |
| Searching, reading, writing | Eyes lead the magnifier, book and pencil. The body stays grounded. |
| Failed or unknown step, stopped reply or stream error | Concerned eyes. A failure rules out play for the rest of that reply. |
| Waiting for approval | Eyes look up and hold until the state changes. |
| 😕 😟 😒 😠 | A small eye change only. |
| 🙂 or no mood | One look up on the final answer, then rest. |
| 😏, 👋 or 😄 on a reply without work | One whole-body hop. |
| 😄 with every step complete | One hop with confetti on desktop. The next consecutive celebration gets the hop alone. |

The mood emoji stays beside Brick. A moving prop can replace the work emoji. The eyes are drawn into the original 32 × 32 body before it moves as one piece. The shadow stays grounded. At rest, the source pixels return exactly. A rare blink is staggered per Brick. Drawing stops between changes and pauses offscreen or when hidden.

## Integration

The Game PR ([#2337](https://github.com/BAWES-Universe/workadventure-universe/pull/2337)) uses the existing nearby stream. All references below are pinned to [`universe-develop` at e612c0b3](https://github.com/BAWES-Universe/workadventure-universe/commit/e612c0b38594d523eb6033849ed20595eb8a9661). This pitch changes no Game code and needs no new server field, event or model tool.

- **Current gap.** [ProximityChatRoom.ts 1084–1101](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Connection/Proximity/ProximityChatRoom.ts#L1084-L1101) passes only [`workKindOf` 105–108](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Bots/BotSteps.ts#L105-L108) to `setBotWork`. [Mood arrives separately](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Connection/Proximity/ProximityChatRoom.ts#L1140-L1145). [BotFeeling 30–65](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Bots/BotMood.ts#L30-L65) keeps `work`, `mood` and `moodSeq` and drops entries without work or mood. The tile misses step states and errors.
- **Small client change.** At that same call, retain three flags per bot for the current reply, even without a mood. From [the step states](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Bots/BotSteps.ts#L7-L48), latch `failed` on any failed or unknown step, stopped envelope or `stream.isError` ([existing stream](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Connection/Proximity/ProximityChatRoom.ts#L2132-L2146) or [first chunk](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Connection/Proximity/ProximityChatRoom.ts#L2174-L2185)). Set `waiting` while any step waits. Require a done envelope, at least one step, every step done and no failure for `allOk`. A real running step wins. The fallback “write” must never hide a failure or wait.
- **Match the reply.** [Steps have their own ID](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/bots/behaviors/NearbySteps.ts#L10-L31) and [text IDs can rotate](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/bots/behaviors/BaseBehavior.ts#L1926-L1938). Track them separately within the current nearby turn. Use the [final answer or wave](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Connection/Proximity/ProximityChatRoom.ts#L2099-L2117) as a one-shot cue even when `moodSeq` did not change. If work started, wait for its terminal state before allowing play. Keep it calm if overlapping streams make the match uncertain. Discard stale updates. Clear reply flags on completion or replacement. Retain only the previous confetti decision per bot across turns and clear it on [departure](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Connection/Proximity/ProximityChatRoom.ts#L865-L868) or [room exit](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Connection/Proximity/ProximityChatRoom.ts#L2535-L2543).
- **Render locally.** Pass the flags through `BotFeeling` to [VideoMediaBox with audio](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Components/Video/VideoMediaBox.svelte#L206-L218) and [the portrait-only branch](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Components/Video/VideoMediaBox.svelte#L281-L293). Keep [BotMoodEmoji’s labels and timing](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Components/Video/BotMoodEmoji.svelte#L12-L47). Route [`stoppedBySpeech`](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Connection/Proximity/ProximityChatRoom.ts#L2081-L2098) to the matching speaking pose immediately.
- **Privacy.** Consume only nearby events delivered to this viewer. [The pusher restricts `onlyFor` to its recipient](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/pusher/models/SpaceToFrontDispatcher.ts#L400-L408). Never broadcast a reaction, reuse another viewer’s state or subscribe to [direct messages](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/play/src/front/Chat/Bots/BotMood.ts#L4-L8).
- **Signal limits.** [`moodOf` 133–150](https://github.com/BAWES-Universe/workadventure-universe/blob/e612c0b38594d523eb6033849ed20595eb8a9661/bots/ai/EmotionParser.ts#L133-L150) reflects how the person treats Brick. 😄 can also mean joking. Completed steps alone say nothing about enthusiasm. Hidden steps cannot qualify for confetti. The demo uses local examples keyed only to the person’s message. Game should use the supplied mood directly.

## Review and credits

Run `node verify.mjs` here. It also builds an offline copy in memory and checks it for external dependencies. On desktop, the two consecutive happy searches should show confetti only once. Can someone distinguish a locked file from a request for approval without reading? Live event pairing and device performance remain open. An independent read passed this mock, the owner approved the design on 19 Dec, and [game #2337](https://github.com/BAWES-Universe/workadventure-universe/pull/2337) builds it.

All chat, permissions and outcomes are simulated in memory. No camera, microphone or provider is used. [Game resources](https://github.com/BAWES-Universe/workadventure-universe/tree/8b371e62131f55f06bddc27f719c90d984d73cfd/play/public/resources) supply Brick frames and builder layers. Branding and fonts come from Universe UX. The synthetic voice is Flite SLT.
