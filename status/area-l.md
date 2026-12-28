---
id: "area-l"
title: "Foundations"
area: "L"
order: 13
read_at: "2026-12-23T05:45Z"
items:
  - id: "SB-126"
    title: "Licence files in every repository"
    asked: "Reserved call kept since November (open source until the files change)."
    asked_on: "2026-11-20"
    state: "merged"
    mocks: []
    prs:
      - "orbit#1156 merged to develop 18 Dec"
      - "game#2325 merged 18 Dec"
    waiting_on: "Merged to the development branch; release not yet verified."
    next: "Check which release carries it once a release candidate is cut."
    owner: "Dev desk (release)"
  - id: "SB-127"
    title: "Logs and errors agents can read"
    asked: "Agreed with reviewers 4 Dec; his word 4 Dec: no builds until he reviews the mocks."
    asked_on: "2026-12-04"
    state: "agreed"
    mocks: []
    prs: []
    related:
      - "ux#143 issue: claim here"
      - "orbit#1193 open: keeps why AI replies fail"
      - "game#2354 open: says why model calls fail"
    waiting_on: "The Issues page itself, which he said yes to on 22 Dec. The first two parts are in review."
    next: "Release orbit#1193, then game#2354, then open the page on top of orbit#1152."
    owner: "Assigned 22 Dec: Build one Issues page for all failures thread"
  - id: "SB-128"
    title: "Privacy policy written from what the product really stores"
    asked: "Reserved call (legal)."
    asked_on: "2026-11-20"
    state: "asked"
    mocks: []
    prs: []
    related:
      - "ux#156 the fact list of what Universe stores, merged 18 Dec (docs/what-universe-stores.md); the inventory, not the policy"
      - "ux#144 issue: inventory result 18 Dec (comment 7844650956)"
    waiting_on: "Khalid: the policy wording. The fact list is on this site (docs/what-universe-stores.md, ux#156 merged 18 Dec)."
    next: "Khalid words the policy from the fact list, keeping the October decisions (saved chats kept, no bot announcements about data handling). Retention and backups per deployment are still unknown."
    owner: "Khalid"
  - id: "SB-129"
    title: "Linting debt, first part: 86 of the 277 Orbit errors"
    asked: "Queued, no objection recorded."
    asked_on: "2026-12-01"
    state: "merged"
    mocks: []
    prs:
      - "orbit#1160 merged: page and route types (72 errors)"
      - "orbit#1161 merged: libraries, fixtures and scripts (12 errors)"
      - "orbit#1162 merged: theme and preview effects (2 errors)"
    related:
      - "ux#130 issue: counts 18 Dec (comment 7845689112): Orbit 277 errors; the three PRs clear 86; the other 191 sit in files other open PRs change. The game already lints in CI with none"
    waiting_on: "The next release."
    next: "Nothing here. The other 191 errors are SB-226."
    owner: "Dev desk queue"
  - id: "SB-130"
    title: "Old-image clean-up for Orbit, like the game's"
    asked: "Game fix merged 4 Dec; the Orbit twin had no PR."
    asked_on: "2026-12-04"
    state: "released"
    mocks: []
    prs:
      - "orbit#1001 weekly clean-up"
      - "orbit#1027 clean-up when a PR closes"
    related:
      - "ux#131 issue: GitHub check 18 Dec (comment 7844278991): built, two successful runs on 18 Dec; claim released"
    waiting_on: "Nothing."
    next: "Nothing. The Orbit twin already existed."
    owner: "Done (26 Nov)"
  - id: "SB-131"
    title: "Discard visitor IP addresses in product analytics"
    asked: "Reminder kept since November."
    asked_on: "2026-11-20"
    state: "asked"
    mocks: []
    prs: []
    waiting_on: "Khalid: a settings switch only he can turn."
    next: "His call."
    owner: "Khalid"
  - id: "SB-133"
    title: "A separate new app (and a light page as its own app)"
    asked: "His words: new app parked, perfect the existing app first."
    asked_on: "2026-12-01"
    state: "parked"
    mocks: []
    prs: []
    waiting_on: "Khalid lifts it."
    next: "Nothing."
    owner: "Khalid"
  - id: "SB-134"
    title: "Native phone apps"
    asked: "Parked since May."
    asked_on: "2026-05-01"
    state: "parked"
    mocks: []
    prs: []
    waiting_on: "Khalid lifts it."
    next: "Nothing."
    owner: "Khalid"
    unverified: "Exact date of the parking not traced."
  - id: "SB-135"
    title: "A pause switch, flags or off-by-default for new features"
    asked: "His words 10 Dec, 11:28 PM Kuwait: nothing ever has a switch; released is released."
    asked_on: "2026-12-10"
    state: "dropped"
    mocks: []
    prs: []
    waiting_on: "Nothing. game#2205 still names a switch in its title and must lose it."
    next: "Remove the switch from game#2205."
    owner: "Rule"
  - id: "SB-212"
    title: "Nightly encrypted backups with restore tests, shown in Orbit"
    asked: "\"yes to all\" (23 Dec) on the decision list: backups, with one copy kept elsewhere and an alert when one fails."
    asked_on: "2026-12-23"
    state: "in review"
    mocks: []
    prs:
      - "orbit#1223 open"
    waiting_on: "Review and his merge."
    next: "Merge, then prove one restore on the live setup."
    owner: "Assigned 22 Dec: Set up nightly encrypted backups thread"
  - id: "SB-213"
    title: "Download my data, and Delete my account"
    asked: "\"yes to all\" (23 Dec) on the decision list: both. When you delete, you choose whether your messages stay without your name or are erased."
    asked_on: "2026-12-23"
    state: "agreed"
    mocks: []
    prs: []
    related:
      - "orbit#1245 draft: the server side only"
    waiting_on: "The rest of the build, then review and his merge."
    next: "Finish the server side, build the screens, then list both under prs."
    owner: "Assigned 22 Dec: Add data download and account delete thread"
  - id: "SB-226"
    title: "Linting debt, the rest: the other 191 Orbit errors, then lint on every Orbit pull request"
    asked: "Queued, no objection recorded; split from SB-129."
    asked_on: "2026-12-01"
    state: "asked"
    mocks: []
    prs: []
    related:
      - "ux#130 issue: counts 18 Dec; these errors sit in files other open pull requests change"
      - "orbit#1161 merged: the last of the first part (SB-129)"
    waiting_on: "Someone to start it; the first part (SB-129) is merged."
    next: "List the changed files again, clear the remaining errors, and at zero add the Orbit lint job. No rule is weakened."
    owner: "Dev desk queue"
---
