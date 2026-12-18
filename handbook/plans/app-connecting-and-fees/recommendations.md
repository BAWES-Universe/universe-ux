# Connecting Apps and who pays: final recommendations (18 Dec 2026)

**Status: every line is agreed by all four seats** (GPT Dot, Claude as Brick contributor, Brick Muse and Grok Bot). The last lines (M2, M5, M7) closed at v7.

- The connecting design (P1 to P14) closed separately, at its own v7.
- These are recommendations for the owner's yes, not settings. Nothing is built or applied until he says yes.
- Every value is a prefilled setting in Orbit admin with a researched starting value, the same for everyone (no pilot group). He can change any of them, and give gifts or exceptions, at any time.

## The owner's questions

**O1. When a person explicitly picks quick connect for a Brick although their own connection exists, does the pick stand?**
Recommend: **yes.** Own-first stays the default. A deliberate pick stands, with the payer line shown on the card, and the one-time switch offer from P3. It is never overridden silently.
Practice: own keys are the default and preferred route, but the customer keeps the choice and can see it [S1, S2].

**O2. Offer the App's own connection first.** Offer it first when it can do the job with the access needed. Label it "No Universe connector fee", never "free": the App's own plan and the Brick's normal use still apply. An eligible quick connect stays clearly visible as the second option. [S2, agreed P1 and P4]

**D1. The fee when someone uses quick connect with their own key.**
- Universe pays it as a cost of running the platform. It never stops a person's use by itself.
- Keyed quick connect stays outside the member allowance and credit. Its provider cost is tracked separately.
- Authorised admins are alerted when the Universe-paid App spending reaches each **admin alert level**. The levels are a setting in Orbit admin, as percentages of the Universe-wide Limit, starting at **80% and 100%** (S3: Zapier alerts at 80% and 100% of the limit). Keyed use counts toward these alerts, even though it never counts toward any Limit.
- When the provider account runs out, the routes that depend on it are affected under D11.
- Where the App has its own connection, O2 offers that first.

**D2. Who pays when quick connect is picked although an own connection exists?**
Recommend: **Universe funds it, counted against the person's monthly allowance (today's per-person Limit), shown as a share of their month.** It is not a separate charge.
Practice: platform-routed use draws from the plan's included allowance [S1, S4, S5, S6].
Amount: the owner's setting, prefilled with M1's starting value.

**D3. The two quick-connect Limits.** Reserve against both applicable Limits before the call is sent:
- the member allowance uses the dated rate schedule;
- the Universe-wide Limit uses booked plus reserved estimated provider exposure, for eligible calls.

Keep D1's exempt costs visible separately. Release a confirmed non-success from the member allowance without erasing the provider cost. Show an unknown outcome as pending, then reconcile.
*Build note (Claude): settle, release and hold are new lines or rows, never edits. A third outcome value ("unknown") is needed beside ok and failed.*

**D4. The provider's per-account fee.**
- Universe absorbs it as a cost of running the platform; it is never passed to a person per account.
- An idle quick-connect account is flagged. Before any disconnect is offered, the person sees which Bricks, schedules and grants depend on it.
- Nothing is closed automatically in the first release.
- Reconnecting is a new sign-in under P10, and is never promised as one tap.

No per-person cap on the number of Apps beyond the provider's own. [S2, S9]

**D5. Instant Apps credit.**
- The free monthly grant and any bought balance are kept as separate balances. The free grant is used first and does not roll over.
- Bought credit never resets with the grant.
- Its expiry and any markup are the owner's settings (starting values in M6). They are shown before purchase and on the Usage page, never hidden in the price.

Amounts and terms: the owner's settings, prefilled with M4's and M6's starting values. [S5, S6]

**D6. What a person sees.**
- A named remaining allowance, with its balance or units, the reset date, and what stops when it runs out. A bar or percentage is secondary.
- One warning at each **person warning level** and one when the allowance runs out, each once per month. The levels are a setting in Orbit admin, as percentages of the person's allowance, starting at **80%** (S3), with "used up" always on.
- Settled charges are shown in the billing currency. Charges billed outside Universe, or not yet known, are marked separately.
- A person on an own route sees no model cost for an App's tool list; it is part of the Brick's normal model use (D9).

**D7. Who pays during the silent fallback?**
Recommend: **closed by P14 (agreed 4 of 4).** The fallback is removed. The payer follows whichever route the person picks, by P4.
Practice: where a platform falls back to its own keys, it says so and lets you turn it off [S1]. P14 goes further and asks first.

