# An App can wake a Brick

Pitch for [#147](https://github.com/BAWES-Universe/universe-ux/issues/147). It draws the proposal already posted on the issue. Nothing is built.

![Today beside the proposal](board.png)

Picture: `board.png`, source `board.html`. TODAY frames are RECONSTRUCTED from the code of game release 0.5.8 and Orbit release 0.5.8, not captured. PROPOSED frames are MOCK. All people, Bricks, Apps and pages are made up.

## The problem
A customer writes at 9:05. The Brick looked at 9:00 and looks again tomorrow. Checking more often wastes usage and is still late.

## Today
- Goals and tasks run by the clock: once, daily, or every so often (Orbit `BrickItem`; game `BrickGoalsGroup.svelte`).
- The shared App layer has no way for an App to say "something arrived" (Orbit `lib/app-adapter/types.ts`). The only things that call in are for code hosting and payments, each made for one purpose.
- Each App action already has **Right away**, **Asks first** or **Off**.

## The proposal: what the owner sees and allows
1. **Pick what wakes it.** Each App shows one honest state:
   - **Arrives directly**: it tells the Brick at once.
   - **Checked on a schedule**: it cannot, so the Brick looks at the times you set.
   - **Unavailable**: there is nothing to watch.
2. **Say the job, and see what it may do.** The screen shows the choices you already made. Waking adds no permission. Asks first still waits for you.
3. **The result comes to your private chat**: what arrived, what was done, and what was not. "Nothing has been sent."

A message from outside is something to read. It cannot choose the Brick, change the job or widen what is allowed. The same event never runs twice. After a break the Brick looks again and says if something may be missing. You can Pause it like any watch.

## What the code already gives us
The Goals and tasks rows with Pause, the action choices, the approval cards, and records that stop a watch from telling you twice (`BrickCheckRecord`). New: a "something arrived" part in the App layer, one door that receives and checks events, and the first picture's screen.

## What others do
- Zapier marks each trigger as [instant or checked on a timer](https://help.zapier.com/hc/en-us/articles/8496244568589-How-Classic-Zap-triggers-work).
- Composio keeps [the kind of event apart from the one a person switched on](https://docs.composio.dev/reference/api-reference/triggers).

## Smallest first version
One App, one event ("a new message arrives"), one Brick, with read and draft only. Then Checked on a schedule for Apps that cannot tell us.

## Question for the owner
Should a wake count on the Brick owner's own usage, like any task they give it? **Recommended: yes.** How many wakes to allow stays his call; no number is suggested here.
