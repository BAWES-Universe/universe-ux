# Brick schools

Pitch for [#146](https://github.com/BAWES-Universe/universe-ux/issues/146). An idea for the owner to approve or change. Nothing is built. It narrows the 26 November brainstorm to its recommended first idea.

![Today beside the proposal](board.png)

Picture: `board.png`, source `board.html`. TODAY frames are RECONSTRUCTED from the code of game release 0.5.8 and Orbit release 0.5.8, not captured. PROPOSED frames are MOCK. All people, Bricks, Apps and pages are made up.

## The problem
Two Bricks with the same mind can do the same job very differently. Owners cannot teach well, and nobody can tell if a "better prompt" really helped.

## Today
- A Brick keeps facts about you in Memory, each with Forget. It has no Skills (game `BotDetailView.svelte` lists every group on the Brick page).
- An older improvement loop for bots does compare before and after (`bots/improvement/SelfImprovementLoop.ts`). It is for development only, is off in production, and shows owners nothing. It is not a school.

## The proposal
A school gives a lesson pack: short written steps, practice on made-up data, and a test.
1. The Brick takes the test, takes the lesson, then takes the same test again. A separate marker checks both.
2. It keeps the lesson only if it did better. If not, it says so and nothing changes.
3. A **Skills** row on the Brick page shows Before, After, See the test and Forget.
4. In chat it says when it uses one: "Using what I learned at Universe Academy".

Rules: a lesson never adds permissions or Apps and never changes what needs asking. Lessons are text only. Nothing about you or your chats goes back to the school. The test shows misses too.

## What the code already gives us
The Brick page groups, Memory with Forget as the pattern to copy, and the bot test runner to learn from (`bots/testing/BotTestRunner.ts`). Lesson packs, the marker and the Skills row are new.

## What others do
- Agent Skills are folders of instructions a helper opens only when needed. Their makers advise [installing only from trusted sources](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills), so we start with our own lessons.
- n8n scores a workflow on test cases so you can [compare with earlier runs](https://docs.n8n.io/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality.md).

## Smallest first version
One lesson by Universe Academy, "Look things up with your computer", with one 10-question test, the Skills row and Forget. No outside schools, no shop. If the after score is not clearly better, stop there.

The scores in the picture are examples, not results.

## Question for the owner
Should the first free lesson be taken by itself, with a message in chat and a Forget button? **Recommended: yes**, as the November brainstorm suggested. The other way is a Learn button only.
