# Mini stores

Pitch for [#150](https://github.com/BAWES-Universe/universe-ux/issues/150). An idea for the owner to approve or change. **Payments in pages are already live; the small shop is not.**

![Today beside the proposal](board.png)

Picture: `board.png`, source `board.html`. TODAY frames are RECONSTRUCTED from the code of game release 0.5.8 and Orbit release 0.5.8, not captured. PROPOSED frames are MOCK. All people, Bricks, Apps and pages are made up.

## The problem
Someone who sells five things needs five pages today. And after a sale, the seller has no list in Universe of what was sold.

## Today (already built, game #2044)
- A Brick can put a pay button on a page, using the maker's own payment service. The key is given in a safe form and never enters the page.
- **One page, one fixed amount** (Orbit `AppPageJob` is unique for each page). There are no items, quantities, notes or stock.
- The buyer pays on the service's own page. "Paid" shows only after the service itself confirms it. Check payment, Restore purchase and a private receipt link exist.
- The seller gets a short notice when someone pays.
- **No sales screen.** Orbit can already answer with a maker's pages and their paid and open counts, and can stop one (`/api/me/apps/pages`). No screen in the game or Orbit uses either.

## The proposal
1. **A page with a few items.** The maker sets each price. The page can show prices but cannot change them.
2. **Your order.** One check in Universe's own window: items, total, a note for the seller, then pay.
3. **Your sales.** Orders with Paid, Being checked or Sent, and Stop for the whole shop. No buyer names.

Universe adds up the total from the saved prices, never from what the page says. It works with any payment service that fits the shared App layer, and the buyer sees who sells. Refunds stay in the payment service at first.

## What the code already gives us
Safe keys, checkout, checking, receipts, notices, Stop, and the list of pages. New: a saved list of items for each page, order lines, a note, and the sales screen.

## What others do
- Lovable: say what you sell, try it with test payments, then see a [Payments tab with product, customer, amount, status and date](https://docs.lovable.dev/features/payments.md). We leave out the customer.
- Stripe: buyers may [change how many they want](https://docs.stripe.com/payments/checkout/adjustable-quantity) at checkout, within a smallest and largest number the seller sets.

## Smallest first version
**Your sales** first, for pages that already take payments. It is mostly a screen on answers that exist. Then a list of items with one checkout. No stock count, delivery or refunds yet.

## Question for the owner
Start with Your sales, then add items? **Recommended: yes**, because people can already be paid and cannot see it in one place.
