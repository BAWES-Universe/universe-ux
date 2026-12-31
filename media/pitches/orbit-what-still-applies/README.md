# Orbit rethink: what is left

Pitch for [#151](https://github.com/BAWES-Universe/universe-ux/issues/151). A check of the old list against what is live, with two small things left to do.

![Today beside the proposal](board.png)

Picture: `board.png`, source `board.html`. TODAY frames are RECONSTRUCTED from the code of game release 0.5.8 and Orbit release 0.5.8, not captured. PROPOSED frames are MOCK. All people, Bricks, Apps and pages are made up.

## The problem
This row holds three older ideas: the Orbit layout, a home for friends, and custom uploads. Much of it shipped since, so the list looks bigger than it is.

## What is already done
| Old idea | Now |
|---|---|
| Orbit home with live strip, your stars, universes and memberships | Done (Orbit `app/admin/page.tsx`) |
| One answer to who can see which room you are in | Done in Orbit: Everyone, Friends, No one (`lib/people-settings.ts`) |
| A home for friends | Done: Everyone, Friends and Requests chips inside People. No separate page |
| Custom uploads on one screen, with turned sides and colours | Done. Deleting shows the rooms that use it first |

## What still applies
1. **Space on a phone.** It opens with Live now and People online. Rooms come after universes and worlds, and the page ends with a list of people you may not know (`app/admin/space/page.tsx`).
2. **One Friends setting in the game.** "Friends see where I am" is on or off, while Orbit offers three answers to the same question (game `FriendsSettings.svelte`). Turning it on or off cannot say which of the three you mean.
3. **Small:** deleting an upload has no Undo. The question says so. Left for later.

## The proposal
- **Space:** one live line, then Rooms, Worlds, Universes. No list of people. Search still finds them. This is the October mock for Orbit #475, which was parked, drawn again with made-up names because the first one is not for a public page. Desktop stays as it is.
- **Friends setting:** the same three choices as Orbit, in the same words. Changing it in one place changes the other.

## What others do
Discord keeps [All, Online, Pending and Blocked](https://support.discord.com/hc/en-us/articles/217674288-Friends-List-101) together beside direct messages, and lists friends, not strangers.

## Smallest first version
The Friends setting: one row, and the shared choice exists already. Then Space on a phone.

## Question for the owner
Bring back the October Space change for phones: rooms first and no list of strangers? **Recommended: yes.**
