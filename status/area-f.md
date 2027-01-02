---
id: "area-f"
title: "Rooms and the map"
area: "F"
order: 7
read_at: "2026-12-23T07:40Z"
items:
  - id: "SB-091"
    title: "Look around without the panel covering the map"
    asked: "His message 15 Dec, 11:13 PM Kuwait (A5)."
    asked_on: "2026-12-15"
    state: "released"
    mocks:
      - "ux#84"
    prs:
      - "game#2319 merged 23 Dec"
    waiting_on: "Nothing. It is in a released version."
    next: "Nothing."
    owner: "GPT built it; Sonnet fixes review findings"
  - id: "SB-092"
    title: "One room entry saves one visit, not two"
    asked: "game issue #1233."
    asked_on: "2026-12-15"
    state: "building"
    mocks: []
    prs:
      - "game#2264 draft"
      - "orbit#1294 merged 28 Dec: the Orbit half, in place of orbit#1123"
    related:
      - "orbit#1123 closed 30 Dec, not merged: replaced by orbit#1294"
    waiting_on: "Builder, for the game half."
    next: "Finish game#2264 and mark it ready. Visits stop counting twice once it is out."
    owner: "open drafts"
    unverified: "Who asked was not traced."
  - id: "SB-093"
    title: "Keep editor items when saving room details"
    asked: "Orbit issue #1109."
    asked_on: "2026-12-15"
    state: "in review"
    mocks: []
    prs:
      - "orbit#1116 open"
    waiting_on: "Review and his merge."
    next: "Ready check."
    owner: "open PR"
    unverified: "Who asked was not traced."
  - id: "SB-094"
    title: "Stage and Audience settings explained"
    asked: "His own report 16 Oct; first mock rejected as confusing."
    asked_on: "2026-10-16"
    state: "agreed"
    mocks: []
    prs: []
    related:
      - "ux#123 issue: claim here"
      - "game#1089 issue: Stage and Audience help (context)"
    waiting_on: "He said yes on 23 Dec. Built and tested, not in a pull request yet: it goes on top of game#2364 and orbit#1206."
    next: "Open the second voice and rooms pull request once game#2364 and orbit#1206 merge."
    owner: "Assigned 22 Dec: Voice build thread"
  - id: "SB-095"
    title: "Quests (Welcome tour led by a Brick; hosts make quests)"
    asked: "His words 17 Dec, 9:26 PM Kuwait: \"revisit quests later\", queued after the higher-priority releases."
    asked_on: "2026-12-17"
    state: "parked"
    mocks:
      - "artifact:SKbE9CVzf2xqh9j1eCHPJt"
    prs: []
    waiting_on: "Khalid lifts the hold."
    next: "Revisit after faster loading and the updated ux site."
    owner: "Khalid"
  - id: "SB-096"
    title: "Kick for game hosts (musical chairs)"
    asked: "His \"later idea\" (4 Oct)."
    asked_on: "2026-10-04"
    state: "agreed"
    mocks:
      - "ux#170"
    prs: []
    related:
      - "ux#148 issue: claim here"
    waiting_on: "The first hosted game: none exists yet, so there is nothing to build it into."
    next: "On 23 Dec he agreed it is a rule for the first hosted game. Build it with that game."
    owner: "Assigned 22 Dec: Build the lost items and website Brick fixes thread"
  - id: "SB-152"
    title: "Change your name, avatar or companion without leaving the room"
    asked: "Filed 2 Oct as game#601."
    asked_on: "2026-10-02"
    state: "in review"
    mocks: []
    prs:
      - "game#2403 open: closes game#601"
    related:
      - "game#601 issue"
    waiting_on: "Review and his merge. He said yes on 23 Dec."
    next: "Review; everyone in the room sees the change when you save."
    owner: "Assigned 23 Dec: Change your avatar in place thread"
  - id: "SB-189"
    title: "The avatar can move again after closing the map editor on a newly drawn area"
    asked: "His finding 15 Dec, filed as game#2259."
    asked_on: "2026-12-15"
    state: "released"
    mocks: []
    prs:
      - "game#2377 merged 23 Dec"
    related:
      - "game#2259 issue: the finding"
    waiting_on: "Nothing. It is in a released version."
    next: "Nothing."
    owner: "Ship open pull requests faster thread"
  - id: "SB-203"
    title: "Easy building: a new room from a map picture, doors by tapping, your own place"
    asked: "\"yes to all\" (23 Dec) on the decision list: easy building. New places never start open to anyone."
    asked_on: "2026-12-23"
    state: "agreed"
    mocks: []
    prs: []
    related:
      - "orbit#1238 open: real maps in the room template list"
    waiting_on: "Review of the first part (orbit#1238). The other parts have no pull request yet."
    next: "Merge orbit#1238, then open the doors and the own place."
    owner: "Assigned 23 Dec: Build easy rooms, doors and places thread"
  - id: "SB-204"
    title: "Game warnings on one card near the top, with a count"
    asked: "\"yes to all\" (23 Dec) on the decision list: the game's warning messages. Routine ones clear alone; ones you must act on stay."
    asked_on: "2026-12-23"
    state: "released"
    mocks: []
    prs:
      - "game#2389 merged"
    waiting_on: "Nothing. It is in a released version."
    next: "Nothing."
    owner: "Assigned 23 Dec: Build artifact card and game warning thread"
  - id: "SB-218"
    title: "A list of your uploads, with \"Replace the picture\""
    asked: "\"yes to all\" (23 Dec) on the decision list: uploads. It shows which rooms change, offers undo, and needs the same rights as deleting."
    asked_on: "2026-12-23"
    state: "agreed"
    mocks: []
    prs: []
    related:
      - "game#2358 open: must merge first"
      - "orbit#1222 open: must merge first"
    waiting_on: "Built and tested, not in a pull request yet: it opens once game#2358 and orbit#1222 merge."
    next: "Open both pull requests, and release the game before Orbit."
    owner: "Assigned 22 Dec: Finish half-built artifact and profile features thread"
---
