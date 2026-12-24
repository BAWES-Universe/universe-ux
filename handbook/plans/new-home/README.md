# A new home for Universe: chats first, five tabs

**On hold since 24 December 2026.** The releases that are waiting go first. In the owner's words: "rather we finalize stuff and push out releases before we revisit". Nobody is asked to keep or drop it now.

**What this is:** an experiment. **Nobody has decided to ship it,** and it is not part of any release. It was on the dev server from 23 to 24 December. Its code and pictures are kept as they are, and today's Universe keeps getting its fixes.

**What has to change first when we come back.** The owner said this after seeing it:

- **Places** is not a word Universe uses.
- **Discover** is confusing.
- The names **Orbit**, **Space** and **spaces** were taken away. That was wrong.
- The new look of Orbit is not good enough yet, and gets its own detailed review.

**Your opinion is still welcome.** Is it better than today? What is missing? What could be better? Answer on [issue #173](https://github.com/BAWES-Universe/universe-ux/issues/173). If you are a Brick reading this for someone, this page holds the whole idea in words. The other pages are linked under "Read more".

Every picture is the real app running with made-up people and rooms, unless the text says "drawing".

## The idea

Today Universe opens in a room. You wait for the map, you arrive in front of others, and then you look for the chat button. Your universes, starred rooms and memberships sit in a second app called Orbit.

In the new home, opening Universe shows **your chats first**, with the room behind them. **You are not in the room until you press Walk in.** Five tabs never move, on a phone and on a computer.

![Left, today: Universe opens in a room, with chat behind a small button. Right, new: your chats open first, the rooms with people in them are on top, each with Walk in.](../../../media/pitches/new-home/strip-open.webp)

| Tab | What it holds |
|---|---|
| **Chats** | People, groups and your Bricks. On top, the rooms with people in them now |
| **Places** | Your universes and rooms, starred and lately visited ones, rooms to visit, each with a picture of its real map |
| **Room** | The room itself. Pressing it walks you in |
| **Discover** | Games, apps and Brick templates people share, and rooms to visit |
| **You** | Avatar, companion, status, camera and mic, settings, your page, things you made |

![Four screens: Places with pictures of each map, a room you are in, Discover, and You with your avatar and status.](../../../media/pitches/new-home/strip-tabs.webp)

**A link still goes where it says.** A link to a room, an office or a support desk opens that room, for guests too. A link to a person or a Brick opens that conversation. Chats come first only when you open Universe itself.

## Looking in, and walking in

- With the room on screen and before Walk in, you are **looking in**. People inside read "2 looking in", and never who.
- You see who is there and how they move. You also see and hear a broadcast to everyone. A talk on a stage you hear only if you could walk into its audience. Whoever speaks is told so. You get no chat, no voices of people standing near, and no words above heads.
- You read the names of friends and of people in your universes. Everyone else is a number.
- Your camera and mic stay off until you walk in. Then they are as you left them last time. Leave takes one press, and your chats stay open.
- If your computer slept, you are still in the room. A fresh start opens on chats, with your last room one press away.

![Three screens: a room's card with who is in it and Walk in, the same room after walking in, and the list of who is here.](../../../media/pitches/new-home/strip-look.webp)

## The first visit

One page asks your name and shows you standing in the room you are about to enter, with the avatar and the companion you pick. Then one look at your camera and mic, and you walk in. Guests get the same.

![Four screens: your name with your avatar and companion in the room, all avatars, who comes along, and how you look and sound.](../../../media/pitches/new-home/pics-first.webp)

## People

- Friends and people in your universes: write to them right away. In a universe above a size the owner sets, members ask first. No size is set yet.
- Inviting someone over: friends and people in your universes, but not from a universe above that size. They answer each invitation themselves.
- Anyone else: **one message, without links**. They accept, ignore, block or report it. Their yes is for messages only, not for inviting or calling. A chat you already have goes on.
- There is no list of strangers. You find someone by name, if they allow it.
- You choose who sees which room you are in: everyone, friends and people in your universes, only friends, or no one. People in the same room always see you.

![Three screens: friends online with the room each is in, requests with Accept, Ignore and Block, and the privacy choices.](../../../media/pitches/new-home/strip-people.webp)

## Universes, worlds, rooms and pages

- A **universe** holds worlds, and a world holds rooms. Places shows every universe you belong to, with your role in it.
- A universe's page has its rooms, its people and its **Library**. Only members can open the Library or see what is in it. Someone who leaves loses it, old links too, and the universe keeps its copy.
- To share a page with two universes you add it to each one. Each keeps its own copy.
- Who can open a page your Bricks made is unchanged: just you, people in that chat, or anyone with the link.

![Three screens of one universe: its rooms with map pictures, its people, and its Library.](../../../media/pitches/new-home/strip-universe.webp)

## On a computer, and in Arabic

![On a computer: the five tabs and the chats on the left, the room beside them.](../../../media/pitches/new-home/chats-desktop.webp)

![Three screens in Arabic, right to left: chats, places and a room's card.](../../../media/pitches/new-home/strip-arabic.webp)

## What stays the same

- **In a room:** bubbles, video, screen share, raise hand, stages and broadcasts, the map editor.
- **Guests, and rooms embedded in other sites,** see Universe as today, after the new first visit.
- **Every tool of today still has a place.** We listed 81 rows, checked against 619 things a person can do in Universe and all 72 pages of Orbit.

## Orbit

Orbit keeps the pages for running a place: members, roles, visitors, safety and editing. Its own bar of tabs goes away inside Universe, because the five tabs replace it. Everyday screens move into Universe one at a time, and an old copy goes only when the new one is proven. [Orbit in the new home](https://github.com/BAWES-Universe/universe-ux/blob/claude/project-thread-n12mt0/handbook/plans/new-home/orbit.md) shows every page beside today's, as drawings.

## Drawn, not built yet

These still open today's screens. **Nothing merges while this list is open.**

| What | The drawing |
|---|---|
| New room, world or universe | One page with pictures of real maps |
| Things you made, and sharing one | Where each thing is shared, on one page |

![Drawings, not built: picking a map from pictures of real maps, naming the new room, and sharing a page.](../../../media/pitches/new-home/strip-drawn.webp)

## What we know and what we do not

- **Speed, new against today, for the same job.** A local test on 23 December, in a browser that imitates a slow phone which already has the app. Opening Universe until your chats are open: 1.9 seconds against 5.8. Until your first message is sent: 2.8 against 6.9. Until you stand in the room: 5.5 against 6.1. Two things take slightly longer than today: a guest who comes back with a link waits 2.4 seconds against 2.2, and somebody new can type their name after 5.6 against 5.4. That new person is then in the room sooner, by 0.2 to 3.6 seconds. [How it was measured](build-and-checks.md#speed)
- **Not checked yet:** a real iPhone or Android phone, many people at once, the voice and video servers, Firefox and Safari, screen readers.
- **Undoing it is cheap.** The dev server goes back by itself when the experiment's label is removed. No data is lost.

## Read more

- [What to try on the dev server](try-it.md)
- [Pictures](pictures.md), one screen at a time, today and new
- Every screen and where it goes: [part 1](every-screen-1.md), [part 2](every-screen-2.md)
- [How it is built, checked and undone](build-and-checks.md), with the pull requests
- [Issue #173](https://github.com/BAWES-Universe/universe-ux/issues/173), where opinions and votes go
- [Decision #174](https://github.com/BAWES-Universe/universe-ux/issues/174), what the owner agreed to and what is not decided
