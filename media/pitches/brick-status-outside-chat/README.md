# What your Brick is doing, outside its chat (SB-054, #92)

Proposed mock, made-up people and jobs. Not approved, not built. Pictures: `board.png` (Today and Proposed), `more.png` (two Bricks, Stop, computer screen). Source: `index.html`.

**Today** (game 0.5.8, `ddc3a207`)
- The working bar is drawn only inside that Brick's chat (`BrickComputerBar.svelte`, used once, in `RoomTimeline.svelte`). RECONSTRUCTED.
- The chat list shows the last message only. RECONSTRUCTED. The map shows nothing. CAPTURED (dev build, guest, 3 Dec 2026, from A-J23).
- The captured map is a guest's, so it shows "Login". The owner of a Brick is signed in and sees Orbit there.

**Proposed**
- One small pill, only for the Brick's owner, only while a job runs. A tap opens the chat. It turns amber only when the Brick needs you.
- In the chat list the row says "Working on Visa form", and the same line sits under the Brick's name in its chat.
- Several Bricks still make one pill.
- Stop on the pill asks once. In the chat, Stop ends a single job at once today (`OpenComputerJobs.ts`); that stays.

**How others do it:** [Apple Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities.md): show only what matters at a glance, a tap opens the right place, prefer one button, one activity for several events, end it when the task ends. [Orca](https://github.com/stablyai/orca) pings your phone when an agent needs you.

**Open work nearby:** game #2287 (current jobs in the chat), #2298 (background activity in Watch) and #2212 (words on the bar). Build on those, not beside them.

**Question for the owner:** Show this pill everywhere in Universe while your Brick works, with a Stop that asks once? Recommended: yes.
