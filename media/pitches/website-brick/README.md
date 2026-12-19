# Mocks for the Website Brick proposal

Everything in this folder is a **mock**: drawn in the Universe look, not a render of a real component. It approves no limit, number, price or plan. The company, its sites, the visitors and the snippet key are made up ("Lumen Tutors", `*.example` addresses). No frame holds a real key, email or anyone's data.

Frames labelled **TODAY · RECONSTRUCTED** are drawn from the facts in ux #43 (Prism's check 3 on v0.5.5) and a read of the game and Orbit code on 16 Dec, not captured from a live screen. Frames labelled **PROPOSED · MOCK** show the proposal.

| File | What it shows |
|---|---|
| `1-desktop.png` | Desktop, 1440 px. A: today, the page has no chat and the path into Universe reaches Universe's own guest Brick, not the company's. B: the bubble, closed. C: first open, what happens to the visitor's words, before anything is saved. D: chatting with the owner's Brick, with a file. E: "Talk to a person": the visitor checks who gets it and exactly what goes (question, chat, file) before Send. F: received, shown only after the team's side confirms it arrived. G: not sure it arrived, because the connection dropped after Send; the bubble checks that same request and offers no resend, so nothing goes twice. H: turned down, shown only when the team's side said no, so nothing was sent and Try again is safe. I: delete, which deletes the chat the visitor sees in the bubble and says the team keeps the copy it already received. J: the reply limit is reached, drawn on today's reply limit card pattern with its "Ask the maker" style button, here "Send to the team". It shows no reset time and promises no reply. |
| `2-phone.png` | Phone, 390 px. The same steps A to J as a full-screen sheet, plus K in Arabic (right to left). The round bubble leaves the footer's links clear. |
| `3-owner-today.png` | Today, reconstructed: the owner's Brick page in the game (Chats, then Bricks, then the Brick). Look, name and line, the stacked parts, then Delete. Nothing puts the Brick on a website. The briefs under each part are made up. |
| `4-owner-website.png` | Proposed: two new parts on that same page, Website and Visitors' chats. Website opens its own page: allowed sites, the snippet, what the Brick may use for visitors, and who pays. Who pays is the owner's choice, decided by Khalid (#105 Q2): Universe AI (the owner's allowance) or the owner's own key, with nothing picked for them. Limits are blank "You set this" fields. Rows that hang on an open question say so instead of answering it. |
| `5-owner-visitors-chats.png` | Proposed: Visitors' chats, from the Brick page to the list to one chat. No email is shown or collected. "Reply as you" is marked proposed, because how a reply reaches the visitor is open (#105, Q3). |
| `mock.html` | Source for every frame. Open it with `?s=` and one of `d-today`, `d-closed`, `d-consent`, `d-chat`, `d-person`, `d-sent`, `d-unsure`, `d-failed`, `d-delete`, `d-limit`, `p-today`, `p-closed`, `p-consent`, `p-chat`, `p-person`, `p-sent`, `p-unsure`, `p-failed`, `p-delete`, `p-limit`, `p-chat-ar`, `o-today`, `o-setup`, `o-inbox`. |

Notes on what the mock does not decide:

- The handoff (E to H) promises no email, no reply time and no reply in the bubble, because how the team answers and whether email is asked are still open (#105, Q3). The receipt (F) says only that the team has the question.
- Frame I promises only to delete the chat the visitor sees. Which stored copies on Universe's server a delete also covers, how long Universe's copy and the team's copy are kept, and whether a visitor can ask the team to remove theirs, are still open (#105, Q7). Once agreed, the frame should name exactly which copies go.
- Frame J shows no price, plan or Universe upsell to the visitor, and no reset time: a time should show only when the active limit supplies it and no other hold remains. The limit values are the owner's to set (ux #81), and the frames leave them blank.
- The owner frames (3 to 5) put Website and Visitors' chats on the game's Brick page, where an owner manages a Brick today. If they belong in Orbit instead, they need redrawing in Orbit's own shell.
- On a real site the bubble may still cover something the owner placed in a corner. WCAG 2.2 2.4.11 names a persistent chat window as a possible failure, so the owner may need to move it. See the proposal issue.
- Pictures were made with an offscreen Chromium (Qt WebEngine) at the sizes above. There is no browser CI.
