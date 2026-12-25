# Short answers, numbered reports, Kuwaiti Arabic heard right (SB-059, #121, D-J06 and D-J07)

Proposed mock. Every chat, name, number and voice note is made up. It replaces the 2 Dec 2026 pictures, which were based on real chats. Not approved. Pictures: `1-short-answers.png`, `2-reports.png`, `3-arabic-voice.png`. Source: `index.html`.

**Today** (game 0.5.8, `ddc3a207`), RECONSTRUCTED from code with made-up words
1. The only length rule is "the length of a chat message" (`bots/ai/brickRules.ts`, `systemPrompt.ts`).
2. The line under the answer already says "Sent to the Universe team · See what was sent" (`BrickReportLine.svelte`). Only the number is missing: the Brick is told it was sent, never which report (`ReportTools.ts`).
3. The words heard already show in the voice note. With no fixed voice language no language is suggested to the listening service (`SonioxNotes.ts`), so a short Arabic note can come back as another language.

**Proposed**
1. Answer first, one to three short sentences, more only when asked. Warnings, costs and asking for a yes are never cut. Files a Brick makes are not shortened.
2. The number joins the line, and only when the server gave one. Not confirmed: no number and never "sent". Taken back: the number goes.
3. The Brick expects the languages the person writes to it in. If it still cannot make the note out, it says so once and does nothing else.

**Already on the way:** game #2322 with Orbit #1152 (open, not merged) add a private receipt like `RC-4A19C2E0` inside "See what was sent". This mock uses that same number on the line, so no second number is invented. The state wording builds on the copy brief posted on #121.

**How others do it:** [Zendesk](https://support.zendesk.com/hc/en-us/articles/4408831473562-How-do-I-edit-the-automatic-response-sent-to-someone-who-submits-a-ticket) puts the request number in its first reply. [Soniox](https://docs.soniox.com/stt/concepts/language-hints) says to give language hints when you know the likely languages; they guide it and do not block others.

**Not proven:** how well Arabic is heard. That needs real clips, before and after, never published. The Arabic words need a native read.

**Question for the owner:** Build all three as drawn? Recommended: yes.
