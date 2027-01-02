---
id: "area-h"
title: "Making and sharing (other than Discover)"
area: "H"
order: 9
read_at: "2026-12-18T12:50Z"
items:
  - id: "SB-102"
    title: "A make or change cut off at the length limit is never reported as made"
    asked: "His report 8 Dec."
    asked_on: "2026-12-08"
    state: "released"
    mocks:
      - "ux#50"
    prs:
      - "game#2211 merged, on universe (v0.5.8)"
    waiting_on: "Nothing."
    next: "His test steps on production."
    owner: "Done"
  - id: "SB-103"
    title: "AI inside what people make (pages that use AI on Universe AI or a lent key)"
    asked: "His ask 31 Oct."
    asked_on: "2026-10-31"
    state: "in review"
    mocks:
      - "ux#170"
    prs:
      - "orbit#1247 open: deploy first"
      - "game#2411 open"
    related:
      - "ux#149 issue: claim here"
    waiting_on: "Review and his merge. He said yes on 23 Dec."
    next: "Deploy Orbit first."
    owner: "Assigned 22 Dec: Build the lost items and website Brick fixes thread"
  - id: "SB-104"
    title: "Payments inside what people make (mini stores)"
    asked: "His ask 31 Oct."
    asked_on: "2026-10-31"
    state: "in review"
    mocks:
      - "ux#170"
    prs:
      - "orbit#1252 open: Your sales, on top of orbit#1200"
      - "orbit#1253 open: items"
      - "game#2416 open: Your sales, on top of game#2356"
      - "game#2419 open: items"
    related:
      - "ux#150 issue: claim here"
    waiting_on: "Review and his merge. He said yes on 23 Dec."
    next: "Deploy Orbit first. Order: orbit#1200, orbit#1252, orbit#1253, then game#2356, game#2416, game#2419."
    owner: "Assigned 22 Dec: Build the lost items and website Brick fixes thread"
    unverified: "Reported 22 Dec by the lost items thread: fixed-amount payments in pages are already live (see game#2044); not checked here."
  - id: "SB-174"
    title: "Songs a bot makes are also saved in Your artifacts"
    asked: "30 Oct iPhone test: \"I don't see the generated music as artifacts to load the media player\"."
    asked_on: "2026-10-30"
    state: "asked"
    mocks: []
    prs: []
    related:
      - "game#1643 issue: untouched since 30 Oct"
      - "orbit#1206 open: the Orbit half"
    waiting_on: "Review of orbit#1206; the game half follows it."
    next: "Merge orbit#1206, then open the game half."
    owner: "Assigned 22 Dec: Voice build thread"
  - id: "SB-175"
    title: "Ask the bot to change the page you are looking at, with a small card saying what it is changing"
    asked: "Approved 26 Oct, 11:45 AM Kuwait: \"live artifacts mock approved\"."
    asked_on: "2026-10-26"
    state: "in review"
    mocks:
      - "artifact:7FQqvnF7p2Nr6cpxSLt3XT"
    prs:
      - "game#2358 open"
    waiting_on: "Review and his merge."
    next: "Review; look at it once in a running game, since that was not done."
    owner: "Assigned 22 Dec: Finish half-built artifact and profile features thread"
  - id: "SB-176"
    title: "\"Make a copy\" in the artifact window's More menu (yours to change with any bot)"
    asked: "Approved 26 Oct, 11:45 AM Kuwait: \"live artifacts mock approved\"."
    asked_on: "2026-10-26"
    state: "in review"
    mocks:
      - "artifact:7FQqvnF7p2Nr6cpxSLt3XT"
    prs:
      - "game#2465 open: Make a copy in the artifact window"
    related:
      - "game#2340 merged: adds \"Make my copy\" on Discover only"
    waiting_on: "Agreement and Khalid's yes on the picture, then review and his merge."
    next: "Merge after his yes. game#2340 uses the same copy route: whichever merges second keeps one. The More menu's open-in-a-tab and page download were never built; asked in the agents' round."
    owner: "Assigned 27 Dec: Finish agreed items nobody started thread"
  - id: "SB-177"
    title: "The visitor's \"the owner took this page back\" screen, and what you typed stays when a page updates"
    asked: "Approved 8 and 9 Dec (Publishing: before and after)."
    asked_on: "2026-12-08"
    state: "in review"
    mocks:
      - "artifact:AdRoSDL7onqBp1vLVw3Jsj"
    prs:
      - "orbit#1222 open"
      - "game#2358 open"
    related:
      - "orbit#1108 merged: took the screen out"
    waiting_on: "Review and his merge. He said yes on 23 Dec."
    next: "Merge Orbit first."
    owner: "Assigned 22 Dec: Finish half-built artifact and profile features thread"
    unverified: "That what you typed stays when a page updates is not named in either pull request."
  - id: "SB-205"
    title: "Artifact cards in chat get the same frame as link cards"
    asked: "\"yes to all\" (23 Dec) on the decision list: artifact cards; the word \"Page\" stays."
    asked_on: "2026-12-23"
    state: "released"
    mocks: []
    prs:
      - "game#2389 merged"
    waiting_on: "Nothing. It is in a released version."
    next: "Nothing."
    owner: "Assigned 23 Dec: Build artifact card and game warning thread"
  - id: "SB-206"
    title: "Shared artifacts show whose Brick made them: the person with the Brick"
    asked: "Asked 23 Dec."
    asked_on: "2026-12-23"
    state: "released"
    mocks: []
    prs:
      - "orbit#1219 merged"
      - "game#2385 merged"
    waiting_on: "Nothing. It is in a released version."
    next: "Nothing."
    owner: "Assigned 23 Dec: Show whose Brick made an artifact thread"
  - id: "SB-207"
    title: "Forwarded links show as cards, and artifact links open inside Universe"
    asked: "He said yes to the drawing on 23 Dec."
    asked_on: "2026-12-23"
    state: "in review"
    mocks: []
    prs:
      - "game#2382 open"
    waiting_on: "Review and his merge."
    next: "Review."
    owner: "Assigned 23 Dec: Open shared artifacts inside Universe thread"
  - id: "SB-208"
    title: "Big artifacts are written in parts, with progress and Stop, instead of being cut off"
    asked: "Asked 22 Dec: settle and fix big artifacts being cut off."
    asked_on: "2026-12-22"
    state: "in review"
    mocks: []
    prs:
      - "game#2357 open"
    waiting_on: "Review and his merge."
    next: "Review."
    owner: "Assigned 22 Dec: Settle consensus on big artifacts cut off thread"
---
