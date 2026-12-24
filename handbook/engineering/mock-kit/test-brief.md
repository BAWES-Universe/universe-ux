# Codex test brief: rebuild the approved Invite mock

Give this to Codex (Luna is enough for a mock), together with `STYLE-KIT.md` and `starter.html`.
Goal: see whether Codex, given our kit, makes a mock that looks like ours. We compare its page side by side with the
original section Khalid approved ((private page, link not copied)).
Do NOT give Codex that page's HTML: the test is building it from the kit and the words below.

---

## Brief for Codex (paste from here)

Read `STYLE-KIT.md` fully, then copy `starter.html` to `invite-test.html`, delete the worked example, and build the page
below using only the starter's classes, tokens and icons. Do not change any game code. Do not commit anything.

**Page title:** "One Invite". Eyebrow: "Player card · Calling someone over".
Muted line: "Two guests, Sara and Ali, in the same world. Today on prod next to what's new."

**Answer box** (`.answer`, `.tag.new` "Proposal"): big sentence "One button called Invite. It does what Ring does
today, and now also works for guests and anyone in your world." Bullets:
- Same world, any room: anyone can invite anyone, guests too.
- Another world: friends, and members of a world you both belong to.
- Always: 30 seconds, never while Busy or Do not disturb, never from someone you blocked, a 10 minute wait after a no.

**Compare rows** (`.compare`, columns Today / New / After yes; the New cell gets `.good` where it widens reach):
1. Same room: Friends only, both signed in / Anyone, guests too / Walks to you
2. Same world, other room: Friends only, both signed in / Anyone, guests too / Goes to your room, then walks to you
3. Another world or universe: Friends only, both signed in / Friends, and members of a world you both belong to. Both signed in. / Goes to your room, then walks to you
4. Guests across worlds: No / No. A guest has no account. / Not offered

**Four phones** (same map in all: wall, purple rug left, desk top right, plant right; Sara at left 110 top 290, Ali at left 300 top 300):
1. `Today` "Sara (guest) taps Ali (guest)". Caption: "Only Walk to, and Block or report under ⋯." Player card for Ali,
   Ali selected, bar = Walk to + ⋯.
2. `New` "Invite next to Walk to". Caption: "Two people with a plus, so it never looks like Add friend. The card closes
   and a pill says it's waiting, with Stop." Same card, bar = Walk to + **Invite** (users-plus icon, green ring) + ⋯.
   A toast at the top: users-plus icon in lilac, "Inviting Ali · 24 s", then a Stop pill. Screen note at the bottom:
   "Card and pill shown together for the mock".
3. `New` "Ali sees the invite". Caption: "Come over walks him to Sara. Busy, Do not disturb or blocked: it never shows."
   Dashed yellow walk path from Sara to Ali. Raised popup at the top: Sara's face in a countdown ring (about 80% left),
   title "Sara invites you over", place line with pin "In this room", lilac users-plus icon at the right,
   pills "Come over" (main, send icon) and "Not now".
4. `New` "Invite in People". Caption: "Replaces the bell. Shows on everyone in your world, guests too, and on friends
   elsewhere." People sheet (68% high), chips Everyone (on) / Friends. Sections and rows:
   - THIS ROOM: Ali, "Guest", walk icon + Invite icon (green ring)
   - ELSEWHERE IN THIS WORLD: Noor, "Guest · Meeting room", door icon + Invite icon (green ring)
   - FRIENDS IN OTHER WORLDS: Mona, "Café · Design Studio", door icon + Invite icon (no ring)
   - small note at the bottom: "Green ring = new: can't be rung today. All three used to be a bell."

**Desktop frame** "Desktop · Sara's screen": Ali's player card top right (width 360) with Walk to + Invite (green ring) + ⋯,
and the "Inviting Ali · 24 s" toast with Stop at top centre.

**Decide**: "Build one Invite as shown?" Options: Yes (Recommended) "Build it as drawn." / Change "Tell me which line to
change." / No "Keep Ring as it is today."

Then run the checklist in section 6 of `STYLE-KIT.md`, and send the full HTML of `invite-test.html` to the coordinator
with a two-line report (size, anything you had to invent).

---

## How we judge it (coordinator)

Publish Codex's page as an Artifact and show Khalid the two side by side (phone 1 to 4 and the desktop).
Pass = same look at a glance: ink background, same card, pills, toast, sheet, icons; no invented colours or emoji;
nothing cut off at 428 wide. If it passes, Codex can draft decision mocks from now on, using this kit.
