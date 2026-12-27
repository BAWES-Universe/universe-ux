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
    waiting_on: "CodeRabbit's review of orbit#1152 and game#2322, then his merge."
    next: "Merge orbit#1087 first, then orbit#1152, then game#2322."
    owner: "GPT built it; Sonnet fixes review findings"
  - id: "SB-106"
    title: "Orbit layout rethink, friends' home, custom uploads redesign"
    asked: "Paused \"until v0.3.0 ships\" (October). v0.3.0 shipped in October; never brought back."
    asked_on: "2026-10-01"
    state: "parked"
    mocks:
      - "ux#170"
    prs:
      - "game#2375 draft: the new home, which holds both (SB-190); not on dev, not for merging"
      - "orbit#1218 draft: Orbit's half; not on dev, not for merging"
    related:
      - "ux#151 issue: claim here"
    waiting_on: "The releases, with the new home (SB-190), which he parked on 24 Dec. Most of the October list is live already. His yes of 23 Dec to what was left stands: the phone Space screen (rooms first, no list of strangers) and one set of choices for who sees where you are."
    next: "After the releases, go through both with him together with the new home. If the new home is dropped, build them on today's screens."
    owner: "Assigned 22 Dec: Build the lost items and website Brick fixes thread"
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
    state: "merged"
    mocks: []
    prs:
      - "orbit#1161 merged (reported to fix this test; not checked here)"
    related:
      - "ux#128 issue: claim here (test run, comment 7845282711)"
    waiting_on: "The next release."
    next: "Check that the route still refuses."
    owner: "Dev desk"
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
  - id: "SB-178"
    title: "Roles: \"Who can\", per place (which roles may enter a room or a world)"
    asked: "\"Keep\" (18 Oct) on the roles plan; the mock was to be reworked and sent to him."
    asked_on: "2026-10-18"
    state: "in review"
    mocks:
      - "artifact:HUYCB1uyZkyadgK3Y5SxvW"
      - "artifact:63Z19kfniX7WNFkwTik2AF"
    prs:
      - "orbit#1278 open: choose which roles can enter a room"
      - "game#2445 open: who is inside, and sending them out"
    related:
      - "orbit#314 issue"
    waiting_on: "Review and his merge. He approved the screens; people inside leave right away when they can no longer enter (23 Dec)."
    next: "Review both."
    owner: "Assigned 23 Dec: Show universe visitors and room roles thread"
  - id: "SB-179"
    title: "Roles: an access checker, \"Why can't I?\" explanations, and kick from a room"
    asked: "Part of the roles plan he kept, 18 Oct; the screens were not approved by themselves."
    asked_on: "2026-10-18"
    state: "mocked"
    mocks:
      - "artifact:HUYCB1uyZkyadgK3Y5SxvW"
      - "artifact:63Z19kfniX7WNFkwTik2AF"
    prs: []
    related:
      - "game#2445 open: sending someone out of a room, for rooms with chosen roles (SB-178)"
    waiting_on: "The assigned thread to start the access checker and \"Why can't I?\"; neither is built yet."
    next: "After SB-178: check what is left of kicking someone from a room."
    owner: "Assigned 22 Dec: Finish Team Library and lost Orbit screens thread"
  - id: "SB-180"
    title: "Who is here now, on the cards in Space"
    asked: "He likes the idea (his note on orbit#477, filed 20 Oct)."
    asked_on: "2026-10-20"
    state: "parked"
    mocks: []
    prs: []
    related:
      - "orbit#477 issue"
    waiting_on: "Khalid lifts the hold. Parked 20 Oct with the You and Orbit redesign: \"lets revisit design changes later\" (his note on orbit#477)."
    next: "Nothing until he lifts the hold; then draw one before and after."
    owner: "Khalid"
  - id: "SB-181"
    title: "Orbit top bar: the Super admin badge moves into the You card, a pull-down handle for the menu, a visible Ctrl/⌘ K"
    asked: "His idea, 2 Oct (orbit#242)."
    asked_on: "2026-10-02"
    state: "parked"
    mocks: []
    prs: []
    related:
      - "orbit#242 issue"
    waiting_on: "Khalid lifts the hold. On hold at his word (orbit#242 is marked on hold)."
    next: "Nothing until he lifts the hold; then draw one before and after."
    owner: "Khalid"
  - id: "SB-182"
    title: "Recent visitors on world and universe pages say who is a member, with Invite as member on tap"
    asked: "Yes for rooms on the Tap a visitor mock; asked for worlds and universes in orbit#317 (10 Oct)."
    asked_on: "2026-10-10"
    state: "agreed"
    mocks:
      - "artifact:2LP23wo7pGwKCYd1EJktNC"
    prs: []
    related:
      - "orbit#317 issue"
      - "orbit#1194 open: must merge first"
      - "orbit#1226 open: who may see visitors"
    waiting_on: "Built and tested, not in a pull request yet: it opens once orbit#1194 merges. He said yes again on 23 Dec."
    next: "Open the pull request after orbit#1194. It shows the exact worlds and roles, only to admins allowed to see them."
    owner: "Assigned 22 Dec: Finish Team Library and lost Orbit screens thread"
  - id: "SB-183"
    title: "Brick reports inbox: weekly sort, \"Needs you\", Lessons, told once when it is fixed, test chats"
    asked: "Drawn 26 Nov. His yes of 22 Dec was for the reports page only, not for these parts."
    asked_on: "2026-11-26"
    state: "mocked"
    mocks:
      - "artifact:WzNusKgfYPEupRMcG4jWC8"
    prs: []
    related:
      - "orbit#1152 open: told once when it is fixed"
      - "game#2322 open: told once when it is fixed"
    waiting_on: "A new drawing, which outside agents read before him. The weekly sort, \"Needs you\", Lessons and test chats are not built."
    next: "Redraw those four parts. \"Told once when it is fixed\" is built in orbit#1152 and game#2322 (SB-105)."
    owner: "Assigned 22 Dec: Revive the Sentry-like Brick reports page thread"
    correction: "27 Dec: the row said he had approved these parts on 22 Dec. That picture showed only the reports page. Same ask, same date."
  - id: "SB-209"
    title: "Admins see who visited their universe, with a \"See visitors\" permission, and visitors are told"
    asked: "\"yes to all\" (23 Dec) on the decision list: visitors. Old records are deleted after a time he sets."
    asked_on: "2026-12-23"
    state: "dropped"
    mocks: []
    prs: []
    related:
      - "orbit#1226 closed 25 Dec, not merged"
      - "game#2390 closed 25 Dec, not merged"
    waiting_on: "Nothing. On 24 Dec, after seeing the screens, he said no to this; today's behaviour stays."
    next: "Nothing."
    owner: "Assigned 23 Dec: Show universe visitors and room roles thread"
  - id: "SB-217"
    title: "You are first in People online, tagged \"You\""
    asked: "\"yes to all\" (23 Dec) on the decision list: \"You\" first."
    asked_on: "2026-12-23"
    state: "agreed"
    mocks: []
    prs: []
    related:
      - "orbit#1194 open: must merge first"
    waiting_on: "Built and tested, not in a pull request yet: it opens once orbit#1194 merges."
    next: "Open the pull request after orbit#1194, together with SB-182."
    owner: "Assigned 22 Dec: Finish Team Library and lost Orbit screens thread"
  - id: "SB-219"
    title: "One Safety page for a whole universe, with the world named on each entry"
    asked: "\"yes to all\" (23 Dec) on the decision list: one Safety page. Each admin sees only worlds where they may ban."
    asked_on: "2026-12-23"
    state: "parked"
    mocks:
      - "ux#176"
    prs: []
    waiting_on: "The releases. On 24 Dec he said the new Orbit look \"isnt good enough\" and parked it: \"id rather we finalize stuff and push out releases before we revisit the new orbit or the chat experience on dev\". His yes of 23 Dec to this part stands."
    next: "After the releases, go through the new Orbit with him in detail, then build this in the look he picks."
    owner: "Assigned 23 Dec: Redesign Orbit to match new home thread"
  - id: "SB-220"
    title: "Universe admins get a page for each Brick standing there, and can remove it"
    asked: "\"yes to all\" (23 Dec) on the decision list: a page for each Brick. Its private chats are never shown."
    asked_on: "2026-12-23"
    state: "parked"
    mocks:
      - "ux#176"
    prs: []
    waiting_on: "The releases. On 24 Dec he said the new Orbit look \"isnt good enough\" and parked it: \"id rather we finalize stuff and push out releases before we revisit the new orbit or the chat experience on dev\". His yes of 23 Dec to this part stands."
    next: "After the releases, go through the new Orbit with him in detail, then build this in the look he picks."
    owner: "Assigned 23 Dec: Redesign Orbit to match new home thread"
  - id: "SB-221"
    title: "Orbit follows the app's light or dark look inside Universe, and your own choice outside"
    asked: "\"yes to all\" (23 Dec) on the decision list: Orbit's look."
    asked_on: "2026-12-23"
    state: "parked"
    mocks:
      - "ux#176"
    prs: []
    waiting_on: "The releases. On 24 Dec he said the new Orbit look \"isnt good enough\" and parked it: \"id rather we finalize stuff and push out releases before we revisit the new orbit or the chat experience on dev\". His yes of 23 Dec to this part stands."
    next: "After the releases, go through the new Orbit with him in detail, then build this in the look he picks."
    owner: "Assigned 23 Dec: Redesign Orbit to match new home thread"
---
