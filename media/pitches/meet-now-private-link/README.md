# Meet now: a private call link (SB-038, #79)

Proposed mock, made-up people. Not approved, not built. Pictures: `board.png` (Today and Proposed), `hard-cases.png`. Source: `index.html`.

**Was this the owner's own ask?** Half traced.
- Calling someone you already know, straight from the chat: yes, his decision of 3 Dec 2026 (entry design record, D7).
- A private link for someone outside Universe: no words of his were found. It first appears in a GPT brief of 15 Dec 2026, was then listed as the owner's direction, and #79 copied that. The project chat itself was not searched.
- On 4 Oct 2026 he chose "ring a friend, they come over" instead of Discord-style calls. That design shipped and stays.

**Today** (game 0.5.8, `ddc3a207`)
- The only invite is a link to a room (`InviteFooter.svelte`). Its text already says "No download, no account needed", so #79 is wrong that a guest needs an account. What stands in the way is the name, the avatar and the walk on the map.
- The Call button exists only in a Brick's chat (`RoomTimeline.svelte`, `canCall`), not between two people.
- Frame 1 is RECONSTRUCTED from code. Frames 2 to 4 are CAPTURED (dev build, guest, 3 Dec 2026, from A-J23).

**Proposed**
- "Meet now" is a second choice in the same Invite panel. The room link is unchanged.
- The guest sees who invited them, types a name, and starts with mic and camera off. The host lets each person in, so a forwarded link only lets a stranger ask.
- The link stops when the host ends the call. A removed guest cannot return with it.

**How others do it:** [Google Meet](https://support.google.com/meet/answer/9303069?hl=en) (no account: type a name, ask to join, someone lets you in) and [FaceTime links](https://support.apple.com/en-gb/109364) (name, Continue, Join, wait for the host).

**Not proven:** that a call can run without joining a room. Check this before any build.

**Question for the owner:** Should someone outside Universe be able to join a call from a private link, without the map? Recommended: yes, with the host letting each person in.