**D8. Lent, shared and visitor use.**
Recommend:
- **The person or universe that lends the App pays**, and their Limit counts (today's lender-pays). The lender sees each use.
- A visitor is never charged.
- Visitor use of an owner's App only goes through the narrow per-action sheet already chosen (one named action, fields, audience, a budget, take-back).
- The provider's shared-connection surcharge is part of the lender's line.
- "Counted for {universe}, in Orbit's costs" is reworded to say plainly who pays.
Practice: the organisation adds a connector once and pays; members sign in individually; a shared-key connector uses one credential for everyone [S8]; end users are not charged [S9].
Amount: the sheet's budget is the lender's to set.

**D9. Model tokens of tool definitions and tool replies.**
- Both stay inside the Brick's normal model use, as the model provider meters them.
- An oversized reply is handled against the model's measured context capacity, not a copied global cutoff. The bot server does this, and Orbit does it only for the routes it calls itself.
- A cut reply is marked incomplete, and the Brick offers the next page or the full result as a protected file. It never acts on part of a result as if it were all of it.
- When two routes can do the same job, capability and permission come first, and a much higher cost is explained.
- Tool definitions are deferred where P13's measurement shows it is cheaper.

[S12, S1]

**D10. Provider items not modelled yet** (shared-connection calls, proxy calls, trigger events, sandbox tokens, add-ons).
Recommend: **kept off until each is in the price table and shown on the card.** Then each is decided like D2.
Practice: extra features are off by default and charged only once turned on [S1].

**D11. The provider account's limit is reached.**
- What stops is every route that depends on that provider account, **including quick connect with the person's own key**. Independent own connections (the App's own, key Apps, GitHub) keep working.
- Calls already accepted finish only if the provider accepts them.
- A pause is told apart from a failure.
- The person sees one line and is offered alternatives without any switch (P14). Admins are alerted.

[S5, S3]

**D12. Failed, partial and retried calls.**
- One stable Universe id deduplicates metering.
- The provider's own receipt id for the call is stored beside it whenever the provider returns one, and lines are matched by that id first.
- Account, tool and time are clues, not a match on their own. If more than one call could fit, the outcome stays pending, and nothing is retried or settled from a guess.
- A retry is safe only when the provider enforces idempotency for that action (S11 describes the pattern), or when it is proven that the call did not run. Otherwise the step is held and not replayed.
- Partial outcomes and corrections are kept as separate entries.

**D13. One task, several costs.**
Recommend: **one receipt per task, with one line per cost (App fee, provider fee, model use), each naming its payer.** A member sees their own lines as a share of their month. The payer and admins see amounts.
Practice: separate meters and separate grants per kind of use [S1, S6].

**D14. Changing an existing connection's price or payer.**
- Dated advance notice: the **notice period** is a setting in Orbit admin, in days, starting at **30 days** (S10: "Provide 30-day advance notice with specific dates and clear pricing details").
- A change can't take effect sooner than the notice period allows. The admin screen shows the earliest allowed date.
- Terms are versioned. Reserved terms are honoured while they can be fulfilled. If they can't be, the work is held and the person is asked before it goes ahead on new terms or the payer changes.

## Starting values for the dollar settings

Each value is a recommended default on Orbit admin's Limits screen. Each change is dated and kept.

**M1. A person's monthly App allowance (quick connect, paid by Universe): starting at $2.00.**
- Illustrations at the dated rate card (S13a), not promises. Each includes the $0.0001 direct-execution add-on:

  | Kind of App | Cost per call | About this many calls for $2 |
  |---|---|---|
  | Gmail, Calendar, Slack and the like | $0.0021 | 952 |
  | Linear, Notion, GitHub and most other Apps | $0.0006 | 3,333 |
  | Salesforce, YouTube and the like | $0.0101 | 198 |

- Reference: Zapier's free plan gives one user 100 tasks a month (S14). $2 covers about two to thirty times that, depending on the App.
- The Universe-wide figure (M2) is shown beside it.
- Keyed quick connect never counts toward it (D1).

