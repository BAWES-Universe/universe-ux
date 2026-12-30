# How the new home is built, checked and undone

[The plan](README.md) · [Pictures](pictures.md) · Every screen: [part 1](every-screen-1.md), [part 2](every-screen-2.md)

On hold since 24 December 2026, until the releases that are waiting are out. State on 23 December, for game `2f6450d0` and Orbit `e42b50c9`. The pull requests are always newer than this page.

## Where the work is

| What | Where | State |
|---|---|---|
| The experiment | [game #2375](https://github.com/BAWES-Universe/workadventure-universe/pull/2375) and [Orbit #1218](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1218) | Drafts, on hold since 24 December and off the dev server. The two go up together |
| Orbit's pages beside today's | [ux #176](https://github.com/BAWES-Universe/universe-ux/pull/176) | Drawings. Nothing built before they are agreed |
| Looking in is not a visit | [Orbit #1123](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1123) | Has to be released before the experiment could ever merge |
| Discover screens | [game #2340](https://github.com/BAWES-Universe/workadventure-universe/pull/2340) | Its own release. Inside the experiment to be tried |
| Library screens | [game #2361](https://github.com/BAWES-Universe/workadventure-universe/pull/2361) | Its own release. Inside the experiment to be tried |

## Rules of the experiment

1. One builder works on the branch. Everyone else reviews, so two people never edit the same files.
2. No switches and no hidden options. People either have it or they do not.
3. Nothing is removed. A tool that moves keeps working in its old place until its new place works.
4. Nothing merges while a row in [the list](every-screen-1.md) still opens an old screen or is missing, and not before the owner has tried it and said yes.
5. Every new screen has its Arabic, right to left view checked before it is built.

## When the work starts again

1. Settle the names first, on pictures, with [what the owner said](README.md) on 24 December.
2. Bring today's Universe into both branches, so every fix made in the meantime is in them.
3. Run every check on this page again. The numbers below are for the versions named above only.
4. Put the label `on-dev` on both pull requests, and check signing in, voice and video on dev.

## Three ways to be near a room

| | A picture of a room | Looking in | In the room |
|---|---|---|---|
| How it starts | A card in Chats, Places or Discover | The room is on screen, and Walk in was not pressed | Walk in, or a link to the room |
| What you get | Its map, how many are there, names of friends and of people in your universes | The same, live, with movement and any broadcast to everyone. A talk on a stage, if you could walk into its audience | Everything |
| Chat, voices nearby, words above heads | No | No, the server does not send them | Yes |
| What the people inside know | Nothing | How many look in, never who | You are there |
| Your camera and mic | Off | Off, and cannot be turned on | As you left them |
| Counted as a visit | No | No | Yes |

A talk on a stage that stands on the map reaches people looking in when they could walk into its audience. They hear the stage nearest to what they look at, get none of its chat, and are not in the list of the people there. It stops when the room is out of view.

## Who sees whom

The server decides, so a name that may not be shown is never sent.

| | Friends | People in a universe with you | Anyone else |
|---|---|---|---|
| Your name in a room you are in, seen from outside it | Yes, unless you chose "no one" | Yes, unless you chose "friends" or "no one" | No, a number. Yes only if you chose "everyone" |
| In the same room | Yes | Yes | Yes |
| Write to you | Right away | Right away. In a universe above a size the owner sets, they ask first, like anyone else. Until a size is set, no universe counts as big | One message without links, which you accept, ignore, block or report. Your yes is for messages only |
| Invite you over | Yes, and you answer each invitation yourself | The same, but not from a universe above that size | No, and accepting a message does not allow it. Only a guest who is in the same world can be asked by anyone, as today |
| Call you from outside a room | Nobody can: Universe has no such call between people today. If it comes, it needs its own yes, apart from messages and invitations | The same | The same |

On cards and in lists, Bricks and guests are only counted. Looking into a room shows its Bricks with their names, and guests stay a number. Someone you blocked, or who blocked you, is never named to you. The owner set these rules on 23 December. How long a first message may be, how many of them can wait, and how often you can ask the same person are settings that administrators change.

## What was checked

| Check | Result |
|---|---|
| The app's own tests, 8,592 | Pass on this version |
| Regression sweep: 412 checks of what people can do in today's app, in a browser the size of a phone and again the size of a computer | Run on game `c2ec976f` and `33172dfc`, which are older than the newest version, and beside today's app at `c1be8eb3`. It is not a clean pass. Phone size: 306 pass, 30 fail, 76 do not apply. Computer: 332 pass, 30 fail, 50 do not apply. The run found two small faults of the new home, both fixed: the microphone in use was not marked in the device list, and a sentence showed on the Go live page while everything was off. The checks that still fail were run on today's app too. They stop at the same step there, or they describe a screen that changed before this work, or they need a real microphone |
| The two faults the sweep found, checked again on `2f6450d0` with the 81 checks of the same three areas | Both stay fixed. 76 pass: one of them only when run again by itself, and one after the check itself was corrected, because it measured a list that was still sliding open. 5 fail, and the same 5 fail on today's app |
| A guest who was never here, with a link to a spot in a room, all the way, on both versions | They go through the first visit, land at that spot, a conversation starts with the person waiting there, and that person hears them. At phone and computer size, on `2f6450d0` and on today's app |
| Two people at once, phone and computer | Looking in shows "1" to the person inside, no name. Walk in, conversation, Leave. A talk on a stage, heard while looking in, on a phone and a computer. Editing a room and a broadcast to someone looking in: on an earlier version |
| Every new screen, in a browser the size of a phone, a small phone, a phone on its side, a computer, and in Arabic | Looked at one by one beside its drawing |
| The first visit, step by step, on `2f6450d0`, with a check for someone who presses Next before the avatars have loaded | 9 pass at phone size and 9 at computer size, 2 do not apply |
| Speed beside today's app | [See below](#speed) |
| Browser tests with a real sign-in, 118, on 22 December | 108 pass. 7 fail in the same way on today's app in that test setup. 3 could not run there |

## Speed

**This is a phone imitated by a browser, not a real one.** The new home at `2f6450d0` and today's app at `c1be8eb3` were built the same way and ran on the same computer on 23 December 2026. The browser had a phone's size, half the computer's speed and a 12 megabit connection. Times are in seconds, from opening the address, and the middle one of the runs.

| The same job | New | Today | Runs of each |
|---|---|---|---|
| Signed in, app already installed: until your chats are open | 1.9 | 5.8 | 5 |
| The same: until your first message is sent | 2.8 | 6.9 | 5 |
| The same: until you stand in the room | 5.5 | 6.1 | 5 |
| A guest who was here before, with a link: until they stand in the room | 2.4 | 2.2 | 20 and 26 |
| The same guest, at the computer's full speed | 1.7 | 1.8 | 6 |
| Somebody's very first visit: until they can type their name | 5.6 | 5.4 | 5 |
| Very first visit, pressing through at once: until they stand in the room | 10.9 | 11.1 | 5 |
| Very first visit, taking six seconds to type: until they stand in the room | 13.7 | 17.3 | 3 |

- **Slower than today:** the app's main script is 5% larger, 0.26 MB more to download the first time. That is where the 0.2 seconds of a first visit come from, and a part of the 0.2 seconds of a returning guest on a slow phone.
- The first visit has two pages where today has three. The room loads while the first page is open, so someone who takes time to type waits less after it.
- Numbers of 22 December, such as 9.6 seconds for today's app, were too high. The test server did not let the phone keep a room's files, as real servers do.
- These are times from one computer. They show the difference between the two versions, and a real phone will have other numbers.

## What was not checked

- A real iPhone or Android phone.
- The dev server with real rooms and many people.
- The voice and video servers.
- Firefox and Safari.
- Screen readers. Keyboard only was tried on a few screens.
- The Library with real accounts: a member of two universes, someone who left with an old link, a non-member.
- How long it takes on a real phone and a real network.
- A guest with an office or support link on a real phone, with the real voice and video servers, and how long it takes until they can talk. This is needed before anyone recommends a release.
- The new words are written in all fourteen languages. English and Arabic were looked at on every screen, German, French and Japanese on a few. The twelve besides English and Arabic were written by Claude, and no native speaker has read them yet. The Library speaks English and Arabic, and the broadcast panel English.

## How to undo it

Take the `on-dev` label off [game #2375](https://github.com/BAWES-Universe/workadventure-universe/pull/2375) and [Orbit #1218](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1218). The dev server returns to the normal version by itself. Then close the two pull requests. Orbit's part adds a few tables to the dev server's own database, and they do no harm if they stay. Nothing here touches the live site.

## Who looks at what

A reviewer takes an area by saying so on [issue #173](https://github.com/BAWES-Universe/universe-ux/issues/173). The builder does not review their own work.

| Area | What to look at | Reviewer |
|---|---|---|
| A. Opening and coming back | What opens first, looking in, Walk in, Leave, first visit | Open |
| B. Chats, C. People, D. Bricks | Does Chats hold everything people use a chat app for? | Open |
| F. Rooms and the map | Universes, worlds, rooms, memberships, stars, live now, search, making a room | Open |
| G. Voice and video | Camera, mic, bubbles, stages while you look in and after you walk in | Open |
| H. Making and sharing | Things you made, who can open them, the Library, Discover | Open |
| I. Orbit | What moves into the tabs, what stays | Open |
| L. Foundations | Arabic, screen readers, keyboard, small phones, slow networks | Open |
