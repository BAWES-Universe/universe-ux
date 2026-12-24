---
id: "area-j"
title: "Money, keys and usage"
area: "J"
order: 11
read_at: "2026-12-18T12:50Z"
items:
  - id: "SB-109"
    title: "The owner sees and controls every limit, for each player and across players"
    asked: "His message 11 Dec, 7:18 PM Kuwait; mocks \"look fine\" (8:12 PM) (A6)."
    asked_on: "2026-12-11"
    state: "in review"
    mocks:
      - "ux#71"
    prs:
      - "orbit#1141 merged to develop 18 Dec (a Brick asks for more)"
      - "orbit#1150 open"
      - "game#2320 open"
      - "orbit#1195 open: change every spending limit, and see who it stopped"
    waiting_on: "Seeing is built. Changing a limit waits on four decisions and his yes on a picture."
    next: "Rewrite the four questions on ux#71 plainly."
    owner: "GPT built it; Sonnet fixes review findings"
  - id: "SB-110"
    title: "See what uses my storage, per Brick"
    asked: "His message 11 Dec, 2:53 PM Kuwait (A7)."
    asked_on: "2026-12-11"
    state: "in review"
    mocks:
      - "ux#65"
    prs:
      - "orbit#1151 open (on orbit#1150)"
      - "game#2321 open (on game#2286)"
    waiting_on: "Review and his merge. No way to free space from the page yet."
    next: "Ready check."
    owner: "GPT built it; Sonnet fixes review findings"
  - id: "SB-111"
    title: "Person-to-person files up to 20 MB; every cap is the owner's to set"
    asked: "His words 15 Dec, 10:27 and 11:03 PM Kuwait (A10, decision ux#81)."
    asked_on: "2026-12-15"
    state: "in review"
    mocks:
      - "ux#81"
    prs:
      - "orbit#1154 open"
      - "game#2324 open (on game#2316)"
    waiting_on: "A cross-site read fix (CI red); the release desk must confirm the live upload path takes 20 MB."
    next: "Fix the read route."
    owner: "GPT built it; Sonnet fixes review findings"
  - id: "SB-112"
    title: "Brick answers \"how much do I have left?\" in chat and asks for more"
    asked: "Muse comparison of 10 Dec."
    asked_on: "2026-12-15"
    state: "in review"
    mocks:
      - "ux#93"
    prs:
      - "game#2286 open"
    waiting_on: "Review and his merge."
    next: "Ready check."
    owner: "GPT built it; Sonnet fixes review findings"
  - id: "SB-113"
    title: "\"Use my AI key\" opens the Brick's key setup, not the room's Bot editor"
    asked: "His bug 28 Nov (phone)."
    asked_on: "2026-11-28"
    state: "in review"
    mocks:
      - "J-J01"
    prs:
      - "game#2297 open"
    waiting_on: "Review and his merge."
    next: "Ready check."
    owner: "Dev desk queue"
  - id: "SB-114"
    title: "Money stage 2, after the read-only stage 1"
    asked: "v5 money flow approved 4 Dec, read-only first."
    asked_on: "2026-12-04"
    state: "agreed"
    mocks:
      - "J-J03"
      - "J-J04"
    prs: []
    related:
      - "ux#139 issue: claim here"
    waiting_on: "Our report on what stage 1 shows. Every amount and switch-on after that is Khalid's."
    next: "Report what money stage 1 shows; every amount and switch-on is his."
    owner: "Assigned 22 Dec: Build the lost items and website Brick fixes thread"
  - id: "SB-115"
    title: "A fixed-price App asked first (the music App as the first)"
    asked: "Memo 3 Dec."
    asked_on: "2026-12-03"
    state: "asked"
    mocks: []
    prs: []
    related:
      - "orbit#1251 open: Apps with their prices, added from Orbit (SB-191)"
      - "ux#140 issue: claim here"
    waiting_on: "Reviewer votes on what is left once SB-191 (your own tools, with prices, from Orbit) merges."
    next: "Compare the 3 Dec memo with SB-191 and SB-193, and close what they already cover."
    owner: "Assigned 22 Dec: Build the lost items and website Brick fixes thread"
  - id: "SB-116"
    title: "Linked billing for AI providers"
    asked: "Reminder kept since November."
    asked_on: "2026-11-20"
    state: "asked"
    mocks: []
    prs: []
    waiting_on: "Khalid: money and access."
    next: "His call."
    owner: "Khalid"
  - id: "SB-117"
    title: "Bot compute tiers (charge heavy bots on own keys)"
    asked: "His idea 19 Oct."
    asked_on: "2026-10-19"
    state: "asked"
    mocks: []
    prs: []
    related:
      - "ux#141 issue: claim here"
    waiting_on: "The pitch, which nobody has written yet. Only its money part is for Khalid."
    next: "Write the pitch for bot compute tiers; the money part is his."
    owner: "Assigned 22 Dec: Build the lost items and website Brick fixes thread"
  - id: "SB-184"
    title: "Research Apps extras: a \"running low\" card, \"about N searches\" on Usage, \"on for all your Bricks\" with Use my own on each row, more search Apps"
    asked: "26 Nov: \"I'm willing to fund whatever works\"; no yes on each picture found."
    asked_on: "2026-11-26"
    state: "mocked"
    mocks:
      - "artifact:VTTP3yGQKigo9wVzR63Sc9"
    prs: []
    related:
      - "game#2318 open: Use my own account"
      - "orbit#1157 open"
    waiting_on: "The assigned thread to start; nothing of it is built yet."
    next: "Build the parts not in game#2318: the running-low card, the searches count and the all-Bricks section."
    owner: "Assigned 22 Dec: Lift the Brick's monthly App limit thread"
  - id: "SB-185"
    title: "Budget page: warnings before money runs out, a tap to top up or change the limit, balances at each paid service, who asked for more, why something paused"
    asked: "Drawn 18 Nov; it waited for his look and no yes was recorded."
    asked_on: "2026-11-18"
    state: "in review"
    mocks:
      - "artifact:8x4FkxgbdoKjuBfVSv9wot"
    prs:
      - "orbit#1227 open: the Budget page, on top of orbit#1195"
      - "game#2391 open: warnings in the super admin's own Brick chat"
    related:
      - "orbit#998 draft"
      - "orbit#1005 draft"
      - "orbit#1006 draft"
      - "game#2095 draft"
      - "game#2096 draft"
    waiting_on: "Review and his merge. He said yes on 23 Dec."
    next: "Merge orbit#1195 first, then orbit#1227; game#2391 goes after game#2322. The November drafts are replaced: where they drew Raise, the page has \"Change this limit\" for our own limits and \"Top up\" for a paid service."
    owner: "Assigned 23 Dec: Build the Budget page thread"
    unverified: "Which of the title's parts (who asked for more, why something paused) the page covers was not checked."
  - id: "SB-186"
    title: "Ask for more, for everything, in one place: \"Want to use more?\", one sheet, \"Request sent\", a \"Brick is waiting\" banner; in Orbit, People and limits with Waiting, Requests, Exceptions, Give more, Decline, Reply"
    asked: "\"mocks look fine\", \"build it\" (11 Dec), held until after the release."
    asked_on: "2026-12-11"
    state: "agreed"
    mocks:
      - "ux#71"
    prs: []
    related:
      - "orbit#1141 merged: Ask for more"
      - "game#2320 open: spent, held and left amounts"
      - "orbit#1150 open: spent, held and left amounts"
    waiting_on: "Step one (what is used, what is held and why) is built and not pushed yet. Step two (asking and answering) is not started."
    next: "Build the banner and the Orbit People and limits page; the amounts work in game#2320 and orbit#1150 does not cover them. The parked App drafts (SB-137) already draw part of this, so read orbit#1188 and game#2339 first."
    owner: "Assigned 22 Dec: Lift the Brick's monthly App limit thread"
  - id: "SB-187"
    title: "When credit runs out: the choices (use another App you connected, connect another, ask for more, wait), the most a costly job can cost while it runs, and \"Checking whether it was made\""
    asked: "Approved 15 Nov: \"if it's how we got consensus sure\" (Paying mock)."
    asked_on: "2026-11-15"
    state: "agreed"
    mocks:
      - "artifact:4GrUHrUiHxepTBNs7bWDHQ"
    prs: []
    related:
      - "orbit#1200 open"
      - "game#2356 open: says when a run is being checked"
      - "game#2339 draft: the run-out choices"
    waiting_on: "Review. He agreed to the run-out notice as drawn on 23 Dec; it is still in drafts."
    next: "Finish the run-out choices with the 19 Dec wording, and the most a costly job can cost while it runs."
    owner: "Assigned 22 Dec: Lift the Brick's monthly App limit thread"
  - id: "SB-210"
    title: "Remove the Pause now switch; Instant Apps stops and comes back by itself"
    asked: "\"yes to all\" (23 Dec) on the decision list: remove Pause. What is paused is listed first, and each is restarted or retired by choice."
    asked_on: "2026-12-23"
    state: "in review"
    mocks: []
    prs:
      - "orbit#1211 open, on top of orbit#1195"
    related:
      - "orbit#1195 open: merge first (SB-109)"
      - "game#2349 open: asks Orbit to sweep every five minutes"
    waiting_on: "Review, his restart or retire choice for each paused item, and his merge."
    next: "Merge orbit#1195 first. Before orbit#1211 is released, list everything paused, queued computer jobs included, let Khalid choose restart or retire for each, and carry out each choice: anything still paused starts again at release and can spend."
    owner: "Assigned 22 Dec: Remove the Pause now switch thread"
  - id: "SB-211"
    title: "A reply you stop records its real cost, and counts nothing when the fault is ours"
    asked: "\"yes to all\" (23 Dec) on the decision list: stopped replies."
    asked_on: "2026-12-23"
    state: "in review"
    mocks: []
    prs:
      - "orbit#1224 open: merge first"
      - "game#2388 open"
    waiting_on: "Review and his merge."
    next: "Merge Orbit first."
    owner: "Assigned 23 Dec: Fix stopped reply cost thread"
---
