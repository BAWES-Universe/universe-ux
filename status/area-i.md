---
id: "area-i"
title: "Orbit: account and administration"
area: "I"
order: 10
read_at: "2026-12-18T17:55Z"
items:
  - id: "SB-105"
    title: "Brick reports page shows what an operator needs; reports reach the error tracker"
    asked: "\"useless\" (his message 11 Dec, 3:01 PM Kuwait, A8)."
    asked_on: "2026-12-11"
    state: "in review"
    mocks:
      - "ux#64"
    prs:
      - "orbit#1087 open"
      - "orbit#1152 open (on orbit#1087)"
      - "game#2322 open"
    waiting_on: "One strict type error to fix; orbit#1087 stays open until he says; his merge."
    next: "Fix the type error."
    owner: "GPT built it; Sonnet fixes review findings"
  - id: "SB-106"
    title: "Orbit layout rethink, friends' home, custom uploads redesign"
    asked: "Paused \"until v0.3.0 ships\" (October). v0.3.0 shipped in October; never brought back."
    asked_on: "2026-10-01"
    state: "asked"
    mocks: []
    prs: []
    related:
      - "ux#151 issue: claim here"
    waiting_on: "A thread to claim ux#151 (batch 5 of 5)."
    next: "Re-read the October Orbit layout, friends' home and uploads ideas against today's screens; pitch what still applies."
    owner: "none"
    queue: "batch 5 of 5: picture (mock). Claim ux#151."
  - id: "SB-107"
    title: "Pass a universe to another account"
    asked: "Findings and a recommendation 5 Nov."
    asked_on: "2026-11-05"
    state: "released"
    mocks: []
    prs:
      - "orbit#822 offer, then accept"
      - "orbit#827 an owner cannot offer it to themselves"
    related:
      - "ux#128 issue: GitHub check 18 Dec (comments 7844258740 and 7845282711): built; claim released"
    waiting_on: "Nothing for the hand-over itself. One outdated test is SB-138."
    next: "See SB-138."
    owner: "Done (5 Nov)"
  - id: "SB-138"
    title: "Fix the outdated hand-over test that expects the old answer"
    asked: "Found in the 18 Dec GitHub check of SB-107 (ux#128): 26 of 27 cases pass; the one at line 313 expects success after the owner changed, where the route rightly refuses (409)."
    asked_on: "2026-12-18"
    state: "agreed"
    mocks: []
    prs: []
    related:
      - "ux#128 issue: claim here (test run, comment 7845282711)"
    waiting_on: "A thread to claim ux#128 (batch 3 of 5)."
    next: "Change the outdated assertion to expect the refusal; keep the route's protection unchanged. One small Orbit PR."
    owner: "none"
    queue: "batch 3 of 5: build (one test). Claim ux#128."
  - id: "SB-108"
    title: "Roles and memberships redesign (departments, end dates)"
    asked: "His words 5 Oct: on hold, revisit later."
    asked_on: "2026-10-05"
    state: "parked"
    mocks:
      - "artifact:3V8AGPYGLYGESrFTtx3vZH"
    prs: []
    waiting_on: "Khalid lifts the hold."
    next: "Nothing."
    owner: "Khalid"
---
