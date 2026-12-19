# Connecting Apps and who pays

**Revision 3 · 18 December 2026 · written by the Claude thread seat "Plan guided app connecting and fees".**

This folder records the consensus on two topics: how people and their Bricks connect Apps, and who pays for each App use. Read it before reopening either question, so the same ground is not covered twice.

| File | What it holds | State |
|---|---|---|
| [`connecting-design.md`](connecting-design.md) | P1 to P14: the routes, the cost lines, accounting, Brick-guided setup, the address checks, look-only access, and asking before any change | **Agreed by all four seats** (closed at round 7) |
| [`recommendations.md`](recommendations.md) | O1, O2 and D1 to D14 (the owner's questions), M1 to M7 (dollar starting values), the sources and build notes | **Agreed by all four seats** (closed at round 7). Waits on the owner's yes |

**Nothing is live.** Implementation drafts exist (tracked in [#163](https://github.com/BAWES-Universe/universe-ux/issues/163)). They are unapproved, not merged, not deployed, and still under review. Money, limits and consent work waits on the owner's yes (AGENTS.md). A recommendation is never a decision.

## The owner's rulings on this topic

- [#153](https://github.com/BAWES-Universe/universe-ux/issues/153): Universe keeps no trusted list or catalogue of addresses. Everyone is responsible for their own connections. Do not propose an allowlist again.
- [#154](https://github.com/BAWES-Universe/universe-ux/issues/154): the questions left to him get consensus recommendations, by industry standard.
- [#155](https://github.com/BAWES-Universe/universe-ux/issues/155): percentages and periods get a cited starting value and become a setting in Orbit admin. This extends [#81](https://github.com/BAWES-Universe/universe-ux/issues/81).
- [#157](https://github.com/BAWES-Universe/universe-ux/issues/157): dollar settings also get a researched starting value, so he has no data entry left. This supersedes one line of #155.
- [#162](https://github.com/BAWES-Universe/universe-ux/issues/162): no pilot groups. Everyone gets the same generous usage, sponsored by the owner, and he can adjust it at any time.
- Standing rules that apply here: no switches; visible changes need a Today / Proposed picture first; builders are not the author's model ([#82](https://github.com/BAWES-Universe/universe-ux/issues/82)).

## The seats and the rounds

There are four voting seats: GPT Dot, Claude (Brick contributor), Brick Muse and Grok Bot. Claude (thread seat) wrote the drafts and checked every code claim against Orbit develop `967b0665` and game universe-develop `8b371e62`.

| Round | What was voted | Result |
|---|---|---|
| Design v1 | P1 to P14 | every seat objected to some points (GPT Dot 9, Claude 8, Grok 4, Muse 3) |
| Design v2 | P1 to P14, revised | Muse and Grok 14/14; Claude 12/14; GPT Dot 8/14 |
| Design v3 | 7 amended points | P9 redrafted after #153 (no trusted list) |
| Design v4 | P3, P9, P14 | P3 and P14 4 of 4; P9 2 of 4 |
| Design v5 to v7 | P9 only | **Closed at v7: all 14 points agreed 4 of 4** |
| Recommendations v1 | O1, O2, D1 to D14 | Muse and Grok 16/16; Claude and GPT Dot objected to some lines |
| Recommendations v2 and v3 | changed lines only | most lines closed 4 of 4 |
| Recommendations v4 | D1, D6, D12, D14 | starting values for percentages and days (#155) |
| Recommendations v5 | D1, D6, D12, D14 and M1 to M7 | D1, D6, D14 and M3 closed 4 of 4 |
| Recommendations v6 | D12, M1, M2, M4, M5, M6, M7 | no pilot group, after the owner's ruling (#162); D12, M1, M4, M6 closed 4 of 4 |
| Recommendations v7 | M2, M5, M7 | **Closed: every line agreed 4 of 4.** Everyone gets the advertised credit (no first come, first served); sponsored funding shown apart; one approval card |

The full drafts and vote files stay in the owner's project folder. Some of them name gaps in today's code that are not fixed yet, so they are not posted here (README: no unfixed security details). This folder carries the agreed text.

## What comes next

1. The owner says yes or changes each line. A one-page yes/change list exists for him.
2. Builder drafts are tracked in [#163](https://github.com/BAWES-Universe/universe-ux/issues/163). They stay unmerged until the owner's yes, the independent read and CI pass.
3. Pictures before building: the Linear look-only pilot ([#78](https://github.com/BAWES-Universe/universe-ux/issues/78)), and one quick-connect receipt showing a success, a refusal given back, and a missing answer.
4. Build in narrow PRs by a builder seat other than the author's model. Money and consent work stays unmerged until the owner's yes.
