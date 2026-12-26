Codex: mock test (do this AFTER the audio #712 fix and the Invite #713 work). Model: Luna.

Goal: show you can draw a decision mock that looks like our game, so Khalid can see what he is asked to decide. You rebuild an already-approved page from the description below; the coordinator compares it side by side with the original.

WHERE THE LOOK COMES FROM (read these in your universe-develop clone, copy values, invent nothing)
- play/src/front/style/style.scss, the block "Universe brand" (~line 876 on): --u-ink (20 18 30), .u-surface (raised popup: 160deg gradient rgb(31 28 47/.92) to ink, violet edge rgba(167,139,250,.18), purple glow), .u-cta (main button, linear-gradient(90deg,#8629fc,#4156f6)), .u-cta-secondary (glass).
- play/src/front/Components/Icons.ts: our icons are Tabler (stroke 2, round caps). Use the same SVG paths. Invite = users-plus (two people + plus). Add friend = user-plus. Walk to = walk.
- Player card: play/src/front/Components/ActionsMenu/ActionsMenu.svelte (+ WokaMenu.svelte).
- Invite/ring popup with countdown ring and pills: play/src/front/Chat/Components/UserList/RingOverlay.svelte.
- People rows and row buttons: Chat/Components/UserList/FriendRow.svelte, User.svelte, RingButton.svelte, PeopleChips.svelte.
- Popup reference: Components/HelpSettings/HelpCameraSettingsPopup.svelte.

KHALID'S RULES (not in the code)
- Phone first: each phone is drawn at the real 428 x 926 (rounded frame, notch, status bar), then ONE desktop frame (1280 wide, 16:9) under the phones.
- Inside a frame, size everything in units of the real screen so it scales: .screen{container-type:inline-size;--u:calc(100cqw/410)} (desktop: /1280), then width:calc(var(--u)*44). No plain px inside a frame.
- Background of each screen = a simple drawn game map (brown floor with a faint 32-unit grid, dark wall strip at top, a rug, a desk, a plant) with little players + name tags. No screenshots, no PNG files, one self-contained HTML file (Google Fonts allowed: Bricolage Grotesque 800 for headings, Figtree for text).
- Page background ink #0A0814, text #F5F3FF, lilac accent #c4b5fd.
- Today next to New: same scene, same people, only the change differs. Mark new things with a green ring (#4ADE80) and a green "New" tag; "Today" tag is a soft white pill.
- Popup buttons are pills (radius 999). Main = brand gradient, secondary = rgba(255,255,255,.12). Taps 44+ px.
- Icons are plain white glyphs, never on a coloured tile. Faces in lists/popups are circles on a game colour.
- One decision only, at the bottom, one option with a visible "Recommended" tag (brand gradient pill).
- Plain short words. No code, file names, PR numbers or map/tile words in the page text. No emoji, no new colours or gradients, no decoration.

PAGE ORDER
1. Eyebrow + plain title + one muted line (who is in the scene).
2. Answer box: one big sentence + 2-4 bullets.
3. Compare rows / phones with a short caption above each phone / desktop frame.
4. Decide block.

THE TEST PAGE: "One Invite" (eyebrow "Player card · Calling someone over")
Muted line: "Two guests, Sara and Ali, in the same world. Today on prod next to what's new."
Answer box ("Proposal" tag): "One button called Invite. It does what Ring does today, and now also works for guests and anyone in your world." Bullets: Same world, any room: anyone can invite anyone, guests too. / Another world: friends, and members of a world you both belong to. / Always: 30 seconds, never while Busy or Do not disturb, never from someone you blocked, a 10 minute wait after a no.
Compare rows (Today / New / After yes): Same room: Friends only, both signed in / Anyone, guests too / Walks to you. Same world, other room: same Today / Anyone, guests too / Goes to your room, then walks to you. Another world or universe: same Today / Friends, and members of a world you both belong to. Both signed in. / Goes to your room, then walks to you. Guests across worlds: No / No. A guest has no account. / Not offered.
People: Sara purple shirt #8b5cf6, Ali teal #14b8a6, Noor pink #ec4899, Mona amber #f59e0b. Same map in all four phones.
Phone 1, Today, "Sara (guest) taps Ali (guest)": player card at the bottom with Ali's character in a green box, name "Ali", close X, bar = Walk to + ⋯. Caption: "Only Walk to, and Block or report under ⋯."
Phone 2, New, "Invite next to Walk to": same card, bar = Walk to + Invite (users-plus, green ring) + ⋯. Top-centre status pill: lilac users-plus, "Inviting Ali · 24 s", then a coral Stop pill. Tiny screen note: "Card and pill shown together for the mock".
Phone 3, New, "Ali sees the invite": raised popup at the top (u-surface look): Sara's face circle inside a countdown ring about 80% full, "Sara invites you over", pin + "In this room", lilac users-plus at right; pills "Come over" (main, send icon) and "Not now". Dashed yellow walk path from Sara to Ali.
Phone 4, New, "Invite in People": bottom sheet (~68% high), title People, chips Everyone (on, white) / Friends. THIS ROOM: Ali, "Guest", walk + Invite (green ring). ELSEWHERE IN THIS WORLD: Noor, "Guest · Meeting room", door + Invite (green ring). FRIENDS IN OTHER WORLDS: Mona, "Café · Design Studio", door + Invite. Note: "Green ring = new: can't be rung today. All three used to be a bell."
Desktop, "Sara's screen": Ali's player card top right (width ~360) with Walk to + Invite (green ring) + ⋯; the Inviting pill with Stop at top centre.
Decide: "Build one Invite as shown?" Yes (Recommended) "Build it as drawn." / Change "Tell me which line to change." / No "Keep Ring as it is today."

BEFORE YOU SEND (check each)
- Screenshot at 428 wide and 1280 wide (Playwright in WSL) and look at both. Nothing cut off or overlapping, no sideways scroll at 428.
- Every phone 428 x 926, one desktop frame, Today next to New.
- Only colours, fonts and icons named above or in style.scss/Icons.ts. No emoji.
- One decision with a Recommended tag. One HTML file under 100 KB.
- Do not change game code, do not commit, do not publish.

Send the full HTML to the coordinator with two lines: file size, and anything you had to invent.
