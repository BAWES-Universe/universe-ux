# Take a player out of the game, not out of the room

Pitch for [#148](https://github.com/BAWES-Universe/universe-ux/issues/148). An idea for the owner to approve or change. Nothing is built.

![Today beside the proposal](board.png)

Picture: `board.png`, source `board.html`. The TODAY frame is RECONSTRUCTED from the code of game release 0.5.8, not captured. PROPOSED frames are MOCK. All people are made up.

## The problem
Someone hosting a game, such as musical chairs, needs to free one player's place. That person should not lose the room, their conversations or their chat over a game.

## Today
- There is no way to take one player out of a game. The person card offers Block or report. Ban is in the People list for those allowed. All are too strong, and none is about the game.
- There is no musical chairs game in the code, so there is no player list yet. Map scripts can already add buttons to a person's card and move players.

## The proposal
1. **Take out of game**, beside a player's name in the game's own player list. Only the host of that game sees it.
2. One short check: "Take Sami out of this game? Sami stays in the room and can still walk, talk and chat."
3. Sami sees a small note: "You were taken out of this game. You are still in the room." Only Sami sees it. Sami then uses the room as usual.

The rules behind it:
- Sami stays out of this game, also after a reload, until the host invites them back. The next game starts fresh.
- Losing a round is normal play ("Out this round") and is not being taken out.
- If Sami already left, or the game ended, nothing changes and the list refreshes.
- A Brick never takes anyone out by itself.
- The server must check that the person is the host, not only hide the button.

## What others do
- Kahoot: click a nickname to [remove that player from the game](https://support.kahoot.com/hc/en-us/articles/115002201267).
- Gimkit: click a name on the leaderboard, then [Remove from Game](https://help.gimkit.com/en/article/remove-a-player-183fqmz).

## Smallest first version
Pictures 1 to 3, as part of the first game that has a host and a player list.

## Not part of this pitch
Sending someone out of a **room** is moderation, not a game action. Orbit roles list a "Kick from a room" permission that no button in the game uses. If that is worth fixing, it needs its own pitch, picture and yes. This pitch does not depend on it.

## Question for the owner
When a game host taps "Take out of game", the player leaves only the game and stays in the room. Build it this way? **Recommended: yes.**
