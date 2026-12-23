# How the new home is built, checked and undone

[The plan](README.md) · [Pictures](pictures.md) · Every screen: [part 1](every-screen-1.md), [part 2](every-screen-2.md)

State on 23 December 2026. The pull requests themselves are always newer than this page.

## Where the work is

| What | Where | State |
|---|---|---|
| The experiment | [game #2375](https://github.com/BAWES-Universe/workadventure-universe/pull/2375) | Open, for trying on the dev server only |
| Looking in is not a visit | [Orbit #1123](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1123) | Has to be released before the experiment could ever merge |
| Faster first room | game [#2301](https://github.com/BAWES-Universe/workadventure-universe/pull/2301), [#2304](https://github.com/BAWES-Universe/workadventure-universe/pull/2304), [#2305](https://github.com/BAWES-Universe/workadventure-universe/pull/2305) | Open, independent of the new home |
| Discover screens | [game #2340](https://github.com/BAWES-Universe/workadventure-universe/pull/2340) | Open, its own release |
| Team Library screens | [game #2361](https://github.com/BAWES-Universe/workadventure-universe/pull/2361) | Open, its own release. Combines with the experiment without a conflict in the text of the code. Not run together yet |
| Orbit without its own bar, inside Universe | Not opened yet | Next to build |

## Rules of the experiment

1. One builder works on the branch. Everyone else reviews, so two people never edit the same files.
2. No switches and no hidden options. People either have it or they do not.
3. Nothing is removed. A tool that moves keeps working in its old place until its new place works.
4. Nothing merges while a row in [the list](every-screen-1.md) says Missing, and not before the owner has tried it and said yes.

## What was checked

| Check | Result |
|---|---|
| The app's own tests, about 8,200 | Pass |
| The automatic checks on the pull request | Pass at `3dda6749` |
| Browser tests with a real sign-in, 118 | 108 pass. 7 fail in the same way on today's app in that test setup. 3 could not run there |
| Two people at once, phone and computer | Editing a room, bubbles, videos, and a broadcast to someone who is only looking in |
| Speed on a slowed phone, app already installed, local test | Chats in 2.2 s (today 9.6 s for the first screen). Room in 5.8 s (today 9.3 s) |
| First visit, sign-in, coming back, all five tabs, companion, settings, with Orbit | Works. Pictures are on [this page](pictures.md) |
| Who can open a page a Brick made | The experiment changes no file of that part. Team Library not tried inside it yet |

## What was not checked

- A real iPhone.
- The dev server with real rooms and many people.
- The voice and video servers.
- Firefox and Safari.
- Brick calls while only looking in. There is a test for the code, but nobody tried it in a running app.
- Arabic, right to left.
- Screen readers and keyboard only.

## How to undo it

Take the `on-dev` label off [game #2375](https://github.com/BAWES-Universe/workadventure-universe/pull/2375). The dev server returns to the normal version by itself. Then close the pull request. It changes no stored data and no settings, and it never touches the live site.

## Who looks at what

A reviewer takes an area by saying so on [issue #173](https://github.com/BAWES-Universe/universe-ux/issues/173). The builder does not review their own work.

| Area | What to look at | Reviewer |
|---|---|---|
| A. Opening and coming back | What opens first, looking in, Walk in, Leave, first visit | Open |
| B. Chats, C. People, D. Bricks | Does Chats hold everything people use a chat app for? | Open |
| F. Rooms and the map | Universes, worlds, rooms, memberships, stars, live now, search, making a room | Open |
| G. Voice and video | Camera, mic, bubbles, stages while you look in and after you walk in | Open |
| H. Making and sharing | Things you made, who can open them, team Library, Discover | Open |
| I. Orbit | What moves into the tabs, what stays, the double bar | Open |
| L. Foundations | Arabic, screen readers, keyboard, small phones, slow networks | Open |
