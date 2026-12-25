# A Brick hands over before it goes

Pitch for [#145](https://github.com/BAWES-Universe/universe-ux/issues/145). An idea for the owner to approve or change. Nothing is built.

![Today beside the proposal](board.png)

Picture: `board.png`, source `board.html`. TODAY frames are RECONSTRUCTED from the code of game release 0.5.8 and Orbit release 0.5.8, not captured. PROPOSED frames are MOCK. All people, Bricks, Apps and pages are made up.

## The problem
A Brick that worked for months knows how the job is done. Delete it, and once the undo days pass that is lost. The next Brick starts from nothing.

## Today
- Delete Brick asks once, offers its files, and says until which day you can undo (game `BotFooter.svelte`, words in `chat.ts` `deleteBrick` to `undo`).
- The Brick waits under "Deleted" on the Bricks page. Undo brings back its chat, memory and files. Approvals do not come back, and goals stay paused (Orbit `lib/brick-delete.ts`).
- After those days everything goes. Only what it made stays with you (Orbit `lib/brick-purge.ts`).
- There is no handover, lesson or goodbye anywhere in the code.

## The proposal
1. The delete question gets one more line: **Its handover, Read it**. You can ignore it.
2. The Brick writes one short note: what it did, what it learned, what is left open, and a goodbye. You tick lines, change them, or skip.
3. The saved note is yours. It sits under **Handovers** on the Bricks page.
4. **Bring it back**, two honest ways. During the undo days, Undo returns the same Brick. After that, **Make a Brick from this** starts a new Brick with the note. The screen says it is not the old one.

The goodbye may hold one reason to stay, such as work worth finishing. It never begs, and never slows down Delete.

## Privacy read
- The rule stays: when a Brick is gone for good, everything of it goes. The note is the one thing you chose to keep, saved as yours.
- Nothing is ticked at the start. Nothing is saved without a tap on Save handover.
- Never in the note: chat text, facts about other people, keys, sign-ins, approvals, or anything read from an App.
- No other Brick can read it until you make one from it. That Brick starts with no Apps and no permissions.
- You can delete the note at any time. If writing or saving it fails, the screen says so and Delete still works.

## What the code already gives us
The undo days, the Deleted list, the file download, and templates (look, instructions and routines, without memory, chats, Apps or keys). The new parts are the note, its screen and its list.

## What others do
- n8n asks, when you delete a person, whether to [move their work to someone else or delete it](https://docs.n8n.io/administer/manage-users-and-access/add-and-remove-users.md).
- GitHub lets you restore a deleted repository for a time, and says plainly that [team permissions do not come back](https://docs.github.com/en/repositories/creating-and-managing-repositories/restoring-a-deleted-repository).

## Smallest first version
The Read it line, the note with ticks, and a Handovers list with Delete. "Make a Brick from this" comes second.

## Question for the owner
Should a handover be saved only when you tap Save? **Recommended: yes.** It keeps the "keep nothing" rule true. The other way is to save one every time.
