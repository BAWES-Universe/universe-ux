# AI inside what people make

Pitch for [#149](https://github.com/BAWES-Universe/universe-ux/issues/149). An idea for the owner to approve or change. Nothing is built.

![Today beside the proposal](board.png)

Picture: `board.png`, source `board.html`. TODAY frames are RECONSTRUCTED from the code of game release 0.5.8 and Orbit release 0.5.8, not captured. PROPOSED frames are MOCK. All people, Bricks, Apps and pages are made up.

## The problem
People ask a Brick for a page that writes, answers or sorts. The page looks right but cannot think. The usual way round it is a secret key inside the page, which anyone can copy.

## Today
- A made page runs in a closed box. It cannot call anything outside (Orbit `lib/artifact-pass.ts`, `connect-src 'none'`), and it saves nothing.
- The one door out is for payments: the page asks, and Universe does the work (game `PagePayments.ts`, Orbit `lib/page-payments-host.ts`).

## The proposal
A page may have **one AI job**, written in plain words and fixed by its maker.
1. The visitor types, taps, and gets a real answer. One line says it is AI and what is sent.
2. The maker sees the job, what goes in and what comes out, and picks what it runs on: **Your Universe AI** or **Your own AI key**. The key is added in Universe, never in the page.
3. The maker picks the uses a day. When they are finished, the page says so and the rest still works. Stop AI ends it at once.

If the job changes, it waits for a new yes. A page cannot turn the job into an open chat, reach the maker's Bricks, Apps or memory, or see who the visitor is.

## What the code already gives us
- The page payment door and its "fixed job" pattern (`AppPageJob`).
- Uses a day for everyone and for each person, already used when people share an App's job (`AppShare`, `AppShareJob`).
- AI keys kept by Universe and lent to a universe (`lib/ai-key-lend.ts`).

New: an AI job on a page, the maker's screen, and the visitor's line.

## What others do
- Lovable: AI in a made app needs no key, and [the owner's workspace pays](https://docs.lovable.dev/integrations/ai.md).
- Claude: people sign in, and [use counts on the visitor, not the maker](https://claude.com/blog/claude-powered-artifacts).

We start with the first, because pages here are often opened by guests with no account.

## Smallest first version
Text in, text out, one job a page, on published pages, with Stop AI. No pictures, no saved chats, no choice of model for visitors.

## Question for the owner
Who pays when a visitor uses the page's AI? **Recommended: the maker**, on their own usage or own key, never a shared pool. The other way is each signed-in visitor, which shuts guests out. Amounts and limits are left to the owner.
