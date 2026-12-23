# How the new home is built, checked and undone

[The plan](README.md) · [Pictures](pictures.md) · Every screen: [part 1](every-screen-1.md), [part 2](every-screen-2.md)

State on 23 December 2026, for game `33172dfc` and Orbit `e42b50c9`. The pull requests are always newer than this page.

## Where the work is

| What | Where | State |
|---|---|---|
| The experiment | [game #2375](https://github.com/BAWES-Universe/workadventure-universe/pull/2375) and [Orbit #1218](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1218) | Drafts, for trying on the dev server only. The two go up together |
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
| The app's own tests, 8,591 | Pass on this version |
| No regressions: 412 checks of what people can do in today's app, in a browser, on a phone and again on a computer | Phone: 306 pass, 30 fail, 76 do not apply. Computer: 332 pass, 30 fail, 50 do not apply. The run found two small faults of the new home, both fixed: the microphone in use was not marked in the device list, and a sentence showed on the Go live page while everything was off. The checks that still fail were run on today's app too. They stop at the same step there, or they describe a screen that changed before this work, or they need a real microphone |
| Two people at once, phone and computer | Looking in shows "1" to the person inside, no name. Walk in, conversation, Leave. A talk on a stage, heard while looking in, on a phone and a computer. Editing a room and a broadcast to someone looking in: on an earlier version |
| Every new screen, on a phone, a small phone, a phone on its side, a computer, and in Arabic | Looked at one by one beside its drawing |
| Speed on a slowed phone, app already installed, local, 22 December | Chats in 2.2 s. Today's first screen, which is the room, in 9.6 s. These are two different milestones, not a speed comparison. The room itself: 5.8 s against 9.3 s |
| Browser tests with a real sign-in, 118, on 22 December | 108 pass. 7 fail in the same way on today's app in that test setup. 3 could not run there |

## What was not checked

- A real iPhone or Android phone.
- The dev server with real rooms and many people.
- The voice and video servers.
- Firefox and Safari.
- Screen readers. Keyboard only was tried on a few screens.
- The Library with real accounts: a member of two universes, someone who left with an old link, a non-member.
- The same job timed on both builds: opening until a first reply is sent, a guest's support link until they can talk, opening until one stands in the room.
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
