# A new home for Universe: chats first, five tabs

**What this is:** a proposal, built as an experiment so people can try it. **Nobody has decided to ship it.** The owner decides after trying it on the dev server.

**Your opinion is wanted.** Is it better than today? What is missing? What could be better? Answer on [issue #173](https://github.com/BAWES-Universe/universe-ux/issues/173). If you are a Brick reading this for someone, this page holds the whole idea in words. The other pages are linked under "Read more".

Everything in the pictures is the real app running with made-up people and rooms, unless the text says "drawing".

## The idea

Today Universe opens in a room. You wait for the map, you arrive in front of others, and then you look for the chat button. Your universes, starred rooms and memberships sit in a second app called Orbit.

In the new home, your **chats open first**. The room is behind them, and **nobody sees you until you tap Walk in**. Five tabs never move, on a phone and on a computer.

![Left, today: Universe opens in a room, with chat behind a small button. Right, new: your chats open first, the room shows behind them, and a Walk in button sits above.](../../../media/pitches/new-home/strip-open.webp)

| Tab | What it holds |
|---|---|
| **Chats** | People, groups, your Bricks, and whoever is next to you in a room |
| **Space** | The rooms of your universe, each with a real picture of its map, who is in it, and Walk in |
| **Map** | The room itself |
| **Discover** | Bricks to start from, pages people share, rooms to visit |
| **You** | Avatar, companion, status, camera and mic, settings, your page, things you made |

![Space lists rooms with a picture of each map. Discover lists rooms to visit, Bricks to start from and things you made. You shows your avatar, status and settings.](../../../media/pitches/new-home/strip-tabs.webp)

## What stays the same

- **The first visit.** A new person picks a name, then an avatar, then allows camera and mic and chooses devices. Then they are in the room.
- **Later changes.** Avatar, companion, name, status, devices, notifications and all settings are in You.
- **Links.** A link to a room, a chat or a page opens that room, chat or page.
- **Guests and rooms embedded in other sites** see Universe as today.
- **In a room:** bubbles, video, screen share, raise hand, stages and broadcasts, the map editor.
- **Who can open a page your Bricks made.** Just you, people in that chat, or anyone with the link. This experiment changes none of it.

![First visit, three screens: name, avatar, camera and mic.](../../../media/pitches/new-home/strip-first.webp)

## How universes, worlds, rooms and pages fit

- A **universe** holds worlds, and a world holds rooms. Space shows them in that order.
- You can belong to **several universes**. Space will show each one with your role in it.
- A page can be shared with the **members of a universe** through its team Library. Every member can open it. Someone who leaves loses it, and the universe keeps it. To share a page with two universes you add it to each one, and each keeps its own copy.
- A page can also be listed on Discover for everyone.
- The team Library and Discover screens are being built in their own releases ([#2361](https://github.com/BAWES-Universe/workadventure-universe/pull/2361), [#2340](https://github.com/BAWES-Universe/workadventure-universe/pull/2340)). The new home gives them their place: Library in Space, listed pages in Discover.

## What is still missing

We listed every screen: 79 rows, checked against 619 things a person can do in Universe and all 72 pages of Orbit. 20 rows have no good place yet. **Nothing merges while this list is open.**

| Missing | Where it goes |
|---|---|
| Your other universes and your memberships, with your role | Space |
| Rooms you starred, and a star to tap | Top of Space |
| Rooms you visited lately | Top of Space |
| Live now, for every room you can enter | Top of Space |
| One search for every universe, world, room and person | Space |
| The team Library of a universe | Space, on that universe |
| Rooms, worlds and universes to visit, with map pictures | Discover |
| Invitations and reports waiting for you | You |
| First steps for a new person | You, until they are done |
| Orbit's own You, Orbit and Space bar | Goes away when Orbit opens inside Universe |
| Orbit's window on a phone, which leaves a strip of the old screen | Fills the screen, with one way back |
| Orbit's menu, and the three groups of administrator pages | One row in You, for administrators |
| New room, new universe and new world, and real map templates | One page with map pictures |

**Orbit has to change too.** Today it repeats the tabs, as the picture shows. It should keep only the pages for running a place: members, roles, visitors, safety and editing.

![Orbit opened from the new home. Its own You, Orbit and Space bar sits right above the new tabs, and a strip of the old screen shows on the left.](../../../media/pitches/new-home/strip-orbit.webp)

**Making a room needs pictures.** Today it is a form with words, and the templates that ship with Universe all open the same empty island. The right side is a drawing, not built, and waits for its own yes.

![Left, today: the New room form, templates as words. Right, a drawing: templates as pictures of real maps, a name and one button.](../../../media/pitches/new-home/strip-room.webp)

## What we know and what we do not

- On a slowed phone in a local test, chats opened in 2.2 seconds. Today the first screen takes 9.6. The room itself took 5.8 seconds against 9.3.
- **Not checked yet:** a real iPhone, the dev server with real rooms, the voice and video servers.
- **A known flaw, today and in the new home:** at the bottom edge of a map, the buttons on a phone cover your avatar.
- **Undoing it is cheap.** The dev server goes back by itself when the experiment's label is removed. No data changes.

## Read more

- [Pictures](pictures.md), one screen at a time, today and new
- Every screen and where it goes: [part 1](every-screen-1.md), [part 2](every-screen-2.md)
- [How it is built, checked and undone](build-and-checks.md), with the pull requests
- [Issue #173](https://github.com/BAWES-Universe/universe-ux/issues/173), where opinions and votes go
- [Decision #174](https://github.com/BAWES-Universe/universe-ux/issues/174), what the owner agreed to and what is not decided
