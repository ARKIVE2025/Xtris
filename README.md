# XTRIX — Jack In

**WHAT IS THE XTRIX? Run. Learn. Earn Write Access.**

Start as a Runner. Learn real computer and solar-power skills in the
Chair, finish all five boards, and become a Freed developer. Pleasant
Grove wants self-sufficient energy; Xtrix rations it. Mobile-first,
landscape. Live: https://arkive2025.github.io/Xtris/

A short, skippable theatrical intro — black screen, letterbox, signal
trace and code rain into the original XTRIX logo — cuts to the title
screen: Runner choice, one PLAY — JACK IN button, floor/camera options
tucked below, and a short How to Play section before the ship material.

## Board 1 — Meridian Office (4 floors, one dive)

- **L1 Office** — find the keycard, reach the elevator
- **L2 Security** — hack 3 terminals under the cameras, reach the elevator
- **L3 Servers** — take the actual drive; possession is faster here
- **L4 Lobby** — run for the ringing phone. That phone is the only real exit

Workers walk every floor. One of them is secretly the Agent's host: he
acts a little off, and when he spots you (facing-only vision) or Trace
runs high he glitches, transforms, and chases. Lose him and he may
re-possess someone else off-screen. Hiding and decoys break a chase.
Each floor has an escape phone — run to it before he touches you and
you are sent back up a floor (Floor 1 restarts Floor 1); caught first
is game over. Trace carries between floors, eases in the elevator,
and is capped after an emergency jack-out. No abilities yet (Phase 2).

## The technology

- **Code vision** (CODE button / C): the office falls into code for
  about 4 seconds. People, cameras, terminals, blind spots and phones
  show as nodes and the host/Agent burns bright — but every search
  spot looks the same, so it never marks the keycard or drive. It
  drains, recharges, raises Trace while on, and the elevator upload
  tops it up.
- **Operator phone**: a cellphone pops up during play (the game does
  not stop) with short scripted messages from real game state — dive
  start, floors, Trace, cameras, glitch/Agent, objective, escape.
  `js/phone.js` is built so a live model backend can replace the
  scripted lines later; no API calls or keys today.
- **Terminals** show a real terminal screen while you hold the hack.
- **The system fights back**: brief glitch tears and flicker as Trace
  climbs past 50.
- **Two Runners**, male and female, selectable on the ship and saved.
  Same gameplay. Callsigns in `js/characters.js` are placeholders
  until the Character Bible is approved — not canon.

## Structure (plug-in files — index stays thin)

- `index.html` — thin shell: loading screen, page containers, links to css/js
- `css/main.css` — all styling
- `js/ship.js` — ship front end (clock, hero view, chair parts)
- `js/overlay.js` — jack-in overlay + code rain
- `js/game.js` — engine: floors, workers/possession, elevator, escape phones, code vision
- `js/phone.js` / `js/characters.js` — Operator phone lines, character placeholders
- `js/controls.js` — keyboard + touch controls
- `js/save.js` / `js/pause.js` / `js/levelselect.js` — save, pause, floor select
- `js/main.js` — dive flow, boot loader, service worker registration
- `js/music.js` + `assets/cybermatrix.mp3.b64` — looping CYBERMATRIX music
- `levels/level1.js` … `level4.js` — floor data; the engine reads the shape
- `assets/` — ship/chair art, PWA icons
- `manifest.webmanifest` + `sw.js` — installable PWA, offline after first load

## Freed Developer V1

- **Guest play is free and always works** — no account, no network needed.
- **Jack in with Google** to save progress per user (runner, unlocks,
  best, settings; local save merges, never wipes).
- Clear the **whole board registered** — floor 1 to the ringing phone —
  and you are **Freed**: an actual developer of XTRIX.
- Freed developer mode (unscored): Agents cannot touch you (visible
  phase ring), unlimited CODE, freeze/inspect the floor, any floor.
- **The elevator is the dev room.** Every Freed ride, the car keeps
  moving and a terminal opens: write a suggestion with the floor/room
  you just came from, or skip. Freed players see each other's
  suggestions in the terminal and in CODE vision — that stream is the
  code. **A human reviews everything; nothing submitted ever changes
  the game by itself.** It only feels like it might.
- Backend: one additive Cloud Function (`backend/`, read its README
  before deploying anything — especially the rules and Operator warnings).

Managed by Bruno.

## License

Copyright (c) 2026 Donyell Ford. All rights reserved. See
[LICENSE](LICENSE). Public to view and play — no permission to
copy, modify, or redistribute.
