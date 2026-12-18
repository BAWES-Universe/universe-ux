# Connecting Apps and who pays: recommendations (18 Dec 2026)

The owner asked for consensus recommendations, by industry standard, on the questions left to him ([#154](https://github.com/BAWES-Universe/universe-ux/issues/154)). Percentages and days are settings with a cited starting value ([#155](https://github.com/BAWES-Universe/universe-ux/issues/155)). Dollar settings got researched starting values too, at the owner's request on 18 Dec, so nothing is left blank for him to type ([#157](https://github.com/BAWES-Universe/universe-ux/issues/157)).

**These are recommendations, not decisions.** Money and limits are reserved for the owner (AGENTS.md). Nothing here is built or applied until he says yes. Each line shows its state.

- **Agreed (4 of 4):** O1, O2, D2 to D5, D7 to D11, D13.
- **In the closing vote (v5):** D1, D6, D12, D14 and M1 to M7.

## The owner's questions

*State: agreed 4 of 4 (text from round v1).*

**O1. When a person explicitly picks quick connect for a Brick although their own connection exists, does the pick stand?**
Recommend: **yes.** Own-first stays the default. A deliberate pick stands, with the payer line shown on the card, and the one-time switch offer from P3. It is never overridden silently.
Practice: own keys are the default and preferred route, but the customer keeps the choice and can see it [S1, S2].

*State: agreed 4 of 4 (text from round v2).*

**O2. Offer the App's own connection first.** Offer it first when it can do the job with the access needed. Label it "No Universe connector fee", never "free": the App's own plan and the Brick's normal use still apply. An eligible quick connect stays clearly visible as the second option. [S2, agreed P1 and P4]

*State: in the closing vote (v5).*

**D1. The fee when someone uses quick connect with their own key.**
- Universe pays it as a cost of running the platform. It never stops a person's use by itself.
- Keyed quick connect stays outside the member allowance and credit. Its provider cost is tracked separately.
- Authorised admins are alerted when the Universe-paid App spending reaches each **admin alert level**. The levels are a setting in Orbit admin, as percentages of the Universe-wide Limit, starting at **80% and 100%** (S3: Zapier alerts at 80% and 100% of the limit). Keyed use counts toward these alerts, even though it never counts toward any Limit.
- When the provider account runs out, the routes that depend on it are affected under D11.
- Where the App has its own connection, O2 offers that first.

*State: agreed 4 of 4 (text from round v1).*

**D2. Who pays when quick connect is picked although an own connection exists?**
Recommend: **Universe funds it, counted against the person's monthly allowance (today's per-person Limit), shown as a share of their month.** It is not a separate charge.
Practice: platform-routed use draws from the plan's included allowance [S1, S4, S5, S6].
Amount: the allowance is the owner's, typed from the system.

*State: agreed 4 of 4 (text from round v3).*

**D3. The two quick-connect Limits.** Reserve against both applicable Limits before the call is sent:
- the member allowance uses the dated rate schedule;
- the Universe-wide Limit uses booked plus reserved estimated provider exposure, for eligible calls.

Keep D1's exempt costs visible separately. Release a confirmed non-success from the member allowance without erasing the provider cost. Show an unknown outcome as pending, then reconcile.
*Build note (Claude): settle, release and hold are new lines or rows, never edits. A third outcome value ("unknown") is needed beside ok and failed.*

*State: agreed 4 of 4 (text from round v2).*

**D4. The provider's per-account fee.**
- Universe absorbs it as a cost of running the platform; it is never passed to a person per account.
- An idle quick-connect account is flagged. Before any disconnect is offered, the person sees which Bricks, schedules and grants depend on it.
- Nothing is closed automatically in the first release.
- Reconnecting is a new sign-in under P10, and is never promised as one tap.

No per-person cap on the number of Apps beyond the provider's own. [S2, S9]

*State: agreed 4 of 4 (text from round v2).*

**D5. Instant Apps credit.**
- The free monthly grant and any bought balance are kept as separate balances. The free grant is used first and does not roll over.
- Bought credit never resets with the grant.
- Its expiry, if any, and any markup are the owner's decisions. They are shown before purchase and on the Usage page, never hidden in the price.

Amounts and terms: the owner's. [S5, S6]

*State: in the closing vote (v5).*

**D6. What a person sees.**
- A named remaining allowance, with its balance or units, the reset date, and what stops when it runs out. A bar or percentage is secondary.
- One warning at each **person warning level** and one when the allowance runs out, each once per month. The levels are a setting in Orbit admin, as percentages of the person's allowance, starting at **80%** (S3), with "used up" always on.
- Settled charges are shown in the billing currency. Charges billed outside Universe, or not yet known, are marked separately.
- A person on an own route sees no model cost for an App's tool list; it is part of the Brick's normal model use (D9).

*State: agreed 4 of 4 (text from round v1).*

**D7. Who pays during the silent fallback?**
Recommend: **closed by P14 (agreed 4 of 4).** The fallback is removed. The payer follows whichever route the person picks, by P4.
Practice: where a platform falls back to its own keys, it says so and lets you turn it off [S1]. P14 goes further and asks first.

*State: agreed 4 of 4 (text from round v1).*

**D8. Lent, shared and visitor use.**
Recommend:
- **The person or universe that lends the App pays**, and their Limit counts (today's lender-pays). The lender sees each use.
- A visitor is never charged.
- Visitor use of an owner's App only goes through the narrow per-action sheet already chosen (one named action, fields, audience, a budget, take-back).
- The provider's shared-connection surcharge is part of the lender's line.
- "Counted for {universe}, in Orbit's costs" is reworded to say plainly who pays.
Practice: the organisation adds a connector once and pays; members sign in individually; a shared-key connector uses one credential for everyone [S8]; end users are not charged [S9].
Amount: the sheet's budget is the lender's to set.

*State: agreed 4 of 4 (text from round v2).*

**D9. Model tokens of tool definitions and tool replies.**
- Both stay inside the Brick's normal model use, as the model provider meters them.
- An oversized reply is handled against the model's measured context capacity, not a copied global cutoff. The bot server does this, and Orbit does it only for the routes it calls itself.
- A cut reply is marked incomplete, and the Brick offers the next page or the full result as a protected file. It never acts on part of a result as if it were all of it.
- When two routes can do the same job, capability and permission come first, and a much higher cost is explained.
- Tool definitions are deferred where P13's measurement shows it is cheaper.

[S12, S1]

*State: agreed 4 of 4 (text from round v1).*

**D10. Provider items not modelled yet** (shared-connection calls, proxy calls, trigger events, sandbox tokens, add-ons).
Recommend: **kept off until each is in the price table and shown on the card.** Then each is decided like D2.
Practice: extra features are off by default and charged only once turned on [S1].

*State: agreed 4 of 4 (text from round v2).*

**D11. The provider account's limit is reached.**
- What stops is every route that depends on that provider account, **including quick connect with the person's own key**. Independent own connections (the App's own, key Apps, GitHub) keep working.
- Calls already accepted finish only if the provider accepts them.
- A pause is told apart from a failure.
- The person sees one line and is offered alternatives without any switch (P14). Admins are alerted.

[S5, S3]

*State: in the closing vote (v5).*

**D12. Failed, partial and retried calls.**
- One stable Universe id deduplicates metering. The provider's own id for the call is stored beside it whenever the provider returns one, so Orbit's line and the provider's receipt can be matched. A call with no provider id (a timeout or a lost response) is matched by account, tool and time, and held until it is.
- A retry is safe only when the provider enforces idempotency for that action, or reconciliation proves the call did not run. Otherwise the step is held and not replayed.
- Partial outcomes and corrections are kept as separate entries.

*State: agreed 4 of 4 (text from round v1).*

**D13. One task, several costs.**
Recommend: **one receipt per task, with one line per cost (App fee, provider fee, model use), each naming its payer.** A member sees their own lines as a share of their month. The payer and admins see amounts.
Practice: separate meters and separate grants per kind of use [S1, S6].

*State: in the closing vote (v5).*

**D14. Changing an existing connection's price or payer.**
- Dated advance notice: the **notice period** is a setting in Orbit admin, in days, starting at **30 days** (S10: "Provide 30-day advance notice with specific dates and clear pricing details").
- A change can't take effect sooner than the notice period allows. The admin screen shows the earliest allowed date.
- Terms are versioned. Reserved terms are honoured while they can be fulfilled. If they can't be, the work is held and the person is asked before it goes ahead on new terms or the payer changes.

## Dollar starting values (in the closing vote, v5)

Each value is a recommended default on Orbit admin's Limits screen. The owner can change any of them. Each change is dated and kept.

**M1. A person's monthly App allowance (quick connect, paid by Universe): starting at $2.00.**
- Maths at S13a list prices, adding the $0.0001 direct-execution add-on:
  - Gmail, Calendar, Slack and the like: $0.0021 a call, so $2 is about 950 calls.
  - Linear, Notion, GitHub and most other Apps: $0.0006 a call, so about 3,300 calls.
  - Salesforce, YouTube and the like: $0.0101 a call, so about 198 calls.
- Basis:
  - It equals the provider's own free monthly credit for each developer account (S13: "$2 in credits").
  - It covers two to thirty times a free automation plan's 100 tasks (S14).
- Keyed quick connect never counts toward it (D1).

**M2. The Universe-wide monthly App Limit: starting at $29.00.**
- Basis: the provider plan's included monthly credit (S13, S13a). Universe already pays this as the plan fee, and unused credit expires each month. So up to $29, App use costs Universe nothing extra. Above $29 is new money, so the Limit stops there until an admin raises it.
- Admin alerts at the D1 levels: 80% ($23.20) and 100% ($29.00). Keyed use ($0.0003 a call) and per-account fees ($0.10 each after 1,000) are drawn from the same credit, so they count toward the alerts, but never toward the Limit (D1).
- Beside the value, the screen shows: (people who used quick connect last month) × M1. That is the most they could use, so the admin sees when the Limit is tighter than the allowances.

**M3. One price for every ready-made step: starting empty (provider list prices).**
- This is already the code's usual case (`appUseMicros`, "Empty means those list prices are used").
- Basis: no markup on use (S1).

**M4. The Instant Apps free monthly credit, for each signed-in person: starting at $2.00.**
- Maths: an Exa search is $0.007 (S13 rate card), so $2 is about 285 searches. A Tavily basic search is $0.008 (S17), so about 250 searches. That is roughly 8 a day.
- Basis: it equals the provider's own free Instant credit (S13: "$2 in credits for Instant tools"). It sits at the low end of what search providers give developers each month: $5 at Vercel (S15), $10 at Exa (S16), and about $8 at Tavily (1,000 credits at $0.008, S17).
- It does not roll over (agreed D7).

**M5. The funded rollout budget (all credit Universe gives away in a month): starting at M4 × the number of signed-in accounts the monthly grant reaches.**
- The screen works this figure out and shows it, so nobody has to type it. The admin confirms it once, and it is saved as a dated value.
- Basis: the default grant issues nothing while this is empty (`lib/meter-values.ts:197-202`). A budget smaller than the grants it funds would silently leave some people without their credit.
- Alerts at the D1 levels.

**M6. Bought credit (applies when buying opens):**
- No markup on use. Credit is spent at the provider's list price (S1, S13a).
- A minimum purchase of $5, with $10 preselected (S18).
- Bought credit expires 12 months after purchase (S15, S18, and n8n S5). Free credit is spent first (agreed D7).
- The card's payment processing fee is shown as its own line before paying, and passed on at cost (S1: "You're responsible for any payment processing fees"). This is preferred over a flat percentage, such as OpenRouter's 5.5% (S19), because it adds nothing on top of the real cost.

**M7. How a dollar setting changes.**
- Each change is a dated record: the value, who changed it, when it takes effect, and the earlier value, which is kept. This is the same pattern as v4.
- A raise takes effect at once.
- A cut to what people get (M1 or M4 lower) takes effect only after the D14 notice period, from the start of a month. A cut to M2 or M5 takes effect at once, because it limits Universe's own spending. People who would be stopped by it see the D6 warning first.
- Every dollar setting shows its starting value and source beside the current value, like the existing recommended values on the Limits screen (`app/admin/components/limits.tsx`).

## Sources

Read 17 and 18 Dec 2026.

- [S1] Vercel AI Gateway pricing, https://vercel.com/docs/ai-gateway/pricing: "no markup and no platform fee on tokens", "zero markup, including when you bring your own key"; a free monthly credit; extra features are off by default and charged only once turned on; if a request with your own key fails, it is retried on Vercel's keys by default and charged to your credits, and you can turn that off; Vercel does not charge requests that fail.
- [S2] Composio platform pricing, https://composio.dev/pricing/platform: connections using your own app or API key are "Unlimited, free"; connections Composio manages are charged to the developer per account after an included number, and per call by App group.
- [S3] Zapier Help Center article 8496196837261, "How is task usage measured in Zapier?" (read 18 Dec 2026; not linked, because the site answers the link checker with 404): "A task is any successful action"; steps that error or halt don't count; emails at 80% and 100% of the limit; at the limit new runs are held, and can be replayed later.
- [S4] Zapier MCP usage, https://docs.zapier.com/mcp/usage: "There is no separate MCP billing"; failed tool calls use no tasks.
- [S5] n8n gateway credits, https://docs.n8n.io/deploy/use-n8n-cloud/gateway-credits: nodes using your own credentials aren't affected by a zero balance; free credits are used before bought ones; bought credits expire after 12 months; when the balance runs out, requests already running finish.
- [S6] Lovable plans and credits, https://docs.lovable.dev/introduction/plans-and-credits: unused monthly plan credits roll over; usage-specific grants don't; separate Cloud and AI grants are used first; with no credits left, building stops.
- [S7] OpenRouter BYOK, https://openrouter.ai/blog/announcements/1-million-free-byok-requests-per-month/: a fee on own-key use above a free allowance, published openly (since changed to a plan-dependent allowance).
- [S8] Claude custom connectors, https://support.claude.com/en/articles/11175166-custom-connectors: no extra cost is stated; on Team and Enterprise the owner adds a connector once and each member signs in with their own access; a connector with one shared key uses that key for everyone.
- [S9] Pipedream Connect pricing, https://pipedream.com/docs/pricing: the developer is billed (per external user, plus credits for runs); end users are not charged.
- [S10] Metronome, https://metronome.com/blog/price-increase-without-losing-trust: "Provide 30-day advance notice with specific dates and clear pricing details"; versioned plans that support grandfathering.

- [S11] Stripe idempotent requests, https://docs.stripe.com/api/idempotent_requests: an idempotency key lets a request be repeated "without risk of creating a second object or performing the update twice". Cited for the pattern only.
- [S12] MCP tools spec, https://modelcontextprotocol.io/specification/2025-11-25/server/tools: the contract for tool results.

All were read on 18 Dec 2026.
- [S13] Composio platform pricing, https://composio.dev/pricing/platform
  - Hobby: $0 a month; 100K tool calls, of which up to 20K may be on Composio-managed Apps; 1K managed accounts; "$2 in credits for Instant tools".
  - Pro: $29 a month; 100K calls, then $0.0003 per call; 1K managed accounts, then $0.10 per account, charged once; "$29 of included usage credit each month", which "does not roll over".
- [S13a] Orbit's rate file, which is the copy of S13 that the meter uses (`lib/composio-rates.ts`, read 14 Nov 2026; Orbit develop 967b0665).
  - Per call on managed Apps: $0.0005 for most Apps, including Linear, Notion and GitHub; $0.002 for Gmail, Calendar, Drive, Sheets, Slack, HubSpot, Jira and the like; $0.01 for Salesforce, YouTube, Reddit, LinkedIn and the like.
  - Add-ons: $0.0001 per call for direct execution, which is how Orbit runs a single step (`:14-15`, `:57`).
  - The Pro fee and the Pro credit are both $29 (`:62-63`).
- [S14] Zapier pricing, https://zapier.com/pricing: the free plan gives 100 tasks a month; Professional gives 750 tasks for $19.99 a month (billed yearly).
- [S15] Vercel AI Gateway FAQ, https://vercel.com/docs/ai-gateway/faq. The free tier is "a monthly included credit, not an expiring trial", and "Purchased credits expire one year after purchase". The credit is $5 a month, per https://community.vercel.com/t/inquiry-about-reset-date-for-my-free-5-ai-gateway-credits/41272; a user's post, so treat the amount as secondary.
- [S16] Exa pricing, https://exa.ai/docs/reference/pricing: $4 per 1,000 Lite searches. The free balance "resets to $10 on the first of each month".
- [S17] Tavily credits, https://docs.tavily.com/documentation/api-credits: 1,000 free credits a month; $0.008 per credit pay-as-you-go; a basic search is 1 credit.
- [S18] OpenAI prepaid billing, https://help.openai.com/en/articles/8264644: "Minimum purchase: $5. The default amount is $10." Purchased credits expire after 1 year.
- [S19] OpenRouter pricing, https://openrouter.ai/pricing: a 5.5% platform fee on credit purchases (8% on Business). No fee per request.
- [S1] Vercel AI Gateway pricing, again: "no markup and no platform fee on tokens"; "You're responsible for any payment processing fees that may apply."


**Corrections made during the vote (kept so they are not repeated):**
- S1 and S2 do not say own keys are the default or preferred route; O1 rests on the agreed P2 and P3 instead.
- S1 (Vercel) falls back to its own keys by default and charges for it, so it is a counterexample for D7, not support.
- S8 has no pricing information; it is not cited for cost.
- S9 bills the developer per unique external user, and never describes charging those users. Supportive, but not stated.
