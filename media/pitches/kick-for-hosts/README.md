# Send someone out: a host tool, not a ban

Pitch for [#148](https://github.com/BAWES-Universe/universe-ux/issues/148). An idea for the owner to approve or change. Nothing is built.

![Today beside the proposal](board.png)

Picture: `board.png`, source `board.html`. TODAY frames are RECONSTRUCTED from the code of game release 0.5.8 and Orbit release 0.5.8, not captured. PROPOSED frames are MOCK. All people, Bricks, Apps and pages are made up.

## The problem
A host running a game needs to move someone out for a moment. Ban is far too strong, and block only affects the person who blocks.

## Today
- Orbit roles already offer **Kick from a room**: "Send someone out of the room they are in. They can come back." It is part of the built-in Moderator role.
- **The game has no button for it.** The permission is only used to enter full rooms and to lock or unlock areas (game `back/src/Model/AreaOccupancy.ts`, `GameScene.ts`). So it promises something people cannot do.
- What exists: Block or report on the person card, Ban in the People list for those allowed, and removing someone from a call.
- Map scripts can already add buttons to a person's card and move players. There is no musical chairs game in the code.

## The proposal
1. **Send out of this room**, on the person card under More. Only people who hold the permission see it.
2. One short check: "Sami can come back. This is not a ban."
3. Sami sees a calm note with Go back. Nothing is posted to the room.
4. Next, a player list for games: **Out this round** is part of play, **Take out of game** is a host choice. Neither one removes a person from the room.

A Brick never sends anyone out by itself. A host cannot send out someone who holds a higher role.

## What the code already gives us
The permission, the role screens, the person card with its More menu, and lockable areas. New: the action itself, the check, and the note. The server must check the permission, not only the button.

## What others do
- Kahoot: click a nickname to [remove that player from the game](https://support.kahoot.com/hc/en-us/articles/115002201267).
- Gimkit: click a name on the leaderboard, then [Remove from Game](https://help.gimkit.com/en/article/remove-a-player-183fqmz).

## Smallest first version
Pictures 1 and 2. This makes a permission people can already give do what it says. The player list waits until someone builds a game that needs it.

## Question for the owner
Build Send out of this room first, and the game player list after? **Recommended: yes.**
