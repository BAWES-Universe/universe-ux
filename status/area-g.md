---
id: "area-g"
title: "Voice and video"
area: "G"
order: 8
read_at: "2026-12-23T05:45Z"
items:
  - id: "SB-097"
    title: "A voice bot in a group answers its spoken name (no silent \"Listening to you\")"
    asked: "His reports 8 Dec, 10:12 and 10:45 PM Kuwait (A1)."
    asked_on: "2026-12-08"
    state: "in review"
    mocks:
      - "artifact:VK3aB9QAtQfurFLp77ACMi"
    prs:
      - "game#2315 open"
    waiting_on: "Review and his merge. He decided 18 Dec, 12:32 PM Kuwait: no tap, the name is heard."
    next: "Ready check on game#2315."
    owner: "GPT built it; Sonnet fixes review findings"
  - id: "SB-098"
    title: "Voice: wrong language heard, side talk taken as a request"
    asked: "Three agent plans merged into one consensus file, 18 Dec."
    asked_on: "2026-12-18"
    state: "building"
    mocks:
      - "artifact:QfsLEgSRjyHYpCyz2FZ1JJ"
    prs:
      - "game#2327 draft"
      - "game#2328 draft"
      - "game#2329 draft"
      - "orbit#1158 merged"
      - "orbit#1236 merged: choose the check in Orbit"
      - "game#2418 open: \"Were you talking to Nova?\", joins game#2315 and game#2327 to game#2329"
    related:
      - "game#2326 issue: his three questions, answered 23 Dec"
    waiting_on: "Review of game#2418. Khalid answered the three questions on 23 Dec: checking is a setting on each Brick, today's Bricks stay as they are, and tests use agreed recordings only."
    next: "orbit#1236 is released. Merge game#2418. The company is chosen when he adds its key; the paid voice test waits for an amount he types."
    owner: "Consensus thread"
  - id: "SB-099"
    title: "Walkie-talkie linked areas"
    asked: "He took it out of 0.5.0 on 17 Nov: \"needs mock first\"."
    asked_on: "2026-11-17"
    state: "agreed"
    mocks: []
    prs: []
    related:
      - "ux#124 issue: claim here"
    waiting_on: "He said yes on 23 Dec. Built and tested, not in a pull request yet: it goes on top of game#2364 and orbit#1206."
    next: "Open the second voice and rooms pull request once game#2364 and orbit#1206 merge. You pick the other room from a \"Talks with\" list."
    owner: "Assigned 22 Dec: Voice build thread"
  - id: "SB-100"
    title: "Video faces for bots"
    asked: "His ask 8 Nov, \"not urgent\"."
    asked_on: "2026-11-08"
    state: "asked"
    mocks: []
    prs: []
    related:
      - "ux#138 issue: claim here"
    waiting_on: "Nothing urgent: his own word on 8 Nov. The drawn Brick faces are in review separately."
    next: "Reviewers say whether to park it. A short test would need a vendor key."
    owner: "Assigned 22 Dec: Voice build thread"
  - id: "SB-139"
    title: "Living Bricks: a Brick's own face in the video tile, calm or playful by the moment"
    asked: "Proposal ux#164 (19 Dec). His words: \"it should know when to be calm and when to be playful\", then \"it does look good\"."
    asked_on: "2026-12-19"
    state: "released"
    mocks:
      - "ux#165"
    prs:
      - "game#2337 merged: native Bricks get their face in the video tile"
    related:
      - "ux#164 issue: the proposal"
      - "ux#165 PR: the mock, merged 23 Dec"
    waiting_on: "Nothing. It is in a released version."
    next: "Try it in a call: the Brick's face shows in its video tile."
    owner: "Living Bricks build thread"
  - id: "SB-101"
    title: "Meeting recording from upstream"
    asked: "His ask 2 Nov."
    asked_on: "2026-11-02"
    state: "parked"
    mocks: []
    prs: []
    related:
      - "ux#127 issue: claim here"
    waiting_on: "Nothing. He parked it on 24 Dec: \"park the recording for future when theres demand for it if theres ever demand for it. they can still use third party apps to record if they want\"."
    next: "None until people ask for it. It is heavy to host and few would use it. The drawing (Stay or Leave, and Delete) is kept."
    owner: "Khalid (parked 24 Dec)"
    unverified: "Whether he asked for it: the row said 2 Nov, and on 24 Dec he said he does not think he did."
  - id: "SB-169"
    title: "What a voice bot says on a long answer (today: \"I've put the rest in the chat\")"
    asked: "8 Nov: he called the options page unrealistic, disliked \"I've put the rest in the chat\", and asked for research first, then one decision at a time."
    asked_on: "2026-11-08"
    state: "agreed"
    mocks:
      - "artifact:T2xnrAFwphTUKBqmziUzda"
    prs: []
    waiting_on: "He said yes on 23 Dec. Built and tested, not in a pull request yet: it goes on top of game#2364 and orbit#1206."
    next: "Open the second voice and rooms pull request once game#2364 and orbit#1206 merge. It is a voice setting; today's Bricks stay as they are."
    owner: "Assigned 22 Dec: Voice build thread"
  - id: "SB-170"
    title: "Voice cards never brought back: a caption over a bot on the map while it talks, \"Talk to this bot\" (push to talk), Listen on a voice note reply, tests on real iPhones"
    asked: "8 Nov: \"don't know\" to all nine voice cards; he raised push to talk himself."
    asked_on: "2026-11-08"
    state: "agreed"
    mocks:
      - "artifact:8sVpT6wcxCXAEdUJM1MKBG"
    prs: []
    waiting_on: "He said yes on 23 Dec. Built and tested, not in a pull request yet: it goes on top of game#2364 and orbit#1206."
    next: "Open the second voice and rooms pull request once game#2364 and orbit#1206 merge."
    owner: "Assigned 22 Dec: Voice build thread"
    unverified: "The tests on real iPhones were not checked."
  - id: "SB-171"
    title: "A matching voice when Universe AI changes voice company, so bots don't all sound the same"
    asked: "7 Nov: matching voices \"rather than all sounding like Katie\"."
    asked_on: "2026-11-07"
    state: "agreed"
    mocks:
      - "artifact:JUTyfeioV9jEDPoA5BY8ju"
    prs: []
    related:
      - "orbit#840 issue: his ask"
    waiting_on: "He said yes on 23 Dec. Built and tested, not in a pull request yet: it goes on top of game#2364 and orbit#1206."
    next: "Open the second voice and rooms pull request once game#2364 and orbit#1206 merge."
    owner: "Assigned 22 Dec: Voice build thread"
  - id: "SB-172"
    title: "Your own speech server on the admin side (\"New voice provider\" page), and Universe AI talking live"
    asked: "Not traced to his words; found missing in the 22 Dec voice check."
    asked_on: "2026-12-22"
    state: "agreed"
    mocks: []
    prs: []
    waiting_on: "He said yes on 23 Dec. Built and tested, not in a pull request yet: it goes on top of game#2364 and orbit#1206."
    next: "Open the second voice and rooms pull request once game#2364 and orbit#1206 merge."
    owner: "Assigned 22 Dec: Voice build thread"
  - id: "SB-173"
    title: "Calling a Brick: the walk-up card as drawn, Working and Waiting for your OK on the call bar, Stop speaking, a Call row in a bot's rules, call time in usage"
    asked: "General yes on One simple Brick v10: \"in general most of what you sent me looks good\" (11 Nov, 9:03 AM Kuwait). Drawn in Part 18 and Desktop 15 to 17; no yes on the call pictures themselves found."
    asked_on: "2026-11-11"
    state: "in review"
    mocks:
      - "artifact:A3Yipi3tw9iBoJiwNCUBKS"
    prs:
      - "game#2364 open"
    related:
      - "game#2004 issue: the call work, no builder named"
      - "game#2080 open since 18 Nov: counts call time, has conflicts"
      - "game#2040 merged: chose its own walk-up card"
      - "orbit#1206 open: the words on a locked phone"
    waiting_on: "Review and his merge."
    next: "Close game#2080 once this merges, then try a real call end to end."
    owner: "Assigned 22 Dec: Voice build thread"
---
