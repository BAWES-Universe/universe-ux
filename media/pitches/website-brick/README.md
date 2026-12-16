# Mocks for the Website Brick proposal

Everything in this folder is a **mock**: drawn in the Universe look, not a render of a real component. It approves no limit, number, price or plan. The company, its sites, the visitors and the snippet key are made up ("Lumen Tutors", `*.example` addresses). No frame holds a real key, email or anyone's data.

Frames labelled **TODAY · RECONSTRUCTED** are drawn from the facts in ux #43 (Prism's check 3 on v0.5.5) and a read of the game and Orbit code on 16 Dec, not captured from a live screen. Frames labelled **PROPOSED · MOCK** show the proposal.

| File | What it shows |
|---|---|
| `1-desktop.png` | Desktop, 1440 px. A: today, the page has no chat and the path into Universe reaches Universe's own guest Brick, not the company's. B: the bubble, closed. C: first open, what happens to the visitor's words, before anything is saved. D: chatting with the owner's Brick, with a file. E: "Talk to a person": the visitor checks who gets it and exactly what goes (question, chat, file) before Send. F: received, shown only after the team's side confirms it arrived. G: couldn't send, nothing went. H: delete, which removes the bubble's copy and says the team keeps the copy it already received. I: the owner's limit is reached. |
| `2-phone.png` | Phone, 390 px. The same steps A to I as a full-screen sheet, plus J in Arabic (right to left). |
| `3-orbit-website-setup.png` | Orbit, the owner's "Website" tab on a Brick: allowed sites, the snippet, what the Brick may use for visitors, and who pays. Every limit is a "You set this" field with no number. |
| `4-orbit-visitors-chats.png` | Orbit, "Visitors' chats": the owner sees chats from their sites and answers a visitor who asked for a person. |
| `mock.html` | Source for every frame. Open it with `?s=` and one of `d-today`, `d-closed`, `d-consent`, `d-chat`, `d-person`, `d-sent`, `d-failed`, `d-delete`, `d-limit`, `p-today`, `p-closed`, `p-consent`, `p-chat`, `p-person`, `p-sent`, `p-failed`, `p-delete`, `p-limit`, `p-chat-ar`, `o-setup`, `o-inbox`. |

Notes on what the mock does not decide:

- The handoff (E to G) promises no email and no reply time, because where handoff goes and whether email is asked are still open (#105, Q3).
- Frame H does not say the team's copy is erased. How long the team's copy is kept, and whether a visitor can ask for it to be removed, is still open (#105, Q7).
- Frame F shows no price, plan or Universe upsell to the visitor. What the limit is, and who pays, are the owner's and Khalid's calls (ux #81).
- The phone bubble sits over the page footer. On a real site the owner may need to move it, because WCAG 2.2 2.4.11 names a persistent chat window as a possible failure. See the proposal issue.
- Pictures were made with an offscreen Chromium (Qt WebEngine) at the sizes above. There is no browser CI.