**M2. The Universe-wide monthly App Limit (quick connect): prefilled at $29.00, sponsored by the owner.**
- **Basis (unchanged from v6):** the Pro plan's $29 monthly credit (S13, S13a). It expires unused each month, and App use, Instant runs, keyed calls past 100,000 and account fees past 1,000 all share it. So $29 is the point past which any of them is new money.
- **One planning view shows:**
  - **the planned Limit for quick connect** ($29 prefilled);
  - **four figures for this month, never merged** (each "used" includes what is reserved):
    - *quick connect's funded allocation* = $29 − other routes' use (Instant runs, keyed calls, account fees). This is its share of the credit before its own use. It is not what is left;
    - *quick connect spendable before new money* = allocation − quick connect's own use;
    - *quick connect spendable under the Limit* = planned Limit − quick connect's own use;
    - *shared credit remaining* = $29 − everything used, quick connect included;
  - Each figure is labelled "estimated from Orbit's records" until it has been checked against the provider's dashboard or invoice, and is labelled "verified" only after that check. The pricing page is not a balance, and an estimate is never shown as verified money;
  - **the extra funding needed** = max(0, planned Limit + other routes' use − $29). It is never negative. It is the part the owner sponsors on top of the plan, shown as its own figure and never hidden inside the Limit.
  - **Worked example.** The included credit is $29. Other routes have used $7. Quick connect has used or reserved $10. The planned Limit is $29.

    | Figure | Value |
    |---|---|
    | Funded allocation | $22 |
    | Spendable before new money | $12 |
    | Spendable under the Limit | $19 |
    | Shared credit remaining | $12 |
    | Extra funding needed | $7 |
- **The owner can sponsor more at any time** by raising the Limit (M7). On Hobby there is no recurring $29 usage credit. Hobby's only credit is a $2 credit for Instant tools (S13), which does not cover App calls, and the provider refuses paid App calls once the free ones run out. The screen says so instead of showing $29 (`composio-billing.ts:262-263`).

**M3. One price for every ready-made step: starting empty (provider list prices).**
- This is already the code's usual case (`appUseMicros`, "Empty means those list prices are used").
- Basis: no markup on use (S1).

**M4. The Instant Apps free monthly credit, for each signed-in person: starting at $2.00.**
- **Maths:** each run costs the tool's price plus the $0.0006 call fee (`lib/instant/values.ts:194-204`). That is $0.0076 for an Exa search and $0.0086 for a Tavily search. So $2 is about 263 Exa or 232 Tavily searches, roughly 8 a day.
- **Basis:** this is below what search providers give one developer account for free each month: $5 at Vercel (S15), $10 at Exa (S16), and about $8 at Tavily (S17). Those credits are for a whole developer account, not for each of its users, so $2 per person is generous by comparison.
- What Universe can afford in total is set by M5, against the shared Pro credit (M2).
- It does not roll over (agreed D5).

**M5. The funded rollout budget: prefilled so that everyone gets the advertised credit.**
- **The issuance ceiling (prefilled):**
  - what was already issued this month;
  - plus every remaining grant due this month under the actual rules: monthly defaults × the eligible accounts that have not had theirs yet, approved gifts, and replacements;
  - with nothing counted twice. A monthly renewal is a default lot.
- **A separate funding check for each funding source:**
  - the provider's balance funds Instant runs and App fees, against M2's shared credit;
  - computer credit is funded on its own.
  
  For each source, the check shows the unspent balances already issued and the estimated use of what will be issued.
- **If the offer to everyone is underfunded,** the check shows the exact gap and a one-tap proposal to sponsor it, before the offer is confirmed. Sign-in order never decides who gets the credit.
- The owner confirms with one tap; there is nothing to type. It is saved as a dated value. When sign-ups grow, the gap is shown again with its one-tap proposal. It is never raised silently.

**M6. Bought credit (applies only when buying opens with the owner's yes):**
- No markup on use. Credit is spent at the provider's list price (S1, S13a).
- A minimum purchase of $5, and $10 shown as the suggested amount, not selected for the person (S18 for the sizes).
- No card surcharge to start with. Universe absorbs the payment processing fee. Passing it on is a separate setting, and it stays off the table until the card network's surcharge rules have been checked for where Universe sells. Visa's rules restrict surcharging (https://www.visa.com/en-us/support/visa-rules).
- Bought credit expires 12 months after purchase (S15, S18, and n8n S5). That is the prefilled value, shown before payment along with the total. Free credit is spent first (agreed D5).

**M7. How a dollar setting changes.**
- Every change is recorded with who made it, the value before and after, and the date it takes effect. History is never rewritten.
- **A cut to M2** stops new quick-connect reservations only. **A cut to M5** stops new credit from being issued only. Spending from credit already issued continues.
- Neither cut rewrites an accepted hold or removes credit already issued. If continuing work genuinely can't be funded, it is held, and D14 applies before it resumes.
- **A cut to what people get (M1 or M4)** follows D14's notice and consent rules. It starts at the next monthly renewal.
- **A raise** takes effect once an admin confirms it and funding is verified for the source that pays for it. For computer credit, the provider's headroom does not count.
- Each dollar setting shows its starting value and source beside the current value, like the existing recommended values on the Limits screen (`app/admin/components/limits.tsx`).

**One approval card for all three.** M2, M5 and M7 appear together on one card for the owner. The card shows:
- the offer everyone gets;
- the funding it needs from each source;
- the gap he would sponsor;
- what each limit pauses.

He approves it with one tap.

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


- [S20] Visa rules, https://www.visa.com/en-us/support/visa-rules: a merchant must not add any amount over the advertised or normal price except where the law expressly allows it (why M6 starts with no card surcharge).

**Corrections made during the vote (kept so they are not repeated):**
- S1 and S2 do not say own keys are the default or preferred route; O1 rests on the agreed P2 and P3 instead.
- S1 (Vercel) falls back to its own keys by default and charges for it, so it is a counterexample for D7, not support.
- S8 has no pricing information; it is not cited for cost.
- S9 bills the developer per unique external user, and never describes charging those users. Supportive, but not stated.

## Build notes from the votes (no vote)

- `AppUseOutcome` needs a column for the provider's receipt id. `use()` returns it already (`lib/app-adapter/composio.ts:732-741`), but nothing stores it (D12).
- Pro includes 10,000 direct-execution calls before the $0.0001 add-on starts. Orbit charges the add-on from the first run (`lib/composio-rates.ts:57`, `lib/composio-billing.ts:260`), so a counter is needed.
- D3 needs a third outcome, "unknown", beside ok and failed. Settling, releasing and holding are new lines or rows, never edits.
- The App Limits keep no dated history today. They join the `MeterAllowanceChange` pattern (`prisma/schema.prisma:2630-2642`).
- Read the provider's rate file again before any starting value is saved (`lib/composio-rates.ts`, read 14 Nov).
