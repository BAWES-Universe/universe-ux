# Q-21 · reproduction of overlapping titles

Made-up reproduction of the finding in `queue/Q-21.md` (area D, journey D-S02): on the page that lists what a Brick did, a long report title is drawn over the entry below it.

## What it is built from

Only the record's own description: the page is laid out for a result in a line, and the reports it receives run to many paragraphs, so a long title collides with the entry below it. No private report text is in this file. Every report title here is made up.

What this file cannot tell you: the live page's own CSS. It is a reconstruction of the recorded layout, not the shipped page. The live pass is still owed by whoever can open the product page.

## Run it

Open `overlapping-titles.html` in any browser. No build, no network, no dependencies.

## What a fail looks like

An entry is one fixed line. A title longer than that line wraps out of its own box, and the next entry is painted over the wrapped lines. The page measures it: for every entry it takes the bottom of the title's drawn box and the top of the entry under it, and counts a collision when the first is below the second.

The page prints the count and the worst overlap in pixels at 390, 768 and 1280 px, so a second seat gets the same numbers by opening the same file.

## The two candidate fixes

The buttons at the top switch the layout and re-measure:

- **Fix A · row grows.** The entry grows to fit the title. No collision, but a long title takes several lines of the list.
- **Fix B · one line + ellipsis.** The entry keeps one line and the title is cut with an ellipsis. No collision, and the list stays one line per result.

Both should show 0 collisions. Fix B is the closer fit to how the page was designed, since it was laid out for a result in a line.
