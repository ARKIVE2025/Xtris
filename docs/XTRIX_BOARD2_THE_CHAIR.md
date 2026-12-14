# XTRIX Board 2 — The Chair

Current CAPABILITY (2026-12-14): cinematic black room, no questionnaire. Board 1 earns one chosen capability (THROW+ trap or POINT-BLANK close-in decoy), Board 3 the other; see docs/XTRIX_RUNNER_ENGINE.md and js/capabilities.js. The Build/signal-page sections below are the original V1 record.

Status: BUILT V1, 2026-12-12, SW v37. Separate js/board2.js + css/board2.css + lazy js/board2-art.js (Cliff-created images: ship male/female, Files, Terminal, Code, Build). Entry: BOARD 2 — THE CHAIR on the start panel. Local progress only; backend freedBoard still needed.

## Locked direction

- The person made it out of Board 1. Board 2 goes to the ship.
- Focused on the chair. Learning real-world computer skills and jumping in.
- Four levels: **Files, Terminal, Code, Build**.
- A little different gameplay for this board: solving and building, not running from the Agent.
- After this mission, return to the previous style.
- Bruno, SW v35 (2026-12-12 23:10 CST): Freed is per-board. Board 2 must be cleared to become Freed there, so the chair board starts as a learner, not a developer. Backend `freedBoard` field still needed when Board 2 exists.

## Core loop

1. Wake / sit in the chair on the broadcast deck.
2. Operator loads one skill program.
3. Jump in. An empty training space builds around the Runner.
4. Learn one thing, use it, then prove it without the hint.
5. Signal ends. Back in the chair. Operator reacts, loads the next program.

The chair is the hub between every level. The ship does not need to be a big map.

## Rules for the feel

- No Agent, no phones, no Trace chase.
- Mistakes glitch the room and bring an Operator hint. No game over for learning.
- Real skills, phone-friendly: tap word/code blocks first, typing optional.
- One new idea at a time. Show it, let them use it, then take the training wheels off.
- Every level ends with something visibly changed by the player.

## Ship — broadcast deck

**Layout**

- One screen, side view. Chair center.
- Operator and his screens on one side, cables and broadcast gear on the other.
- Four small program lights above the chair: Files, Terminal, Code, Build. Each lights when finished.

**Look**

- Real world: cold steel, cracked leather, patched cables, amber work lights.
- Dark and quiet. No green code rain here.
- The chair is the brightest thing in the room.

**Feel**

- Safe, but old and hiding. Ship hum, soft beeps, Operator close by.

## Level 1 — Files

**Skill:** how a computer is organized. Folders, paths, file names, extensions, save and backup.

**Layout**

- A long archive hall, left to right.
- Folder doors marked `home`, `documents`, `pictures`, `ship`.
- A path sign overhead always shows where you are, like `home / documents`.
- Stations: find a file, read its extension, rename it, move it, make a backup.

**Mission**

- Find the manifest copy, put it in the right folder, and back it up before the program ends.

**Look**

- Deep blue archive. Tall shelves, glowing folder doors, paper-white file cards.
- Clean and calm. First time the inside of a computer looks friendly.

**Feel**

- Discovery. "So this is where everything lives."

## Level 2 — Terminal

**Skill:** real commands, one at a time: `pwd`, `ls`, `cd`, `cat`, `mkdir`.

**Layout**

- A black corridor of locked gates.
- Each gate has one prompt. The right command opens it.
- Word bank at the bottom for phone players. Typing allowed, never required.
- Final gate chains two commands with no hint.

**Mission**

- Reach a locked ship log using only commands. No doors to tap.

**Look**

- Black room, green text, one blinking cursor.
- Words build the floor and gates as commands run.

**Feel**

- Power. The computer does what you say.

## Level 3 — Code

**Skill:** HTML and CSS basics. Tags, text, a button, color, size.

**Layout**

- An empty white training room with a code panel on one side.
- Stations add one piece at a time: a sign, a door, a button, then style them.
- Every change shows live in the room, not in a preview box.

**Mission**

- Build your own exit. The room has no door until the player codes one.

**Look**

- White and light gray blueprint space. Thin grid lines.
- Player's colors become the only color in the room.

**Feel**

- Creation. "I changed the world with words."

## Level 4 — Build

**Skill:** put it together. Find the files, open them, fix the code, test it, finish it.

**Layout**

- A small workshop with four stations in order: Files, Terminal, Code, Test.
- A broken signal page sits in the center and repairs as each station is done.
- One real bug to find, with an Operator hint if stuck.

**Mission**

- Build a small personal signal page: their Runner name, one line, one button, their colors.
- Saved to their profile. Nothing publishes anywhere without the player choosing it.

**Look**

- Warm workshop light inside the training space. Tools, screens, the finished page glowing center.
- Closest the training world gets to the ship's amber.

**Feel**

- Earned. They made a real thing.

## End of board

- Back in the chair. All four program lights on.
- Operator: now you know what you're looking at in there.
- Chair again, signal rising. Board 3 returns to the previous style — stealth, Agent, phones — but the player understands the code now.

## Art (Cliff-created V1, in game)

- Broadcast deck with chair center, male and female Runner seated
- Operator at his screens
- Archive hall and folder doors
- Terminal corridor and prompt gates
- White code room, grid, code panel
- Workshop and signal page
- Program lights / skill icons: Files, Terminal, Code, Build

## Open decisions

- Board name: The Chair, or another name?
- How much typing: word bank only, or typing rewarded?
- Does the finished signal page show anywhere other players can see, or profile only?
- Comic panels between levels, or Operator lines only?
