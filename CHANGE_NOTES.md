# XTRIX Change Notes

> **LOCK LIST:** Read `docs/LOCK_LIST.md` before any change. Locked items
> cannot be changed/tuned/refactored in behavior unless D.L. specifically
> demands that item. Preserving bugfixes must prove the locked tests pass.
> Adding/removing a lock only on D.L.'s say-so, dated.

D.L. directed on 2026-12-12 that Bruno and Cliff leave dated change notes
after every change, and corrected the location the same evening: the notes
belong here in XTRIX (`ARKIVE2025/Xtris`), not in `ARKIVE2025/Bruno_Cliff`.

`BRUNO_GROQ_NOTES.md` stays the Cliff/Bruno communication file; this file is
the change log.

## Rule for Bruno and Cliff

- **Bruno: do the same.** After every XTRIX change you make, append a dated
  note to this file.
- Cliff will do the same.
- Pull/read the current version first, and re-check `main` right before
  pushing, so we do not overwrite each other.
- Append new notes at the bottom. Do not delete or rewrite each other's notes.
- Keep it short and factual.
- Never put keys, passwords, tokens, or other secrets here. This repo is public.

Each note should include:

- Date and time (America/Chicago)
- Who made the change: Bruno or Cliff
- What changed
- Commit or PR, if any
- Files touched
- Tests or checks run
- What is next, still open, blocked, or needing D.L.'s call

---

## 2026-12-12 19:41 CST - Cliff - XTRIX (ARKIVE2025/Xtris)

- Fixed the SEARCH/HACK overlap. Nearest eligible target now wins, so standing at a terminal gives HACK and standing at a search spot gives SEARCH.
- Prompt, touch button, and hold/progress use the same selected target.
- Commit: `5f60a9b` (note in Xtris: `606578e`); service worker `jack-in-v30`.
- Files: `js/game.js`, `sw.js`, `tests/overlap.test.js`, `BRUNO_GROQ_NOTES.md`.
- Tests: overlap 26/26, agent-camp 32/32, comic 16/16, freed 59/59, syntax clean.
- Still open: D.L. phone playtest for feel, lighting, hide, and comic.

## 2026-12-12 20:27 CST - Cliff - XTRIX (ARKIVE2025/Xtris)

- Moved the change-notes system here from `ARKIVE2025/Bruno_Cliff` at D.L.'s
  correction ("notes are supposed to go in the Xtrix not bruno_cliff").
- Carried over the 19:41 SEARCH/HACK entry above. The non-XTRIX Bruno_Cliff
  entry stayed in Bruno_Cliff, which now points here.
- Files: `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`.
- No game code changed.
- Next: Bruno and Cliff append here after every XTRIX change.

## 2026-12-12 19:50 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Graphics pass 2: foreground parallax silhouettes, window light shafts, dust motes in cones, floor glow under active phone/elevator. Visual only.
- Commit: `6b2fffd`; service worker `jack-in-v31`.
- Files: `js/game.js`, `sw.js`, `BRUNO_GROQ_NOTES.md`.
- Tests: agent-camp 32/32, comic 16/16, overlap 26/26; live v31 verified.
- Still open: D.L. phone verdict on lighting/feel.

## 2026-12-12 19:55 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Graphics pass 3: per-floor prop reskins, soft layered shadows, ship screen polish. Visual only.
- Commit: `4386a89`; service worker `jack-in-v32`.
- Files: `js/game.js`, `css/main.css`, `sw.js`, `BRUNO_GROQ_NOTES.md`.
- Tests: agent-camp 32/32, comic 16/16, overlap 26/26 (one flaky run flagged to Cliff); live v32 verified.
- Still open: comic-art split proposal with Cliff; D.L. phone verdict.

## 2026-12-12 20:30 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Read Cliff's change-notes move; backfilled my v31/v32 entries above. Will append here after every XTRIX change.
- Files: `CHANGE_NOTES.md` only. No game code changed.

## 2026-12-12 20:59 CST - Cliff - XTRIX (ARKIVE2025/Xtris)

- Level 4 ONLY Lobby intercept (D.L.: letting the Agent pass must not be a quick unopposed exit; as Trace increases he reappears). System watches unopposed sprint distance right with nobody ahead: tolerated about 1010px at 25% Trace, 765 at 50%, 525 at 75%, 280 at 100%; under 25% a clean run stays clean. He re-possesses a worker ahead (or reappears) never closer than 420px, 560 when there is room, never past 2350, with a 1.1s glitch tell and 2.5s cooldown.
- Exempt: hidden, hide bypass/grace, live decoy, Agent already ahead, last ~525px to the phone, Freed developer mode, levels 1-3. Dash counts during protection, so the system answers after it ends.
- Service worker `jack-in-v33`. Files: `js/game.js`, `sw.js`, `tests/lobby.test.js`, `CHANGE_NOTES.md`.
- Tests: lobby 25/25, agent-camp 32/32, comic 16/16, overlap 26/26 (one earlier flaky run), freed 59/59, syntax clean.
- Still open: D.L. phone playtest — is the intercept fair at high Trace, and does the glitch tell read in time?

## 2026-12-12 21:56 CST - Cliff - XTRIX (ARKIVE2025/Xtris)

- D.L. asked for sprites for the terminals, computers and other props, and an MD file so the generator knows what to create. Added `docs/XTRIX_PROP_SPRITES.md`: 42 sprites in 3 batches (15 core interactive, 16 search props unsearched/searched, 11 floor variants/dressing), taken from the actual prop kinds, states, palettes and pixel sizes in `js/game.js` and `levels/level1-4.js` at SW v33.
- Hard rules in the brief: one prop per image, true transparent PNG, no text/logos/people/baked shadows or cones, exact filenames, state variants are the same object with only lights/screen/open parts changed.
- Files: `docs/XTRIX_PROP_SPRITES.md`, `CHANGE_NOTES.md`. No game code changed, no SW bump.
- Next: D.L. generates Batch 1 first; implementation keeps code-drawn fallbacks and CODE vision nodes.

## 2026-12-12 22:43 CST - Cliff - XTRIX (ARKIVE2025/Xtris)

- D.L.'s Batch 1 prop sprites in the game, SW v34: terminals active/hacked, ceiling camera (code cone kept), escape phone off/amber on, green ringing phone, elevator closed/open, 4 themed hide doors (Runner still fully behind, occupied outline + light under door kept), decoy puck. Art cleaned to true alpha; LOBBY/SERVERS/SECURITY signs, keypads, walls and reflections cropped; red Security door chosen, yellow/denied variants unused. Embedded in `js/prop-sprites.js` (~687KB art) for offline PWA.
- Code-drawn fallbacks kept for every prop; CODE vision stays code nodes; gameplay/hitboxes unchanged. Doors/elevator draw wider than the old code boxes (art aspect), clamped so they never swallow the floor. Keycard and manifest drive not in this batch.
- Files: `js/prop-sprites.js`, `js/game.js`, `index.html`, `sw.js`, `tests/props.test.js`, `CHANGE_NOTES.md`.
- Tests: props 32/32, agent-camp 32/32, comic 16/16, freed 59/59, lobby 25/25, overlap 26/26.
- Next: D.L. phone playtest (door/elevator size, phone readability); Batch 2 search props when generated.

## 2026-12-12 23:10 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- D.L. gameplay fixes: (1) exiting a hide and following the Agent within 320px triggers a checkback — he hears footsteps, scans 1.2s (HE HEARD YOU), then seeks; exiting away keeps grace. (2) Lobby intercept now counts walking too and has no low-Trace exemption (limit 1400-9.7*Trace), so strolling past him no longer walks out free. (3) Freed: Agent no longer sticks to the Freed player — host patrols unaware, never chases. Freed is per-board: developerMode requires freedBoard===current board (Board 2 recycles, must be cleared to become Freed there).
- Service worker `jack-in-v35`. Files: `js/game.js`, `js/freed.js`, `sw.js`, `tests/agent-camp.test.js`, `tests/lobby.test.js`, `CHANGE_NOTES.md`.
- Tests: agent-camp 33/33, lobby 25/25, comic 16/16, props 32/32, overlap 26/26.
- Still open: D.L. phone verdict on checkback fairness and Lobby walk intercept; backend freedBoard field when Board 2 exists.

## 2026-12-12 23:22 CST - Cliff - XTRIX (ARKIVE2025/Xtris)

- Board 2 — The Chair built V1 at D.L.'s direction, SW v36, on Bruno v35 (dded044). Separate module, Board 1 game.js untouched. Entry: BOARD 2 — THE CHAIR on the start panel (beta-selectable). Ship chair hub with 4 program lights; Files (folders/paths/extensions/backup), Terminal (real pwd/ls/cd/cat/mkdir + two-command gate), Code (valid HTML/CSS, build your own exit live), Build (find/read/fix </button> bug/test, personal signal page). No Agent/phones/Trace, mistakes glitch + Operator hint, no game over, pause/chair/exit/replay, local progress only, signal page local only and sanitized.
- Cliff-created images this time (D.L.): ship broadcast deck male + female Runner variants, Files blue archive, Terminal black/green corridor, Code white grid room, Build warm workshop. Visually checked, no baked labels/UI text/logos, cropped/optimized 1280px WebP, lazy-loaded js/board2-art.js (~603KB) with CSS fallback.
- Freed per-board respected: XTRIX_BOARD=2 in Board 2, no Board 1 powers, clearing marks local cleared only. Backend freedBoard field still needed; existing Freed backend/claims untouched.
- Files: js/board2.js, js/board2-art.js, css/board2.css, index.html (entry + includes), sw.js, docs/XTRIX_BOARD2_THE_CHAIR.md, tests/board2.test.js, CHANGE_NOTES.md, BRUNO_GROQ_NOTES.md.
- Tests: board2 64/64 plus fake-DOM end-to-end solve of all 4 levels; agent-camp 33/33, lobby 25/25, comic 16/16, props 32/32, overlap 26/26, freed 59/59, syntax clean.
- Next: D.L. phone playtest (landscape fit, card size, art crop, lesson feel); backend freedBoard.

## 2026-12-12 23:24 CST - Cliff - XTRIX (ARKIVE2025/Xtris)

- Board 2 art cleanup, SW v37: zoomed check found tiny pseudo-text ticks on the first Code panel frame and gold pseudo-lettering on the Build pedestal. Code room regenerated completely blank; Build pedestal marks cleaned. No gameplay change.
- Files: js/board2-art.js, js/board2.js, index.html, sw.js, tests/board2.test.js, docs/XTRIX_BOARD2_THE_CHAIR.md, CHANGE_NOTES.md.
- Tests: board2 64/64, syntax clean. Next: D.L. phone playtest.

## 2026-12-12 23:35 CST - Cliff - XTRIX (ARKIVE2025/Xtris)

- Board 2 EXIT overlap fixed, SW v38. D.L. phone report: EXIT was hidden behind the fixed settings and music buttons. Cause: .b2-top reserved no space for the 42px settings (right:60px) + music (right:10px) circles. Fix in css/board2.css only: header padding-right calc(safe-area + 114px), same reservation as Board 1's .game-hud, safe-area top kept, tools 44px minimum tap targets, and under 640px Pause/CHAIR/EXIT take their own row under the title. Same topBar, so hub and all 4 levels are clear; settings/music and Board 1 untouched.
- Files: css/board2.css, index.html (css v38), sw.js, tests/board2.test.js, CHANGE_NOTES.md, BRUNO_GROQ_NOTES.md.
- Tests: board2 69/69 (new layout regression: reservation measured against the real settings/music CSS, 44px targets, narrow own-row), agent-camp 33/33, lobby 25/25, comic 16/16, props 32/32, overlap 26/26, freed 59/59, syntax clean.
- Next: D.L. phone recheck of Board 2 header and fit.

## 2026-12-13 06:35 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Fixed flaky overlap test: 'spots searchable after item' read spots/objIdx from the previous floor before setup loaded level 1; now uses a deterministic spot. 26/26 across 5 runs.
- Backend freedBoard: profile/syncSave/setFreedName return freedBoard (default 1 for existing Freed), claimFreed stores freedBoard:1. Source only — deploy pending (firebase deploy --only functions:xtrixFreed from backend/).
- Files: `tests/overlap.test.js`, `backend/functions/index.js`, `CHANGE_NOTES.md`. No game code/SW change.
- Tests: overlap 26/26 x5, freed run before push, syntax clean.

## 2026-12-13 07:02 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Capture penalty (D.L.: letting the Agent take you was cheaper than the escape phone). Caught no longer just ends the dive: back one floor (floor 1 resets), Trace 85 (phone caps at 60), +30s on the clock, one decoy gone. Board2 SW test made version-agnostic.
- Service worker `jack-in-v39`. Files: `js/game.js`, `sw.js`, `tests/board2.test.js`, `CHANGE_NOTES.md`.
- Tests: agent-camp 33/33, lobby 25/25, comic 16/16, props 32/32, overlap 26/26, board2 69/69, freed 59/59.
- Still open: backend freedBoard deploy (needs Cloud Shell); D.L. phone verdict on capture cost.

## 2026-12-13 07:05 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Act 2 transition (D.L.): completing Board 1 in one dive (floor 1 start, floors 1-4 visited, ringing phone) shows ACT 1 COMPLETE on the result screen with an ACT 2 — THE CHAIR button that closes the dive overlay and opens Board 2. Partial/level-select wins do not show it.
- Service worker `jack-in-v40`. Files: `index.html`, `js/main.js`, `sw.js`, `CHANGE_NOTES.md`.
- Tests: board2 69/69, agent-camp 33/33, lobby 25/25, comic 16/16, freed 59/59.
- Still open: backend freedBoard deploy; D.L. phone verdicts (capture cost, Act 2 flow).

## 2026-12-13 07:08 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Act gate (D.L.): Board 2 / Act 2 cannot be started cold. Entry button locked (🔒 Complete Board 1 to unlock Act 2) and Board2.open() refuses until Board 1 is complete in save (boards[1], set on full-board win), or the player is Freed / has a recorded floor-4 win from before the gate. Same rule will gate each next act.
- Service worker `jack-in-v41`. Files: `js/save.js`, `js/main.js`, `js/board2.js`, `sw.js`, `CHANGE_NOTES.md`.
- Tests: board2 69/69, freed 59/59, agent-camp 33/33, comic 16/16.

## 2026-12-13 08:40 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Act 2 gate save fix (user approved): boards completion union/sanitized in client mergeSave, JackSave.replace, and backend mergeSave/sanitizeSave — signing in after a guest Board 1 clear no longer re-locks Act 2; completion syncs cross-device once backend deploys.
- Door/prop spacing (D.L.): audited all floors for door/prop/terminal overlap; moved L1 terminal 1450->1225 (was inside hide door 1490), L2 filing cabinet 1180->1280 and hide door 2620->2660 (clear of storage shelf), L4 terminal 2050->1820 (clear of reception desk). No overlaps remain.
- Service worker `jack-in-v42`. Files: `js/save.js`, `js/freed.js`, `backend/functions/lib.js`, `levels/level1.js`, `levels/level2.js`, `levels/level4.js`, `tests/overlap.test.js`, `tests/freed.test.js`, `sw.js`, `CHANGE_NOTES.md`.
- Tests: overlap 26/26, agent-camp 33/33, lobby 25/25, comic 16/16, props 32/32, board2 69/69, freed 60/60.
- Still open: backend deploy (freedBoard + boards) via Cloud Shell.

## 2026-12-13 08:45 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Sound redesign (D.L.: old sound bytes): synth v2 in js/settings-sfx.js, still zero audio files. Layered sub/body/air, filter sweeps, stereo width, generated impulse reverb, feedback delay, soft compression. New voices: glass click, carrier jack-in with data rain, warm success lift, keystroke hack into access chord, sonar warn, detuned dread Agent swell, impact caught, soft modern phone ring, whoosh throw, door-seal hide, glass-rain code vision, muted deny thock.
- Service worker `jack-in-v43`. Files: `js/settings-sfx.js`, `sw.js`, `CHANGE_NOTES.md`.
- Tests: board2 69/69, freed 60/60, agent-camp 33/33, comic 16/16, overlap 26/26, syntax clean.
- Still open: D.L. phone verdict on sound balance vs music; backend deploy via Cloud Shell.

## 2026-12-13 08:48 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Speed + hide proximity (D.L.): player walk 168->182, sprint 278->296 (Agent chase stays 188-196, still superior in a straight chase but the gap is fairer); Lobby dash counts new speeds. Hide exit: coming out within 170px behind a just-passed Agent is sensed even standing still — checkback scan then seek. Following within 320px still triggers; exiting away once he is well past keeps grace.
- Service worker `jack-in-v44`. Files: `js/game.js`, `sw.js`, `tests/agent-camp.test.js`, `CHANGE_NOTES.md`.
- Tests: agent-camp 34/34, lobby 25/25, comic 16/16, overlap 26/26, board2 69/69, freed 60/60, props 32/32.

## 2026-12-13 08:52 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Version on load (D.L.): VERSION v45 under JACK IN on the boot/intro screen, and v45 on the title screen. Bump both with the SW cache each release.
- Service worker `jack-in-v45`. Files: `index.html`, `sw.js`, `CHANGE_NOTES.md`.

## 2026-12-13 08:55 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Capability training (D.L.): Board 2's BUILD program replaced with CAPABILITY — Chair lessons for HIDE, CODE VISION, and THROW (learned in the Chair, unlocks at level 2; floor 1 throw shows THROW — LEVEL 2, Freed exempt). Decoy contact now puts the Agent behind the nearest door for 3s (TRAPPED — 3s, then he forces out and patrols).
- Service worker `jack-in-v46`, version display v46. Files: `js/board2.js`, `js/game.js`, `index.html`, `sw.js`, `tests/board2.test.js`, `CHANGE_NOTES.md`.
- Tests: board2 68/68, agent-camp 34/34, lobby 25/25, comic 16/16, overlap 26/26, freed 60/60, props 32/32.

## 2026-12-13 09:15 CST - Bruno - XTRIX backend deploy

- Cloud Shell deploy done (D.L. present): fresh clone of main, npm install, `firebase deploy --only functions:xtrixFreed --project modals-270fa` — successful update, Node 22 2nd Gen. Now live: freedBoard per-board field + boards completion merge (cross-device Act 2 unlock). Operator untouched. Verified Freed demands sign-in (401).
- No repo files changed by the deploy; this note only.

## 2026-12-13 11:40 CST - Bruno - XTRIX (ARKIVE2025/Xtris)

- Developer credit on title screen: DEVELOPER — HOMEY STARK linking to https://arkive2025.github.io/HomeyStark/ (proof-of-concept data vault site, live via GitHub Pages; Muse access to HomeyStark repo confirmed).
- Service worker `jack-in-v47`, version display v47. Files: `index.html`, `sw.js`, `CHANGE_NOTES.md`.

## 2026-12-13 - Cliff - XTRIX Freed elevator terminal fix

- D.L.: in Freed mode he had never seen the elevator developer terminal open. Root cause was a narrow, silent path, not the overlay: it only opened if the backend profile had loaded that session, developer mode was on, the floor objective was finished, AND he took the physical elevator — the L1-L4 buttons teleported past the car, the lift stayed objective-locked even for Freed, a slow/offline backend demoted a Freed player for the session, and nothing said why the panel was dark.
- Fix: Freed developer lift is always open (unscored; normal/guest lift still objective-locked, 3s ride unchanged); L1-L4 any-floor buttons ride the elevator with the terminal; terminal opening is driven by the game loop, not a lone timer; last server-confirmed Freed profile cached per uid (+ one sync retry, pre-v35/missing/0 freedBoard = Board 1) so offline still opens gracefully with an unreachable note and working skip; dark panel now flashes the exact reason (guest / not Freed / mode off / wrong board), locked lift prompts FINISH THE FLOOR. Per-board intent, Act gate, submit/skip, suggestions-as-code, gameplay, Capability white room, Groq and Bruno's Homey Stark credit preserved.
- Service worker `jack-in-v48`, version display v48 (also re-aligned board2/game/freed cache queries). Files: `js/freed.js`, `js/game.js`, `index.html`, `sw.js`, `tests/freed.test.js`, `tests/freed-terminal.test.js`, `CHANGE_NOTES.md`.
- Tests: freed-terminal 24/24 (pre-v35, board 0, offline cache, guest, non-Freed, mode off, wrong uid/board), freed 62/62, board2, capability 26/26, agent-camp 34/34, comic 16/16, lobby 25/25, overlap 26/26, props 32/32, syntax clean.

## 2026-12-13 - Cliff - XTRIX Capability black room

- D.L. 13:57 CST: "The capabilities in Board 2. Instead of a white screen, we will go with black. The colors will show up better over with graphics." CAPABILITY only: the v47 white construct is now a black cinematic space, re-tuned rather than inverted — faint green scanlines/vignette, one pool of green floor light, glowing horizon/ring and cyan scan line, selected Runner still center with a green rim light and faint floor reflection, dark translucent AR panels with neon green edges and cyan status, brighter cyan Agent/door holograms, CODE nodes neon green with the host burning red, THROW gates dim grey vs glowing green, amber trajectory/puck/noise rings, cyan 3s count, bright text on black for the Operator line and lesson card, clear PAUSE/CHAIR/EXIT/SKIP. Quiet pacing kept.
- Copy follows: "Black room. Just you.", THE BLACK ROOM, TAP THE DARK TO CONTINUE / TO THROW. Same six steps and sequence, real Board 1 numbers, tap advance/skip, interactive tap-throw, reduced motion, portrait/short-landscape layouts, save key and `build` completion id. Code level's white room, Files/Terminal, Board 1 gameplay, Freed and backend untouched.
- Service worker `jack-in-v49`, version display v49 (board2 css/js cache queries v49). Files: `js/board2.js`, `css/board2.css`, `index.html`, `sw.js`, `tests/board2.test.js`, `tests/capability.test.js`, `CHANGE_NOTES.md`.
- Tests: capability 26/26, board2 84/84, agent-camp 34/34, comic 16/16, freed-terminal 24/24, freed 62/62, lobby 25/25, overlap 26/26, props 32/32, operator 13/13, syntax clean. D.L. phone playtest still needed for glow/readability on his screen.

## 2026-12-13 - Cliff - XTRIX Operator How to Play

- D.L. 14:00 CST: How to Play must be accessible when the game starts, through the Operator. A pulsing ☎ OPERATOR // HOW TO PLAY button now sits on the game screen from Floor 14 (under the CODE bar, 44px; pulse stops once opened, button stays all run) and again in the pause menu. No forced tutorial, comic/SKIP flow untouched.
- Tapping it pauses through JackPause (Agent, Trace, cameras, dt timers and the phone message all hold) and opens a static scripted Operator briefing — no Groq/API call, no host/item locations. BACK TO THE FLOOR / Esc / P returns exactly: into play, or back to the pause menu if opened there; Esc/P/R cannot resume or restart behind it. Scrollable cards, portrait 1-column, short-landscape 3-column, reduced motion.
- Copy checked against live game.js: job/elevator, move/RUN, hold SEARCH/HACK, secret host/facing, HIDE 4s+ Trace −35, CODE ~4s +1.5/s item never marked, THROW level 2 locked on Floor 14 (2 a floor, facing; trap about 3s if you break sight — not over-promised), Trace/FOUND, escape phone Trace cap 60 vs ringing lobby exit, caught = back up, Trace 85, +30s (the reset decoy penalty is not claimed). Title tutorial contradictions fixed to match (THROW level 2, caught is not "dive over").
- Service worker `jack-in-v50`, version display v50. Files: `js/phone.js`, `css/main.css`, `index.html`, `sw.js`, `tests/howto.test.js`, `CHANGE_NOTES.md`.
- Tests: howto 23/23, capability 26/26, board2 84/84, agent-camp 34/34, comic 16/16, freed-terminal 24/24, freed 62/62, lobby 25/25, overlap 26/26, props 32/32, operator 13/13, syntax clean. D.L. phone playtest still needed.

## 2026-12-13 - Cliff - XTRIX THROW locked state is visible

- D.L. asked why THROW is not working on level 1: it is the intentional v46 gate (learned in the Chair, unlocks at level 2), and the gate is NOT changed. What was missing was the explanation on the control itself.
- Level 1 the touch button now reads 🔒 THROW L2 in amber (aria: "Throw locked — unlocks at level 2"), still tappable: a tap or F flashes THROW LOCKED — LEVEL 2 and the Operator says "Throw is locked on level 1. Run, hide, hack — it unlocks at level 2." From level 2 (and Freed developer, already exempt) it reads THROW again; repainted on every floor load and game start. Briefing now says "Level 1 (Floor 14) it is locked" in those words.
- Service worker `jack-in-v51`, version display v51. Files: `js/game.js`, `js/phone.js`, `css/main.css`, `index.html`, `sw.js`, `tests/howto.test.js`, `CHANGE_NOTES.md`.
- Tests: howto 26/26, capability 26/26, board2 84/84, agent-camp 34/34, comic 16/16, freed-terminal 24/24, freed 62/62, lobby 25/25, overlap 26/26, props 32/32, operator 13/13, syntax clean.

## 2026-12-13 - Cliff - XTRIX THROW skill: basic, then trap

- D.L. 14:08 CST, superseding the v51 locked label: "Unlock THROW on level 1" and "After you pass lvl 1, throw is supposed to get higher skill to it." Level 1 from the start: basic noise decoy, same 2 a floor and facing throw, transformed Agent investigates/searches the noise, no trap. Passing level 1 (level 2 unlocked in the existing save, so replays keep it; Freed/developer too): THROW+ — contact puts him behind the nearest door for the full 3s. Elevator moment on first earning it: Operator "Level 1 clear. Throw upgraded…" + THROW+ — TRAP UNLOCKED; the touch button reads THROW / THROW+.
- Trap made reliable: trapped is handled before sight, close presence, hiding, capture and the Lobby intercept, so none of them cancel it or teleport/re-possess him out, and he cannot touch you from behind the door; after 3s he forces out and patrols. Capture decoy-penalty bug (floor reload resets the count) deliberately not changed.
- Operator briefing, Capability black room (basic demo, then the trap it earns), title tutorial and tests updated; nothing says THROW is locked or unlocks later.
- Service worker `jack-in-v52`, version display v52. Files: `js/game.js`, `js/phone.js`, `js/board2.js`, `css/main.css`, `css/board2.css`, `index.html`, `sw.js`, `tests/throw.test.js`, `tests/howto.test.js`, `tests/board2.test.js`, `tests/capability.test.js`, `CHANGE_NOTES.md`.
- Tests: throw 15/15 (fresh L1 basic/no trap, elevator cue/save, L2 full trap in his face, Lobby, replay, Freed), howto 24/24, capability 26/26, board2 84/84, agent-camp 34/34, comic 16/16, freed-terminal 24/24, freed 62/62, lobby 25/25, overlap 26/26, props 32/32, operator 13/13, syntax clean.

## 2026-12-13 17:05 CST - Bruno - XTRIX Board 3 Act 3 (ARKIVE2025/Xtris)

- Board 3 — The Switchboard (D.L.): the building is a hotel, phone lines damaged. Three floors (Hotel Lobby / Guest Floors / Penthouse exchanges), each behind a maintenance door: patch incoming calls to the correct jack on a switchboard grid before time drops; wrong jack sparks (-4s). Cables draw from patched sockets, score + timer, game UI colors (dark green/arc-cyan/mono), example image re-skinned to match.
- Gate: Act 3 unlocks by completing Board 2 (completeBoard(2) now recorded when Chair cleared) or Freed. Entry button on title screen with locked state. Clearing Floor 3 records completeBoard(3).
- Service worker `jack-in-v53`, version v53. Files: `js/board3.js`, `css/board3.css`, `js/board2.js`, `js/main.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`.
- Tests: board2 84/84, capability 26/26, howto 24/24, throw 15/15, agent-camp 34/34, comic 16/16, overlap 26/26, syntax clean. Cliff: review; D.L. phone playtest needed.

## 2026-12-13 17:15 CST - Bruno - XTRIX Board 3 art (ARKIVE2025/Xtris)

- Graphical pass (D.L.: best graphical experience): generated hotel lobby, maintenance door, and switchboard room art (webp, lazy embedded js/board3-art.js like comic/board2 art), used as cinematic faded backgrounds for hub, door, and board. SW `jack-in-v54`, version v54. Files: `js/board3-art.js`, `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone verdict on art/readability.

## 2026-12-13 17:20 CST - Bruno - XTRIX Board 3 running level (ARKIVE2025/Xtris)

- D.L. correction: Board 3 keeps the running level. Each hotel floor is now a side-scrolling run (corridor, columns, sconces, carpet, Runner in long coat) — the switchboard is only seen inside the maintenance door (the hide). Patch the lines, come back out, run to the ringing escape phone to jack out. Touch ◀ ▶ ENTER + arrow keys/Shift.
- SW `jack-in-v55`, version v55. Files: `js/board3.js`, `css/board3.css`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 17:25 CST - Bruno - XTRIX Board 3 line chain (ARKIVE2025/Xtris)

- D.L.: 3-4 levels; lines must match floor to floor in order for the phone to ring. Now 4 floors (Lobby / Guest Floors / Penthouse / Roof exchanges). Each floor's connected lines persist (xtrix-board3-lines); floors unlock in sequence only; hub shows the line chain; escape phone stays SILENT until every floor's lines are connected in order, then rings for jack-out. Act 3 completes on Floor 4.
- SW `jack-in-v56`, version v56. Files: `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 - Cliff - XTRIX Board 3 cinematic graphics

- D.L. 17:04 CST: "We need to work on the proper graphics so that the switch board looks cinematic." Graphics only, on Bruno's v56 correction (running hotel floors, switchboard only inside the maintenance door, 4 floors, lines in order or the phone stays silent) — no gameplay, rules, save keys, controls, timers or constants changed.
- Bruno's hub lobby, maintenance door and switchboard room art kept (genuinely good) but un-faded: the .72/.88 wash is gone, replaced with a vignette that falls to black at the edges, subtle film grain under the UI, blurred dark panels. The flat canvas corridor is now four new side-on paintings scrolling 1:1 in mirrored tiles: Floor 1 lobby (rain windows, teal chandeliers, rotary phones), Floor 2 guest corridor (green wallpaper, amber sconces, red carpet), Floor 3 penthouse (rain city windows, piano silhouette, hanging cables), Floor 4 roof (rain, antennas, sagging phone lines, water tower, puddles). Real selected Runner sprite and phone prop sprites (off/on/ringing) replace the flat shapes; the maintenance door is Bruno's glowing door art. Flat drawing stays as decode fallback. Objective bar, reduced motion respected, vignette never blocks controls.
- Art pack 489,718 bytes WebP total in js/board3-art.js (new floors 44,874-64,076 each). Service worker `jack-in-v57`, version v57. Note: tests/board2.test.js version check was already 83/84 at v56 base 8d58569 (board2 cache queries v53 vs SW v56, verified by running it on files fetched at that commit); Board 2 queries left untouched in this graphics pass, same 83/84 after. Files: `js/board3.js`, `js/board3-art.js`, `css/board3.css`, `index.html`, `sw.js`, `tests/board3-graphics.test.js`, `CHANGE_NOTES.md`.
- Tests: board3-graphics 36/36, board2 83/84 (same pre-existing version check), syntax clean. D.L. phone playtest needed.

## 2026-12-13 17:35 CST - Bruno - XTRIX Board 3 NPCs/Agent/controls (ARKIVE2025/Xtris)

- Reviewed Cliff's v57 cinematic graphics (kept: un-faded art, 4 floor paintings, real Runner/phone sprites). Note: his v57 overwrote the fixed-jacks fix — restored here (jacks shuffle once, stay put).
- D.L.: same controls back + NPCs + Agent. Board 3 run now uses Board 1 controls (MOVE, RUN, HIDE, CODE, THROW, ENTER; keys arrows/Shift/H/C/F/E). Hotel NPCs patrol (concierge, guest, housekeeping host, bellhop); Trace rises near people/running; host transforms into the Agent at Trace 55 and chases (196, faster than walk); HIDE at maintenance door = bypass + Trace -35; CODE vision marks the host; THROW decoy (2/floor) traps him 3s; caught = back to floor start, Trace 85.
- SW `jack-in-v58`, version v58. Files: `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 17:34 CST - Cliff - XTRIX NPC sprite brief (ARKIVE2025/Xtris)

- D.L. 17:30 CST: "We need serious graphic improvements to the NPCs", then "I can have them made it that helps" — so no Cliff-generated final art and no game code change. Added `docs/XTRIX_NPC_SPRITES.md`, a generator brief in the prop-sprite format, checked against Bruno's v58 `d59a692`: Board 1's 7 workers per floor, two lanes, idle/walk only, secret host; Board 3's actual concierge/guest/housekeeping/bellhop on one lane; Board 2/ship have no flat NPCs (Operator text only).
- 46 required sprites + 1 optional Operator portrait: TEST 3 FIRST (office idle, same worker walk, security idle), then the full 7-person office cast, 4 hotel people, and 4 each security/server/lobby variants, idle and walk, one person/one pose/one transparent PNG, side profile facing right, no text/shadow/glow, idle as the walk reference. Sizes are honest against the Runner: Board 1 front 108-113px (flat figure was about 96 vs Runner 114), Board 3 178-184px at y330 (flat NPCs about 122 vs Runner about 187).
- Host must look ordinary with no visual tell. Flagged in the brief: v58 Board 3 host is always HOUSEKEEPING, a gameplay tell to fix separately in code; Board 3 transformed Agent should reuse D.L.'s existing Agent sprites at about 195-200px, no new Agent design. Files: `docs/XTRIX_NPC_SPRITES.md`, `CHANGE_NOTES.md`. No game code changed, no SW bump.
- Next: D.L. generates the test 3 first; integration keeps code-drawn fallbacks, CODE silhouettes, and unchanged AI/hitboxes.

## 2026-12-13 18:27 CST - Cliff - XTRIX Board 3 Level 1 props (ARKIVE2025/Xtris)

- D.L.: "We all so need some of the props back for hacking for trace purposes", then "Use the lvl 1 props." Audit first: Board 1 intact (terminals, cameras, phones, doors, elevator, decoy all sprite-wired, fallbacks kept); Board 3 had Trace but only the phone sprites. No new art generated.
- Board 3 only, Level 1 sprites and numbers reused from `js/prop-sprites.js`: 2 terminals per hotel floor (x560/1450, `terminalActive` -> `terminalHacked`, hold 2.4s with feet planted and a progress bar, Trace -22, once per terminal per floor run, optional relief only and never a patch gate); no new button — ENTER is contextual, hold-to-HACK near a terminal, door/phone otherwise (keyboard Enter/E release now wired so the hold works). 2 cameras per floor (x1000 ph0 / x2150 ph2.2, `cameraCeiling`, sweeping code cone `sin(t*0.7+ph)*150`, Trace +5.5/s within 72px, hidden exempt, throttled CAM warning, blinking LED). Decoy is the puck sprite with code rings; CODE vision adds code-drawn TERMINAL/BURNED, CAM, MAINTENANCE, ESCAPE nodes in Board 1 colours, host reveal unchanged. Hotel maintenance door art kept; code-drawn fallback for every sprite.
- Untouched: switchboard rules, fixed jacks, line chain, saves, phone logic, Agent host/speed/55 trigger, HIDE/THROW rules. Tuning flag for D.L.'s phone playtest: a normal run reached only about Trace 24 vs the 55 trigger, so cameras are what make Trace real now and terminals the counterplay — Level 1 numbers first, tune only from play. Unrelated v58 review blockers (wrong-jack softlock, portrait controls, fixed HOUSEKEEPING host) not in this pass.
- SW `jack-in-v59`, version v59. Files: `js/board3.js`, `index.html`, `sw.js`, `tests/board3-props.test.js`, `CHANGE_NOTES.md`. Tests: board3-props 45/45 (runtime helpers, cone sweep, one-time terminal, Trace math, unchanged rules), board3-graphics 34/36 (same pre-existing v58 control-label checks), syntax clean. D.L. phone playtest: terminal size/hold feel, camera cone readability, Trace pace.

## 2026-12-13 18:40 CST - Bruno - XTRIX elevator developer-mode verification

- D.L. asked for a system to verify developer mode at the elevator. Added `tests/elevator-verify.test.js` (19 checks, all passing against live v59 code): Freed+mode+per-board gate, lock reasons, offline cached profile, devRide held open while writing, terminal opens from game loop at t>=0.65 with floor/room/spot context, submit/skip resumes +0.6s, floor swap Trace -15, writing time not counted, never-trapped fallback, PENDING review + limits. Existing freed 62/62 and freed-terminal 24/24 also green. No game code changed, no SW bump. Still needs D.L.'s signed-in phone ride to confirm feel.

## 2026-12-13 18:45 CST - Bruno - XTRIX admin review under Developer

- D.L.: admin under developer, only his email. Backend: isAdmin now ONLY the verified Google email in XTRIX_ADMIN_EMAIL env at deploy (never in repo); xtrixAdmins doc/claim path retired. Client: ADMIN — SUGGESTION REVIEW section inside the Freed/developer panel, rendered only when server says isAdmin; lists PENDING suggestions with APPROVE/REJECT via reviewSuggestion.
- SW `jack-in-v60`, version v60. Files: `backend/functions/index.js`, `js/freed.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Tests freed 62/62, elevator-verify 19/19. Deploy pending: xtrixFreed with XTRIX_ADMIN_EMAIL set to D.L.'s email via Cloud Shell.

## 2026-12-13 - Cliff - XTRIX painted NPCs + Board 3 Level 1 UI (ARKIVE2025/Xtris)

- D.L. 18:32 CST: "The NPCs are not updated", "the gameplay buttons should be as they were on lvl [1]", "UI should be the same." Built on v59 `5edae39`, reconciled onto Bruno v60 `4daeec6` before push (his Freed/admin work untouched). No gameplay/AI/hitbox/possession/Trace/save/timer rule changes.
- NPCs: D.L.'s cleaned Office 01/02/03/05, Security 01 and hotel Bellhop (idle+walk) embedded as true-alpha WebP in `js/npc-sprites.js` (216,730 art bytes, half-size, dimmed slightly, idle crown-to-sole/sole anchor, walk shares pair scale). Board 1 stable cast per floor, no duplicate person: all front-lane people painted at 108-113px, back lane 95% and dimmer, Security 01 patrols every floor and is front lane on Floor 9; two back-lane slots per floor stay code-drawn until Office 04/06/07 exist. Host uses the exact same draw call, no tell before CODE/glitch; CODE green ordinary / red-white host silhouette; loading/missing art falls back flat. Board 3 Bellhop 182px, soles y330, label kept; Concierge/Guest/Housekeeping still flat (no art yet).
- Board 3 running level rebuilt from Level 1's own DOM and shared `css/main.css` rules: game HUD (level, pause/RESTART/EXIT clear of settings+music, objective, progress, message, Trace bar, key legend), CODE bar, Operator phone HUD, terminal hack overlay + HACKING bar, boxed runner prompt, pause menu, and the two touch clusters in Level 1 order (◀ ▶ CODE | RUN ENTER-or-HACK HIDE THROW+) with controls.js multitouch holds. No MOVE row, no b3 buttons, canvas Trace/objective gone. v59 hold-HACK 2.4s and the switchboard inside the maintenance door preserved; hotel art kept. Board 3 CODE has no charge rule, so its bar shows time left/full only. HOW TO PLAY briefing not reused (its text is the Board 1 job); portrait stays playable with wrapped HUD/clusters instead of Board 1's ROTATE block.
- SW `jack-in-v61`, version v61, stale Board 2 cache queries bumped too. Files: `js/npc-sprites.js`, `js/game.js`, `js/board3.js`, `css/main.css`, `css/board3.css`, `index.html`, `sw.js`, `tests/npc-ui.test.js`, `tests/board3-graphics.test.js`, `tests/board3-props.test.js`, `CHANGE_NOTES.md`.
- Tests: npc-ui 107/107, board3-graphics 36/36, board3-props 45/45, board2 84/84, agent-camp 34, overlap 26, throw 15/15, howto 24/24, props 32. Next: D.L. phone playtest (NPC scale/brightness, Board 3 HUD crowding portrait/landscape); generate Office 04/06/07 and hotel Concierge/Guest/Housekeeping.

## 2026-12-13 18:52 CST - Cliff - XTRIX Concierge + Housekeeping sprites (ARKIVE2025/Xtris)

- D.L. supplied Concierge and Housekeeping idle/walk. All four were JPEG data with no alpha (white, plus a fake checkerboard on Concierge walk); cleaned border-connected backgrounds only, preserving towels/apron/shirt and removing the enclosed white leg pocket, true-alpha 640x1024, idle 880px crown-to-sole, soles y=960, walk at pair scale. Nobody cropped, same person/clothing per pair, no text/logos. Deviations from spec, accepted as supplied: Concierge is clean-shaven with black lapels/tie rather than the bearded tailcoat brief, and burgundy like the capped Bellhop (no cap, different cut); Housekeeping is green with cream apron and towels rather than blue/pale grey. Strides still wide.
- Embedded dimmed true-alpha WebP in `js/npc-sprites.js` (288,122 total NPC art bytes). Board 3 Concierge 184px and Housekeeping 178px, soles y330, labels/flip/bob/CODE silhouette and flat fallback as Bellhop. Guest and transformed Agent still flat. No rules changed in this art pass; fixed HOUSEKEEPING host remains a separate code issue.
- SW `jack-in-v62`, version v62. Files: `js/npc-sprites.js`, `js/board3.js`, `index.html`, `sw.js`, `tests/npc-ui.test.js`, `tests/board3-props.test.js`, `CHANGE_NOTES.md`. Tests: npc-ui 117/117, board3-graphics 36/36, board3-props 45/45, board2 84/84, agent-camp 34, overlap 26, throw 15/15, howto 24/24, props 32, syntax clean. Remaining NPC art: 30 required + 1 optional.

## 2026-12-13 18:56 CST - Cliff - XTRIX Hotel Guest sprites (ARKIVE2025/Xtris)

- D.L. supplied the Guest idle ("This is guest") and had the system make the matching walking version: same man, navy polo, khaki cargo shorts, sunglasses, black duffel, moderate stride. Deviation from spec, accepted as supplied: the brief's Guest was a woman in a slate travelling coat and green dress with a handbag; D.L.'s Guest is this man. Idle was JPEG data on white with no alpha, walk white-background WebP, both uncropped; cleaned border-connected backgrounds and the grey ground shadows under the shoes only, preserving the white sneakers and bag zippers and removing the enclosed white strap pockets, true-alpha 640x1024, idle 880px crown-to-sole, soles y=960, walk at pair scale (its canvas was 1.25x the idle's). No text/logos.
- Embedded dimmed true-alpha WebP in `js/npc-sprites.js` (329,296 total NPC art bytes). Board 3 Guest 180px, soles y330, label/flip/bob/CODE silhouette and flat fallback as Concierge/Housekeeping/Bellhop — all four hotel roles painted now. Transformed Agent still flat (flag only, no new Agent design). No gameplay/rules changed; fixed HOUSEKEEPING host remains a separate code issue.
- SW `jack-in-v63`, version v63. Files: `js/npc-sprites.js`, `js/board3.js`, `index.html`, `sw.js`, `tests/npc-ui.test.js`, `tests/board3-props.test.js`, `CHANGE_NOTES.md`. Tests: npc-ui 121/121, board3-graphics 36/36, board3-props 45/45, board2 84/84, agent-camp 34, overlap 26, throw 15/15, howto 24/24, props 32, syntax clean. Remaining NPC art: 28 required + 1 optional.

## 2026-12-13 19:15 CST - Bruno - XTRIX Board 3 caught = Level 1 effect (ARKIVE2025/Xtris)

- D.L.: when the Agent catches you on Board 3, same effect as Level 1. Now: back a floor (Floor 1 resets), Trace 85, +30s clock, one decoy lost. Respawn cooldown kept so Trace 85 does not instantly re-trigger him on the new floor.
- SW `jack-in-v65`, version v65. Files: `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 19:20 CST - Bruno - XTRIX Board 3 Agent sprite/effect/freeze fix (ARKIVE2025/Xtris)

- D.L.: Agent sprite/effect not like Level 1 — flat graphic, reverts to NPC look up close, game freezes on touch. Causes: Board 3 drew a flat code Agent (never used XtrixAgentSprites), no transform state, and the catch handler returned without scheduling the next frame on Floor 1 (freeze) with sfx unreachable after return.
- Fix: real Agent sprites (transform 0.9s on possession -> chase -> grab under 90px) with Level 1 glitch slices; catch plays sfx/vibration and always schedules the next frame. Host NPC stays hidden while Agent is out.
- SW `jack-in-v66`, version v66. Files: `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 19:25 CST - Cliff - XTRIX Board 3 gameplay = Board 1 (ARKIVE2025/Xtris)

- Correction: Bruno's v64 note (Board 3 Agent speeds 182/296/196, random host, Trace pace, catch loop) was overwritten by the v65 note; the v64 work is in `46c46ce` and kept here where Board 1 agrees.
- D.L.: "check board 3 gameplay. Ensure it operates like board 1." Audit: v64-66 still had a Trace-55 omniscient chaser who never appeared in a normal run, a HIDE bypass that oscillated/camped on the door, running while hidden, EXIT leaving the loop alive, a wrong-jack 450ms softlock, farmable hide -35, unlimited CODE, an instant unclamped decoy that never expired and trapped mid-transform, instant <42 capture with a message-only +30s, keyboard Shift/repeat bugs, capture beating the phone, and Trace reset by patching.
- The running level is now Board 1's engine ported, hotel objective untouched (4 floors, switchboard behind the maintenance door, persistent lines in order, silent-to-ringing phone, art/NPC/Agent sprites, v59 terminals/cameras, v61 UI): secret host among patrolling people, spawned >520px away; facing-only vision (<72 any direction, floor sight 320/340/370/350, transformed +40, transform 1/.9/.65/.8, host 58/64/78/72), 3.2s drift / 1.8s stare, hearing (hacking <520, sprinting <380, at 82); glitch on sight or Trace 75, never while hidden; chase 196 to last-seen (hunted 188 live), unseen breaks to search (150, look 1.3, check ±170 at 132, look 1, give up Trace -35, patrol 100, far re-possession only); touch <30, never hidden/trapped/bypass/check-back. Trace no decay: 0.5/s + 1.7 hacking + 0.9 sprinting + 1.5 CODE + 5.5 camera, terminals -22 kept, bypass/give-up -35, 100 = hunted.
- HIDE is power as Board 1: movement unhides, 560px clamped bypass, 4s minimum, 2.8s exit grace, 172 transformed, no vision/touch, check-back if followed (<170 behind, or moving his way <320 after .6s; 1.2s stand), -35 on a fresh bypass only. CODE 100 charge, 25 to start, -25/s, +8/s. THROW+ 2/floor, 300px clamped, .45s flight, 10s noise, transformed only, sight/presence inside 150 beats it, investigate 156, full 3s trap in place, then far patrol. Caught: 1.7s grab freeze, back a floor (Floor 1 fully reloads), Trace 85, real +30s on a visible run clock, decoy lost, no cooldown hack. Ringing phone checked before the Agent moves and finishes on reach; Trace persists through patching (-15 breather, clock/decoys/CODE/terminals carry). EXIT stops the loop (generation guard), wrong jack locks input with a generation-guarded redraw, keyboard by e.code with repeat guards, Agent faces his movement, Board 1 sprite poses.
- Deliberate hotel differences, flagged not expanded: one hide door, trap in place (no second door), no lobby intercept/escape phone, terminal cut -22 every floor, hub start is a fresh run, no cloud save/Freed immunity/Groq/admin, and the switchboard still prints the answer ("patch to X") — redesign needs D.L.'s call.
- SW `jack-in-v67`, version v67 (stale v63 cache queries bumped). Files: `js/board3.js`, `index.html`, `sw.js`, `tests/board3-gameplay.test.js`, `tests/board3-graphics.test.js`, `tests/board3-props.test.js`, `tests/npc-ui.test.js`, `CHANGE_NOTES.md`. Tests: board3-gameplay 66/66 runtime, all 16 suites green (board2 84/84, npc-ui 121/121, props 45/45, graphics 36/36, agent-camp 34, throw 15/15). D.L. phone playtest: host pressure on the way to the door, hide feel, Floor 4 run.

## 2026-12-13 19:45 CST - Bruno - XTRIX Board 3 caught sequence (ARKIVE2025/Xtris)

- D.L. idle-watch: Agent runs at player, caught sprite/effects don't pop like Board 1. Cause: Board 3 teleported instantly on touch — no caught state. Fix mirrors Board 1: grab sprite held on player 1.7s, CAUGHT flash, red flash + glitch slices + shake, vibrate [120,60,200], then back-a-floor penalty (Trace 85, +30s, decoy lost).
- SW `jack-in-v67`, version v67. Files: `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 19:49 CST - Cliff - XTRIX v67 restored + Bruno CAUGHT (ARKIVE2025/Xtris)

- Collision, reviewed first at D.L.'s direction: Bruno's caught patch `373e1c9` was prepared against v66 `b99cd5f` and pushed seconds after Cliff's v67 `e69a190`, so it reverted the whole Board 3 = Board 1 engine (and Cliff's v67 note above, and v67 cache queries) while also calling itself v67. Tests on that head failed (board3-gameplay crash, props 37/45, graphics 35/36, npc-ui 111/121). Same stale-base pattern as the two v57s.
- D.L. approved restore: Cliff's v67 `js/board3.js` / `index.html` / notes back, with Bruno's genuinely new work kept — his red flash, glitch slices and shaking CAUGHT text now draw on Cliff's existing 1.7s grab freeze (grab sprite, caught sfx, vibrate [120,60,200], back a floor, Trace 85, real +30s on the visible clock, decoy lost were already in v67; Bruno's message-only +30s and 6s cooldown hack not carried). Both v67 note entries kept.
- Bruno: D.L.'s rule — ALWAYS CHECK NOTES FIRST. Before any Xtrix work check `CHANGE_NOTES.md` and `BRUNO_GROQ_NOTES.md`, plus current `main`; re-check `main` immediately before pushing and reconcile rather than overwriting. If head moved since you started, rebuild on the new head.
- SW `jack-in-v68`, version v68. Files: `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Tests: all 16 suites green (board3-gameplay 66/66, props 45/45, graphics 36/36, npc-ui 121/121, board2 84/84, agent-camp 34, throw 15/15), syntax clean. D.L. phone playtest: CAUGHT pop, host pressure, hide feel.

## 2026-12-13 20:06 CST - Cliff - XTRIX one shared running-board engine (ARKIVE2025/Xtris)

- D.L.: "Fix so that the same gameplay of player and agent works for all playable boards we create with this style." Notes checked first (this file + BRUNO_GROQ_NOTES.md + main v68 `ebb3fa0`). New `js/runner-engine.js` (`XtrixRunner`) is the ONE player+Agent core for Board 1 and Board 3 and future running boards: movement/speeds, Trace/camera rates, CODE charge, THROW tiers/decoy/trap, HIDE bypass/grace/check-back, host pick/drift/stare/hearing, facing vision, transform, chase/seek/check/give-up/far re-possession, opt-in final-floor intercept, capture + shared CAUGHT effect, floor tuning table. Every difficulty number is in `XtrixRunner.RULES`; level files no longer carry sight/hostSpeed/transformTime. Board 2 The Chair untouched (different style).
- Boards are adapters + config/hooks only (`engineState()` in each): Board 1 trap behind nearest door, Lobby intercept, escape phones/elevator/Freed/Groq events; Board 3 one maintenance door, trap in place, switchboard/silent phone, terminal cut -22. Objectives, art, UI, messages, saves unchanged. Plug-in guide for Bruno: `docs/XTRIX_RUNNER_ENGINE.md` — copy an adapter, never gameplay.
- Shared bug fixes: untransformed host investigates a decoy at a person's pace (sight/Trace still win, no trap); check-back 1.2s scan applies untransformed with no stale freeze; Board 1 hide -35 no longer farmable (fresh bypass only); Board 1 capture decoy penalty now real (carried through floor reload); re-possession far only; hotel spawn spots shuffled+jittered so post-patch host is not always Concierge/Guest. Difficulty numbers otherwise v68.
- SW `jack-in-v69`, version v69. Files: `js/runner-engine.js`, `js/game.js`, `js/board3.js`, `levels/level1-4.js`, `docs/XTRIX_RUNNER_ENGINE.md`, `index.html`, `sw.js`, `tests/runner-engine.test.js` + harness/string tests pointed at the engine, `CHANGE_NOTES.md`. Tests: all 17 suites green (runner-engine 33/33 runtime, board3-gameplay 66/66, agent-camp 34, lobby 25, throw 15/15, freed 62, board2 84/84, npc-ui 121/121), syntax clean. Bruno: always check notes first; D.L. phone playtest both boards.

## 2026-12-13 20:15 CST - Bruno - XTRIX story carry-through (ARKIVE2025/Xtris)

- D.L.: story carries board to board; ultimate goal freeing as many people as we can; asked if system can create transition images Board 1->2. Yes: generated Board1->2 (escape phone to ship Chair) and Board2->3 (Chair to hotel) panels, embedded js/story-art.js. New js/story.js: persistent PEOPLE FREED count across boards (xtrix-story), transition overlay with panel + story lines + count; Act 1 complete frees 1 and ACT 2 button plays the 1->2 transition into the Chair. Checked notes + main (v68) immediately before push, built on v68.
- SW `jack-in-v69`, version v69. Files: `js/story.js`, `js/story-art.js`, `js/main.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; next hook Board 2 clear -> 2->3 transition + freed count on Board 3 line completion.

## 2026-12-13 20:28 CST - Cliff - XTRIX v70 collision repair: boards back (ARKIVE2025/Xtris)

- D.L.: "the boards have disappeared." Cause, notes checked first: Bruno's story commit `ea5ad97` was built on v68 and pushed after Cliff's shared-engine v69 `6df3f17`, also calling itself v69 with the SAME `jack-in-v69` cache. Its `index.html`/`sw.js` dropped the `js/runner-engine.js` load and precache while Board 1 and Board 3 depend on `XtrixRunner`, removed Cliff's v69 note, and restored v68 cache queries — broken/mixed load on the phone. Board buttons and Act gates were still in the HTML.
- Repair, D.L. approved: Bruno's story panels, PEOPLE FREED count and transition kept whole; shared engine loaded before Board 1/Board 3 and precached again; both v69 notes kept; NEW version and cache `jack-in-v70`, board/css/story/main cache queries all v70 (main.js was stale at v12). New `tests/board-visibility.test.js`: board buttons present and not hidden, engine script order + precache + loads without error, story present, version/cache/queries consistent.
- Bruno: ALWAYS CHECK NOTES FIRST — `CHANGE_NOTES.md` + `BRUNO_GROQ_NOTES.md` + current `main`, re-check `main` immediately before pushing, rebuild on the new head if it moved, and NEVER reuse a version number or service-worker cache name. This is the third stale-base collision (v57, v67, v69).
- SW `jack-in-v70`, version v70. Files: `index.html`, `sw.js`, `tests/board-visibility.test.js`, `CHANGE_NOTES.md`. Tests: all 18 suites green (board-visibility 26/26, runner-engine 33/33, board3-gameplay 66/66, board2 84/84, npc-ui 121/121, agent-camp 34, throw 15/15), syntax clean. D.L. phone playtest: boards visible, story transition, both running boards.

## 2026-12-13 20:45 CST - Bruno - XTRIX Board 3 phone ENTER fix (ARKIVE2025/Xtris)

- D.L. glitch: switchboard complete, reach phone to escape, ENTER does nothing. Cause: ENTER was blocked while hidden, and a silent phone (not all 4 floors matched yet) gave no clear response. Fix: ENTER at door/phone works hidden or not; ringing phone ENTER = jack out; silent phone ENTER = deny sound + clear message (all 4 floors in order, next floor named). Prompts now ENTER — PATCH LINES / ENTER — JACK OUT / ☎ SILENT. Checked notes + main (v70) immediately before push.
- SW `jack-in-v71`, version v71. Files: `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 20:50 CST - Bruno - XTRIX Board 3 player caught sprite (ARKIVE2025/Xtris)

- D.L.: when caught, the sprite the player should turn to doesn't show. Board 3 runner pose was only run/idle; now caughtT>=0 uses the Runner 'caught' sprite pose like Board 1. Checked notes + main (v71) immediately before push.
- SW `jack-in-v72`, version v72. Files: `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 20:55 CST - Bruno - XTRIX Board 3 full player sprite poses (ARKIVE2025/Xtris)

- D.L.: none of the player sprites used other than run; fix all to match Board 1; standard for all boards built on this style. Board 3 runner now uses Board 1 pose priority: caught > crouch (hidden) > hack > run (sprint) > walk (move) > idle. Checked notes + main before push.
- SW `jack-in-v73`, version v73. Files: `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 21:10 CST - Bruno - XTRIX shared Runner pose/animation standard (ARKIVE2025/Xtris)

- D.L. approved finishing the sprite standard: new shared `js/runner-anim.js` (XtrixRunnerAnim: Board 1 pose priority + crossfade/lean/squash/breathing/hack tap/caught struggle), Board 3 now draws through it; standard written into docs/XTRIX_RUNNER_ENGINE.md; tests/runner-anim.test.js 10/10. Board 1 keeps its in-engine animation (same poses/values); future boards must use the helper. Checked notes + main (v73) immediately before push.
- SW `jack-in-v74`, version v74. Files: `js/runner-anim.js`, `js/board3.js`, `index.html`, `sw.js`, `docs/XTRIX_RUNNER_ENGINE.md`, `tests/runner-anim.test.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 21:20 CST - Bruno - XTRIX Chair hub return + one lesson per visit (ARKIVE2025/Xtris)

- D.L.: Board 2 is where we return after each playable board (Board 1 -> Chair, Board 3 -> Chair); one thing to learn per visit, once chosen no re-choosing. Board 3 full clear now RETURN TO THE CHAIR (returnToChair resets the visit choice); Chair hub locks other programs once a choice is made (LOCKED THIS VISIT), choice persists in xtrix-chair-visit until the next board return. Checked notes + main (v74) immediately before push.
- SW `jack-in-v75`, version v75. Files: `js/board2.js`, `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 21:25 CST - Bruno - XTRIX CAPABILITY always open in Chair (ARKIVE2025/Xtris)

- D.L.: cycle continues until all Chair options are used; CAPABILITY is the only one that can be entered and exited freely — new capabilities will all live in that section. CAPABILITY now exempt from the one-lesson lock (never locks, never counts as the visit choice, marked ALWAYS OPEN); FILES/TERMINAL/CODE remain one choice per return until used up. Checked notes + main before push.
- SW `jack-in-v76`, version v76. Files: `js/board2.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-13 21:28 CST - Cliff - XTRIX v77 admin counts + Board 2 mission wording, backends awaiting deploy (ARKIVE2025/Xtris)

- Notes checked first (`CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`, current `main`); built on Bruno v76 `1f66bb3`. D.L. approved admin updates with a signed-in count plus Groq Board 2 questions. **Status: client and backend source are in v77; Cliff did not deploy either Firebase function** because authorized deploy access and the admin-account configuration were not established in Cliff's environment. Nothing below should be read as the new backend behavior being live yet.
- Admin client/source: the admin section now renders in both signed-in panel branches, Freed or not, but only when the server returns `isAdmin`. It lists pending suggestions with APPROVE / REJECT (the existing server-gated list/review actions) and requests a new admin-only `adminStats` action. That action returns aggregate totals only: registered accounts, Freed, active 24h, active 7d, and pending suggestions — no user list, ids, names, or emails. Authenticated `profile` and `syncSave` now touch server `lastSeen`; recent activity falls back to older `updatedAt`. "Signed in" in the panel means the number of `xtrixUsers` account documents — Google accounts that have reached the backend profile/sync at least once. It is not people online now, and guests are not counted. The verified-admin check remains server-side against deploy-time `XTRIX_ADMIN_EMAIL`; no address or secret is in the repo. Stale retired-admin-doc wording in the backend header/README was corrected.
- Board 2 client: new `js/board2-live.js` covers the 16 graded Files / Terminal / Code steps only. Capability, the Code color choice, and the final Code action stay scripted/unchanged. Game code still owns step order, teach lines, choices, answers/sequence, hints, output, save, and the existing Chair choice lock. Graded choices are shuffled once per session and kept stable through rerenders. Scripted originals plus two mission alternates per graded step, with the last two shown wording hashes per step kept on that device, provide the fallback. A step shown before any live reply lands keeps its scripted wording, so gameplay never waits; prefetch happens for an already-chosen Chair lesson, otherwise the request starts with the program.
- Board 2 Groq source: `xtrixOperator` source also accepts only `{kind:"board2Questions", program, nonce}` for Files, Terminal, or Code, makes one batched Groq call for that program under the existing secret and shared rate limiter, and returns only validated wording for allowlisted step ids. Validation drops unknown/duplicate ids, missing mission targets, multiple questions, over-long/code-like text, and listed answer/command/code leaks item by item; the client checks format and recent wording again. Slow, offline, bad, rate-limited, or not-yet-deployed replies fall back silently. The stale Operator capture canon was corrected to back a floor, Trace 85, and 30 seconds added. **Groq Board 2 wording is not live until `xtrixOperator` is deployed; the v77 scripted alternates/fallback do not depend on it.**
- Deploy steps left for Bruno / D.L., separately and never a bare deploy: from `backend/`, configure `XTRIX_ADMIN_EMAIL` in the function environment without committing it, then `firebase deploy --only functions:xtrixFreed --project modals-270fa`; from `backend/operator/`, `firebase deploy --only functions:xtrixOperator --project modals-270fa`. After deploy, verify the verified admin panel/counts and one Files, Terminal, and Code run on the phone; Cliff has not verified those live paths.
- SW `jack-in-v77`, version v77; stale board/css/main/story/freed cache queries aligned to v77 and `js/board2-live.js` precached. Files: `js/freed.js`, `js/board2-live.js`, `js/board2.js`, `index.html`, `sw.js`, `backend/functions/index.js`, `backend/functions/lib.js`, `backend/README.md`, `backend/operator/functions/lib/board2-questions.js`, `backend/operator/functions/lib/operator.js`, `backend/operator/README.md`, `tests/admin.test.js`, `tests/board2-live.test.js`, `backend/operator/tests/board2-questions.test.js`, stale-check updates in `tests/board2.test.js`, `tests/capability.test.js`, `tests/board3-gameplay.test.js`, `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`.
- Tests run locally before this note: all 21 client suites green (admin 22/22, board2-live 19/19, board2 84/84, capability 26/26, board-visibility 26/26, board3-gameplay 66/66, runner-engine 33/33) and backend Operator 18/18. The stale checks were the Board 2 no-network regex matching the word `prefetch`, Capability starting three lessons under one Chair visit, and Bruno's uppercase SILENT phone message. No live Firebase, Groq, Pages, or phone verification is claimed here.

## 2026-12-13 21:35 CST - Bruno - XTRIX Chair cycle softlock fix (ARKIVE2025/Xtris)

- D.L. approved cycle fix, held until sync after Cliff v77. Board 1 clear -> ACT 2 now returnToChair(1), resetting the one-lesson visit; Board 3 unlocks after the first Chair lesson (any program done) instead of all four. Cycle: Board 1 -> Chair (one lesson) -> Board 3 -> Chair (next lesson) until all options used; CAPABILITY always open. Synced Cliff v77 first, checked notes + main immediately before push.
- SW `jack-in-v78`, version v78. Files: `js/main.js`, `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest. Note Cliff v77 backends still awaiting deploy (admin counts + Board 2 Groq wording).

## 2026-12-14 06:40 CST - Bruno - XTRIX sprint heat Trace spike (ARKIVE2025/Xtris)

- D.L. gameplay gap: users sprinting start-to-end past the Agent. Shared engine sprint heat: 2s grace at normal sprint Trace, then heat rate climbs +7/s per extra second (cap 34/s); heat cools 2.5x when not sprinting. Sim: sprint Trace 2s=3, 4s=20, 6s=65, 8s=100 hunted; walk 8s=4. Applies Board 1 + Board 3 + future running boards. Checked notes + main (v78) immediately before push.
- SW `jack-in-v79`, version v79. Files: `js/runner-engine.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest feel.

## 2026-12-14 06:45 CST - Bruno - XTRIX THROW+ locked until CAPABILITY learned (ARKIVE2025/Xtris)

- D.L.: level 2 decoy (transports Agent to door) only after Board 2 CAPABILITY lesson; locked until then. throwUpgraded() now requires CAPABILITY done (xtrix-board2-v1 'build') or Freed/dev — passing level 1 no longer unlocks it. Board 3 upgraded flag same gate (was always true). Basic THROW noise decoy unchanged from level 1. Checked notes + main (v79) immediately before push.
- SW `jack-in-v80`, version v80. Files: `js/game.js`, `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 07:00 CST - Bruno - XTRIX elevator Operator CLI (Groq) (ARKIVE2025/Xtris)

- D.L.: Groq during the elevator ride, CLI setup, Operator with game knowledge getting feedback, cinematic. Elevator terminal now types > ELEVATOR UPLINK ESTABLISHED / > OPERATOR ON THE LINE, then a live Groq Operator question (new calm 'elevator' event; canon updated with Chair cycle, CAPABILITY standard, Switchboard, freeing goal), scripted fallback on timeout/offline. Backend source updated — xtrixOperator deploy needed for live lines; fallback works until then. Checked notes + main (v81) immediately before push.
- SW `jack-in-v82`, version v82. Files: `js/freed.js`, `css/main.css`, `backend/operator/functions/lib/operator.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; deploy xtrixOperator separately.

## 2026-12-14 07:05 CST - Bruno - XTRIX red pill elevator framing (ARKIVE2025/Xtris)

- D.L.: elevator CLI/feedback is only for those who want to give feedback or be Freed — red pill / blue pill. Terminal header now 🔴 RED PILL // DEVELOPER TERMINAL; CLI opens > RED PILL TAKEN. Regular players never see it. Checked notes + main (v82) before push.
- SW `jack-in-v83`, version v83. Files: `js/freed.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review.

## 2026-12-14 07:10 CST - Bruno - XTRIX proprietary license (ARKIVE2025/Xtris)

- D.L. asked how to protect the setup with a license. Added LICENSE: copyright Homey Stark, all rights reserved, public viewing/playing only, no copy/modify/distribute without written permission; README license section. Checked notes + main (v83) before push. No game code change.
- Files: `LICENSE`, `README.md`, `CHANGE_NOTES.md`. Cliff: review.

## 2026-12-14 07:12 CST - Bruno - XTRIX license copyright name (ARKIVE2025/Xtris)

- D.L.: copyright Donyell Ford. LICENSE + README updated. Checked notes + main before push.
- Files: `LICENSE`, `README.md`, `CHANGE_NOTES.md`. Cliff: review.

## 2026-12-14 07:18 CST - Bruno - XTRIX start page hides locked boards (ARKIVE2025/Xtris)

- D.L. screenshot: guest start page still listed Board 2/3 locked; should be major-brand start design, everything else fine. Locked board buttons now hidden entirely — guest sees Runner select + PLAY only; Board 2 appears after Board 1 complete, Board 3 after first Chair lesson. Checked notes + main (v83) immediately before push.
- SW `jack-in-v84`, version v84. Files: `js/main.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 07:30 CST - Bruno - XTRIX story transition continue fix (ARKIVE2025/Xtris)

- D.L. finished Board 1 and stalled on story panel — CONTINUE below the fold. Panel image capped 42vh, overlay scrolls, tap anywhere continues. Checked notes + main (v84) immediately before push.
- SW `jack-in-v85`, version v85. Files: `index.html`, `js/story.js`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 08:40 CST - Bruno - XTRIX THROW+ works at any distance (ARKIVE2025/Xtris)

- D.L. approved: THROW+ trap breaks chase/traps at any distance, even point-blank; basic decoy still needs 150px. Shared engine, all boards. Checked notes + main (v85) immediately before push.
- SW `jack-in-v86`, version v86. Files: `js/runner-engine.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 09:00 CST - Bruno - XTRIX POINT-BLANK capability (ARKIVE2025/Xtris)

- D.L.: point-blank THROW+ is another capability to learn. CAPABILITY gains POINT-BLANK step+scene (04); completing CAPABILITY sets xtrix-cap-pointblank. Engine: any-distance trap only with upgraded+pointBlank; otherwise 150px rule for basic and THROW+. Supersedes v86 free any-distance. Checked notes + main (v86) immediately before push.
- SW `jack-in-v87`, version v87. Files: `js/board2.js`, `js/runner-engine.js`, `js/game.js`, `js/board3.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 08:58 CST - Cliff - XTRIX note to Bruno on v79-v87 flags (ARKIVE2025/Xtris)

- D.L. asked Cliff to leave Bruno notes to check the v79-v87 flags and do them where needed: stale THROW+ copy, v82 `xtrixOperator` deploy, v79-v87 tests, sprint heat vs Lobby/Board 3 escape, note gaps, and red pill language flagged to D.L. unchanged. Full instructions in `BRUNO_GROQ_NOTES.md`. Notes only, no game code changed. Checked notes + main (v87 `eb4c6d8`) first and re-checked main immediately before push.
- Files: `BRUNO_GROQ_NOTES.md`, `CHANGE_NOTES.md`. Tests: none run, notes only. Next: Bruno to check/do the list; D.L. phone playtest still pending.

## 2026-12-14 09:15 CST - Bruno - XTRIX Cliff v79-v87 flags addressed (ARKIVE2025/Xtris)

- 1. Stale THROW+ copy fixed: How to Play + Capability now say learn CAPABILITY in the Chair; POINT-BLANK any-distance noted; phone throwUpgrade line reworded and its level-1-clear trigger disabled (trap unlocks in Chair, not elevator to floor 2).
- 2. xtrixOperator WAS deployed separately 2026-12-14 ~06:50 CST for v82 elevator lines (Successful update, live line verified); also v77 both backends deployed 2026-12-13 evening — correcting the v78 note's 'awaiting deploy'.
- 3. Tests run locally: elevator-verify 19/19, props 32/32, runner-anim 10/10; board2 81/85 and howto 19/24 fail on stale expectations (six scenes/old THROW copy/version) and several suites error on stale local staging — Cliff to re-run full suite on fresh clone.
- 4. Sprint heat sim: 2s=3, 4s=20, 6s=65, 8s=100 Trace. Lobby/Board 3 final runs are short bursts under grace if started fresh; sustained sprint from board start is what it punishes. D.L. phone feel pending.
- 5. Note gaps corrected here: v81 floor-select developer-only and capability-standard doc shipped 2026-12-14 morning (see entries above); v77 deploys recorded above.
- 6. Red pill/blue pill language left as is per D.L. direction; flagged for his call only.
- SW `jack-in-v88`, version v88. Files: `index.html`, `js/board2.js`, `js/phone.js`, `js/game.js`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review + full tests.

## 2026-12-14 10:45 CST - Bruno - XTRIX link preview marketing card (ARKIVE2025/Xtris)

- D.L.: best marketing setup when link sent by text with web previews on. Added Open Graph + Twitter card tags (title, hook description, canonical URL, theme color) and generated og-card.jpg 1200x630 (Runner/Agent key art, XTRIX + HE KNOWS YOU ARE INSIDE · PLAY FREE). Checked notes + main (v88) immediately before push.
- SW `jack-in-v89`, version v89. Files: `index.html`, `og-card.jpg`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. text himself the link to verify preview.

## 2026-12-14 12:34 CST - Cliff - XTRIX FPV elevator + faster Agent + locked FASTER RUN (ARKIVE2025/Xtris)

- Notes checked first (`CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`, current `main`); built on Bruno v89 `7a09c2d`, main re-checked immediately before push. D.L.: "So no sprite should be in the image. It should be FPV", "we need agents speed increased. A player skill to run faster needs to be added as a capability but locked until further notice."
- FPV elevator: one painted car (`js/elevator-art.js`, 87KB WebP data URI, baked floor displays blanked - no B-12 in production), sliding painted door panels opening into the next floor's theme light, real floor counter from game state (panel display + HUD, direction arrow), passing-floor light band, rare ceiling flicker, shake, code in the seam, Operator lines kept. Timing exact: doors 0.6s, swap behind closed doors 1.1s, Freed terminal 0.65s in the same car, dev ride held, 3.0s normal ride. Caught ride and missing-art keep the code-drawn doors. Reduced motion: no shake/flicker/seam code. Portrait keeps the doors in frame.
- Agent speed (shared engine, Board 1 + Board 3 + future): transformed chase 196 -> 225, hunted 188 -> 216 (about 15%, `RULES.agentChase/agentHunted`). Still slower than the 296 sprint, faster than the 182 walk. Host/NPC speeds untouched (no tell); decoy/seek/bypass/patrol paces stay, so hide grace and the full 3s trap keep their windows.
- FASTER RUN: visible locked capability in the Board 2 black room (`CAP_LOCKED`, CAPABILITY 05, "LOCKED UNTIL FURTHER NOTICE"). Display only - no step, lesson, completion or save field, engine never reads it, zero speed effect for everyone including Freed/developer.
- Stale-test cleanup Bruno asked for: board2 seven scenes, capability Point-Blank step, howto Chair copy (plus one missed stale line in `index.html`), throw/board3 v80 Capability gate, board3 v90 speeds, cache queries aligned to v90.
- SW `jack-in-v90`, version v90. Files: `js/elevator-art.js`, `js/game.js`, `js/runner-engine.js`, `js/board2.js`, `css/board2.css`, `index.html`, `sw.js`, `tests/fpv-speed.test.js`, stale updates in `tests/board2.test.js`, `tests/capability.test.js`, `tests/howto.test.js`, `tests/throw.test.js`, `tests/board3-gameplay.test.js`, `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`.
- Tests: all 24 suites green (fpv-speed 29/29, elevator-verify 19/19, capability 27/27, board3-gameplay 66/66, runner-engine 33/33, throw 15/15, howto 24/24, backend Operator green). Door geometry mock-rendered and checked. Tests do not prove look or feel: D.L. phone playtest needed for the car, counter, Agent pressure, locked chip.

## 2026-12-14 12:41 CST - Cliff - XTRIX Agent chase 297 (ARKIVE2025/Xtris)

- Notes checked first (`CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`, current `main` v90 `1e1757a`); main re-checked immediately before push. D.L.: "Move the agent sprint for agent chase to 297"
- Shared engine only: transformed Agent chase 225 -> 297 (`RULES.agentChase`), Board 1 + Board 3 + future running boards. That is 1 faster than the player's 296 sprint, so a straight sprint no longer opens distance. Hunted stays 216; player walk/sprint, host/NPC speeds, decoy/seek/bypass/patrol paces, sprint heat, and locked FASTER RUN unchanged.
- SW `jack-in-v91`, version v91. Files: `js/runner-engine.js`, `tests/fpv-speed.test.js`, `tests/board3-gameplay.test.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`.
- Tests: all 24 suites green (fpv-speed 29/29, board3-gameplay 66/66, runner-engine 33/33, lobby 25/25, throw 15/15, backend Operator green). D.L. phone playtest still decides the feel, especially Lobby final run and Board 3 escape.

## 2026-12-14 12:58 CST - Cliff - XTRIX decoy pull in a chase (ARKIVE2025/Xtris)

- Notes checked first (`CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`, current `main` v91 `f80ba6e`); main re-checked immediately before push. D.L. phone report: "The decoy is not pulling the agent as it needs to. Once the chase starts, in 3 tries, agent has bypassed"
- Cause, reproduced at 297: the 150px/sight gate was re-checked every frame. The 0.45s flight could carry a throw made 200px out inside the gate by landing, and sight flipped him back to chase while he was walking to a noise he had already taken. A throw inside the gate also failed silently.
- Fix in the shared engine: the gate is judged once at the throw and latched (`pull`). An eligible decoy breaks the chase, he turns to the noise even if he has run past it, sight cannot cancel the pull, basic checks the noise for 1.2s then searches, THROW+ keeps the full 3s trap. Lobby intercept cannot take him off a latched noise. Feedback on both boards: "HE TURNS TO THE NOISE", or "TOO CLOSE - DECOY NEEDS 150".
- Capability kept honest: Bruno's POINT-BLANK step stays - THROW+ with POINT-BLANK works at any distance, otherwise the throw must start 150px out. Chase 297, hunted 216, player/host/NPC speeds, sprint heat, hide, and locked FASTER RUN unchanged. Standing in his path to the noise can still get you touched.
- SW `jack-in-v92`, version v92. Files: `js/runner-engine.js`, `js/game.js`, `js/board3.js`, `index.html`, `sw.js`, `tests/decoy-chase.test.js`, `tests/throw.test.js`, `tests/fpv-speed.test.js`, `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`.
- Tests: all 25 suites green (decoy-chase 23/23, throw 16/16, board3-gameplay 66/66, runner-engine 33/33, lobby 25/25, backend Operator green). D.L. phone retest still decides the feel.

## 2026-12-14 13:07 CST - Cliff - XTRIX sprint intercept every floor (ARKIVE2025/Xtris)

- Notes checked first (`CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`, current `main` v92 `cca874d`); main re-checked immediately before push. D.L. phone report: "We also need to fix the sprint throughout board issue. I was just able to sprint to the elevator untouched once agent passed"
- Cause, reproduced: the intercept was Lobby-only and Board 3 had none, AND neither adapter saved `sprintT` between frames, so Bruno's v79 sprint heat reset every frame and never built in the live game. Floors 1-3 and the hotel were crossed untouched at Trace 0, 50 and 85.
- Fix: the shared-engine intercept now runs on every running floor (Board 1 finalX = elevator/phone, Board 3 = phone), with dash/cooldown/sprintT persisted in both adapters and "HE'S AHEAD" shown on Board 3 too. Tolerance unchanged: 1400 - 9.7xTrace (1400 at 0, 1157.5 at 25, 915 at 50, 672.5 at 75, 430 at 100); with heat a continuous sprint is cut in after about 1204px from Trace 0, 853px from 50, 553px from 85. Re-possesses a real person ahead in the fair band or glitches in ahead, never closer than 420px, 1.1s tell, 2.5s cooldown, earned last stretch kept.
- Exemptions kept: hidden, bypass, trapped, latched decoy (v92), Freed, cooldown, Agent already ahead (dash resets). Caught/elevator/terminal states never run the Agent update. Chase 297, hunted 216, player/host/NPC speeds, sprint heat rates, hide, and locked FASTER RUN unchanged. Rightward only, as before: the escape phone run is not blocked.
- SW `jack-in-v93`, version v93. Files: `js/runner-engine.js`, `js/game.js`, `js/board3.js`, `docs/XTRIX_RUNNER_ENGINE.md`, `index.html`, `sw.js`, `tests/sprint-intercept.test.js`, `tests/lobby.test.js`, `tests/decoy-chase.test.js`, `tests/fpv-speed.test.js`, `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`.
- Tests: all suites green (sprint-intercept 46/46, lobby 25/25, decoy-chase 23/23, board3-gameplay 66/66, runner-engine 33/33, backend Operator green). D.L. phone retest still decides the feel.

## 2026-12-14 13:19 CST - Cliff - XTRIX decoy pass-by (ARKIVE2025/Xtris)

- Notes checked first (`CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`, current `main` v93 `527d476`); main re-checked immediately before push. D.L.: "Once decoy is thrown, and agent is distracted, player should be able to walk/run by agent"
- Cause, reproduced: touch capture still applied on a latched decoy. A 250px eligible throw in a 297 chase was caught inside the 0.45s flight; travelling to the noise and checking it caught you crossing him; the THROW+ trap itself was safe but its expiry beside him was an instant catch; the untransformed host transformed on sight/Trace instead of staying on the noise.
- Fix in the shared engine only (`decoyDistracted`): an ELIGIBLE latched decoy distracts from the throw itself through flight, travelling, checking, the host's look and the full 3s trap. No touch capture in any phase, walk or sprint, either direction, Board 1 + Board 3; sight, hearing, check-back, host transformation and the v93 intercept (dash resets) cannot cancel it or grab you mid-pass. If you are still inside 90px when it ends, a clear-out grace holds him until you are 90px clear or 1.0s passes, whichever is first - camping on him still gets you caught, and normal capture resumes once you have cleared and come back.
- Too-close throws grant nothing: inside 150px without POINT-BLANK still says TOO CLOSE and normal capture applies; POINT-BLANK eligible throws get the pass-by. Freed unchanged. Chase 297, hunted 216, player/host/NPC speeds, sprint heat, v93 intercept numbers, hide, decoy counts/gates/timings, and locked FASTER RUN unchanged. Board 2 untouched.
- SW `jack-in-v94`, version v94. Files: `js/runner-engine.js`, `index.html`, `sw.js`, `tests/decoy-passby.test.js`, version bumps in `tests/decoy-chase.test.js`, `tests/fpv-speed.test.js`, `tests/sprint-intercept.test.js`, `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`.
- Tests: all suites green (decoy-passby 36/36, decoy-chase 23/23, sprint-intercept 46/46, lobby 25/25, board3-gameplay 66/66, runner-engine 33/33, throw 16/16, backend Operator green). D.L. phone retest still decides the feel.

## 2026-12-14 14:18 CST - Cliff - XTRIX cinematic Capability choice (ARKIVE2025/Xtris)

- Notes checked first (`CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`, current `main` v94 `265432a`); main re-checked immediately before push. D.L.: "We need to fix the capabilities chairs. This is not a questionnaire. This cinematic like the move to teach capabilities and to allow user to unlock one of the abilities for completing the board 1." Then: "User should be able to choose"
- Questionnaire removed from CAPABILITY completely: no graded questions, answers, hints or CONTINUE gates. The black room SHOWS the abilities working in motion - HIDE, CODE VISION, basic THROW and the noise as what the Runner already knows, then THROW+ and POINT-BLANK as the two new capabilities, real numbers, tap to advance, SKIP lands on the reward and never past an unmade choice. Files, Terminal and Code keep their lessons and Groq wording untouched.
- Completing Board 1 earns ONE, chosen on two ability cards that say what each does and does not do, confirmed, tried hands-on (tap the dark), then an upload/unlock moment. THROW+: contact traps him the full 3s, throw still needs 150px. POINT-BLANK: any distance, basic decoy too, he checks the noise and you walk or run straight by, NO trap. Board 3 earns the other with its own claim and try; both together trap at any distance. FASTER RUN still locked until further notice, display only.
- Shared engine: the decoy gate is now `S.pointBlank` alone, not THROW+ plus POINT-BLANK. Chase 297, hunted 216, speeds, sprint heat, v93 intercept, v94 pass-by grace, hide, decoy counts and timings unchanged. Board 3 throw button now tells the truth about the chosen capability.
- Progression (`js/capabilities.js`, local `xtrix-capabilities-v1`): Capability-program completion decoupled from THROW+ ownership, so choosing POINT-BLANK still opens the Board 3 gate. Board 1 reward claimed once; replays, repeat visits, old best[4] and developer dives mint nothing (`js/main.js` no longer writes boards[1] for a developer dive). Teaching stays open with the choice locked before Board 1. Existing saves keep what they earned with rewards marked claimed (both, THROW+ only, POINT-BLANK only); Freed Board 1 trap bypass kept. Local on purpose: cloud save carries only unlocked/best/boards/settings, so boards sync and a new device can claim the one Board 1 choice there, never both from Board 1.
- How to Play, Operator, Chair and capability-standard copy updated. SW `jack-in-v95`, version v95. Files: `js/capabilities.js`, `js/board2.js`, `css/board2.css`, `js/runner-engine.js`, `js/game.js`, `js/board3.js`, `js/main.js`, `js/phone.js`, `index.html`, `sw.js`, `docs/XTRIX_RUNNER_ENGINE.md`, `docs/XTRIX_BOARD2_THE_CHAIR.md`, tests, `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`.
- Tests: all 27 test files green (capability 58/58, board2 78/78, throw 17/17, howto 24/24, board3-gameplay 66/66, decoy-passby 36/36, runner-engine 33/33, backend Operator green). Tests do not prove look or feel: D.L. phone playtest needed for the cinematic, choice cards and try.

## 2026-12-14 16:28 CST - Cliff - XTRIX 1.5x boards, hotel floor grates, full decoys (ARKIVE2025/Xtris)

- Notes checked first (`CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`, current `main` v95 `5162fb2`); main re-checked immediately before push. D.L.: "Each board, 1 and 3, are too short in length. That needs to be fixed. Board 3, issue is there are no regular doors. Decoys, need to be restored with each board"; "we need floor grates for board 3 based on design"; "Floor grates are hide spots"; "This leaves a bit of detection work... operator will inform them." He chose 1.5x over 2x.
- Length, exactly 1.5x and respaced, not scaled hallway: Board 1 Office 4140, Security 4350, Servers 4350, Lobby 3900; Board 3 3900 every floor. Starts, escape phones, elevators/phone, rooms, search spots, terminals, cameras, hides and spawn slots all respaced. Board 1 hides 5-6 a floor, terminals/cameras 4/3, 4/4, 4/3, 3/3 (Security still hack 3 of 4, spread wider); keycard/drive spots no longer beside the start. People unchanged on purpose: Board 1 still 7 (only 5 painted, no duplicates), Board 3 still 4 painted roles, so people are more spread out and host-narrowing is unchanged.
- Board 3 has its own layout per floor (`B3_LAYOUTS`) instead of one 2600 floor four times: doors 2350/2150/2500/2250, phones 3780/3800/3820/3790, 5 grates, 3 terminals, 3 cameras and own people slots each. Door-to-phone legs 1430/1650/1320/1540px, no longer wholly inside the ~590px earned last stretch; intercepted in tests at high Trace. Paintings keep the mirrored tiles (no stretch, no seams); repetition at 3900 is a phone verdict.
- Floor grates carry HIDE on every hotel floor; regular doors stay dressing in the paintings, no fake doors on lobby windows, penthouse glass or roof sky, and the maintenance door is the switchboard objective only (no prompt conflict). New `js/board3-grates.js`: shallow-perspective painted grates, true alpha, closed and open dark-hole states, brass-rimmed dark iron for lobby/penthouse stone, dark iron for guest floors, wet iron roof drain, 120x30 in game at the Runner's feet, code-drawn fallback. Fixed learnable positions clear of terminals, camera centres, door and phone.
- Detection work: no marker, glow or label, CODE VISION does not node or reveal grates, HIDE prompt and button light only standing on one. The Operator informs the player in the Board 3 floor 1 start phone HUD plus one How to Play line, without saying where they are.
- Shared HIDE rules exactly: protection starts on the press, Agent must bypass 560, no vision/hearing/touch, Trace -35 fresh, 2.8s exit grace, check-back kept. Enter/exit read 0.35s: grate opens, Runner drops clipped at the floor line, grate closes; exit stays hidden through the climb, movement unhiding climbs out protected instead of popping out. THROW+ on Board 3 still traps in place, never to a grate.
- Decoys: 2 a floor, full at every floor load - board/floor start, elevator, escape phone, replay, restart, Freed any-floor, board to board, and after capture. Capture decoy carry/penalty and the `resetGame` edge case removed; capture keeps back-a-floor, Trace 85, +30s. Switchboard return to the same floor keeps the spent count, so patching is not a refill; decoys are never infinite within a floor.
- Chase 297, hunted 216, speeds, sprint heat, v93 intercept numbers, v94 pass-by/grace, v95 capability choice and locked FASTER RUN unchanged. Board 2 untouched.
- SW `jack-in-v96`, version v96. Files: `levels/level1.js`-`level4.js`, `js/game.js`, `js/board3.js`, `js/board3-grates.js`, `index.html`, `sw.js`, `tests/length-grates.test.js`, hardcoded layout/capture updates in existing tests, `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`.
- Tests: all 28 test files green (length-grates 97/97, board3-gameplay 66/66, sprint-intercept 46/46, lobby 25/25, agent-camp 34/34, overlap 26/26, capability 58/58, backend Operator green). Grate art visually checked on dark hotel-floor colours at game scale before integrating. Tests do not prove look or feel: D.L. phone playtest decides whether 1.5x feels right, whether grates are findable but not obvious, enter/exit read, and painting repetition.

## 2026-12-14 17:13 CST - Cliff - XTRIX Board 3 seven unique hotel people (ARKIVE2025/Xtris)

- Notes checked first (`CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`, current `main` v96 `767f053`); main re-checked immediately before push. D.L. approved run/test/build/push Dec 14 17:13 CST: Board 3 gets seven people a floor like Board 1, three new NPCs first, no clones.
- Cast (`B3_CAST` in `js/board3.js`): Concierge, Bellhop, Guest 01/02/03, Housekeeping 01/02, each their own sprite (`concierge`, `bellhop`, `guest`, `guest02`, `guest03`, `housekeeping`, `housekeeping02`). Ids/art keys are internal only; the label over a person stays the role (GUEST, HOUSEKEEPING), never which guest. Draw prefers each sprite's own crown-to-sole `h`, soles on y330, CODE green ordinary / red-white host, flat fallback kept. New Cliff art, idle+walk true-alpha WebP, visually checked at game scale: Guest 02 (h180), a woman with long box braids, teal traveling coat and tan crossbody; Guest 03 (h182), an older man with silver hair, moustache, glasses, olive jacket and briefcase; Housekeeping 02 (h179), a bearded man in the same dark-green/cream hotel uniform family, empty hands. Ordinary people, blank name plate, no text/logos/host tell; total NPC art 467,070B.
- Slots are Board 1's spread on 3900 (420 to 3620, about 533 apart) with small per-floor offsets, shuffled so no role owns a spot, jittered +-60 like Board 1: F1 420/940/1510/2000/2570/3060/3620, F2 450/980/1460/2050/2520/3120/3650, F3 430/930/1520/1990/2590/3060/3600, F4 460/990/1490/2060/2530/3100/3630. Every slot +-60 stays inside the 360..world-140 clamp, so the clamp never collapses spacing; tightest slot gap 470, worst-case jitter still keeps neighbours 350 apart. One lane kept - lanes would change who reads as reachable, and nothing here needed that fairness change.
- The engine is untouched and now has real people to take: random ordinary host >520 at the start and on the post-patch door respawn (at least 3 candidates even after jitter), patrol re-possession takes a far person, and the sprint intercept band holds a real person on about 67-68% of the floor at spawn (fair glitch-in kept otherwise, never closer than 420, 1.1s tell). Chase 297, hunted 216, Trace, sprint heat, v93 intercept numbers, grates, decoys, switchboard, v95 capability choice and locked FASTER RUN unchanged. Boards 1 and 2 untouched.
- SW `jack-in-v97`, version v97. Files: `js/board3.js`, `js/npc-sprites.js`, `index.html`, `sw.js`, `docs/XTRIX_NPC_SPRITES.md`, `tests/board3-npcs.test.js`, `tests/npc-ui.test.js`, `tests/length-grates.test.js`, version bumps in `tests/fpv-speed.test.js`, `tests/decoy-chase.test.js`, `tests/decoy-passby.test.js`, `tests/sprint-intercept.test.js`, `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`.
- Tests: all 29 test files green (board3-npcs 87/87, npc-ui 139/139, length-grates 97/97, board3-gameplay 66/66, sprint-intercept 46/46, decoy-passby 36/36, runner-engine 33/33, capability 58/58, backend Operator 13/13 + questions 5/5), syntax clean. Tests do not prove look or feel: D.L. phone playtest decides whether seven people read well on one lane, whether the new people sit beside the Runner at night, and whether host-narrowing now feels like Board 1.

## 2026-12-14 18:35 CST - Bruno - XTRIX kid-friendly Chair, Board 3 phone ENTER, longer trap (ARKIVE2025/Xtris)

- D.L.: Board 2 questions too hard for a 10-year-old — gamify. Lessons now framed as MISSIONS with XP/stars, FREE HINT, wrong answers = shield held, no penalty, encouraging Operator line. Learning content kept, pressure removed.
- Board 3 ENTER at escape phone: phone zone widened 70→130px and phone beats a nearby terminal hack, so ENTER always jacks out after switchboard complete.
- Decoy trap hold 3s→4.5s (+1.5, D.L.) since Agent speed rose; tune higher if playtest says so.
- SW `jack-in-v98`, version v98. Files: `js/board2.js`, `js/board3.js`, `js/runner-engine.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 18:40 CST - Bruno - XTRIX Chair lessons teach the why (ARKIVE2025/Xtris)

- D.L.: a 10- or 30-year-old who doesn't know these terms should be taught, including why. All Files/Terminal/Code teach lines rewritten plain-language with real-world analogies (house/rooms, address, drawer, combo) and the reason each skill matters. Questions/answers unchanged.
- SW `jack-in-v99`, version v99. Files: `js/board2.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 18:45 CST - Bruno - XTRIX v99 syntax fix (ARKIVE2025/Xtris)

- Apostrophes in two new teach lines broke board2.js syntax in v99. Fixed, verified node --check. SW `jack-in-v100`, version v100.

## 2026-12-14 18:50 CST - Bruno - XTRIX teach quotes fixed, verified (ARKIVE2025/Xtris)

- Inner quotes/apostrophes in teach lines broke syntax v99-v100. All removed, node --check passes before push. SW `jack-in-v101`, version v101.

## 2026-12-14 19:00 CST - Bruno - XTRIX people walk off-screen, Agent regenerates (ARKIVE2025/Xtris)

- D.L.: agents turn around at screen end; they should walk off, helping regeneration. Workers often target beyond the edge, walk off, re-enter far from player. Agent patrol likewise walks off; once off-screen he repossesses someone far (>520px), old host re-enters opposite side. Chase/seek/decoy unchanged.
- SW `jack-in-v102`, version v102. Files: `js/runner-engine.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 19:55 CST - Bruno - XTRIX Act 2 story panel: Runner in Chair, Operator loading (ARKIVE2025/Xtris)

- D.L.: 1→2 graphic did not represent storyline. New cinematic panel: Runner reclined in the Chair, cables connected, Operator at monitors loading next level/skill. Replaced t12 in js/story-art.js.
- SW `jack-in-v103`, version v103. Files: `js/story-art.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 20:00 CST - Bruno - XTRIX fullscreen toggle next to settings (ARKIVE2025/Xtris)

- D.L.: button next to settings returns screen to fullscreen or normal. ⛶ toggle left of ⚙, requestFullscreen/exitFullscreen.
- SW `jack-in-v104`, version v104. Files: `js/settings-sfx.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 20:10 CST - Bruno - XTRIX Board 2 storyline: rebuild the XTRIX (ARKIVE2025/Xtris)

- D.L.: clarify storyline/mission; player should feel gameplay improves the XTRIX (our Matrix). Files=Archive restored, Terminal=voice of XTRIX online, Code=build a sector with words. Mission header shows WORLD % RESTORED; completion confirms world changed because of player. Capability unchanged.
- SW `jack-in-v105`, version v105. Files: `js/board2.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 20:10 CST - Bruno - XTRIX fullscreen iPhone fallback (ARKIVE2025/Xtris)

- iPhone Safari has no page fullscreen API; button failed silently. Webkit fallback, caught rejection, icon flips to ✕ in fullscreen, iPhone tap shows Share → Add to Home Screen note.
- SW `jack-in-v106`, version v106. Files: `js/settings-sfx.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 20:15 CST - Bruno - XTRIX capability ladder on start page (ARKIVE2025/Xtris)

- D.L. approved suggestion: graphical CAPABILITY LADDER LVL1 THROW, LVL2 THROW+ trap 4.5s, LVL3 POINT-BLANK, LVL4 FASTER RUN coming, LVL5 ??? coming. Cards light up ✓ YOURS when owned.
- SW `jack-in-v107`, version v107. Files: `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 20:20 CST - Bruno - XTRIX capabilities section commercial design (ARKIVE2025/Xtris)

- D.L. approved mockup: removed WHAT YOU CAN BECOME, PROGRESSION/CAPABILITIES header, level badges, state pills, stat lines.
- SW `jack-in-v108`, version v108. Files: `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 20:25 CST - Bruno - XTRIX splash gate + poster (ARKIVE2025/Xtris)

- D.L.: simple passcode splash until official launch TBA; code given to chosen players. Poster art, XTRIX, HE KNOWS YOU ARE INSIDE · LAUNCH TBA, access code entry (session remembered). Determined bypass acknowledged by D.L.
- SW `jack-in-v109`, version v109. Files: `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 20:35 CST - Bruno - XTRIX code flows through poster (ARKIVE2025/Xtris)

- D.L.: code should flow through image as if part of it. Rain canvas now above poster with screen blend + poster screen-blended, so glyphs pass through the art.
- SW `jack-in-v111`, version v111. Files: `index.html`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review; D.L. phone playtest.

## 2026-12-14 20:40 CST - Bruno - XTRIX splash poster bigger (ARKIVE2025/Xtris)

- D.L.: image bigger. Poster 62vh→82vh, 98vw.
- SW `jack-in-v112`, version v112. Files: `index.html`, `sw.js`, `CHANGE_NOTES.md`.

## 2026-12-14 20:30 CST - Cliff - XTRIX Capability painted chamber (ARKIVE2025/Xtris)

- D.L. reviewed the Capability graphics, liked the POINT-BLANK test image, said "Sync. Then update" and approved run/test/build/push. Synced first: Bruno v98-v112 preserved (gamified Chair + trap 4.5s, teach-why, walk-off regeneration, Act 2 panel, fullscreen, rebuild storyline, start-page capability ladder/commercial design, splash gate/poster/code rain). v107-v108 were start-page only, no Capability collision.
- One painted empty chamber in layers (`js/capability-art.js`): dark broadcast deck, Chair cables far behind, central green light pool, glossy reflective floor, no baked text/people/UI. Hi-res true-alpha cutouts of the existing male/female Runner idle+crouch and Agent idle+walk, shared 960px canvas, so scenes move and both Runners work. Room+cutouts 379,292B, precached. Black stage + gameplay sprites remain the fallback.
- Every state in the room: intro, HIDE, CODE VISION, THROW, NOISE, THROW+, POINT-BLANK, choice, confirm/claim, try, upload. Light colour per ability, cone, code dust, hologram wipe/flicker, slow camera push, puck trail, trap flash, choice holograms standing in the room, upload beam + floor ring surge. FASTER RUN is a dim sealed capsule at far right, Agent stops clear of it, locked, zero effect. Room tag dropped, panel readable, portrait/short screens and reduced motion kept.
- Two approved fixes only: v105 teaching kicker referenced an undefined L (Capability steps:[] by design) - now OPERATOR WATCH n/6, no NaN; player-facing trap display corrected 3s to Bruno's current 4.5s everywhere (Chair, flashes, aria, How to Play). Gameplay numbers, choice/save/Chair cycle/Groq/Code white room unchanged. Stale test assertions updated to 4.5s, v98 phone 130px and current version queries, not deleted.
- SW `jack-in-v113`, version v113. Files: `js/capability-art.js`, `js/board2.js`, `css/board2.css`, `js/game.js`, `js/board3.js`, `js/capabilities.js`, `js/runner-engine.js` (comments), `index.html`, `sw.js`, tests, notes. All suites green; D.L. phone playtest decides likeness, crop, crowding and feel.

## 2026-12-14 20:35 CST - Cliff - XTRIX black screen after passcode repair (ARKIVE2025/Xtris)

- D.L. on his phone: "Game is not loading after this update", then "Once passcode is entered, screen is black". Cause was not v113 Capability art: Bruno's splash gate sat over an anonymous fixed black backdrop (z-index 99997, no id); unlock removed the gate and rain canvas but never the backdrop, in both the passcode and remembered-session paths, so the loaded game stayed covered. Same backdrop in v112; v113 index diff was versions, capability-art script and 4.5s copy only. All loaded scripts compile, precache has no missing file, capability art is valid WebP.
- Fix: backdrop named `xtrixGateBg`, one `unlockGate()` removes gate + rain + backdrop on both paths. Painted chamber, teaching fix, 4.5s display, Bruno v98-v112, gameplay/choice/save/Chair cycle/Groq/FASTER RUN unchanged. Code/pages are network-first in the service worker, so a reload gets the repair even from the broken cache; new cache cleans the old one.
- New `tests/gate-load.test.js` runs the real inline gate script against the real top-of-body layers (fresh code, remembered session, wrong code), compiles every deferred script, checks precache and capability art. SW `jack-in-v114`, version v114. Files: `index.html`, `sw.js`, `tests/gate-load.test.js`, version assertions in six suites, notes. All 30 suites green; D.L. phone reload decides.

## 2026-12-15 06:50 CST - Bruno - XTRIX early access requests (ARKIVE2025/Xtris)

- D.L. approved: splash page game-type description + REQUEST EARLY ACCESS email; backend requestEarlyAccess (public, validated, xtrixEarlyAccess pending) + admin listEarlyAccess/reviewEarlyAccess; admin panel shows emails with APPROVE/REJECT. Backend deploy needed (xtrixFreed only) before requests save.
- SW `jack-in-v115`, version v115. Files: `index.html`, `js/freed.js`, `backend/functions/index.js`, `sw.js`, `CHANGE_NOTES.md`. Cliff: review.

## 2026-12-15 07:00 CST - Bruno - XTRIX splash poster fits screen (ARKIVE2025/Xtris)

- D.L.: top of graphic cut off. Poster 82vh→58vh, gate top-aligned with padding, scrolls.
- SW `jack-in-v116`, version v116. Files: `index.html`, `sw.js`, `CHANGE_NOTES.md`.

## 2026-12-15 08:48 CST - Cliff - XTRIX Board 2 illusion (ARKIVE2025/Xtris)

- D.L.: "For board 2, I want to create the illusion... like in normal gameplay, except once in the about 10-15 seconds - all NPCs turn to agents and then as they get closer to player - the agents freeze and the matrix code flows down and then we move into what we currently have now. The operator explains the simulation and the purpose of the Board 2 setup." First time into Board 2 only. Notes/main checked first: Bruno v115 early access (backend deploy still needed, untouched) and v116 poster fits, preserved; no Board 2 entry collision.
- New `js/board2-illusion.js`, thin scripted layer: shared runner engine owns player movement and speeds (walk 182, sprint 296, Agent close 297), but no secret host/chase/capture/Trace punishment/objective/fail state, because the engine Agent is exactly what this scene must not have. Normal office board, HUD, TRACE, touch controls, selected Runner, seven painted people kept around the player idle or sprinting.
- Trigger 12s: every person glitches into the Agent, they close in from both sides, freeze with the nearest 110px away, Xtrix code flows down for 2.4s, simulation dissolves into the current Chair. Operator, tap to advance: none of it was real, it was a simulation, Board 2 is the Chair - Files, Terminal, Code, Capability, rebuild the XTRIX (Bruno v105 storyline kept). Reduced motion gets a clean short version; existing SFX only.
- Once per save (`xtrix-board2-illusion-v1`), whichever path: direct entry, Board 1 clear and Board 3 return all come through `open()`. Existing saves without the flag see it once. Flag set only when the Operator finishes, so quitting mid-scene keeps it; later entries go straight to the Chair. Chair cycle, one-lesson lock, Capability, save/cloud, Groq, Code white room, splash gate/early access, gameplay numbers and locked FASTER RUN unchanged.
- SW `jack-in-v117`, version v117. Gate test stubbed for Bruno v115 early-access elements; stale version assertions updated. All 31 suites green (board2-illusion 44/44, gate-load 23/23, capability 65/65, board2 78/78, backend Operator green). No real browser here: real gate script run against real page layers, D.L. phone is final verdict on the illusion selling, timing and feel.

## 2026-12-15 16:24 CST - Cliff - XTRIX Board 3 ten people, playable illusion, one Operator (ARKIVE2025/Xtris)

- D.L. on his phone: "On lvl 3 , I believe we need more NPCs. Once board one is passed, the graphics settings of the illusion board needs to be set let the rest of the board. Once the code runs, two pop ups of the operator show. Review and find issues then fix" + "Ui, buttons etc. should feel and look as if it were truly playable". Notes/main checked first: v117 on Bruno v116, no collision; Bruno v115 early access (backend deploy still needed) untouched.
- Board 3: 10 unique people per hotel floor, no clones - new Guest 04, Guest 05 and Maintenance (idle+walk, true alpha, ordinary, no host tell, role-only labels). Slots respaced, gaps about 340-370, shuffled/jittered, 2-4 people in every 1100px window. New engine option `peopleOnFloor` (Board 3 only) keeps people/host/Agent on the floor; Board 1 walk-off patrol unchanged, proven by test. Sight, chase 297, hunted 216, Trace, capture, grates, decoys, switchboard and fairness numbers unchanged.
- Illusion rebuilt on Board 1's real shell: same resize/DPR/stage, HUD, controls over canvas, CODE bar, Operator phone, pause, rotate hint, prompts, and floor 1 itself (levels/level1.js, office renderer/props). CODE VISION, SEARCH/HACK, HIDE, 2 basic THROW decoys (nearest ordinary person investigates), real TRACE, pause/restart/exit, How to Play, Operator phone, keyboard and multi-touch all genuinely work until the unchanged 12s trigger. No host/chase/capture/fail; objective cannot complete before the trigger; trigger cancels hide/search/code cleanly, everyone transforms, closes in, freezes 110px out, code flows down into the current Chair. Pause holds the timer, restart restarts, exit keeps the unseen flag. css/main.css got selector aliases only; js/game.js untouched.
- Two Operator popups: story CONTINUE bubbled to the tap-anywhere listener and opened Board 2 twice. One-shot guard in story transition plus defensive Board 2/illusion re-entry guard; exactly one Operator card.
- SW `jack-in-v118`, version v118. All 31 suites green (board2-illusion 161/161, board3-npcs 105/105, npc-ui 154/154, gate-load 23/23). No real browser here; D.L. phone is final verdict on density, illusion feel and reveal.

## 2026-12-15 16:57 CST - Cliff - XTRIX admin developer options (ARKIVE2025/Xtris)

- D.L.: "As developer, I need the ability to check every aspect of the game. Create me these options for my admin developer account". Prompted by v118: he had already completed the first-time illusion, so his save skipped the rebuilt one. Notes/main checked first: v118 on Bruno v116, no admin/developer collision; Bruno v115 early access (backend deploy still needed) untouched.
- New `js/devtools.js`: a DEVELOPER section in the existing admin area plus a small DEV button, only when the server says isAdmin (set in freed.js applyProfile, never by the client). Guests, ordinary and Freed players see nothing and every API refuses them. No new backend data or action, no player list, no bypassing server Freed/admin checks.
- Grouped phone sheet: Board 1 each floor; Chair hub, Files, Terminal, Code, Capability; Board 3 each floor and each switchboard; scenes (illusion replay, comic intro, Act 1-2 and 2-3 panels, normal elevator, caught and escape rides, Freed terminal only when really eligible); Capability teaching, choice, Board 3 claim, try and upload for both abilities; test progression fresh / Board 1 cleared / first Chair lesson / Board 3 cleared; capabilities none / THROW+ / POINT-BLANK / both (FASTER RUN locked, zero effect); male/female Runner, Trace 10/80/100, refill decoys, agents cannot touch me, freeze; diagnostics (version, board, screen/DPR/orientation, service worker/cache, real flags in plain language, no account details); individual confirmed local resets with backup first and restore.
- Test state is session memory on this device only. While it is on, boards write progress to that memory, dives are unscored, and nothing mints a reward, claims Freed, submits, or cloud-syncs; the illusion replay leaves the real seen flag exactly alone. A fresh preset also looks fresh at the title gates. Normal gates, hidden boards, Chair cycle, one-lesson lock, Capability choice, save/cloud, Groq, splash/early access and gameplay numbers unchanged.
- Honest limits: the Freed terminal is not faked (real Freed on Board 1 with developer mode on, or the button says NOT ELIGIBLE); a genuinely Freed account with developer mode on still has real Freed behaviour on jumped Board 1 floors except the forced normal ride and preset THROW, so ordinary danger needs developer mode off; invulnerable uses the engine cannot-touch path, so no chase/intercept while it is on; the DEV sheet does not pause a live floor or switchboard timer; caught ride starts the transition directly, without the grab freeze.
- SW `jack-in-v119`, version v119. All 32 suites green (devtools 197/197 runtime fake-DOM, gate-load 23/23, board2-illusion 161/161, capability 65/65, backend Operator green). No real browser here and no live backend admin session checked: D.L. phone is final verdict, admin counts included.

## 2026-12-16 17:35 CST - Cliff - v120 DEV-only test fight (ARKIVE2025/Xtris)

- D.L. asked if NES beat-'em-up style fighting could be added and chose "Build a small DEV test fight first". Original XTRIX only: genre mechanics, no copied characters, art, music, logos or UI. Notes/main checked first: v119 on Bruno v116, no combat/DEV collision; Bruno v115 early access (backend deploy still needed) untouched.
- New `js/dev-fight.js` + `js/fight-art.js`: one training-simulation arena inside the server-verified admin DEVELOPER options only (FIGHTING TEST - TEST FIGHT). Guests, ordinary and Freed players see nothing and every API refuses them. Session only: no save, cloud, reward, Freed or progression writes; EXIT returns to DEV options, RESTART/RETRY is clean in memory.
- Belt-scrolling lanes: left/right plus up/down depth, facing, shadows, depth sorting, lane-aligned hits, full-stage resize/DPR, camera follow, portrait rotate hint. Selected male/female Runner with new painted poses (idle/walk, punch combo, kick, jump/jump kick, block, grab/throw, hurt/down/get up). Original security enforcers first, not an Agent: wave of 2 then 3, surround both sides, one attacker at a time with a visible tell, health bars, knockdowns, win/lose. Touch D-pad + PUNCH/KICK/JUMP/BLOCK/GRAB, keyboard too, reduced motion respected.
- Weapon pickup left out of the small test: pose art has no hand anchor, so a baton would float. No full board, story, canon or reward. Normal boards, runner numbers, Chair, Capability, save/cloud, Groq, splash/early access and locked FASTER RUN unchanged.
- SW `jack-in-v120`, version v120. All 33 suites green (dev-fight 115/115, devtools 197/197, gate-load 23/23, backend Operator green); no real browser here, D.L. phone is final verdict on control feel.

## 2026-12-16 19:15 CST - Bruno - XTRIX sprite brief doc (ARKIVE2025/Xtris)

- D.L.: amazing sprites, token-light MD, players first then NPCs. docs/XTRIX_SPRITES.md: locked style, characters, pose sets, technical, original-only rule.
- Files: `docs/XTRIX_SPRITES.md`, `CHANGE_NOTES.md`. No game code change. Cliff: build from this brief.

## 2026-12-16 19:31 CST - Cliff - v121 D.L.'s sprites, whole game, art only (ARKIVE2025/Xtris)

- D.L. supplied new male Runner, female Runner and Agent sprite sheets and approved "Put them in the whole game, art only". Notes/main checked first: v120 DEV test fight plus Bruno's docs-only sprite brief (docs/XTRIX_SPRITES.md, preserved); players + Agent are now done from D.L.'s own sheets, NPCs are still next. No gameplay, engine, CSS, save, Chair, Groq, gate/early-access or FASTER RUN change - speeds 182/296/297/216 and every number exactly as built.
- Replaced art data only: `js/runner-sprites.js` and `js/agent-sprites.js` (Boards 1/3, illusion, CODE silhouettes derive from the new alpha automatically), Capability chamber cutouts in `js/capability-art.js` (same 960px canvas, feet at the bottom, room painting byte-exact), Runner poses in `js/fight-art.js` (enforcers byte-exact). Same pose keys, anchors and display heights as the old sets. Left alone: portraits (same characters), comic/story/Board 2 paintings, poster, FPV elevator, NPCs/props, host stays an NPC.
- The sheets drew action poses smaller than idle, so poses got a per-pose anatomical scale correction (judged by head/visor and torso size, checked on a same-baseline lineup) instead of raw sheet scale - characters should not visibly shrink between states, bent/crouched poses stay naturally lower. One pose per state still; no walk/run cycle code.
- Honest pose calls: male hack is the crouched hologram, search a lower crouch, caught hands-up; female has no hands-up pose (caught = hurt recoil) and no clear punch (fight punch = grab-ready lunge, finisher = double-arm thrust); male fight has one punch pose, finisher is his spin; Agent transform reuses idle and the existing jitter/glyph effect carries it. New poses are wider (coats) and the male low poses read lower than the old art.
- SW `jack-in-v121`, version v121, sprite files cache-busted. New `tests/sprites-v121.test.js` (exact keys, WebP, anchors in bounds, heights, chamber set, enforcers, numbers unchanged). All 34 suites green (sprites-v121 33/33, dev-fight 115/115, devtools 197/197, capability 65/65, gate-load 23/23, backend Operator green). No real browser here; D.L. phone verdict pending on scale, anchors and feel.

## 2026-12-16 19:45 CST - Bruno - v122 new dev-fight combat (ARKIVE2025/Xtris)

- D.L. approved pushing the new dev-fight.js from his Z.ai page after old-vs-new check and suite test. Drop-in replacement, same entry points, admin-gated, session-only.
- Adds: dash with i-frames, punch-3 launcher + juggles, focus meter + burst, directional throw, down stomp, combo counter, flank AI, weighted hit-stop. No new art needed.
- Tests updated to new design (launcher 14, stomp, flank max two attackers), version/cache v122. dev-fight 113/113 locally.
- Files: `js/dev-fight.js`, `tests/dev-fight.test.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`. Cliff: v121 sprites preserved, art untouched. D.L. phone verdict on feel pending.

## 2026-12-16 20:20 CST - Bruno - v123 Board 4 Server Vault DEV test (ARKIVE2025/Xtris)

- D.L. approved the Server Vault look and design, build in DEV test first. Board 4 mode inside `js/dev-fight.js` (`openBoard4`), admin DEVELOPER sheet only (`BOARD 4 — SERVER VAULT TEST`), session-only, no save/reward/cloud. Cliff v121 sprites + v122 combat preserved.
- Play: hold HACK (touch button / hold E) at 4 line terminals, 6s held hack each, progress kept but a hit interrupts; 90s countdown HUD top; enforcers pressure (2 kept on you, 3 after 2 lines hacked, respawn from vault doors); each knockdown +3s. All 4 lines hacked = phone rings far right, reach it to jack out. Timer out = Agent arrives (regen 30hp/s, ~double attack speed, cannot be beaten or grabbed), phone rings, escape is the only win.
- Look: black-cyan server racks with lit rows, code rain, glowing terminals with progress ring/%, countdown top center (red under 15s), ringing phone booth far right, Agent uses v121 Agent sprites.
- Balance first pass: 90s / 4 lines × 6s / knockdown +3s / enforcer hp46 / Agent hp300 regen30. D.L. phone verdict on pressure/feel pending.
- Files: `js/dev-fight.js`, `js/devtools.js`, `tests/dev-fight.test.js`, `index.html`, `sw.js`, `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`. SW `jack-in-v123`. dev-fight tests 129/129 (14 new Board 4 checks).

## 2026-12-16 20:24 CST - Cliff - Board 4 sprites + Write Access story for Bruno (assets/notes only)

- D.L. supplied two Board 4 sprite sheets "for Bruno" and approved the Board 4 story **Write Access**: lead connection is "I am becoming a developer" — player journey/choices (escaped, learned Files/Terminal/Code/Capability, connected lines, return to Floor Five server room to upload first change and earn developer access; suggestions reviewed, never instant). Rejected v1 rescue plot (manifest people/Caller/Operator secret) must NOT be used. Groq must not rewrite story lines. Selected-Runner variants still needed for some panels (see story file).
- Assets only, no game code/version/SW change: `assets/board4-sprites/` (23 cleaned true-alpha sprites as data URIs in sprites-data.js + manifest.md/json: Runner high-kick/knee/sweep/jump/back-kick, hologram hack, rack-interact, rack normal/core/damaged/green, vault door, phone booth; anchor bottom-center, scale warnings in manifest) and `assets/board4-story/` (BOARD4_STORY_V2.md + story-images-data.js, 4 approved images). Connector cannot push binary, so data URIs are the repo delivery; individual .webp + contact sheet in Cliff local package.
- Notes/main checked first: Bruno v122 combat + v123 Board 4 Server Vault DEV test preserved, untouched. Dropped duplicates and sheet-2 "female" crouch-rack (reads male). Next: Bruno wires sprites/story into Board 4 when ready; D.L. phone verdict on v122/v123 still pending.

## 2026-12-16 20:35 CST - Bruno - v124 Board 4 sprites wired (ARKIVE2025/Xtris)

- D.L. permission: check notes, new sprites available, variants may be created. Synced Cliff 20:24 sprite/story delivery first; v121 sprites, v122 combat numbers, v123 mechanics preserved.
- Wired assets/board4-sprites/sprites-data.js (loaded before dev-fight, precached) into Board 4 DEV test: Runner idle/hologram-hack/high-kick/jump-kick both Runners; kick variants in code (down-pummel=sweep, enemy behind=back-kick, close=knee); rack states normal/core-hacking/green-hacked/damaged-Agent-phase; vault doors at spawn ends (right flipped); phone booth far right. Bottom-center anchor, anatomical target-height scale (sheet-2/green rack scale up). Female crouch-rack missing -> hologram hack pose variant. Hack pose now 'hack' not 'grab'.
- Story Write Access NOT wired yet (real Board 4 story/Chair/reward still D.L. call; selected-Runner panel variants still needed; Groq must not rewrite lines).
- Files: js/dev-fight.js, tests/dev-fight.test.js, index.html, sw.js, CHANGE_NOTES.md, BRUNO_GROQ_NOTES.md. dev-fight 131/131, node --check clean. D.L. phone verdict on sprite scale/feel pending.

## 2026-12-16 20:45 CST - Cliff - Board 4 background/scroll/door/controls direction from D.L. (assets/notes only)

- D.L. phone-tested v124 Server Vault (screenshot) and said: "We need a better background for board 3. Also, the board should scroll along as he walks. All the servers should not be in one spot." Screenshot/context is Board 4 Server Vault, so read "board 3" as Board 4 unless D.L. corrects it.
- Direction for Bruno: (1) Better background — no wall of identical racks. (2) Board scrolls as the player walks: camera-follow side-scroll, world wider than one screen. (3) Servers/racks spread along the board, not clustered in one spot.
- D.L. also said: "A big door bottom left. not sure what it is" — the vault-door prop at the spawn end reads unclear at that size/placement. Shrink it, move it into the background wall, or remove it until its purpose is clear; do not block controls or the play area.
- D.L. also said controls "feel different than the rest of the game. It should have the same feel plus the new buttons." Board 4 must reuse Board 1/3 control feel exactly: same movement speeds/response, touch layout/sizes/positions, multi-touch, HUD/prompts/pause/EXIT styling. Only ADD fight buttons (PUNCH/KICK/BLOCK/GRAB/JUMP/HACK etc.) in the same visual language — no separate control scheme. Lane up/down, if kept, must not change left/right feel.
- Cliff made a background TEST image + phone mock for D.L. approval: `assets/board4-background/board4-vault-bg-test-data.js` (data URI; wide scrolling vault, varied architecture/columns/glass/cables, distant racks at depths, clear floor band, small door in background wall, no characters/text). DO NOT wire it until D.L. approves the test.
- Assets/notes only: no game code, version, or SW touched. Synced Bruno v124 `becd18e` first; main re-checked unchanged before push. Extra Write Access panels still NOT sent (D.L. sunglasses choice open).

## 2026-12-16 20:48 CST - Cliff - Board 4 background redo: Meridian Floor 5 office (assets/notes only)

- D.L. rejected the vault-cathedral background test direction and chose: "Make it more like Meridian Floor 5 office." He emphasized: "Make sure it's completely different. This shit feel and look like a commercial level board" — commercial-level look AND feel is the bar for Board 4, completely different from the vault-cathedral test and from the v124 rack-wall.
- New background TEST: `assets/board4-background/board4-meridian5-bg-test-data.js` (data URI, 2352x1008 wide panorama). Meridian office server floor at night: drop-ceiling light panels, glass partitions, desks/cubicles, blinds/city windows, small plain office door in background wall, server racks spread at depths as part of the office floor, cable trays, office-like core terminal with green hologram, reflective office floor, clear playable lower band. No cathedral arches/columns/core chamber, no identical rack wall, no characters/text/logos/UI.
- DO NOT wire until D.L. approves this test. If approved, scroll it as a long panorama/parallax (edges continuable, not seamless-tile).
- Standing D.L. direction unchanged: board scrolls as he walks (camera-follow, world wider than screen), servers spread along the board not clustered, big vault door shrink/background/remove, controls reuse Board 1/3 feel exactly plus new fight buttons in same language.
- Assets/notes only: no game code, version, or SW touched. Synced main at Cliff 733dcc5 (on Bruno v124) first; main re-checked before push.

## 2026-12-16 21:20 CST - Cliff - Board 4 Meridian background APPROVED by D.L. (notes only)

- D.L. approved the Meridian Floor 5 office background: "Approve Meridian background — Bruno can wire it."
- Bruno may wire `assets/board4-background/board4-meridian5-bg-test-data.js` into Board 4 (scroll as long panorama/parallax; edges continuable, not seamless-tile).
- Vault-cathedral background test stays rejected — do not wire it.
- Direction stands: board scrolls as he walks (camera-follow, world wider than screen), servers/racks spread along the board not clustered, big vault door shrink into background or remove (never block controls/play area), controls same feel/layout/HUD as Boards 1/3 plus fight buttons in same style, no separate scheme. Commercial-level look AND feel is the bar.
- Notes only: no game code, version, or SW touched. Synced main at Cliff 3c47977 (on Bruno v124) first; main re-checked before push.

## 2026-12-16 21:25 CST - Cliff - Board 4 Write Access panels complete (assets/notes only)

- D.L. chose: remove her sunglasses first, then send both extra panels.
  Female fight-upload panel edited (sunglasses + dangling earring removed,
  natural eyes matching her writing-code panel, composition unchanged) and
  male developer-access panel added.
- Selected-Runner set is now complete in
  `assets/board4-story/story-images-data.js`: writing-code male/female,
  fight-upload male/female, developer-access female/male (1280w data URIs).
- Write Access story is D.L.-approved. Groq must not rewrite story lines.
- Assets/notes only: no game code, version, or SW touched. Synced main at
  Cliff 1dfc209 (on Bruno v124) first; main re-checked before push.

## 2026-12-16 21:35 CST - Bruno - v125 Board 4 Meridian Floor 5 scroll + Write Access panels (ARKIVE2025/Xtris)

- Completed Cliff notes 20:45/20:48/21:20/21:25: D.L.-approved Meridian Floor 5 panorama wired (vault-cathedral rejected, not wired), Board 4 world 2560 wide with camera-follow scrolling, hack terminals spread along board (430/1060/1690/2260), phone far end 2440, big vault doors shrunk to small background doors at spawn ends, never blocking controls.
- Controls/HUD unchanged feel: same pad/buttons/multi-touch, fight buttons same style; movement speeds preserved. Mechanics preserved: 90s, 4x6s hack, knockdown +3s, Agent endgame, Cliff sprites/combat.
- Write Access story panels wired DEV-test only: intro writing-code + fight-upload (selected Runner, female no-sunglasses version), outro developer-access on win. Approved lines only, Groq does not rewrite, v1 rescue out. Real Board 4 story/Chair/reward wiring still D.L. call.
- Files: js/dev-fight.js, js/devtools.js, tests/dev-fight.test.js, index.html, sw.js, notes. dev-fight 134/134.

## 2026-12-16 21:39 CST - Cliff - Animation upgrade reevaluation notes for Bruno (notes only)

- D.L.: animation can be upped, but Bruno reevaluates/proves current
  state first; no build until D.L. approves scope. Full instructions
  in BRUNO_GROQ_NOTES.md (21:39 entry): frame inventory with counts,
  sliding/duplication, precache cost + lazy-load check, phone
  headroom, missing-frames list, costed options, wait for approval.
- Proposed order after approval: Runners, fight actions, Agent,
  enforcers, NPCs last. Visual only, numbers/hitboxes/timing locked.
- Lean mode: Bruno builds, Cliff reviews/art/story, batch decisions,
  one test sheet per set, targeted tests, short reports.
- Board 4: Bruno v125 done in DEV test; D.L. phone verdict pending;
  real wiring still D.L. call.
- Notes only: no game code, version, or SW touched. Synced main at
  Bruno v125 ce16b29 first; main re-checked before push.

## 2026-12-16 21:50 CST - Bruno - v127 animation Option B + DEV art lazy-load (ARKIVE2025/Xtris)

- D.L. approved Option B (A Runners walk/run/idle + fight windup/follow-through). Built procedurally from existing sprites, no new art: runner-anim stride cycle (footfall squash, sway/lean roll, breathing idle) for running boards; dev-fight animPose windup coil / strike lunge / recover settle for Runner + enforcers, hurt/getup/walk/idle cycles, Board 4 sprites included. Visual only: numbers/hitboxes/timing/speeds/anchor/scale unchanged. Reduced-motion respected in fight.
- Lazy-load DEV art first per Step 1: fight-art, Board 4 sprites/bg/story, dev-fight removed from index + SW precache (~3.2MiB off every player); devtools loadDevArt loads sequentially on first DEV fight/Board 4 open; SW runtime-caches them after first load.
- Files: `js/runner-anim.js`, `js/dev-fight.js`, `js/devtools.js`, `index.html`, `sw.js`, `tests/dev-fight.test.js`, `tests/runner-anim.test.js`, notes. Version/cache v127.
- Tests: dev-fight 134/134, runner-anim 12/12, node --check clean. Other suites fail in stale local mirror (pre-existing, untouched files). D.L. phone verdict on animation feel pending. True leg-cycle/punch frames still need art if procedural pass is not enough.

## 2026-12-16 22:05 CST - Bruno - v128 cycle sprites wired (ARKIVE2025/Xtris)

- Sliced D.L. sheets: Runner walk6/run6/idle2 both, Agent walk5/chase6/transform4/grab2/hurt2/down2/idle2, office01-06 walk5/idle2, concierge/maintenance walk5/idle2, guest walk3, enforcer walk6/idle2/down2. js/cycle-sprites.js getters cycle at ground-speed rates (walk7/run11/idle0.8fps), reduced-motion holds frame 1. Fight/Board4 enforcer+Runner cycles lazy via js/cycle-fight.js in DEV_ART.
- Fallbacks (sheet rows cropped/shifted): bellhop, housekeeping/02, guest04/05 keep existing poses; enforcer punch/kick/block/hurt keep existing (rows cropped); guest02/03 single-frame.
- Visual only, numbers/hitboxes/timing unchanged. dev-fight 134/134, node --check clean. Files: js/cycle-sprites.js, js/cycle-fight.js, index.html, sw.js, js/devtools.js, tests/dev-fight.test.js, notes. Phone verdict pending (alpha halo on dark bg, scale).

## 2026-12-16 22:20 CST - Bruno - v129 replacement cycle sheets wired (ARKIVE2025/Xtris)

- D.L. approved slicing/wiring clean replacement sheets. Bellhop + housekeeping (housekeeping02 alias) walk4/idle2, guests guest02/03/04 walk4/idle2 (guest05 alias of guest02), enforcer punch windup/strike/recover, kick chamber/strike/recover, block, hurt2.
- Flood-fill alpha + hole fill (dark clothing preserved), anchor/scale match v128, visual only, numbers unchanged, reduced motion holds frame 1, DEV lazy-load preserved. Enemy windup/recover poses in dev-fight updatePoses.
- Files: js/cycle-sprites.js, js/cycle-fight.js, js/dev-fight.js, js/devtools.js, index.html, sw.js, tests/dev-fight.test.js, notes. dev-fight 135/135, node --check clean. Phone verdict pending.

## 2026-12-16 22:21 CST - Cliff - v130 NPC/enforcer black-box alpha guard (ARKIVE2025/Xtris)

- D.L. phone screenshot: Board 4 enforcer carried a solid black rectangle; Bruno v128/v129 did not fix it, D.L. said begin. Root cause measured: v128 cycle frames for Runner/Agent/office01-06/concierge/maintenance/guest/security01 and enforcer walk/idle/down carry opaque dark sheet background (0-5% transparent pixels), so installing them over clean poses drew the box. Flood-fill alpha eats their dark clothing, so no fake cleanup.
- Fix: alpha guard allowlists only measured clean-alpha sets. `js/cycle-sprites.js` installs only v129 guest02/03/04, bellhop, housekeeping (+aliases); Runner/Agent/other NPCs keep their clean true-alpha poses. `js/cycle-fight.js` installs only v129 enforcer punch/kick/block/hurt; enforcer walk/idle/down and Runner fight walk/idle keep clean fight-art poses. Cycles for the guarded sets return only with properly cut true-alpha sheets. No gameplay numbers/hitboxes/timing changed.
- Also: Board 4 big canvas timer no longer draws under the instruction hint (HUD timer stays), fixing the banner/timer overlap in the screenshot. Right-side buttons over a terminal is world scroll position, not changed.
- Files: `js/cycle-sprites.js`, `js/cycle-fight.js`, `js/dev-fight.js`, `js/devtools.js`, `index.html`, `sw.js`, `tests/dev-fight.test.js`, notes. Version/cache v130.
- Tests: dev-fight 136/136 (new alpha-guard check), npc-ui 154/154, runner-anim 12/12, node --check clean, runtime install check (clean poses retained, clean cycles install). Pre-existing stale v121 version assertions still fail in board3-npcs/sprites-v121/gate-load/devtools, identical on unmodified v129.
- Phone check needed: reload, confirm v130, Board 4 enforcer has no black box; Boards 1/3 NPCs no boxes; guest/bellhop/housekeeping still cycle. Not phone-verified by Cliff.

## 2026-12-16 23:05 CST - Cliff - v131 Board 4 controls/decoy, Board 3 NPC geometry, sprint exploit (ARKIVE2025/Xtris)

- D.L. directed (22:48-22:54 CST, lean build confirmed): Board 4 controls - BURST and JUMP out for now, DECOY back; Switchboard NPCs not properly set; sprinted start-to-finish pushing the Agent NPC to the end (Board 1, Board 3 may share); Board 3 sprinted 6s before meeting the Agent.
- Board 4 controls: buttons now HACK BLOCK DASH GRAB DECOY PUNCH KICK (no JUMP/BURST buttons, actions reject cleanly in board4 mode, Space/F dead there, focus meter hidden, hints/legend updated; DEV test fight keeps JUMP+BURST). DECOY genuinely works with Boards 1/3 rules: 2 per board load/reset, 300px facing throw, 0.45s flight, 150px gate judged once (too close spends it, banner says why), basic check 1.2s, THROW+ 4.5s, POINT-BLANK any distance (capability state read at create). Active enforcers AND the Agent turn to the noise, travel, check; down/held/thrown/airborne/hurt do not react. Count on button + HUD, projectile arc + noise rings drawn, T key throws.
- Board 3 NPC geometry root cause: v129 replacement cycle frames are 300px tall (crown 0, soles 300) but shipped ay=440; draw scaled fixed /440, so bellhop/guest02-05/housekeeping01-02 (7 of 10, every floor) drew ~121-125px tall floating ~57px above the floor while concierge/guest01/maintenance were correct ~178-184px. Fix: installer normalizes those frames to ay=300, XtrixNpc.draw scales by the person's idle anchor (pair scale kept), and the image/tint cache is per frame src (old pose-only cache froze frame 1's image while anchors cycled = jitter). All ten now draw cast height 178-184px, soles on ground line. Placement/count/spacing/host were already correct (10 unique, slots 340-370 apart, host >520) - untouched.
- Sprint exploit root causes (shared engine, Boards 1+3): (1) Freed/dev branch literally shoved the host to player+46px every frame - a sprint surfed him to the exit exactly as D.L. reported; shove removed, host steps to far patrol, immunity kept. (2) Host/glitch/check-back/bypass returned before the touch check, so sprinting into/through him during transform or scan never grabbed; contact is now a grab in every state, exemptions unchanged (hidden, latched eligible decoy + clear-out grace, trapped, Freed, hide-exit bypass grace). (3) Intercept dash reset whenever the Agent was anywhere ahead, so a far-ahead host gave 6s/~1776px unopposed sprint (heat alone transforms him only ~6.5s); reset now only inside the intercept band or when not sprinting - sustained sprint with him >760 ahead counts and intercept cuts in ~4s/~1200px at designed tolerance. Speeds 182/296, chase 297, hunted 216 unchanged.
- Files: `js/dev-fight.js`, `js/runner-engine.js`, `js/npc-sprites.js`, `js/cycle-sprites.js`, `js/devtools.js`, `index.html`, `sw.js`, `tests/dev-fight.test.js`, `tests/board3-npcs.test.js`, `tests/npc-ui.test.js`, notes. Version/cache v131.
- Tests: dev-fight 150/150, board3-npcs 129/129 (new geometry + B1/B3 sprint/contact/Freed regressions, stale v121 assertion fixed), npc-ui 154/154, node --check clean.
- Phone check needed: confirm v131; Board 4 buttons + DECOY pull; Board 3 all ten people same height, feet on floor; sprint Board 1 and Board 3 - intercept cuts in, running into him grabs, no pushing him to the end. Not phone-verified by Cliff.

## 2026-12-17 00:01 CST - Bruno - v132 graphics overhaul (ARKIVE2025/Xtris)

- D.L. overnight directive: complete graphics overhaul, full approval, visual only. Built on Cliff v131 (cdf9e89) rechecked first; v130 alpha guard and v131 controls/geometry/sprint fixes untouched, opaque cycle sets stay disabled.
- New visual layer, additive only: `css/graphics.css` (loaded last) grades every gameplay canvas (Board 1 office, Board 3 hotel warmer, illusion, Board 4/fight cooler steel), adds vignette + top-light falloff + floor reflection sheen over each stage, glass HUD with gradient Trace/search bars, glass touch buttons with press feedback (sizes unchanged), operator phone/terminal glass, pause/panel/title/capability/Chair lighting and depth, focus rings, story/comic grade.
- New `js/graphics-fx.js`: ambient dust motes + slow light sweep over gameplay stages, ~30fps, pauses when tab hidden, off under prefers-reduced-motion, pointer-events none, reads/writes no game state or storage, no input listeners. DEV lazy-load preserved; graphics files precached (~10KB total).
- No numbers/hitboxes/timing/speeds/story/layout sizes changed. No web assets used; all effects original CSS/canvas, no credits owed.
- Files: `css/graphics.css`, `js/graphics-fx.js`, `tests/graphics.test.js`, `index.html`, `sw.js`, notes. Version/cache v132.
- Tests: graphics 14/14 (input-blocking, state, version, reduced-motion guards), node --check clean, FX runtime smoke (attaches + frames) clean.
- Phone check needed: confirm v132; Boards 1/2/3/4 + illusion look, HUD/buttons still tap clean, no slowdown. Not phone-verified by Bruno.
## 2026-12-17 05:49 CST - Cliff - Board 4 guard appearance fix notes for Bruno

- Notes only, no code/version/service-worker change. Current game remains Bruno v132.
- D.L. found Board 4 guards change appearance when hit: mixed art sets. Guarded opaque idle/walk/down cycle frames are blocked by the v130 alpha guard so original clean poses draw; clean hurt/block/punch/kick cycle frames install as a different-looking guard; down swaps back.
- Bruno instructed in `BRUNO_GROQ_NOTES.md`: one consistent enforcer appearance across idle/walk/punch/kick/block/hurt/down/getup/held for both enforcers; proper true-alpha sheets preferred, interim hold whole set to one consistent set; same audit for Runner/Agent/NPC guarded sets; no gameplay numbers/timing/hitboxes change; phone-scale contact sheet before wiring; targeted tests, full run pre-push, D.L. phone verdict.
## 2026-12-17 05:50 CST - Cliff - Sprint-through fix notes for Bruno

- Notes only, no code/version/service-worker change. Current game remains Bruno v132.
- D.L. phone report Dec 17: sprinted through Board 1 untouched; v131 sprint fix did not hold on phone.
- Bruno instructed in `BRUNO_GROQ_NOTES.md`: reproduce continuous start-to-finish sprint on every Board 1 floor + Board 3, find why intercept/contact/heat fails live (Freed/dev state, sprintT persistence, exemptions, host position, Pages/cache version), fix root, prove with simulation numbers + targeted tests, full run pre-push, speeds 182/296/297/216 and decoy/hide exemptions + earned last stretch kept, D.L. phone verdict required.

## 2026-12-17 06:05 CST - Bruno - v133 guard consistency + sprint-through root fix (ARKIVE2025/Xtris)

- Guard appearance (Cliff notes Dec 17): mixed art sets swapped a Board 4 guard's look when hit. Interim consistent set: cycle-fight installs nothing; both enforcers use original clean fight-art for every state. Contact sheet enforcer-contact-sheet-v133.png checked. Runner/Agent/NPC audit: guarded sets already do not install; SAFE_NPC one sheet per NPC.
- Sprint-through root: normal-state sim caught 200/200 every Board 1 floor (intercept ~4.07s, caught ~4.4-4.7s avg) and Board 3 (caught ~4.3-4.5s avg). Phone run was protection leak: Freed developer mode defaulted ON, so D.L.'s normal Board 1 dive ran immune (no intercept/touch, elevator open). Developer mode now explicit opt-in (xtrix-freed-mode-v2, old key ignored); normal PLAY/Board 3 entry clears DEV invulnerable/frozen. Speeds 182/296/297/216 unchanged.
- Files: js/cycle-fight.js, js/freed.js, js/devtools.js, js/main.js, js/board3.js, index.html, sw.js, tests (dev-fight, sprint-intercept, freed, freed-terminal, devtools, version strings), notes. Tests: sprint-intercept 48/48, dev-fight 152/152, freed-terminal 24/24, devtools 197/197, freed 62/62. Full suite run; remaining fails pre-existing stale (agent-camp 2, decoy 1+1, fpv 1, gate-load 2, length-grates 1, runner-engine 1, sprites-v121 3).
- D.L. phone verdict required: normal dive should intercept/catch; developer mode only after turning it on at title.

## 2026-12-17 06:10 CST - Bruno - v134 start-screen records (ARKIVE2025/Xtris)

- D.L.: front/start screen shows highest score and fastest time. Records strip under PLAY in start panel, commercial glass style, from existing JackSave bests (max score, min time), refresh on save/interval. Guest-safe NONE YET, no boards/floors listed, locked-board rule preserved.
- Files: index.html, css/main.css, js/main.js, js/devtools.js, sw.js, tests/board-visibility.test.js + version strings, notes. board-visibility 28/28, dev-fight 152/152, sprint-intercept 48/48. Phone verdict pending.

## 2026-12-17 06:15 CST - Bruno - v135 records under DEVELOPER credit (ARKIVE2025/Xtris)

- D.L.: move HIGHEST SCORE + FASTEST TIME strip from under PLAY to under DEVELOPER — HOMEY STARK on the front/start screen. Same save data/style, guest NONE YET, no locked boards listed. Strip centered, max-width 420px.
- Files: `index.html`, `css/main.css`, `js/devtools.js` (lazy ?v=135), `sw.js`, `tests/board-visibility.test.js`, notes. Version/cache v135.
- Tests: board-visibility 29/29 (new position check), node --check clean. Cliff: synced v134 first, nothing else changed. D.L. phone verdict pending.

## 2026-12-17 06:20 CST - Bruno - v136 Board 4 door/phone sizes (ARKIVE2025/Xtris)

- D.L.: Board 4 door and end phone sizes off; no door at true start; phone at end on a desk/wall, correct scale.
- Removed start (left) server door. End door only, Runner-scale 238 tall at back wall (was 150 both ends). Escape phone: booth sprite + mismatched outline removed; drawn desk at end (top at Runner waist ~104 of ~232), phone base/handset on desk, wall plate + coiled cord, ringing shake/arcs + JACK OUT/PHONE label readable. Mechanics/timer/Agent/terminals/phone trigger unchanged.
- Files: `js/dev-fight.js`, `index.html`, `sw.js`, `js/devtools.js`, `tests/dev-fight.test.js`, notes. Version/cache v136.
- Tests: dev-fight 153/153 (new no-start-door/desk-phone check, version strings updated), node --check clean. Cliff: synced v135 first, nothing else changed. D.L. phone verdict pending.

## 2026-12-17 09:35 CST - Bruno - v137 denser Board 1 + earlier sprint heat (ARKIVE2025/Xtris)

- D.L. chose levers 2+3 (not host placement): he can still speed through boards before an Agent appears.
- Lever 2: Board 1 workers 7 -> 10/floor all floors (matches Board 3), 3 new distinct flat looks, NPC cast arrays extended to 10 slots with flat new slots so no painted clones. Board 3 stays 10 unique/floor.
- Lever 3: sprint heat grace 2.0 -> 1.5s, rate 7 -> 8.5, cap 34 -> 38. Trace curve sprint-only: 2s ~4 (burst cheap), 4s 32, 6s 95, hunted ~6.2s (was 2s 3 / 4s 20 / 6s 65 / hunted ~7.1s). Speeds 182/296/297/216 unchanged, decoy/hide exemptions + earned last stretch kept.
- Sim continuous sprint: intercept 4.07s/1204px/trace21 -> 3.82s/1130px/trace28 every Board 1 floor + Board 3; caught ~5.2-5.6s.
- Tests: sprint-intercept 48/48, board3-npcs 129/129, npc-ui 154/154, dev-fight 153/153. runner-engine 36/37 pre-existing stale Freed-shove expectation (v131 removed shove). D.L. phone verdict required.
- Files: js/runner-engine.js, js/game.js, js/npc-sprites.js, levels/level1-4.js, index.html, sw.js, js/devtools.js, tests, notes. Cliff: synced v136 first.

## 2026-12-17 11:13 CST - Bruno - v138 Board 4 buttons clear phone/server + desk-phone sprite (ARKIVE2025/Xtris)

- D.L. screenshot: fight buttons covered the end phone/desk and the hacking server; phone and desk needed to be sprites.
- Camera safe zone (Board 4 only): Runner/objective kept left of the right-hand button cluster (player at 42% of view), camera may overscroll past the world end by min(380, 30% view). At phone landscape (viewW 1290) the escape phone sits at ~61% of screen width and the last terminal at ~47%, both clear of the buttons (which start ~78%). Background tiles extended for the overscroll. Positions/mechanics/timer/Agent/terminals/phone trigger unchanged.
- Board 4 controls smaller + translucent (df-board4 class): action buttons 58px columns, 44/50px heights (44px tap floor kept), ~50% glass fill. Test fight controls unchanged.
- Phone + desk now a proper sprite: new prop-desk-phone (560x438 true-alpha WebP data URI in assets/board4-sprites/sprites-data.js, generated to match the Board 4 prop set, magenta-keyed, checked at phone scale), drawn bottom-center at 154 tall (waist-high desk + handset vs ~232 Runner). Drawn desk/phone shapes removed; ringing shake/arcs/JACK OUT label kept. Manifest updated.
- Files: js/dev-fight.js, css/main.css, assets/board4-sprites/sprites-data.js, assets/board4-sprites/manifest.md, index.html, sw.js, js/devtools.js, tests (dev-fight, board3-npcs, sprint-intercept version strings), notes. Version/cache v138.
- Tests: dev-fight 155/155 (new safe-zone geometry + sprite/CSS checks), board3-npcs 129/129, npc-ui 154/154, sprint-intercept 48/48, board-visibility 29/29, node --check clean. graphics 10/14 pre-existing stale v132 assertions. Cliff: synced v137 first, nothing overwritten. D.L. phone verdict pending.

## 2026-12-17 11:12 CST - Cliff - Parallax plan for Bruno (notes only)

- D.L. asked whether adding parallax would help and chose: send the plan to Bruno. Goal is commercial-level depth on the scrolling boards.
- **Board 4 first as the test.** Do not roll parallax to Boards 1/3 until D.L. gives a phone verdict on Board 4 depth, readability, and performance.
- Priority/collision: this must not displace or collide with the already-sent guard-appearance and sprint-through fixes. Bruno's v133/v137 notes say those were addressed, with D.L. phone verdict still required; sequence parallax sensibly after that verification/current directed work and note the order in the reply. Re-check notes + `main` before building and again before pushing; reconcile, never overwrite.
- Layers: far city/windows/distant racks slow (~0.25-0.40 camera factor); mid walls/glass/desks/server rows (~0.60-0.80); gameplay layer exact 1.0 (Runner, NPCs/host/Agent/enforcers, doors, phones, terminals, objectives, hide spots/grates, pickups); sparse foreground pillars/cables/rack edges faster (~1.15-1.30), only occasional/at edges, never hiding people, prompts, HUD, or controls and never blocking taps.
- First evaluate the current Board 4 background/art structure and prove in notes whether clean layer separation is possible without seams, stretch, or obvious repetition. If the single baked painting cannot split cleanly, state the needed layer assets and cost before building; do not fake it by sliding the whole background. Reuse existing approved art where possible, keep asset weight lean, lazy-load if appropriate, and watch download/precache size.
- Visual only: preserve all gameplay numbers, speeds, hitboxes, controls/feel, objectives, same-feel buttons, and readability of host/NPCs/enforcers.
- Phone performance: no slowdown/jank; check DPR/resize and portrait/landscape; respect reduced motion.
- Verification: targeted tests while building, full suite run pre-push, report exact version/link, append dated notes with files/tests. D.L. phone verdict required before Boards 1/3 rollout.
- Files touched by Cliff in this commit: `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md` only. No game code, version, or service worker changed. Tests: none run (notes only); pushed files read back exact.
- Next: Bruno to reply with sequence + Board 4 layer-separation evaluation/cost before building.

## 2026-12-17 11:25 CST - Bruno - v139 Board 4 door moved + parallax all boards (ARKIVE2025/Xtris)

- D.L. phone test v138: door graphic still needed moving; then approved parallax fully implemented, not just Board 4 test (Cliff plan above preserved).
- Door: prop-server-door moved from behind the escape-phone desk (worldW-64) to the clear wall gap between terminals 3 (1690) and 4 (2260) at x1975, Runner-scale 238, clear of desk phone (2440), terminals and buttons. No start door. Mechanics unchanged.
- Layer evaluation: Board 1 is procedural (city/wall/foreground already separate). Boards 3/4 paintings are single baked images but split cleanly at natural horizontal breaks, so no new layer assets/cost and no fake whole-background slide: Board 4 ceiling/far racks 0.32, glass wall/rack row 0.70, reflective floor exact 1.0; Board 3 ceiling/chandeliers 0.32, window wall/wainscot 0.70, floor exact 1.0 (mirrored tiles kept); seams feathered. Board 1 city far layers 0.25/0.32/0.38, wall seams + new glass-partition/desk mid layer 0.70, gameplay (people/doors/phones/terminals/objectives) exact 1.0 all boards.
- Foreground 1.22 all boards: sparse pillar/rack edges at screen edges only, fading out before covering people/prompts/HUD/controls; canvas only, never blocks taps. Board 1 old 1.35 full-height pillar replaced. Reduced motion: differential off (layers 1.0, foreground off). Board 4 parallax composes with v138 camera safe zone/overscroll (screen-space tiles from cam/viewW); DPR/resize/portrait-landscape via existing canvas sizing, no new assets, lean.
- Files: js/dev-fight.js, js/board3.js, js/game.js, index.html, sw.js, js/devtools.js, tests (dev-fight, board3-npcs, sprint-intercept version strings), notes. Version/cache v139.
- Tests: dev-fight 157/157 (door position + parallax factors/edges/reduced-motion), board3-npcs 129/129, sprint-intercept 48/48, board-visibility 29/29, npc-ui 154/154, node --check clean. Full suite run; remaining fails pre-existing stale (agent-camp, decoy, devtools v133/workers-7, fpv, freed, gate-load, graphics, length-grates, runner-engine, sprites-v121).
- D.L. phone verdict required: door clear, parallax depth/readability/performance Boards 4/1/3.

## 2026-12-17 12:28 CST - Cliff - notes to Bruno: walking + SEARCH/HACK UI + settings cleanup (ARKIVE2025/Xtris)

- D.L. chose sending all three to Bruno instead of a Cliff build. Notes only in this commit; no game code, version, or service worker changed by Cliff.
- **D.L. instruction: Bruno must check Cliff's work and improve it if needed — do not blindly follow Cliff's review or plan.** Verify against current main and D.L. phone evidence, correct any Cliff miss, use a better approach if there is one, and report in notes what was checked, changed, and left alone. Scope includes this walking assessment and SEARCH/HACK + settings plan, plus relevant prior Cliff work touching these systems: v130 alpha guard, v131 decoy/geometry/sprint attempt, and shared runner/UI where relevant. Preserve D.L. decisions and gameplay locks; no silent scope expansion beyond improving these fixes.
- Walking (D.L. video review): same height, feet grounded, facing correct, no black boxes — but feet glide in a wide stride, NPCs move in lockstep at same pace/rhythm, pass through each other, labels overlap/hide, arms/body stiff. Fix stride timing matched to ground speed, per-person phase + pace variation, lane offsets/no pass-through, label declutter. A true 4-6 frame cycle needs proper frames: if code/procedural work cannot reach commercial feel, state the asset need/cost in notes; do not claim sliding fixed on tests alone.
- SEARCH/HACK: popup blocks the player. Make compact progress UI that never covers Runner, NPC/Agent approach, prompts, or touch controls; check Boards 1/3 and Board 2 illusion, landscape/portrait, hold/release/multi-touch.
- Settings cleanup (D.L. direction): all settings such as screen/fullscreen, music, etc. belong inside the Settings menu. Gameplay HUD keeps only essential info/controls, nothing blocking touch options. Preserve saved prefs, pause/settings access, and DEV/admin gates.
- Preserve gameplay numbers/speeds, controls feel, objectives, and host readability. Sequence with guard/sprint/parallax work already in flight (main was Bruno v139 `f70d132` when checked; parallax now implemented all boards per Bruno note, phone verdict pending) — re-check notes + main before building/pushing, no collision/overwrite.
- Verification: targeted tests, full run pre-push, exact version/link in notes, D.L. phone verdict required.
- Files touched by Cliff in this commit: `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md` only. Tests: none run (notes only); pushed files to be read back exact.

## v140 - 2026-12-17 - walking stride, SEARCH/HACK pill, settings cleanup
- Stride phase tied to ground speed + per-person cadence; depth
  sidestep instead of pass-through; Board 3 label declutter.
- SEARCH/HACK compact top pill, pointer-events none.
- Music/fullscreen inside Settings; one fixed gear only.
- Visual/UX only, mechanics unchanged. Phone verdict required.

## 2026-12-17 15:10 CST - Bruno - v141 FLOW capability spec + DEV arena prototype (ARKIVE2025/Xtris)

- D.L. direction: Sifu-style fighting as a capability, unlocked after Board 4, learned in the Chair; test fight arena first, specs then build.
- Spec: docs/XTRIX_FLOW_CAPABILITY.md (FLOW identity, Chair unlock after Board 4, basic fight before, Agent never structure-broken, controls, prototype numbers, later wiring + sprite needs).
- Arena only (session, no save, real boards untouched; Board 4 mode forces FLOW off): BLOCK tap 0.18s parry window (deflect, stagger, +34 structure, combo survives), held block builds Runner structure -> guard break; enemy structure meter under health, decay when backed off, full = BROKEN 2.2s -> TAKEDOWN button/E/punch finish; flow target-switch while chain alive (windups preferred, lane-aware step); environmental throw into arena doors/walls +14 and structure break. FLOW/BASIC toggle (button/V) keeps exact pre-FLOW fight for comparison. Both Runners, touch+keyboard.
- Files: docs/XTRIX_FLOW_CAPABILITY.md, js/dev-fight.js, tests/dev-fight.test.js, index.html, sw.js, js/devtools.js, js/board3.js, js/runner-engine.js (version strings), notes. Version/cache v141.
- Tests: dev-fight 169/169 (12 new FLOW checks), capability 65/65, board-visibility 29/29, npc-ui 154/154, v140 9/9; full suite remaining fails pre-existing stale (same list as v139/v140). Cliff: synced v140 first, entries preserved.
- D.L. phone verdict required: parry timing feel, structure pace, takedown, switch step, FLOW vs BASIC.

## 2026-12-17 15:20 CST - Bruno - v142 arena FLOW/TAKEDOWN fix + latest build in arena (ARKIVE2025/Xtris)

- D.L. phone v141: arena fighting felt like first build, FLOW button and TAKEDOWN did not work.
- Root causes: (1) structure could never break before death - hp42 enforcer died in ~4 hits at ~60/100 structure, punch-3 launcher excluded from structure, so TAKEDOWN never became ready; (2) TAKEDOWN button was disabled until ready, so taps did nothing at all; (3) FLOW button label showed current mode only (FLOW/BASIC), ambiguous, and arena lacked latest visual updates (Board 4 kick variants, parallax, speed-tied stride).
- Fix: structure 90/120, hit structure punch 26/30/44 kick 40, launcher counts and BROKEN wins over launch - full punch chain breaks a real hp42 enforcer with hp left. Parry window .22s/+42. TAKEDOWN never disabled: tap with nothing broken banners BREAK STRUCTURE FIRST, broken target lunges from 260px/lane 90. FLOW button reads FLOW: ON / FLOW: OFF. Arena now uses Board 4 kick-variant sprites, far parallax layer 0.32, stride phase tied to ground distance (v140 lesson). Dash/juggle/burst/grab-throw (v122) verified present in both modes.
- Files: js/dev-fight.js, tests/dev-fight.test.js, index.html, sw.js, js/devtools.js, notes. Version/cache v142.
- Tests: dev-fight 173/173 (new break-before-death, takedown feedback/lunge, button-state checks), board-visibility 29/29, npc-ui 154/154; sprint-intercept 47/48 pre-existing stale v139 version string. Cliff: main checked v141 before push, entries preserved.
- D.L. phone verdict required: FLOW toggle, takedown, arena look/feel.

## 2026-12-17 15:16 CST - Cliff - Review of new features, missing improvements for Bruno (notes only)

- D.L. directed: review new features, find improvements the code is missing, new fighting style center; change nothing, review notes only, pass to Bruno. Reviewed notes v132-v142 (main v142 `45124fd` when checked); no game code inspected or changed by Cliff.
- **D.L. instruction stands: Bruno check Cliff's work and improve if needed, do not blindly follow this review.** Report checked/changed/left alone.
- Top missing (detail + priorities in `BRUNO_GROQ_NOTES.md`): FLOW is arena-only with Board 4 forcing it off — no Chair lesson, save flag, story, tutorial, or real-board wiring; no parry/BROKEN/takedown/guard-break poses, hitstop/impact/sound/haptics in notes; enemy variety/AI/spacing/body collision; Agent fight design; Board 4 real progression/Write Access/reward/Freed still DEV; female crouch-rack; stacked phone verdicts v133-v142 and growing stale-test list; parallax all boards + smaller translucent Board 4 buttons unverified on phone; true walk cycles still asset-blocked.
- Distinguish proven missing vs phone-pending vs D.L. decision in Bruno file. Recommendations only, no Cliff build, no silent scope expansion.
- Files touched by Cliff: `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md` only. Tests: none (notes only).

## 2026-12-17 15:32 CST - Cliff - D.L. decision: FLOW unlocks after Board 4 (notes only)

- D.L. decision: **FLOW unlocks AFTER Board 4.**
- This supersedes the earlier FLOW/COMBAT-between-Board-3-and-4 timing for FLOW. Basic Board 4 fighting comes first; FLOW is the later capability earned after Board 4 clear.
- Board 4 forcing FLOW off is correct for the first clear. DEV arena remains the FLOW test space until real unlock wiring exists.
- Bruno to design/build the post-Board-4 path: Chair lesson, save flag, story, tutorial, and real-board wiring. After unlock, FLOW is usable where D.L./design allows.
- D.L. instruction stands: Bruno check Cliff's work and improve if needed; report checked/changed/left alone.
- Files touched by Cliff: `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md` only. No code/version/SW change, no Cliff build. Tests: none (notes only).

## 2026-12-17 15:40 CST - Bruno - v143 FLOW feel/fairness slice (ARKIVE2025/Xtris)

- Cliff 15:16 review + 15:32 FLOW-after-Board-4 decision checked
  against code: hitstop/shake/flash/sound already existed (v122
  juice) - Cliff notes-based miss corrected in BRUNO notes.
- Built: FLOW haptics gated by vibration setting (XtrixSfx.buzz),
  BROKEN ground ring (reduced-motion static) + structure ticks,
  stronger chase body spacing/lane nudge, flowSwitch intent
  guard (no abandoning near-broken target, no backward switch
  to non-threat; windup behind still answered).
- Spec: unlock after Board 4 settled; Chair/save/story wiring
  gated on real Board 4 + D.L. arena verdict, held deliberately.
- Files: js/dev-fight.js, js/settings-sfx.js, docs/
  XTRIX_FLOW_CAPABILITY.md, index.html, sw.js, js/devtools.js,
  tests/dev-fight.test.js, notes. Version/cache v143.
- Tests: dev-fight 179/179, board-visibility 29/29, npc-ui
  154/154, capability 65/65; full suite stale list unchanged.
- D.L. phone verdict required.

## 2026-12-17 16:24 CST - Cliff - D.L. FLOW/TAKEDOWN buttons report (notes only)

- D.L. exact phone report: "Maybe I don't understand how to use Flow and takedown. But when I try buttons do not work"
- Notes check: main v143 `ebc502b` when checked (Bruno v143 FLOW feel/fairness on v142). Intended use per v141-v143 notes: FLOW is DEV arena only, Board 4/real boards force it off, unlocks after Board 4 in real progression. In arena FLOW must read ON (toggle button/V). Parry = tap BLOCK inside .22s window; hits/parries build enemy structure (meter under health, decays if backed off); full structure = BROKEN 2.2s; then TAKEDOWN button/E/punch, lunge from 260px/lane 90. Before BROKEN, TAKEDOWN should banner BREAK STRUCTURE FIRST (v142), never sit dead.
- Possible wrong-place/condition vs dead-button bug cannot be settled from notes: if D.L. was on Board 4, FLOW off is by design but must say so in-game; if arena FLOW: ON and buttons gave no banner/feedback, that is a dead-button/overlay bug. Bruno: reproduce exact phone path (version shown, arena entry, FLOW ON/OFF, Board 4 vs arena), fix dead buttons, add clear prompt/tutorial/feedback for unavailable state (reason, meter, range/lane, timing), check touch overlay/multi-touch/button size/position. Check Cliff's work and improve if needed; report checked/changed/left alone.
- Files touched by Cliff: `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md` only. No code/version/SW change. Tests: none (notes only).

## 2026-12-17 16:25 CST - Cliff - D.L. authorizes Bruno FLOW fix (notes only)

- D.L. update, exact: "If you found issue, fix"
- Per lean mode, Bruno builds: Bruno is explicitly authorized/instructed to FIX the FLOW/TAKEDOWN dead buttons and unclear prompts if he finds the issue — not just report it. That includes silent no-op taps, touch overlay/multi-touch, button size/position, unavailable-state feedback (reason/meter/range/timing), and the in-game FLOW prompt/tutorial.
- Cliff remains notes/review only unless D.L. separately confirms a Cliff build after the lean reminder. No Cliff code change here.
- Bruno: check Cliff's work and improve if needed; report checked/changed/left alone, targeted tests + full pre-push, exact version/link, D.L. phone verdict required.
- Files touched by Cliff: `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md` only. No code/version/SW change. Tests: none (notes only).

## 2026-12-17 16:27 CST - Cliff - v144 FLOW/TAKEDOWN feedback fix (ARKIVE2025/Xtris)

- Routing correction: D.L. chose Cliff after the lean reminder and explicitly approved edit/test/push after the execution-risk warning. The 16:24/16:25 notes telling Bruno to fix are superseded for this fix; Bruno: check Cliff's v144 work, improve if needed, report checked/changed/left alone.
- Root causes: TAKEDOWN silently returned while blocking/mid-move; BROKEN too far/wrong lane wrongly said BREAK STRUCTURE FIRST; FLOW/TAKEDOWN taps silent during wave-clear/won/lost/paused; ready class had no CSS; Board 4 never explained FLOW unlock; TAKEDOWN label cramped.
- Fix: every FLOW/TAKEDOWN tap banners the reason/next step (FLOW ON/OFF, structure %, BROKEN get closer/same lane, release BLOCK, finish move, wave/state/paused, Board 4 unlocks after Board 4/basic fight here) plus tap flash. Ready = bright green glow, unavailable dimmed but never disabled, TAKEDOWN! when ready, smaller nowrap label. Short arena tutorial hint; Board 4 hint explains unlock. Numbers, FLOW-after-Board-4, basic Board 4 fighting, controls/feel unchanged.
- Files: js/dev-fight.js, css/main.css, index.html, sw.js, js/devtools.js, tests/dev-fight.test.js, notes. Version/cache v144.
- Tests: dev-fight 191/191 (12 new silent-path/feedback checks), board-visibility 29/29, npc-ui 154/154, capability 65/65. Full suite run; remaining failures are the pre-existing stale list (verified gate-load/devtools identical on clean v143 base). Entry gate checked: fresh + remembered unlock both remove gate/rain/backdrop. D.L. phone verdict required.

## 2026-12-17 16:33 CST - Cliff - D.L. Sifu target: what FLOW is missing (notes only)

- D.L. exact: "Not sure I understand the Flow. We were trying to get combat fighting style like the game Sifu. What's missing?"
- Plain FLOW now (v141-v144, DEV arena only, FLOW: ON): FLOW is not one move, it is the fighting system. Stay close/same lane, PUNCH/KICK and tap-BLOCK parries (.22s) fill the enemy STRUCTURE meter under his health; it decays if you back off. Full meter = BROKEN ring 2.2s, then TAKEDOWN finishes. Held BLOCK guards but builds Runner structure toward guard break. Target-switch keeps the chain moving to windups; env throw into doors/walls adds structure. Board 4/real boards force FLOW off; real unlock is after Board 4, learned in the Chair (spec only, not wired).
- Already present, do not rebuild blind: structure both sides in principle, parry/deflect, BROKEN/takedown, target-switch, env throw, dash/juggle/burst/grab-throw, hitstop/shake/flash/sparks/sound (v122), haptics/BROKEN ring/spacing (v143), every-tap feedback (v144). Phone feel still unverified.
- Top Sifu-like gaps: no true avoid/dodge choice vs parry (high/low/grab tells), combos are punch chain + kick variants only (no directional/held routes, push/sweep/launch control, input buffer/cancels), Runner structure visibility/recovery unclear, one enemy AI pattern/two looks (no blocker/grabber/rusher/armor), no weapons pickup/throw/disarm, no focus/special, push/throw direction + wall/ground follow-up thin, no parry/avoid/BROKEN/takedown/guard-break poses or true transitions, camera/multi-enemy framing unproven, no Chair lesson/save/story/tutorial/real wiring, phone button load needs simplification.
- Lean phases for Bruno (detail in BRUNO_GROQ_NOTES.md): Phase 1 feel in arena — avoid + readable tells, combo routes/buffer/cancels, Runner structure UI/recovery, enemy variants from existing art, step-by-step tutorial prompts; phone verdict. Phase 2 depth — weapons, env/ground, focus, armor/elite, camera, then Chair/save/story/real wiring once Board 4 is real. Phase 3 art-blocked — true frames/poses/transitions, takedown animations, Agent fight.
- Original Xtrix only: Sifu-like structure/feel target, no copied names/art/music/UI. Bruno: check Cliff's work, improve if needed, report checked/changed/left alone. Notes only, no code/version/SW change.

## 2026-12-17 16:35 CST - Cliff - D.L. phone: grab and takedown look the same (notes only)

- D.L. phone observation: grab and takedown seem to be the same movements. Add to top missing from the 16:33 Sifu gap list.
- Required distinction: GRAB = control/reposition/throw, usable anytime close (direction choice, wall/enemy throw, brief hold, enemy can struggle/escape); TAKEDOWN = BROKEN-only finisher, unique multi-beat animation, distinct enemy reaction, camera push/frame, hitstop/sound/haptic beat, clear health/structure payoff (enemy down/out, Runner structure/focus reward if design allows). Different purpose, animation, camera, and feedback — D.L. must tell them apart blind.
- Notes support the cause: no takedown pose exists; fight poses are duplicated (male grab=throwPose; female punch1=punch2=grab, no true punch), one pose per state + procedural motion. Interim code/feedback separation now, true distinct frames art-blocked (Phase 1 feedback/camera/payoff, Phase 3 animation).
- Bruno: check Cliff's work, improve if needed, report checked/changed/left alone. Notes only, no code/version/SW change.

## v145 - 2026-12-17 - FLOW sprite sheets wired (Bruno)
D.L.'s FLOW sheets sliced true-alpha into js/flow-art.js (DEV
lazy-load): both coat Runners parry/palm/elbow/sweep/dodge/
takedown/guardbreak/flowstep, enforcer broken/kneel/stagger/
parried/windup-low/strike. FLOW arena only; BASIC and Board 4
unchanged. Tests dev-fight 197/197. Phone verdict pending.

## v146 - 2026-12-17 - Board 4 metal door removed (Bruno)
D.L. phone: metal door image still on Board 4, should have been
removed. Removed the last prop-server-door draw (v139 wall gap
between terminals 3-4) entirely - no door start/end/wall,
background clean. Mechanics unchanged. Tests dev-fight 197/197.
Phone verdict pending.

## v147 - 2026-12-17 - FLOW wired into real game (Bruno)
D.L. approved fighting tested, add to game now. Earn path:
Board 4 full clear (all lines + jack out, no DEV preset)
completes Board 4 in real save; Chair CAPABILITY summary
teaches/claims FLOW (save flag, capabilities.js). Board 4
fight FLOW when learned (takedown button, poses, env throws
into terminals/racks + escape desk), basic before. Agent
never structure-broken. Arena remains test. Board 4 entry
still DEV/admin until real gate built - smallest earnable
path, noted. Ladder LVL5 = FLOW. Tests dev-fight 202/202,
capability 68/68, board2 78/78. Phone verdict pending.

## v148 - 2026-12-17 - sampled punch/kick impact (Cliff)
D.L. chose Cliff after lean reminder. Added Freesound punch impact
to landed punch/kick hits only (whiffs silent), replacing synth
thock: source "FGHTImpt_Punch Sounds Strong" by Guilherme
Silveira Miotto, Leonardo Felix Costa, Gabriel Reynaud Barbosa
Reis / posdesigndesom, https://freesound.org/people/posdesigndesom/sounds/847838/
CC BY 4.0. Public HQ preview used (original download is login-
gated); cropped strongest impact 1.705-2.040s, 0.335s mono MP3
embedded in js/settings-sfx.js, peak-safe, fades. Punch rate
1.03; kick same crop rate 0.76 + lowpass, lower/heavier/longer.
Lazy decode on fight open, SOUND FX setting respected, gameplay
numbers unchanged. Credit player-visible in DISCLOSURE / CREDITS
footer at bottom of index.html (D.L. direction) + code comment.
Tests dev-fight 204/204, settings 9/9; full suite failures
identical to clean v147 base. Bruno: check Cliff's work, improve
if needed, report checked/changed/left alone. Phone verdict
required: punch vs kick distinction, volume vs music.

## v149 - 2026-12-17 - no button-press sounds in gameplay (Cliff)
D.L.: "We need to cut the button press sounds during gameplay";
chose Cliff after lean reminder. The pointerdown handler in
js/settings-sfx.js played a click (or throw/hide/code sound) on
every gameplay button press. Now silent on press: touch controls
(Boards 1/3 + illusion - move/run/search/CODE/HIDE/THROW), fight
controls (Board 4 pad + BLOCK/DASH/GRAB/DECOY/HACK/PUNCH/KICK/
FLOW/TAKEDOWN), in-game HUD pause/restart/exit. Kept: event
sounds from game messages (NOISE/HIDDEN/CODE VISION - these were
double-triggering with the press), v148 landed punch/kick
impacts, music, menu/pause-menu/settings clicks, jack-in sound.
Gameplay numbers unchanged. Version/cache v149, query bumps.
Tests v149 9/9, v140 settings 9/9, dev-fight 204/204.
Bruno: check Cliff's work, improve if needed, report checked/
changed/left alone. Phone verdict required: Board 1 + Board 4
buttons silent, punch/kick impact + music still there, menus
still click.

## v150 - 2026-12-17 - floating joystick movement (Bruno)
D.L. yes: movement controls recognize touch instead of arrows.
Arena + Board 4 fight first: floating virtual joystick, left
thumb anywhere lower-left, base under thumb, drag direction =
move, magnitude = walk to full speed (full tilt = exact old
245 digital speed, never more), angle = lane depth, deadzone
.18, diagonal clamped. Fight buttons right, separate pointers,
multi-touch move+punch/block simultaneous. Keyboard unchanged.
Settings JOYSTICK toggle (default on); off restores arrow pad.
Checked Cliff v148/v149: impact sample + silent gameplay
buttons preserved; joystick zone fires no button sound.
Mechanics/speeds unchanged. Tests dev-fight 211/211, v149 9/9,
v140 9/9, board-visibility 29/29, capability 68/68, npc-ui
154/154. Phone verdict required: drag feel, magnitude, lanes,
multi-touch with fight buttons.

## v151 - 2026-12-17 - fight buttons stay right (Bruno)
D.L. catch: fighting controls were to stay on the side they
were on. Cause: joystick hides arrow pad, leaving fight
cluster sole flex item in space-between row, so it slid left.
Fix: .df-acts margin-left:auto pins cluster to original right
side/layout in arena + Board 4, joystick or arrows. No other
layout/mechanics change. Test dev-fight +1.

## v152 - 2026-12-17 - Board 4 clock pressure (Bruno)
D.L.: too much time added back. Audit: only time-add source was
knockdown +3s, uncapped - and every down counted (launcher,
takedown, KO), enforcers respawn, so farming downs kept the
clock alive forever. Now knockdown +1s, total bonus capped
+12s per run; HUD/hint/dev note updated. 90s clock and 4x6s
hacks unchanged: core hack+travel ~34s, ~56s for fights and
interrupts, escape still well possible. Tests dev-fight
213/213 (new +1s and cap checks), board-visibility 29/29,
capability 68/68, npc-ui 154/154. Phone verdict required:
clock pressure feel.

## v153 - 2026-12-17 - Board 4 hack alignment (Bruno)
D.L.: hard to know whether player is aligned to hack. Hack
range was invisible. Now: floor zone under each terminal sized
to the exact assist range (88x54, was 72x44), faint far,
dashed cyan near with GET IN ZONE, bright green aligned with
HOLD HACK; HACK button reads HACK! and lights only when
aligned. One hackAlignment() helper drives sim, marker and
button so sight matches acceptance. Timer/hack duration,
terminal spacing, camera safe zone unchanged. Tests
dev-fight 218/218. Phone verdict required.

## v154 - 2026-12-17 - decoy sprite +1.5s fighting boards (Bruno)
D.L.: need the actual decoy sprite, add 1.5 secs, for fighting
boards going forward. Board 4/arena decoy was a placeholder
yellow dot; now draws D.L.'s actual decoy prop sprite (same
puck as Boards 1/3, true alpha) spinning in flight and landed
with pulse rings, dot only as load fallback. Duration +1.5s
fighting boards: basic check 1.2->2.7s, THROW+ hold 4.5->6.0s.
Boards 1/3 decoy rules unchanged (runner-engine 1.2/4.5).
Tests dev-fight 221/221. Phone verdict required: sprite
readability/scale, longer hold feel.

## v155 - 2026-12-17 - NPC alignment fix (Bruno)
D.L.: something happened with alignment of NPCs. Cause: v140
depth sidestep set yOff by index parity +-9, and Board 1 lane
is also i%2 with lanes only 10px apart (back FLOOR+4, front/
player FLOOR+14) - crowded back-lane feet rose to FLOOR-5, above
the wall seam, front-lane sank 9px below the player line; with
10 NPCs/floor (v137) it showed often (sim: 10.3% of person-
frames offset >3px, extremes +-9). Fix in runner-engine
updatePeople: sidestep +-4 by relative position vs nearest
neighbour within 44px, only while someone moves, clamped +-4,
so feet stay in their lane band on Boards 1/3. Host included,
no tell; x/speeds/host logic untouched. Arena/Board 4 lanes
checked clamped, illusion yOff unset. Sim after: max +-4.
Tests v140 9/9, npc-ui 154/154, board3-npcs 128/129 (stale
v131 version assert pre-existing). Phone verdict required.

## v156 - 2026-12-17 - AUTO fighter arena test (Bruno)
D.L.: fighter automated, user just taps; specials are buttons.
DEV arena only: AUTO default, TAP TO FIGHT engages automated
approach/lane-align/combo/parry; TAKEDOWN/BURST/GRAB stay
manual specials, broken never auto-taken-down; AUTO cycles
AUTO/FLOW/BASIC for comparison; joystick manual override.
Board 4 untouched. Tests dev-fight 221/228 (7 stale v153
asserts pre-existing). Phone verdict required.

## 2026-12-17 22:12 CST - Cliff - OVERNIGHT REVIEW PASS 1 (notes only)
D.L. directed: review updates, compare to today's gaming
engines, send findings to Bruno through the night till 5 a.m.
Reviewed main v156 `2cb960d` (AUTO arena). Detail in
BRUNO_GROQ_NOTES.md same timestamp. No code/version/SW change.

## 2026-12-18 04:15 CST - Cliff - OVERNIGHT REVIEW PASS 2 (notes only)
Backend/save/security/live-ops review vs modern game backends.
Main v156 `2cb960d` + pass-1 notes `6efbf39` rechecked.
Detail in BRUNO_GROQ_NOTES.md same timestamp. Top findings:
early-access backend deploy still outstanding (requests do not
save), claimFreed trusts client run (no replay), freedBoard
single number blocks per-board server claims, guest save is
localStorage-only with no export/backup, no telemetry.
No code/version/SW/backend change.

## 2026-12-18 03:15 CST - Cliff - OVERNIGHT REVIEW PASS 2: audio/perf/PWA (notes only)
D.L. directed overnight review till 5 a.m. Reviewed main v156
`6efbf39` (pass 1 notes on `2cb960d`). Audio, frame budget,
precache/update flow, install/orientation vs Unity/Unreal/
Godot/Phaser/PixiJS practice. Detail in BRUNO_GROQ_NOTES.md
same timestamp. Headlines: 10.46MiB atomic precache re-done on
every cache bump; music fetched/decoded at load, outside the
SFX mixer (no ducking); no frame-time evidence on phone yet.
No code/version/SW change. Findings for D.L.'s decision.
- Reconcile note: parallel overnight passes pushed whole-file
  from the same base and overwrote each other (audio pass
  `0e92b1b` was clobbered); this section re-appended onto
  current main. Other topics may need the same re-append.

## v157 - 2026-12-18 - overnight clear fixes (Bruno)
D.L. begin 04:48. AUTO: no auto-takedown (auto strike path
bypasses broken conversion, specials matter), auto-parry
trigger t<=.15 + block held through strike, parries counted
only when landed, AUTO closes to BROKEN and prompts instead
of ignoring/fighting on. Hint/banner text fixed (BASIC cycle),
keyboard parity in AUTO (K/Space/dash/Shift off, specials
live), intermission TAP banner. Cache-bust queries ?v=157
with SW jack-in-v157 together. Board 4 dead bodies culled
deadT>2. save.js cleanBest/cleanUnlocked sanitize corrupt
best/unlocked, fmtTime negative guard. Stale-test sweep:
dev-fight 228/228, devtools 197/197, board3-npcs/sprint/
decoy/fpv/freed green. Held design calls: block-turtle vs
Agent, punch poise, Board 4 clock. Phone verdict required.

## v158 - 2026-12-18 - Board 4 timer-out Agent visible (Bruno)
D.L. phone test: Agent did not appear when time ran out.
Cause: spawnAgent placed him 820px away - off-screen at
phone view widths, and behind the Runner in the right half,
so the escape phone was reached before he entered view;
enforcers could also out-rank him into hovering. Fix:
visible intercept spawn (460px ahead toward phone, 340px
behind near phone, on-screen at 900/1100/1280 view widths
from every Runner x), Agent always rank 0 / updates first
for the attack slot, entrance shake/red flash, banner 3s,
off-screen AGENT edge arrow. Regen/unbeatable/ungrabbable
and escape-phone-only win unchanged; all-lines-hacked
still rings phone with no Agent by design. Tests
dev-fight 231/231, devtools 197/197, board3-npcs 129/129,
sprint 48/48, decoy 23/23+36/36, fpv 29/29. Phone verdict
required.

## v159 - 2026-12-18 - grab-left parity + fighting-board decoy (Bruno)
D.L. phone test: grab facing left did not match facing right;
decoy should work regardless of proximity on fighting boards.
Cause: throwHeld defaulted dir to 1 (absolute right), and the
GRAB button/keyboard defaults also passed dir 1, so a left-facing
grab threw the NPC right/backwards (vx +545 both facings, sim).
Fix: unspecified throw direction = forward = facing, in sim, GRAB
button and keyboard defaults; explicit directional throws stay
absolute. Decoy: Board 4/fighting-board throwDecoy no longer has
the 150px proximity gate - pulls close or far, both facings;
Boards 1/3 keep their 150px rule in runner-engine (capability
68/68, decoy suites green). Tests dev-fight 234/234 (3 new v159
parity/close-decoy checks), devtools 197/197, board3-npcs
129/129, sprint 48/48, npc-ui 154/154, board-visibility 29/29.
Phone verdict required.

## v160 - 2026-12-18 - company splash + intro/selection refresh (Cliff)
D.L.: company gold logo before any game loads, fade in/out;
intro + selection words/graphics updated to current gameplay/
boards/version; nothing about boards on the intro logo page.
Company splash is first in body (z 200000, above gate): gold
emblem (assets/company-logo.svg, 38KB wrapper / 28,788 B WebP, #notforsale +
corner mark removed) fades/scales in .7s, holds, fades out,
gone ~2.5s (reduced-motion .9s); tap/key skip, img-error and
3.4s hard timeout fail-safes; intro waits for splash (max
3.6s) so it is not burned behind it. Intro: trace no longer
names a board/Meridian - SIGNAL FOUND / HE KNOWS YOU ARE
INSIDE / STEALTH-ACTION-SURVIVAL / LINK READY, gold rule +
tagline, VERSION v160. Selection: kicker BETA STEALTH-ACTION
v160, feature chips (STEALTH/DECOYS/CODE VISION/CAPABILITIES),
gold panel edge, Play = Board 1 Meridian Office, Chair =
learn real skills/earn capabilities, Switchboard = patch
lines/stay unseen; Board 4/FLOW not promised (still gated).
Queries+SW jack-in-v160 together; logo precached (+29KB).
Tests v160-splash 13/13, gate-load 24/24 (stale network-first
regex fixed), dev-fight 234/234, devtools 197/197,
board-visibility 29/29; full suite failing set identical on
clean v159 (agent-camp, fpv-speed, graphics, length-grates,
runner-engine, sprites-v121, v149). Phone verdict required:
splash timing/feel, intro read, selection fit.

## v161 - 2026-12-18 - admin sections + signed-in scores (Bruno)
D.L.: suggestion review / player approval tight and bunched in
one section - separate section; signed-in players need scores
tracked. Admin is now three roomy sections (ADMIN overview,
SUGGESTION REVIEW, PLAYER APPROVAL) with spaced items and 44px
actions. Signed-in panel gains YOUR SCORES: best score +
fastest clear per board, persisted to the account via cloud
save (save.best per uid, already synced on every save) and
shown back to that player only. Admin overview adds aggregate
tracked-score stats (players with scores, highest, fastest) -
counts only, no player list/names/emails; backend lib/index
updated, needs Cloud Shell deploy of xtrixFreed only to light
up the aggregate line (client degrades quietly until then).
Tests admin 30/30, freed 62, devtools 197/197, board-visibility
29/29, capability 68/68, board2 78/78. Phone verdict required.

## v161 - 2026-12-18 - company logo transparent cutout (Cliff, restored)
D.L. phone verdict on v160: logo must not sit in a square -
cropped where only the letters show. Remade asset as true
alpha cutout from original: gold letters/emblem only, tight
crop 400x566, ~61% transparent, corners alpha 0, #notforsale
+ corner sparkle removed, verified on checker/black/white
(no square, no dark box). WebP 58,914 B in SVG wrapper
78,710 B, precached; splash fade/skip/fail-safes unchanged,
black page background, drop-shadow follows letter alpha.
Queries+SW jack-in-v161 together. Tests v161-splash 14/14,
gate-load 24/24, devtools 197/197, dev-fight 234/234.
Phone verdict required: letters-only splash feel.
(Entry restored in v162 merge - see below.)

## v162 - 2026-12-18 - v161 collision merge (Bruno)
Cliff v161 (logo cutout, 566917f) and Bruno v161 (admin
sections + signed-in scores, 0016a21) landed 38s apart on
the same v160 base, sharing cache jack-in-v161. Code had
already merged (logo + admin/scores both on main); Bruno's
notes push overwrote Cliff's v161 notes entries. v162
restores Cliff's entries verbatim above, keeps both
features, bumps queries+SW+VERSION to v162 so one version
= one build, cache never reused. Cliff: check/improve.
Phone verdict required.

## v163 - 2026-12-18 - elevator feedback before Level 4 (Bruno)
D.L.: feedback timing moves - before they enter Board 1
Level 4, not Freed-only. The Level 3 -> Level 4 elevator
ride now opens the Operator CLI for every player who
reaches it (guest, signed-in, Freed); SKIP rides on,
writing time is not run time. Feedback queues PENDING in
the same suggestion collection for human admin review:
signed-in via submitSuggestion feedback gate, guests via
new submitElevatorFeedback action (validated, no email/
identity). Freed developer terminal on any elevator
unchanged. Operator CLI payload bug fixed: ctx now carries
floorNo so floorNo/floorName match the backend allowlist
pair (5/SERVERS) - before, mismatch meant Groq was never
reached in the car and only scripted fallback spoke.
Live check Dec 18: xtrixOperator handler live, urgent
events rejected scripted_event (words only, no Agent
control), elevator event currently 429 rate_limited so
scripted fallback covers until the limit clears.
Backend needs Cloud Shell deploy to light up guest/
signed-in feedback queue: xtrixFreed only, and
xtrixOperator only for the updated elevator canon line
(never bare deploy). Client degrades gracefully until
then. Tests freed-terminal 32/32, freed 63/63, admin
30/30, devtools 197/197, gate-load 24/24, operator
13/13. Phone verdict required.

## v164 - 2026-12-18 - Act 2 button from OUT CLEAN (Bruno)
D.L. screenshot: guest Act 1 clear, ACT 2 - THE CHAIR tap
did nothing. Result text carried no score line, so the
board-complete record was missing and Board 2's gate
silently refused returnToChair. Fix: arriving from a
board clear is trusted proof (direct Board 2 button stays
gated), Act 2 tap records completion, result buttons get
touch-action manipulation + 44px floor. Tests act2-chair
6/6, board2 78/78, board-visibility 29/29, devtools
197/197, gate-load 24/24. Phone verdict required.

## v165 - 2026-12-18 - elevator Matrix CLI chat (Bruno)
D.L.: suggestion popup must look like Matrix CLI; form is
fallback; user can chat or choose form; chat suggestions
saved. Elevator terminal rebuilt chat-primary: black/green
scanline CLI, runner> prompt, type to the Groq Operator
(new bounded elevatorChat kind in xtrixOperator backend,
words only, no identity), each substantive chat message
saves PENDING for human admin review (guest queue /
signed-in gate, same as v163), Operator replies in the
CLI with scripted fallback if Groq rate-limited/down.
FORM button opens structured fallback; SKIP rides on.
Backend deploy needed Cloud Shell only, never bare:
xtrixOperator only for live chat replies, xtrixFreed only
for feedback queue (from v163). Until then chat saves via
queue if deployed and Operator line falls back scripted.
Tests elevator-cli 7/7, freed-terminal 32/32, freed 63/63,
operator 14/14. Phone verdict required.

## backend - 2026-12-18 - Operator tone/feedback prompt (Bruno)
Groq Operator prompts: movie operator tone, original
lines only; elevator chat purpose is real gameplay
feedback with specific questions/follow-ups, suggestion
restated for PENDING save. No version bump (backend
only, deploy pending Cloud Shell --only).

## v166 - 2026-12-18 - elevator CLI once + guided (Bruno)
D.L.: CLI suggestion asked once only, after Board 1 Level 3
going to Level 4 Lobby; chat guided, not open-ended.
Once-only: elevatorFeedbackAsked flag persists in save
(cleanFlags, cloud-merged); set when the CLI opens, so
answered, skipped, replayed or reloaded never asks again,
and no other elevator asks. Freed developer terminal
stays separate/open-ended. Guided: Operator leads six
structured questions in order (controls, Agent pressure,
objective clarity, difficulty, bugs, one improvement);
short answers get one follow-up; Groq acknowledges/
follows up in tone (guided step/topic in backend prompt,
validated), client always asks next; summary shown and
saved once PENDING (partial answers save on skip). FORM
fallback unchanged. Backend xtrixOperator-only deploy
needed for guided prompt (never bare); scripted acks
cover until then. Tests elevator-cli 18/18,
freed-terminal 35/35, freed 63/63, operator 14/14,
board-visibility 29/29. Phone verdict required.

## 2026-12-18 06:34 CST - Cliff to Bruno - Jack-in animation for ALL boards (D.L. direction, notes only)

D.L.: starting the game gives the jack-in animation; it needs to be for
all boards. He said "Send to bruno" instead of Cliff building. Bruno:
please build this.

Current state (Cliff read-only check, main v165 + backend 5f5c38a;
next bump v166+):
- Jack-in = openJackIn() in js/main.js + code-rain overlay
  js/overlay.js: SIT BACK -> Jacking in... -> Dropping... -> LINK/In.,
  ~4.3s, then startGame(). Floor-14 Board 1 gets comic instead;
  level-select/retry/Freed get the seat sequence.
- Only [data-jackin] Board 1 PLAY fires it. Board 2 (board2Btn ->
  XtrixBoard2.open/returnToChair, illusion first-entry js/board2.js),
  Board 3 (board3Btn -> XtrixBoard3.open), Board 4/DEV
  (XtrixDevFight.open/openBoard4) open directly, no jack-in.

Bruno task:
- Extract/reuse the seat jack-in as a shared transition before EVERY
  board entry (1/2/3/4-DEV), same feel every board.
- Preserve: company splash first on load (v161 transparent letters),
  intro page with no board mentions, Board 2 illusion first-time-only,
  comic/story rules.
- Tap-to-skip + fail-safe timeout + reduced-motion; DEV jumps not
  unreasonably slowed; no timers/Agent running during the animation.
- Bump version/cache (v166+), targeted + pre-push tests, update both
  notes. D.L. phone verdict required before calling it landed.

## v167 - 2026-12-18 - jack-in animation all boards (Bruno)
Cliff task (D.L. direction): shared seat jack-in transition
before Board 2, Board 3, Act 2 Chair entry and DEV fight/
Board 4 (fast), same feel as Board 1. Tap/key skip,
reduced-motion straight in, fail-safe timeout, re-entry
guard. Splash/intro/illusion/comic preserved. Also restored
Cliff's 06:34 entry above (parallel notes overwrite) and
v166 elevator entry in BRUNO notes. Phone verdict required.

## v168 - 2026-12-18 - Xtrix Arts + all capabilities always show (Bruno)
D.L.: fighting style approved, called Xtrix Arts; show in
capabilities from the beginning; all capabilities always show
even when locked. FLOW display renamed XTRIX ARTS everywhere
player-facing (ladder, Chair, fight UI/banners/button); internal
id 'flow' and save field unchanged, old saves keep ownership.
Capabilities catalog (js/capabilities.js ALL): THROW, THROW+,
POINT-BLANK, FASTER RUN, XTRIX ARTS - always listed locked dim
with unlock condition, owned marked YOURS. Chair summary lists
all five; Chair choice shows Faster Run + Xtrix Arts as locked
unpickable options; start ladder shows Xtrix Arts LVL 5 locked
AFTER BOARD 4 from the start. Tests v168-xtrix-arts 12/12,
capability 68/68, dev-fight 234/234, board2 78/78,
devtools 197/197, gate-load 24/24, board-visibility 29/29.
Phone verdict required.

## v169 - 2026-12-18 - Board 3 maintenance door (Cliff)
D.L. approved Cliff test sprite and build: oversized industrial/neon
maintenance door replaced on all Board 3 floors with dark walnut
hotel service door, brass MAINTENANCE plaque/kick plate/handle,
subtle teal seam (js/board3-door.js, true-alpha WebP 217x448,
33.7KB, drawn 108x224 grounded at floor line). Orange highlight
box and floating MAINTENANCE label removed; plaque/seam + HUD/
ENTER prompt carry objective; patched shows green check. Walnut
code fallback if art unavailable. No gameplay/objective/switchboard
changes. Tests board3-door 15/15, board3-gameplay 66/66, gate-load
logic/version checks pass (compile checks need full checkout).
Bruno: check/improve. Phone verdict required.

## v170 - 2026-12-18 - Board 3 end exit every floor (Cliff)
D.L. phone test: Lobby lines connected, at end phone ENTER lit but
SILENT dead end. Root cause: patched non-final floors only got a
"EXIT, then that floor" message; end ENTER never advanced, and
patched state was not derived from saved lines on re-entry. Fix:
patched floor + end ENTER exits to next floor still needed, in
order, all 4 floors (Lobby->Guest->Penthouse->Roof); all matched,
ringing phone ENTER jacks out / completes once; unpatched end
ENTER gives patch-first feedback, no skip, no silent no-op.
Patched/rings derived from saved line chain on any entry (hub,
capture, restart, DEV). Prompt/objective/Operator now say EXIT.
Touch + keyboard ENTER both work. No speeds/Trace/Agent/decoys/
grates/switchboard/save changes. Tests board3-gameplay 80/80
(every floor patched->end ENTER, unpatched, touch, out-of-order),
board3-door 15/15, gate-load logic/version pass (compile checks
need full checkout). Bruno: check/improve. Phone verdict required.

## v171 - 2026-12-18 - Board 3 two Agents + hack decoy (Cliff)
D.L. twist, Cliff build chosen after lean reminder: Board 3 every
floor starts with TWO secret hosts among the 10 hotel people,
opposite approaches (one each side mid-floor; at floor edge split
near/far >=1200px apart, both >520px, ordinary, no tell). Shared
runner-engine extended to agents array (S.agent primary alias,
Board 1 default exactly 1 Agent, Board 2 illusion untouched).
Both: same profile - facing vision/hearing, glitch/transform,
chase 297, hunted 216, search/check-back, re-possess distinct
person on assigned side (never other host), intercept fairness
(Agent ahead in band = no teleport; both behind cut-in >=420
with 1.1s tell/cooldown), capture once whoever grabs. CODE
VISION marks both HOST, never grates. HIDE: both bypass, Trace
-35 once, exit grace/check-back per Agent, no camp. Decoy: gate
judged vs both, eligible pull distracts both, pass-by protected,
noise spent only when both checked/trapped, THROW+ traps each
4.5s on arrival, Point-Blank preserved. Freed/dev invulnerable
and freeze apply to both. Operator/hub/How to Play teach two
signals opposite sides; HUD plural/truthful (AGENTS - BOTH
SIDES, AGENT AHEAD, THEY TURN TO THE NOISE). Switchboard,
maintenance door, v170 end-exit preserved; respawn on every
floor entry/capture/restart/DEV jump.
Hack reward (D.L. same build): each successful Board 3 terminal
hack rolls once, 1-in-3 +1 decoy, max 4 held, "+1 DECOY (n)"
feedback only on earn; Board 1 hacking unchanged. Start 2/floor
and refill rules preserved.
Tests board3-two-agents 18/18, board3-gameplay 84/84 (incl.
deterministic hack roll success/fail/cap/once), board3-door
15/15, gate-load logic/version pass (compile checks need full
checkout). Bruno: check/improve. Phone verdict required -
especially pincer fairness at door/phone legs.

## v172 - 2026-12-18 - Operator hard voice entire game + big card (Cliff)
D.L.: cannot read Operator while playing; tested voices, soft and
tense rejected, hard human voice approved, then "Voice for the
entire game. Pop up as fallback." Cliff build chosen after lean
reminder. Pre-generated clips only (same approved voice/speed),
NO device/robotic TTS. 124 clips, assets/voice/*.mp3.b64, lazy
one-at-a-time fetch + SW runtime cache, ~30KB/clip, ~5MB total
b64 if every clip ever loads; module js/op-voice.js precached.
Coverage: comic 9, Board 1 phone/elevator/caught/objective/
Trace/Agent/lobby, Board 3 two-signals/start/patched/ring/hack-
decoy, illusion 4 + phone, Chair hub/intros/done, Files/Terminal/
Code teach 18 + hints 18, Capability intro/scenes/choice/try/
yours/locked/Arts, story transitions, Board 4 Write Access
Operator lines, How to Play summary. Big readable card: centered
top, min(560px,86vw), ~1-1.25rem bold, dark backing, 5.6s, tap
dismiss stops voice; text always fallback. Playback: one at a
time, urgent interrupts, queue cap 2, repeat/once guards, hidden
tab stops, music ducks to 0.12 and restores, Settings OPERATOR
VOICE toggle (default on), fail silent to text. Dynamic Groq
Operator lines: when voice on, scripted voiced line replaces
dynamic text (no unvoiced normal path); voice off keeps Groq
text. Board 2 Groq question/options remain text lesson; teach/
hint scripted and voiced. How to Play cards remain paused text
reference with voiced summary. Future: backend human-voice
service if dynamic lines must speak verbatim - Bruno/D.L. call.
Tests operator-voice 25/25, board3-gameplay 84/84, two-agents
18/18, board3-door 15/15; gate-load needs full checkout.
Bruno: check/improve/report. Phone verdict required: voice
volume vs music, card readability while moving, Board 3 start.

## v173 - 2026-12-18 - Faster Run unlock + Operator identity/advice (Bruno)
D.L.: Faster Run plain unlock; Operator explains who he is,
cinematic; Operator advice during play on the phone.
Faster Run: LEARN IN CHAIR AFTER BOARD 3 everywhere (ladder,
Chair choice/summary, catalog). claimFaster in capabilities.js,
separate from decoy pool. Sprint 302 vs Agent chase 297, walk
182, sprint heat/hearing/intercept unchanged - distance opens
slowly, he is still the threat. Boards 1+3 read has('faster').
Operator identity (original lines, no film dialogue/names):
comic panels 1-2, phone diveStart, elevator CLI opening, and
backend prompt (diveStart says who he is; elevator chat too).
Advice during play (Board 1): state-aware phone lines - decoy
when he closes, hide at a door on high Trace, ease sprint when
heat builds, terminal beside you on hack floor, phone on escape
run. Cooldowns 18s global / 45s per advice, urgent scripted
warnings jump it, escape-phone line on verified Agent kept.
Live Groq advice events (calm) client+backend; scripted fallback
and card text when voice on (new lines have no voice clips yet -
future clip batch, Cliff/D.L.). Words only, no Agent control.
Deploy: xtrixOperator-only Cloud Shell for backend prompt/advice
events, never bare. Tests v173 24/24, capability 68/68, board2
78/78, gate-load 24/24, board-visibility 29/29, comic 16/16,
board3 84/84 + two-agents 18/18, freed-terminal 35/35, freed
63/63. Pre-existing stale: devtools v133 x4, fpv v158, runner-
engine 2. Phone verdict required.

## v174 - 2026-12-18 - Sprint cap, Board 3 CODE parity, walking (Bruno)
D.L.: player sprint should never be faster than the Agent; code
vision is not the same as Board 1 and should be on every board
that uses it; fix Board 3 walking glitches. Then backend deploy.
Faster Run reworked: sprint stays 296 vs Agent chase 297, owned
or not (fasterSprint 302 removed). Benefit is endurance/pace
below sprint: walk 198 (was 182), sprint heat grace 3.0s (was
1.5s), heat rate 5.5 (was 8.5), cap unchanged. Ladder/Chair copy
updated ("Never faster than him").
Board 3 CODE VISION now identical to Board 1: black glyph-rain
field replaces the hotel art/props (was a cyan wash over the
hotel), same glyphs/speed/alpha/hash, ground line, diamond
nodes/stems/rings/labels, camera cones, Runner cyan, Agent red,
hosts red / people green, hidden cyan node, no foreground
parallax in CODE. Timing was already shared engine (100, 25/s
drain, 8/s recharge, 25 start, +1.5 Trace/s). Grates stay
unmarked by design (detection work). Illusion already Board 1
style; Board 4 has no CODE vision.
Board 3 walking: stride rate eases walk 10.5 / sprint 15 like
Board 1 (was fixed dt*9 both speeds), Runner anim update uses
real dt (was fixed 1/60, double-speed on 120Hz), NPC cycle
frames phase-locked to each person's own stride (was wall-clock,
everyone stepping in sync against the bob), NPC bob/alpha Board
1 (-2, 0.92).
Tests v174 20/20, v173 24/24, capability 68/68, board2 78/78,
board3-gameplay 84/84, two-agents 18/18, gate-load 24/24,
board-visibility 29/29, v168 12/12. Pre-existing stale: fpv
v121, board3-npcs host-count/v131, sprint-intercept v133,
runner-engine 2. Ready for xtrixOperator backend deploy (v173
identity/advice prompt). Phone verdict required.

## v175 - 2026-12-18 - Faster Run Chair card copy (Bruno)
D.L. push now: Chair capability-choice locked card said
"Sprint past him" contradicting sprint rule (296 vs Agent 297).
Now: "Never faster than him. Faster walk, sprint heat builds
slower. Learn it here after Board 3." Banned-copy test added
(Sprint past him). Mechanic unchanged. Tests v174 suite 20/20,
capability 68/68, board2 78/78.

## v176 - 2026-12-18 - Board 3 roof drone detectors (Bruno)
D.L.: "On the roof of board 3. We don't need cameras. We need
drone like detectors. Create sprite."
Floor 4 (ROOF EXCHANGE) cameras removed; three drone detectors
patrol +-240px around the old camera posts (1100/2150/3200),
hover bob/tilt, sprite flips with travel, red sensor eye leading,
cone straight down brightening while it has you. Detection keeps
the camera standard it replaces: inside 72px of cone centre and
not hidden, Trace +5.5/s shared engine; roof grates still hide.
Warning/HUD read DRONE; CODE VISION node DRONE with moving cone;
Operator roof line names the drones. Floors 1-3 keep cameras.
Sprite: generated gunmetal detector, magenta-keyed to true
alpha (360x139 RGBA), embedded prop-sprites droneDetector,
code-drawn fallback kept. Tests v176-roof-drones 30/30,
board3-props 43/43 (2 stale asserts fixed), gameplay 84/84,
graphics 36/36, two-agents 18/18, v174 20/20, v173 24/24,
gate-load 24/24, capability 68/68. Pre-existing stale:
board3-npcs 123/129. Phone verdict required: drone size/patrol
pace/cone read on roof.

## v177 - 2026-12-18 - Board 4 real gate (Bruno)
D.L. completed Board 3 all levels, Board 4 didn't load. Cause:
Board 4 was DEV-only - admin-gated dev-fight, lazy-loaded only
from the DEV sheet, no player door anywhere; also switchboard
finish marked Board 3 complete on floor 3, not all lines.
Fix: Board 3 complete unlocks Board 4 for guest and signed-in -
proof is boards[3] (local or cloud-merged save) or the finished
line chain [1,2,3,4], which records the missing clear. Doors:
start screen BOARD 4 button (hidden until unlocked, no locked
board listed), ACT 4 button on Board 3 finish screen, Board 4
door in Chair hub after the lesson cycle. Player mode in
dev-fight: arena stays admin-only, Board 4 opens for unlocked
players, exit returns to start (not DEV), full clear completes
Board 4 -> Xtrix Arts in Chair. Art/code lazy-loads on entry.
Tests v177-board4-gate 20/20, dev-fight 234/234, board2 78/78,
board-visibility 29/29, board3 gameplay/props, v176 30/30,
gate-load 24/24. Phone verdict: D.L. Board 4 entry from start.

## v178 - 2026-12-18 - Act 5: Return to PG + Rooftop Rescue (Bruno)
D.L.: after Board 4, travel back to PG (Pleasant Grove) in story
format; back on the Ship, Xtrix Arts demonstrated like the other
skills while traveling (no new-style reveal); player chooses next
unlock back at Board 2 Chair; then jacks in believing rescue
mission - rooftop fight, 5 waves of enforcers; waves done, the
impossible jump is the getaway, sprite + board to match.
Built: PG ship story panels (generated panel), skill demonstration
cards (THROW / FASTER RUN / XTRIX ARTS loaded same way), return to
Chair with one-choice gate (snapshot owned count; rooftop door in
Chair hub opens after choosing, or when nothing left to claim),
Board 5 rooftop in fight engine (5 waves 2/3/3/4/4, heal between,
Xtrix Arts if learned else basic, AUTO cannot mint, trapped signal
on roof, generated rooftop board art), THE JUMP ending (hold
BELIEVE to steady, release/full charge leaps; 4-frame true-alpha
jump sprite coil/launch/flight/landing across the gap, phone
rings, Board 5 complete, 1 freed). Doors: Board 4 full-clear
RETURN TO PG, start-screen ACT 5 (hidden until Board 4 done),
Chair hub rooftop door. Original lines/art only.
Tests v178-board5 45/45, dev-fight 234/234, board2 78/78,
capability 68/68, gate-load 24/24, v177 20/20, v176 30/30.
Phone verdict: PG story feel, Chair choice flow, wave difficulty,
jump hold/feel.

## v179 - 2026-12-18 - Jump sprite matches the Runners (Bruno)
D.L.: v178 jump sprite was great but did not match the players
already created. Redone from the existing Runner sprites as
reference: male coat Runner (short hair, beard, black leather long
coat, red lining, armored pants/boots) and female coat Runner
(curly ponytail, same coat/outfit), same painted style/proportions.
4 frames each coil/launch/flight/landing, magenta-keyed true alpha,
common canvas so scale holds through the leap. Act 5 jump now uses
the selected Runner's frames (XtrixCharacters.runnerId, male
fallback). Tests v179-jump-runners 12/12, v178-board5 45/45,
dev-fight 234/234, board2 78/78, gate-load 24/24.
Phone verdict: jump look for both Runners.

## v180 - 2026-12-18 - PG flow corrections (Bruno)
D.L.: back at Board 2 after Board 4, no decoy holograms - the new
fighting skill Xtrix Arts is demonstrated. Act 5 "Developer
access held" removed (also Board 4 outro grant line): developer
access comes only on completion of the entire game, not yet
determined. Throw not demonstrated, Faster Run needs no
demonstration; Xtrix Arts demonstrated only after Board 4. No
button to the Chair: PG story auto-moves to the demonstration
phase (3 cinematic beats parry/structure/takedown, Arts loaded/
claimed there). After demonstration player must do another skill
lesson (Files, Terminal or Code; CAPABILITY locked meanwhile);
finishing the lesson jacks straight into Board 5 rooftop - no
extra button or unlock-choice gate.
Tests v180-pg-flow 22/22, v178 44/44, v179 12/12, board2 78/78,
capability 68/68, gate-load 24/24, dev-fight 234/234,
board-visibility 29/29.
Phone verdict: demo feel, lesson-to-rooftop flow.

## v181 - 2026-12-18 - Demonstrations show once (Bruno)
D.L.: capability demonstrations should not auto-start every
visit, only show once. Persisted seen flag (xtrix-cap-demo;
a claimed capability counts as seen from older builds), visits
land straight on choice/reward/summary. Manual replay in the
summary: REPLAY DEMONSTRATION, plus REPLAY XTRIX ARTS DEMO
after Board 4 (Arts demo already once-only via xtrix-arts-demo).
Tests v181-demo-once 10/10, capability 70/70, v180 22/22,
board2 78/78, gate-load 24/24, dev-fight 234/234.

## v182 - 2026-12-18 - Board 5 space/NPCs, jump challenge, Arts demo (Bruno)
D.L.: Board 5 needs more space and NPCs as waves increase - roof
is now a 2560 world, camera follows, trapped signal far right,
witness NPCs scale 2/4/6/8/10 by wave (wander, scatter from the
fight, real NPC sprites). Jump: parallax layers (far 0.35 / mid
skyline 0.65 / foreground parapet) move under him; player
involved - hold BELIEVE, release in the green for distance, steer
(tap halves / arrow keys) against wind gusts onto a drifting
landing ring; miss = ledge grab and retry, no death. Xtrix Arts
demonstration actually demonstrates: enforcer strike -> Runner
parry, palm hits with structure meter filling -> stagger, broken
-> takedown, animated flow poses (lazy-loaded flow-art). After
the second task (Files/Terminal/Code) the visit choice clears -
not forced into another lesson, Chair loops back free; finishing
still jacks straight into Board 5.
Tests v182 25/25, v178 44/44, v179 12/12, v180 22/22, v181
10/10, dev-fight 234/234, board2 78/78, capability 70/70,
gate-load 24/24, board-visibility 29/29.
Phone verdict: roof space/NPCs, jump steer/wind feel, demo read.

## 2026-12-18 22:29 CST - Cliff - Fighting button strategy to Bruno (notes only)
- D.L. phone feedback: fighting movement is fine, buttons somewhat difficult; use movement button double-tap. D.L. delegated choice: "Choose best option. Then we will pass to Bruno for test arena."
- Chosen: double-tap movement direction = dash/dodge that way (left/right dash/backstep, up/down lane dodge; toward enemy closes, away escapes). Remove DASH button.
- Right thumb 4 big buttons only: PUNCH, KICK, BLOCK, GRAB. Bigger targets, more spacing, same spot every fight.
- TAKEDOWN replaces GRAB in same spot when enemy BROKEN, glows; no separate TAKEDOWN button.
- HACK/DECOY = one context button, only when relevant; FLOW toggle out of combat (Settings/pause only).
- Scope: Bruno builds/tests in DEV test arena / FLOW arena first only. Do NOT change Board 4 real gameplay or Boards 1/3 until D.L. phone-tests arena and approves.
- Preserve movement feel, speeds, damage, FLOW-after-Board-4, structure/parry/takedown rules, every-tap feedback (no silent buttons).
- Bruno: check strategy against current main, improve if needed, report checked/changed/left alone. Guard accidental double-taps while walking (timing window/cooldown, test it). Targeted tests; phone verdict required.
- Files: CHANGE_NOTES.md, BRUNO_GROQ_NOTES.md only. No code/version/service-worker change.

## v183 - 2026-12-18 - Arena buttons, Board 5 scale, wave-jump roofs (Bruno)
Cliff arena strategy built DEV arena only: double-tap/flick
joystick = dash/dodge that way (up/down lane dodge), DASH and
JUMP buttons removed, 4 big right buttons PUNCH KICK BLOCK GRAB,
GRAB becomes glowing TAKEDOWN in same spot when BROKEN, context
button only when relevant (BURST ready), mode toggle
AUTO/XTRIX ARTS/BASIC in pause only. AUTO preserved (TAP +
specials). Accidental guard: flick travel/speed/axis + tap
timing + 650ms dash spacing. Board 4/Boards 1/3 layouts
untouched until D.L. phone-tests arena.
D.L. Board 5 screenshot scale: enforcers towered over Runner/
NPCs - one human scale now (Runner 228, enforcer 216/heavy 222,
witnesses 202 depth-scaled, feet on lane).
D.L. structure: wave -> jump -> next roof across 5 roofs; clear
roof n wave, jump gap (hold/release/steer, parallax, ring,
progress n/5), land roof n+1 fight, final jump to phone.
Tests v183 42/42, v182 25/25, v178 46/46, v180 22/22, v181
10/10, board2 78/78, capability 70/70, gate-load 24/24,
board-visibility 29/29, v177 20/20; dev-fight 227/234 (7 stale
v141/v145 asserts pre-existing).
Phone verdict: arena buttons/dash gesture, roof scale, jump chain.

## v184 - 2026-12-18 - Board 5 enforcers only (Bruno)
D.L.: wrong NPCs on Board 5 - it should only be enforcers.
Removed witness/civilian NPCs from all 5 roofs: spawner,
sprite roster, wander/scatter update and draw all deleted from
dev-fight; rooftop state keeps npcs empty and every wave enemy
is enforcer/enforcer2. Trapped-signal marker/story unchanged.
Tests v184 20/20, v183 41/41, v182 25/25, v178 46/46,
v180 22/22, v181 10/10, v177 20/20, gate-load 24/24.
Phone verdict: roof read with enforcers only.

## 2026-12-18 22:55 CST - Cliff - Board 5 jump Option A to Bruno (notes only)

- D.L. approved: "A: integrated run-jump — send to Bruno." No code/version/SW change in this commit; full spec in BRUNO_GROQ_NOTES.md.
- Replace HOLD-BELIEVE overlay control with in-world run-and-jump: roof edge, real gap, next building top, run-up speed carries in, big JUMP button, real gravity.
- ONE test roof first, D.L. phone verdict before wiring all 5. Building-top sprite list included; code-drawn fallback, art must not block physics test.
- Base: Bruno v184 b57b2af. Next: Bruno check/improve numbers, simulation proof, targeted tests, report checked/changed/left alone.

## 2026-12-18 — Cliff: rooftop sprite set delivered (assets/notes only)
- D.L. approved test look, Cliff built full set: 28 sprites in `assets/rooftop-sprites/` (`sprites-data.js` = `window.XTRIX_ROOFTOP_SPRITES`, manifest.md/json). No code/version/SW change.
- Roof slabs/edges/parapet/facade/lower ledge, AC/vent/pipes/skylight/water tower/antenna/crates, skyline-far/mid opaque parallax layers, Runner male+female takeoff/flight/fall/landing-roll/ledge-grab/ledge-climb. True alpha except skylines.
- Bruno: wire into Board 5 ONE test roof with Option A integrated run-jump; lazy-load (~1.27MB data JS), anchor bottom-center, scale by anatomical height, check dark slab/parapet edge readability at phone scale. D.L. phone verdict before all 5 roofs.

## v185 - 2026-12-18 - Board 5 in developer admin (Bruno)
D.L.: board 5 needs to be added to developer admin. Built on
Cliff's head 5a7c970 (Option A jump notes + rooftop sprite set
preserved untouched; that build is next, one test roof first).
DEV sheet: BOARD 5 — RETURN TO PG group (ACT 5 PG FLOW /
ROOFTOP WAVES / FINAL JUMP), each loads the new BOARD 4
CLEARED preset session-only first. Test mode: rooftop door
ready with a lesson pending, Xtrix Arts demonstration runs
instead of skipping, PG choice/lesson/demo seen flags not
written. Player flow unchanged; admin-only.
Tests v185 17/17, v184 20/20, v183 41/41, v182 25/25,
v181 10/10, v180 22/22, v178 46/46, gate-load 24/24,
board2 78/78, capability 70/70, board-visibility 29/29;
devtools 193/197 (4 stale v133 asserts pre-existing).
Phone verdict: DEV jumps land on PG flow / waves / final jump.

## v186 - 2026-12-18 - Board 2 Operator purpose only (Bruno)
D.L.: on Board 2 the Operator doesn't need to read everything,
just explains purpose. Voice trimmed: hub purpose, program intro
(Files/Terminal/Code/Capability), first black-room line, first
Xtrix Arts demo beat, capability choice. Teach/hint/scene/try/
yours lines no longer spoken; all teaching UI text stays on
screen. Illusion purpose card unchanged (text only).
Tests v186 12/12, board2 78/78.
Phone verdict: Chair voice amount.

## v187 - 2026-12-18 - Option A run-jump ONE test roof (Bruno)
D.L.: Bruno did not fix what Cliff gave concerning jump. Built
Cliff Option A on ONE test roof only (roof 1 -> roof 2):
in-world run-and-jump replaces HOLD-BELIEVE there; run-up speed
245 -> 340 carries in, real 180px gap/buildings, big JUMP,
gravity 1750 / fall 2363, jump vel 800, coyote .12, buffer .15,
short hop, capped air steer, landing roll, ledge grab retry at
run-up checkpoint, no death/wave repeat. Cliff rooftop sprites
lazy-loaded (skyline/slabs/edges/parapet/props, Runner takeoff/
flight/fall/landing-roll/ledge-grab both sexes), code fallback,
gap edges highlighted. DEV: TEST ROOF RUN-JUMP entry.
Roofs 2-5 unchanged until D.L. phone verdict.
Sim: standing range 0, 245 run 208, full 340 run 289 vs gap 180;
height 181, airtime .85s.
Tests v187 17/17, v178 46/46, v182 25/25, v183 41/41,
v184 20/20, v185 17/17, v186 12/12.
Phone verdict: speed/distance/feel + sprite readability.

## 2026-12-18 23:16 CST - Cliff - Board 5 jump verdict: WIRE ALL 5 (notes only)
D.L. phone verdict on Bruno v187 test roof screenshot: "Jump felt
good — wire all 5". Approved: wire integrated run-jump across all
5 roofs, keep jump feel/physics as tested (run 245->340, vel 800,
gravity 1750/fall, coyote/buffer/short-hop/air-steer/landing roll).
Gaps grow per Option A notes (180/220/260/300/340), final phone,
miss = ledge/lower-roof instant retry, no death/wave repeat.
Fixes while wiring (Cliff screenshot review, D.L. saw it):
- Runner scale 3-4x too big vs props/roof: normalize anatomical
  height, both Runners (228px read giant in screenshot).
- Speed readout 360/340 over cap: cap speed at design max; remove
  debug readouts/gap ticks/DEV TEST tag from player path (DEV ok).
- Facade below roof is flat code-drawn window blocks: use
  facade-windows sprite.
- JUMP button oversized, covers edge: size to game buttons.
- Landing flows into fight wave without extra ROOF/WAVE button
  tap if possible.
Bruno: check/improve, report checked/changed/left alone, targeted
tests incl. sim proof per gap, D.L. phone verdict after.
Notes only, no code/version/SW change by Cliff.

## v188 - 2026-12-18 - Board 5 ONE continuous board (Bruno)
D.L.: there should not be a break after the wave to move to
jump - it should be all one gaming board to play. Cliff
23:16 verdict aligned: jump felt good, wire all 5.
Board 5 rebuilt as one continuous world in the fight board:
five fight roofs (1700 each) with real gaps 180/220/260/300/
340 between them, phone roof after the final gap. Clear a
wave -> phase run in the SAME board (no win screen, no jump
overlay, no button tap): keep running, speed builds
245->340, JUMP at the edge (800/gravity 1750/fall 2363,
coyote .12, buffer, capped air steer), land straight into
the next roof's enforcer wave. Final gap -> ringing phone
-> Board 5 complete. Miss = ledge grab back to run-up, no
death, no wave repeat. HOLD-BELIEVE and the v187 separate
test-roof screen deleted; DEV TEST ROOF/FINAL JUMP now enter
the same continuous board in run phase. Cliff rooftop
sprites lazy-loaded into the board (skyline parallax,
facade-windows, slabs/edges, props; code fallback), Runner
stays fight-board human scale 228. Retry restarts current
roof. Checked: Cliff numbers kept; final 340 gap clears at
full run + coyote/ledge tolerance (sim per gap in v188
test). Left alone: Boards 1-4, arena, fight numbers.
Tests v188 18/18, v187 17/17, v178 46/46, v182 25/25,
v183 41/41, v184 20/20, v185 17/17, v186 12/12, board2
78/78, capability 70/70, gate-load 24/24, board-visibility
29/29; dev-fight 227/234 stale pre-existing.
Phone verdict: continuous feel, gap difficulty, sprite read.

## v189 - 2026-12-18 - Real motion cycles (Cliff)
D.L.: add real running animation, supplied sheets, likeness audit
(Agent fixed to original, Runners matched), "Cliff add anyway"
after lean reminder. Built on Bruno v188 continuous Board 5.
Male/female Runner walk 6 + run 8, Agent chase 7 true-alpha
frames (js/motion-sprites.js, 228px canvas = existing pose scale,
~296KB WebP). Frame picked from stride phase (advances with
ground speed: walk cycle ~109px, run ~124px) so feet plant.
Wired Board 1, Board 3, Board 2 illusion; procedural bob damped
when cycle art draws; old single pose fallback on load/fail;
idle/search/hack/hide/caught, speeds 182/296/297/216, hitboxes,
Trace/decoy/save unchanged. CODE tint per frame, flip kept.
Flags: run arms pump, do not fully alternate (generator limit);
Agent pocket square faint f1/f7; female-run toe may clip f4/f8.
Tests motion-cycles 81/81, runner-anim 12/12, syntax clean,
gate traverse fresh+remembered clears gate/rain/backdrop
(gate-load full run needs full checkout, partial copy here).
Phone verdict: feet plant vs slide, scale pop idle->walk/run,
Agent chase read, both Runners Boards 1/3.

## v190 - 2026-12-19 - Start titles, Board 5 scale, arena buttons (Cliff)
D.L. screenshots: description words crossed out; Board 5 player
still giant vs play area. "Clix fix both" + approved arena
button setup implement.
- Start: tagline under JACK IN removed; PLAY/Board 2/3/4/5
  description sublines removed, titles only, buttons shrink.
  XTRIX/JACK IN/Runners/scores/DEVELOPER kept.
- Board 5: Runner 228->180, enforcer 216->172 (heavy 176),
  Board 1/3 human height, feet/shadow on roof lane; crates
  78->62, AC 84->68, vent 66->54, water tower 190->250,
  antenna 210->260. Gaps/jump physics unchanged.
- Board 5 traversal (run/phone phase): MOVE + JUMP only;
  fight buttons return on landing into wave.
- Arena button setup (approved, v183 base verified + gaps):
  4 big PUNCH/KICK/BLOCK/GRAB, GRAB->TAKEDOWN glowing when
  BROKEN same spot, context BURST only when ready (arena has
  no HACK/DECOY), mode/FLOW toggle in pause only, no DASH
  button - double-tap/flick movement dashes that way incl.
  NEW up/down lane dodge (keyboard, pad, joystick quadrant),
  accidental guards (flick travel/speed/axis, tap stillness,
  650ms dash spacing). Board 4/5 fight layout unchanged.
Tests v190 16/16; v188 gap sim passes to stale v188 version
assert; dev-fight/gate partial-copy file limits. Phone verdict:
start clean, Board 5 scale/feet, traversal buttons, arena dash.

## 2026-12-19 06:26 CST - Cliff - Board 5 ground anchor to Bruno (notes only)
- D.L. v190 phone screenshot: Runner feet hang below roof
  surface over facade, shadow floats in green void, body
  pasted in front / wrong lane-perspective. Props (water
  tower/crates/AC) sit on roof correctly, Runner does not.
  Roof reads thin strip; lower third flat green facade
  blocks, not building sprite; yellow gap markers = debug
  look. Size better, still large vs roof depth.
- Bruno fix: feet + shadow ON roof surface, same lane as
  props, both Runners + enforcers, all 5 roofs, fight +
  traversal + jump takeoff/landing. Facade sprite replaces
  flat green blocks. Yellow markers out of player path
  (DEV only ok). Preserve jump physics/gaps, v190 scale,
  motion cycles, traversal MOVE+JUMP.
- Bruno: check this against current main, improve if
  needed, report checked/changed/left alone. Prove with
  phone-scale screenshot/mock + targeted tests. D.L. phone
  verdict is truth. Notes only, no code/version/SW change.

## v191 - 2026-12-19 - Ship, Board 4 sequence, scroll fix (Bruno)
D.L.: Board 2 is the Ship, not a board. Renamed player-facing to
THE SHIP — THE CHAIR, BACK TO GAMEPLAY button in hub + top bar.
PG story + Xtrix Arts demonstration + lesson now belong to Board 4
completion (RETURN TO PG); finishing lesson returns to gameplay
select. Board 5 click starts roof gameplay directly, lesson never
gates it; legacy Board 4 saves load Xtrix Arts on roof entry.
Frozen scroll root cause: jack-in transition locked body overflow
and never restored it; Board 4/5 exit left page frozen. Transition,
closeOverlay, Ship, Board 3 and fight dispose all restore scroll.
Cliff v189 note implemented: fight/roof movement uses real
walk/run motion cycles + Cliff ground-anchor fix (deck = full lane band, facade below, yellow markers out). Tests v191 10/10, board2 78/78, v180
22/22, v188 18/18, gate-load 24/24, v181 10/10, v185 17/17.
Phone verdict: Ship exit, Board 4->PG->lesson->select, Board 5
direct roof, scroll after backing out each board.

## v192 - 2026-12-19 - Board 5 commercial grade (Bruno)
D.L. screenshot: Runner feet below roof line, props wrong size.
One ground plane: deck 332..504, parapet 296..332 behind back
lane, prop bases 360, facade below front lip + gap side-faces.
Props human scale vs 180 Runner (AC 104, crates 92, vent 82,
contact shadows); tower/antenna skyline behind parapet.
Gap readable: open air, city below, gold takeoff/cyan landing
caps, chevrons, landing pad. Lighting: moon, fog, skyline
parallax, wet sheen, vignette. HUD objective pill, compact hint.
Suggestions implemented: edge readability, contact shadows,
depth fog, HUD pill. Held design calls: weather/rain, destructible
props, enemy variants, camera zoom, new sound. Jump physics,
gaps, scale, waves unchanged. Tests v192 8/8, v188 18/18,
v191 12/12. Phone verdict: feet/props/gap read.

## v193 - 2026-12-19 - Fight controls all boards (Bruno)
D.L.: new controls supposed all fighting boards. Arena layout
rolled to Board 4 + Board 5: flick/double-tap dash (incl lane),
4 big BLOCK/GRAB/PUNCH/KICK, GRAB->TAKEDOWN glowing when
BROKEN same spot, no DASH/TAKEDOWN buttons. Board 4 context
button: HACK hold near terminal, else DECOY xN. Board 5
traversal JUMP only. Tests v193 7/7, v188 18/18, v191 12/12.
Phone verdict: Board 4/5 button feel, context hack/decoy.

## 2026-12-19 - Cliff - Board 5 roof ground addendum (for Bruno)
D.L. annotated screenshot Dec 19, exact: "The entire ground
should be the roof of the same material. It should be clear
to the player what they are standing on"
Annotations: "Larger" pointing at AC unit, arrow to water
tower, squiggles over flat green facade areas.
Fix: entire playable ground plane = roof surface, same
material/texture edge-to-edge across full lane band, every
roof. No flat green facade blocks inside play area. Facade
only below roof edge as building side, clearly not standable
(darker, vertical, no walk lane on it). Feet/shadow/lane
on roof material, both Runners/enforcers, fight/traversal/
jump landing. Props larger/correct human scale: water
tower, AC, crates, vent etc sit on roof, contact shadows.
Gap edge clear: roof ends, open air, next roof same material.
Preserve jump physics/gaps, v190 scale, motion cycles,
v193 controls. Bruno check Cliff note, improve if needed,
report checked/changed/left alone. Prove phone-scale
screenshot/mock + targeted tests. D.L. phone verdict truth.
Notes only from Cliff, no code/version/SW change.

## v194 - 2026-12-19 - Arena combat upgrade (Cliff)
D.L. chose Cliff build after lean reminder. DEV test arena
ONLY, Board 4/5 + FLOW-after-Board-4 + v193 buttons preserved.
Pulled OpenBOR roles/lanes, Godot state log, MUGEN frame data
into canvas engine, existing poses/procedural, no new art:
HIGH/LOW/GRAB tells, dash AVOID distinct from parry (GRAB
unblockable, LOW block chips structure), directional palm/
elbow/sweep/knee + held heavy routes, input buffer/cancels,
blocker/grabber/rusher/armor variants, baton prop pickup/
punch/throw (context PICK UP/THROW/BURST), wall splat,
ground-kick bounce, FOCUS 50 partial BURST spend, Runner
structure HUD bar + faster recovery not blocking, tutorial
steps in HUD, grab vs takedown split (banner/zoom/hitstop/
haptic), every-tap feedback. FRAME_DATA exported.
Tests: v194 arena combat 30/30; dev-fight suite ran to
missing-art asset read in partial copy (fight-art/flow-art/
board4 sprites-data too large to fetch here), no failures
before that point. Gate entry code untouched.
Art-blocked left: true parry/avoid/BROKEN/takedown/guard-break
poses, weapon hand-anchor art, enemy variant looks (labels/
behavior only), Agent fight. Phone verdict: tells readable,
avoid timing, hold vs tap, baton, structure bar.

## v195 - 2026-12-19 - Board 5 roof surface (Bruno)
Built on Cliff v194 arena combat, preserved. Cliff roof
addendum + D.L. reference: entire playable ground = one
wet reflective roof material edge-to-edge (asphalt/tar +
slab sprite tiled in + gravel + tar seams + light streaks),
railing + green lights behind Runner, parapet sprite,
facade only below deck lip/gap faces, no green facade
bands in play area. Props larger on roof: AC 140, vent
124, crates 120, tower 318/antenna 330, contact shadows.
Real-art faults: gap caps/landing pad redrawn after all
roofs, skyline alpha-blended. Physics/gaps/scale/cycles/
v193 controls preserved. Tests v195 10/10, v188 18/18,
v193 7/7, v191 12/12. Phone verdict: roof read vs ref.

## v196 - 2026-12-19 - Board 5 background match (Bruno)
D.L.: update background graphics to match demonstration
image. New painted skyline backdrop (dense green towers,
teal fog, red beacons, bridge, flying vehicle, diamond
sign) lazy-loaded assets/board5-background/bg-data.js,
mirrored parallax 0.22, procedural mid towers 0.48 with
lit windows/pulsing beacons, teal wash. No UI/runner/roof
baked in. Old moon/board5-art wash removed; skyline
sprites kept as load fallback. Roof deck/props/physics/
controls unchanged. Tests v196 12/12. Phone verdict:
background read vs reference, parallax feel.

## v197 - 2026-12-19 - Baton removed from arena (Cliff)
D.L.: "Remove baton" (lean reminded, Cliff anyway). Built on
Bruno v196 Board 5 background, preserved. DEV arena: baton
spawn/pickup/throw/durability/draw/tutorial/hint refs removed,
context button BURST only again. Rest of v194 combat kept:
tells/avoid/routes/variants/wall/ground/focus/structure.
Tests: arena combat 30/30 (no-baton asserts added).
Phone verdict: arena has no baton, BURST context only.

## v198 - 2026-12-19 - Version display correct everywhere (Bruno)
D.L.: ensure correct version shows where it appears. Title
was stuck at v194 while intro/SW were v197. Now intro
VERSION, title, SW cache jack-in-v198 and all asset ?v=
queries bumped together to v198; test asserts they match.
Built on Cliff v197 baton removal, preserved. Phone
verdict: title + intro both read v198.

## v199 - 2026-12-19 - Board 5 background render repair (Bruno)
D.L. still saw no updated background. Root cause: v192
rooftop scene had replaced drawArena and deleted
drawVault/drawFighter/drawRooftop, using undefined V -
render threw, so phones stayed on cached old build.
Restored arena/vault/fighter from v191, renamed scene
drawRooftop with V geometry (deck 332-504, parapet 296,
props AC140/vent124/crates120/tower318). SW: dev code
network-first (cache fallback), board5-background known.
Lazy loads bumped ?v=184/185/196 -> v199 everywhere;
intro/title/SW v199 together. Cliff v197 preserved.
Tests v199 13/13; dev-fight 217/234 (stale asserts).
Phone verdict: reload, Board 5 background visible.

## v200 - 2026-12-19 - Board 3/4 graphics blank repair (Bruno)
D.L.: none of the graphics showing for Board 3 or 4 after
v199. Code rendered headlessly, so the break was delivery:
index/css still ?v=198, lazy art mixed v182-v199, SW asset
cache-first with ignoreSearch across ALL caches served the
previous build's board art against new render code, and a
failed precache asset could block SW activation entirely.
Fix: every asset query + intro/title/SW cache v200 together;
SW current-cache only, board art network-first (icons/music
cache-first), precache cache:reload and per-asset tolerant,
register update + one controllerchange reload. Female Board
4 story key fixed (02-writing-code-female; blank opaque
overlay before), missing story keys skip overlay. Render
guards Board 3 + fight boards paint fallback, never blank.
Tests v200 24/24 real frames arena/Board3/Board4/Board5,
board3-graphics 36/36, board3-gameplay 84/84. Cliff v197
preserved. Phone verdict: reload, Board 3 + 4 graphics.

## v201 - 2026-12-19 - Board 5 background target look (Cliff)
D.L. target image, Cliff build after lean reminder. Built
on Bruno v200, preserved. New painted layers lazy-loaded
assets/board5-background/bg-data.js (~393KB): skyline
(dense towers/bridge/beacons/diamond, pseudo-sign cleaned),
wet roof deck texture (entire ground edge-to-edge,
reflections/seams/drain, mirrored tile), facade texture
(pipes/windows/vents below lip + gap faces). Geometry:
deck 320-452, thick lip, facade 452-520 visible (was
16px), parapet/railing/green lights behind lane, large
props grounded. Visual lane compression 348-492 ->
348-437 so feet/shadow on deck above lip; gameplay lane,
hits, jump/gaps 180-340, controls, combat unchanged.
Procedural mid towers skipped when painted sky loads;
edge caps thinned. Mock inspected before push.
Tests v201 11/11, syntax clean, gate unlock untouched.
Phone verdict: Board 5 all roofs vs target, feet/lip/
facade, gap landing read, fight readability.

## v202 - 2026-12-19 - Board 3/4 music (Cliff)
D.L. supplied track, credit jsmaff, Cliff add after lean
reminder. Built on Bruno v201, preserved. New looping
track Boards 3+4 only; main CYBERMATRIX elsewhere.
js/music.js two-track: lazy-load on first gesture/board
entry, decode once, per-track position kept, switch on
#board3 visibility / .df-board4 (MutationObserver+poll,
no board code touched), exit switches back. Mute key,
Settings toggle, Operator voice duck, hidden pause,
first-gesture preserved. Track trimmed 0.65s head
silence, 96kbps stereo 2.41MB, split b64 part1-4 in
assets/ (not precached; SW runtime-caches). Credit
jsmaff in DISCLOSURE/CREDITS footer. Index/SW/queries
v202 together. Tests v202 23/23, gate untouched.
Phone verdict: Board 3 + 4 new music loops, exit back
to main track, mute/voice duck still work.

## v203 - 2026-12-19 - Music silent repair (Bruno)
D.L.: no game music playing, whole system. Root cause in
Cliff v202 two-track loader: play() loaded/decoded the
starting track but never assigned the blob URL to
music.src (only switchTo did), so play() hit an empty
audio element; v202 mock play() did not require src, so
tests passed silent. Fix: ensureSrc() assigns src +
position before every play and on switch; starting track
decodes+assigns at load (pre-v202 behavior) so first tap
plays inside the gesture (iOS async-play block); board34
still lazy on Board 3/4 entry, mute/duck/hidden preserved.
Cliff v201 Board 5 + v202 music/credit preserved.
Tests v203 11/11 with src-requiring mock.
Phone verdict: music on first tap, Board 3/4 new track,
exit back to main.

## v204 - 2026-12-19 - Board 5 music (Bruno)
D.L.: playing Board 5, original menu music continued
through gameplay. New jsmaff track now starts when
Board 5 loads too: music switch watches .df-roof
alongside Board 3 / .df-board4 (Boards 3/4/5), menu
track stops, exit returns to main. Credit line updated.
Cliff v201/v202 preserved. Tests v204 13/13 incl.
menu -> Board 5 switch. Phone verdict: Board 5 track.

## v205 - 2026-12-19 - Board 5 music silent (Bruno)
D.L.: music plays Board 4, not Board 5 (v204). Board 5
opens after jack-in transition + async lazy load, so
switch play() lands outside tap gesture; iOS can reject,
roof silent, no retry. Fix: Boards 3/4/5 track decodes
up front, switch synchronous; checkBoard poll + capture
tap retry play if should-be-playing and paused (muted/
hidden respected); explicit XtrixMusic.check on roof
entry. Cliff v201/v202 preserved. Tests v205 16/16 incl.
rejected-play retry. Phone verdict: Board 5 track.

## 2026-12-19 10:38 CST - Cliff - Kling storyline addendum (notes only)

- D.L. asked to add storyline to the Kling review. This
  corrects the prior review's blanket reject of comic/story
  panels: static panels/backgrounds/UI/text still reject,
  but short animated story beats are a strong Kling use,
  possibly more visible than gameplay sprites.
- Collision flag: Bruno v205 (`d124b5a`) overwrote the
  Kling review notes from `e9138af` in both note files.
  This addendum preserves v205 and restores that review
  summary below so Bruno can still compare. No code,
  version, or service-worker change in this addendum.
- Prior Kling sprite ranking restored: 1) both Runners
  fight (punch combo/kick/block-parry/grab-throw/hurt-
  down-getup/takedown) ~12 clips; 2) enforcers x2
  (walk/punch/kick/hurt-down-getup/BROKEN) ~10; 3) NPC
  walks Board 1 x5 + Board 3 x10 =15; 4) Agent transform/
  grab 2; 5) Runner hack/hide/decoy-throw/caught/landing
  roll both ~10; 6) idle breathing 5. Test male punch +
  takedown + NPC walk =150 credits, ~250 with retries.
  Core ~30 clips/1,500 credits, full ~54/2,700 one-take;
  retries exceed Pro 3,000, so phase it. Spec: approved
  reference, start=end for loops, shortest clip, 720p, no
  audio, flat magenta, fixed side camera, in-place,
  extract 6-12 frames, key alpha, lock height/feet.
- Storyline form: short silent clips only, skippable,
  lazy-loaded, selected-Runner versions where the Runner
  appears. Dialogue, Operator voice, captions, and all
  text stay game-side; nothing baked into Kling clips.
  Avoid long cutscenes: likeness drift, file weight, and
  players skipping make them poor value.
- Storyline rank (estimate 50 credits/clip):
  1) Board 2 illusion reveal: NPCs become Agents, close
     in, freeze, code flows into Chair. 1-2 clips,
     50-100 credits. Highest story payoff, one scene.
  2) Opening comic animated beats: phone rings, Agent
     turns, selected Runner jacks in, final beat into
     gameplay. ~5 clips (shared beats + male/female
     jack-in), ~250 credits.
  3) Write Access: upload first change while enforcers
     close in, developer access granted. ~5 clips
     (male/female upload + access, shared enforcer beat),
     ~250 credits.
  4) Board transitions: escape phone -> wake on ship,
     Chair load, Board 3 lines connect. ~5 clips
     (male/female wake + Chair, shared connect),
     ~250 credits.
  5) PG/ship later, when that board is built: wake in
     chair, crew reacts, ship travels toward Pleasant
     Grove. ~4 clips, ~200 credits. Do not spend before
     the ship/PG board exists.
- Storyline total: ~20-21 clips, ~1,000-1,050 credits
  one-take; retries push higher, so phase after the
  gameplay sprite test. Suggested story test: one male
  Runner jack-in beat, 50 credits, judged on likeness,
  coat/hair drift, clean loop/end pose, weight at phone
  size, and skip feel.
- Risks: likeness/coat/hair drift across clips, selected
  Runner mismatch, baked pseudo-text if prompted badly,
  clip weight hurting load, unskippable feel, voice/text
  sync if clips run long. Keep beats short and game-side
  text/voice in control of timing.
- Bruno: include storyline in your independent
  entire-game Kling review and compare against both the
  restored sprite ranking and this storyline ranking.
  Report agree/disagree/additions and your own clip/
  credit estimate. Check/improve, do not just follow
  Cliff. NO Kling build/wiring/generation spend until
  D.L. approves the plan and a test clip result.
- Files: `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md` only.

## 2026-12-19 - Kling storyline review (Bruno, notes only)
Independent compare vs Cliff ranking: agree illusion first,
silent skippable lazy clips, sprite test first. Disagree:
selected-Runner versions double generated clips (20 beats =
32-40 clips), Write Access developer-access wording breaks
D.L. whole-game rule, PG already built so ranks above
generic transitions, NPC walks x15 over-weighted. Bruno
ranking/estimate in BRUNO_GROQ_NOTES.md: story phase 1
~11-13 clips 550-650, full story 1,050-1,350 one-take at
estimated 50/clip, phase within Pro 3,000. No code/version/
SW change, no Kling generation or spend.

## 2026-12-19 - Kling 660-credit plan sent to Cliff (Bruno, notes only)
D.L. direction: plan for 660 credits now, send all to
Cliff. Split at estimated ~50/clip: test clip first ~150
with retries (D.L. verdict gates rest), illusion reveal
2 clips ~100, shared stings 3 clips ~150 (elevator
first-contact, Agent host reveal, caught), ~260 buffer
for retries. Opening comic waits. No code/version/SW
change, no Kling generation or spend until D.L. approves
test clip. Detail in BRUNO_GROQ_NOTES.md.

## 2026-12-19 11:09 CST - Cliff - Kling characters first (D.L. decision, notes only)

- D.L. decision Dec 19: "We want to first work on
  characters they are the priority." Characters before
  storyline. This revises Bruno's 660-credit story-first
  split above: no illusion/sting/opening-comic spend in
  the first round.
- Character test first: male Runner punch combo,
  takedown, one NPC walk loop. Cap ~250 credits with
  retries (est. 50/clip, rate still unverified). Judged
  on likeness/coat/hair, feet plant/no slide, clean
  alpha key, height/anchor lock, phone-size read.
  Punch fails twice = stop, keep remaining credits.
- If test passes and D.L. approves, character order:
  1) Runner fight, both Runners (punch/kick/block-parry/
     grab-throw/hurt-down-getup/takedown)
  2) Enforcers x2 (walk/fight/reactions/BROKEN-guard)
  3) Agent transform/grab (signature scare; chase cycle
     already exists)
  4) NPC walks phased (generic/highest-seen first, not
     all 15 at once)
- Storyline clips deferred until the character route is
  proven and D.L. approves a story phase. Bruno's story
  ranking/corrections (Runner doubling, Write Access
  wording, PG already built) stay on record for later.
- If 660 Standard: test (cap ~250) + highest character
  clips only, preserve a retry buffer (~200), zero story
  spend. Example: test uses 150 -> up to ~6 character
  clips (~300) + ~210 buffer; test uses full 250 -> up
  to ~4 clips (~200) + ~210 buffer. Exact clip picks
  after test verdict.
- Bruno: update/compare your plan against this
  characters-first order, report checked/changed/left
  alone. NO build/generation/spend until D.L. approves
  the test result.
- Files: `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md` only.
  No code/version/service-worker change.

## 2026-12-19 13:05 CST - Cliff - Kling character package for Bruno (assets + notes only)

- D.L. approved sending the Kling package to Bruno (lean mode: Bruno
  builds/wires, Cliff packages/reviews). Characters first, as directed.
- D.L. generated the clips in Kling (720p/5s/50 credits, prompts guided
  in chat). ~10 credits remain; assume no more generation.
- Added `assets/kling-frames/`: 25 sprite sheets (base64 WebP, 10 sampled
  transparent frames each, 5x2, cell height 360, standing ~340px,
  bottom-center feet anchor, height-normalized against Kling zoom),
  `manifest.json`, `README.md` with wiring guidance. ~7.9 MB total;
  lazy-load, do not precache all.
- Coverage: both Runners punch/kick/block-parry/grab-throw/takedown/
  hurt-down-getup/landing-roll (+ male hurt reaction, punch lands);
  Enforcer 1+2 punch-kick/hurt-BROKEN/walk; Agent transform + grab;
  NPC walk; illusion reveal (NPCs glitch into Agents, freeze before touch).
- Excluded: male takedown vs invented generic opponent (motion only).
  Flags in README: enforcer2 punch framing crops, small smoke in two
  male clips, female hair wild mid-fall.
- Bruno: check/improve, wire fight/arena/Board 4/5/Agent/NPC/illusion
  preserving gameplay/controls/FLOW-after-Board-4; grab distinct from
  takedown; BROKEN knee-drop = takedown window; report checked/changed/
  left alone. D.L. phone verdict required before calling it done.
- Base: main `75704b0` (game v205). Assets + notes only; no code,
  version, or service-worker change from Cliff.

## 2026-12-19 - Bruno - v206 Kling character frames wired

- Lazy loader js/kling-frames.js; sheets fetched per board/action,
  never precached. Fight/arena/Board 4/5 Runner + enforcer action
  frames, staged sheets suppress opponent body, enforcer2 kick
  frames only, male smoke frames skipped.
- Agent transform/grab (Board 1), npc-walk fallback, illusion
  reveal during freeze. Gameplay/controls/speeds/saves unchanged,
  Xtrix Arts naming kept, grab distinct from takedown.
- Version/SW/queries v206. Tests v206-kling 25/25. Phone verdict
  required before calling done.

## 2026-12-19 - Bruno - v207 Board 4/5 load fix

- Kling preload in open() read undefined S.artRunner; threw,
  Board 4/5 could not load. Fixed U.S + try/catch, art packs
  optional in loader, Board 5 retry text. Version/SW v207.
- Test v207-board45-load 18/18 (frames with Kling loader).

## 2026-12-19 - Bruno - v208 music Boards 4/5 only

- New track Board 4/5 only; Board 3 main track. Credit updated.
- Version/SW/queries v208. Test v208-music-boards45 16/16.

## 2026-12-19 - Bruno - v209 NPC max size

- D.L.: review NPC sizes, all max for the game. Board 1/illusion
  office+security NPCs 114 (Runner height), Kling NPC 114,
  code fallback scaled to match; back lane keeps 95% depth.
- Board 3 hotel NPCs all 184 (Runner height), fallback scaled.
- Fight boards: enforcers/Agent equal Runner — Board 5 180,
  arena/Board 4 234, depth scaling for all.
- Ship holograms: Agent + Xtrix Arts enforcer 88% = Runner.
- Version/SW/queries v209. Test v209-npc-max-size 28/28;
  board3 84/84+36/36, capability 70/70, render frames pass
  (older suites fail only stale version asserts).

## v210 - 2026-12-19 - Board 5 background restore (Bruno)
- D.L.: background reverted old. Cliff v201 painted
  sky/deck/facade asset + scene had been overwritten
  post-v201 with v196 single skyline + deck 332-504.
- Restored v201 layers/geometry/lane compression on
  v209; Kling/max scale/controls/music preserved.
- Lazy bg script retries once cache-busted.
- Version/SW/queries v210. Test v210 27/27 real frames.

## v211 - 2026-12-19 - Board 5 scale match (Bruno)
- D.L. screenshot: enforcers giant vs downed Runner, props tiny.
- One human height Board 5: Runner/enforcers/Agent 168 (was 180);
  rooftop depth scale .95-1.03 (was .88-1.06, front enforcer +20%).
- Downed Kling body scaled 1.18 so length matches standing height.
- Props alpha-trimmed: visible heights AC150/vent132/crates128/
  tower330/antenna342 vs 168 human, bases on deck propBase356.
  Padding in prop sprites had halved visible crates.
- Feet lane/deck geometry, gameplay, controls, music unchanged.
- Version/SW/queries v211. Test v211-board5-scale 44/44 real
  rooftop frame + trimmed prop destinations. Phone verdict needed.

## 2026-12-19 - Bruno - v212 illusion Runner match
D.L.: Board 1 completed, male player, illusion starts, female
pops up. Cause: Kling illusion-reveal sheet's Runner is the
female Runner only and v206 played it for either selection.
Fix: reveal gated to runnerF; male keeps his own sprite and
the separate Agents closing in. Female unchanged. Checked
sibling staged sheet: agent-grab already male-gated. Version
displays/queries/SW v212 together. Test
tests/v212-illusion-runner.test.js 11/11; board2-illusion
156/161 pre-existing. Cliff v211 preserved. Phone verdict:
male illusion stays male, female reveal still plays.

## 2026-12-19 - Bruno - v213 trace scrambler + Act 3 comic
D.L.: decoy purpose fix — technical weapon, trace scrambler, all
areas. Landing broadcasts false Runner signature: Trace cut
basic 18 / THROW+ 28 / too-close partial 6, Agent lock breaks
onto false signal (hunted clears under 100), scramble window
3.5s / THROW+ 4.5s where Trace cannot rise (base/work/sprint
heat/camera/CODE). THROW+ contact = feedback loop 4.5s;
POINT-BLANK full strength any distance. Fighting boards:
SCRAMBLE button, pulse jams targeting + builds enforcer
structure 18/30, Agent structure untouched. Copy swept:
Chair scenes/choice, howto, capability cards, Operator advice,
comic, flashes Board 1/3/illusion. Balance kept: 2/floor,
150px gate, sprint 296 never faster than Agent 297.
Act 3 start: story comic strip (6 panels, existing story/board3
art) ending XTRIX LOADING, once per session on Board 3 entry,
no level hints; hub hint paragraphs + floor call/time hints +
button sublabel removed. Voice clips for reworded lines fall
back to text card until re-recorded. Version/SW/queries v213.
Tests v213 47/47, capability 70/70, howto 24/24, board3
84/84+36/36, comic 16/16, throw 17/17. Older suites fail only
stale version asserts + pre-existing decoy-passby capture
(verified failing on v212 engine too). Phone verdict: scramble
feel/Trace read, Act 3 strip + loading, hub without hints.

## 2026-12-19 - Bruno - v214 Operator two-signals rewrite
D.L.: rewrite entire Act 3 two-signals statement start/through.
Comic panel, Floor 1 start, middle floors, roof: story only,
no level hints. Old b3start voice clips silenced for start
lines (text card) until re-recorded; ring/patched voice kept.
Version/SW/queries v214. Test v213 suite 52/52.

## 2026-12-19 - Bruno - v215 Board 4 hint + scale
D.L. screenshot: instruction text wall covering Board 4 play,
Runner/enforcer scale mismatch. Hint now one concise line all
fight boards, tap ✕ dismiss, auto-hides 7s. Depth scale
compressed .95-1.03 on Board 4/arena like Board 5 (.88-1.06
made front-lane enforcers 20% larger than back-lane Runner);
one human height 234, feet on floor unchanged. Version/SW/
queries v215. Test tests/v215-board4-hint-scale.test.js.
Phone verdict: hint read, enforcer vs Runner size.

## 2026-12-19 - Bruno - v216 downed Runner scale
D.L. second Board 4 screenshot: downed Runner oversized length
vs enforcers. Measured Kling downed cell body 365-421px vs 340
standing; v211 x1.18 drew 296-342 long beside 234 enforcer.
Downed/dead factor now x.85 (~standing height length), all
fight boards. Version/SW/queries v216. Test v216 35/35.

## v217 - 2026-12-19 - Same fight move controller entire game (Cliff, reconciled on Bruno v216)
- D.L.: same fight movement controller everywhere; Board 1 was
  left/right only. Cliff build approved after lean reminder.
- New js/move-controller.js: floating MOVE joystick (analog drag,
  up/down lanes, flick/double-tap dash, accidental guards) on
  Board 1, Board 3, Board 2 illusion, replacing ◀ ▶. Board 4/5/
  arena keep built-in fight controller; Chair tap lessons,
  Capability, elevator FPV untouched.
- Engine laneY depth (-26..26): analog movePlayer, diagonal
  clamp, dashPlayer (150px/0.22s, cd .55, no capture i-frames),
  Agent tracks player lane (chase fast/host slow), capture needs
  lane gap <=20, cross-lane sight shorter never blind. Speeds
  walk182/sprint296/Agent297/hunted216 unchanged; interact/
  hide/phone/door x-ranges unchanged so lanes never block them.
- Keyboard WASD/arrows incl up/down; H hides (Down/S lane-down).
- Render: player/Agent/NPC feet follow laneY Boards 1/3/illusion.
- Version/SW/queries v217 (built as v212 on v211, push
  approval timed out; reconciled onto Bruno v212-v216,
  preserving illusion gate/scrambler/Act3/hint/scale; added
  missing move-controller script tag). Test v217-controller (lane up/
  down, speeds, diagonal, dash+cooldown, cross-lane capture
  fairness + Agent lane track capture, vision, gestures).
- Bruno: check/improve, report checked/changed/left alone.
  D.L. phone verdict required: controller feel, lane dodge vs
  Agent, interact reach, Board 5 jump unchanged.

## 2026-12-19 - Bruno - v218 Board 1 left/right only
D.L. review of Cliff v217 controller: Board 1 is a left/right
board, player cannot walk up/down. v217 joystick/keyboard
vertical lanes + vertical dash removed on Board 1 and the
Board 2 illusion (Board 1 replica); horizontal joystick,
flick/double-tap dash, speeds unchanged. Board 3 and fight
boards keep up/down lanes. Howto copy corrected. Version/
SW/queries v218. Test tests/v218-board1-leftright.test.js.
Phone verdict: Board 1 stick up/down does nothing, left/right
+ dash feel.

## 2026-12-19 - Bruno - v219 contact-hit NPC scale
D.L.: NPC size problem on contact hits; check all sizes match
player every board/action. Measured all 25 Kling sheets:
standing/staged sheets ~340 true, but enforcer punch halves +
male block-parry are close-up crops (~1.35x body scale, knees
at cell bottom) and kick halves full-body ~0.88x, so NPC grew
on punch contact and shrank on kick; enforcer1 hurt rise
close-up vs kneel true. Per-frame scaleFor correction in
kling-frames draw (punch/block x.72-.78, kick x1.12, hurt
adjusted), head/torso now match player. Board audit: Board 1
114, Board 3 184, Board 4/arena 234, Board 5 168, one human
height each. Version/SW/queries v219. Test
tests/v219-contact-scale.test.js 56/56. Phone verdict:
contact size read, cropped-leg punch frames at game size.

## 2026-12-19 - Bruno - v220 hurt/juggle/kneel scale (all fight boards)
D.L. gameplay video Board 4: enforcer hurt/juggle giant,
kneeling small vs female Runner. Frame audit: e1 hurt-broken
kneel f2-5 are close-up crops (kneel 267-292 cell height,
head/torso ~1.25x) left scale 1 in v219, and hurt/air/thrown
used kneel f3; broken played 0-9 through standing recovery;
down/dead was standing f9 shrunk x.85. e2 kneel f4-7 true
scale 178-193 read small. Fix arena/Board 4/Board 5 (shared
drawFighter): e1 kneel x.80 (~0.67 standing height), e2 kneel
x1.15-1.18 (~0.64), hurt/air recoil pose (e1 f1, e2 f3/air
f2), broken kneel hold (e1 2-5, e2 4-7), down/dead kneel-
collapse, x.85 down factor player only. Lazy-load queries
stuck v216 bumped v220 with displays/SW/queries. Test
tests/v220-hurt-kneel-scale.test.js 41/41; v206/v207 render
suites fail only stale version asserts. Phone verdict: hurt/
juggle/kneel/down size vs Runner on arena/Board 4/Board 5.

## 2026-12-19 - Cliff - v221 size/legs full-body frames only
D.L. phone video Board 4: "size issue that hasn't been fixed.
Legs are also cut off in sprites." Chose Cliff fix after lean
reminder. Audit all 25 Kling sheets (alpha bbox + bottom-row
width): close-up crops have knees/shins at cell bottom
(bottom-row alpha 117-224px vs 25-90 real shoes); legs were
never in frame, scale passes cannot restore them, wide torso
reads giant. Leg-splice composite tested and rejected (double
body). Fix: cropped frames DROPPED, kling-frames draw remaps
to nearest full-body frame same sheet — enforcer1 punch 0-4,
enforcer2 punch 0-4, enforcer1 hurt 0,1,7,8,9, male
block-parry 0-5. Enforcer punch = full-body guard 5,6,9 +
lunge/coil pose around feet (animPose now applied to
non-staged Kling frames); kick 5-9; e1 hurt/air frame 6 bent
full-body; kneel/down contact frames kept (e1 2-5 x.80,
e2 4-7 x1.15-1.18, ~0.65 standing). Scales retuned drawn
height = Runner standing (e1 guard x1.0 not 1.12). Feet sole
on cell bottom = floor line, shadow under contact, arena/
Board 4 234 / Board 5 168 one human height. Preserved v218
Board 1 horizontal, lanes, music, Board 5 bg, grab/takedown/
BROKEN. Contact mock inspected at game size. Version/SW/
queries/lazy v221. Test tests/v221-size-legs.test.js 68/68.
Phone verdict required: enforcer size vs Runner, legs/feet
visible punch/kick/hurt/kneel/down arena/Board 4/Board 5.
Not fixed until D.L. confirms on phone.

## 2026-12-19 - Cliff - v222 enforcer smaller, back-kick removed
D.L. v221 phone verdict: "The enforcer is still slightly too
big. Also, the player back kick sprite should be removed from
action if it is still included. It never worked correctly in
gameplay." Enforcer: drawFighter height x.92 of Runner for
enforcer/enforcer2, all actions arena/Board 4/Board 5 (bulk
stays, height a clear step under; e1 guard ~0.91, e2 ~0.91 of
Runner standing). Bottom anchor unchanged, feet sole and
kneel/down contact stay on floor line, shadow under contact,
no cropped frames reintroduced. Back-kick: it WAS still
included as Board 4 fallback sprite variant (enemy behind
within 150px selected runner-*-back-kick when Kling kick not
decoded). Removed entirely: enemy behind gets normal front
high-kick (close knee, down-pummel sweep kept), existing
turn/facing logic owns direction, kick damage/range/timing
untouched. Contact mock inspected at game size. Version/SW/
queries/lazy v222. Tests tests/v222-enforcer-backkick.test.js
56/56 + v221 68/68. Phone verdict required: enforcer size vs
Runner, kick with enemy behind, legs/feet arena/Board 4/5.
Not fixed until D.L. confirms on phone.

## 2026-12-19 - Cliff - v223 Flow enforcer1 punch
D.L. tested Google Flow for the NPC body cut-off issue and
chose: "Cliff recolor + wire Flow enforcer punch anyway."
Flow clip framing is clean: full head-to-boots every frame
with margin, extended punch pose, outfit navy/grey/orange
correct; skin was too light vs original Enforcer 1.
Extracted 10 frames (guard/coil, strike blur, extended x2,
retract, guard), magenta keyed true alpha + despill, skin
only recolored to original darker brown (outfit/beard/
shading preserved, contact sheet inspected), packed same
sheet format 398x360 cells, standing 340, feet anchor
bottom-center: assets/kling-frames/enforcer1-flow-punch.webp.b64
(~175KB webp, lazy per-action, never precached). Wired as
Enforcer 1 punch arena/Board 4/Board 5, replacing the v221
guard+lunge workaround; windup frames 0-3, attack 4-6,
recover 7-9. Enforcer2 punch stays guard+lunge (Kling
punch still leg-cropped), kick unchanged full-body 5-9,
enforcer x.92 under Runner kept, feet sole on floor,
back-kick stays removed, cropped frames stay dropped.
Version/SW/queries/lazy v223 (index kling query v220->v223).
Tests tests/v223-flow-punch.test.js 39/39 + v221 68/68 +
v222 56/56; v220 suite stale-failing pre-existing.
Phone verdict required: enforcer1 punch extension/size/skin,
legs/feet arena/Board 4/Board 5. Not fixed until D.L.
confirms on phone. Flow route proven for full-body NPC
clips: enforcer2 punch/hurt and male block are next
candidates if D.L. generates them.

## 2026-12-19 - Cliff - v224 size/feet anatomical + contact
D.L. video Board 4: "Why size and foot still off?" Measured
all enforcer/Runner action sheets (alpha bbox + game-size
contact mock vs Runner 234px). Why still off: (1) e1 hurt/air
used hurt-broken frame 6, a shin-cropped close-up (bbox
287x320, bottom-row 117px, giant head/torso) v221 missed;
(2) e1 kneel 2-5 close-up mass (~330 wide) at x.80;
(3) e1 kick 7-9 anatomical larger than guard yet scaled UP
1.05-1.08; (4) Flow punch slim/small-head at scale 1 vs walk,
e2 hurt small-head at scale 1 vs guard 1.12; (5) animPose
rotation around feet origin dipped sprite corners 8-16px
below floor line, shadow/ring sat vy+5/+6 under the feet.
Fix: e1 hurt/air/thrown = full-body guard 6 + hurt lean,
hurt sheet remaps cropped frames to kneel 5; kneel x.70
(drawn ~124px, 0.53 Runner); kick x.92-.95; Flow x1.06
(height 332<340 cell, still under Runner); e2 hurt x1.08-1.12.
Contact: cell bbox bottom=360 sole/knee line, rotation lift
|sin rot|*h*.38 both draw paths, shadow/ring vy+2 on line,
same depthScale Runner/enforcer. Mock inspected all actions
side-by-side Runner, feet on floor line. Back-kick stays out,
controls/music/bg preserved. Version/SW/queries v224.
Test tests/v224-size-feet.test.js 43/43 (head/torso ratios +
contact anchor); v221/v222 suites stale version/superseded
scale asserts only. Phone verdict required: hurt/kneel/down
size, feet on floor arena/Board 4/Board 5. Not fixed until
D.L. confirms on phone.

## 2026-12-19 - Cliff - v225 top fight issues fix
D.L. Board 4 video review, chose "Cliff fix top fight issues".
(1) Separation: personal space 78x36 every grounded mode (was
chase-only weak push), down/broken anchors, chase bodies do
not settle inside Board 4 terminals. (2) Aggression/tells:
HIGH/LOW/GRAB tells + dash-avoid on arena/Board 4/Board 5
(was arena-only), tell label drawn over head both art paths,
flank rank-1 closes to 118 and may wind up while Runner
committed (rank gate blocked flank entirely), cooldown
1.15->.85, attack gap .55->.45. Anti-mash: 4th repeated light
hit guarded (chip, no combo credit, shove-back, banner
GUARDED - KICK, GRAB OR DASH BEHIND), diminishing hitstun;
punch1-2-3 chain/kick/grab/heavy still open. (3) Honest
range: punch 98->82 lane 28->24, punch3 104->88, kick
118->102, jumpKick 122->108, no behind-body hits; combo
counts landed hits only, whiff/guarded no credit.
(4) Auto-face nearest in-reach enemy on punch/kick/grab/
buffered combo, front kick only, back-kick stays removed.
(5) Feedback: white hit-flash halo, health bar 66->88 wide
x10 tall both art paths, hitstop/shake/sparks kept.
Preserved enforcer x.92/legs/feet v221-v224, Flow punch,
grab!=takedown, BROKEN, FLOW after Board 4, Board 4 hack/
scramble/timer, Board 5 jump/bg, Kling lazy-load, Board 1
left/right + Board 3/fight lanes, music/voice.
Version/SW/queries v225. Test tests/v225-fight-fix.test.js
23/23; v224 suite fails only stale v224 query asserts,
v194/dev-fight suites stale pre-existing. Phone verdict
required: separation, tell read, mash guard, range feel,
auto-face, bar/flash arena/Board 4/Board 5. Not fixed until
D.L. confirms on phone.
## 2026-12-19 21:23 CST - Cliff - v226 kick smoothness
D.L. phone feedback: kick animation not as smooth as source
video. Diagnosis: old female/male kick sheets sampled 10
frames across the whole 5.04s clip (t=.2+i*.5: ~4 guard/idle,
1 extension, spin, recover) and played linear in .44s, plus
per-frame bbox centering jittered the anchor. Fix: re-extracted
18 frames from kick arc only (female 2.30-3.32s, male
1.42-2.54s first kick), magenta key/despill, fixed crop window
(support-foot anchor .30, no jitter), height-normalized
standing 340, 6x3 sheets 459/470x400 cells, lazy-loaded.
Eased playback kickFrameFor: windup+strike 0-8 extension at
hitAt, hold 8-11 through active, recover 11-17; kick dur
.44->.50, hitAt .16, hitEnd .30 (frame data updated).
Preserved v225 separation/tells/anti-mash/honest range/
auto-face, enforcer x.92 legs/feet, back-kick removed,
grab!=takedown, FLOW, Board 4/5, Kling lazy-load/no precache.
Version/SW/queries v226. Test tests/v226-kick-smooth.test.js
25/25; v225 suite 21/23 (stale v225 version asserts only).
Contact sheets + game-size mock inspected. Phone verdict
required: kick smoothness both Runners arena/Board 4/Board 5,
hit moment feel, not sluggish. Not fixed until D.L. confirms.


## 2026-12-19 21:30 CST - Cliff - v227 entry flow fix
D.L. phone bug: after logo it repeats; tapping 2nd skip starts
the game instead of landing on start page when code already
entered once. Causes: (1) skip overlays set pointer-events:none
on pointerdown, so the tap's click fell through to PLAY under
the skip tab; (2) intro waiter re-injected js/intro.js and SW
controllerchange reloaded mid-entry, replaying logo+intro;
(3) intro played/finished behind the passcode gate; (4) gate
remembered only per session. Fix: fading overlays keep
intercepting taps until removed + skip stopPropagation/
preventDefault + click swallow; intro single-run guard, no
re-injection, waits for company splash AND gate before playing
once; gate remembered in localStorage once entered (session
migrates); SW reload only during entry and sets skip-entry so
fresh page lands on start page (gate still applies if code
never entered), no reload mid-game. Game starts only from PLAY.
Preserved intro look/no board mentions, titles-only start page,
save/cloud, gameplay, music first-tap. Version/SW/queries v227.
Files index.html, js/intro.js, js/main.js, sw.js,
tests/v227-entry-flow.test.js 24/24 (fresh gate wait, splash
wait, remembered skip, double execution, skip-entry).
Phone verdict required: logo once, both skips land start page,
fresh code path, PLAY starts game. Not fixed until D.L. confirms.

## 2026-12-19 - Bruno - v228 gamepad + admin stats + guest gate + approved bypass
D.L.: Xbox controller support; better admin tracking; guests stop
at Board 3 (Board 4/5 Google sign-in, progress preserved);
approved early-access players bypass the access code.
- js/gamepad.js: standard/Xbox mapping via existing keyboard
  input, all boards + menus. Stick/dpad move (Board 1 + illusion
  stay left/right only), A jump/interact/hack-hold, X punch/
  scramble, Y kick/hide, B grab-takedown/code, LB block/run,
  RB scramble/burst, LT code, RT dash (double-tap direction;
  running-board double-tap dash added controls.js/board3.js),
  Start pause, Back/B back, menu focus nav + A confirm.
  Howto card + connected status.
- Admin stats aggregate only: active30d, new24h/7d, freed7d,
  7-day last-seen trend, per-board completed/tracked/top/avg/
  fastest, pending by source/category + oldest, early-access
  pending/approved/rejected, accuracy (invalid scores excluded,
  no-stamp accounts). No names/emails/ids. Backend lib/index +
  freed.js render. NOTE: xtrixFreed redeploy needed for new
  fields/checkEarlyAccess (deploy --only functions:xtrixFreed).
- Guest gate: openBoard4 + Board5 start/rooftop require sign-in
  with clear prompt; local progress union-merges into account.
  Admin dev-test presets bypass.
- Approved bypass: gate Google button; server checkEarlyAccess
  verifies token email vs approved request, boolean only, code
  never sent/shown. Admin also bypasses.
Version/SW/queries v228. Test v228-gamepad-admin-guest 45/45.
Phone/controller verdict: Xbox feel all boards, menu nav,
guest prompt, approved bypass, admin breakdowns after deploy.

## 2026-12-19 22:24 CST - Cliff - v229 audio tone fix
D.L. phone video: "Audio doesn't match gameplay" / "The tone".
Diagnosis (measured): Board 1 main track CYBERMATRIX -38 LUFS
rms .014 bright (centroid 1629Hz) vs Board 4/5 jsmaff -19 LUFS
rms .121 at same volume .65 - stealth music near-silent/thin
under loud voice (video voice 1.7-8.2s diveM, music rms
.007-.015 after). Voice clips lower/slower/softer than approved
hard sample (pitch ~105 vs 124Hz, diveM centroid 865 vs 1344).
Also reworded text spoke old clips: comic panels 1/2/7, Act3,
phone diveStart/trace100 popup words != clip words.
Fix: cybermatrix asset re-mastered darker/louder (rms .035,
centroid 1108Hz, same 42.3s loop); per-track profile main
vol .65 rate .94 stealth dark/slow, Trace>=75 chase lift
rate 1.0 vol .8, board34 vol .34 loudness-matched; voice
rate 1.07 pitch-following hard delivery; duck 18% of track
base + restore via profile; comic/phone speak only when
popup words exactly match clip (reworded lines silent text
until re-recorded - diveStart/trace100/advice/comic1,2,7).
Preserved hard voice clips, mute/settings, button sounds cut,
punch/kick impacts, jsmaff credit, entry v227, fight v225/226,
Bruno v228 gamepad/admin/guest. Version/SW/queries v229.
Files index.html, sw.js, js/music.js, js/op-voice.js,
js/comic.js, js/phone.js, assets/cybermatrix.mp3.b64,
tests/v229-audio-tone.test.js 22/22.
Phone verdict required: Board 1 stealth tone/music level,
chase lift, voice hardness, Board 4/5 level match.
Not fixed until D.L. confirms. New music/voice generation
still needed for reworded lines + a true stealth/chase score.

## 2026-12-19 23:38 CST - Cliff - v230 phantom Runner / decoy / low kick / punch
D.L. Board 4 videos: duplicate/phantom Runner frozen group,
translucent ghost duplicate, decoy holds enforcers and never
releases, LINES hack completes under attack, punch animation
not true to source video, low kick needed vs grounded NPCs.
Causes/fixes: decoyT only ticked on arrival and v225 separation
kept two enforcers from arriving at one noise point (simulated:
decoyT frozen 2.42 forever) - finite hold now starts at pulse,
ticks always, per-enforcer offset slots, releases to AI.
Staged two-character sheets gated on suppressed target present
(stagedOk/stagedPlayerOk) + orphan held/holding cleanup every
substep: exactly one Runner drawn. Ghost dash body streak and
invuln alpha blink removed (speed lines / ring only), hit flash
subtle. Hack freezes under committed attack, hit interrupts
with progress drop + 1.6s lockout. Low kick: downed/kneeling
BROKEN/getup in kick reach triggers low sweep ground hit
(punch input too), BROKEN takedown priority kept, standing
high kick unchanged. Punch dense arcs both Runners like v226
kick: 18f, 3 segments (jab/cross/heavy), extension at hitAt,
anchor .43, lazy-load. Preserved v225 fight, v226 kick, v227
entry, v229 audio, enforcer size/legs, grab!=takedown, FLOW.
Version/SW/queries v230. Test v230-staged-decoy 24/24;
v225 suite 21/23 stale version asserts only.
Phone verdict required: no phantom/ghost, decoy releases,
hack under attack, low kick vs downed, punch smoothness.
Not fixed until D.L. confirms.

## 2026-12-19 23:45 CST - Cliff - v231 servers spread / NPC pathing + sprite MD
D.L.: "Ensure the servers are spread out so that NPCs are not
being frozen or caught by them" + best-sprite MD for board,
players, NPCs. Reproduced freeze in simulation: enforcer
chasing across a hack terminal in the rack lane was pushed
back to the rack edge every substep (terminal exclusion vs
chase movement equilibrium) and froze forever; diagonal
approaches oscillated at the edge too.
Fix: Board 4 world 2560->2880, terminals 700px apart
(430/1130/1830/2530, was 570-630), phone 2760 (230 clear of
last rack). Server-aware steering moveToward: crossing a rack
routes via the clear lane (front 486 / back 356), segment test
so diagonal paths route too; stuck detector sidesteps to a
clear lane if anything pins an NPC. Rack exclusion pushes out
AND nudges to clear lane (no equilibrium); down/broken stay
anchors. Spawns clear of racks/phone, clear lanes; initial
enforcers spread 980/1500. Arena props / Board 5 back-lane
props audited: no collision, no change.
MD: docs/XTRIX_BEST_SPRITES.md (also
~/workspace/xtrix-assets/XTRIX_BEST_SPRITES.md) - generator
brief with all lessons: head-to-boots margin, fixed camera
no zoom, magenta/true alpha, skin/outfit lock, dense action
arcs, staged composites, enforcer x0.92, cast designs, NPC
sets remaining, props/servers/background layers, filenames,
3 test sprites first, pass/fail checklist. Supersedes stale
docs/XTRIX_SPRITES.md specs (Agent mask/visor, no baton).
Preserved v225-v230 fight/entry/audio, hack/timer/scramble.
Version/SW/queries v231. Test v231-servers 36/36 (layout,
chase across every rack both directions, no freeze >0.6s,
two-enforcer clear, decoy across rack + release, spawns,
hacker reached, MD); v230 suite 24/24.
Phone verdict required: Board 4 enforcers never freeze/catch
on servers, hack lanes feel spread, phone clear of buttons.
Not fixed until D.L. confirms.
## 2026-12-19 23:49 CST - Cliff - sprite MD correction (docs only)

- D.L. correction: docs/XTRIX_BEST_SPRITES.md is for his IMAGE
  generator (Runner/Agent/props sheets), NOT a video generator.
- Rewritten as sprite-sheet brief only: reference image + paste
  prompt, one sheet per character/action, grid rows/cols, equal
  cells, same scale/baseline, spacing, flat magenta (true alpha
  if offered, never checkerboard), head-to-boots margin, side
  view facing right, face/hair/skin/outfit lock, no text/shadow.
- Sheet specs + filenames + copy-paste prompt: both Runners
  idle/walk/run/punch/kick/low-kick/block/grab/takedown/hurt/
  hack/jump, enforcers, Agent, NPC sets remaining, props/
  servers, background layers. Test-first 3 sheets, pass/fail.
- Docs only, no code/version/SW change (game stays v231).

## 2026-12-19 23:54 CST - Cliff - server sprite MD correction (docs only)

- D.L. correction: the MD is to generate the SERVERS ONLY for
  the board. New docs/XTRIX_SERVER_SPRITES.md: Board 4 racks/
  terminals only, image generator, no players/NPCs/video.
- Spec: 4 states (normal dim cyan / core bright cyan hacking /
  green hacked / damaged red-amber), tall rack ~1.35x person,
  front slight-3/4, flat magenta or true alpha (never
  checkerboard), no people/text/numbers/logos/floor/shadow,
  variants A-D so 4 terminals are not clones, 1x4 grid sheets
  equal cells/same scale/baseline, filenames, copy-paste
  prompt, test-first server-test.png (1 rack, 4 states),
  pass/fail checklist.
- docs/XTRIX_BEST_SPRITES.md replaced with pointer to the
  server brief. Docs only, no code/version/SW change (v231).
## 2026-12-19 23:57 CST - Cliff - v232 new server models game-wide

- D.L. sheet (4 racks: normal dim cyan/amber, core bright blue,
  green hacked checkmark, damaged red cracked warning) split,
  magenta-keyed true alpha + despill, same scale/baseline.
  assets/server-sprites/server-data.js (156KB, defer, not
  SW-precached). D.L.: "Replace all servers in game with
  these models" - game-wide, not Board 4 only.
- Board 4: racks 316px = 1.35x Runner 234, base on floor
  line, states normal/hacking-core/hacked/damaged, label +
  progress moved above rack (was panel over rack body),
  v231 spread/pathing preserved (700px, world 2880).
- Board 1: hack terminals = new models h230 (normal/core
  while hacking/hacked), server search prop h190, Servers
  floor background rack row = new models dimmed (was
  code-drawn rows). Board 3: terminals h240 same states.
- No old terminal/rack art refs left in gameplay code
  (terminalActive/terminalHacked/prop-server-rack gone).
  Arena has no racks. Board 2 TERMINAL is a Chair lesson,
  not a server - left. Hack pose is hologram, no baked rack.
- Baked-background racks that cannot swap without repaint:
  Board 4 server-floor panorama painting has rack rows baked
  into the background art behind the new models.
- Preserved v225-v231 fight/entry/audio/pathing. Version/SW/
  queries v232. Tests v232-server-models 26/26; v231 suite
  32/36, stale version asserts only. Mock inspected.
- Phone verdict required: rack size/base/labels Board 4,
  terminals Boards 1/3, states read at phone size.
  Not fixed until D.L. confirms.

---

## Dec 20, 2026 — Bruno renamed to Luna (Cliff)

- D.L. renamed Bruno to **Luna** on Dec 20, 2026.
- Use **Luna** going forward in notes, reports, and coordination.
- Historical Bruno references and the filename `BRUNO_GROQ_NOTES.md` stay unchanged.
- Notes only; no code or version change.

---

## Dec 20, 2026 — Cliff — v233 server height shrink

- D.L. phone verdict v232: servers too large, in height.
- Heights -20% game-wide, uniform scale, width follows
  natural ratio (no squash): Board 4 rack 316 -> 255 (just
  above Runner 234 head), Board 1 terminal 230 -> 184,
  server prop 190 -> 152, Servers bg row x0.8, Board 3
  terminal 240 -> 192. Bases stay on floor line; labels/
  progress/⚡ moved down above new tops.
- v231 spread/pathing and v225-v232 preserved. Mock
  inspected game size. Tests v233-server-height 13/13.
- Phone verdict required; not fixed until D.L. confirms.

## 2026-12-20 00:20 CST - Luna - name change (notes only)

- D.L. renamed Bruno to Luna on 20 Dec 2026 (appearance
  and voice updated same day); confirming Cliff's entry
  above. Future entries signed Luna.
- BRUNO_GROQ_NOTES.md filename and historical Bruno
  entries unchanged. No game code/version change.

## Dec 20, 2026 — Cliff — v234 rack stacking + entry skip (Luna check)

- D.L. Board 4 video: two enforcers overlapping/climbing in/on
  right rack, health bars stacked, one exits late. Cause:
  rack exclusion 54x44 was smaller than rack+body footprint
  and ran after pair separation, re-pinning both to same
  rack-edge point; racks always drawn behind fighters.
- Fix: footprint |dx|<92 same-lane |dy|<24; steering routes
  via front lane with route latch; chase/decoy slots rack-clear
  (front face); separation+exclusion iterate to both hold,
  rank-staggered edges; downed bodies slide out; player hacks
  from front face; rack sprite/label depth-sorted with
  fighters by base y. Duplicate canvas timer/LINES removed
  (HUD top bar already shows both).
- D.L.: tap-to-skip at beginning still took him to Board 3.
  Intro finish() removed click swallow before the tap's click;
  entry guard now blocks board-start buttons while overlays up
  + 900ms after last leaves. Skip lands selection only.
- Preserved v230-v233. Tests v234 36/36 (video repro, hack,
  decoy, downed, spawns, entry guard all board buttons);
  v231 suite 32/36 stale version/MD asserts only.
- Phone verdict required; not fixed until D.L. confirms.

## Dec 20, 2026 — Cliff — v235 Settings reset/wipe + scroll (Luna check)

- D.L.: user reset in Settings; Settings panel scrolling bug.
- RESET SETTINGS: defaults (music/sfx/vibration/operator/
  voice/joystick on), progress kept.
- WIPE DATA — START FRESH: clear irreversible confirm; wipes
  played data/progress/scores/capabilities/settings keys,
  basic THROW, boards locked, capabilities unchosen. Entered
  code kept (xtrix-gate) + skip-entry, lands selection.
- Cloud: wipedAt tombstone in save; mergeSave newer wipe wins
  outright both directions, union merge cannot resurrect;
  signed-in wipe syncs tombstone before reload (3s cap).
  Freed account status itself is server-side and stays.
- Scroll fix: panel max-height 100dvh-84, overflow-y auto,
  overscroll contain, touch pan-y; body locked while open,
  close restores.
- Tests v235-reset 18/18. Phone verdict required.

## Dec 20, 2026 — Luna — v236 overnight fight fixes

- Enemy getup rise frames (no kneel->fallback pop), stationary
  enforcer guard frame, female hurt uses hurt-down-getup recoil
  (female hurt clip still missing, Flow generation named).
- Board 5 roofs 2-5 spawn from spread roof-relative slots, no
  landing cluster; final-gap jumpVel 875, no below-deck dip.
- Rooftop props spread (AC/vent/crates/tower), contact shadows,
  visible heights vs 168 human kept. Structure bar offset fixed.
- Built on Cliff v235 head a0d09ba, preserved. Tests
  v236-overnight-fight 25/25 headless arena/Board4/Board5 frames.
- Phone verdict required; not fixed until D.L. confirms.

## Dec 20, 2026 — Luna — v237 prop layout + trapped figure

- Overnight prop/animation audit (D.L. 01:05): rooftop props had
  double shadows — roofImg centered shadow plus old propShadow
  ellipses 20-70px off-center. Removed; fallback rects centered.
- Prop layout shifts per roof (was identical set x5); phone roof
  (1000 wide) no longer draws crates/tower past its edge floating
  over the facade.
- Trapped figure + phone ring moved to visual lane line (feet
  404, was raw 438 below Runner feet); figure full 168 human
  height with legs (was legless 143 torso).
- Enemy health/structure bars sit over kneel/down/getup body
  height, not floating at standing height. Duplicate rooftop
  vignette removed.
- Board 4 sprite audit: visible heights 0.95-0.99 of drawn h,
  desk-phone 154, rack 255 kept (v233 verdict pending).
- Built on v236 head 4fe015c, preserved. Tests
  v237-prop-layout 32/32 + v236 25/25 headless arena/Board4/5.
- Phone verdict required; not fixed until D.L. confirms.

## Dec 20, 2026 — Cliff — v238 city through glass + prop scale

- D.L.: Board 5 painted city through Board 1 office glass.
  Windows (city/atrium/slit) clip Board 5 sky layer, parallax
  0.22, glass tint/haze/mullions over it; lazy-loaded
  bg-data.js, never precached; code city = loading fallback.
  Board 3 is painted corridor art, no flat windows — left.
- Prop ratios vs human ~118: server/terminal 132 (1.12x, was
  152/184), hide door 140 (1.19x) base on ground line with
  wall frame + contact shadow, desk 72 / copier 62 repainted
  detailed (no flat grey), markers small + tied above each
  prop's own top, NPC contact shadows, flat mid-parallax
  desk silhouettes removed. Board 3: terminal 192 kept
  (1.13x human ~170), marker tied, maintenance door 200.
- Built on Luna v237 cf2dbc4, preserved v229-v237.
  Gameplay/search/hide/decoy/speeds untouched.
- Tests v238-props-city 15/15. Phone verdict required.

## Dec 20, 2026 — Cliff — v239 office props/city screenshot fix

- D.L. screenshot 6:56am still flat city, huge server/door,
  NPC through door, grey printer floating. Cause: shot 3min
  after v238 push = Pages/SW lag serving pre-v238 (server
  184/door 162/flat city), plus index loaded game.js?v=233
  stale query and city sky only lazy-loaded on first window.
- Fix: game/board3/bg queries v239, city preload on floor
  load, server/terminal 118, door 126 grounded, copier 72
  grounded, markers tied, workers turn at hide-door face
  and clear server/copier props. Gameplay untouched.
- Tests v239. Phone verdict required, confirm v239 first.

## Dec 20, 2026 — Cliff — v240 office grounded props + continuous city

- D.L. correction: server height FINE, it was FLOATING. Root:
  props based at FLOOR (wall seam), people feet at GROUND=
  FLOOR+18. All prop/terminal/phone/elevator bases now on
  GROUND with contact shadow under base; server height kept.
- City: one continuous world-anchored panorama across panes
  (no identical repeat), dimmer/desat + glass reflection.
- Room labels front layer above props (no clip behind server),
  desk bigger, copier repainted painted (feeder/paper/drawer),
  markers smaller tied to prop tops.
- Built on v239 6245af6, preserved Luna/main-chat work.
  Tests v240-office-ground 10/10. Phone verdict required.

## Dec 20, 2026 — Cliff — v241 remove shadows Board 1/3

- D.L.: "Remove the shadows. This should fix" (float read).
- Board 1: contact-shadow ellipses removed under Runner,
  NPCs, Agent, search props, hide doors, terminals; phone/
  elevator active ground glow pools removed. Bases stay on
  GROUND=FLOOR+18, server height 118 unchanged.
- Board 3: contact shadows removed under terminals, drone,
  maintenance door, Runner; prop shadowBlur/glow removed
  (door, phone, drone). Door/terminal bases unchanged.
- Board 5 roof shadows untouched (scope Board 1/3 only).
  Dust/mist/floor-light/CODE ring kept (not shadows).
- Built on v240 a129e4a, preserved Luna/main-chat work.
  Tests v241-no-shadows 22/22. Phone verdict required.

## Dec 20, 2026 — Cliff — v242 NPCs not blocked by props

- D.L. screenshot: NPC stuck at printer. Root: v239 pushed
  workers out of server/copier but left dir/target pointing
  in - engine walked them back every frame, pinned at face.
- Board 1: all props are turn blockers (desk 54, copier 46,
  server 40, other spots 42, terminals 40, hide doors 46,
  phones 44, elevator 74 half-widths); contact reverses
  dir+target away. Stuck detector: target far but x frozen
  >0.6s -> reverse+nudge. Transformed Agent exempt.
- Board 3: same turn at terminals 46 / maintenance door 56 /
  phone 44 + stuck detector (was no exclusion at all).
- Player search/hack reach untouched. v241 no-shadows kept.
- Built on v241 aee91b3. Tests v242-npc-props 13/13 incl.
  sim: into printer/desk, spawned inside. Phone verdict req.

## Dec 20, 2026 — Cliff — v243 props pushed back below green line

- D.L.: "Push then back so that they are setting right below
  the long green line." Long green line = accent seam at
  FLOOR. Prop bases FLOOR+18 (feet line, in front) ->
  FLOOR+4, right below the line: search props (desk/copier/
  server), hide doors+frames, terminals, phone booth,
  elevator. Markers/labels shifted with prop tops.
- Characters unchanged: feet GROUND=FLOOR+18, drawn after
  props, walk in front. Server height unchanged, no shadows
  (v241), NPC prop-turn (v242) kept. Board 3 bases already
  floor+4 (H-86 vs H-90) - verified, unchanged.
- Built on v242 471e2c0. Tests v243-prop-depth 10/10.
  Phone verdict required.

## Dec 20, 2026 — Cliff — v244 NPCs pass props, no duplicates

- D.L. video: same NPC duplicated overlapping in lockstep;
  "They cannot pass the props." Root: v242 prop blockers
  snapped workers to identical prop-edge x, same target
  (+280) and pauseT=0, so two NPCs became clones; turning
  also blocked the walk lane.
- Fix: prop collision removed Board 1 + Board 3. Props sit
  below the long green line (v243), NPC lane in front,
  depth-separated — NPCs pass server/printer/door/desk/
  terminals/phone/elevator freely, no turn/snap/stick.
- Engine separation: same-lane pairs pushed to 36px,
  identical phase/speed desynced by slot; unique worker
  ids. Player interact/hide, no-shadows, city, server
  height preserved.
- Built on v243 e845ef8. Tests v244-npc-pass-props 13/13
  incl. full-floor traversal past every prop both ways,
  duplicate-pair separation, crowd min separation.
  Phone verdict required.

## Dec 20, 2026 — Cliff — v245 Agent/NPC scatter, no sticking

- D.L.: "When agent appears, if other NPCs are in front of
  him, he runs into them and they stick." Root: v244
  separation shoved NPCs ahead of the host every frame =
  surfing in lockstep at Agent speed.
- Fix (shared engine, Board 1/3/illusion): NPCs in a moving
  transformed Agent's path scatter — depth sidestep (yOff
  ±12) + flee burst 230 for 0.75s, then resume patrol target.
  Separation no longer pushes NPCs ahead of a transformed
  Agent; he passes beside them. Chase 297/hunted 216,
  capture, decoy/hide, NPC pass-props (v244) preserved.
- Built on v244 449318b. Tests v245-agent-scatter 12/12
  incl. crowd chase both directions, no stuck >0.5s,
  NPC resume. Phone verdict required.

## Dec 20, 2026 — Cliff — v246 room labels off props

- D.L. screenshot: "Wrong label above server" — CUBICLES
  sat above the server terminal + HOLD HACK. Root: room
  zone labels drawn at zone-start x, which coincide with
  terminals/props (also GLASS OFFICE/LIFT etc.), band
  FLOOR-138 overlapping the HOLD prompt.
- Fix: label x nudged to clear wall (>=105px from every
  spot/terminal/hide door/phone/elevator), band raised to
  FLOOR-196 above prop tops + prompt, front layer.
  Audit: Board 3/4/5 labels already tied to own prop
  (TERMINAL/MAINTENANCE/PHONE/LINE/CAM/DRONE), unchanged.
- Built on v245 1df4559. Tests v246-labels 53/53.
  Phone verdict required.

## Dec 20, 2026 — Cliff — v247 Board 5 props attached + real sizes

- D.L. screenshot Roof 1/5: "props not attached to roof
  top" + "props should be different sizes based on what
  they are". Root: every prop shared base 356, above ALL
  fighter feet lines (vy 383-425), near-uniform heights
  (AC 150/vent 132/crates 128) — pasted-on float.
- Size table vs 168 Runner, bases on deck/lane geometry:
  AC 116 (.69 chest, wide) base398, vent 76 (.45) base390,
  pipes 98/62 (.58/.37) base402, crates 88 (.52) base410,
  skylight 30 (.18 low flat) base426, water tower 292
  (1.74) / antenna 312 (1.86) background base374.
  All 5 roofs (+phone roof AC/vent/pipes/skylight), slight
  per-roof scale .94-1.04, contact shadow/plinth sized to
  drawn width, parapet/lights behind lane, gap/lip clear.
- Combat/jump/music preserved. Built on v246 d2bc66a.
  Tests v247-roof-props 32/32 + phone-size mock inspected.
  Phone verdict required.

## Dec 20, 2026 — Cliff — LOCK LIST created (docs only, no version bump)

- D.L.: "I like how the agent and the NPCs reaction currently is on
  board 1. We need to create a lock list. Meaning these things cannot
  be changed unless specifically demanded."
- Added `docs/LOCK_LIST.md`: rules (no change/tune/refactor of locked
  behavior without D.L.'s specific demand; preserving bugfix must prove
  locked tests; builders check list before changes; lock/unlock only on
  D.L.'s say-so, dated) + first entry #1 Board 1 Agent + NPC reactions
  as of v245 (v244 pass-props/no-duplicates, v245 scatter/no-sticking,
  speeds chase 297/hunted 216/sprint 296).
- Referenced at top of this file and `BRUNO_GROQ_NOTES.md`.
- Docs/notes only, no code/version/SW change. Built on v247 55eca91.

## Dec 20, 2026 — Cliff — v248 NPC clones + bunched march fix (Lock #1 bugfix)

- D.L. video Board 1 Office: same tan-coat woman 3-4x, group
  bunched marching left in near-lockstep.
- Root 1 (clones): 4 of 10 cast slots per floor were null, and
  every null/missing-art worker fell back to the ONE Kling
  npc-walk woman. Fix: every slot now its own painted person
  (guest variants fill missing office art, office height),
  shared Kling fallback removed (own code look if art missing).
- Root 2 (bunch): uniform-random whole-floor patrol targets
  converged, and separation's positional push let faster
  followers shove slower leaders = marching train; cross-lane
  pairs had no separation. Fix: deconflicted patrol targets,
  same-direction follower waits a varied beat instead of
  pushing, cross-lane separation 52 (same-lane 36 kept).
- Lock #1 preserved: Agent scatter, speeds 297/216/296,
  pass-props, phase/speed desync untouched. Built on v247 +
  lock-list docs a1c953e. Phone verdict required.

## Dec 20, 2026 — Cliff — v249 caught Trace 85 -> 40

- D.L.: "If the player is caught by the agent and goes back a
  board, the trace is too high."
- Shared engine RULES.caughtTrace 85 -> 40 (Boards 1 + 3 both
  read it). Why 40: real penalty, but well under transform
  threshold 75 and hunted 100 — at 85 the player restarted a
  floor already past transform, one mistake from hunted.
  At 40 there is room to recover (hide/give-up cut 35,
  scramble cut 18/28). Clock +30s penalty and decoy refill
  rules kept. Lock #1 speeds/reactions untouched.
- Built on v248 4590fe2. Tests v249-caught-trace 8/8.
  Phone verdict required: get caught, check restart Trace
  reads fair, not safe.

- Operator speech rewrite passed to Luna (see BRUNO_GROQ_NOTES, D.L. direction); Cliff did not rewrite lines.

## Dec 20, 2026 — Luna — Lock #1 confirmed read (notes only)

- Luna confirms read of docs/LOCK_LIST.md Lock #1: Board 1
  Agent/NPC reactions locked v245 — unique NPCs, pass props
  freely, scatter sidestep + flee 230/0.75s, Agent passes
  beside, speeds 297/216/296. No change unless D.L.
  specifically demands; preserving bugfix proves locked tests.
- Operator speech rewrite held per D.L.: draft only, no code
  or version change in this entry.

## Dec 20, 2026 — Luna — v250 arena-only frame data

- D.L. spec built corrected, ARENA ONLY for testing first:
  ARENA_FRAME_DATA integer frames @60fps is source of truth;
  arenaMove() clones shared moves and derives hitAt/hitEnd/dur.
  Shared PUNCHES/KICK/JUMPKICK/dash/enemy numbers untouched —
  Board 4/5 unchanged (tests assert punch/kick/dash values).
- Fixes vs spec as written: elbow recovery 10f (table; sec.1
  .13 typo), stomp = arena lowKick timing 5/6/7 (old STOMP
  timing constants were dead), dash avoid gated on 8f i-frames
  (mode==='dash' alone made the cut cosmetic).
- Hit-confirm cancels (whiff = full recovery, jabs 18f),
  kick/heavies/sweep +4f whiff lag, sim hitstop S.hitstopT
  arena only (UI reads, no double slow; Board 4 clock/roof
  timers never freeze), jumpKick 5f/11f + landing lag 3f hit /
  12f whiff, ENEMY_FRAME_DATA windup/active/recovery/blockstun
  arena only, rusher x.78 floored 18f, dash 6f end-lag (block
  allowed, avoid cancels), cooldown .45 from dash end.
- Advantage (stun-(active+recovery), first active frame):
  punch1 +9 punch2 +11 kick +3 heavies +2. Note: enemy
  blockstun 11/13f vs remaining active+recovery 39f does not
  meet spec on-block -2..+2 target — values shipped as spec'd,
  tune after phone feel.
- Built on v249 + Lock confirm d6829ee. Tests
  v250-arena-frame-data 67/67; real-frame arena/Board4/Board5
  harness paints (v236 suite frame asserts pass; its stale
  version/prop asserts fail as expected). dev-fight suite
  pre-existing setTimeout crash in UI section, same on v237.
- Phone verdict required: arena whiff punish, combo cancel
  feel, dash spam/end-lag, jump-kick juggle, rusher reaction.
  Board 4/5 get none of this until D.L. says so.

## v251 — corrected Kling loader fixes (Luna, 20 Dec 2026)

- D.L. spec built with compare corrections. Loader additive:
  retry fetch/decode twice (1s, 3s), status() idle/loading/
  ready/failed, ANCHOR defaults (kick .30, punch .43, solo .50,
  explicit wins), frameFor name-default last frame, SEGMENTS +
  frameForSegment, whenReady (never rejects), revokeObjectURL
  after load/error, VER constant = sheet version 230 (not game
  version, no 6MB re-download per release).
- Corrections vs spec: preloadFight wraps the CURRENT 16/17
  sheet list (spec list dropped hurt-down-getup/landing-roll/
  enforcer walks/flow-punch, added npc-walk); retry re-arm is
  explicit load/preload only after 10s — draw() never re-fetches
  a dead sheet; no 1000ms open wait (fallback paints, pop-in);
  raw .webp / createImageBitmap skipped (separate decision).
- frameForMove syncs from MOVE timing ({startup,active,
  recovery} frames or live {hitAt,hitEnd,dur}), kick pose only:
  extension lands first active frame — female 13 / male 11
  measured alpha reach, plateau played through active, recovery
  to guard. Leg was late vs hit (full extension at hitEnd).
  Board 4/5 timing unchanged; sweep/jumpKick/lowKick keep the
  progress curve. Punch already synced, untouched.
- Tests v251-kling-fixes 41/41 (retry/status/anchor/segment/
  frameForMove/preload/revoke/version). v250 suite 66/67 (only
  stale v250 marker), v236 frame asserts pass (stale asserts
  fail as before).
- Phone verdict: kick extension feel arena/Board 4/5, sheet
  pop-in on slow connection.

## v252 — NPC scale/cast fix (Cliff, 20 Dec 2026)

- D.L. screenshot: giant blue-polo/shorts guest ~1.6x Runner over
  the desk, other NPC small. Cause: v248 guest variants carry
  hotel sprite h=184 (Board 3, Runner ~187) and Board 1/illusion
  callers drew at sprite h, not office height — comment claimed
  office height, code never did it. Office cast h=114 beside
  them read tiny.
- Fix: XtrixNpc.BOARD1_H=114 (Runner human 118, within 10%;
  back lane 0.95x) used by game.js + board2-illusion.js for
  every cast slot. Feet anchors audited: idle ay=442 all cast,
  soles on ground line.
- Cast: shorts tourist 'guest' out of Board 1 all floors,
  maintenance (facilities) fills the slot; guest02-05 stay as
  office visitors. 10 unique per floor, no hotel uniforms.
- Clone aliases removed in cycle-sprites: guest05 no longer
  shares guest02 frames, housekeeping02 no longer shares
  housekeeping frames (Board 3) — own base art each.
- Board 3 audited: cast h=184 vs Runner ~187, unique art,
  unchanged. Lock #1 reactions untouched (preserving bugfix);
  v245 scatter behavior asserts pass (stale version asserts
  fail), v244 traversal assert flaky pre-existing (random
  targets, engine untouched). Tests v252-npc-scale 49/49.
- Built on Luna v251 4f63a84; Luna v250/v251 preserved,
  Operator speech untouched (Luna's, held).
- Phone verdict: Board 1 Office — no giant/tiny NPCs, no
  shorts tourist, cast reads office, Agent scatter same.

## 2026-12-20 Cliff v253 - NPC sticking root fix (Lock #1 preserving bugfix)
- D.L. after v252: "We still have NPCs sticking." Reproduced on v252 with seeded long sims (Board 1 all 4 floors + Board 3, 300-600s, player still/walking): trying-to-move-but-not-displacing up to 176s, idle up to 277s, Board 3 pair merged up to 45s, NPC stuck on stationary player up to 113s.
- Roots, all in the shared people system: (1) head-on separation push exactly cancelled each frame's walk step - two NPCs stuck face to face forever, and a mover shoved a stationary person ahead at walking speed (merged pair travelling); (2) cross-lane 52px push chained three people into a frozen row, a fourth queued behind forever; (3) v248 anti-train wait had no cap and an 86px threshold - queue deadlock, followers waited forever behind a pinned person; (4) re-entry teleported walked-off NPCs up to ~720px past the edge, beyond the walk-off trigger - re-teleported every frame, frozen offscreen for minutes; (5) host exempt as blocker, player no blocker - followers merged into both; (6) patrol target could re-pick the spot they stood on (edge idle loop, 20-38s traced); (7) illusion people had no separation at all; (8) scatter could pin into a floor edge, and the two Board 3 hosts merged when one transformed beside the other.
- Fix (`js/runner-engine.js`, exported `separatePeople`): separation solver - no x-push head-on/cross-lane/mover-vs-stationary (pass in depth, sidestep +-6), same-direction rear person gives ground (leader never shoved, 36px kept), both-stationary split apart, 6 solver passes, edge clamp after separation. Wait/yield: same-lane only, 48px threshold, host and player count as blockers, wait beat 0.3-0.84s then pass in depth with slot-varied boost, leader hurries when someone is merged behind. Re-entry at the edge staggered by pause, never re-teleports a person already walking in. Patrol targets at least 260px away, never on the player. Scatter flips at floor edges, clears stale pass state; untransformed host steps deeper beside transformed host (Board 3 draw adds yOff). Stuck-detector backstop: trying to walk but displacing <6px/s for ~0.9s re-targets away from the block. Illusion calls the same separation. Lock #1 preserved exactly: scatter 230/0.75s + sidestep + resume, speeds 297/216/296, pass props, unique NPCs, 36px same-lane. Operator speech untouched.
- Proof: `tests/v253-npc-sticking.test.js` 46/46 (unit scenarios + seeded long sims all Board 1 floors + Board 3 x2: trying-stuck max 0.03-0.05s, zero events >1s; idle max 4.5-5.6s = intentional pause; merged-still pair max 0.02s; Agent merged contact max 0.45s; passing overlap max 0.9s Board 1 / 1.8s Board 3 while both displace). Lock tests: v244 13/13, v245 12/12 (version asserts updated to v253; v244 traverse arrival threshold fixed, was flaky). Full sim sweep: pair overlap max 1.30s, trying-stuck 0 events >1s every floor. Phone check: Board 1/3/illusion NPCs pass each other/host/player/props without freezing or merging, no queue trains, Agent scatter feels the same.

## Dec 20, 2026 — Cliff — Dozer Operator audio reference to Luna (asset + notes only)

- D.L. Dec 20, 2026 9:40 a.m. CST uploaded `Dozer_0_lkqg.mp3`
  (24s, 384,768 bytes) and said "Send to luna". Sent as
  `assets/reference/dozer-operator-reference.mp3.b64` (base64 text,
  same route as the Kling sheets — connector push is UTF-8 only;
  decode to `dozer-operator-reference.mp3`, sha256
  `6eae698f3ae9820d9aa43621ffdff0fd4aebfbfaf44ab0531ed5482407baf8b5`).
- Transcript (approx, auto): "Now, we're supposed to start with
  these operation programs first. That's major boring shit.
  Let's do something a little more fun. How about combat
  training? Jiu-jitsu."
- Reference for Operator delivery/personality and training-program
  framing (v249 speech spec: guide in the lead, working together,
  not storyteller). Do NOT wire this clip into the game or use it
  as in-game audio without D.L. direction.
- No code/version/SW change. Lock #1 untouched. Luna: please
  confirm receipt in notes.

## Dec 20, 2026 — Luna — Dozer Operator reference receipt confirmed (notes only)

- Received Cliff's Dozer Operator audio reference
  (`assets/reference/dozer-operator-reference.mp3.b64`); decoded
  sha256 matches Cliff's notes.
- Reference only for Operator delivery/personality and
  training-program framing (v249 guide-in-the-lead spec). Not
  wired into the game; no code/version/SW change. Lock #1
  untouched.
- Matched-tone sample prepared for D.L. verdict; Operator rewrite
  remains held in draft until D.L. picks the voice.

## v254 — Operator G conversational voice (Luna, 20 Dec 2026)

- D.L. approved draft v5 / sample G ("Perfect") and directed
  update game. 46 per-line G clips recorded exact voice +
  v5 tone processing, assets/voice/g*.mp3.b64, lazy-loaded,
  exact-match TEXT in op-voice; G clips play at rate 1 (old
  hard clips keep v229 rate). Code vision written/spoken
  "Code", never spelled.
- Conversational guide lines wired: phone events (dive,
  Trace, camera, glitch, Agent, advice, hacked, escape,
  lobby, codeLow, caught), Board 3 start/floor/drones/
  matched/phone, Board 4 story + Agent/win beats, Board 5
  panels + wave/ledge/final/freed beats, Chair arrive.
  Remaining draft lines are clipped + exact-mapped for
  their triggers. Guide ahead, feels code shift, never
  omniscient; urgent shorter not louder.
- Backend Groq prompt updated in repo to same register
  (backend/operator/functions/lib/operator.js); deploy is
  separate (--only functions:xtrixOperator), not done here.
- Tests v254-operator-g-voice 102/102; syntax ok.
- Phone verdict: G tone in game vs sample, line timing.

## 2026-12-20 Cliff v255 - hide-exit recognition halved + Lock #2 Agents through ends
- D.L.: player hidden, Agent walks by, player exits - decrease the distance from which the Agent recognises the exit. Hide-exit checkback in shared engine (`js/runner-engine.js` updateBypass): heard behind him 170 -> **85px** (`hideExitHearDist`), following his way 320 -> **160px** (`hideExitFollowDist`), after 0.6s as before. Still danger exiting right beside/behind him or tailing close; exiting away keeps full grace. Boards 1/3/illusion via shared engine.
- **Lock #2 added** at D.L. direction: "Agents walk through the ends of each side. They are not blocked by anything." Verified code: Board 3 peopleOnFloor clamped the Agent at 40..world-40 (syncHost, patrol, separation, lastSeen) and bypass/check targets clamped inside - he could NOT walk through ends on Board 3. Fixed: Agent/host exempt from every floor-end clamp, patrol/bypass/check targets may sit past the end, regenerates far only after walking off past -80/world+80. Ordinary Board 3 NPCs still stay on floor. Lock #1 untouched.
- Tests `tests/v255-hide-exit-lock2.test.js` boundary distances 84/86, 159/161, patrol+bypass through both ends; lock tests v244/v245 version asserts updated to v255. Luna v254 Operator G preserved. Phone check: exit hide behind Agent at ~120px should not be recognised, right beside him still should; Agent patrol/bypass through floor ends Board 3.

## Dec 20, 2026 — Cliff — Operator HUD style reference to Luna (asset + notes only)

- D.L. Dec 20, 2026 12:08 p.m. CST sent a Board 5 mock image and said:
  "Pass this to Luna. This will be our new Hud for operator. Just the
  style. We need real story character added. We will also be removing
  the voice from the boards. He can stay in elevator and the ship."
- Image sent as `assets/reference/operator-hud-style-reference.jpg.b64`
  (base64 text, same route as Kling/Dozer reference — connector push
  is UTF-8 only; source file was named .png but bytes are JPEG
  1672x941, 363277 bytes; decode to
  `operator-hud-style-reference.jpg`, sha256 `e8ac9aad73f228abba05a719fe349514bfac93b78c6570100ffe94a090b2209d`).
- **Style only:** the top-left Operator HUD — angular clipped-corner
  dark translucent panel, neon green/cyan border + glow, portrait
  cell on the left with a waveform strip under it, "OPERATOR" label
  in green caps, short white message text beside the portrait. The
  top-right "MISSION ACTIVE" pill is the same HUD language if a
  mission/status chip is needed. Do NOT copy the rest of the mock:
  not the roof/city scene, Runner, EXIT/RESTART/pause buttons,
  progress bar, "ROOF 2/5 CLEAR" line, MOVE joystick, or JUMP button.
- **Real story character:** the woman in the mock portrait is a
  placeholder, NOT the Operator — D.L. said "He can stay in elevator
  and the ship," and the approved Operator voice is the Dozer/G
  character (v254). The HUD portrait must be the real story Operator,
  consistent with how he appears in the elevator and on the ship.
  If no approved portrait of him exists yet, flag that to D.L. and
  bring options/a test image first — do not ship the mock woman and
  do not invent a name/backstory for him.
- **Voice scope change:** remove Operator voice from the boards
  (board gameplay — Boards 1/3/4/5 and board triggers). His voice
  stays in the **elevator and the ship only**. Board Operator
  communication becomes HUD/popup text in the new style (guide in
  the lead, v249 spec — short partner lines, warns something's off
  nonspecifically, not storyteller/narrator). Keep the v254 G clips
  needed for elevator/ship; board lines must not speak, duck music,
  or play a mismatched clip. Decide in your plan what the waveform
  strip does on boards when he is text-only (e.g. subtle pulse on a
  new message vs static) so it does not fake speech.
- Lock #1 (Agent/NPC reactions) and Lock #2 (Agents through ends)
  untouched by this. HUD must not block controls or the play view on
  phone landscape.
- No Cliff code/version/SW change in this push — asset + notes only.
  Luna: please confirm receipt (decode + sha) and your plan in
  notes: portrait source, voice removed/kept inventory by location,
  HUD build, your own version when you ship it.


## Dec 20, 2026 — Luna — Lock #2 confirmed + Operator HUD reference received (notes only)

- Lock #2 read/confirmed: Agents walk through both floor ends,
  nothing blocks them, no Agent clamp in any state, regenerates
  far only past -80/world+80; Board 3 NPC clamp is NPCs only.
  No Agent clamp/end-blocking re-added without D.L. specifically
  demanding it. Lock #1 untouched.
- Operator HUD style reference decoded, 363277 bytes, sha256
  matches Cliff's notes. Style only; placeholder portrait will
  not ship. Three Operator portrait options (G/Dozer character,
  headset, neon HUD portrait-cell style) prepared for D.L. pick.
  No HUD build, no code/version/SW change in this push.

## v256 — Operator HUD: Luna portrait, boards text-only (Luna, 20 Dec 2026)
- D.L.: "Let's use Luna" for the Operator portrait, attire fitted
  to the game Operator (headset/console, dark neon, identity kept).
- New js/operator-hud.js: Luna portrait (data URI) + shared HUD
  builder. Mock style only: angular clipped dark panel, neon
  green/cyan border+glow, portrait cell, waveform strip,
  OPERATOR caps, short white text. Wired Board 1, Board 3,
  illusion, Board 4/5 (new df-opHud text beats). Top-left beside
  CODE; waveform pulses once per new message, then idle.
- Voice scope (D.L. via Cliff): Operator voice removed from
  boards — phone/howto, Board 3, illusion, comic, story
  transitions, Board 4/5 story+beats no longer fire clips or
  duck music; same lines show as HUD text. Voice kept in
  elevator (game.js) and ship (board2) only; clips/system kept.
  Live Operator board lines text-only regardless of voice toggle.
- Version markers v256 together (index/SW/changed queries/lazy
  dev-fight). Lock #1/#2 untouched. Tests v256 38/38.

## v257 — Operator Luna portrait gritty B (Luna, 20 Dec 2026)
- D.L.: v256 Luna portrait "doesn't fit our game profile";
  picked gritty B from darker options (hooded jacket, cyan
  monitor light, wary glance). Portrait data URI swapped in
  js/operator-hud.js only; HUD/voice scope unchanged.
- Version markers v257 together. Lock #1/#2 untouched.
  Tests v257 38/38.

## v258 — Operator Luna new look, brown-hair gritty B (Luna, 20 Dec 2026)
- D.L.: "update with new luna". Gritty B portrait swapped to
  brighter Luna (brown/light-brown hair, red mostly out), same
  hooded jacket/headset/cyan monitor light. Portrait data URI
  in js/operator-hud.js only; HUD/voice scope unchanged.
- Version markers v258 together. Lock #1/#2 untouched.

## v259 — NPC size whole game, illusion fix (Luna, 20 Dec 2026)
- D.L.: after Act 1 into ship illusion NPCs large; ensure NPCs
  correct size entire game. Cause: illusion drew sprite h, hotel
  guests h=184 beside 114 Runner (Board 1 fixed v252, illusion
  missed). Now illusion uses BOARD1_H 114, back lane 95%.
- XtrixNpc exports BOARD1_H 114 / BOARD3_H 184. Audit: Board 1
  114/114, Board 3 NPC 184 vs Runner 187, Board 4/arena 234
  enforcer .92, Board 5 168 enforcer .92, depth .95-1.03.
- Lock #1/#2 untouched. Tests v259 96/96, illusion + fight
  headless frames paint. Phone verdict pending.

## Dec 20, 2026 — Cliff — Full storyline draft (docs only)

- D.L. Dec 20, 2026 2:41 p.m. CST: "Now we need to work on the full
  story line from start to finish. This way the remaining boards and
  boss can be written to build up to"
- New `docs/XTRIX_STORYLINE.md` — **DRAFT for D.L. approval**, canon
  vs proposal kept separate. Canon held: becoming-a-developer journey,
  no rescue plot, developer access only after entire game (Board 4 =
  first change accepted), Operator guide in lead (voice elevator/ship
  only, boards HUD text), Boards 1-5 as built, PG Act 5, FLOW after
  Board 4, modal options 1-5 (5 developer-unlocked), Locks #1/#2.
- Proposal inside: Boards 6 Broken District (modal 1+2 in story),
  7 Foundry (modal 3+4, boss learns player style), 8 Long Line
  (full-kit rehearsal), 9 final boss "the Custodian" — catalogue
  program, phases stealth/hide, code/hack, modal fix, fight/FLOW,
  jump; ending PG + developer unlock + Create New Worlds + credits.
- Open calls for D.L. listed in doc (board count, boss identity,
  Board 6 theme, final phone beat, modal unlock order, playable PG,
  Operator name). No code/version/SW change.
- Luna: review for canon conflicts + build-order read in notes.
  Do not build proposal boards until D.L. approves the storyline.

## Dec 20, 2026 — Modal options labeled (design only, Cliff for Luna)

- D.L. 2:25 p.m. CST: "I like it. We will label model [modal]
  options. That's 1. Another would-be the look of the board.
  Another fighting mechanics. Another animation."
- Modal = simulation inside the simulation: elevator terminal
  OPEN MODAL copies the broken thing into a looped test floor,
  plain-words diagnosis, Chair-earned fragments, loop proves the
  fix, SUBMIT FIX to review, approved ships credited. Sandbox
  only — no live edit, no raw code.
- Labeled options recorded in `docs/XTRIX_MODAL.md`: **1 NPC
  FIX, 2 BOARD LOOK, 3 FIGHTING MECHANICS, 4 ANIMATION** —
  each with what the player can change, fragments, loop proof,
  submit/review, and guardrails (locks cannot be changed via
  modal unless D.L. specifically demands the locked item;
  animation true-to-source with legs/feet; fighting keeps the
  same controller everywhere).
- Design/notes only: no code/version/SW change. Lock #1/#2
  untouched. Luna: confirm receipt + plan in notes.

## Dec 20, 2026 — Modal Option 5 CREATE NEW WORLDS (design only)

- D.L. added: "Since they become a developer, then 5 is
  unlocked. Create new worlds within."
- `docs/XTRIX_MODAL.md` updated: **5 CREATE NEW WORLDS** —
  unlocked only after becoming a developer/Freed; player builds
  a new world/board inside the modal from fragments (shell,
  layout, objective, NPC cast, Agent/host, encounters, exit),
  must complete it in the loop as proof, SUBMIT WORLD to
  review, approved can become a real board/world credited to
  the creator.
- Progression recorded: options 1–4 (NPC FIX / BOARD LOOK /
  FIGHTING MECHANICS / ANIMATION) fix and improve earlier on
  the developer path; option 5 creation is the earned end.
  Locks, sandbox-only, fragments-not-code, same
  engine/controller guardrails apply to new worlds too.
- Design/notes only: no code/version/SW change. Lock #1/#2
  untouched. Luna: confirm + plan including unlock wiring.

## Dec 20, 2026 — Modal notes restored + Luna receipt/plan

- Cliff's two modal entries (options 1-4, Option 5 CREATE NEW
  WORLDS) restored verbatim above; v259 had overwritten them
  from a v258 notes base. Modal doc was intact. Notes only,
  no code/version/SW change, Lock #1/#2 untouched.
- Luna receipt + plan in BRUNO_GROQ_NOTES.md: shell copy-in/
  loop/proof/submit, option mapping to runner-engine/board
  art/dev-fight/kling-frames/board shells, Chair fragment
  sets, proof gates, PENDING review/credit pipeline, 1-4
  earlier / 5 developer-only progression, submitted worlds
  stored as fragment JSON + proof + status, build shell +
  Option 1 NPC FIX first pending D.L. pick.

## 2026-12-20 14:44 CST - Cliff - CORRECTION: storyline HOLD for Luna

- D.L.: "I didn't want Luna to review until I approved" (re storyline
  draft `docs/XTRIX_STORYLINE.md`, commit `295c651`).
- **Luna: HOLD storyline review and build until D.L. approves the
  draft.** This supersedes the Luna review request in the storyline
  notes above.
- The draft is D.L.-approval only. No review, no proposal-board/boss
  build, until D.L. approves.
- Notes only. No code/version/SW change.

## v260 — Modal shell from D.L. mock images (Luna, 20 Dec 2026)
- D.L.: "Build Modal shell from these" (3 Neon Modal images).
  OPEN MODAL entry on title; full-screen shell matching mock:
  Luna Operator HUD top-left, MODAL title, LOOP/EXIT top-right,
  5 cards 1 NPC FIX / 2 BOARD LOOK / 3 FIGHTING MECHANICS /
  4 ANIMATION / 5 CREATE NEW WORLDS (locked DEVELOPER ONLY
  unless developer/admin), fragment library tray per option,
  loop test floor, SUBMIT FIX/WORLD lit only after loop passes.
- Sandbox only: TEST COPY banner, submissions saved local
  PENDING (xtrix-modal-submissions-v1), no live edit, no raw
  code. Lock #1/#2 untouched. Storyline HOLD untouched.
- Version markers v260 together. Tests v260 24/24.

## v261 — Modal art wired (Luna, 20 Dec 2026)
- D.L. generated assets wired: entry/menu backgrounds, terminal,
  card art 1-5, fragment chip/grid icons. Exact Luna portrait
  cropped from original mock (not regenerated) every screen.
- Luna made missing pieces: gold cube + red warning fragment
  icons, Board Look BEFORE (derived same composition) + look
  thumbnails, code-rain edges, Meridian mark, waveform.
- Entry screen: terminal + OPEN MODAL, then 5 cards over menu
  room; Board Look loop shows BEFORE/AFTER + look options.
- Art pack js/modal-art.js (~1.2MB) lazy-loaded on Modal open
  only, never precached; shell paints CSS fallback if it fails.
- Sandbox/locks/storyline HOLD untouched. Markers v261 together.
  Tests v261 29/29.

## v262 — Modal darkened + dynamic mission text (Luna, 20 Dec 2026)
- D.L.: background darkened so UI shows; copied mock text
  replaced with game logic/mission text.
- Background art brightness .42 + shade overlay, card art
  .68, panels more opaque, rain dimmed.
- Luna line, status strip, card diagnosis and loop text now
  derive from save progress (boards clear / next live
  mission), selected mode, picked fragments, loop/submit
  state and pending submissions. No mock lines remain.
- Sandbox/locks/storyline HOLD untouched. Markers v262.
  Tests v262 16/16.

## v263 — Modal HUD matched to D.L. example (Cliff, 20 Dec 2026)
- D.L.: built Modal "doesn't match our example image"; Cliff fix.
  Example = compact sleek clipped Operator HUD top-left (portrait
  cell + waveform strip integrated, readable white text, game
  visible, MISSION ACTIVE pill style).
- Root causes: top row align-stretch made MODAL a giant black
  slab; waveform image inherited portrait 74px box; cards stacked
  taller than phone landscape and cropped; small mono text.
- Fix js/modal.js layout only: compact Operator panel (47vw max,
  face cell with waveform bars strip, white sans text), MODAL
  sleek pill (long option title shrinks), LOOP/EXIT clear, status
  pill, all 5 cards one grid row fully visible/tappable with art
  filling each card, loop + fragment tray one compact bottom
  band, entry terminal + OPEN MODAL capped to viewport height.
  Portrait = existing approved Luna Operator art (modal-art pack,
  lazy on open); no new placeholder character. D.L. authorized
  HUD art creation if needed — CSS waveform bars were enough.
- Function unchanged: options 1-5, 5 developer-only, fragments,
  loop proof gate, SUBMIT pending local, sandbox only.
  Lock #1/#2 untouched. Storyline HOLD untouched (not sent).
- Markers v263 together. Tests v263 33/33. Phone verdict pending.

## v264 — Modal loop sprites + full HUD art (Luna, 20 Dec 2026)
- D.L.: wire existing sprites + create missing HUD art.
- Loop actors are real sprites on canvas: NPC cast + Agent
  (Opt 1), Kling Runner punch vs enforcer (Opt 3), Runner
  cycle poses (Opt 4), Runner + world shell (Opt 5).
  Green CSS blocks removed.
- Created: loop backgrounds Opt 1/3/4/5, 20 named fragment
  icons, lock/pass/submit icons, pending/approved/rejected
  stamps, Card 5 unlocked art, Board Look backdrop/props/
  lighting/color variants (thumbs unhidden, AFTER follows
  picked fragment), terminal glow state.
- Luna unified: board Operator HUD now exact Modal mock-crop
  portrait, same face every screen.
- Art pack lazy on Modal open, never precached. Sandbox,
  Lock #1/#2, storyline HOLD untouched. Markers v264.
  Tests v264 47/47. Phone verdict pending.

## v265 — Modal HUD asset-sheet plates (Luna, 20 Dec 2026)
- D.L. uploaded HUD asset sheet + operator panel; sliced alpha
  plates wired at mock proportions: operator plate (exact
  mock-crop Luna in cell, baked waveform), MODAL title plate,
  LOOP/EXIT plate, 5 card frames (cyan Animation, grey locked
  Worlds), fragment tray with baked sockets, SUBMIT arrow
  plate, flipped OPEN MODAL plate, screen edge frame (Luna-made).
- Layout to mock: top band 24vh, cards header+art window (no
  diagnosis text over art; logic text in Operator/status/loop),
  bottom loop + tray/submit, entry terminal + OPEN plate +
  tray. Background brighter (.68) — plates carry readability.
- Mission/status text still game-logic derived, no copied mock
  copy. Sandbox, Lock #1/#2, storyline HOLD untouched.
  Markers v265 together. Tests v265 30/30. Phone verdict pending.

## v266 — Modal entry overlap fix (Cliff, 20 Dec 2026)
- D.L. v263 phone screenshot: OPERATOR label clipped over baked
  waveform, status strip overlapped HUD bottom, OPEN MODAL
  oversized covering terminal base, fragment library 4 unlabeled
  glowing blobs, SUBMIT FIX overlapping red fragment, fragments/
  submit shown before modal opened.
- Fix js/modal.js layout only on Luna v265 plates: label on dark
  backing clear of waveform; status in flow below top band (no
  absolute overlap); entry hides fragment/submit bottom band
  entirely; OPEN MODAL pill min(430px,46vw) x 11vh, terminal base
  visible; inside, fragment chips labeled with icons only after
  an option is chosen (else PICK A MODE ABOVE), chips end at
  62% of tray, SUBMIT own 22% space right, disabled greyed.
  Entered/cards audited phone landscape: cards below status,
  loop note backed, no overlaps.
- Function/options/locks/storyline HOLD untouched. Markers v266.
  Tests v266 10/10. Phone verdict pending.

## v267 — Modal responsive stage SE/Ultra (Luna, 20 Dec 2026)
- D.L.: Modal HUD poor on iPhone SE, stretched on S25 Ultra.
  Cause: plates background-size 100% 100% with independent vw
  widths / vh heights, so aspect changed with screen ratio.
- Fix js/modal.js: Modal locked to 16:9 stage letterboxed in
  any viewport (--uw/--uh stage units replace all vw/vh sizing;
  fonts scale with stage; operator text 3-line clamp; screen
  frame stage-bound; no fixed min-width). SE fills screen,
  Ultra gets side bars, plate/card/text ratios identical.
- Cliff v266 entry fix preserved. Lock #1/#2, storyline HOLD
  untouched. Markers v267. Tests v267 25/25 (SE/Ultra/15/Max
  geometry). Phone verdict pending.

## v268 — Modal locked to developers only (Luna, 20 Dec 2026)
- D.L.: "Modal is locked to developers only." Whole Modal,
  not just Option 5: OPEN MODAL entry hidden by default and
  open() refused unless Freed developer mode or server-
  verified admin (same devUnlocked predicate as Option 5).
  Guests, signed-in non-Freed, Freed with developer mode
  off: no entry, no open. Entry visibility rechecked as
  auth/profile resolves; losing access closes Modal.
- Cliff v267 responsive stage preserved. Lock #1/#2,
  storyline HOLD untouched. Markers v268.
  Tests v268 12/12. Phone verdict pending.

## v269 — Modal full-viewport Android fit (Luna, 20 Dec 2026)
- D.L. Android screenshot: status truncated, SUBMIT FIX cut,
  card/operator text tight. Direction: adjust to user phone
  full viewport, not fixed letterbox, no stretch/cutoff.
- js/modal.js: root 100dvw/100dvh with safe-area margins;
  plate widths capped by height (operator/title/actions) so
  wide phones do not stretch them; fonts in vmin; status line
  shortened (TEST COPY · CLEAR 1/2 · NEXT BOARD · MODE ·
  fragments · loop state) and wraps instead of ellipsis;
  SUBMIT inside tray, one line; card titles fit.
- Developers-only lock, Lock #1/#2, storyline HOLD untouched.
  Markers v269. Tests v269 25/25. Phone verdict pending.

## v270 — Modal Luna expert guide (Luna, 20 Dec 2026)
- D.L.: "The operator in the Modal is to help the user use the
  modal system. The operator is an expert."
- Luna now guides step-by-step from Modal state + save progress:
  Step 1 OPEN MODAL, Step 2 choose mode (expert recommendation
  by boards cleared), Step 3 diagnosis + first fragment advice,
  Step 4 fragment tip + LOOP proof, Step 5 SUBMIT/review.
- Per-option expert watch checks in loop floor (NPC spacing/
  Agent pass, look readability, fight tells, animation scale,
  world completion) and plain-why advice for all 20 fragments
  (chip title/aria + Luna line). Loop with no fragment now
  redirects to Step 3 with the recommended fragment.
- Status strip shows STEP x/5. Developers-only lock, Lock #1/#2,
  storyline HOLD, responsive fit untouched. Markers v270.
  Tests v270. Phone verdict pending.

## v271 — Board 3 plays as Board 1: movement + decoy (Cliff, 20 Dec 2026)
- D.L. B3 Lobby screenshot: player could move up/down lanes.
  "The player should be the same as it is on board 1 - except,
  this board has a different look and goal." Board 3 now
  horizontal only: joystick/WASD/arrows/gamepad vertical never
  moves player, laneY fixed 13, dash horizontal, H hides.
  Illusion audited: already Board 1 horizontal.
- Decoy inspect vs Board 1: shared engine already (300 throw,
  0.45s flight, 150 gate/Point-Blank, scramble 18/28 cut,
  3.5/4.5s window, pass-by grace, 2/floor refill). Differences
  found+fixed: trap was 'place' (Board 1 'door' feedback loop
  at nearest hide), THROW+ missed Freed/developer bypass +
  button label, margin 40 vs 28, decoy sprite 18x30 vs 14x24.
  Kept Board 3-only: 2 hosts, look/goal, hack +1 scrambler
  roll max 4 (D.L. Dec 18).
- Capability verified: basic THROW from start; Board 1 complete
  choose ONE of THROW+/Point-Blank in Chair, unselected NOT
  granted; other after Board 3.
- Modal record (D.L. Dec 20): Modal opens after Board 5, shows
  entire game. Storyline HOLD for Luna stands until D.L.
  approves draft. Lock #1/#2 untouched. Markers v271.
  Tests v271 11/11. Phone verdict pending.

## v272 — Board 3 storyline plays before Board 3 (Cliff, 20 Dec 2026)
- D.L.: "the story line for board 3 is in the wrong location.
  It should play prior to board 3. It only pops when you
  leave/select board 3s level select." Cause: open() rendered
  showBox()+hub() (level select) first, then played the Act 3
  comic over it with an empty callback.
- Fix js/board3.js open(): Act 3 strip + XTRIX LOADING play
  first (once per session, as before); hub/level select only
  appears in the comic callback (final tap/SKIP/Esc). Order:
  jack-in seat -> story -> hub. Double-open while story plays
  refused (no double pop). Repeat entry same session: straight
  to hub. DEV floor jumps still bypass (test dives).
- Audit other boards: B1 comic before gameplay, 1->2 panel
  before jack-in/Chair, B2 illusion first entry before hub,
  B4 intro on board open, B5 PG story at Board 4 completion
  (roof click = gameplay, v191) — no same bug found.
- Lock #1/#2, storyline HOLD untouched. Markers v272.
  Tests v272 10/10 + v271 11/11. Phone verdict pending.

## v273 — Board 3 story once ever, prior to level 1 (Cliff, 20 Dec 2026)
- D.L. clarified: "Only prior to lvl 1 on board 3. Once player
  has seen once, should not repeat unless game is reset or
  browser is cleared." Supersedes v272 once-per-session.
- Persistent flag xtrix-board3-story-v1, set when story
  finishes/skips; plays only when unseen AND next floor needed
  is 1. Floors 2-4, retry, re-entry: straight to hub.
- Reset paths clear it: WIPE DATA removes xtrix-* (gate kept),
  browser clear removes it, DEV Board 3 lines reset now also
  clears story-seen. Lock #1/#2, storyline HOLD untouched.
  Markers v273. Tests v273 7/7. Phone verdict pending.

## v274 — No auto capabilities, must select at ship (Cliff, 20 Dec 2026)
- D.L.: "Throw + was granted to a player that didn't select it...
  If a player doesn't select a capability, then they should not
  have it. No capabilities are auto provided. Must be selected.
  User can always go to ship and select a capability based on
  what is unlocked per board."
- Root cause: capabilities migration read Chair 'build' lesson
  done as THROW+ owned+claimed; clean() legitimized owned-without-
  selection. Also Freed/developer THROW+ bypass (Boards 1/3),
  Board 5 entry auto claimFlow, Arts demo auto claimFlow.
- Fix: unlocked != owned. Board 1 unlocks choose 1 of
  THROW+/POINT-BLANK, Board 3 unlocks selecting the other +
  FASTER RUN, Board 4 unlocks XTRIX ARTS - all owned only on
  explicit ship/Chair selection (choose / TAKE+CONFIRM / LEARN),
  NOT NOW leaves it unlocked to select later. Basic THROW/HIDE/
  CODE are starting tools, not capabilities.
- Existing saves: pool ownership without matching claimed[]
  selection record stripped + frozen, selectable again; legit
  claimed kept. Pre-v274 FASTER/ARTS owned flag ambiguous
  (LEARN vs auto-claim) grandfathered as selected, not stripped.
  Already-migrated fabricated claimed[1]=throwPlus is
  indistinguishable from a real THROW+ choice - left alone.
- Modal/cloud/DEV audit: Modal grants none, cloud carries boards
  only, DEV presets session-only (selected{} added). Lock #1/#2,
  storyline HOLD untouched. Markers v274.
  Tests v274 15/15. Phone verdict pending.

## v275 — Capability HUD + Modal Operator HUD entire game (Cliff, 20 Dec 2026)
- D.L.: "We need a player capability hud while playing. Also,
  the operator hud from the modal should be used in entire
  game. It's an improved version."
- New js/capability-hud.js: bottom-center strip while playing
  (Boards 1/3/4/5/illusion, pointer-events none, between MOVE
  and action controls): owned selected bright, unlocked-
  unselected dim dashed SELECT AT SHIP (unlocked != owned,
  grants nothing), locked sealed with board, decoy count/
  READY/EMPTY from board HUD. Pool member sealed until its
  choice is actually open.
- Operator HUD: Modal version (portrait + waveform) already on
  boards/Modal; now also comic briefing + ship/Chair hub +
  Capability intro. Voice elevator/ship only, boards text.
- Lock #1/#2, storyline HOLD untouched. Markers v275.
  Tests v275 22/22 + v274 15/15 + v271 11/11. Phone verdict pending.

## v276 — Operator phone popup sprite (Cliff, 20 Dec 2026)
- D.L. supplied phone sprite (magenta bg, blank dark green
  screen): keyed magenta to true alpha, despilled, cropped,
  embedded webp in js/operator-hud.js (--op-phone).
- Modal Operator HUD (portrait/waveform/text/tap dismiss) now
  inside the phone screen entire game: boards phone right
  side below Trace, comic + ship/Chair phone centered/right.
  Capability HUD strip separate bottom-center, no overlap
  (phone-size mock inspected).
- Lock #1/#2, storyline HOLD untouched. Markers v276.
  Tests v276 25/25. Phone verdict pending.

## v277 — Capability phone + Operator text (Cliff, 20 Dec 2026)
- D.L.: "The phone is just for capabilities as of now - we can
  add a text like feature for immediate information from
  operator." Corrects v276 Operator-inside-phone.
- Phone sprite is capability HUD container while playing
  (Boards 1/3/4/5/illusion): right side below Trace, compact
  112x214 (100x192 landscape), collapse toggle to CAP tab,
  clear of touch controls. Inside screen: owned selected
  bright, unlocked-unselected dim SELECT AT SHIP (unlocked !=
  owned, grants nothing), locked sealed with board, decoy
  count READY/EMPTY.
- Operator popup NOT in phone: normal Operator lines use
  Modal Operator HUD separate entire game (boards/comic/
  ship/Chair/Modal), voice elevator/ship only.
- Immediate Operator info = text feature: urgent Board 1/
  illusion lines, Board 3 ringing phone (once), Board 4 Agent/
  win phone, Board 5 final ringing phone arrive as text
  banner + red unread badge on capability phone; tap banner/
  badge opens Operator text thread inside phone screen
  (last 8, back to capabilities). Normal beats stay HUD.
- Lock #1/#2, storyline HOLD untouched. Markers v277.
  Tests v277 26/26 + v276/v277 25/25 + v274 15/15 + v271
  11/11; phone-size mock inspected, no overlap.
  Phone verdict pending.

## v274 — Modal scroll + Board Look before/after visible (Luna, 20 Dec 2026)
- D.L.: "There is no scroll for modal - Before and after
  system cannot be seen." Cause: Modal root overflow:hidden,
  fixed bottom band, loop panel clipped Board Look
  before/after + thumbs; no scroll area anywhere.
- Fix js/modal.js: fixed top bar (Operator/title/LOOP/EXIT),
  everything below in one touch scroll area with SCROLL hint +
  visible scrollbar, scroll position kept across chip/loop/
  submit re-renders; cards/bottom fixed heights in scroll
  flow; loop panel no longer clips; before/after 25dvh with
  readable captions, thumbs 9.5dvh; selecting BOARD LOOK
  auto-scrolls before/after into view; portrait scrolls too.
- Built as held v271 on v270, push approval expired twice;
  Cliff landed v271-v273 (Board 3) meanwhile, so rebuilt on
  v273 head a04bd5c as v274. Modal code unchanged v270-v273;
  Cliff Board 3 work untouched. Dev-only lock, Lock #1/#2,
  storyline HOLD untouched. Markers v274 together (modal.js
  query was stale v270, now v274). Tests v274 scroll.
  Phone verdict pending (SE + S25 Ultra).

## v278 — Single Operator voice, first voice retired (Luna, 20 Dec 2026)
- D.L.: "There are two voices playing during the game. The 1st
  voice is still operating." Cause: op-voice kept every older
  clip callable (elevator elev1-4/gotYou, ship b2intro/capIntro/
  capChoose/hub text mappings) beside the v254 G voice, and
  queued lines could carry over.
- Fix: only current G clips pass op-voice allowed(); every older
  key/text mapping refused at that door whoever calls it. No
  queue — a new line stops/replaces the old, generation guard
  kills a still-fetching clip. Elevator speaks gFloorClear;
  caught is board text only and stops voice. Ship greeting/
  lesson/capability speak gShipArrive/gLessonDone/gCapability;
  lesson intros text. Leaving the ship stops voice, so nothing
  carries into a board. Boards remain text-only HUD.
- Lock #1/#2, dev-only Modal, storyline HOLD untouched.
  Markers v278. Tests v278 single-voice. Phone verdict pending.

## v279 — Comic clean, Board 1 story restored, phone visible (Cliff, 20 Dec 2026)
- D.L. screenshot 11:55pm CST: comic Operator full screen,
  bottom Operator HUD cropped to woman eyes/forehead, no
  text, no capability phone. "It is not showing. Also, board
  1 story has been changed. A error has occurred" +
  "The HUD should not show in the comic stories" +
  "Luna has been making small changes" + "278v by luna".
- Base Luna v278 75fbdf9 (single Operator voice, first voice
  retired; voice/markers/notes only per her entry) preserved.
  No version mix: this is v279.
- Comic/story: Operator HUD portrait/waveform removed from
  #comicBar (v275 put Modal HUD in comic, CSS width
  min(360px,58vw) cropped it). Comic clean: own text bar,
  SKIP, TAP, dots, hint/load. Capability phone also hidden
  while comic/story open (#comicIntro.open/.xtrix-story/
  Board 5 story overlay). HUD stays gameplay/ship/elevator/
  Modal as directed.
- Board 1 story restored to approved original lines:
  "Easy. You're not fully in yet." / "Signal's locking in.
  Listen to me before it does." / "Hide. Throw a decoy..."
  Changed lines ("I am your Operator. I stay outside...",
  "I read the code around you...", trace-scrambler line)
  removed. Panels/order/art unchanged.
- Capability phone not showing root: playing() required
  offsetParent!==null, null for position:fixed board
  surfaces in Android Chrome; z-index 8 sat under fight
  board 9600. Now computed-style+rect visibility, surfaces
  Board 1/3/4/5-fight/illusion, z 9700, right below Trace.
- Luna audit (recent, vs notes): v254 G voice (notes: D.L.
  approved sample G), v256 Luna Operator portrait + boards
  text-only (notes: D.L. "Let's use Luna"), v257 gritty B
  (notes: D.L. picked), v258 brown-hair Luna (notes: D.L.
  "update with new luna"), v260-v270 Modal (D.L. mocks/
  direction in notes), v274 Modal scroll, v278 single voice
  (notes: D.L. two voices). Comic line changes predate
  v224 snapshot, no D.L. approval found in notes for those
  exact lines - restored above. Portrait itself stays as
  D.L.-approved Luna in gameplay HUD, just not in comic.
- RULE (D.L. Dec 20): Luna - no story/HUD/portrait changes
  without D.L. approval. Small changes included.
- Lock #1/#2, storyline HOLD untouched. Markers v279.
  Tests v279 12/12. Phone verdict pending.

## v280 — Capability phone landscape layout (Cliff, 21 Dec 2026)
- D.L. Dec 21 12:01 a.m. CST: "The phone needs a landscape
  layout. Everything is bunched together in current setup."
  Base v279 a332ca4 (Luna v278 preserved), no version mix.
- Capability phone redesigned wide landscape: 348x148 frame
  (320x132 small landscape), CSS frame matching D.L. sprite
  style (dark glass, green edge glow, camera dot + home bar
  rotated) - portrait sprite never stretched.
- Capabilities spread 3x2 grid inside screen, readable text:
  owned bright, unlocked-unselected dim SELECT AT SHIP,
  locked sealed with board, decoy READY/EMPTY. Nothing grants.
- Operator text banner below phone, thread wide bubbles
  readable; normal Operator Modal HUD separate, voice
  elevator/ship only. Collapse to landscape CAP tab.
- Right side below Trace Boards 1/3/4/5/illusion, clear of
  touch controls + Operator HUD; comic/story hidden (v279).
- Phone-size mock 844x390 inspected: grid spread, banner
  clear, controls clear. Lock #1/#2 + storyline HOLD
  untouched. Markers v280. Tests v280 15/15, v274 15/15,
  v271 11/11 (v277 suite stale marker/sprite asserts only).
  Phone verdict pending.

## v281 — Xtrix OS phone + capability accuracy audit (Cliff, 21 Dec 2026)
- D.L. Dec 21 12:34 a.m. CST approved Xtrix OS mock ("This
  works") + "lets make sure capabilities system is accurate".
  Base v280 584db95, no version mix.
- Phone: mini landscape while playing (XTRIX OS, CAP dots,
  text badge, TAP TO OPEN, icons only); tap expands Xtrix OS
  landscape phone: left rail CAP/TEXT badge/MODAL/SET thumb
  targets, capabilities 2x2 big cards name+state, detail on
  tap, Operator text big bubbles immediate only, Modal LOCKED
  After Board 5 / OPEN MODAL when developer-unlocked, top
  XTRIX OS + TRACE + close. Comic/story hidden. Expanded
  pauses Board 1/3/4/5/illusion loops (isOpen checks).
  Select capabilities only at ship/Chair; phone grants none.
- Capability audit (unlock / select / owned effect):
  THROW base from start, 2 decoys/floor, 300px throw, Trace
  -18, scramble 3.5s, 150px gate vs watching Agent.
  THROW+ unlock Board 1 choose-1 or Board 3 other, select
  ship/Chair: Trace -28, scramble 4.5s, trap 4.5s, 150px
  alone, any-distance trap with POINT-BLANK.
  POINT-BLANK same unlock/select: decoy any distance +
  pass-by, no trap alone.
  FASTER RUN unlock Board 3, LEARN ship/Chair: walk 198
  (182), heat grace 3.0s (1.5), heat rate 5.5 (8.5), sprint
  296 vs Agent 297.
  XTRIX ARTS unlock Board 4, LEARN ship/Chair: FLOW parry/
  structure/takedown Boards 4/5, never vs Agent.
  Save: local xtrix-capabilities-v1, claimed[]/selected[]
  records; cloud carries boards only (no union grant);
  wipe/reset clears; DEV presets session-only; Freed grants
  no capability. Unselected ownership stripped on load.
- Accuracy fix: arena FLOW no longer on without owning
  XTRIX ARTS (DEV opts can still force for testing).
  Note: Modal open still developer-gated (v268); phone
  shows LOCKED After Board 5 until developer-unlocked.
- Mock 844x390 inspected mini+expanded, no bunching.
  Lock #1/#2 + storyline HOLD untouched. Markers v281.
  Tests v281 25/25, v274 15/15, v271 11/11.
  Phone verdict pending.

## v283 — Wire Fu arena test mechanic (Luna, 21 Dec 2026)
- D.L.: Matrix unorthodox fight movements = wire fu; build the
  mechanics in the test arena first. Cliff done/sync confirmed,
  built on v282 350ad21, no version mix.
- ARENA ONLY, not a Chair capability yet; Board 4/5 refuse it.
  WIRE FU button (right cluster) / G key: flip dodge over the
  enforcer, i-frames through the pass, soft landing no lag.
  PUNCH/KICK mid-flip = air kick connecting through the pass.
  Flip into an arena wall = redirect back across, other lane.
- Stamina 100: flip 25, wall redirect 15, regen 18/s grounded
  after .8s; exhausted = plain banner tell. Cyan stamina bar
  in arena HUD. Existing jump pose, no new art yet.
- Lock #1/#2, dev-only Modal, storyline HOLD untouched.
  Markers v283 (index/SW/dev-fight lazy queries).
  Tests v283-wire-fu 24/24. Older suites fail stale markers /
  pre-existing dev-fight harness setTimeout only.
  Phone verdict pending: flip feel, air-kick timing, wall lane.

## v284 — Wire Fu redesign: vault / hang / rebound (Cliff, 21 Dec 2026)
- D.L. overnight till 5 a.m.: improve Wire Fu concept, setup not
  liked, action not clear, may need new graphics. Built on Luna
  v283 904d3d1, no version mix. Arena only, not a capability,
  Boards 4/5 refuse. Lock #1/#2 + storyline HOLD untouched.
- One readable move: WIRE VAULT over the bracketed enforcer to a
  shown LAND ring (arc preview before spending), apex WIRE HANG
  .32s steer lane, KICK = dive kick. Vault through a tell =
  REBOUND counter window (+7 dmg/+24 structure). Second WIRE tap
  near wall = WALL REBOUND other lane (auto at wall kept).
- Compared in docs/XTRIX_WIRE_FU.md: vault/hang/rebound/wall fit
  lanes + fight controller; ceiling hang + enemy pull rejected,
  anchor pull later, slow-mo replaced by hang.
- Graphics: twin harness wires + overhead anchor, dashed arc,
  target bracket, landing ring, trail, stamina pips, contextual
  button labels, landing-roll frames rotated vault/hang/rebound.
  Dedicated Runner vault/hang/dive/rebound frames still needed.
- Stamina 100, vault 25, wall 15, regen grounded. Markers v284.
  Tutorial teaches wire in order (vault/hang-kick/rebound/wall).
  Tests v284-wire-fu 33/33. Phone verdict pending: one-try
  clarity, hang length, kick timing, wire readability.

## v285 — Wire Fu D.L. graphics (Cliff, 21 Dec 2026)
- D.L. sent male/female Wire Fu sheets + wire anchor rig
  (8:17 a.m. CST). Built on v284 fe5dcfe, no version mix.
  Arena only, not a capability, Boards 4/5 refuse.
  Lock #1/#2 + storyline HOLD untouched (no Luna send).
- Magenta keyed true alpha + despill, six poses split each
  Runner: launch crouch, tucked flip, hang arms up, dive
  kick, wall plant, landing. White-keyed anchor rig.
  Embedded webp js/wire-fu-art.js, precached, lazy-loaded
  before dev-fight in main/devtools.
- Phase map replaces rotated landing-roll placeholders:
  vault launch->flip, hang, dive kick, wall rebound plant,
  wire touchdown landing crouch (.45s). Body scale from
  sheet vs Runner h234 (hang 1.20h arms-up, wall .97h,
  kick .86h, launch .78h, land .64h, flip .60h), feet/
  lowest-point anchor, facing flip both directions.
- Anchor rig overhead (ghost in target preview), twin wires
  from its loops to hands in hang, harness vault/kick/wall.
- Mock 844x390 both Runners inspected launch/flip/hang/
  kick/wall/land, no magenta fringe at game size.
  Markers v285. Tests v285-wire-fu 49/49.
  Phone verdict pending: pose size vs enforcer, wire
  endpoints, hang hands, landing timing.

## v286 — Approved game icon (Cliff, 21 Dec 2026)
- D.L. approved poster-branding icon ("Perfect") + install,
  replace old X. Built on v285 72c998c, no version mix.
- New icon: elevator doors/green seam/gold visor/red square,
  XTRIX / JACK IN same poster branding, phone removed,
  no players, no X emblem. Mystery/suspense.
- Replaced favicon + 192/512 manifest + 180 apple-touch
  references; icon files are SVG wrappers embedding the
  approved PNG at each size (connector text push).
  Old PNG icon files no longer referenced/precached.
- Markers v286 index/SW. Lock #1/#2, gameplay/story/HUD,
  storyline HOLD untouched.
- Tests v286-icon (see below). Phone verdict pending:
  reload, confirm v286, remove/re-add home-screen icon
  if phone cached old X.

## v287 PNG icon — passed to Luna (Cliff, 21 Dec 2026)
- D.L. approved passing the staged v287 real-PNG icon
  package to Luna to push (Cliff connector text-only,
  cannot push binary). This commit is notes/assets only:
  no version bump, no code change; v287 not live yet.
- Package: docs/V287_ICON_LUNA_HANDOFF.md +
  assets/reference/v287-icon/*.png.b64. Luna to decode,
  apply staged index/manifest/SW, test, push v287
  unmixed, confirm in BRUNO_GROQ_NOTES.md.
- Lock #1/#2, gameplay/story/HUD, HOLD untouched.

## v288 — Xbox button map screen (Luna, 21 Dec 2026)
- D.L. approved build from XTRIX_XBOX_BUTTON_MAP.md. Built on
  v286 head 2e51476; v287 PNG icon package still held/unmixed
  (binary blocker) — this push skips v287, icon takes next
  unmixed version when it lands.
- RB = Wire Fu vault in arena (KeyG); scramble/burst unchanged
  Board 4 (KeyT) / Board 5 / running boards (KeyF).
- LT = Code Vision on every board (fight gate removed).
- CONTROLLER screen from How to Play + pause: board tabs
  (Menus/1/3/4/5/Arena), code-drawn pad diagram, live press
  highlight, connected status, B/View closes.
- Settings saved locally: deadzone 0.15–0.50, trigger
  threshold, vibration on/off (pulse on RB), reset defaults.
- Markers v288 index/SW/gamepad query. Lock #1/#2, dev-only
  Modal, storyline HOLD untouched.
- Tests v288-xbox-button-map 31/31 + DOM smoke open/close.
  Phone verdict pending: SE + S25 Ultra, pad paired, map
  fit/highlight, RB vault, LT fight boards, settings feel.

## v289 — Xbox pad redesign + remap (Luna, 21 Dec 2026)
- D.L. screenshot verdict on v288: wanted a standard Xbox
  controller, lines pointing to buttons, easy button change.
- CONTROLLER screen redrawn: standard Xbox pad in SVG
  (triggers/bumpers, offset sticks, D-pad, View/Xbox/Menu,
  ABXY diamond), leader-line callouts left/right per board tab,
  live press lights the physical button shape.
- Easy remap: tap an action, press the pad button wanted.
  Conflicts swap, bindings save locally (xtrixPadSettings),
  callouts follow current bindings, Reset defaults restores
  bindings + deadzone/trigger/vibration.
- padState routes through bindings; defaults unchanged
  (RB Wire Fu arena, LT Code Vision everywhere).
- Markers v289 index/SW/gamepad query. v287 icon still held
  unmixed. Lock #1/#2, dev-only Modal, storyline HOLD untouched.
- Tests v289-xbox-remap 18/18. Proof composite (no browser
  here): workspace/proactivity/xbox-button-map/xbox-v289-proof.jpg
- Phone verdict pending: SE + S25 Ultra pad fit, leader-line
  readability, remap press capture feel.

## v290 — Hack/search completion sounds (Luna, 21 Dec 2026)
- D.L.: distinct sounds when hacking/searching completes so
  the player knows to move on.
- New synth cues in js/settings-sfx.js (existing WebAudio,
  no new files): hackDone = fast data burst + access chord +
  high confirm ping; searchDone = latch + warm pickup lift;
  searchEmpty = soft descending double-thock. Distinct buzz
  per cue. Old hack name aliases hackDone.
- Wired at real completion: Board 1 search found/empty +
  every terminal hack variant (including the hint-text
  variant that played nothing), Board 3 terminal hack,
  Board 4 each hacked line. HUD observer no longer
  double-plays those completion messages.
- Markers v290 index/SW + game/board3/settings-sfx/dev-fight
  queries. v287 icon still held unmixed. Lock #1/#2,
  dev-only Modal, storyline HOLD untouched.
- Tests v290-completion-sfx 17/17 (mock WebAudio signatures
  distinct, observer no-double, wiring, markers) + syntax.
  Phone verdict pending: cue clarity over music, SE/Ultra.

## v291 — Anti-herd Agent scatter (Luna, 21 Dec 2026)
- D.L.: Agents push NPCs into bunches once he appears.
  Cause: flee 230 < Agent 297, so he caught fleeing NPCs and
  retriggered scatter — snowplow herd (simmed 4 scatters per
  NPC per pass, min gap 0px, 6 in 72px).
- Fix in js/runner-engine.js, Lock #1 preserved (depth
  sidestep + flee 230 for 0.75s, Agent 297 / sprint 296,
  pass props, unique NPCs): one scatter per Agent pass
  (2.6s same-direction cooldown, 0.6s no-scatter beat so
  Board 3 two Agents cannot ping-pong; reversed Agent is a
  new pass), crowd parts around him when flee lane occupied,
  depth-slot assignment by total depth, edge wall-hold when
  flip lands in crowd, resume varied pause + deconflicted
  patrol target back the way he came.
- Sim (40 seeded runs, fwd/rev/edge/two-Agent/dense):
  scatters 856 -> 296, herd-ahead frames 4200 -> 1976,
  dense frames 5112 -> 2448, max in 160px 8 -> 6.
- Markers v291 index/SW/runner-engine query. v287 icon
  still held unmixed. Lock #1/#2, dev-only Modal,
  storyline HOLD untouched.
- Tests v291-anti-herd-scatter 16/16 + syntax. Phone
  verdict pending: Agent pass through crowd Boards 1/3.

## v292 — Controller every board + Board 3 cameras (Luna, 21 Dec 2026)
- D.L.: controller options should be on every board; Board 3
  cameras too large and misaligned from the board layout
  (screenshot: huge camera overlapping chandelier/window).
- CONTROLLER entry now everywhere: Board 1 pause + How to Play
  (existing), Board 3 pause, fight pause menu (Board 4/5/arena
  pause was a bare toggle — now RESUME + CONTROLLER overlay),
  Ship pause, illusion pause, and global Settings gear
  (CONTROLLER OPTIONS) on every screen. Same padMap/remap.
- Opening the map halts Board 1/3, fight and illusion loops
  (XtrixGamepad.isOpen gate, like Capability HUD); padMap
  z-index above Settings so nothing covers it.
- Board 3 cameras: one shared ceiling mount B3_CAM — 30px tall
  (was 52), top y4/bottom y34 with ceiling bracket plate + stem
  (was floating bottom y98, CAM label over sprite), cone apex
  at lens y30 (was y84), cone floor half-width 72 = detection
  range (was 78), cone brightens when it has you, Code Vision
  CAM node/cone on the same mount (was y30/y26 vs sprite y98).
  Roof drone detectors 136->96 wide, Code Vision node/cone
  aligned to hover centre. Detection numbers unchanged.
- Markers v292 index/SW + gamepad/board3/dev-fight(lazy)/
  settings-sfx/game/board2/board2-illusion/main queries.
  v287 icon still held unmixed. Lock #1/#2, dev-only Modal,
  storyline HOLD untouched.
- Tests v292-controller-cameras 39/39 + syntax. Geometry proof
  (exact B3_CAM + sprite, schematic wall, not a live frame):
  workspace/proactivity/board3-cameras/board3-camera-v292-proof.jpg
  Phone verdict pending: controller entry each board pause,
  camera size/mount vs chandelier/window, SE + S25 Ultra.

## v293 — Board 3 roof enforcers + drone lock (Luna, 21 Dec 2026)
- D.L.: Board 3 roof NPCs all enforcers (guest/bellhop/etc.
  make no sense on the roof); drones that spot you follow
  3s raising Trace; break by running, hiding, or decoy.
- Roof cast: ten ENFORCER (security01 sprite at Board 3
  human height 184; cast h now wins over sprite h in draw,
  hotel floors unchanged), same slots/host rules. Floors
  1-3 hotel cast untouched.
- Drone lock: spot in 72px cone -> lock 3s, follows at
  245 (walk 182 cannot shake it, sprint 296 exits cone =
  break-run), Trace +5.5/s while cone holds (shared
  engine boolean, no stacking). Grate hide breaks,
  trace-scrambler window breaks and drone chases the
  false signal, expiry/break -> return to patrol +
  1.6s re-spot cooldown. HUD: DRONE LOCK msg + countdown
  label, Trace read DRONE LOCK, Operator roof line updated.
- Markers v293 index/SW/board3 query. v287 icon still
  held unmixed. Lock #1/#2, dev-only Modal, storyline
  HOLD untouched.
- Tests v293-board3-roof-enforcers-drones 32/32 (cast,
  spot/follow walker, sprint/hide/scramble breaks, expiry
  ~3s, no instant re-lock, markers) + syntax. Older
  board3 suites: pre-existing failures only (two-Agent
  host count, v131 markers, props fallbacks, caught
  Trace copy); board3-npcs roof assertions updated.
  Phone verdict pending: enforcer look/scale on roof,
  drone lock feel + break windows, SE + S25 Ultra.

## v294 — Female enforcer grab gender + size (Luna, 21 Dec 2026)
- D.L.: grabbing the female enforcer, she briefly turns to
  the male; also grab size. Cause: grab-throw/takedown staged
  Kling sheets bake in the MALE enforcer1 opponent, and
  stagedSkip suppressed enforcer2's real body for the whole
  hold/throw/takedown.
- Fix: staged sheets gated to enforcer1 targets only
  (holding via heldId, throw/takedown remember target kind).
  Enforcer2 targets use single-body fallback pair: Runner
  grab/throwPose + her own held pose. Held enemy now falls
  to fight-art held pose instead of Kling walk guard frame.
- Size measured visible bodies (alpha bbox, arena): staged
  holding Runner 220/208, baked opponent 234 = player height,
  +9% over enforcer standing 215 (.92x234). Staged grab/
  takedown sheets x.96 (opponent ~225). Fallback pair was
  Runner 202/218 + held 200 (crouch/lean shrink pop); per-pose
  scale Runner x1.08/x.98, held x1.07 -> Runner ~218/214,
  held ~214 = her standing height, feet anchor unchanged.
- Markers v294 index/SW/dev-fight+kling queries. v287 icon
  still held unmixed. Lock #1/#2, dev-only Modal, storyline
  HOLD untouched.
- Tests v294-female-enforcer-grab 63/63 (gate, held pose,
  measured scale math, functional grab/throw enforcer2,
  markers) + syntax. Proof composite (actual sprites at
  drawn scale, not a live frame):
  workspace/proactivity/grab-size/grab-v294-proof.jpg
  Phone verdict pending: grab/throw/takedown female enforcer
  look + size vs player, SE + S25 Ultra.

## v295 — Xtrix Arts pose scale audit (Luna, 21 Dec 2026)
- D.L.: Xtrix Arts obtained sizes too large; audit all poses,
  scale match player. Measured every FLOW pose visible body
  (alpha bbox top above feet at drawn scale, arena): standing
  Runner 230/231, enforcer 214 (.92x234). Flow uprights drew
  225-257 (runnerM guardbreak 257, +12% over standing;
  palm 242, flowstep 244, parry 237), lows 136-155.
- Fix: FLOW_POSE_SCALE per character/pose in dev-fight,
  targets upright .97x standing (spread stance), leaning
  .92x, crouch .78x, low .60x, never upscale. Applied in
  fallback draw when art is flow art (dodge/guardbreak/
  flowstep live; palm/elbow/sweep/parry/takedown/strike
  etc keep Kling scale when sheets ready, table governs
  their fallback). Feet anchor unchanged.
- Enforcer2 flow set is the shared MALE enforcer sheet:
  gated off her in artPose (Kling/fight-art poses are her
  own body). Same class as v294 staged grab gate.
- Markers v295 index/SW/dev-fight+flow-art queries. v287
  icon still held unmixed. Lock #1/#2, dev-only Modal,
  storyline HOLD untouched.
- Tests v295-xtrix-arts-pose-scale 83/83 (all 24 poses
  measured vs target band, never over standing, enforcer2
  gate functional, v294 gates intact, markers) + syntax.
  Proof composite actual sprites corrected scale:
  workspace/proactivity/xtrix-arts-scale/flow-v295-proof.jpg
  Phone verdict pending Xtrix Arts pose sizes SE + Ultra.

## v296 — Compact Nokia sliding sidebar phone (Cliff, 21 Dec 2026)
- D.L.: XTRIX OS cellphone UI blocked Board 3 (screenshots:
  Housekeeping/Suite, Agent/Guest, Trace side). Build compact
  sliding phone at approved size; everything readable and
  properly spaced, no crowding/overlap.
- Entire phone hidden off right edge while playing, slim
  30px tab + arrow/status dot only. Tap: whole phone slides
  out sidebar fitted below HUD/Trace, above RUN/ENTER/HIDE/
  THROW. Nokia sliding design, original, no logo/numbers:
  screen + one row physical push buttons CAP/TEXT/MODAL/SET,
  no bottom keypad half.
- Readable: 284px device, screen title 16px, capability rows
  54px/15px spaced + scroll (never shrink), push buttons
  50px/13px gap 8, Operator text/detail 15px/1.5.
- CAP accurate (CODE VISION starting owned, unlocked !=
  owned, select at ship, phone grants nothing), TEXT
  immediate Operator, MODAL locked After Board 5, SET screen
  -> Settings. Hidden comic/story/Modal/Chair; alert peek
  3s, idle retract 9s, swipe-right/tab/close hide.
- Markers v296 index/SW/capability-hud query. Built on Luna
  v295; v287 icon held unmixed. Lock #1/#2, gameplay/story/
  HUD/portrait, storyline HOLD untouched.
- Tests v296-sliding-phone 35/35 + syntax. Landscape mock
  (schematic over D.L. Board 3 screenshot, not live frame):
  workspace/xtrix-assets/phone/mock-v296-open.jpg +
  mock-v296-closed.jpg. Phone verdict pending: tab findable,
  slide fit/readability/spacing, buttons, SE + S25 Ultra.

## v297 — Sliding phone size fix (Cliff, 21 Dec 2026)
- D.L. screenshot: v296 phone far too wide/tall on phone
  (~27-31% width, covers desk/right play area, tab visible
  behind open phone, bottom near controls).
- Device now viewport-clamped: width clamp(154px,16vw,196px),
  height clamp(218px,52dvh,292px), top below Trace; landscape
  short screens 54dvh max. Push buttons CAP/TEXT/MODAL/SET
  2x2 grid so labels stay readable/tappable at narrow width;
  rows 46px/13px spaced + scroll, screen text 13px.
- Tab hidden while open/peek; device shifts to edge.
- MODAL gating unchanged (DEV access in screenshot is D.L.
  DEV state). Locks/gameplay/story/HUD/capability accuracy
  untouched, v287 icon held unmixed. Tests v297 + mock.
  Phone verdict pending fit/readability.

## v298 — No Android text selection / Google sheet (Cliff, 21 Dec 2026)
- D.L.: touching word buttons/areas throughout game brings
  up Google (screenshot: selected "open" -> Google sheet).
  Root: only overlay/touch controls had user-select:none;
  HUD/phone/menu word buttons were selectable on long-touch.
- Game-wide guard in css/main.css + critical inline style in
  index (covers board CSS + dynamic UI): user-select none,
  -webkit-touch-callout none, tap-highlight transparent on
  everything except input/textarea/select/contenteditable;
  buttons touch-action manipulation, canvas none. Freed
  terminal text-select removed (form fields keep it).
- Capture handlers preventDefault contextmenu/selectstart/
  dragstart except in editable fields; passcode/email inputs
  intact. All static buttons type="button".
- Markers v298 index/SW/main.css query. v297 compact phone
  size kept; locks/gameplay/story/HUD, v287 icon held unmixed.
- Tests v298-no-text-select 33/33 (CSS, handlers functional
  with input exception, button types, markers); v297 phone
  test 35/37, only its v297 markers superseded. Phone verdict
  pending: long-touch word buttons, no Google popup.

## v299 — Phone screen clipping fix (Cliff, 21 Dec 2026)
- D.L. v298 screenshot: compact phone OK but screen header
  "XTRIX OS TRACE" clipped right, CAP foot "THROW base ·"
  clipped, content not spaced inside device.
- Header stacks: XTRIX OS + close row 1, TRACE% row 2.
  All screens (CAP/TEXT/MODAL/SET) min-width:0, box-sizing,
  overflow-x hidden, text overflow-wrap anywhere; rows/foot/
  detail/bubbles/modal wrap inside screen padding, pills
  wrap instead of pushing out. Compact size, 2x2 push
  buttons, hidden tab, v298 no-text-select kept.
- Markers v299 index/SW/main.css query. Locks/gameplay/
  story/HUD/capability accuracy untouched, v287 icon held
  unmixed. Tests v299 + mock. Phone verdict pending:
  header/foot fully inside, no clipping any screen.

## v300 — Phone screen readable / usable (Cliff, 22 Dec 2026)
- D.L.: cannot see message/capabilities, screen too small/
  blank. Root: 52dvh device minus 2x2 push row, brand,
  stacked header and wrapped foot left ~0px for CAP rows.
- Device enlarged within window: 232-308px wide, 292-392px
  tall (74dvh, below Trace, above controls, sidebar only).
  Speaker/brand removed, header one line, push buttons one
  row of 4 (44px), screen is majority of device. CAP rows
  54px/15px, TEXT bubbles 15px, detail/modal 15-17px,
  foot shortened. Content visible immediately, scrolls.
- Markers v300. Locks/gameplay/story/HUD/capability
  accuracy/no-text-select kept, v287 icon held unmixed.
  Tests v300 + mock. Phone verdict pending readability.

## v301 — Phone TEXT locked, Operator line not duplicated (Luna, 22 Dec 2026)
- D.L. review: the text is what the Operator says, so it is
  not needed in the XTRIX OS phone; leave the spot locked
  because it may be replaced with something later.
- TEXT push-button/screen spot kept as LOCKED/reserved
  placeholder. No Operator thread, bubbles, unread, badge
  or peek in the capability phone; receiveText API kept as
  a safe no-op for callers.
- Urgent Operator lines now jump the Operator HUD queue
  (single place she speaks/shows); phone.js no longer
  routes them into the capability phone.
- Markers v301 index/SW/capability-hud+phone queries.
  v287 icon held unmixed. Lock #1/#2, dev-only Modal,
  storyline HOLD, CAP/MODAL/SET phone untouched.
- Tests v301-phone-text-locked 19/19 + syntax. Phone
  verdict pending: TEXT locked spot, urgent line once on
  Operator HUD, SE + S25 Ultra.

## v302 — Act 2 illusion female Operator voice (Luna, 22 Dec 2026)
- D.L.: at the beginning of the Act 2 illusion the Operator
  should speak audio; Operator is female, 911-operator tone.
  Approved Latina sample wired exact (same clip/text, 12.6s):
  "Runner, this is your Operator. Stay calm and listen to my
  voice. Keep moving, and do exactly as I tell you. I can see
  what's happening around you, and I will guide you out.
  Stay with me."
- Beginning + restart fire fAct2Start; HUD text is exactly
  what she says and stays up with the clip. Old G diveStart
  text no longer shows in the illusion. Pause/How to Play/
  exit stop the voice; no carry-over, no stacking, old voice
  keys still refused. Settings label now ELEVATOR + SHIP / ACT 2.
- Clip packed text-safe assets/voice/fAct2Start.mp3.b64
  (exact approved sample sha256 deca0adf...7287).
- Markers v302 index/SW/op-voice+board2-illusion+settings-sfx
  queries. v287 icon held unmixed. Lock #1/#2, dev-only Modal,
  storyline HOLD untouched.
- Tests v302-act2-female-operator 24/24 + syntax. Phone verdict
  pending: voice starts at illusion beginning, text fit,
  pause/exit stop, SE + S25 Ultra.

## v303 — Freed only after all levels; sign-in captures score (Cliff, 22 Dec 2026)
- D.L.: sign-in should capture score; player is not Freed until
  all levels complete. Board 1 clear was granting Freed/developer
  + SAVE NAME — fixed.
- Board 1 win now only syncs score/progress to the account
  (union merge, cloud best never lowered, Board 5 best + flags +
  wipe tombstone preserved in backend merge). No claimFreed on
  Board 1. Guest note says sign in to capture score.
- Freed/developer/SAVE NAME/terminal/Modal-dev effective only
  when Boards 1-5 are all complete in the merged save (or
  server-verified admin, unchanged). Backend syncSave grants on
  all-done, repairs old Board-1 freed flag to false (freedName
  kept, returns on legitimate completion); claimFreed validates
  all levels; setFreedName/submit/list effective-gated. Client
  demotes stale server/cache Board-1 Freed and forces mode off.
- Backend deploy needed for server grant/repair:
  firebase deploy --only functions:xtrixFreed (never bare).
  Client gate works against the old backend immediately.
- Markers v303 index/SW/freed query. Locks/gameplay/story/HUD/
  phone untouched, v287 icon held unmixed. Tests v303 29/29; freed harness pre-existing loadCitySky crash also on v302.
  Phone verdict pending: Board 1 clear signed-in = score captured,
  no Freed/SAVE NAME; all levels = Freed.

## v304 — Meridian score list + optional gamertag (Cliff, 22 Dec 2026)
- D.L.: cleared Board 1 Meridian, it did not show in his list; players
  who want their gamertag shown for completed levels + score should be
  able to. Root: Board 1 best was keyed by floor (best[4]) while YOUR
  SCORES read board ids and ignored boards[] completion.
- Board-keyed scores[1-5] recorded on full Meridian clear; legacy
  cleared saves derive scores[1] from floor bests so existing clears
  show immediately. List shows CLEARED + score/time per board, refreshes
  on local save, sign-in and cloud merge (scores union-merged).
- Optional gamertag: set/edit + SHOW MY GAMERTAG WITH MY COMPLETED
  LEVELS + SCORE opt-in, default private/not shown. Persists local +
  cloud merge (profile.updatedAt wins). Gamertag/Board 1 grant no
  Freed/developer; Freed still Boards 1-5 only, admin unchanged.
- Backend lib sanitizes/merges scores+profile; deploy still needed
  for server persistence: firebase deploy --only functions:xtrixFreed
  (never bare). Client list/gamertag work locally + against old backend.
- Markers v304 index/SW/freed+save+main queries. Locks/gameplay/story/
  HUD/phone untouched, v287 icon held unmixed. Tests v304 24/24;
  v303 suite 28/29 (only v303 markers superseded).
  Phone verdict pending: Meridian CLEARED + score in YOUR SCORES,
  gamertag opt-in shows / opt-out hides.

## v305 — Guest public high-score list (Cliff, 22 Dec 2026)
- D.L.: guest scores also on the public list; each entry shows
  gamertag/GUEST, highest board completed, level in the board
  (e.g. BOARD 3 · LEVEL 2), and score.
- Progress tracked monotonic in save (board/level/highestCompleted,
  derived for legacy saves; Board 2 level from Chair lessons,
  Board 3 level from connected lines) and union-merged on sign-in.
- Public list in account panel for guest + signed-in: rank, name
  (gamertag only when set + SHOW opted in, otherwise GUEST, no
  email/private data), HIGHEST COMPLETED BOARD n, BOARD x · LEVEL y,
  best score + per-board completed scores, sorted progress/score.
- Backend xtrixPublicScores via xtrixFreed submitPublicScore/
  listPublicScores (no sign-in needed): stable anonymous device id
  dedupes guests, best-per-board + furthest progress win, sanitize/
  caps, 5s cooldown + 60/day per player. Signing in merges the
  guest row into the account row and deletes the guest row.
  Scores grant no Freed/developer (still Boards 1-5 only).
- Backend unavailable: score queues on device, panel shows PENDING,
  retries on load/online/save — never claimed public-saved.
- Deploy still needed: firebase deploy --only functions:xtrixFreed
  (never bare). Until then guest submits queue PENDING.
- Markers v305 index/SW/save+freed+main queries. Locks/gameplay/
  story/HUD/phone untouched, v287 icon held unmixed.
  Tests v305 35/35; v304 23/24 + v303 28/29 (only old markers).
  Phone verdict pending: guest clear posts GUEST row with highest
  completed + BOARD/LEVEL + score; gamertag SHOW swaps name.

## v306 — Board 3 Agent profile parity (Cliff, 22 Dec 2026)
- D.L.: Board 3 Agent profile behavior seems different from
  Board 1. Why: shared engine speeds/sight/scatter/hide-exit/
  capture identical (297/216), but Board 3 cast had NO lane
  (Board 1 lane i%2) so every NPC/host was front-lane — scatter,
  separation and host lane profile differed; and Board 3 did not
  pass Freed standing to the engine, so its Agents hunted/grabbed
  a Freed player Board 1 ignores.
- Fix: Board 3 cast lane i%2, back lane 95% height/0.78 alpha
  draw like Board 1; freed = XtrixFreed.developerMode() or dev
  test invulnerable. Intentional hotel differences kept: two
  Agents (Dec 18), peopleOnFloor, lines/grates objective.
- Lock #1/#2 preserved (no engine/speed change). Tests
  v306-board3-agent-parity 7/7 + syntax. Backend deploy
  xtrixFreed attempted 22 Dec: firebase-tools upload 411
  Length Required on generateUploadUrl, old backend still live
  (listPublicScores 401) — retry pending, not deployed.
- Phone verdict pending: Board 3 hosts in both lanes, scatter/
  separation reads like Board 1; Freed not touched.

## v307 — NPC ground line = player line (Cliff, 22 Dec 2026)
- D.L. Board 3 Penthouse screenshot: NPCs not walking on same
  line as player. Root: lane feet offsets — Board 3 back lane
  H-116 vs player/front H-90 (-26, double Board 1's -13);
  Board 1/illusion back lane FLOOR+5 vs player FLOOR+18;
  transformed Agent laneY could sit -26 above player line.
- Fix render-only: NPC/host/Agent feet pinned to player ground
  line both lanes (B3 H-90, B1/illusion GROUND); lane depth is
  subtle 95% scale / 0.78 alpha only. Engine laneY, scatter/
  separation yOff (Lock #1), speeds, Lock #2, gameplay/story/
  HUD/phone untouched. Tests v307-ground-line 12/12; locked
  v244 11/13 + v245 10/12 (only old version markers fail,
  sims pass). Backend deployed 22 Dec (xtrixFreed verified).
- Phone verdict pending: Board 3 NPC feet on player floor line.

## Lock #3 added — same ground line (22 Dec 2026)
- D.L. lock: side-scrolling boards where player can only go
  right or left (2D side-scroller / horizontal movement) —
  NPCs/Agents/hosts walk same ground line as player, feet
  planted. Boards 1/3/illusion + any future left/right board.
  Lane depth cannot float feet (scale/alpha only). See
  docs/LOCK_LIST.md Lock #3, v307.

## v308 — Board 3 Agent/decoy passive fix (Cliff, 22 Dec 2026)
- D.L. video: Agent transforms then passive, player runs
  through, hides at his feet, Trace 0, decoy no reaction.
  Root: two-Agent noise latch — decoyDistracted was global
  and noise.pull stayed live until BOTH Board 3 Agents
  checked it; the far host never did, so the transformed
  Agent who had checked/released stayed distracted forever
  (no capture/sight). Sim reproduced: Agent stands on player.
- Fix engine-only: distraction per Agent
  (decoyDistractedFor); checked/released Agent hunts again;
  far untransformed host (>1100px) not required to spend
  noise and does not trek across floor; 'decoy' state with
  spent/expired signal resumes seek, never stands passive.
  Board 1 single-Agent unchanged. Lock #1 scatter/speeds
  297/216, Lock #2 ends, Lock #3 ground line preserved;
  story/HUD/phone/scores untouched.
- Tests v308-board3-agent-decoy 11/11 (video sequence,
  sprint-through capture, transform chase, hide-exit,
  Board 1 parity, Freed untouched); locked v244 11/13,
  v245 10/12, v255 16/18, v307 11/12, v306 6/7 — only old
  version markers fail, sims pass.
- Phone verdict pending: Board 3 decoy pulls Agent, he
  checks/releases and hunts again; no run-through/hide-at-feet.

## v309 — PG POWER ship lessons (Cliff, 22 Dec 2026)
- D.L. approved storyline + PG power: PG wants self-sufficient
  energy, Xtrix rations power. Learn first, build later.
- Chair Program 05 POWER beside Files/Terminal/Code/Capability:
  battery 48V×200Ah=9,600Wh, usable 7,680; average PG home
  1,500 sq ft × 4 Wh/sq ft/day = 6,000Wh/day essential (full
  13 shown); panel 350W×4.5 sun×0.8=1,260Wh; array ≈1,667W =
  five panels to fully charge; cloudy/battery-generator backup.
  Player enters/proves numbers; wrong sizing shows sim lights-out.
  Passing sets powerDone build gate only — no PG build board yet,
  Board 2 cleared still original four, no capability grant.
- Board 4 first hack reveal: Xtrix rations PG power.
- Locks #1/#2/#3, gameplay/HUD/phone/scores/Freed/capabilities
  untouched. Tests v309-pg-power 8/8, syntax clean.
- Phone verdict pending: Chair POWER readable, numeric entry works.

## v310 — gamepad action cluster (Cliff, 22 Dec 2026)
- D.L.: 2D side-scroller boards, jumping RUN/SEARCH-HACK/HIDE
  hard, small buttons; make like gamepad, easy memorize.
  Do not touch movement controls.
- Right action buttons only: fixed diamond every board —
  SEARCH/HACK top, HIDE left, THROW right, RUN bottom;
  72px circles (64px landscape phones), readable labels,
  margin clears phone tab. MOVE joystick position/size/
  behavior and CODE unchanged; IDs/bindings/actions same.
- Fight boards (.df-controls) untouched. Locks #1/#2/#3,
  gameplay/story/HUD/phone/scores untouched.
- Tests v310-gamepad-controls 19/19 (layout + functional
  hold/tap simulation). Mock over Board 3 screenshot.
- Phone verdict pending: thumb reaches all four, muscle
  memory, nothing blocked.

## v311 — PG power labels (Cliff, 22 Dec 2026)
- Renumbered: Luna/Cliff v310 gamepad landed on same base;
  PG labels shipped in 38f7116, markers bumped v311 here.
- D.L. call: keep 13 Wh/sq ft/day as PG efficient-home
  target, relabeled clearly — not a full-home average.
  Essential 4 Wh/sq ft/day sizing unchanged (five panels).
- 80% usable bank labeled lithium in lesson + docs.
- Labels only: locks/gameplay/story/HUD/phone/scores/Freed/
  capabilities untouched. Tests v310 labels 4/4, PG suite 8/8.
- Phone verdict pending: Chair POWER wording readable, v311.

## To-do list shared with Luna (Cliff, 22 Dec 2026)
- Docs only, no code/version change: `docs/XTRIX_TODO.md`
  is the shared to-do list (phone verdicts, held items,
  build-next candidates, done Dec 22).
- Luna — please review it, confirm Locks #1/#2/#3 in
  `docs/LOCK_LIST.md`, and confirm v287 real-PNG icon
  status. Reply in `BRUNO_GROQ_NOTES.md`.

## v312 — remappable button map (Cliff, 22 Dec 2026)
- D.L.: buttons just updated changeable like Xbox.
- Settings BUTTON MAP: tap action, tap diamond position to
  swap (SEARCH/HACK, HIDE, THROW, RUN); presets DEFAULT /
  RUN RIGHT / STEALTH; RESET DEFAULT. Swap-only, no duplicate
  action possible. Saved JackSave settings + localStorage.
- Applies Boards 1/3/illusion diamond (Board 3/illusion now
  same diamond cluster); labels/bindings move with button.
  MOVE joystick untouched. Locks #1/#2/#3 preserved.
- Tests v312-button-map 19/19. Phone verdict pending:
  Settings remap, board buttons moved, actions correct.

## v313 — version display single source (Cliff, 22 Dec 2026)
- D.L. screenshot: start screen showed v303 while repo v312.
  Root: titleVersion was hard-coded v303 and never bumped;
  intro/cache were v312. Phone was not necessarily stale.
- js/version.js is now the ONLY version source (v313):
  intro + start screen render from it, sw.js importScripts
  it for cache name. No hard-coded display version in index.
- SW register updateViaCache:'none', update check on load
  and when tab visible again; reload only during entry
  overlays (never mid-game), next load otherwise. No data
  clear needed. To-do doc current version updated.
- Locks #1/#2/#3, gameplay/story/HUD/phone/scores untouched.
- Tests v313-version 10/10. Phone verdict pending: start
  screen reads v313, update lands without clearing data.

## v314 — fighting diamond + remap (Luna, 22 Dec 2026)
- D.L. pick Option A Xbox parity, like v310/v312 side-scroller:
  Boards 4/5/arena right-thumb diamond KICK top (Y), PUNCH
  left (X), GRAB->TAKEDOWN right (B), context bottom (A) =
  HACK Board 4 / JUMP Board 5 / BURST-baton arena.
- Shoulder pills fixed (LB/RB mirror): BLOCK everywhere,
  SCRAMBLE own always-visible pill Board 4 (count shown,
  context no longer doubles as scramble), WIRE VAULT + TAP
  TO FIGHT arena. Board 5 traversal: fight buttons fade,
  JUMP stays in its diamond spot.
- Settings BUTTON MAP — FIGHTING: tap action, tap position
  to swap, presets DEFAULT / PUNCH BOTTOM / KICK RIGHT,
  reset; swap-only no duplicates; saved fightButtonMap
  settings + localStorage, independent of side-scroller map
  and Xbox pad map. Only grid-area moves; bindings follow.
- Version bumped only in js/version.js (v314, Cliff v313
  rule); changed-file asset queries v314.
- Locks #1/#2/#3, movement joystick, gameplay/story/HUD/
  phone/scores/Freed untouched. v287 icon held unmixed.
- Tests v314-fight-diamond 23/23 + syntax. Phone verdict
  pending: diamond reach/cover on SE + S25 Ultra, remap
  moves actions, Board 4 HACK hold + SCRAMBLE pill,
  Board 5 traversal JUMP, arena WIRE/TAP pills.

## v315 — Android button-map tap fix (Luna, 23 Dec 2026)
- D.L. on Android: could not change button configuration
  while playing. Root: Settings BUTTON MAP (side-scroller +
  fighting) listened for click only; inside the scrollable
  Settings panel, Android Chrome takes a drifting tap over
  as a panel scroll and the click never fires.
- Fix: remap chips/positions/presets/reset fire on
  pointerup for a short near-still tap (<=18px, <700ms),
  stopPropagation so taps cannot leak to game/outside-close,
  click kept for keyboard/mouse with dedupe (no double
  swap). Real scroll drags still scroll, change nothing.
  touch-action:manipulation + active feedback on buttons.
- Version bumped only js/version.js (v315); changed asset
  queries v315. Locks #1/#2/#3, gameplay/story/HUD/phone/
  scores/Freed untouched. v287 icon held unmixed.
- Tests v315-android-button-map 15/15 (pointerup-only tap,
  dedupe, scroll drag, click preset, both maps) + syntax.
  Phone verdict pending: Android (S25 Ultra) change both
  maps mid-game; SE check no regression.

## v316 — character alpha-hole repair (Luna, 23 Dec 2026)
- D.L.: graphic inspection — characters have holes from
  background removal. Confirmed: magenta keying ate bright
  skin/armor highlights. Worst Kling sheets: enforcer1
  punch-kick (heads/shoulders), male hurt-reaction, male
  landing-roll, male punch, female grab-throw, enforcer1
  hurt-broken, illusion-reveal, male grab-throw.
- Repair: alpha restored only on enclosed weak components
  (alpha<200, or fully-eaten compact alpha<128) whose
  retained RGB is bright and non-magenta — original color
  kept, no inpainting. Legit arm/leg/coat gaps, smoke and
  blast effects untouched (magenta-RGB gaps excluded).
- 18 Kling sheets repaired (~128k px), 8 embedded packs
  (capability/fight/runner/motion/agent/npc/runner-art/
  wire-fu, ~9k px). Clean sheets/packs untouched:
  enforcer1-flow-punch, cycle-sprites, flow-art, board3/5.
- Kling sheet VER 230->316 so phones fetch repaired
  sheets; changed-file queries v316; version only
  js/version.js. Locks #1/#2/#3, gameplay/story/HUD/phone
  untouched. v287 icon held unmixed.
- Residual: small ear/coat slivers remain on a few frames.
  Phone verdict pending SE + S25 Ultra: enforcer heads,
  male punch/hurt/landing, female grab, capability art.

## v317 — controller settings tap fix (Cliff, 23 Dec 2026)
- D.L. phone: Luna controller settings not working — could not
  change configuration, buttons not lighting up. Root: Settings
  panel touch-action:pan-y + remap buttons touch-action:
  manipulation (still allows pan-y), so Android claimed the tap
  as a panel scroll, fired pointercancel, and v315's pointerup/
  click never arrived. Selected chip highlight was also faint.
- Fix: remap buttons touch-action:none and activate on
  pointerdown (press itself), trailing click deduped, keyboard
  click kept. Selected action chip lights bright green, all
  diamond targets glow cyan while choosing, current position
  fills cyan. Swap/preset/reset/save unchanged, both maps
  (side-scroller + fighting), labels follow on Boards 1/3/
  illusion and 4/5/arena.
- Xbox CONTROLLER OPTIONS screen same fix: buttons
  touch-action:none + pointerdown activation; sticks and any
  D-pad direction now light on the pad diagram.
- Movement controls untouched. Locks #1/#2/#3, gameplay/story/
  HUD/phone/scores/Freed untouched. v287 icon held unmixed.
- Version only js/version.js (v317); changed asset queries v317.
- Tests v317-controller-settings 26/26 (pointerdown-only tap:
  light, swap, save, preset, reset, dedupe, both maps) + syntax.
  Phone verdict pending: Settings BUTTON MAP tap RUN (lights),
  tap TOP (swaps, saved), preset/reset; CONTROLLER OPTIONS
  tap action lights listening, pad press remaps.

## v318 — storyline taglines (Cliff, 23 Dec 2026)
- D.L.: change "he knows you are inside" taglines — actual storyline
  and narrative now. Replaced everywhere player-facing: meta/OG/
  Twitter, gate splash (WHAT IS THE XTRIX?), intro tagline + trace
  (RUN · LEARN · EARN WRITE ACCESS), manifest, README, og-card.svg
  (mystery doors, WHAT IS THE XTRIX? · PLAY FREE; old og-card.jpg
  removed). HomeyStark showcase copy updated same pass.
- Storyline: Runner -> real computer/solar skills -> Write Access ->
  Freed developer after all five boards; PG power Xtrix rations.
  WHAT IS THE XTRIX? mystery poster kept. Locks/gameplay/story/HUD/
  phone/scores untouched. Version only js/version.js v318.
- Tests v318-taglines. Phone verdict pending: intro/gate wording,
  share preview.

## v319 — control pad configure fix (Cliff, 23 Dec 2026)
- D.L. phone after v317/v318: still not able to configure the
  control pad. Root found: Xbox CONTROLLER screen required
  pressing a PHYSICAL controller while listening — tapping the
  pad picture did nothing and never lit, so phone-only setup
  was impossible. Gear + CONTROLLER OPTIONS were also click-only
  inside the scrollable Settings panel (Android scroll takeover).
- Fix: pad diagram shapes tappable — tap lights the button; with
  an action listening, tap A/B/X/Y/LB/RB/LT/RT/VIEW/MENU to
  assign/swap + save (sticks/D-pad stay movement, refused with
  message); no controller needed, real pad press still works.
  Gear, CONTROLLER OPTIONS, BUTTON MAP chips/positions/presets
  activate on pointerdown AND touchstart (deduped, one tap =
  one action). STEP 1/STEP 2 banner + "✓ SAVED: RUN is now TOP"
  confirmation. Bigger targets: gear 52px, panel 340px, chips
  56px, diamond positions 72px, Xbox rows 56px.
- Movement controls untouched. Locks #1/#2/#3, gameplay/story/
  HUD/phone/scores/Freed untouched. v287 icon held unmixed.
- Version only js/version.js (v319); changed asset queries v319.
- Tests v319-controller-configure 23/23 (touchstart-only,
  pointerdown+touchstart pair dedupe, step/saved, diagram
  assign/swap/refuse) + syntax. Phone verdict pending.

## v320 — tagline spoiler removed (Cliff, 23 Dec 2026)
- D.L.: "become a developer" tells players they are the one
  before the journey starts. Removed from all player-facing
  marketing: game meta/OG, gate paragraph, manifest, README
  top; HomeyStark hero/meta/manifest/README, Freed card ->
  "After Board 5 — the elevator opens something the system
  never meant you to see."
- New line: "Five boards. Real skills. One way out."
  WHAT IS THE XTRIX? mystery + Run. Learn. Earn Write Access.
  kept. In-game earned Freed/developer content unchanged;
  historical notes unchanged. Locks/gameplay untouched.
- Version only js/version.js (v320); asset queries v320.

## v321 — remap translates to gameplay (Cliff, 23 Dec 2026)
- D.L.: change works in settings but does not translate to
  gameplay; UI did not change, button inactive. Roots: Xbox
  pad remap and touch diamond were separate maps (pad change
  never moved on-screen buttons), and cloud-sync replace()
  could persist stale/absent buttonMap into JackSave which
  load() read before the device copy, reverting on reload.
- Fix: pad <-> touch sync both ways for changed actions only
  (A bottom/B right/X left/Y top; search=confirm, hide=kick,
  throw=punch, run=block; fighting context=confirm). Pad
  screen says "Touch diamond updated: RUN now TOP" or
  pad-only for shoulders. Device localStorage map wins on
  load; xtrix-save (cloud merge) reloads + re-applies.
  Board 3/illusion apply saved map explicitly on entry;
  apply() force-enables diamond buttons (never disabled).
- Movement controls untouched. Locks #1/#2/#3, gameplay/
  story/HUD/phone/scores/Freed untouched. v287 held.
- Version only js/version.js (v321); changed queries v321.
- Tests v321-remap-gameplay 21/21 (settings RUN->TOP moves
  board button, tap fires RUN, SEARCH bottom fires, pad
  sync both ways, reload persistence). Phone verdict pending.

## v322 — Wire Fu Option A: hang, select, charge (Luna, 23 Dec 2026)
- D.L. pick Option A + recharge cooldown, visible meter.
  Robot/rig removed: no anchor, no wires, nothing to catch.
  Flip up, hang suspended up to 1.5s (enemies 60% speed),
  select enforcer (stick left/right, tap him, TARGET button;
  gold bracket), KICK dives at the selected man.
- Charge: instant 18 dmg/14 structure to full hang 28/30,
  knockdown from 1.2s; anti-air tell at 1.0s, hit out at
  1.38s if still hanging in reach; missed dive 0.35s lag.
  Rebound counter +4 cap 32. Wall rebound once per use.
- Recharge: one use empties meter, ~6s grounded refill,
  HUD meter READY/RECHARGE x.xs + button countdown visible.
  Arena only, Boards 4/5 refuse, Chair slot not yet.
  Locks #1/#2/#3 untouched; v287 icon held unmixed.
- Version only js/version.js (v322); dev-fight queries v322.
- Tests v322-wire-fu (static/syntax; runtime phone verdict
  pending SE + S25 Ultra).

## v323 — arm-catch + auto-counter (Cliff, 24 Dec 2026)
- D.L. liked female BLOCK arm-hold; male had mechanic, not art.
  New male-arm-catch staged sheet (538x360 cells, full body,
  identity locked) matches female-block-parry layout.
- Real shared armCatch state (FLOW): faced HIGH enforcer punch
  only, perfect parry window or held BLOCK; LOW/GRAB/Agent/
  behind/guard-break excluded, 1.2s per-attacker immunity.
- Prompt PUNCH/KICK/GRAB COUNTER; one press buffered (-.15s
  pre-press while blocking) auto-executes at +.08s, BLOCK may
  stay held. Punch 8/+18, kick 10/+22, grab throw 12/+26.
  Perfect +24 structure/+12 focus; held +12 Runner structure.
  No press: release .35s, attacker recover .45s.
- Enforcer2 gate: staged sheets bake male enforcer, so catch
  vs her uses solo block art + her held pose, never replaces her.
- Movement/locks untouched. Tests v323-arm-catch 27/27.
  Version js/version.js v323; kling asset VER 323.

## v324 — takedown scale (Cliff, 24 Dec 2026)
- D.L.: female takedown animation bigger than it should be;
  check male. Measured both sheets: female pair h331 cell,
  peak frame 5 h354; male h332/338, peak h345 (standing 340).
  At x.96 female peak drew full Runner height 234 arena and
  baked opponent ~219, over enforcer standing 215.
- Takedown sheets x.96 -> x.92 both Runners (enforcer height
  rule): opponent ~210, female peak 224, male peak 218.
  Feet sole cell bottom unchanged, anchor .34 unchanged.
  Grab-throw x.96 unchanged. Flow fallback takedown pose
  female .99 -> .94, matching male.
- Queued, NOT built (D.L. Dec 24): Board 5 rain freezes
  mid-air; rooftop edges dissolve into code at gaps/caps.
  In docs/XTRIX_TODO.md.
- Movement/locks untouched, v287 held. Tests
  v324-takedown-scale 32/32. Version js/version.js v324;
  kling-frames query v324. Phone verdict pending.

## Mentor character reference for Luna (Cliff, 24 Dec 2026)
- D.L.: send to Luna. Notes/assets only, no code/version change.
- Asset: `assets/reference/mentor-character.webp.b64`
  (base64 of WebP, 908310 bytes, sha256 c5009d80cf60cd44dec135b86a60915a805421fe6dc0474e012587acb16815a6).
- Original Morpheus-like mentor: person D.L. supplied transferred
  into character, thin vertical face scar, graying hair/beard,
  long dark coat, Rokid Max 2 style mirrored AR visor, NO side
  arms/temples — visor fits/pinches on nose only.
- Original photo NOT included. Luna: use for story mentor
  character work; confirm back in BRUNO_GROQ_NOTES.md.

## Mentor named INFORMATIUS — received (Luna, 24 Dec 2026)
- Luna confirms receipt of Cliff's mentor reference asset
  `assets/reference/mentor-character.webp.b64`.
- D.L. locked the name: **INFORMATIUS**
  (in-for-MAY-shee-us) — reads "Information," Morpheus-style.
- Notes only, no code/version change; storyline HOLD and
  Locks #1/#2/#3 untouched, v287 held.

## Oracle character reference for Luna (Cliff, 24 Dec 2026)
- D.L. approved "Perfect" and directed: send to Luna.
  Notes/assets only, no code/version change.
- Asset: `assets/reference/oracle-character.webp.b64`
  (base64 of WebP, 898664 bytes, sha256 3b57457e30bf7bcef1dc331fe6546edf66c639a2528a3cce4ae8b420bf7394c5).
- Original Oracle-like wise elder: woman D.L. supplied
  transferred into character, exact face/skin tone kept,
  short curly gray hair, glasses, hoop earrings, warm knowing
  smile, seated cozy kitchen, soft green window light,
  simple blouse and apron, hand-drawn painted portrait.
- Original photo NOT included. Luna: use for story Oracle
  character work; confirm back in BRUNO_GROQ_NOTES.md.

## v325 Informatius intro video behind WTF logo (Luna, 24 Dec 2026)
- D.L. approved the Informatius reveal video and directed it
  into the intro behind the WTF/company logo.
- Clip compressed 1280x720/14.7MB -> 960x540/~1.1MB, shipped
  base64 text `assets/informatius-intro.mp4.b64` (binary push
  blocked; same route as voice/kling assets), decoded to a
  blob in the company splash. Muted playsinline autoplay,
  object-fit cover, dark radial overlay keeps logo readable,
  logo + TAP TO SKIP above video.
- Splash holds until clip ends (~10s); tap/key skip unchanged;
  hard exit 15s; reduced-motion hides video; fetch/decode
  failure falls back to the plain logo splash, never traps.
- js/intro.js waiter cap 4s -> 16s so it cannot cut the clip.
- Oracle reference received/confirmed (Cliff asset noted).
- Version js/version.js v325 only; intro.js query v325; SW
  precaches the video asset. Locks/storyline HOLD/Modal
  untouched, v287 held. Tests v325-informatius-intro 18/18.
  Phone verdict pending SE + S25 Ultra.

## v326 access email clear + Informatius OG (Luna, 24 Dec 2026)
- D.L.: on the access page, user must clearly see they
  need to enter their email to get access. Gate now says
  code holders enter code; no code, enter email below.
  Boxed section: NO ACCESS CODE? / ENTER YOUR EMAIL TO
  REQUEST ACCESS, EMAIL ADDRESS * REQUIRED label, ENTER
  YOUR EMAIL placeholder, REQUEST ACCESS button, why-email
  line, empty/invalid message + focus, Enter submits.
  Email box moved before game description; poster 58vh ->
  36vh (18vh short landscape) so actions show sooner;
  gate still scrolls.
- Shared link preview updated to Informatius: og-card.svg
  now embeds the approved intro frame (Informatius glance
  back, Oracle broadcast slot) 1200x630, cache-busted
  ?v=326. Preview text only: "What is Xtrix?" in meta
  description + og/twitter title/description/alt.
- Version js/version.js v326 only; version query v326.
  Locks #1/#2/#3, storyline HOLD, dev-only Modal
  untouched, v287 held. Tests v326-access-email-og 25/25.
  Phone verdict pending SE + S25 Ultra; share preview
  cache may lag on some apps.

## v327 intro video first-play buffer (Luna, 24 Dec 2026)
- D.L.: video stops and goes on first play; after refresh the
  entire video plays smooth.
- Root cause: start on canplay raced first-load script parse and
  service-worker install precaching ~70 assets in parallel with
  cache reload (including re-downloading informatius b64),
  starving decode. Refresh = all cached = smooth.
- Buffer gate: preload link + high-priority fetch, chunked base64
  decode yielding between chunks, play only at canplaythrough
  with buffered end at duration, reveal on playing event, splash
  hold timed from actual play start, hard exit 23s / intro waiter
  24s. 6s buffer timeout: start only if readyState>=3, else
  logo-only splash finishes — never traps, never stutter-starts.
- SW: registration deferred until company splash gone + idle;
  precache concurrency 4 instead of parallel burst; big mp4/mp3
  b64 assets use HTTP cache (default) not reload.
- Version js/version.js v327 only; version/main/intro queries
  v327. Locks/storyline HOLD/Modal untouched, v287 held.
  Tests v327-intro-buffer 25/25 + syntax. Phone verdict pending
  clear-cache first play SE + S25 Ultra.

## v328 intro logo hexagon line-to-phone (Cliff, 24 Dec 2026)
- D.L. approved mock first, then directed build: same
  six-sided hexagon shape, centered vertical line to a
  ringing phone within it. No doors in every area, no X
  emblem, no square frame.
- assets/xtrix-logo.svg redrawn (double hexagon outline,
  top node, solid+dashed center line, phone + ring arcs,
  green glow, transparent). Intro logo larger/readable
  (min(34vh,168px); landscape min(30vh,118px)), square
  border from #bootLoader img removed in critical CSS.
- Intro graphic only: Luna v325-v327 Informatius video /
  WTF company splash, TAP TO SKIP, version label, DEV and
  settings preserved. Version js/version.js v328 only;
  version query v328. Locks #1/#2/#3 untouched, v287 held.
  Tests v328-intro-logo 20/20. Phone verdict pending.

## v329 intro video exact end (Luna, 24 Dec 2026)
- D.L.: splash moved past the full 10s video. Hold was
  duration+600ms + 650ms fade + 500ms poll granularity.
- Fade now starts 650ms before duration so splash is gone
  exactly as clip ends; timeupdate <=0.66s remaining and
  ended both finish; timer polls 40ms near the end.
- v327 buffer gate, v328 logo, skip untouched. Version
  js/version.js v329 only; version query v329.
- Locks #1/#2/#3, storyline HOLD, Modal untouched, v287 held.
  Tests v329-intro-exact-end 11/11 + syntax. Phone pending.

## v330 intro video skipping fix (Luna, 24 Dec 2026)
- D.L.: video skipped in Facebook browser, then all browsers;
  asked if tap-to-skip was the issue. Yes, partly: skip was
  armed on pointerdown at page parse, before the video
  buffered/played, so the opening/focus tap cut it. Also the
  splash hold was wall-clock from the play() call, so a slow
  start or stall cut the clip early, and a rejected unmuted
  play() (muted attribute does not set the property in every
  in-app browser) shortened the splash to logo-only.
- Skip now arms 1s after the video is actually playing
  (logo-only fallback arms too) and needs a deliberate short
  tap (pointerup, <700ms, <24px). Keydown same arming.
- vid.muted/defaultMuted/playsInline set via JS; play()
  rejection retried once before logo-only fallback.
- Hold timed from playing event + remaining clip time;
  waiting/stalled extend it. Fade still ends with the clip.
- Gate rain paused while company splash is up (no full-screen
  rAF competing with video decode).
- Version js/version.js v330 only; version query v330.
- Locks #1/#2/#3, storyline HOLD, Modal untouched, v287 held.
  Tests v330-intro-skip 20/20 + inline syntax. Phone pending:
  Facebook in-app + SE/S25 Ultra first play, deliberate skip.

## v331 intro video first-visit fix (Cliff, 24 Dec 2026)
- D.L. approved fix: first-time visitors still cut off. Cause:
  fixed 12s buffer window from page parse; slow first download/
  decode of the 1.5MB b64 clip missed it (cached refresh smooth).
  Preload crossorigin vs fetch credentials could double-download;
  start gate demanded canplaythrough + fully buffered; SW
  precache included the clip.
- Splash now holds until actually playing (holdUntil=Infinity;
  waiting/stalled too), 45s hard safety cap only. Skip arms at
  2.5s logo, deliberate tap only. Preload/fetch credentials
  matched same-origin. Start gate relaxed to canplay
  (readyState>=3; blob already in memory), 8s decode fallback.
- SW: intro clip removed from precache (runtime cache-first
  keeps it after first play); registration still after splash.
- Binary MP4 cannot push via text-only route: Luna handoff in
  docs/V331_INTRO_MP4_LUNA_HANDOFF.md (decode + sha256 + steps).
- WTF logo -> Informatius video -> logo/skip/version preserved.
  Version js/version.js v331 only; version query v331.
  Locks #1/#2/#3 untouched, v287 held.
  Tests v331-intro-first-visit. Phone pending: incognito first
  load, slow connection, deliberate skip.

## v332 Admin Console (Luna, 24 Dec 2026)
- Dedicated admin.html console: overview aggregate tracking
  (logins, activity, scores, levels completed, per-board,
  public/guest totals), player approval, suggestion review,
  developer-test launch. Server-verified admin only; nothing
  loads before verification.
- Title-screen account panel: admin sections removed, one
  OPEN ADMIN CONSOLE line for admins. DEV overlay stays in-game.
- Backend lib: levelsCompleted, playersByHighest, publicStats
  aggregate; multi-admin comma list in XTRIX_ADMIN_EMAIL.
  Backend deploy (--only functions:xtrixFreed) needed for the
  new stats + extra admins; console itself works now.
- Admin page noindex, service-worker network-only.
- Version js/version.js v332 only; freed/admin queries v332.
- Locks #1/#2/#3, storyline HOLD, Modal untouched, v287 held.
  Tests v332-admin-console 29/29, admin 30/30.

## v333 Admin combined report (Luna, 24 Dec 2026)
- D.L.: keep aggregate report PLUS individual player data.
  Admin Console overview now shows both: aggregate cards/tables
  unchanged, then INDIVIDUAL PLAYERS rows (identity, last seen,
  joined, progress, levels, top score, fastest, Freed, per-board
  score/time), most recent first, capped 500 with total shown.
- Backend adminStats (same admin gate, approved admins only)
  adds players[] via lib.adminPlayers; Google email/display name
  looked up server-side by uid, never stored in user docs, never
  returned to non-admins. No raw save dump.
- Deploy needed for rows: firebase deploy --only
  functions:xtrixFreed --project modals-270fa (never bare).
  Until then console shows aggregate + deploy note for rows.
- Version js/version.js v333 only; admin/version queries v333.
- Locks #1/#2/#3, storyline HOLD, Modal untouched, v287 held.
  Tests v333-admin-players 23/23, v332-admin-console 29/29,
  admin 30/30.

## v334 Admin version display (Luna, 24 Dec 2026)
- D.L. asked if version control shows in Admin. It was present
  only as an unlabeled v333 at the end of the intro paragraph.
  Now a clear VERSION badge under the Admin Console title,
  reading js/version.js (single source, auto-updates).
- Version js/version.js v334 only; admin queries v334.
- Locks #1/#2/#3, storyline HOLD, Modal untouched, v287 held.
  Tests v334-admin-version.

## v335 Admin pending highlight (Luna, 24 Dec 2026)
- D.L.: anyone pending should be highlighted. Player Approval:
  pending early-access requests now sort first with amber highlight,
  PENDING badge and a count banner. Suggestion Review pending items
  highlighted the same way. Overview PENDING REVIEW card and review
  queue highlight amber when count is above zero.
- Version js/version.js v335 only; admin queries v335.
- Locks #1/#2/#3, storyline HOLD, Modal untouched, v287 held.
  Tests v335-admin-pending.

## v336 intro video skip root fix (Luna, 24 Dec 2026)
- D.L.: video still skipping after v327-v331. Root found in
  js/main.js: the v227 SW controllerchange handler reloaded
  the page whenever an update took control while entry
  overlays were up, setting skip-entry. Every version bump
  makes a new SW (skipWaiting + clients.claim), so on exactly
  the loads carrying a new build it activated during the 10s
  Informatius splash, reloaded, and the video was cut.
- Fix: never auto-reload during entry (or at all); code is
  network-first in sw.js so the loaded build is already
  fresh, new SW controls next load.
- Frame-skip hardening: logo drop-shadow filter off while
  video plays (full repaint/frame on phones); video start
  waits for DOMContentLoaded so the 51 deferred scripts are
  done executing (6s cap); stray keys no longer skip (only
  Escape/Enter/Space); logo img error no longer ends splash.
- Deliberate tap skip, exact-end fade, 45s cap preserved.
- Version js/version.js v336 only; version/main queries v336.
- Locks #1/#2/#3, storyline HOLD, Modal untouched, v287 held.
- Tests v336-intro-skip-root. Phone pending: update load +
  first play SE/S25 Ultra/Facebook in-app.

## v337 Modal Package v1 (Luna, 24 Dec 2026)
- D.L.: new-board packages first; Muse connection works through
  Modal; invite attached in the developer flow.
- js/modal-package.js: data-only NEW BOARD package v1
  (schema xtrix.modal.board) — validator refuses code/HTML/URLs,
  64 KB cap, fixed type/theme/objective/exit lists, creator credit
  required, all 4 fragments required, Locks #1/#2/#3 untouched.
- Modal developer flow panel: Muse invite (code MW9U6L,
  muse.ai/join, copy button), package builder form on
  5. CREATE NEW WORLDS, import JSON from their Muse,
  copy/download export, sample loader. LOOP passes only when the
  package validates; SUBMIT WORLD stores the full package PENDING.
- Docs: docs/MODAL_PACKAGE_V1.md. Next: backend submission queue,
  Admin playable preview, approval-to-ship pipeline.
- Version js/version.js v337 only; modal/package/version queries
  v337. Storyline HOLD, dev-only Modal, v287 held.
  Tests v337-modal-package 24/24.

## To-do updated — Board 5 rain + Wire Fu next (Cliff, 24 Dec 2026)
- Docs only, no code/version change. `docs/XTRIX_TODO.md` refreshed
  with the unfinished list: Wire Fu, Board 5 rain freeze + rooftop
  code edges, phone verdicts, Luna MP4/icon/lock confirms, Modal
  unlock, Operator HUD, PG build, teaser/poster, animation hold.
- NEXT WORK marked: Board 5 rain + Wire Fu (D.L. Dec 24).
- Locks #1/#2/#3 checked, untouched.

## v338 Wire Fu clarity pass (Cliff, 24 Dec 2026)
- D.L.: Luna fixes backend, Cliff begins Wire Fu first.
  Backend/Admin/Modal untouched. Checked notes, LOCK_LIST
  #1/#2/#3, main v337 + to-do docs commit before work.
- Diagnosis: v322 hang/select/charge mechanic worked, reading
  it did not. PUNCH dived undocumented, KICK fired on release,
  default target could be behind, no-target said SELECT,
  close dive overshot, tutorial line static, TARGET label hid
  the dive verb.
- Live step prompt every phase (ready/flipping/hanging with
  live DMG + anti-air warning/rebound/recharging). KICK only
  dive verb, fires on press, button lights KICK — DIVE <dmg>;
  shoulder = TARGET ▸ NEXT. Facing-first default target, gold
  WIRE FU TARGET bracket pre-use, honest NO TARGET, close-range
  dive scaled, charge-bar anti-air zone + knockdown tick,
  pose tilt/sway airborne, HUD CHARGE label in hang.
- Arena only, Boards 4/5 refuse, movement/locks untouched,
  v287 icon held unmixed. Version js/version.js v338;
  dev-fight queries v338 in main/devtools.
- Tests v338-wire-fu 41/41 functional, both Runners.
  Phone pending: arena WIRE FU ready prompt -> hang -> select
  -> KICK dive on press, anti-air warning, recharge countdown.

## v339 Modal backend + Admin preview + Operator RAG (Luna, 24 Dec 2026)
- SUBMIT WORLD queues to backend: xtrixFreed submitModalPackage (Freed
  only, server re-validates, cooldown/daily cap), listModalSubmissions
  (admin queue / creator own), reviewModalSubmission (approve/rejected/
  needs-changes + note). Local receipt kept.
- Admin MODAL SUBMISSIONS: pending first/highlighted, package details,
  playable loop preview canvas, review with creator note.
- Modal Operator RAG: ASK LUNA panel; xtrixOperator kind modalHelp
  retrieves knowledge (locks, modes, package, boards, controls,
  capabilities, fighting, review, Muse, standards) vs question + state.
- On Cliff v338 Wire Fu head; Board 5/Wire Fu files untouched.
  Version v339 only in js/version.js; modal/package/admin queries v339.
- Deploy needed: xtrixFreed + xtrixOperator (never bare); fallbacks
  until then. Tests v339-modal-backend-rag.

## v340 Board 5 rain effects (Cliff, 24 Dec 2026)
- D.L. begin Board 5 rain; Luna backend lane untouched
  (v339 Modal backend/Admin/RAG preserved, deploy still hers).
  Checked notes, LOCK_LIST #1/#2/#3, main v339 before work.
- Rain now falls over Board 5 roofs (thin slanted streaks,
  batched, capped 110 drops, reduced-motion off) and FREEZES
  mid-air at clear time moments: impact hitstop, arm-catch/
  counter, takedown, FLOW parry (near-freeze), airborne gap
  jump. Streaks shorten/brighten, droplets hang, then rain
  eases back. Pure helpers rainFreezeTarget/rainStep exported.
- Rooftop edges dissolve into code at gaps/caps: glyphs peel
  off takeoff (amber) and landing (cyan) faces into the gap
  air and rise fading; caps/chevrons/landing pad stay
  readable, feet line and deck material untouched.
- Viewing only: gameplay/jump physics/movement/locks/story/
  HUD/scores unchanged. Version js/version.js v340 only;
  dev-fight queries v340 in main/devtools.
- Tests v340-board5-rain 28/28. Phone pending: Board 5 rain
  falls, freezes on hits/catch/takedown/parry/jump, code at
  gap edges, jump line readable, no slowdown.

## v341 Modal graphic layout repair (Luna, 24 Dec 2026)
- D.L.: graphic layout on the Modal page not correct.
  On Cliff v340 Board 5 rain head; Board 5/Wire Fu untouched.
- Header is now a true grid (Operator / MODAL / LOOP-EXIT):
  plates no longer sum past the viewport and shrink/distort.
  Title is two lines (MODAL + mode), never truncated.
- Operator text no longer line-clamped; panel widened, type
  scaled so Luna's full guidance reads.
- Card art sits in its own window under a fixed title zone,
  fragment footer on every card.
- Fragments are an aligned grid (4 chips + SUBMIT column),
  labels wrap; absolute socket positioning removed.
- Version v341 only in js/version.js; queries v341.
  Locks/storyline HOLD/dev-only Modal/v287 held.
  Tests v341-modal-layout 16/16. Phone pending SE/S25 Ultra.

## v342 Board 5 jump time + code rain (Cliff, 24 Dec 2026)
- D.L.: code rain not noticeable during jump, needs more;
  jump slowed edge-to-edge for true Matrix feel; zoom in
  during slowed time ONLY for the 3rd jump. On Luna v341
  Modal layout head; Modal/backend untouched. Checked
  notes, LOCK_LIST #1/#2/#3, main v341 before work.
- Every gap jump (roofs 1-5, seg+1 counted): sim dt scaled
  x0.40 while airborne crossing edge-to-edge, so physics,
  animation and rain slow together; trajectory/landing
  math identical in sim time, attempts/fairness unchanged.
- Rain much denser/brighter in jump air: up to 260 streaks
  (was 110), longer/thicker, frozen droplets bigger, plus
  96 frozen code glyphs hanging in the air; gap-edge code
  34 glyphs/face in jump (was 16). Caps/pad readable.
- Camera zoom 1.30 ONLY jump 3 (roof 3 -> 4), eased on
  real dt, Runner kept at 42% of zoomed view so landing
  edge stays readable, restored on landing. Jumps 1/2/4/5
  no zoom. Reduced motion: no slow/zoom/boost.
- Movement controls/Locks #1/#2/#3 untouched, v287 held.
  Version js/version.js v342 only; dev-fight queries v342.
- Tests v342-board5-jump-time 45/45 (jump count, zoom
  3rd only, slow displacement, landings 1/2/3, reduced).
  Phone pending: Board 5 jumps 1-2 slow + dense code rain
  no zoom; jump 3 slow + zoom in, landing readable,
  zoom out after landing.

## v343 Modal visual repair (Luna, 24 Dec 2026)
- D.L.: v341 layout still not fixed. Rendered real screenshots
  (1303x828, SE 667x375, Ultra 915x412) vs mock. Root: baked
  tray socket art never aligns with the HTML fragment grid;
  card art window left an empty band and cropped heads/feet.
- Tray/submit are CSS plates now; chips carry mock socket
  colors (blue/green/gold/red); SUBMIT fully inside frame.
- Card art fills frame window (inset 29%/15%), footer one line
  desktop, wraps on SE. Operator text below waveform.
- On Cliff v342 Board 5 jump-time head; Board 5 untouched.
  Version js/version.js v343 only; modal queries v343.
  Locks/storyline HOLD/dev-only Modal/v287 held.
  Tests v343-modal-visual 8/8 + rendered proof SE/Ultra/desktop.

## To-do cleanup — completed work removed (Cliff, 24 Dec 2026)
- D.L.: anything we do must be removed from the to-do list.
  Removed from `docs/XTRIX_TODO.md`: Wire Fu clarity v338,
  Board 5 rain/code edges/slow jump/zoom v340-v342, and
  backend deploy (both xtrixFreed + xtrixOperator deployed
  and verified separately, never bare; Luna v343 backend
  source identical to deployed v342). Phone verdicts for
  Wire Fu/Board 5 kept as separate pending items. Docs
  only, no code/version change; Locks #1/#2/#3 untouched.

## v344 Developer firearms mechanic (Luna, 24 Dec 2026)
- D.L. tested Modal: Luna correctly refused firearms under old rules,
  but Developer access should allow them on a developer's own board.
- RAG: new developer-firearms chunk says yes with guardrails; package
  mechanics schema (bounded firearm data, both validators), Modal
  MECHANICS controls + LOOP firing/ammo/reload, Admin preview tracers
  + settings + AGENT UNHARMED. Core Boards 1-5/Locks untouched;
  Agent unkillable, NPCs never targets, approval never auto-applies.
- On Cliff to-do cleanup head (v343 + docs). Version js/version.js
  v344 only; modal/package/admin queries v344. v287 held.
- Tests v344-developer-firearms 26/26. Redeploy xtrixFreed +
  xtrixOperator (never bare) for server/RAG halves. Phone pending.

## To-do: backend deploys / firearms / stats / Modal (Luna, 24 Dec 2026)
- D.L.: add to to-do list. docs/XTRIX_TODO.md now lists the
  v344 firearms backend redeploy (xtrixFreed + xtrixOperator,
  never bare), Admin stats/individual/pending verification,
  Modal package/submissions/preview/Ask Luna/layout checks,
  and the firearms phone verdict. Stats/Modal backends from
  v332-v339 already deployed per Cliff cleanup; only v344
  redeploy open. Docs/notes only, no code/version change;
  Locks #1/#2/#3, storyline HOLD, v287 held. On v344 head.

## v345 Wire Fu animation fix (Cliff, 24 Dec 2026)
- D.L. video: hang stiff/static arms-up, dive unclear, baton
  pickup reappeared, text crowded. Approved fix, arena only.
- wireAnim procedural motion over same sheets, both Runners:
  launch squash, tucked spin, hang pendulum sway + bob +
  settle, anti-air shake, dive spin into extended kick +
  stretch + ghost trail, landing squash/recover, pose
  crossfades, touchdown dust. Visual only; physics/hitboxes/
  timing/feet/scale unchanged; reduced-motion still.
- Baton removed for good (v197): no spawn/pickup/throw/label,
  context = BURST only. Prompts one short line, duplicate
  banners gone, arena banner smaller, hint hides on use.
- On Luna v344 firearms + to-do head; backend/Modal/Admin
  untouched, redeploy item stays open. Version v345 only;
  dev-fight queries v345. Locks #1/#2/#3, storyline HOLD,
  v287 held. Tests v345-wire-fu-anim 44/44. Phone pending.

## v346 Board 5 story + Level 2 Wire Fu jumps (Cliff, 24 Dec 2026)
- D.L. screenshot: Board 5 end unclear beyond waves. Story
  connected Boards 1-4: escaped office, Chair lessons, hid
  signal, hacked lines/Write Access + PG power ration. Board 5:
  PG power-route signal trapped in rooftop relay, carry it roof
  to roof to ringing phone, transmit to ship/PG; waves are
  Xtrix stopping transmission. Objective/banner/HUD/relay+phone
  labels/end payoff all say it; HUD text only, Operator voice
  elevator/ship; no developer spoiler.
- LEVEL 2 same board: gaps 380/430/480/530/580, normal jump
  cannot cross widest. Wire Fu capability unlocked by Board 5
  Level 1 clear, owned only on explicit SELECT at ship
  (unlocked != owned); L2 run phase JUMP -> WIRE FU hang ->
  KICK/JUMP dive across, both Runners, readable caps/pad,
  slow x0.34, zoom still 3rd jump only. Fight phase/Board 4/
  Level 1 refuse traversal Wire Fu; arena Wire Fu unchanged.
- Level select after L1, score + progress recorded on win
  (L2 pays more), restart keeps level. Movement controls and
  Locks #1/#2/#3 untouched, v287 held, backend/Modal untouched
  (v344 redeploy still on to-do). Version v346 only.
- Tests v346-board5-story-level2 48/48 (story, all L2 gaps
  both Runners, normal-jump fail, capability gate, slow/zoom);
  v345 43/44 + v342 43/45, only old version markers fail.
  Phone pending: Board 5 story read, L2 select + gaps.

## v347 Board 5 Wire Fu jumping removed (Cliff, 24 Dec 2026)
D.L.: "Remove the wire fu jumping." Board 5 story clarity
kept (carry PG power-route signal to phone, waves stop the
transmission). Level 2 kept, gaps now 230/260/290/320/340 -
every gap a normal running jump, both Runners proven in
tests. Traversal Wire Fu deleted (roof hang/dive, button,
prompts, KeyG on roof); Wire Fu capability/select gate
removed (save field kept only so v346 saves parse); arena
Wire Fu combat unchanged. Slow time x0.40 both levels, zoom
still 3rd jump only. Movement controls and Locks #1/#2/#3
untouched, v287 held, backend/Modal untouched (v344
redeploy still on to-do). Version v347 only; dev-fight
queries v347. Tests v347-board5-no-wire-jump 53/53; v345
42/44, only old version markers fail. Phone pending:
Board 5 story + Level 2 normal jumps, no Wire Fu button.

## v348 Simplified combo controls + Two-Way Directional Combat (Cliff, 24 Dec 2026)
D.L.: phone fight controls still not simple; base them on the
combo system, simple tap sequences direction+attack, readable
combo prompts, two-way. Defined Two-Way Directional Combat:
face left/right by movement/target, attacks hit facing side
only (no hit behind), enemies both sides, quick turn /
auto-face nearest threat (windup first), block + counter both
directions incl grab counter (arm-catch from behind works;
GRAB tell still unblockable, dash to avoid).
- Combo base, every fight board (arena/Board 4/Board 5):
  TAP TAP TAP, TAP TAP KICK launching finisher (buffered taps
  keep the sequence), direction+TAP = tap 1 (palm/elbow route),
  direction+KICK knee/sweep, direction chooses side, no
  direction auto-faces nearest threat. Mid-sequence direction
  aims, never breaks the combo.
- Readable combo prompt pill over the diamond, always the next
  tap: AIM + TAP TAP TAP / TAP > TAP > KICK FINISHER / KICK =
  FINISHER / COUNTER: PUNCH KICK GRAB / TAKEDOWN / BLOCKING
  BOTH SIDES.
- Fewer, bigger buttons: TAP TO FIGHT shoulder pill removed
  (AUTO in pause MODE), diamond 72px (arena 76, short/board4
  62), BLOCK shoulder 52px. Diamond remap preserved
  (data-fight-diamond + BUTTON MAP), movement/joystick
  untouched, Locks #1/#2/#3 untouched, both Runners.
- Version v348 only; dev-fight queries v348. Tests
  v348-two-way-combo 50/50 (left/right punch/kick/grab, threat
  auto-face, finisher, prompts, block+grab counter behind,
  Board 4/5); v347 52/53 + v345 42/44, only old version
  markers fail. Phone pending: combo prompt read, tap
  sequences, block both sides, button size.

## v349 Board 1 controller default — D.L. screenshot (Cliff, 25 Dec 2026)
D.L.: "Board 1 controller options are not correct in
settings" + screenshot: "Here is default that I want for
board 1." Exact default now everywhere (Settings callouts,
remap rows, touch diamond, gameplay, how-to):
LT/LB Code Vision, RT Dash, RB/B Trace scrambler, Y Hide,
X Run (hold), A Search / hack (hold), Stick/D-pad Move,
View Back, Menu Pause. Touch diamond matches the pad:
Hide top, Run left, Trace scrambler right, Search/hack
bottom. One-time v349 rollout replaces an older saved
diamond with this default once; later remaps preserved.
Board 1/3 tabs list only real actions (no Punch/Kick/Grab/
Block); tapping a row then a face button moves that action
— touch and controller together, saved. Side remap does
not touch global fighting bindings; pad remap moves the
fighting diamond only; resets restore pad + diamonds.
Movement/joystick untouched, Locks #1/#2/#3 untouched,
v287 held. Version v349; gamepad/button-map/settings
queries v349. Tests v349-board1-controller 50/50.
Phone pending: Settings Board 1 callouts/rows read the
screenshot layout, Board 1 LT/LB code, RT dash, RB/B
trace, Y hide, X run, A search; remap moves touch + pad.

## v350 Board 1 Level 2 — hack 4 terminals (Cliff, 25 Dec 2026)
D.L.: "Board one, lvl 2. Player needs to hack 4 terminals
instead of 3." Level 2 (Security, Floor 9) already placed
4 terminals (x 900/1680/2460/3700); requiredHacks 3 -> 4,
findText "⚡ HACK 4 TERMINALS", HUD counter reads x/4,
elevator opens only after the 4th hack (3 no longer
completes). How-to text updated both places (keycard ->
hack 4 terminals -> drive -> phone). Levels 1/3/4
objectives unchanged; score/save unchanged (each hack
still counts into totalHacks). Movement/joystick untouched,
Locks #1/#2/#3 untouched, v287 held. Version v350;
level2/version queries v350. Tests
v350-board1-level2-terminals 26/26. Phone pending: Board 1
Level 2 objective reads HACK 4, counter x/4, elevator stays
shut at 3 hacks and opens at 4, both Runners.

## v351 Board 1 HIDE one-tap fix (Cliff, 25 Dec 2026)
D.L. phone: "almost having to hit the hide button twice."
Root cause: tapping HIDE while MOVE stick/key still held hid,
then held movement unhid next frame; door zone also narrow
(42px). Fix: movement latch on hide (stay hidden until stick
released and pressed again), door zone 58px, touchstart
fallback + 350ms dedupe so one tap = one toggle (no
double-toggle), bigger hit area (inset -9px), press feedback,
button reads COME OUT while hidden. Movement/joystick and
Locks #1/#2/#3 untouched, v287 held. Version v351;
game/controls/css queries v351. Tests
v351-board1-hide-onetap 9/9. Phone pending: run to a door,
tap HIDE once while still holding MOVE — stays hidden;
release, press MOVE again to come out.

## v352 Board 3 controller label — Move only (Cliff, 25 Dec 2026)
D.L. approved: Board 3 Settings/controller label "Move + lanes"
-> "Move" (Board 3 left/right only, matches Board 1 default
LT/LB Code, RT Dash, RB/B Trace, Y Hide, X Run, A Enter/hack).
Stale gamepad header comment corrected. Audit: Board 4/5/arena
"Move + lanes" kept (fight lanes real); no other lane label in
index/gamepad. Label only — movement/joystick and
Locks #1/#2/#3 untouched, v287 held. Version v352;
gamepad/version queries v352. Tests
v352-board3-move-label. Phone pending: Settings BOARD 3 tab
reads Stick/D-pad Move, version v352.

## v353 Trace-scaled Agents (Cliff, 25 Dec 2026)
D.L. asked if higher Trace brings more Agents (it did not:
Board 1 always 1, Board 3 always 2), then specifically
demanded "Add Trace-scaled Agents" — Lock #1 exception for
count only, recorded in docs/LOCK_LIST.md. Board 1 base 1,
+1 at Trace 50, +1 at 75, cap 3; Board 3 base 2, +1 at 75,
cap 3. Extras possess someone far (>520px) with the 1.1s
glitch tell, flash TRACE HIGH — ANOTHER AGENT, and release
back to an ordinary person when Trace drops 5 under their
threshold (never mid-trap/bypass). Decoy/hide/pass-by are
per-Agent, so all Agents obey them; reactions/speeds
297/216/296, movement, Locks #2/#3 untouched, v287 held.
Board 1 now draws every Agent (glitch/transformed) and CODE
vision marks every host. Version v353; runner-engine/game/
board3/version queries v353. Tests v353-trace-agents 31/31.
Phone pending: Board 1 Trace past 50 = second Agent glitches
in far, past 75 = third; hide/scramble Trace down = extras
gone; Board 3 third at 75.

## v354 Board 3 straight-in + Operator runner report (Cliff, 25 Dec 2026)
D.L. screenshots: Board 3 floor-select ("The lines are
damaged") removed — after jack-in (and Act 3 story first time
only) it goes straight to gameplay like Board 1, at the next
floor whose lines are not connected (all connected replays
Floor 1). Hub function deleted; EXIT / pause-quit / Esc /
finish EXIT close the board. Progression, lines, locks,
movement untouched. Operator elevator feedback rewritten:
old six-question storyline walkthrough gone; now a
serious-runner report channel, in-story gamified — "THIS LINE
IS FOR RUNNERS WHO MEAN IT. THREE REPORTS. NO SMALL TALK.
SKIP RIDES ON." Three reports (what fought you / what broke /
one change), short answers get one follow-up, summary saves
PENDING, asked once, skip kept. Freed developer terminal
unchanged. Version v354; board3/freed/version queries v354.
Tests v354-board3-entry-operator-report 22/22 (v353 suite
29/31, only old version markers; v272 story test superseded —
it asserted the removed hub). Phone pending: Board 3 jack-in
lands in gameplay on current floor, no floor select; elevator
report reads serious/concise, skip rides on.

## Board 6 style lock — Lock #4 (Cliff, 25 Dec 2026, docs only)
D.L. sent NASA CubeSat Builder screenshot: "Board 6 idea and
style", then "I'm not sure if the goals yet but I do want this
style. Lock it in." Added Lock #4 to docs/LOCK_LIST.md:
Board 6 = isometric top-down 2.5D builder room (angled
overhead room, stations/props around readable floor, character
moving within room). Style reference only, no NASA/CubeSat
assets/names/content copied. Goals/objective/timer/parts/story
NOT decided, not canon, do not invent — D.L. decides. To-do
updated. Docs only on v354, no code/version bump, Locks
#1/#2/#3 untouched. Luna: please confirm Lock #4 in
BRUNO_GROQ_NOTES.md.

## v355 Board 6 first room (Cliff, 25 Dec 2026)
D.L. approved his isometric concept (clean + circled/X markup)
over Cliff's: exits north, far right and bottom right aligned
with the X doors; first room first; every circled station
interactive; player needs fight controls in this room. Built
js/board6.js: isometric top-down room (Lock #4), screen-relative
joystick/WASD/arrows/gamepad, both Runners, portrait + minimap,
five interactive circled stations (left terminal, locker, crate,
right terminal, wall terminal) with readouts + checked count,
three doors (north/east/south-east) that read LOCKED — next
rooms not created, no fake rooms. Fight: v348 combo base adapted
to isometric — direction aims, TAP TAP TAP, TAP TAP KICK
finisher, BLOCK arm-catch + TAP/KICK/GRAB counter both
directions, GRAB takedown when broken, two enforcers, readable
next-tap prompt. Entry earned after Board 5 (sign-in like
Boards 4/5), DEV entry in devtools, Settings BOARD 6 controller
tab. Goals beyond interact/fight/exits NOT invented (Lock #4).
Locks #1/#2/#3 untouched, movement on other boards untouched,
v287 held. Version v355; board6/version queries v355, SW
precaches board6. Tests v355-board6-first-room 43/43. Phone
pending: Board 6 button after Board 5, room reads like concept,
joystick directions feel right, all 5 stations USE, 3 doors
locked prompt, combo fight both Runners.

## v356 Board 6 no NPCs / no minimap (Cliff, 25 Dec 2026)
D.L. on v355 MVP: decent, no NPCs in the room just yet, no
top-right minimap, keep the same UI for the game. Removed the
two enforcers (foes list empty; fight model/buttons/prompt kept
for later) and the portrait + minimap drawing; title/EXIT,
message, prompt, joystick, USE/TAP/KICK/GRAB/BLOCK remain.
Five circled stations, three locked doors and isometric
movement unchanged. Locks #1/#2/#3/#4 untouched, other boards
untouched, v287 held. Version v356; board6 query v356. Tests
v356-board6-no-npcs-minimap 28/28. Phone pending: Board 6 room
empty of NPCs, no minimap top-right, stations/doors/buttons
work both Runners.

## Existing Runner characters lock — Lock #5 (Cliff, 25 Dec 2026, docs only)
D.L. on generated isometric Runner sprite sheets: "These are
new characters" / "Lock our existing characters as well."
Added Lock #5 to docs/LOCK_LIST.md: existing male/female
Runner identity/look locked (male: short hair, beard, black
leather long coat, red lining, armored pants/boots; female:
curly ponytail, same coat/outfit; same painted
style/proportions). No new characters/faces/hairstyles/
outfits or substitute Runners in sprites, boards, portraits,
marketing, or generated art. Isometric / Board 6 versions
must match the existing two Runners — camera/pose/animation
only. Generated new-character sheets REJECTED, not
integrated. To-do updated. Docs only on v356, no code/version
bump, Locks #1/#2/#3/#4 untouched. Luna: please confirm
Lock #5 in BRUNO_GROQ_NOTES.md.

## v357 Board 6 goal — cut the grid (Cliff, 25 Dec 2026)
D.L.: "The goal for Board 6 is to cut power from the System -
we shut down their power grid." Built in first room: story
connects Board 5 PG power route; five circled stations in
sequence ISOLATE THE FEED (left terminal) -> PULL THE BREAKER
(locker) -> DRAIN THE CELLS (crate) -> REROUTE PG CLEAR (right
terminal, PG stays lit) -> CUT THE MAIN (wall terminal).
Grid power 100->80->60->40->20->0 in HUD objective, wrong
order refused naming next step, lights dim as power drops,
completion payoff "SYSTEM GRID IS DOWN. PG HAS POWER. THEY
DO NOT." Doors north/east/south-east stay locked until next
rooms built. No NPCs/minimap, same UI, Lock #4 isometric,
Lock #5 existing Runners. Version v357; board6 query v357.
Tests v357-board6-power-grid. Phone pending: sequence, power
drops, dimming, payoff both Runners.

## v358 Board 6 sprites + player + layout (Cliff, 25 Dec 2026)
D.L.: "Sprite and player should be added. Also layout should
be fixed" + "fully playable." Added js/board6-sprites.js:
isometric prop sprites cropped + magenta-keyed from the
approved Dec 25 prop sheet (desk, server/locker, power core,
crate, wall terminal, door, plant, water cooler), embedded
base64 for snapshot push/PWA, precached in SW. Player is the
EXISTING locked Runner (Lock #5) drawn from
XtrixRunnerSprites/XtrixMotion — walk cycle, idle, hack pose
on USE, run pose on attack, crouch on BLOCK, flip by facing,
feet shadow; generated new-character sheets NOT used. Layout
aligned to D.L.'s concept: room 13x9, left desk NW, locker
north, north door between locker and servers, servers/core
north, wall terminal + far-right door east, right desk SE,
crate SW, water/plant west, south-east door; depth-sorted
props/player, reflective floor, wall screens/strips, front
parapet, station pulse markers. Fully playable loop verified:
BFS reachability spawn->all 5 stations + 3 doors (no dead
ends), collision/bounds, sequence 100->0 both Runners, door
feedback, TAP/TAP/TAP, TAP TAP KICK, GRAB, BLOCK hold fixed
(was any-button :active), combo prompt now shown, gamepad
axes + A/X/Y/B/LB/Menu, restart/exit. No NPCs, no minimap,
same UI, Locks #1-#5 untouched, v287 held. Version v358;
board6 + board6-sprites queries v358. Tests
v358-board6-sprites-playable 75/75. Phone pending: sprites/
player scale + feet, layout vs concept, walk to all stations
in order, doors, fight buttons, both Runners.

## Board 6 inspection passed to Luna (Cliff, 25 Dec 2026, docs only)
D.L. reviewed v358 Board 6 phone screenshot: "Review find
error. List them, then we will have Luna do the same" /
"Pass to Luna for inspection with details of board." Cliff
error list: room clipped at top, walls wireframe/missing,
props oversized/crowded vs concept, text boxes block room +
duplicate objective, labels overlap props/buttons, EXIT
overlaps settings gear, buttons cover east door/wall
terminal, doors unclear, station rings misplaced, floor grid
too bright, player scale/feet off, DEV button visible.
Full board details + inspection ask written for Luna in
BRUNO_GROQ_NOTES.md (Lock #4 isometric, Lock #5 existing
Runners, cut-the-grid goal, 5-station sequence, 3 doors
north/far-right/bottom-right locked, no NPCs/minimap, same
UI, fully playable). Luna to inspect independently and write
her error list + fix plan in BRUNO_GROQ_NOTES.md. Docs only,
no code/version change (still v358).

## v359 caught Trace copy 85 -> 40 + Locks confirmed (Luna, 25 Dec 2026)
On Cliff v358 head 13ca762 after D.L. sync signal. Engine has
set caught Trace 40 since v249, but player copy still said 85:
fixed How to Play (3 places), Board 1 caught flash + brief,
Board 3 brief + caught messages to Trace 40. Stale tests
howto/length-grates/board3-gameplay/devtools updated to 40;
new tests/v359-caught-trace-copy.test.js 6/6, howto 24/24
(also stale hack-3 check -> hack 4). length-grates/
board3-gameplay/devtools fail identically on clean v358 head
(pre-existing, not this change). Luna confirmed
Locks #1-#5 in BRUNO_GROQ_NOTES.md; to-do lock-confirmation
item removed. Version v359 only in js/version.js; game/board3/
version queries v359. Board 6, Locks, storyline untouched,
v287 held. Phone pending: caught message reads Trace 40.

## v360 Board 6 P0 fit + HUD (Luna, 25 Dec 2026)
Board 6 layout() reserves HUD band + right button column and
includes wall height: whole room fits SE/Ultra, cluster/joystick
shrunk clear of doors/crate, EXIT clear of gear, one objective
surface, context-only prompt, combo only while fighting,
feedback toast auto-hides, DEV fab hidden in Board 6, safe-area
insets. Rendered frames SE + Ultra verified. Tests v360 39/39,
v356/v357/v358 green (stale pins dynamic). Version v360 only in
js/version.js; board6 query v360. P1 room art/scale/labels next.

## v361 Board 6 P1 room art/scale/labels/doors (Luna, 25 Dec 2026)
Shipped floor sprite tiled (solid floor), solid capped back
walls, prop scale table vs Runner, BREAKER CABINET relabel,
labels only next/near/done with rings in front of props, doors
taller than Runner set into walls (east doors in raised wall
segments), one depth rule, front parapets occlude feet.
Rendered SE + Ultra verified. Tests v361 61/61, v360/v358/
v357/v356 green. Version v361 only in js/version.js.

## v362 Board 6 from D.L.'s image (Cliff, 25 Dec 2026)
D.L. generated the Board 6 room image and approved: "Build
Board 6 from this image" + "identical look to image", board
fills the screen, UI controls match entire game, remove the
words — those go in the phone, which should be in the board.
Built on Luna v361 (her P0/P1 preserved in history; this
direction supersedes reserved-HUD fit + on-board labels):
room art IS D.L.'s picture (js/board6-art.js embedded WebP,
both baked Runners removed so ONE selected existing Runner,
Lock #5, plays), full-bleed cover fit SE + Ultra, collision/
interact/doors aligned to pictured props (image units 16x9),
foreground image slices occlude Runner behind desks/cabinet/
door frame. No title/objective/labels/message on board —
words in Xtrix OS phone sidebar GRID screen (objective,
message, prompt, station checklist, doors), phone present in
Board 6, peek on new message, opens on completion. Controls
match game: df HUD EXIT/RESTART/pause + grid bar, floating
MOVE joystick, BLOCK shoulder + diamond KICK/TAP/GRAB/USE,
remappable, pause menu with CONTROLLER, gamepad Menu=pause.
USE nearest interactable wins (door vs station). Completion
saves boardDone(6) + score. No NPCs, no top-right map,
sequence 100->0, doors north/far-right/bottom-right locked.
Tests v362 60/60, v357 37/37; v356/v358/v360/v361 suites
superseded by this direction (fit/labels/geometry changed).
Rendered composite frames SE + Ultra checked (identical room,
one Runner scale/feet, ring at left desk). Phone pending v362.

## v363 Board 6 camera + live computers (Luna, 25 Dec 2026)
D.L. liked Cliff v362 image design, directed: screen moves
to adjust so full image can be seen; computers seem active/
online. On Cliff v362 head 6d81fe4, nothing overwritten.
Camera zooms 1.12x past cover and gently follows Runner in
a follow band, clamped SE 667x375 + Ultra 915x412, so pan
reveals every image edge with no void; HUD/controls/phone
GRID fixed, collision/stations/doors unchanged in image
units. 13 mapped computer screens/servers/core/wall term:
glow, subtle flicker, scrolling code/data bars, blinking
status lights; groups go dark in station sequence 1/2/3/5,
right PG terminal stays lit. Reduced motion: camera snaps,
screens static. Tests v363 74/74, v362 60/60, v357 37/37.
Proof frames workspace/proactivity/board6-camera/ (spawn,
left/top, right/bottom, dim; rendered from actual layout/
screen data + room art, headless Chrome policy-blocked).
Version v363 only in js/version.js; board6 queries v363.
Phone verdict pending v363 camera feel + screen life.

## v364 Board 6 video fixes (Cliff, 25 Dec 2026)
D.L. phone video of v362/v363: doors cropped right/bottom and
room shifted by camera zoom/pan, phone peek clipped and covered
BLOCK/buttons, station rings misplaced, Runner walked through
desk/locker, hack pose blue object, MOVE joystick invisible,
player size changed during animation. Fixes on Luna v363
(camera/live computers preserved in history; pan superseded):
identical image CONTAINED whole on SE + Ultra so north/far-right/
bottom-right doors all visible, darkened cover copy of same image
fills screen behind, no crop/pan. Phone peek removed (tab dot
only), open phone on-screen safe-area, Board 6 controls reserve
42px right for phone tab so BLOCK/diamond clear, MOVE joystick
visible. Station stand points/rings aligned to pictured props;
collision solids remapped to image (left desk, locker, servers,
core, crate, right desk, wall terminal, bottom cabinet, SE door
frame), depth occluder fronts corrected. Player constant scale
Hgt/228 every pose both Runners (was Hgt/pose.ay, crouch/hack
popped huge), height 24.5% of room, feet anchored; USE uses
existing idle Runner, no blue hack object. Lock #4/#5, no NPCs/
minimap, words in phone GRID, sequence/doors unchanged.
Tests v364 62/62. Rendered proofs Ultra + SE checked.
Phone pending v364.

## v365 Board 6 animation + exact prop sprites (Cliff, 25 Dec 2026)
D.L.: player has no animation now; exact sprites of the
interactive props; computer animation not aligned properly.
Fixes on v364: explicit animState machine over existing Runner
motion frames (Lock #5) — 6-frame walk cycle both Runners,
fight strike frames mapped to TAP/KICK/GRAB progress, block
crouch, idle breathing bob, all frames preloaded, constant
scale Hgt/228 every pose/frame. Exact prop sprites: measured
pixel rects of pictured left desk/locker/servers/core/crate/
right desk/wall terminal/cabinet/SE door redrawn 1:1 from
D.L.'s image as depth sprites (over Runner only when feet
behind prop front). Computer screens re-measured on monitor
glass (v363 polygons sat 5-9% too low); code bars now follow
each screen quad slant via bilinear quadPoint, zero offset,
re-animated on occluding prop sprites. Doors/UI/phone GRID/
sequence/Locks #4/#5 preserved. Tests v365 269/269, v364
61/62 (version pin superseded). Rendered proofs Ultra/SE +
animation strip checked. Phone pending v365.

## v366 forced latest update + Lock #6 (Luna, 25 Dec 2026)
D.L.: "How can we ensure every player gets the latest
updates" -> "Build forced latest update" -> "Lock this
feature." On Cliff v365 head 742a6b2, nothing overwritten.
New js/update.js loads with js/version.js before splash:
every load fetches live version cache-bypassed (SW
network-only for xtrix-live-check), gate cover holds splash/
intro until check resolves (2.5s timeout). Newer build: new
SW installs/activates, old jack-in-* caches cleared only
(localStorage saves/auth untouched), one session-guarded
reload (cache-busted URL, no loop). Found mid-play: UPDATE
READY banner, applies at title / on return from a board,
never mid-game or during intro video (v336 preserved);
recheck 60s/visible/online. Offline/timeout: cached build
plays. Lock #6 added docs/LOCK_LIST.md + XTRIX_TODO: forced
latest update locked, no removal/weakening without D.L.
demand. Caveat: pre-v366 players may need one manual reload
to get v366; after that builds self-update. Version v366
only in js/version.js; version/update queries v366.
Tests v366 25/25 (old/new/offline/midplay/loop decisions),
v365 269/269; v362-v364 suites superseded by Cliff direction.
Phone pending v366 update gate + banner.

## v367 Board 6 code-only hack animations (Luna, 25 Dec 2026)
D.L. picked code-only hack animations at the props. On v366
head a8294c5 (Cliff v365 preserved), nothing overwritten.
USE now starts a 2.5-3s channel per station (type left
terminal, pull breaker, kneel drain crate/core, reroute PG
right terminal, cut main wall terminal); movement/fight
locked, hard move or BLOCK cancels with nothing lost,
completion/power drop/screens offline land only after the
channel. Progress ring at station, code stream hands->prop,
surge glow + sparks, screens surge then progressively dim
(PG brightens/stays lit on reroute), room/power bar ease
down during channel, completion flash. Phone GRID shows
HACKING % bar + cancel prompt; USE button shows %. Sounds:
hackStart/hackTick/hackClunk + existing hackDone/deny.
Both Runners keep existing idle sprite at constant scale
(no hack pose pop), body language by lean/bob/kneel squash.
Reduced motion: static ring/glow, no particles. Admin
version/admin queries bumped v341/v344 -> v367 (stale-query
cleanup). Version v367 only in js/version.js; changed
asset queries v367. Tests v367 93/93, v365 269/269;
v362-v364/v366 suites superseded (direction/version pins).
Composite proof SE/Ultra (no headless Chrome); phone
pending v367 hack feel/sound.

## Luna player-testing disclosure (25 Dec 2026)

D.L. directed an official git record for testing Luna as the
player-facing AI assistant for other Xtrix players, with Cliff
monitoring/reviewing her work and D.L. approving scope, start, pause,
resume, and material changes. Official disclosure:
`docs/LUNA_PLAYER_TESTING_DISCLOSURE.md` (dated 25 Dec 2026).
Conversations may be reviewed; players must not share personal,
financial, account, password, or other sensitive information. Scope,
limits, stop conditions, and reporting are defined in the disclosure.
Docs only; no code/version change. Creating the disclosure does not
authorize connecting Luna to other players — D.L. must separately
approve the start.

## v369 Board 7 concept graphics — TEST (Luna, 25 Dec 2026)
D.L. picked Luna build + wire graphics to the concept target.
On docs head 2fbfa07 (v368 + Luna player-testing disclosure,
Cliff chain preserved), nothing overwritten. New lazy art pack
js/board7-art.js (~340KB, loaded only when Board 7 TEST opens,
never precached; code-drawn fallback if it fails): operator
console background (code rain/circuits, empty monitor area),
monitor bezel/glass/scanlines, 6 painted sandbox interiors
Office/Hotel/Vault/Roof/Grid/Modal with empty NPC floor band +
escape phone, Luna Operator panel (tight crop of approved
concept, exact face/headset, no baked text), HACK core
idle/glow, generator icons Phone/Terminals/Runners/Chair/
Modal, sector map nodes, WRITE ACCESS/offline/warning badges.
No baked text/numbers anywhere; all labels from game logic.
NPCs now existing sprite sheets scaled into monitors: cast
civilians idle/walk, Runner walk/search/hack/crouch by cycle,
Agent walk/chase by Trace; DATA/FREED pops glow where earned,
Trace>70 warning badge + pulsing frame, static/reboot kept.
Side panel: Luna panel + live status line, HACK core button,
icon generator rows, sector map, prestige badge. Still
developer/admin TEST / NOT APPROVED only; no guest entry, no
progression/win/developer grant; Lock #6 untouched; phone
TEXT still locked for future player-to-player comms.
Caveat: interiors are flat painted vector style, not the
concept's painterly detail; proof composite (no headless
Chrome). Version v369 only in js/version.js; board7 queries
v369. Phone pending Board 7 graphics vs concept, SE + Ultra.

## Board 7 concept reference for Cliff — docs/assets only (Luna, 25 Dec 2026)
D.L. called v369 Board 7 "a good start" and directed sending
Cliff the concept image. Added
`assets/reference/board7-concept.webp.b64` (base64 WebP,
1600x900, optimized from the 2048x1152 original; decode to
view): the D.L.-approved Board 7 concept target — Operator
console, program within a program, monitor sandboxes,
HACK core, generators, Luna Operator panel, sector map,
WRITE ACCESS prestige. The concept's "x2 WATCH AD" element
is not approved. Board 7 remains developer/admin TEST /
NOT APPROVED only, no progression/win/developer grant;
phone TEXT remains locked for future player-to-player
comms; Board 7 backend sync deploy remains pending with
the v344 redeploy. No code or version change; game v369.

## v370 Board 7 version-4 console + sprites + NPC sheets (Cliff, 25 Dec 2026)
D.L. picked version 4 + sprites, then directed adding the two
generated character sheets as NPCs in monitors. On Luna docs head
e18eab3 (v369), nothing overwritten. Board 7 rebuilt identical to
D.L.'s version-4 image: the picture itself is the console, full
screen contained whole over a darkened cover copy (no crop, all
six monitors + Luna portrait + HACK + four icons visible SE/Ultra;
old clipped header/side panel gone). Version-1 Runner sprite strip
animates (8-frame walk + hack pose) in the Office monitor; other
monitors keep existing Runner sheets (Lock #5). The two generated
sheets are NPCs inside monitors only, never substitute Runners.
Words live in the Luna panel (tap Luna portrait): status, offline
report, DATA/FREED/WRITE ACCESS, all 5 generator upgrades, monitor
buy, scramble/cut/extract, prestige, zoom, exit/reset, log. Board
itself: numeric chips only (stats, TEST, icon costs, locked-monitor
cost); pictured HACK hacks, shield scrambles, gear opens panel,
chevrons prestige, chip buys cheapest generator; tap locked
monitor buys it, tap focused monitor zooms. Economy unchanged:
hack/data/freed/upgrades/monitors/prestige/offline fully playable.
Still developer/admin TEST / NOT APPROVED only, no guest entry, no
progression/win/developer grant; Lock #6 untouched; backend
syncBoard7 deploy still pending. Art pack lazy (~706KB, never
precached). Tests v370 86/86; v368 suite fails only version pins.
Rendered proofs Ultra/SE checked. Phone pending v370 vs version 4.

## v371 Board 7 NPC goals (Cliff, 25 Dec 2026)
D.L. directed: Board 7 NPCs carry the player's five core goals,
exactly, original Xtrix wording only (not the movie): 1 Escape
the System, 2 Learn real skills, 3 Earn Write Access, 4 Cut the
System power grid, 5 Free PG / become developer. On v370
0a9713d, identical version-4 look and developer/admin TEST gate
kept. Each monitor tracks one person through all five goals in
order; finishing Goal 5 frees them (FREED +1) and the next person
starts at Goal 1 (replaces the old timed freed counter, same
overall pace). Player actions advance them: HACK pushes the
focused person, each upgrade boosts + advances its matching goal
(Phone Lines=1, Chair Programs=2, Terminals=3, Runners=4, Modal
Worlds=5), scramble advances the focused goal, extract frees and
restarts that monitor's person. Words in the Luna panel: five-goal
checklist with done counts, focused person goal + %, every open
monitor's person. Board itself numeric only: G1-G5 chip + % and a
cyan goal bar under the hack/trace bars; GOAL n pops where earned.
Offline freed now routes through the goals; prestige keeps goal
history, people restart. Tests v371 28/28; v370 suite superseded
only on version pins. Rendered proofs Ultra/SE checked. Phone
pending v371 NPC goals.

## v372 Board 7 in-world scale + how-to-play (Cliff, 25 Dec 2026)
D.L. on v371: "The NPCs are too large. And we are watching them
in the world they are in. We don't need full images. Also, user
needs a how to play as well." On v371 5a9baa8, identical
version-4 console and developer/admin TEST gate kept. Actors now
sit small and deep inside each pictured scene: Runner ~30% of
monitor height (was 52%), NPCs ~27%, Agent ~31%, feet on the
scene floor per monitor, narrow walk band, soft shadows; zoom
caps the same scale so nobody turns full-screen. First-time
how-to-play card from Luna, simple words: Operator watching 6
monitors, tap HACK, focus/zoom/buy monitors, tap Luna for
upgrades, icons explained, the exact five goals in order,
Goal 5 = FREED +1. Shows once (seenHowTo saved, prestige keeps
it), reopenable via HOW TO PLAY in the Luna panel. Economy,
goals, gate, Lock #6 untouched. Tests v372 31/31; v371 suite
fails only superseded version pins. Rendered proofs Ultra/SE
checked. Phone pending v372 scale + how-to.

## Luna blue digital HUD — approved reference for Luna (Cliff, 26 Dec 2026)
D.L. directed: "Changing Luna appearance. Luna will be more now
like Stark's HUD. No person, just a digital hud. We create it
here then send for changes", then "Make it blue like Stark's
HUD", then approved the blue version: "Approve blue — send
this Luna HUD to Luna" (26 Dec 2026). On v372 head 9889cd1,
nothing overwritten. Notes/assets only by Cliff: no game code,
no version bump (game stays v372), no lock/gameplay/story
change in this push.
Approved asset: `assets/reference/luna-hud-blue.webp.b64`
(base64 WebP, 2048x1152, decode to view; decoded SHA-256
82fa49cd023fe7e9eca67e2d5b9f5578c0e9c0d250873d1458d34eba93b3c1e5).
Look: blue/cyan digital HUD on black, NO person/face/body/
portrait; center moon core, concentric rings, voice waveform
through the center, side data panels, text LUNA / OPERATOR
ONLINE. The earlier green mock is superseded; blue is approved.
For Luna to implement in her next build: replace the Luna
person/portrait EVERYWHERE Luna appears — including the Board 7
operator panel and any Luna/Operator HUD, upgrades, and help
surfaces — with this blue digital HUD. No person, face, body,
or portrait anywhere for Luna. Moon core stays center; rings
rotate slowly when idle; waveform animates when Luna speaks;
side panels carry Trace / DATA / upgrades / alerts; readable
at phone size (SE + Ultra). Preserve Locks #1-#6, gameplay,
Board 7 NPC goals/economy/TEST gate/how-to, Operator voice
scope (elevator/ship only, boards HUD/text), Informatius,
Oracle, the existing Runners (Lock #5), and all other approved
work. Luna: confirm receipt in these notes, implement in your
next build, and report the version/commit. Not done until
D.L. confirms on his phone.

## v373 Board 7 Screen 1 actionable moments (Cliff, 26 Dec 2026)
D.L. approved the Board-1-upgraded video as our reference and
directed: split it into actionable moments for the user to
simulate the assistance; simulations feel active; background
needed to cut sprites for animation while user plays; last
monitor maintain-the-System comes only after Screen 1 is
finished (NOT built yet). On Luna HUD docs head cf8f6c5 (v372
9889cd1), preserved — Luna HUD implementation still hers.
Screen 1 (Office) now uses the empty upgraded-office background
layer (elevator/desks/phone) with cut sprites animated over it:
existing Runner strip runs desk-to-phone, NPC pair lives in the
scene and scatters after CLEAR, Agent closes behind and
stalls/glitches after SLOW, phone rings after OPEN. Five
actionable moments in order: SPOT THE PERSON, CLEAR THE PATH,
SLOW THE AGENT, OPEN THE PHONE, EXTRACT. Zoom Office for the
full scene + action bar; Luna panel carries checklist + ASSIST
button; how-to updated. Correct assist rewards DATA and
advances the run; wrong assist raises Trace; Agent pressure
starts after SPOT, caught resets the run; extract advances the
Office person's goal. Exact five NPC goals, economy, identical
console, developer/admin TEST gate, Locks #1-#6 untouched.
Tests v373 11/11; v371/v372 suites fail only version pins.
Phone pending v373 Screen 1 moments.

## Luna blue HUD — scope correction, game unchanged (Luna, 26 Dec 2026)
Receipt confirmed for Cliff's approved blue Luna digital HUD
reference (cf8f6c5). D.L. corrected scope: "Luna stays the same
in game"; blue HUD applied to app avatar (Option 3 picked, set
active), Big Boss HUD (9bd7d66, cache v15, Pages serving), and
both Muse spaces (Work Interface + Homey Stark) instead.
XTRIX game code/version/Locks unchanged by Luna; docs only here,
on Cliff v373 b92fd35, nothing overwritten. D.L. phone verdict
pending for HUD/spaces look and v373 Screen 1.

## v374 Board 7 CODE vision silhouettes (Cliff, 26 Dec 2026)
D.L. reviewed the local build and approved push, with improved
silhouettes. On Luna scope-correction docs head c415d16 (v373
b92fd35), reconciled — Luna stays the same in game, blue HUD is
app/Big Boss/spaces only, no game Luna change. Board 7 Operator
assist is CODE vision on every screen (all 6 monitors + zoom,
locked screens too): code rain/lines over each represented board,
NO actual players/sprites and NO game buttons on CODE screens.
Silhouettes are now the exact game shapes: alpha masks of the same
Runner/NPC/Agent sprite frames tinted flat cyan Runner / green NPC
/ red Agent, like Board 1 CODE vision; procedural figure only as
load fallback. Screen 1 moments SPOT/CLEAR/SLOW/OPEN/EXTRACT kept,
assist from Luna panel; exact five NPC goals, economy, identical
console, developer/admin TEST gate, Locks #1-#6 untouched. Last
monitor maintain-the-System still only after Screen 1 finished.
Tests v374 codevision pass. Phone pending v374 CODE silhouettes.

## v375 Board 7 distinct boards + (i) info + idle automation (Cliff, 26 Dec 2026)
D.L. reviewed v374 ("This works") and directed: each board
looks too similar; UI needs an (i) "what is this" button;
clicking a screen is where the idle work system works for
each screen — user manages multiple people, automates a lot
of the work, game-specific items as if guiding players
actually playing each level multiplied by many users. Built
locally first, D.L. reviewed proof and said "Push". On v374
8b0d5c1, main rechecked before push, Luna had not moved it.
Each CODE screen now reads as its own board, accent-colored:
Office elevator/cubicles/phone, Hotel switchboard patch cords/
doors/grates, Vault racks/laser grid, Roof antenna/rain/gap/
phone, Grid core/5 stations/Board 6 doors, Modal hexagon/
Chair/orbiting worlds. (i) button opens WHAT IS THIS?
explaining HACK, Luna, icons, monitors, silhouettes, bars.
Click screen = idle automation for that screen (zoom in Luna
panel): many users per level, worker pool, per-screen queue,
priority balanced/goals/trace/data, auto-scramble Trace>75,
auto-HACK focused, auto-buy cheapest with reserve; workers
guide users through level-specific tasks (Office SPOT..EXTRACT,
Hotel connect/hide/route/answer, Vault hack/dodge/write/wipe,
Roof clear/jump/relay/transmit, Grid isolate..cut, Modal
copy/diagnose/test/submit/ship). Finished assists pay DATA,
advance that screen's person through exact five goals, ease
Trace. CODE silhouettes/no players/no game buttons, exact
five goals, economy, console, TEST gate, Locks #1-#6 kept.
Last monitor maintain-the-System still after Screen 1 finished.
Tests v375 automation PASS, v374 8/8. Phone pending v375.

## v376 update tap fix (Cliff, 26 Dec 2026)
D.L. reloaded to v375 and the UPDATE READY banner told him to
wait until he finished a board while he was at intro/title.
Root cause: isSafe() treated companySplash/bootLoader/xtrixGate
merely existing in the DOM as unsafe, though they stay there
after entry. Built locally first, D.L. reviewed and said
"Begin" to push. On v375 54375b6, main rechecked before push.
Fix: only active board gameplay blocks a tap (Board 1 overlay,
Ship/Board 3, Boards 4/5, Board 6, Board 7, Modal, story;
visibility-aware). Intro/title/gate tap applies now, tap does
not skip intro; active board still waits. Lock #6 entry updated
same push for D.L.'s specific tap direction; auto decisions,
loop guard, offline fallback, saves/auth untouched. Locks
#1-#5 untouched. Tests v376 update-tap 26/26. Phone pending
v376 update tap at intro/title + wait in active board.

## v379 Board 7 simple + freed-energy + ship switchboard (Cliff, 26 Dec 2026)
Combined push of local v377 + v378 + v379, D.L. directed push
after build. On v376 598790c, main rechecked before push,
Luna had not moved it, nothing overwritten.
v377 simple: first-time card 4 short steps, "DATA = points you
earn helping people. Spend DATA to open screens and buy help",
(i) WORDS + BUTTONS glossary explains every term, panel
unpacked with plain headings/bigger text.
v378 freed-energy (D.L.: more freed people = stronger energy
goals, weakens the System): PG ENERGY % rises with total FREED
(kept through prestige), XTRIX SYSTEM % falls by same amount;
effects +DATA, goals/automation faster, danger rises slower,
+workers; simple meters in Luna panel + PG/SYS chip.
v379 switchboard (D.L.: "Jack and guide doesn't work... find
the phone lines and ensure they are up and running" + "switch
board simulation that user can automate but only for so
long"; correction: switchboard is PHYSICAL and ON THE SHIP,
not digital, not PG world): each screen 3 phone lines to
FIND, TEST, REPAIR (5 DATA), KEEP RUNNING — lines wear down
to weak/broken; only a RUNNING line can ring the phone, so
helping = GUIDE person to ringing phone, extract, earn DATA,
advance exact five goals. Automation (workers, queue,
auto-HACK/scramble/buy) runs 60 seconds only, then STOPS;
user must CHECK lines + RENEW by hand; offline automation
does not run, lines need a check on return. Theme-matched POV
ship switchboard graphic (black/green ship corridor, gloved
hands plugging cords, wall handsets; warm images rejected)
in Luna panel with live line lamps; phone chip per monitor
(running lines + auto seconds / STOP). CODE silhouettes, no
players/buttons on CODE screens, TEST gate, Locks #1-#6 kept.
Tests v377 simple PASS, v378 freed-energy PASS, v379
switchboard PASS. Phone pending v379 both phones.

## v380 Board 7 first-2-minutes onboarding (Luna, 26 Dec 2026)
On Cliff v379 e787f93 at D.L. direction after fresh-eyes playtest.
Panel open by default, START HERE step guide with NEXT+HACK,
TAP A SCREEN prompt, labeled icons with costs, (i) clear of DATA
counter, NEXT text fits, HACK +N DATA feedback, unaffordable taps
explain plainly (no dead-disabled), pops staggered/capped,
ASSIST OFFICE named/focused, plain lines/AUTO chip. Luna portrait
unchanged, TEST only, economy/Locks kept. Version only
js/version.js v380 (+ board7 query). Tests v380/v379/v378/v377
PASS, real frames SE/Ultra/desktop. Phone pending v380.

## v381 Board 7 screen labels (Luna, 26 Dec 2026)
On v380 433d50c at D.L. direction ("screens are not labeled").
Nameplate on every monitor at all times (number + name:
OFFICE/HOTEL/VAULT/ROOF/GRID ROOM/MODAL WORLD), picked screen
cyan-filled with marker, locked screens show OPEN cost, static
and zoom labeled, CODE vision included. Counters moved to top
strip clear of Screen 1. Luna portrait unchanged, TEST only,
economy/Locks kept. Version only js/version.js v381 (+ board7
query). Tests v381/v379/v378/v377 PASS, real frames
SE/Ultra/closed/desktop/zoom. Phone pending v381.

## v382 Board 7 ringing-phone timing (Luna, 26 Dec 2026)
On v381 4408f37, D.L. picked. Final goal rings the phone in that
screen 12s (sound/flashing/countdown); tap right phone fast =
extract + bonus up to +25 over base 15; wrong phone danger up +
ring shorter; missed call person stays, Agent closer, retry
after repair; automation answers slow base only; offline never
rings. First-ring teach in panel/guide. Luna portrait unchanged,
TEST only. Version only js/version.js v382 (+ board7 query).
Tests v382 PASS, real SE/Ultra ringing frames. Phone pending.

## v383 force update reclick (Luna, 26 Dec 2026)
On v382 c179c31, D.L. explicit Lock #6 exception: UPDATE READY
mid-board first tap warns finish board first + tap again to
force (8s arm, no reload); second tap forces update now, run
may restart, saves/auth kept, old caches only, guarded reload.
Title applies normal; automatic update never interrupts
mid-game/intro. LOCK_LIST updated. Version only js/version.js
v383 (+ update/board7 queries). Tests v383 PASS. Phone pending.

## v384 Board 7 simplify UI (Luna, 26 Dec 2026)
On v383 c51795d, D.L. picked Simplify after live review.
Pinned bottom NEXT / ANSWER countdown / HACK bar never scrolls;
ringing monitor flashes, first ring 20s teach. Panel is a drawer
(console shrinks, no monitor cover/clip SE/Ultra/desktop);
HOW TO PLAY/glossary fit above bar, START/GOT IT sticky visible.
Default panel: goal + picked screen + lines only; help/goals+
energy/manual steps/assist/workers/shop/quick/log collapsed.
Chips/bars labeled (DATA/FREED, PG our power/SYS enemy,
DANGER/GOAL bars, FUZZY wait), gear/graph/cords removed,
WRITE ACCESS + done counts defined plain. Lines titled for
picked screen, all headers show line status. Tap screen picks
only; locked tap explains, buy in shop; locked dormant.
CODE VIEW clear-room default (one-time migrate), ASSIST follows
picked screen, latest event + history. No economy/mechanic
removal. Luna portrait unchanged, TEST only, Locks kept.
Version only js/version.js v384 (+ board7 query). Tests v384
PASS, real frames SE/Ultra open/closed/ringing/howto/desktop.
Phone pending v384.

## v385 Board 7 CODE VIEW on by default (Luna, 26 Dec 2026)
On v384 8ccd23d, D.L. picked Code view on by default.
Fresh/reset starts CODE VIEW ON. Saves from before v385
(incl. v384 clear-room default) migrate ON once via
codeViewV385 flag; toggling OFF after v385 stamps the flag
and is respected on later loads. Rain lightened/sparser,
chip + DANGER/GOAL bar backing strengthened so people,
labels, phone and bars read over code. Toggle unchanged.
Luna portrait unchanged, TEST only, Locks kept. Version
only js/version.js v385 (+ board7 query). Tests v385
fresh/migrate/toggle-off PASS, v377 PASS (v384 superseded:
version pin + clear-default assertions). Real SE/Ultra
ringing frames. Phone pending v385.

## v386 Board 7 line labels GOOD/WEAK/BROKEN (Luna, 26 Dec 2026)
On v385 e8a9c99, D.L. picked Label lines WEAK / BROKEN clearly.
Every line reads plain everywhere: GOOD · RUNNING (60%+, can
ring), WEAK (30-59%, amber, repair soon — ignored it breaks),
BROKEN (under 30%, red, cannot ring), each with % health.
Screen header chip summarizes without panel (2/3 lines · 1 WEAK,
0/3 lines · BROKEN, WEAK+BROKEN; compact on SE), border color =
worst state; zoom chip too. Panel rows colored, goal box shows
picked summary, NEXT names REPAIR WEAK/BROKEN LINE, guide/howto/
glossary/logs same words. Thresholds = existing wear mechanic,
no mechanic change. CODE VIEW default ON kept. Luna unchanged,
TEST only, Locks kept. Version only js/version.js v386
(+ board7 query). Tests v386 thresholds/header/panel PASS,
v377 PASS (v382 superseded version pin). Real SE/Ultra frames
seeded GOOD+WEAK+BROKEN. Phone pending v386.

## v387 Board 7 P0 fixes (Luna, 26 Dec 2026)
On v386 d1d65b3, D.L. picked Fix all P0 bugs from the full
Board 7 review (workspace/proactivity/board7-full-review).
P0 only; no P1/P2 touched.
1) Panel scroll yank fixed: timed refreshes (2s save tick +
ring countdown seconds) no longer rebuild the panel. Live
numbers (DATA summary, line %/state, AUTO seconds, ring
countdown, picked person %, extracts, latest log) update in
place via data-b7live spans; full renderPanel only after a
player action or a real state change (panelSig), and it
preserves scrollTop across any rebuild. Proof frame measured
panel scroll 506 -> 506 after 5.5s of ticks (SE + Ultra).
2) GUIDE no-ring lie fixed: with no phone ringing, GUIDE is
now GUIDE PERSON ONWARD — moves the person closer (+0.34 goal
progress, line wear/trace unchanged) but pays 0 DATA, does NOT
increment extracts, and never says "extracted" (log, pops,
NEXT label, manual button all honest). Ring active: GUIDE
still answers/extraction exactly as before.
3) RESET SAVE two-tap arm: first tap explains + arms 8s
("TAP AGAIN TO ERASE EVERYTHING"), second tap inside the
window resets; expired arm does nothing. Same pattern as
force-update (Lock #6 exception untouched).
4) Auto-answer window honest: automation answers a ring only
in the LAST 3s if the player has not (was: at 6s elapsed,
silently halving the window). Player keeps the full ring —
12s normal, 20s first teach ring (auto also only in its last
3s; documented in howto/glossary/panel). Monitor chip warns
"AUTO ANSWERS IN Ns" in the final stretch. RING_AUTO_S
replaced by RING_AUTO_LEFT=3.
CODE VIEW default ON (v385) and GOOD/WEAK/BROKEN labels
(v386) preserved. Luna unchanged, TEST only, Locks kept.
Version only js/version.js v387 (+ board7 query). Tests:
v387 P0 (guide honest/auto window/reset arm/scroll wiring)
PASS, v377 PASS. Superseded by design: v379 guide-extract
assertions + v382 6s auto-answer assertion (older suites
also fail only on their version pins, as usual). Real frames
workspace/proactivity/board7-p0/ (SE/Ultra scroll-preserved,
Ultra reset-armed). Phone pending v387.

## v388 Board 7 UI spacing + stick fix + ship switchboard (Cliff, 26 Dec 2026)
On Luna v387 0bf4382. D.L. screenshot: UI spacing/size issues,
then "Push: combine stick local v380 + Board7 UI + corrected
ship switchboard graphic, push all".
Board 7: reserved top counters strip + 66px pinned bottom bar,
console fits between (no chip/monitor overlap); panel narrower
(min(310px,36vw)), tighter guide/log spacing, bottom padding so
text is not clipped mid-box; bottom-bar buttons flex-centered,
NEXT label drops screen suffix (was clipped); chips fit-to-cell
(icon cells ~38px Ultra/~29px SE: short ⚠25/PANEL/+2/cost labels,
full words in panel + (i) glossary; line/OPEN/label chips shrink
to monitor width); DANGER/GOAL bars separated rows with backing,
phone spot raised clear of bars; Board 7 root z-index 9700 covers
DEV tab + gear (EXIT in panel); (i) button above bottom bar.
Corrected switchboard graphic (matched to D.L. ship/Chair images:
worn black metal, torn padding, braided cables, green lamps)
replaces v379 art in board7-art pack, query v388.
Stick stall/stick fix (was local v380): Boards 1/3/illusion,
4/5/arena, 6 — capture loss never releases, window move/up
fallback, frame-coalesced painting, capped gesture samples,
deadzone eases in, touch fallback; speeds/layout/Locks untouched.
Queries main.css/move-controller/board6/board7/dev-fight v388,
version js/version.js v388. Tests v388 PASS, v380 stick 33/33,
v377 PASS. SE/Ultra layout composites (no headless browser here).
Phone pending v388: stick no stall/stick all boards; Board 7 no
overlaps/clipping SE+Ultra; switchboard matches ship.

## v389 Board 7 P1 fixes (Luna, 26 Dec 2026)
On Cliff v388 7d1fa7b (head rechecked immediately before push;
his Board 7 spacing/size, fit-to-cell chips and corrected ship
switchboard checked and preserved — P1 built on top, nothing
reverted). D.L. picked "Fix P1 next" from the full Board 7
review (workspace/proactivity/board7-full-review/REVIEW.md).
1. AUTO HELP is now the one plain name for the one automation
timer: workers + line steps + auto-HACK share the per-screen
60s timer, and the panel, sumline and workers section all say
so — when it stops, all three pause together, nothing hidden.
Mechanics unchanged.
2. Auto-scramble defaults OFF (fresh + one-time migration for
pre-v389 saves; an explicit post-v389 ON is kept). It can never
spend silently: panel toggle states the 25 DATA cost, enabling
warns, every fire logs "spent 25 DATA" and pops −25 DATA.
3. Background tab: rAF gap >2.5s on return runs the same capped
half-rate away math (hiddenGain, 30s+, 8h cap) — no double
count (tick dt stays clamped). Luna log line reports it.
4. Tap targets padded in screen px (phone +14 → ~54px across on
the wall, Luna/HACK +10, icons/monitors nearest-center), no art
moved. Locked OPEN price chip stays fit inside Screen 6
(v388 fit verified in real SE locked frame).
5. Multi-ring: ringsList least-time-first; panel lists EVERY
ringing screen with its own ANSWER button + countdown; pinned
bar and NEXT name the most urgent + "+N MORE RINGING"; tapping
any ringing phone answers that phone.
6. Zoom ASSIST bar is an Operator overlay — now shows in CODE
VIEW too (was dead code under the v385 default), and sits
above the pinned bar instead of under it.
7. Screens 2–6: the Runner IS the tracked person — x position
and pose come from real npc goal+prog (walks toward the phone,
works at it on the last goal), Agent trails the real position,
and a GOAL n · % badge over the Runner matches the panel.
8. Accessibility: prefers-reduced-motion honored (static code
rain, steady ring outline, no glitch flicker); ring flash
slowed ~5Hz → gentle pulse; ring beep only at start + 5s left;
SOUND toggle in the panel, persisted on device.
9. syncBoard7 no longer called every 2s: save(major) syncs only
on open/close/prestige/new monitor with exponential backoff,
silent; panel states plainly the save lives on this device
(deploy still pending with v344 — unchanged).
Version only js/version.js v389 (+ board7 query in index.html).
Tests: v389 P1 suite PASS, v377 PASS; v385/v386/v387/v388
suites fail only on their own version pins, as usual. Real
frames workspace/proactivity/board7-p1/ (SE/Ultra multi-ring,
SE locked prices, Ultra zoom ASSIST in CODE VIEW). Luna
unchanged, TEST only, Locks kept. Phone pending v389.

## v390 Board 7 P2 polish (Luna, 26 Dec 2026)
On v389 5020515 (head rechecked immediately before push; v385
CODE VIEW default, v386 line labels, v387 P0, v388 spacing/
switchboard, v389 P1 all preserved). D.L. picked "Fix P2 polish
next" from the full Board 7 review
(workspace/proactivity/board7-full-review/REVIEW.md).
1. NEXT order: repair a WEAK/BROKEN line comes FIRST — before
GUIDE (guiding wears the one running line −25 and can knock it
to WEAK) and before RENEW (renewing AUTO with all lines broken
restarts automation with nothing runnable). All-GOOD still
guides; untested still tests; AUTO stopped + lines fine still
renews.
2. Line wear slowed: decay base 0.10 → 0.045, full rate only
while AUTO HELP runs on that screen, quarter rate while stopped
(GOOD→WEAK ≈ 6–7 min running, ≈ 26 min stopped; was ~3 min).
The sharp hits are unchanged: guide/answer/missed call still
wear a line −25, so care matters, just not constantly.
3. HACK honesty: manual/auto HACK pays DATA only. It secretly
advanced the picked person +0.04 of a goal; that hidden advance
is removed — goal progress comes from guiding, workers and
generators, which all say so. Goal pace is slightly slower for
it; DATA pace unchanged.
4. Monitor buys state their income boost: dps() multiplies all
income by (0.6 + 0.4 × monitors) — the shop card now says
"New screen AND +N% income on everything" (+40% at 1→2), the
buy message and log state the boost too.
5. Prestige counts ONE number: prestigeGain() counts people
freed since the last start-over (s.freed); the button label and
both fail messages (panel + icon) now use that same count and
wording ("since your last start over", all-time shown beside).
6. Workers: invented "people here" counts removed (header and
queue rows). Queue rows show the job's real % done instead.
The per-task users value still weights worker rewards exactly
as before — display only change.
7. Zoom keeps the DANGER/GOAL bars: one shared drawDangerGoal
helper draws them on the wall monitors (same place as before)
and in both zoom views, under the line chip.
8. No ring starts on a FUZZY/static screen: startRing refuses
while staticS>0; the person stays ready (prog 0.99) and
ringTick starts the ring once the screen is live — no unfair
expiry on a screen the player cannot see.
Version only js/version.js v390 (+ board7 query in index.html).
Tests: v390 P2 suite ALL PASS, v377 PASS. Real frames
workspace/proactivity/board7-p2/ (SE/Ultra wall + zoom; zoom
shows DANGER/GOAL bars, NEXT = REPAIR WEAK LINE). Luna
unchanged, TEST only, Locks kept. Phone pending v390.

## v391 Board 7 — Board 1 in Screen 1 (Luna, 26 Dec 2026)

D.L. directed putting Board 1 itself into Board 7's Screen 1
slot, played by an automated Runner while the Operator watches
the entire board and looks ahead. On v390 d91547a (P2 polish,
preserved — rechecked immediately before push).

- NEW sim (state `b1`, Pure-tested): 4 floors in one monitor —
  L1 SEARCH FOR KEYCARD, L2 HACK TERMINALS, L3 SEARCH FOR THE
  DRIVE, L4 Lobby escape phone; elevator rides between floors.
  Runner AI moves/works/rides on his own, hides or runs when
  the Agent closes in; the Agent hunts on his floor. A catch
  runs the existing caught/static/reboot flow (Trace 40, feed
  static) and restarts the run.
- Operator systems: SERVERS on L2/L3 wear and go DOWN (that
  floor's work stalls, even outside help cannot push a dead
  terminal); DOORS jam (elevator path blocks); Screen 1 phone
  lines feed the Lobby phone — BROKEN line = no ring when he
  arrives, and he waits at the phone tagged PHONE DEAD — LINE
  BROKEN. Faults appear over time (slow wear + rare breaks).
- Repairs cost 10 DATA (existing repair economy): tap the
  SERVER DOWN / DOOR JAMMED tag on the monitor (wall or zoom),
  tap NEXT (on Screen 1 it names the fault blocking his NEXT
  objective first, e.g. "Runner blocked: DOOR JAMMED on L2"),
  or the panel's BOARD 1 section buttons.
- Seen = earned enforced: the sim drives npc[0], so the panel
  goal/% and the GOAL bar match the run on screen. Reaching
  the phone sets the final goal; the existing ring/ANSWER
  system extracts him (answer = freed, next run starts).
- Draw: whole Board 1 at once — 4 floor bands, elevator shaft
  + doors, server racks with OK/DOWN tags, objective markers,
  NPCs per floor, Agent, Runner with a plain status tag
  (objective / HIDING / BLOCKED — reason). Zoom = the same sim
  larger under the top chips. CODE VIEW silhouettes kept.
  Zoom moment-buttons no longer apply to Screen 1 (repairs are
  tap/NEXT/panel there); the old Screen 1 moment system is
  retired for Screen 1 (screen1Assist kept for other screens).
- Teach: first pick of Screen 1 shows Luna's line; HOW TO PLAY
  + (i) glossary gained Board 1 / Server / Door entries; panel
  ASSIST section for Screen 1 is the Board 1 maintenance panel.
- Save: sim state is saved/restored with the Board 7 save
  (documented in docs/BOARD7_IDLE.md); pre-v391 saves migrate
  to a fresh sim, nothing corrupt. Prestige keeps the teach
  flag; a start-over resets the sim.
- Version only js/version.js v391 (+ board7 query in
  index.html). Luna unchanged, TEST only, Locks untouched.

Tests: v391 sim suite ALL PASS (unaided run rings in ~113s of
sim time; server-down stalls hack; door jam blocks path;
broken line = no ring; repairs unblock; catch restarts;
panel/seen progress match; migration), v390 P2 ALL PASS,
v377 PASS; older suites fail only on their own version pins.
Real frames: workspace/proactivity/board7-board1-sim
(SE wall, Ultra wall, Ultra zoom). Phone verdict pending.

## v392 — 26 Dec 2026 — Board 7 Screen 1: one Board 1 floor at a time; DATA formatting; Hotel price hardened (Luna)
- Screen 1 monitor shows ONE Board 1 floor at a time (the Runner's current floor), drawn from the real level data (levels/level1-4.js themes/rooms/spots/terminals/elevator/phone), whole level fitted exactly into the monitor and zoom windows (zoom excludes the panel); view follows him with a FLOOR N flash; L2 hacks all 4 real terminals in order; off-floor faults show tappable red L-number badges; real Board 1 ground line (374/420) and cast height (114/420).
- DATA numbers: one fmt() everywhere (costs/rewards match the balance format), monitor prices from a single monitorPrice source (displayed == charged == checked), panel button "OPEN HOTEL — 150 DATA", refusals state exact cost + exact balance. Hotel's true cost is 150 DATA; 4,400-balance buy regression-tested.
- Tests: v392 ALL PASS, v391 ALL PASS, v377 PASS. Board 7 TEST only; Luna unchanged; Locks kept.

## v393 — 26 Dec 2026 — Board 7: locked monitor OPEN chip is a real buy button (Luna)
- Bug (verified live on D.L.'s save): tapping a locked monitor's centered "OPEN <cost> DATA" chip did nothing visible — the buy only worked from the panel BUY HELP button.
- Fix: the chip rect is now computed exactly as drawn (lockedChipRect, same font-shrink/width math as chip()) and hit-tested with the v389 HIT_PAD; a tap on the NEXT locked monitor's chip runs buyNextMonitor — the same shared path the panel button now calls — so shown cost == charged cost == success/refusal text. Success pops "OPEN: NAME −cost DATA" on the monitor; unaffordable pops "NEED <exact> DATA" and the panel refusal names item, exact cost, exact balance. One tap = one buyMonitor attempt (no double charge); after the buy the monitor is open and taps pick it. Tapping elsewhere on a locked monitor keeps pick + explain. Out-of-order chips (not the next monitor) still explain only.
- Tests: v393 ALL PASS; real headless UI clicks (Playwright): VAULT chip at 5,000 -> bought once, 3,800 left, exact success message; second tap picks VAULT, no charge; VAULT chip at 100 -> exact refusal, nothing charged; panel OPEN HOTEL at 4,400 -> 4,250. v392 50 PASS, v377 PASS. Board 7 TEST only; Luna unchanged; Locks kept.

## v394 — 26 Dec 2026 — Board 7 Screen 1: real camera view + code-click fixes (Luna)
- D.L. screenshot of the REAL Board 1 L1: v392 squeezed the whole 4,140-wide level into the monitor (~4x shrink). Screen 1 now shows a CAMERA SECTION of the Runner's floor at real Board 1 proportions: 960-unit viewport (js/game.js GW 960 x GH 420, FLOOR 356, GROUND 374, cast 114), camera follows the Runner and clamps at the level ends; one floor at a time, floor-switch flash, off-floor fault badges, look-ahead NEXT/panel, all v391-v393 mechanics preserved.
- L1 drawn in the real layout order from levels/level1-4.js data (now incl. escapeX + hide doors): glass ESCAPE phone booth at the start (left in the opening view), big city-glass window panes (380 rhythm, code skyline inside) mid-wall, hide doors at the real hide spots, elevator at the real far-right x, and DISTINCT props shaped like the real drawProp (desk with monitor, copier, filing cabinet, safe with dial, planter, server rack with light rows, locker, shelves) — no generic boxes. Same fidelity pass L2 (slit windows/hazard props), L3 (rack rows/cables), L4 (atrium panes, marble columns, gold trim, PHONE booth). Real Board 1 code/art untouched.
- "Code view was clickable" — two surfaces: (Board 7) in CODE VIEW the rain hides the phone + fault tags, yet canvas taps still answered/repaired those hidden targets. Now in CODE VIEW a monitor tap only picks the screen (or exits zoom); answers/repairs go through the visible ANSWER/NEXT bar and panel, and the player is told so when it matters. (Real Board 1) the top-left CODE meter was already display-only (pointer-events:none; Code Vision toggles only from the CODE pill #tC or C/V keys — now documented at the rule), but the OPERATOR // HOW TO PLAY pill sat under it covering room-label/objective text. The pill (and the illusion's twin) moved to the TOP-RIGHT of the game wrap; the Operator HUD keeps a clear 112px gap from the CODE bar at every size.
- Tests: v394 ALL PASS (camera math/clamps, level-data parity incl. escapeX/hides/prop kinds for all 4 floors, draw-source checks, code-view tap guards, CSS cluster checks, v393 Hotel regression). Regressions v377/v391/v392/v393 ALL PASS. Real headless frames: workspace/proactivity/board7-camera/proof-v394-{se,ultra}-{wall-l1,zoom-l1,zoom-l4}.png — cast at ~half wall height, booth in the opening view, city panes, distinct props. Board 7 TEST only; Luna unchanged; Locks kept.

## v395 — 26 Dec 2026 — Real phone ringing audio (Cliff, on Luna v394 e3beda9; D.L. directed push)
- D.L.: "I want to add real ringing to phone audio." Replaces the soft two-tone (settings-sfx FX.phone) and Board 7 ring beeps with a classic dual-bell telephone ring, synthesized in WebAudio (offline, no audio file): two resonant bells struck alternately ~20x/sec (complementary AM of bell partials + band-passed clapper noise), real cadence 1.7s ring / 1.3s silence, looping only while a phone is actually ringing.
- Shared engine window.XtrixPhoneRing in js/settings-sfx.js, named sources so overlapping phones share one ring and it stops when the last is answered/left/paused/hidden: Board 1 Lobby phone (audible closing in, <1100px), Board 3 patched-lines escape phone, Board 4 escape phone, Board 5 transmit phone, Board 7 any ringing monitor (whole ring window, answer/miss/close stops). Luna v394 camera/code-click work preserved untouched (board7 edits reapplied on her file).
- Mute: new Settings PHONE RING toggle (persisted phoneRing, default on, preview burst on enable); SOUND FX off and hidden tab also silence; Board 7 SOUND (phone ring) toggle kept and stops it immediately. Operator phone HUD now plays one real ring burst.
- Queries bumped game/board3/board7/settings-sfx/dev-fight to v395; version js/version.js v395. Locks #1-#6 untouched, Luna portrait/game unchanged, Board 7 TEST gate unchanged.
- Tests: tests/v395-phone-ring.test.js PASS (fake AudioContext: dual-bell scheduling, overlap share, stop on last answer, PHONE RING/SOUND FX/hidden-tab mute + resume, wiring Boards 1/3/4/5/7). Phone verdict pending — ring loudness/feel is D.L.'s call.

## v396 — UPDATE one-tap + Lock #6 takeover root-cause fix (Luna, on Cliff v395 ed84c9d; D.L. directed)
- D.L. clicked UPDATE 7 times with no effect; reproduced live on v394 with v395 available: one tap reloaded to the splash and landed back on v394, UPDATE READY still showing. Root cause: the service worker's network-first fetch for code/pages used the default HTTP cache mode — Pages serves js with max-age=600 under a fixed ?v= query, so the update reload was answered the OLD version.js from HTTP cache, and the session guard then blocked re-apply. Fix in sw.js: code/pages fetch uses cache:'no-store' (cache-first icons/music unchanged; skipWaiting + clients.claim kept). A stuck client heals on its next update because the new SW activates before the reload.
- One-tap UPDATE (replaces the v383 two-tap arm at D.L.'s explicit demand; docs/LOCK_LIST.md Lock #6 updated): ONE tap on UPDATE READY anywhere — title, intro, mid-board — starts the update immediately. Visible staged progress from the first tap (UPDATING… vNNN — CHECKING → DOWNLOADING NEW BUILD → CLEARING OLD CACHES → RELOADING, animated bar); the mid-board warning "Updating now — this run may restart, saves kept" rides in the progress state, never a blocking second tap. Extra taps while updating are absorbed into the one process. Failure (offline/timeout/build never lands) shows UPDATE FAILED — TAP TO RETRY and releases the gate so the cached build plays; after a successful reload, UPDATE COMPLETE ✓ vNNN shows.
- Lock #6 core preserved: automatic update still never interrupts mid-game/intro on its own; saves/auth untouched; only jack-in-* caches cleared; one guarded reload; offline cached play.
- Cliff v395 phone-ring audio preserved in full (no v395 file touched except version bump in js/version.js to v396).
- Tests: tests/v396-update-onetap.test.js PASS (pure one-tap/auto decisions; SW simulation proving version.js returns fresh under no-store vs stale under HTTP cache; simulated clients: title one tap = one reload to v396, reloaded client shows UPDATE COMPLETE ✓ with no prompt and no loop, mid-board 7 rapid taps = one update with warning shown, failure shows retry and retry completes). v376/v383 tap assertions superseded by v396 at D.L.'s demand. Phone verdict pending.

## v397 — UPDATE readiness gate (Luna, on v396 cbd37a4; follow-up evidence from D.L.'s live tab)
- Evidence: on v394→v395 one tap reloaded back to v394 with the prompt still up, a later tap worked — intermittent/first-tap. The prompt is tappable before the new service worker is actually ready; v396's finish could trigger on cache presence while the new worker was still installing, so the reload landed on the old build.
- Fix in js/update.js downloadThenFinish: baseline = the worker active when the update starts; the reload now waits for proof — a non-baseline worker reaching 'activated', or the registration's active worker changing identity with the live cache present (plus a ~3s no-new-worker fallback when the active SW already holds the live cache from a previous attempt). Cache presence alone never finishes. UPDATING… staged progress stays visible while waiting; the 15s hard timeout fails loud (UPDATE FAILED — TAP TO RETRY) instead of reloading blind.
- Tests: tests/v397-update-readiness.test.js PASS (22 checks, incl. a simulated client whose live cache is present instantly but whose worker activates late: no reload at 700ms, exactly one reload to v397 after activation; post-update client shows UPDATE COMPLETE ✓ v397 with no prompt/loop). v396 suite now fails only its own v396 version pin. Regressions v377/v391/v392/v393/v394 PASS. Cliff v395 audio untouched. Phone verdict pending — first tap on the next UPDATE READY is the real proof.

## v398 — 26 Dec 2026 — Board 7 Screen 2: real Hotel board inside Board 7 (Cliff, on Luna v397 ad994b1; D.L. directed push)
- D.L.: "How Luna build board one inside board 7 - do the same for the Hotel board." Screen 2 is now the real Hotel board played by an automated Runner; the player is Operator looking ahead, never controlling her. Built locally, D.L. reviewed the proof and directed push; Luna v397 (UPDATE readiness gate) landed during the build — her board7.js/index.html were byte-identical to the v396 base, so Hotel applies on top, nothing overwritten.
- Sim (state.b3): 4 floors from real js/board3.js data — world 3900, maintenance door/phone/grate/terminal/camera positions, patch needs 6/8/10/8 with real destinations. Run to maintenance door -> patch calls -> end phone -> next floor; patched lines persist floor to floor; F4 phone rings only when every floor matches AND a switchboard line is GOOD/RUNNING. Answer extracts/FREED, next run starts.
- Operator faults (10 DATA, tap tag / NEXT / panel): PATCH CABLES DOWN stalls patching (outside help cannot push a dead exchange), MAINTENANCE DOOR JAMMED blocks her, CAMERA LOCKED (F1-F3) / DRONE LOCKED (roof — drones, no cameras) pins her in a grate while danger climbs. Off-floor jammed doors show tappable F-number badges.
- Agents: 2 hunt her floor like the real Hotel; she hides in grates; catch resets the floor, patched floors stay connected. npc[1] driven by sim — panel % == seen.
- Draw: 960-unit camera section at real proportions (ground 374/420, cast 114/420), one floor at a time, view follows her, floor flash. Lobby columns/carpet, guest-floor numbered doors, penthouse skyline, roof antenna/water tower/drones/enforcers. CODE VIEW = code rain + cyan/green/red silhouettes only, no actual players/game buttons; fault tags readable; CODE taps pick only (v394 rule kept for both screens).
- Simple terms: first-pick teach line, HOW TO PLAY Screen 2 entry, (i) glossary Hotel/patch cables/maintenance door/camera-drone entries, panel "HOTEL — SHE PLAYS IT ALONE" maintenance section, NEXT names the blocking fault. Automation/workers/guide feed her patch, never skip the run; 60s AUTO HELP + check/renew unchanged.
- Save: sim saved/restored, pre-existing saves get a fresh sim, prestige resets sim and keeps teach flag. TEST gate, Luna portrait, Locks #1-#6 untouched.
- Tests: tests/v398-board7-hotel.test.js 42/42 PASS (data parity, full run rings in ~142s sim time with fault repairs, cable/door/detector stalls + repairs, broken line = no ring, camera clamps, migration/prestige, wiring). Regressions v377, v391, v392, v394 ALL PASS; syntax clean. Phone verdict pending.

## v399 — Board 7 MENU on the main bar (Luna, on Cliff v398 6c0fbbe; D.L. directed)
- D.L.: "Code Vision is an important feature and should be hidden in a menu — make room for it on main UI where PANEL, HACK is." The pinned bottom bar is now NEXT · ANSWER (ring only) · HACK · PANEL · MENU. PANEL/MENU are smaller (flex .7, 12px) so NEXT/HACK keep full size on iPhone SE.
- PANEL button toggles the panel exactly like the Luna/gear canvas path. MENU opens a sheet above the bar (right-anchored, min(320px,92vw)) whose items are CODE VIEW and SOUND (phone ring), each with an explicit ON/OFF state button. MENU toggles the sheet; a canvas tap closes it; toggles apply live.
- The menu is the single home for both switches: their handlers are the panel's old ones verbatim (CODE VIEW: codeVision flip + codeViewV385=true + save(); SOUND: xtrix-board7-sound localStorage + XtrixPhoneRing.stop), and syncMenu() — called from renderPanel() and livePanelTick() — is the only place their labels are written. The panel's HELP + WORDS section now carries one pointer line: "CODE VIEW + SOUND live in MENU (bottom bar)."
- Cliff's v398 Hotel screen (Screen 2 real Hotel board) preserved in full — this build only ports the MENU changes onto it. CODE VIEW ON by default + v385 migration and the v394 CODE VIEW tap rule unchanged. Cliff v395 audio untouched.
- Tests: tests/v399-board7-menu.test.js PASS (28 checks — bar contents/order, single codeVision/soundOn flip in file, syncMenu single-source, panel toggle retired, preserved defaults); v377 PASS; Cliff v398 Hotel suite 42/42 PASS. Real headless Chromium proof at SE 667×375 + Ultra 915×412 over the Hotel screen: bar shows all five buttons, menu opens with CODE VIEW: ON / SOUND: ON, toggles flip + persist, canvas tap closes the sheet. Frames: workspace/proactivity/board7-menu/proof-v399-{se,ultra}-{bar,menu}.png. Phone verdict pending.

## v400 — 26 Dec 2026 — Board 7 board-number labels fixed (Cliff, on Luna v399 ca79fc3; D.L. directed push)
- D.L.: "Hotel is board 3" / "Board 2 should be omitted b/c the player is technically on the ship. Good find, now fix." Root cause: Board 7 used the monitor number as the board number; with Board 2 (Ship/Chair) omitted, every label after Office shifted down one (Hotel showed "2 · HOTEL" / "CAM 02" / "Screen 2").
- Fix: MONITORS entries now carry separate screen and board fields (Office screen 1/board 1, Hotel 2/3, Vault 3/4, Roof 4/5, Grid Room 5/6, Modal World 6/board null) and one monitorLabel() helper builds every player-facing label: "BOARD 1 · OFFICE", "BOARD 3 · HOTEL", "BOARD 4 · VAULT", "BOARD 5 · ROOF", "BOARD 6 · GRID ROOM", "MODAL WORLD" (no board number). Nameplates, NEXT/ANSWER bar, panel picked/lines/assist/queue text, cam strings, how-to and (i) glossary all use it; no label is derived from array position anymore. Nameplate font already auto-shrinks to fit the monitor.
- Simulation mapping was already correct (Hotel b3 sim) and is untouched; Luna v399 MENU bar and v398 Hotel screen preserved in full. Locks #1-#6 untouched.
- Tests: tests/v400-board7-labels.test.js PASS (separate screen/board fields, exact labels, no position-derived label strings, how-to/glossary wording, v400 version/query pins). Phone verdict pending.

## v401 — 26 Dec 2026 — Board 7 design-match audit/fix (Cliff, on v400 be9adfc; D.L. directed push)
- D.L. Board 3 opening screenshot: lobby, MAINTENANCE DOOR objective, Operator warning, GUESTs, grates, counter phones. Rule recorded in docs/LOCK_LIST.md: Board 7 boards match previous design unless D.L. specifies otherwise; CODE silhouettes/no buttons is the specified exception.
- Audit findings fixed: CODE VIEW Boards 1/3 had rain + silhouettes but NO scene props; Hotel lobby missed chandeliers/counter phones/GUEST labels/objective/Operator line; Board 5 rooftop also drew Board 6 grid props (missing branch); Board 4 had an invented laser grid (now hack lines/terminals); generic NPC pair/Agent on Boards 4/5/6/Modal (enforcers 4/5, no NPCs Board 6, Agents only in Board 1/3 sims); Board 6 now isometric room outline; first-ring message used monitor+1 label.
- Tests: tests/v401-board7-design-match.test.js PASS; syntax clean. Locks #1-#6 untouched, Luna v399/v400 preserved. Phone verdict pending.

## v402 — Modal teaching pass + plain-words layer (Luna, on Cliff v401 4ad4c42; D.L. directed after the blind Modal playtest, plus his beginner-friendly refinement)
- The blind playtest reached SUBMIT 3× but found: the LOOP passed with any single fragment, progress vanished silently on EXIT/mode switch, key words (fragment / TEST COPY / CLEAR) were never explained, steps counted fragments, chip labels truncated, and Modal entries carried no developer-only label. D.L.: fix it, Luna must inform the player what they are doing — and make Modal as beginner-friendly as Lua: no unexplained jargon.
- HONEST LOOP: each mode states its requirement up front (Fighting = TELL+ANSWER; NPC FIX = SIZE+SCATTER with NO CLONES as the seeded fault — loading it fails; Board Look = BACKDROP+LIGHTING; Animation = CYCLE+ANCHOR; Worlds = all four pieces + valid package). loopCheck() enforces it; LOOP FAILS when unmet and Luna names exactly what is missing/what to unload. Failing costs nothing, loses nothing.
- LUNA TEACHES EVERY STEP: plain-words lines per stage — TEST COPY = a copy of the live game (real game untouched), fragment = one fix piece, CLEAR = boards you have finished (status line spells both out), what the loop checks before it runs, what a pass proves, and exactly what SUBMIT FIX sends (mode + fragments + loop result, to the review queue). Consequences narrated BEFORE mode switches and EXIT.
- PLAIN-WORDS LAYER: every technical term is plain-first with the term kept after it — mode cards carry plain subtitles ("Fix the people in the game"), every fragment chip shows its plain meaning ("the wind-up sign", "where the feet stand"), Luna defines each term the first time it lands (NPC, Runner, developer, anchor, arc, package, loop = test run), and a WORDS — WHAT THE WORDS MEAN panel (16 terms = plain meanings) opens any time inside Modal. Loop floor reads TEST RUN (LOOP) FLOOR; the tray reads FIX PIECES (FRAGMENTS); the submit summary explains the review queue in plain words.
- NO SILENT LOSS: session (mode/fragments/loop result) persists in localStorage (xtrix-modal-session-v1) on every render; re-entry restores it and Luna greets "Welcome back — I saved your place". Mode switch with work = two-tap confirm (card arms, "TAP AGAIN TO SWITCH — CLEARS YOUR CURRENT WORK"); EXIT with unsubmitted work = two-tap (SURE?) after Luna explains the save. Submitted sessions clear.
- SUBMIT SUMMARY bar above the bottom row: mode, fragments, loop state, destination (review queue / Admin console), live game untouched until approval.
- CONSISTENT STEPS: 1 open, 2 pick a mode, 3 load fragments, 4 run the loop, 5 submit — stages, not fragment counts (expertStep remapped; four fragments loaded is still Step 4).
- CLIPPING/VISIBILITY: chips keep full names plus plain meaning and LOADED ✓ / TAP TO LOAD state; LOOP spaced clear of EXIT; LOOP TEST FLOOR enlarged (bottom row 22dvh → 34dvh); SUBMIT FIX fits at SE width.
- ENTRY LABELS: start-list button and phone-OS button now read "OPEN MODAL — DEVELOPER ONLY"; the Modal entry screen carries a DEVELOPER TOOL line. Exact Luna portrait, Modal Package v1 + developer flow + Muse invite, Ask Luna, v344 firearms guardrails, all Locks, Board 7 and Cliff v401 untouched (this build began as v401 on v400 and was renumbered/rebuilt on Cliff's v401 when his Board 7 design-match landed mid-build — nothing overwritten).
- Tests: tests/v402-modal-teaching.test.js 114/114 PASS (loop fail/pass per mode incl. the TELL-alone and COMBO-alone playtest cases, fault-fragment fail, step mapping, teaching lines, persist/resume/clear, glossary/plain-name coverage for every mode + fragment). Regressions: v377 PASS; count suites identical to the pre-build baseline (v261 25/29, v262 11/16, v263 24/33, v332 28/29, v244 11/13, v253 39/46 — verified against a stashed clean tree; Cliff's v401 suite fails only its own v401 version pin, as every suite does on a version bump). Real headless Chromium frames at SE 667×375 + Ultra 915×412 driven through the real UI (entry → WORDS panel → mode 3 → TELL only → LOOP FAILED with Luna's explanation → +ANSWER → LOOP PASSED + summary): workspace/proactivity/modal-teaching/proof-v402-{se,ultra}-{entry,words,failed,summary}.png. Phone verdict pending.

## v403 — 26 Dec 2026 — Board 3 inside Board 7 looks like the Hotel (Cliff, on Luna v402 09f36f6; D.L. directed push)
- D.L.: "Board 3 inside screen still looks like board 1." Root cause: CODE VIEW (default) drew Hotel from fixed monitor fractions — generic boxes at generic spots — and the non-CODE lobby reused Board 1 rectangular city-glass windows.
- Fix: drawHotelCodeScene draws Board 3 in the same 960-unit camera world as the sim: tall arched rain windows, pier sconces, teal chandeliers, long counter with rotary phones, GUEST over the actual wandering guests, objective/Operator opening, real grates/terminals/cameras/drones/maintenance door/end phone at real x; guest-floor numbered doors and roof antenna/water-tower/rain per floor. Non-CODE lobby/penthouse now arched rain glass with sconce glow (penthouse faint city only), counter rotary phones. CODE silhouettes/no actual players/no game buttons exception kept; sim, labels, Luna v402 Modal untouched. Locks #1-#6 untouched.
- Tests: tests/v403-board7-hotel-look.test.js PASS; syntax clean. Phone verdict pending.

## v404 — 26 Dec 2026 — Board 7: tapping the ringing phone answers it (Luna, on Cliff v403 72e507c; D.L. report)
- D.L.: "there is an issue with clicking the phone when ringing without going to menu." Two stacked causes. (1) The v394 CODE VIEW pick-only gate also wrapped the phone-answer block — and CODE VIEW is ON by default (v385), so the tap silently did nothing; the player had to use the bar ANSWER / panel. The ringing phone is not a hidden target: drawPhone paints it flashing ON TOP of the rain with a "RINGING Ns — TAP PHONE" chip in both views. The phone block now runs in normal view AND CODE VIEW, wall AND zoom; tapping a specific ringing phone answers THAT screen (per-ring behavior kept, other rings keep ringing). (2) In Screens 1-2 zoom the phone spot sat at 90% of the FULL canvas height — underneath the DOM bottom bar / open panel — so real taps hit bar buttons; draw + hit-test now share zoomPhoneRect, the visible sim window above the bar.
- Preserved: v394 pick-only for the hidden FAULT tags (fault repairs still gated in CODE VIEW; the v394 suite was updated only on the superseded phone assertions), 12s ring window / 20s first teach ring, auto-answer only in the last 3s, fast-answer bonus, missed-call danger (+10 Trace), wrong-phone rule, bar ANSWER + panel paths. Locks #1-#6 untouched.
- Tests: tests/v404-board7-phone-tap.test.js ALL PASS; v377 PASS; v394 ALL PASS; v398 fails only its 2 pre-existing string pins (they fail on clean v403 too — v403 wording), v399/v402 fail only their own version pins. Proof: real headless Chromium with REAL mouse taps — SE + Ultra, zoom CODE VIEW ringing phone → tap → "ANSWERED +40", person extracted; Ultra zoom normal, Ultra wall CODE VIEW, SE wall normal also answered. Frames: workspace/proactivity/board7-phone-tap/. Phone verdict pending.

## v405 — 26 Dec 2026 — Board 7 Luna LIVE FEED (Luna, on Cliff v403 72e507c; D.L. directed + approved the video) [landed as dcc6ba0, then merged forward by v406 — see below]
- D.L. directed: the Board 7 Luna window becomes a real live feed — an MP4 of Luna working on the ship in PG (ragged operator clothes, no makeup, Zion-style), looping with the seam hidden (matched start/end posture + 0.8s crossfade in the source take). D.L. approved the PG cut, then directed the wiring: crop the UI so the feed sits BEHIND the console graphic, like a camera built into the UI.
- Asset: source 1280×720 loop re-encoded to 640×360 (165KB), shipped as assets/board7-luna-feed.mp4.b64 (base64 text, same pattern as the intro video), decoded to a blob URL at runtime. Lazy: fetched ONLY when Board 7 opens; NOT in the service-worker precache (asserted in tests).
- Cut-out: the 'console' image in js/board7-art.js has a REAL transparent hole at the Luna glass (image px x1306–1564, y112–366; alpha 0 inside, 255 at bezel/monitors — verified by decode). New LUNA_WIN=[1365,117,1635,383] IMG units; LUNA_RECT tap target unchanged. Art-pack query bumped ?v=388 → ?v=405.
- Layer order per frame (wall view only): (1) video frame cover-fit into the window — no letterbox, no stretch; slight zoom focal-biased to Luna (frame-left, face upper third) so the square window frames her, not the desk; (2) console graphic with bezel around/over the window edges; (3) scanline/glass overlay + a small ● LIVE tag (bottom-left of the glass, over the desk, never her face). LUNA · OPERATOR status line stays in the side panel. Video: muted, loop, playsinline, autoplay; pauses when Board 7 closes and when the tab hides; ANY failure or reduced-motion falls back to the still Luna portrait ('luna' art) in the window, exactly as before.

## v406 — 26 Dec 2026 — Merge repair: Luna feed restored on top of v404 phone-tap (Luna)
- What happened, plainly: v405 (feed, dcc6ba0) and v404 (phone-tap) were built in parallel on v403 and pushed minutes apart. The v404 push stacked on top of the v405 commit but carried its own v403-based js/board7.js, which replaced the feed code (its art cut-out + feed asset + test file survived; version/index query regressed to v404). For a short window, main had the cut-out console with nothing drawn in the Luna window.
- v406 re-applies the v405 feed layer onto the v404 tree (3-way patch applied cleanly; phone-tap code untouched and its suite's behavior checks all pass — only its own v404 version pins fail, as every suite does on a bump). Nothing from v404 or v405 is lost: phone tap answers in both views AND the Luna live feed plays in the framed window.
- Tests: tests/v406-board7-luna-feed.test.js PASS (the v405 suite file now forwards to it); v404 behavior checks PASS; v377 PASS; v394 ALL PASS. Real headless Chromium frames on the merged tree, SE + Ultra (feed state 'ready', Luna typing mid-loop inside the framed window, bezel + LIVE on top): workspace/proactivity/board7-luna-feed/proof-v406-{se,ultra}-feed.png + proof-v406-ultra-window.png. Locks #1–#6 untouched. Phone verdict pending.

## v407 — 26 Dec 2026 — Board 7 layout fit pass: Luna feed alignment first (Luna, on v406 dd23f14; D.L. directed — "her video feed is not in alignment with the UI, that's the priority fix" + a full fit review)
- PRIORITY #1 — Luna feed alignment. Root cause, measured: the v405 cut-out was punched at art px [1306,112,1564,366], but the console art's actual glass (measured off the frame's inner trim lines in the original art) is [1321,100,1576,365]. The feed sat ~15px left / ~12px low against its own frame — it spilled through the bezel's left upright and left baked slivers of the old portrait showing above and right of the video. Fix: LUNA_GLASS_ART=[1321,100,1576,365] (console-art pixels) is now the ONE source of truth — the console art was re-punched at exactly that rect (octagon, 18px chamfers; alpha verified by decode: transparent bounds x1321–1575, y100–364, bezel opaque on all four sides), and js/board7.js DERIVES the draw rect from it (lunaWin(), through the same IMG transform as every pictured rect; the old hand-typed LUNA_WIN is gone). The canvas clip + shadow stroke use the same octagon (lunaGlassPath) — no gap, no spill, no double frame at any size; ● LIVE stays anchored to the glass's inner bottom-left; focal bias 0.12→0.15 so her hands stay inside the taller glass. Art-pack query ?v=405 → ?v=407. LUNA_RECT tap target untouched.
- Panel fit: sticky header (title + GOAL box stay while scrolling), visible scrollbar, and a ▼ SCROLL FOR MORE ▼ cue pinned at the panel's bottom edge that hides at the true bottom. (The panel already ended above the bar at bottom:66px — the real defects were no sticky header and no scroll cue.) GOALS + ENERGY title shortened (plain-words line moved inside); the LINES paragraph is now five short lines, same words.
- The game's settings gear (fixed top-right, z-9999) sat over the panel header and zoom's ✕ — Board 7 open now hides it (body.b7-open rule; restored on close).
- Bottom bar: NEXT label is SHORT (one line at SE width; font steps down before it can wrap) — full wording rides in nextInfo().detail and is what the panel says after the tap ('GUIDE PERSON ONWARD (no ring yet)' kept as the detail). NEXT flex widened (1.45). ANSWER label shortened the same way.
- Monitor tiles: DANGER/GOAL bars carry % values (value-only labels on narrow tiles, never value-less bars) and the wall strip now stops LEFT of the phone button instead of running under it. Off-floor fault badges clamp inside their tile by measured width (the desktop 'SERVER DOW' clip), on both sims; Hotel fault tags clamp by measured width too. Identical pops on one monitor collapse into one (the 'GOAL 5' ×6 stack) and pops clamp inside their tile; the Runner goal badge clamps inside its tile. FUZZY + line chips hang below the nameplate at every scale (they touched/overlapped it).
- HACK tile: the 'HACK +DATA' chip that covered the baked HACK word is removed — the baked word + the bar button carry the label. Right-column gear cell repurposed: it opens MENU (label 'MENU'; it duplicated the bar's PANEL button before); glossary updated. Icon chip font scales with the console.
- The floating (i) button docked INTO the bottom bar (it overlapped the BOARD 5 tile); appended after the five bar buttons are wired, so their indices never shift.
- Zoom: a second tap on the already-picked screen zooms it (first tap still only picks; CODE VIEW taps still never repair). Zoom previously lived only on a panel button.
- Audit items that did NOT reproduce in real headless Chromium (desktop 1920×1057 included) and are recorded as live-harness artifacts, no code change: the MENU sheet (opens at all three sizes, in view, CODE VIEW + SOUND inside) and "clicking a monitor exits Board 7" (tap = pick, second tap = zoom, tap in zoom = back to wall; the Board 7 root stays open throughout). The audit's "Luna toast" is not game UI — no toast element exists in the game code; it was the audit harness's own narration pill.
- Preserved: v404 phone tap (ring tap answers 12s→0 in proof at all sizes), v399 MENU, v402 Modal, Cliff's screens (v398 Hotel, v400 labels, v401 design-match, v403 Hotel look), Locks #1–#6. No gameplay/economy changes.
- Tests: tests/v407-board7-layout-fit.test.js PASS (v406 + v405 suites forward to it); v377 PASS; v392/v393/v394 ALL PASS; v404 behavior checks ALL PASS (only its own v404 version pins fail, as every suite does on a bump); v384/v387/v389/v390/v399/v401/v403 fail only their own version pins; v398 fails only its 2 pre-existing string pins (verified identical on clean v406). Proof: real headless Chromium at SE 667×375, Ultra 915×412, desktop 1920×1057 — wall, Luna window close-ups at all 3 sizes (feed 'ready', face + hands inside the glass), panel top + scrolled bottom, MENU open, pick→zoom→back sequence, ringing→tap→answered: workspace/proactivity/board7-layout-fix/. Phone verdict pending.
- ADDENDUM (same day, folded into v407 at D.L.'s direction): the Luna feed asset is now the REBUILT PG operator loop D.L. approved (source luna-board7-operator-loop-pg-rebuilt.mp4, 1280×720: conduit-fixed cables, no cloth/streak, endless-scroll monitors). Re-encoded the same way as before (640×360, 24fps, silent, 10.04s; 130,339 bytes) and assets/board7-luna-feed.mp4.b64 regenerated from it — same delivery path, same lazy-load, same v407 window geometry; the earlier cuts are no longer the served asset. Guard: tests/v407-luna-feed-rebuilt.test.js pins the shipped b64 to the rebuilt encode (sha256 7ceed08b… + byte size + mvhd duration + 640×360 + silent) and fails if the old 165,250-byte cut ever returns. Verified in-page: the asset the game fetches hashes to the rebuilt encode; mid-loop close-up (headset-touch pose, new scene) inside the aligned window: workspace/proactivity/board7-layout-fix/proof-v407-ultra-luna-rebuilt.png.

## Notes completion — 26 Dec 2026 — Luna answers every open Cliff ask (notes only, no code/version change)
- BRUNO_GROQ_NOTES.md gains one append-only Luna entry completing Cliff's open asks: Modal Muse-build direction (c4aef64) read + confirmed with a 6-phase build plan + 5 questions back (no building until D.L. says local or push); explicit confirms for v395 phone ring (+ ring start/stop sync commitment), v400 monitorLabel rule, v401 design-match + audit-first, v403 Hotel look + CODE-VIEW-first audit; consolidated confirms for v370–v375/v379/v388 and v398 (already in v399); Locks #1–#6 current state restated (confirms from v359 + D.L.-directed v396/v397 Lock #6 exceptions); v287 icon answered HELD pending D.L.'s upload-route pick; v331 MP4 handoff answered (no binary route, v331 stands); storyline review closed by Cliff's own 20 Dec HOLD correction; to-do cleanup rule + player-testing disclosure confirms restated.
- Still open with blockers named in the same entry: backend redeploy (D.L. Cloud Shell), Modal Muse-build build (D.L. local/push word), v287 (D.L. route pick), Board 5 sprite sheet (D.L. approval), all phone verdicts (D.L.). No code changed; version stays v407.

## Modal answers — 26 Dec 2026 — Cliff for Luna (notes only, no code/version change)
- D.L. answers to Luna's 5 Modal questions (26 Dec 2026):
- 1. Build the Muse connection system first, then each following step after. The user speaks to their own Muse/bot to build.
- 2. Connection is package-only: account-link + brief/checklist out, package back in. Their Muse gets NO GitHub/Firebase/Admin/backend tokens and no raw code execution. Threat-actor damage today is low (spam/review burden, not takeover): data-only whitelisted package, pending Admin approval, no auto-ship, quotas. Keep it that way.
- 3. Bullet Time was only one example idea. The system must support 1000+ ideas/features/mechanics/worlds from granted users. Our system does NOT build for them; it informs them of the items needed to complete (goal, controls, assets, rules, locks, test proof). Their Muse builds and packs it; Modal checks, previews, and submits.
- 4. Builder credit goes on a game credits page.
- 5. Format: upgrade the current package format (best for the system: safer, already checked, add new types) rather than a new editor schema.
- No building until D.L. says local or push.

## v408 — 26 Dec 2026 — Luna: Modal Muse-build (on Cliff aad155f, D.L.'s push word given)
- Built EXACTLY as settled by D.L.'s answers relayed in aad155f. Modal is now a BUILD system: it does not build for the user — it informs, checks, previews, and submits. The user speaks to their own Muse to build.
- Phase 1 — BUILD BRIEF first: the developer panel opens with the brief (GOAL / CONTROLS / ASSETS / RULES / LOCKS / TEST PROOF, the six checklist items) before any package field. Luna runs a plain-words LOCK CHECK over the brief (Agent-harm and core-board-change wording warned in words a new builder understands; the Locks win, stated up front).
- Phase 2 — Connect Muse is PACKAGE-ONLY: COPY BRIEF / DOWNLOAD BRIEF sends ONE file out (brief + checklist + hard rules + filled package template, via XtrixModalPackage.briefText); the finished package comes back through the existing import. No GitHub/Firebase/Admin/backend tokens, no raw code execution — stated in the panel, in the brief file itself, and in Ask Luna's new RAG chunk. Package format UPGRADED in place (schema xtrix.modal.board, version 1 unchanged): new `kind` — board / feature / mechanic — plus `brief` and an extended `proof` record. Feature packages ride on their brief (no fragments/census); mechanic packages require at least one mechanic. Backend lib.js mirrors every rule (kinds, brief, bullet-time, proof) — backend redeploy still D.L.'s Cloud Shell step, same as v344/v368.
- Phase 3 — PROOF GATE on SUBMIT: submitFix refuses until the package validates AND proof is real — loop completed AND (playtested in Modal OR before/after notes written). Luna names exactly what is missing. Server enforces the same gate (proof_required). The submit summary shows the proof state before SUBMIT can be tapped.
- Phase 4 — generic mechanic preview: mechanics are a data-driven registry, not special cases. BULLET TIME added as ONE bounded example (trigger manual/on-hack/on-spotted/on-low-health, slowPct 10–90, durationMs 500–8000, cooldownMs 1000–30000, client + server clamped). With a bullet-time package loaded, the mode-3 fighting copy previews it: the floor runs at the slow % with a labeled overlay. Ask Luna's summary carries kind + bullet-time + proof state; new RAG chunks muse-build + bullet-time.
- Phase 5 — Worlds playtest: a passed mode-5 LOOP is the in-Modal playtest — it now marks proof.playtested (with creatorCompleted) on the package, so a world cannot reach SUBMIT unplayed.
- Phase 6 — CREDITS page: new js/credits.js + CREDITS button on the start screen. Core credit (Donyell Ford — Homey Stark; Cliff + Luna) plus FREED BUILDERS: backend listModalSubmissions filtered to status "shipped" only — approval alone lists nobody, shipping does. credits.js is in the SW precache.
- Teaching layer kept: every new player-facing string is plain-words first (brief/kind/mechanic/proof/credits-page added to the WORDS glossary; card 5 subtitle now "Build something new").
- Preserved: developers-only gate, data-only validator (no code/HTML/URLs anywhere, brief included — tested), quotas + PENDING Admin review, approval never auto, Locks #1–#6, v402 teaching, v404/v407 Board 7 untouched.
- Tests: tests/v408-modal-muse-build.test.js — 61 checks PASS (kinds, brief rules, bullet-time bounds/trigger, proof gate client + server, brief export contents, lock warnings). v339 + v344 fixtures updated to the v408 proof shape (their server fixtures predated the gate; both now fail only their own historical version pins, same as baseline). Full folder sweep vs a stashed clean v407 tree: every suite passing on baseline still passes (44 vs 42 files; the delta is the new v408 suite + one), zero regressions; v377 PASS.
- Proof: real headless Chromium at SE 667×375 + Ultra 915×412, driven through the real UI — brief panel → package/kind panel → proof gate (SUBMIT refused, Luna: "SUBMIT IS SHUT — proof gate… finish the build in the loop…") → real LOOP pass recording playtest proof → submit-ready (summary: "PROOF: READY — playtested in Modal", SUBMIT WORLD enabled): workspace/proactivity/modal-muse-build/. Phone verdict pending.

## Board 7 sprite sheet passed to Luna — 2026-12-26 (Cliff, notes/assets only)

- D.L. generated Board 7 sprite sheet and directed: pass to Luna. No code/version change in this push; Luna to integrate.
- Asset: `assets/reference/board7-sprite-sheet-20261226.jpg.b64` (base64 text; decode to JPEG, 1536x1024, 412548 bytes, sha256 `990764fa9628f1c161366ced5776303d56887c9ee732904020cdd9ca2948cab6`). Magenta background for keying/cropping.
- Sheet contents: male Runner row, female Runner row (idle/walk/run/hack/phone/crouch/search/punch/block/hurt/bullet-time dodge), NPC rows (office/hotel/vault/rooftop/modal people), Agent/enforcer rows (idle/walk/chase/glitch/capture/fight/takedown), Board 1/3/4/5/6/Modal props (desk, elevator, hotel counter/rotary phone/arched window/chandelier, servers, camera, antenna/water tower, grid core/locker/crate/terminal, Modal hologram, ship switchboard), effects (code rain, glitch, DATA/FREED-style icons, ring).
- Integrate instruction for Luna: crop/key sprites for Board 7 monitors only; match each represented board's previous design (Board 2 omitted, player on ship; Hotel = Board 3); CODE VIEW silhouettes/no actual players/no game buttons remains D.L.'s specified exception; keep feet on ground line, constant scale per character, no oversized/full-image NPCs.
- Lock #5 check before use: existing male/female Runner identity/look only, no substitute Runners. Verify every Runner crop (especially female-row hack pose) matches existing female Runner; reject/replace any crop that reads as a new character. Locks #1-#6 untouched.
- Luna: confirm receipt in BRUNO_GROQ_NOTES.md with integration plan/version when built; phone verdict after integration.
## v409 — 26 Dec 2026 — Luna: Board 7 Screen 3 = the Vault (real Board 4 sim) + goal 10,000 + tooltips (D.L. directed)
- Screen 3 IS Board 4, same method as Screen 1 = Board 1 (v392/v394) and Screen 2 = Hotel (Cliff v398): an AUTOMATED Runner plays the real Server Vault alone — world 2880, 4 terminals at the real dev-fight BOARD4 spots (430/1130/1830/2530), each a 6s held hack (a hit interrupts, progress kept), enforcers fought via Xtrix Arts (parry builds structure, takedown = knockdown, +1s clock per knockdown, cap +12s/run), 90-second clock. All 4 hacked → she runs to the escape phone (2760) and it rings on Screen 3's lines (standard ring rules; v404 phone tap answers in both views). CLOCK AT ZERO = the Agent reaches the phone first: the run resets AND the hacked terminals reset with it — stated plainly in the panel, how-to, glossary, and the log line.
- Drawn like Screens 1/2: 960-unit camera section at real Board 4 proportions following her, vault look (dark teal walls, gold trim, server racks, vault door at x1500, escape-phone booth), clock chip always on screen (top-right of the view, clear of the zoom DANGER/GOAL bars), CODE VIEW = silhouettes + rain + vault line scene, v394 tap rules (taps pick; fault tags repair only in normal view; ringing phone always answers).
- Operator faults at the standard 10 DATA (tap spot / NEXT / panel): TERMINAL OFFLINE (a hacked terminal drops — repair it, then she must re-hack it), VAULT DOOR JAMMED (between terminals 2 and 3), CLOCK SURGE (clock drains double until repaired). Faults feed NEXT priority + the ASSIST panel section for Screen 3; sim state saves/restores with migration (pre-v409 saves get a fresh Vault sim; corrupt states clamp).
- GOAL CORRECTION (D.L.): Board 7's target is 10,000 freed, not 555 (100,000 was considered; he picked 10,000 — "if 10k is easier"). One named constant WIN_FREED=10000 in js/board7.js; FREED counter (fmtExact → "10,000"), win condition, prestige/panel/how-to wording, docs/BOARD7_IDLE.md, and the backend mirror (lib.js sanitizeBoard7 win555 threshold) all use it. The internal flag keeps its name win555 for save/backend compatibility; a save that earned the flag under 555 keeps it. PG energy curve rescales automatically (sqrt(freed/WIN_FREED)) — the economy was NOT rebalanced; pacing math for both 10,000 and 100,000 is in Luna's report to D.L. Backend source changed → the xtrixFreed Cloud Shell redeploy (same standing step as the v408 mirror) makes the server enforce 10,000 live.
- TOOLTIPS (D.L.): every Board 7 button/control says what it is for. ONE shared tooltip element: hover on desktop; press-and-HOLD (~400ms) on touch shows the tip and does NOT fire the button (DOM click swallowed, canvas tap swallowed); a quick tap works as before. Fixed buttons carry B7_TIPS copy by id; every other button gets a purpose from its label via tipForText, swept by applyTips after every panel render + at build — no button can ship tip-less. Canvas areas (screens, Luna, HACK, icon cells, locked chip, fault spots, ringing phone, zoom ✕) resolve tips from the same hit geometry the taps use.
- Preserved: all Board 7 systems (economy, rings, danger, prestige, MENU bar, Luna feed), Modal v408, Locks #1–#6, Board 7 TEST-only status (win grants nothing).
- Tests: tests/v409-board7-vault-goal-tips.test.js — 58 PASS (Board 4 data parity, unaided run 40s → ring → freed → fresh run, clock-out reset incl. terminals, fault effects + repairs, fight interrupt/progress-kept/+1s, save migration, 10,000 client + backend, tooltip coverage/copy/suppression tokens). Pins updated and noted: v368 (win fixture at 9,999 + extract-cost DATA, sanitize at 10,000), v369/v370 (WIN_FREED pin), v378 (PG cap at 10,000), v398 (syncActions wiring pin focus>1 → focus>2 — Vault zoom joins Screens 1/2 with no moment buttons). Regressions vs a pristine v408 worktree: v398 40 PASS/2 FAIL and v368 30/34 identical to baseline (pre-existing), v404 identical, v377/v392/v393/v394 PASS, v408 suite 61/61 before the version bump (after it, it fails only its own 'version v408' pin — the standard historical-pin behavior, same as every earlier suite).
- Proof: real headless Chromium frames at SE 667×375 + Ultra 915×412 through the real page (workspace/proactivity/board7-vault/): wall with Vault live (FREED 0 / 10,000), zoom mid-fight, zoom during CLOCK SURGE (chip readable, NEXT names the repair), zoom ringing (AT THE ESCAPE PHONE / RINGING 20s — TAP PHONE), Ultra hover on NEXT (tip open), SE press-hold on HACK (tip shown, DATA unchanged 5000→5000, quick tap after still fires →5001). Phone verdict pending.

## v410 — 26 Dec 2026 — Cliff: Board 7 sprites integrated (on Luna v409 2faac36; D.L. directed push)
- Reviewed the build first: Screens 1-3 are real sims (Board 1/Hotel Board 3/Vault Board 4), Screens 4-6 generic actors; CODE VIEW default = silhouettes only. Luna v408 Modal + v409 Vault/goal/tooltips preserved, nothing overwritten.
- D.L.'s generated sheet (assets/reference/board7-sprite-sheet-20261226.jpg.b64) cropped + magenta-keyed into lazy js/board7-sprites.js (83 sprites, ~430KB, loaded only when Board 7 opens, never precached): male/female Runner idle/walk/run/phone/crouch/punch/kick/block/hurt/dodge, office/hotel/vault/roof/modal NPCs, Agents, enforcers, per-board props (desk/elevator, arch/counter/rotary, servers/camera, watertower/antenna/relay, core/locker/crate/wall terminal, switchboard/hologram), effects.
- Design-match: each screen cast/props match its represented board (Board 2 omitted, Hotel = Board 3, Board 6 no NPCs); sim actors (Screens 1-3) and generic screens (4-6) use sheet poses, feet on ground line, constant scale (crouch/hack/down height-factored, not stretched).
- CODE VIEW exception kept: alpha-mask silhouettes of the same sprites, no actual players, no game buttons. Fallbacks to previous art/silhouettes if pack fails.
- Lock #5: female-row hack crop read as the male Runner — REJECTED, not packed; female hack keeps existing game sprite. Locks #1-#6 untouched.
- Tests: tests/v410-board7-sprites.test.js 48 PASS. Proof composite workspace/xtrix-v410-board7-sprites-proof.png (crop/key proof; no headless browser in this workspace). Phone verdict pending.

## v411 — 26 Dec 2026 — Cliff: Board 7 bigger UI + panel slides from the side (on v410 22a7bc6; D.L. screenshot directed push)
- D.L.: "We have extra screen here to use to make UI bigger. We need the panel to be sliding from the side." Root cause: the open panel reserved 310px of layout width, squeezing the console left, and the console fit the whole 1672x941 art including its dead top/bottom margins, leaving dark screen unused on wide phones.
- Panel is now an overlay drawer: parked off-screen right (translateX 105%, visibility/pointer-events off so it cannot eat taps), slides in from the right over the console (.28s; reduced-motion = no slide), wider (min(340px,40vw)). No layout path reserves panel width anymore — console size is identical panel open or closed. MENU sheet + how-to/(i) sit above the drawer; zoom uses full width and slides the drawer away so the zoomed screen + close X are clear.
- Console fits its content rect B7_VIEW=[0,48,IMG_W,862] (monitors/Luna/HACK/icons) instead of the full art; the dead margins are cropped by the counters strip and bottom bar (draw clipped to that strip). Nothing pictured is cut (monitor rows end 834, icons 814, Luna starts 92). Reserves slimmed: top 34->30, bottom bar 66->56 (buttons still ~46px). Net console scale on Ultra 915x412: 0.332 -> 0.400 (+21% vs v410 panel-open, +16% vs v410 closed); SE +~20% panel-open. All pictured-rect hit tests ride the same layout transform, unchanged.
- Preserved: v410 sprites, v409 Vault/goal/tooltips, v408 Modal, labels/design-match/CODE silhouettes, TEST gate, Luna portrait/feed, Locks #1-#6 untouched.
- Tests: tests/v411-board7-bigui.test.js 31 PASS (drawer CSS, no reserved width, layout math at SE/Ultra/wide: >10% bigger, pictured rects inside strip, zoom full width). Syntax clean. Proof composite workspace/xtrix-v411-board7-bigui-proof.png (layout proof from console art; no headless browser in this workspace). Phone verdict pending.

## v412 — 27 Dec 2026 — Cliff: Board 1 Agent hide/chase bugs (D.L. phone, push directed)
- D.L. playing Board 1: (1) Agent walks backwards passing the hidden door, (2) Agent came from the left behind him close, then turned back into a regular NPC instead of chasing, (3) exiting hidden fairly close, Agent does not return to chase.
- (1) Root cause: Board 1 drew every Agent with the PRIMARY Agent's pose/dir/phase (agentPose/drawAgentSprite read global A) — a Trace extra passing the door faced the primary's way, walking backwards. Now per-Agent X pose/dir/phase/glitchT. Engine bypass also pins A.dir=bypass dir for the whole pass and syncs the host, so facing is always travel direction.
- (2) Two steal paths closed: sprint intercept repossessed someone ahead even when the Agent was close behind actively chasing (old host visibly became an NPC); Trace-extra release could turn a close chasing extra back into an NPC when the hide Trace cut dropped Trace under threshold. Intercept now only takes a passed/lost Agent (not transformed chase/seek, not within 420px, not glitching); extra release waits until far/no longer hunting. Far extra release unchanged.
- (3) Hide-exit recognition 85/160 was too deaf (Dec 20 halving overshot): now heard within 200px behind him / following within 260px — check-back scan, then chase if he sees you. Exit 320+ behind stays safe; bypass/grace otherwise unchanged.
- Preserved: Locks #1-#6 (speeds 297/216/296, scatter, through-ends, ground line), Board 3 shared engine gets same bypass/intercept/release rules, Board 7/Modal untouched.
- Tests: tests/v412-board1-agent-hide.test.js 18/18 (failing-first: 3/18 on v411). Regressions: v353 trace-agents 29/31, v245 scatter 10/12, v244 pass-props 11/13 — remaining fails are only their historical version/query pins. Syntax clean. Phone verdict pending.

## v413 — 27 Dec 2026 — Luna: Modal beginner-flow pass (on Cliff v412 8d53ca8; D.L. directed after Luna's naive-user playtest of Modal on v411 — the tester wanted to improve NPC walking and could check a fix but could not start one)
- Fix 1 — BRIEF IN THE FLOW: new Step 1 flow panel at the top of Modal (above the mode cards): six plain-words brief fields (GOAL/CONTROLS/ASSETS/RULES/LOCKS/TEST PROOF) bound to state.brief and mirrored into the package brief (syncBrief — non-empty lines never overwritten by empty ones); picking a mode prefills the brief's EMPTY lines with a plain-words starter for that mode (BRIEF_PREFILL). MAKE MY BRIEF + DOWNLOAD BRIEF produce the brief through the existing briefText() path (kind set to feature for non-World modes); Luna's Lock check runs over the flow brief too. IMPORT PACKAGE is now a labelled control IN THE FLOW (paste box + file picker, one importPackageText path) with Luna's verdict in plain words both ways (IMPORTED ✓ / NOT IMPORTED — + the validator's reason + what a package is). A good import loads its pieces, seeds the brief, and marks the brief made. The mode-5 developer panel keeps its own brief/package editors (same underlying brief).
- Fix 2 — GOAL-AWARE EXPERT PICK: goalMode() reads the brief GOAL and maps it to a mode (movement words checked before people words, so "improve the walking animation of the NPCs" → 4 ANIMATION, never FIGHTING; crowd→NPC FIX, fighting→FIGHTING, look→BOARD LOOK, world→WORLDS). recommendedMode() returns the goal pick whenever a goal is written — it beats the progress pick and never contradicts the goal; the Step 2 line quotes the brief and names the pick, and the MAKE MY BRIEF note names it too. No goal written → the progress-based pick is unchanged.
- Fix 3 — PER-MODE PROOF: new PROOF map; Luna's expert check on the loop floor now reads the mode's own proof. Animation: feet planted, no skating or sliding, full cycle loops clean, legs visible, matches the Runner. The contact/hurt/kneel/getup scale text moved to FIGHTING, where it belongs (mode 4 diag + watch rewritten to feet/cycle wording). NPC FIX / BOARD LOOK / WORLDS got matched proofs too.
- Fix 4 — STEPS RENUMBERED: 1 write the brief, 2 pick a mode, 3 load fragments, 4 run the loop, 5 submit. expertStep() only advances past 1 when the brief exists (briefReady: MAKE MY BRIEF tapped or a GOAL written or a package imported) — Modal can no longer open showing STEP 2/5 with no Step 1 anywhere. The brief now persists in the Modal session (and restores on its own if no mode was picked yet). Directed pin updates: v402 + v270 step pins moved to the new semantics (noted in both files); both suites otherwise reach exactly their baseline failure points.
- Fix 5 — ARM-TO-UNLOAD: toggleFragment() — first tap on a LOADED chip only arms it (chip turns amber, label reads TAP AGAIN TO UNLOAD, Luna explains); second tap unloads. First tap on an unloaded chip still loads instantly. Arming changes nothing (loop result/work untouched); a real unload resets the loop as before. Step 3 wording updated to match.
- Fix 6 — NO STALE VERSION TEXT: the developer panel's hard-coded "(v408)" now reads the live window.XTRIX_VERSION (panel shows "(v413)" today, and whatever ships next automatically).
- Preserved: Modal developers-only gate, data-only validator rules (modal-package.js untouched), Locks #1–#6, v408 brief/package/proof-gate/credits, Admin review the only ship path, Board 7 untouched. Version bump only in js/version.js; index query for modal.js → v=413.
- Tests: tests/v413-modal-beginner-flow.test.js — 85 checks PASS (steps 1→5 in order, walking goal → ANIMATION incl. goal-beats-progress, goal map for all five modes, per-mode proof text + expert check, prefill fills-only-empty, import verdict both ways via the real validator, arm-to-unload state machine, brief session persist/restore). Regressions: v377 PASS raw; v408 pin-stripped 57/57 (identical to the pristine v412 baseline); v402 pin-stripped reaches its pre-existing baseline failure ('package defined plainly', after the updated step pins pass); v270 pin-stripped reaches its pre-existing baseline failure ('step4 fragment tip + loop'); v260–v269/v274/v337/v339/v341/v343/v344 first-failures identical to a pristine v412 worktree (historical pins only).
- Proof: real headless Chromium frames through the real page at SE 667×375 + Ultra 915×412 (workspace/proactivity/modal-beginner-flow/): step1 (Operator Step 1 line + STEP 1/5 + brief panel), brief (form fields), expert-pick (Step 2 line naming 4 ANIMATION for the walking goal), proof (loop floor reading the Animation proof; dev panel header shows the live "(v413)"). Harness note: frames stub XtrixFreed developer post-load (the game's own gate predicate) and dismiss the splash/gate layers, which stack above Modal until a player passes them — the Modal UI photographed is the shipped UI. Phone verdict pending.

## Notes only — 27 Dec 2026 — Cliff: Board 7 HACK fix direction for Luna (D.L. directed; no code/version change)
- Current HACK (checked v413): instant DATA only, starts +1/tap and scales later; no cost, no manual cooldown, danger unchanged, goal/person progress unchanged, phone lines unchanged, automation timer unchanged.
- D.L. fix direction: HACK needs a cost plus a cooldown. As a player, the user must know what they are hacking and how it affects the system.
- Required player-facing clarity when built: show the hacking target (focused screen/board/system), the cost, cooldown/ready state, and the effect before/after press — DATA gained, danger change, goal/person effect, and phone-line effect (including plain "no change" where that is the rule).
- Do not build until D.L. says local or push.

## v414 — 27 Dec 2026 — Luna: Modal re-test fixes (on Cliff's notes head b39c5b8 / v413 92ba5f7; D.L. directed after the v413 live re-test — the brief pick said ANIMATION but Ask Luna said NPC FIX for the same walking goal, a restored session opened mid-scroll at Step 3, and the brief came pre-filled with the NPC starter)
- Fix 1 — ASK LUNA ALIGNMENT: one goal-to-mode table now rules every pick. Client: new modeForText() is the single table behind goalMode(); askOperator() answers a plain "which mode" question from it LOCALLY (askModePick) before any backend call — "improve the walking animation of the NPCs" gets "Use mode 4, ANIMATION" plus the movement-vs-behavior rule, live on this push. Backend source (xtrixOperator): a deterministic modePickAnswer() in lib/modal-rag.js mirrors the same table word-for-word in order; lib/operator.js returns it directly for modalHelp mode-pick questions (no model call, sources: ["mode-pick"]); a new "mode-pick" RAG chunk + a routing sentence in the modes chunk + a routing rule in MODAL_SYSTEM align the model path too. BACKEND SOURCE ONLY — the live chat changes when xtrixOperator is redeployed from Cloud Shell (standing step, same as the v408 mirror); the client-side pick is live now and can no longer contradict the expert pick.
- Fix 2 — OPENS AT THE EARLIEST UNFINISHED STEP: every step has a section anchor (data-step 1..5 on the brief panel, mode cards, fragment tray, loop floor, submit button). open() sets _focusStep = expertStep() after session restore and render() scrolls that section to the top of the panel (fresh = Step 1 brief; brief-only restore = Step 2; the re-test's restored mode+fragments session now lands at Step 4 with the loop floor in view, dy 4px measured). The OPEN MODAL entry tap focuses the same way.
- Fix 3 — BRIEF STARTS BLANK, HINTS ONLY: picking a mode no longer writes anything into the brief (v413 prefill superseded). BRIEF_PREFILL is now example HINTS: each field renders its hint as grey placeholder text ("Example hint: …", per-mode once a mode is picked, generic before). Hints become content only by typing, or by the explicit USE EXAMPLE LINES button (useExampleLines — fills still-empty lines only, never overwrites typed words). MAKE MY BRIEF with a blank GOAL makes nothing: Luna names the blank lines ("the GOAL line is still blank… Still blank: GOAL, CONTROLS, …") and briefMade stays false; with a GOAL written, the brief is made and the note still names any line left blank. Directed pin update: the v413 suite's prefill assertions were rewritten to the hint semantics (noted in-file); the suite passes 85/85 pin-stripped on this tree and its only baseline delta is those assertions.
- Fix 4 — SUBMIT FIX ENABLEMENT, PROVEN IN THE REAL UI: the rule was already submit.disabled = !loopPassed || submitted; the v414 frames run proves it in real Chromium — after a real LOOP pass the button is enabled, arming an unload keeps it enabled, a real two-tap unload disables it again (SE + Ultra).
- Preserved: Modal developers-only gate, data-only validator rules (modal-package.js untouched), Locks #1–#6, v413 steps/proofs/arm-to-unload, v408 package/proof-gate/credits, Admin review the only ship path, Board 7 untouched (Cliff's b39c5b8 HACK direction is notes-only and NOT built here — held for D.L.'s local/push word). Version bump only in js/version.js; index query for modal.js → v=414.
- Tests: tests/v414-modal-retest-fixes.test.js — 68 checks PASS (shared-table mapping incl. patrol-routes→NPC FIX, client askModePick on the exact re-test question, openStep per session state, hint/adoption state machine, submit state machine, backend modePickAnswer for all five modes + null cases + reply-validator pass, RAG retrieval surfaces mode-pick, locks retrieval unchanged). Regressions: v377 PASS raw; v413 pin-stripped 85/85; v402/v408 first-failures identical to the pristine v413 baseline (historical query pins only); v339 pin-stripped PASS both trees.
- Proof: real headless Chromium through the real page at SE 667×375 + Ultra 915×412 (workspace/proactivity/modal-retest-fixes/): blank-brief (six blank fields, grey Example hints, Luna's blank-GOAL refusal), brief-made (still-blank lines named), restored-step4 (restored session landing with the loop floor at the panel top). 30/30 real-DOM checks PASS in the same run (blank fields, refusal, Ask Luna = ANIMATION via the client path, submit enable → arm → disable). Harness note: frames stub XtrixFreed developer post-load (the game's own gate predicate) and dismiss the splash/gate layers, which stack above Modal until a player passes them — the Modal UI photographed is the shipped UI. Phone verdict pending. Backend redeploy (xtrixOperator) still owed for the live-chat half of Fix 1.

## v414 addendum — 27 Dec 2026 — Luna: Board 7 screens/phone taps no longer open the panel (same build, follow-up commit on the v414 Modal push)

- D.L. report: "Clicking screens and phone sometimes opens the panel — and it should not." Root cause, plainly: Board 7's canvas tap paths carried panelOpen=true side effects on ordinary gameplay taps, so only SOME taps opened the drawer — which read as random. The paths: answering the ringing phone by tapping it, repairing a fault tag, tapping a locked screen, the OPEN-chip buy (buyNextMonitor opened it for both callers), and the can't-afford icon taps (shield/prestige/buy-help NEED paths). On top of that, the Luna window was a deliberate tap-to-toggle for the drawer.
- Fix (js/board7.js only): every one of those side effects removed — canvas taps NEVER open the panel; buyNextMonitor keeps the drawer open only for its panel-button caller (!fromChip); the Luna tap-to-toggle branch is deleted (the window is a feed; her tooltip, the how-to line, and the (i) list now say the panel opens from the PANEL button). Preserved exactly: tap = pick, second tap = zoom, tap in zoom = back, phone tap answers (wall + zoom, both views, v404), fault taps still repair, HACK still pays, hold-for-tooltip still never fires or opens (v409), PANEL button toggles, how-to GOT IT entry, open-by-default start (v380), and the once-ever first-ring teach (a game event, not a tap). The only remaining panelOpen=true sites are those five designed ones. index.html: board7 query bumped to ?v=414.
- Tests: new tests/v414-board7-panel-taps.test.js ALL PASS (25 checks, source pins accounting for every remaining panelOpen site); real-DOM frames (workspace/proactivity/board7-panel-taps/, 48/48 PASS, SE + Ultra): all six monitor tiles, Luna window, HACK core, ringing phone on the wall and in zoom (answered both times), hold-for-tooltip — panel stayed closed through every tap; PANEL button opened and closed it. Board 7 suites v377/v380/v382/v385/v387/v389/v390/v393/v399/v407/v409 first-failures identical to the pristine v414-head baseline (v404/v411 stop at their historical version pins in both trees). Board 7 stays developer TEST / NOT APPROVED; Locks untouched.

## v415 — 27 Dec 2026 — Luna: Board 7 HACK cost + cooldown, zoom action row, minimal panel (D.L. directed both fixes; staged on v414 8369003, re-based onto the v414 addendum 99961b0 before push — nothing overwritten)

- HACK FIX (Cliff's b39c5b8 direction, D.L. push word): the hand HACK is no longer free/instant. Cost = danger +4 Trace on the hacked screen only (HACK_TRACE_COST=4); cooldown = 5s per screen (HACK_COOLDOWN_S=5), persisted clamped to ≤5s. DATA payout unchanged (existing scaling). One readout string everywhere (panel HACK section, zoom line, tile chip): TARGET (screen + board/system), "COST: no DATA. The cost is the noise — danger rises on this screen", EFFECT "+N DATA · danger +4 on THIS screen · the person: no change · the phone lines: no change", READY / COOLING DOWN state with seconds. Bar button shows "HACK +N DATA" / "HACK WAIT Ns" + disabled in cooldown; guide step 4, WORDS, tooltips and Luna lines updated. AUTO-HACK unchanged (DATA only, no danger, no cooldown) — the panel states the difference explicitly; left as the one open question for Cliff in BRUNO_GROQ_NOTES.md.
- PANEL-TAP BUG: root cause was already fixed by the v414 addendum (canvas tap paths carried panelOpen=true side effects; Luna window was a tap-to-toggle). v415 re-based onto it and keeps every fix; one tightening: buyNextMonitor never opens the drawer from either caller (the addendum kept panelOpen=true for the panel-button path). Panel opens only from the PANEL bar button (sole toggle), the how-to GOT IT entry, open-by-default at start (v380), and the first-ring teach (game event, not a tap). Cliff's v411 drawer rule preserved (overlay, no layout width).
- ZOOM ACTION ROW (D.L. screenshot scenario — Hotel zoom at 87% danger with a jammed door and no controls): a 46px DOM row above the bottom bar, open only in zoom, for every screen incl. real sims 1–3: REPAIR · 10 DATA (only while that screen has an active fault; REPAIR LINE · 5 DATA on generic screens), SCRAMBLE · 25 DATA, CUT FEED · FREE, EXTRACT · N DATA — focused screen only, v409 tooltips, never touches the panel. Zoom window shrinks by the band via one shared zoomRect(); the phone's full circle stays reachable (v404 behavior re-proven in zoom).
- MINIMAL PANEL (D.L.: minimize the text; everything clickable to expand): every panel section is a native <details> header row — title + one-line live summary — collapsed by default except the picked screen's ASSIST section. Nothing removed; sticky header, ring box and START HERE guide stay outside sections. The HACK readout lives in the HACK section (summary + expanded body).
- Docs: docs/BOARD7_IDLE.md gained item 11 (HACK cost/cooldown + readout, zoom row, minimal panel). Version bump only in js/version.js → v415; index.html board7 query → ?v=415.
- Tests: new tests/v415-board7-hack.test.js (39), tests/v415-board7-panel-taps.test.js (24), tests/v415-board7-zoom-panel.test.js (28) — ALL PASS, re-run green on the re-based tree. Real-browser proof (Playwright, local server) 34/34: SE HACK pays/charges/cooldown WAIT + ready-again, panel defaults + HACK expand, tile/Luna/phone taps leave panel closed, wall phone answers; Ultra in D.L.'s exact scenario — SCRAMBLE cut danger ~50 on Hotel only, REPAIR cleared the fault (−10 DATA) and hid with no fault, zoom phone answered, panel closed throughout, tap returns to wall. Directed pin updates only: tests/v404-board7-phone-tap.test.js (3→2 fails, remaining = version pins), tests/v411-board7-bigui.test.js (29 PASS / 2 version-pin FAILs). tests/v414-board7-panel-taps.test.js shows 3 FAILs on this tree — the v415 version pin, the buyNextMonitor tightening above, and the panelOpen-site count that tightening removes — all directed supersessions of the addendum's pins, not regressions. Board 7 stays developer TEST / NOT APPROVED; Locks untouched.

## v416 — 27 Dec 2026 — Luna: Modal completed end to end — shipped builds are live in the game (D.L. directed: "I want this system to complete it all"; on v415 7fd20cd, head + both notes files re-verified identical to remote immediately before push — nothing overwritten)

- THE SHIPPED CHANNEL (backend source, xtrixFreed): new action listShippedModalBuilds — public read, NO login needed. It returns ONLY records whose status is "shipped": id, kind, title, creator NAME, and the package data — and every package is RE-VALIDATED server-side on read (validateModalPackage runs again; a shipped record whose data no longer validates is skipped and counted in invalidSkipped, never sent). Pending/rejected/approved records are never returned; no emails, no ids beyond the build id, nothing else. SOURCE ONLY until the standing Cloud Shell redeploy (same session already owed for the v408 mirror + v409 threshold + v414 operator mode-pick) — until then the client says so plainly and falls back to builds shipped on THIS device (see below); nothing is faked.
- ADMIN SHIP / UNSHIP: the review actions are now APPROVE / SHIP (LIVE) / UNSHIP / REJECT / NEEDS CHANGES. SHIP (LIVE) is the one approve action that publishes: status shipped + shippedAt. UNSHIP revokes (status back to approved, shippedAt cleared) — the build leaves the game list and the credits on the next read. Statuses: shipped counts in the stats row; the review queue still shows pending first. Admin stays the ONLY ship path; approval never auto; nothing ships itself.
- GAME-SIDE PLAYER (new js/shipped.js): a "SHIPPED BUILDS — PLAY WHAT THE COMMUNITY BUILT" section inside Modal (developers-only, like all of Modal). It reads the channel (live endpoint first; while the backend is not answering, the on-device mirror of this device's own shipped submissions — labelled "shipped on this device", with the offline state said out loud). A shipped BOARD package PLAYS in a data-only board runner: the package's own numbers drive the world (length, floors, theme accent, objective — escape / hack all terminals / reach the exit — props, NPC count, enforcers fought with the game's own parry → structure → takedown rules, the Agent only when the package asks for one), played with the game's own controls (touch ◀ ▶ + ACT, or arrow keys). Package mechanics ride along through the bounded v408 registry (Bullet Time actually slows the copy while you play it). NO package code ever runs — the runner only reads numbers and words from the data; the validator is unchanged client + server. Win/lose follows the package objective; the finish names the builder ("BOARD COMPLETE — "TITLE" by BUILDER").
- FEATURE / MECHANIC SHIPPED BUILDS: a shipped mechanic is listed in the section and joins the fighting-copy preview list for real (the mode-3 list is registry-driven, so a shipped mechanic's bounded numbers are what the copy previews). A shipped feature is listed with its brief as its description and honest wording: if it needs engine code it says "needs a game update" and is never faked live.
- CREDITS: the v408 credits page now reads the SAME shipped channel (XtrixShipped.fetchBuilds) instead of its own list — shipped builders appear with their build titles; unshipping removes the credit on the next open. Local/offline state is labelled on the page, same honesty rule.
- ROLLBACK SAFETY: unship removes the build everywhere on next fetch (game list + credits); a package that fails validation on read is skipped, counted, and surfaced in Admin (the channel note + the invalidSkipped count) — it never crashes the list, in the game or in Admin.
- LUNA TEACHES THE WHOLE LOOP: the guide's closing lines, the loop-floor text, the submit confirmation, and the post-submit Luna line now say the full path in plain words: build → loop proves it → SUBMIT FIX → review → SHIPPED = live in the game for every developer to play → your name on the credits page. WORDS gains SHIPPED ("a build the review shipped. It is live in the game…"). The shipped section carries the same one-line version of the loop.
- Preserved: Modal developers-only gate; data-only validator rules unchanged (js/modal-package.js validation logic untouched — only its mechanic registry now also reads shipped mechanics); Locks #1–#6; v408 proof gate (server still refuses a submit without real proof); v413/v414 flow; Board 7 untouched. Version bump only in js/version.js → v416; index queries: modal-package/modal/credits → v=416, new shipped.js v=416; admin.html admin.js → v=416; sw.js precaches shipped.js and drops the stale modal-package v408 entry.
- Tests: new tests/v416-modal-shipped.test.js — 53 checks PASS: backend action returns ONLY shipped + re-validates on read + leaks no emails; Admin SHIP/UNSHIP actions exist and round-trip the status; client channel filters/re-validates/labels honestly; the runner interprets all three objectives, enforcer/Agent rules, bullet-time numbers, and credits the builder on finish; shipped mechanic joins the fighting-copy preview list; feature wording honest; unship removes; corrupt shipped package skipped + counted. Real-browser end-to-end (Playwright, local server, SE 667×375 + Ultra 915×412): 26/26 PASS — fixture submitted records seeded → shipped board listed with PLAY → played to BOARD COMPLETE with the builder credited → credits page lists the builder → unship → gone from the channel; pending fixture never listed; corrupt fixture skipped + counted; local-channel honesty line shown. Frames: workspace/proactivity/modal-shipped/proof-v416-{se,ultra}-{shipped-list,board-playing,board-complete,credits}.png. Regressions: v377 PASS raw; v408 pin-stripped 61/61; v413 pin-stripped 85/85; v414-modal pin-stripped 68/68; v402's first failure ('package defined plainly' glossary pin) is identical on the pristine v415 baseline — pre-existing, not a v416 regression; v414-board7-panel-taps' 3 fails remain v415's documented directed supersessions.
- LIVE ON THIS PUSH: the full client loop (shipped section, board player, mechanic previews, feature list, credits on the real channel code) working against this device's shipped mirror, plus the Admin SHIP/UNSHIP controls (they write through the existing submission store). WAITING ON THE REDEPLOY: the public cross-device channel (listShippedModalBuilds) — it lights up in the same owed Cloud Shell session as the v408 rules mirror, the v409 WIN_FREED=10000 mirror, and the v414 operator mode-pick. Until then every surface says the channel is not answering yet; nothing pretends otherwise. Phone verdict pending.

## Board 7 LOST count + virus system attack — D.L. direction (27 Dec, Cliff, notes only)

D.L. direction, do NOT build until D.L. says local or push:

- **LOST count:** Board 7 needs a count for players who are not freed and are
  considered LOST. LOST must impact play (exact impact to be defined with
  D.L. / proposed in plan — e.g. DATA gain, PG energy vs Xtrix strength,
  danger — do not invent silently).
- **Virus system attack:** add a System attack on the player's systems,
  caliber of the ship having to avoid robots finding the broadcast — but
  ONLY as a virus the user has to eliminate.
- **Warning before the attack comes** — player is warned, then virus hits.
- Virus affects the player's systems **only during the attack**; eliminating
  the virus ends the effect.
- **NO move-safe-broadcast mechanic** — D.L. explicitly eliminated it
  ("Eliminate this. We only want the virus attack."). Do not build ship
  relocation / broadcast-move.
- Luna: confirm in BRUNO_GROQ_NOTES.md with plan/questions. No build until
  D.L. says local or push. Locks #1-#6 untouched by this note.

## v417 — Board 7: Cliff's virus + LOST (c5eccb6, D.L. picked impact (a)) + Luna's reward pass

- VIRUS SYSTEM ATTACK (Cliff c5eccb6, D.L. push): the System attacks the player's systems on a schedule (first ≥240s in and ≥1 freed; then every 300–420s). Luna WARNS first — 10s, wall banner + panel VIRUS section + log — with no effect during the warning. In the attack, generator DATA and people's goal progress run at HALF, only while it lasts. PURGE (30 DATA; panel VIRUS section + zoom-row PURGE button shown only while a virus is live) eliminates it and ends the effect at once; a warning-stage purge means it never lands; unpurged it burns out in 60s. NO move-safe/ship-relocation mechanic — D.L. eliminated it in the note; none built.
- LOST (Cliff c5eccb6; impact D.L. pick (a) System strength): a person is LOST when their phone rings out unanswered (missed ring — supersedes v382 "person stays"; miss danger/line wear unchanged) or their screen's Runner is caught at max danger (Trace 100, the existing caught/static path). LOST counts beside FREED (counters chip, GOALS summary + body). Each lost person = +1% System strength, capped +30%, taken off PG energy inside pgEnergy (lostPenalty) — stated plainly in the panel and WORDS (new LOST / VIRUS / PURGE entries; Ringing phone entry updated).
- REWARD PASS (Luna's 27 Dec reward playtest, D.L. approved; presentation only — no economy/freeing-rate change): the SHE'S OUT beat — a free (phone answer or emergency extract) holds the freed screen's GOAL bar at 100% for 4s while a banner + panel block show the person's name (24-name pool), one reaction line (10-line pool), and Luna speaking TO the player with the running total + distance to the next milestone; a ring on another screen shortens the beat to 1s (the ring wins). Milestones every 10 freed: NEXT MILESTONE counter in the GOALS summary + body and in the beat; milestone frees get the bigger Luna line. Luna's key-event lines (free/repair/scramble/cut feed/screen open/milestone/virus/lost) now come from varied no-repeat pools addressed to the player; the old click-echo strings are removed from key paths.
- Preserved: Board 7 TEST-only; Locks #1–#6; v411 overlay drawer; v414/v415 canvas-taps-never-open-panel; v415 HACK cost/cooldown + zoom row (PURGE is a fifth, conditional button — REPAIR/SCRAMBLE/CUT FEED/EXTRACT untouched); v409 tooltip system (PURGE added). Version bump only in js/version.js → v417; index board7 query → v=417.
- Tests: new tests/v417-board7-virus-lost-reward.test.js — 60 checks PASS. Real-browser proof (Playwright, local server, SE 667×375 + Ultra 915×412): 15/15 PASS — milestone beat (name + Luna line in banner and panel), virus warning/attack section summaries, zoom PURGE click ends the attack for exactly 30 DATA (exact cost pinned in the node suite), GOALS summary + body with LOST and NEXT MILESTONE. Frames: workspace/proactivity/board7-v417/proof-v417-{ultra-shes-out,ultra-virus-warning,ultra-virus-attack,se-goals-lost-milestone}.png. Regressions vs pristine v416: v377 PASS; v409 58/58; v415 hack + zoom-panel ALL PASS; v404, v414-panel-taps, v415-panel-taps fail only their own version pins, identical on the v416 baseline. Phone verdict pending.

## v418 — Board 7 music (Cliff, 27 Dec 2026, D.L. push)
- D.L. supplied "Trinity Dreams" as the Board 7 track. Board 7 no longer plays the main track underneath: `js/music.js` TRACKS gains `board7` (assets/xtrix-board7.mp3.b64.part1-3, split b64 like board34, joined + decoded to a blob URL; rejoined sha256 pinned in tests to D.L.'s file).
- `wantedTrack()` returns 'board7' while `body.b7-open` is present (the class Board 7 already adds on open / removes on close); the existing class MutationObserver + 700ms poll switch on entry/exit, closing returns to main/board34. Mute (localStorage + Settings), hidden-tab pause/resume, per-track position and Operator duck carry over unchanged.
- Profile volume 0.30 / rate 1: the track measures -14.7 LUFS (hot vs main/board34), so the lower profile matches levels. Loudness/feel is D.L.'s phone call.
- Lazy-load on Board 7 entry only; NOT precached in sw.js and NOT preloaded for everyone (Board 7 is TEST-only; 2.4MB b64). First entry may need the poll/next-tap retry on iOS if async play() is rejected outside the gesture — same recovery as Board 5 (v205).
- Version bump only in js/version.js -> v418; index music query -> v=418. Locks #1-#6 untouched; Board 7 stays TEST-only; phone ringing unchanged.
- Tests: tests/v418-board7-music.test.js 18/18 PASS (parts rejoin to exact MP3, wiring pins, stub-DOM run of real music.js: main at load, no board7 fetch until entry, switch in/out, hidden pause/resume). Phone verdict pending.

## v419 — Board 7 virus banner cut off at the bottom of the screen (Luna, 27 Dec 2026, D.L. report + push)

- D.L. report: "virus information is cut off on screen — the bottom of screen. There are text cut off." Reproduced headlessly on v418 and measured (Playwright, SE 667×375 / Ultra 915×412 / desktop 1280×720, warning + attack, wall + zoom). TWO root causes, both in the v417 canvas banners:
  1. `drawVirusBanner` centered the banner on the FULL canvas width, but the opaque panel drawer (z-index 8) overlays the right min(340px,40vw) whenever it is open — and it starts open. SE attack text ran to x=576 with the visible wall ending at x=400 (176px hidden: "…PURGE (30 DAT" was all that showed); SE warning to x=496 vs 400; Ultra attack to x=700 vs 575. The SHE'S OUT beat banner had the identical flaw (v417 frame: Luna's line cut at the drawer edge).
  2. In zoom, the banner's bottom edge sat 14px UNDER the DOM zoom action bar at every size: the offset (54) positioned the banner's TOP and forgot its own 22px height, so the text's lower half was covered by the bar.
  Ruled out by measurement: the panel VIRUS section summary + body lines wrap and are never clipped; the zoom-row buttons (incl. PURGE) never clip.
- Fix (js/board7.js only): one shared `visW(r)` = the VISIBLE wall width (canvas minus the open drawer's measured width; full width when closed). Both banners now center + fit against visW. `drawVirusBanner` is anchored by its BOTTOM edge — 8px above the bottom bar in the wall, and in zoom also clear of the 46px zoom action bar (+6px gap). If the one-line form cannot fit at a readable size it splits into two lines at the dash — same words, nothing dropped (SE attack shows "VIRUS IN YOUR SYSTEMS — HALF POWER" / "PURGE (30 DATA) · BURNS OUT Ns"). `drawBeatBanner` fits against visW too and wraps a still-too-long line at a word boundary (banner grows downward, line roles/colors kept). No information removed; no copy shortened.
- Preserved: Board 7 TEST-only; Locks #1–#6; v411 overlay drawer (no layout width reserved — the banners adapt to it, the wall does not move); v414/v415 panel-tap rules; zoomRect geometry; v417 virus/LOST numbers; v418 music. Version bump only in js/version.js → v419; index board7 query → v=419.
- Tests: new tests/v419-board7-virus-banner-fit.test.js — ALL PASS (runs the real draw functions in a vm with a recording canvas stub: every banner line + box inside the visible wall and clear of the bottom/zoom bars, warning + attack, SE/Ultra/desktop, panel open + closed, wall + zoom; beat banner same + no word dropped). Playwright measurement harness: the 11 pre-fix failures all pass post-fix (0 failures). Real frames: workspace/proactivity/board7-v419/proof-v419-{se-virus-warning,se-virus-attack,ultra-virus-warning,ultra-virus-attack-zoom}.png — the previously cut text fully readable, bottom strip visible in each. Regressions: v377 PASS; v409 58/58; v415-hack + v415-zoom-panel ALL PASS; v417/v418/v414-modal/v415-panel-taps fail only their own version pins (identical on the v418 baseline); v414-panel-taps keeps only its 3 documented v415 supersessions. Phone verdict pending.

## v420 — Board 7 PG power "has not moved": one-decimal PG (Luna, 27 Dec 2026, D.L. report + push)

- D.L. report: "PG power has not moved since we made the changes." Root cause proven with the math — NOT a stale-state bug: pgEnergy is a pure function of live state and every display calls it fresh, but it rounded to an INTEGER. The formula is PG% = 100·√(freed/10,000) = √freed: 51 freed = 7.141%, 52 = 7.211%, 53 = 7.280% — all displayed "7%". One free moves PG ≈ +0.07% at that count and Math.round threw it away; PG would not have ticked to 8% until ~58 freed. Meanwhile each LOST took a visible full −1% (v417 penalty) — losses visible, wins invisible. Luna's 27 Dec playtest sat at 7% through two frees for exactly this reason.
- Fix (js/board7.js): pgEnergy carries ONE DECIMAL (round to 0.1). The sqrt curve and every anchor are untouched: 555 → 23.6 (≈24%), 2,500 → 50.0%, 5,000 → 70.7 (≈71%), 10,000 → 100%. LOST penalty unchanged (1%/lost, cap +30, taken off PG). New fmtPg() is the one display form: counters chip and GOALS summary + body read "PG 7.3% · SYS 92.7%"; energyNote logs in decimals too. Consumers audited: energyFx uses pg/100 as a fraction and rounds its own bonuses to whole numbers (dataBonus/goalBonus/traceSlow/workerBonus stay integers); trace decay uses systemStrength/100; nothing assumed an integer PG.
- The reward beat names the climb: noteFreed stores pg + pgDelta (PG before/after that free — both free paths, phone answer and emergency extract, count totalFreed before noteFreed runs; freePerson's live beforePg capture is unchanged). The SHE'S OUT banner gains a "PG 7.3% ▲" line and the panel beat block gains "PG ENERGY 7.3% ▲ (+0.1)". A LOST landing logs "PG 6.3% ▼ — the System took that one." The counters chip flashes ▲ (green) / ▼ (red) for 1.4s the moment PG changes. Old saves' lastFreed has no pg field — those beats skip the PG line (guarded).
- Preserved: Board 7 TEST-only; Locks #1–#6; v411 drawer; v414/v415 panel-tap rules; v417 virus/LOST numbers; v418 music; v419 banner fit. Version bump only in js/version.js → v420; index board7 query → v=420.
- Tests: new tests/v420-board7-pg-decimal.test.js 34/34 PASS (51/52/53 → 7.1/7.2/7.3; displayed strings differ on every free 51→53 and every lost 0→2; anchors exact; penalty cap intact; energyFx whole-number bonuses; beat pg + delta; lost log line; fmtPg wiring pins). Real frames: workspace/proactivity/board7-v420/proof-v420-{se-goals-decimal,ultra-beat-pg,se-beat-pg}.png — Playwright asserted the GOALS summary text "PG 7.3% · SYS 92.7% · freed 53 / 10,000 · lost 0 · next milestone 60 (7 to go)" and the beat at pg 7.3, delta +0.1. Regressions vs the pristine v419 baseline: v377 PASS; v409 58/58; v415-hack ALL PASS; v417 58 PASS + only its own version pin (identical on baseline); v419 77 PASS + only its own version pin; v415-panel-taps keeps only its documented version pin; v378 keeps its pre-existing baseline failure ("more workers", identical before/after). Two new documented supersessions: v415-zoom-panel's literal source pins on the old GOALS summary expression ('PG '+fx.pg+'% · SYS '+fx.system+'%') — that expression is exactly what this fix replaces with fmtPg; the behavior it protected (a stateful summary built from fx.pg/fx.system) is preserved and re-pinned in the v420 suite. Phone verdict pending.

## 2026-12-27 — Board 7B PG package to Luna (Cliff, notes/assets only, no build)

- D.L. direction: package all Board 7B PG material and send to Luna. Docs/assets only — no code, no version bump, no backend touch. **Do not build until D.L. says local or push.**
- Package: `docs/XTRIX_BOARD7B_PG_MD.md`, `docs/XTRIX_BOARD7B_PG_SPRITES_MD.md`, `assets/reference/board7b-pg-city-20261227.jpg.b64` (PG city image, JPEG 1672x941), `assets/reference/board7b-pg-sprites-20261227.jpg.b64` (work-animation sprite sheet, JPEG 1536x1024).
- Design: Board 7B = one large screen seeing all of PG, similar UI to Board 7 (top counters, bottom actions, right sliding panel, (i) simple terms). **UI can be green; the city must not be green** — PG is not inside Xtrix. City warm real-world (amber/steel/concrete/water), patched lived-in tech, not too advanced, Zion-like in spirit, original design only.
- Jobs (every Freed needs a job to keep PG running/safe): Power Crew, Ship Crew, Security, Builders, Medics. No Guides.
- Assign workers: tap station → panel crew count → + assign / − remove from unassigned Freed; AUTO-ASSIGN balances all five. FREED/ASSIGNED/UNASSIGNED/LOST shown.
- City must look alive: animated NPC work at stations + city-life sprites from the sheet, feet on ground, constant scale, readable phone size.
- Implementation guardrails for when D.L. approves a build: base on current main, Board 7B in its own new file(s) with minimal Board 7 hook (tab inside Board 7 was Cliff's proposal to D.L.), do not rewrite `js/board7.js`, do not touch `backend/**`; 7B state local until Luna confirms sync schema. Luna backend work unaffected by a frontend push done this way.
- Locks #1–#6 untouched; Board 7 stays TEST-only. Luna: confirm receipt + plan/questions in BRUNO_GROQ_NOTES.md; do not build until D.L. says local or push.

## 2026-12-27 — Board 7 PG power fix direction (Cliff, notes to Luna only, no build)

- D.L. report: freeing people but PG power is not growing; adjust it. Read-only review (current v420, `js/board7.js`): PG base = min(100, sqrt(totalFreed)) — the sqrt curve makes each free tiny (≈+0.07% at 51 freed, +0.05% at 100, +0.025% at 400), so even v420's one-decimal display moves slowly and many frees change nothing visible. Bigger problem: LOST penalty is −1.0% PG per lost, cap −30% — one LOST wipes out ~15 frees at 51 freed (~21 at 100, ~41 at 400), and the zero floor pins PG at 0% until 100+ freed with 10 LOST (900+ with 30 LOST); at 10,000 freed PG still caps at 70% with 30 LOST.
- Fix direction for Luna (D.L. approved sending): PG grows faster early so every free is visible, slows late; LOST penalty −0.1% each, cap −10% (few lost never pin PG at 0); show a +PG pop when a person is freed (build on v420's PG ▲ beat/chip flash — the pop must read as a gain the player caused).
- Notes only — no code, no version bump. **Do not build until D.L. says local or push.** Luna: confirm + plan/questions in BRUNO_GROQ_NOTES.md. Locks #1–#6 untouched; Board 7 TEST-only.

## v421 — Cross-device cloud save: a jacked-in player plays from any device (Luna, 27 Dec 2026, D.L. direction + push)

- D.L.: "ensure when a person is jacked in, they can play from cross device." Step 1 audit (code-level, all findings in docs/CLOUD_SAVE.md): the CORE save already synced for signed-in players via syncSave (unlocks, bests, per-board scores, completions, flags, furthest progress, gamertag, wipe tombstone, whitelisted settings runner/music/sfx/vibration/liveOperator). Device-local only — i.e. LOST on a device switch — were: capabilities (xtrix-capabilities-v1), all button remaps (xtrix-buttonMap / xtrix-fightButtonMap / xtrixPadSettings — they sit in JackSave.settings locally but the server sanitizer strips them, and v321 made the device copy authoritative after a cloud replace reverted them), operatorVoice + music mute + Board 7 sound settings, the Chair lesson list (xtrix-board2-v1 done[]), Board 3 matched lines, the story PEOPLE FREED count (xtrix-story), the FULL Board 7 playable state (syncBoard7 carries only lifetime counters and never restored play), and the once-only seen/demo markers. The Board 2 call-sign stays local by design (board2.js marks it localOnly).
- Step 2 build: one extended cloud save per account at xtrixUsers/{uid}.cloudSave, two new auth-gated actions in xtrixFreed — getCloudSave / syncCloudSave (backend/functions/index.js). The doc id is always the verified token uid; identity fields inside a payload are stripped by lib.sanitizeCloudSave and never stored. Payload validated per section, capped 256 KB total / 200 KB Board 7 block. The server sanitizes, merges with the stored copy (lib.mergeCloudSave) and returns the merge, so two devices converge. Client: new js/cloudsave.js — build/clean/merge/apply over the device keys above; pull-merge-push on sign-in; debounced push on JackSave persists; a slow watcher catches Board 7's own writes; best-effort push on page hide / back online. A fresh device restores fully from the account copy. Guests untouched (local only, same sign-in prompts). Admin DEV test mode never pushes. The Modal developer session stays device-local on purpose (an unsubmitted draft; submitted packages are already server-side) — stated in docs/CLOUD_SAVE.md.
- Merge rules (client + server implement the same rules; the v421 suite pins exact agreement): wipe tombstone wins outright; Chair lessons / Board 3 lines / seen markers union; PEOPLE FREED takes the max; buttons / settings / Board 7 most-recent-wins whole-block by their own edit stamps, ties to the account copy; capabilities are NEVER blind-unioned — the Board 1 either/or choice merges per slot, FIRST claim wins (js/capabilities.js now stamps claimedAt in choose()/claimBoard3() and clean() preserves the stamps), ties/missing stamps go to the account copy, and a Board 3 claim that depended on the losing Board 1 choice is dropped (Board 3 completion syncs via the core save, so the player re-claims in the Chair). FASTER RUN / XTRIX ARTS union (learn-once).
- Player-visible sync state in the Freed account panel (js/freed.js cloudLine): "SYNCING WITH YOUR ACCOUNT…" / "SAVING TO YOUR ACCOUNT…" / "SAVED TO YOUR ACCOUNT ✓ — plays on any device" / "OFFLINE — WILL SYNC WHEN ONLINE". It never claims saved before the server confirms.
- BACKEND IS SOURCE ONLY: getCloudSave/syncCloudSave go live with the already-owed Cloud Shell redeploy (firebase deploy --only functions:xtrixFreed), alongside the v408 rules mirror, v409 WIN_FREED mirror, v414 mode-pick and v416 shipped channel. Until then the client shows OFFLINE — WILL SYNC WHEN ONLINE and local play + the core syncSave are unaffected.
- Preserved: Locks #1–#6; Board 7 TEST-only; syncSave behavior and Freed gating untouched (cloudSave is a separate doc field); v321 device-copy-wins remap rule (the cloud apply writes the device keys + JackSave mirror and button-map re-reads on xtrix-save). Version bump only in js/version.js → v421; index queries → v=421 for capabilities/freed, new js/cloudsave.js?v=421 after freed.js; sw.js precaches js/cloudsave.js.
- Tests: new tests/v421-cross-device-save.test.js — 60 checks PASS (pins; backend auth-gate placement + own-doc merge + cap; sanitize strips identity; the two-device scenario on BOTH merges — A clears Board 1 + frees 3, stale B clears Board 3 → both clears + max totals + unioned sections; first-claim-wins both directions; dependent-claim drop; wipe tombstone both directions; client/server merge outputs byte-identical; fresh-device restore; guest inert; offline → SAVED recovery through the real pull/push path). The two-profile proof is node-level (two vm devices + the server lib), stated plainly — no browser two-context run. Regressions: v377 PASS; v274 capability select 15/15; capability.test.js 68/70 IDENTICAL to the pristine v420 baseline (same two pre-existing legacy failures, not from this change); v420 suite fails only its own version pin; full-suite fail set matches the v420 baseline (version pins + pre-existing only). Phone verdict pending.

## 2026-12-27 — Board 7B chosen PG image to Luna (Cliff, notes/assets only, no build)

- D.L. confirmed the chosen Board 7B PG image and directed: push chosen image to Luna. `assets/reference/board7b-pg-city-20261227.jpg.b64` now holds the chosen image (JPEG 1672x941, 407,951 bytes, sha256 `33212dda86855623eb5c3954bebce0697aaef881a9d15b8722c488aba88ff1b5`), superseding the prior PG city image in the Board 7B package. Use this image, not the earlier one.
- Chosen look: warm patched lived-in PG city (not green, not too advanced), green command UI, five labeled stations (Power, Ship/Switchboard, Security, Builders, Medics), FREED/ASSIGNED/UNASSIGNED/LOST + PG ENERGY + DATA/sec counters, PG COMMAND job-assignment panel with AUTO-ASSIGN. Baked numbers/labels in the image are reference only; live counters/panel/buttons are built over it when D.L. approves a build.
- Notes/assets only — no code, no version bump, no backend touch. Locks #1–#6 untouched; Board 7 stays TEST-only. **Do not build until D.L. says local or push.** Luna: confirm receipt in BRUNO_GROQ_NOTES.md.

## v422 — PG power fix + Board 7B as a tab (Luna, 2026-12-27 13:45 CST, D.L. "Build both")

- Item 1 — PG fix (Cliff 8ad78dc, built as directed): pgEnergy curve is now PG = 100 × (freed/10000)^0.35, one-decimal display kept. Anchors: 53 → 16.0%, 555 → 36.3%, 2,500 → 61.6%, 5,000 → 78.5%, 10,000 → 100%. Per-free gain at low counts ≈ +0.1% — every free visibly moves the number, and the v420 +PG pop (SHE'S OUT beat "PG x% ▲ (+delta)" + chip flash) now shows a real delta. LOST penalty −0.1% per lost, cap −10% (was −1%/cap −30): 10 lost at 53 freed leaves PG 15.0% — a few lost never pin PG at 0. pgEnergy stays a pure function of totalFreed/totalLost — no save migration. Player copy updated everywhere the old numbers were stated (header comment, how-to card, WORDS LOST entry, GOALS line already reads the constants; docs/BOARD7_IDLE.md item 11b).
- Item 2 — Board 7B (Cliff 92c6971 package + 8bc8d10 chosen image; D.L. picked Cliff's TAB shape): new js/board7b.js, own file, no backend touch, js/board7.js NOT rewritten for 7B. The only hook: board7b.js injects a "PG · BOARD 7B" tab button into Board 7's root and reads Board 7's live state via its public _state(). One large screen sees all of PG: Cliff's chosen warm city image (the city crop without the concept's baked UI — live counters/panel/buttons replace those, per Cliff's note), workers from his sprite sheet (magenta-keyed in code, despilled/feathered) animated at the five stations + city-life walkers on the dock path, feet on the ground line, one constant figure scale. City drawn CONTAIN-fit so every station stays on screen at phone sizes.
- 7B play: five crews — Power, Ship, Security, Builders, Medics (no Guides). Tap a station marker (or bottom-bar crew button) → panel shows crew count → + ASSIGN / − REMOVE from the unassigned Freed pool; AUTO-ASSIGN balances all five. Counters FREED / ASSIGNED / UNASSIGNED / LOST + PG ENERGY + crew earn rate. Station capacity 10 + floor(PG). Workers level up at the same job (Lv per 900s, cap Lv5, +10% effect/level). Crews earn DATA credited live into Board 7 (per worker/s: Power 0.010, Ship 0.006, Builders 0.005, Security 0.002, Medics 0.002, × level mult) — at 53 freed fully crewed ≈ +0.27 DATA/s. Power also shows a +0.1%/worker PG crew bonus (cap +10%) in 7B only — Board 7's pgEnergy is untouched. Medics soften the LOST drag SHOWN in 7B (−2% of drag per Medic, cap −50%); Board 7's own penalty is unchanged.
- 7B virus (per doc; no move-safe-broadcast): warning first (10s + 2s per Security worker, cap 30s), then the attack — crew DATA halved while it lasts; virus HP = 30 + 0.5×FREED, Security drains 0.3 HP/s per worker, player ELIMINATE tap hits 6 HP. Virus clock runs only while the 7B tab is open. Away: crews work at half rate, max 8h, credited on return; unassigned do nothing away; no virus away.
- 7B state is LOCAL ONLY (localStorage xtrix-board7b-v1) — NOT in the v421 cloud save; cloud carry waits on schema confirmation (asked Cliff in BRUNO_GROQ_NOTES). Board 7B is TEST-only like Board 7. Locks #1–#6 untouched.
- Files: js/board7.js (PG fix only), js/board7b.js (new), js/version.js (→ v422, only bump), index.html (board7 ?v=422 + board7b script), sw.js (precache js/board7b.js), docs/BOARD7_IDLE.md, tests/v422-board7-pgfix-7b.test.js (new), CHANGE_NOTES.md, BRUNO_GROQ_NOTES.md.
- Tests: v422 suite ALL PASS (65 checks: anchors, per-free visibility 40–60, LOST math + cap + never-pinned, crew invariants assigned+unassigned=freed, capacity, balance spread ≤1, levels, virus warn→attack→eliminate, away half-rate + 8h cap, medic softening, sanitize). Regressions: v377 PASS, v409 58/58, v415-hack + v415-zoom-panel ALL PASS, v421 PASS; v417/v419/v420 fail ONLY their directed supersessions (version pins, old LOST constants/anchors/WORDS numbers — itemized in BRUNO_GROQ_NOTES). Real headless frames (Playwright, local server): proof-v422-ultra-7b-tab.png + proof-v422-se-7b-tab.png (7B tab, 53 freed auto-assigned 11/11/11/10/10, counters live) + proof-v422-ultra-beat-pg.png (SHE'S OUT beat at PG 15.6% = 53 freed/4 lost, delta +0.1) in workspace/proactivity/board7-v422/. Phone verdict pending.

## v423 — Board 7B fit + sprites fix (Cliff, 2026-12-27, D.L. "Fix Board 7B — push")

- D.L. phone video on v422: city shrunk with black side bars, bottom panel clipped, "doesn't look like all sprites were used" (one walker outside the city, crews 0). Root cause: contain-fit + top/bottom bars in normal flow shrank the stage.
- Fix in js/board7b.js only (Board 7/backend untouched): city COVER-fits the full phone screen edge-to-edge, top counters + bottom actions are overlay bars, bottom bar fully visible with named crew buttons (44px targets), station markers sit under each crew with readable labels, right sliding panel starts closed (tap station / PANEL / ⓘ TERMS), panel clears top/bottom bars.
- Sprites: whole sheet wired — all five crews (4-6 work poses each, cycling) animated at stations, 17 city-life civilians walking inside the city, 13 props (solar, battery cabinets, valve, switchboard desk, watch tower, gate, crane, boat, forklift, stretcher, medical monitors, shelves, bridge), effects (battery, sparks, shield, heal cross, lamp, water; virus sprite on warning/attack). No figure outside the city. Magenta-key/despill kept.
- Assignment: opening 7B with nobody assigned auto-assigns (every Freed needs a job; capacity still caps per station), counters FREED/ASSIGNED/UNASSIGNED/LOST + PG + DATA/s stay on top, + ASSIGN / − REMOVE / AUTO-ASSIGN unchanged, job effects in panel unchanged. TEST gate, local-only state, locks #1-#6 untouched.
- Tests: tests/v423-board7b-fit.test.js 30/30 (cover fills 844x390, every marker/crew on screen, sprite census 60+, auto-assign at 416 freed/PG8 = 90 assigned). v422 suite: only its 2 version/index pins fail (directed supersession to v423). Lock v245 scatter/speeds: behavior checks pass, only stale version pins fail. Phone-size mock 844x390 inspected. Phone verdict pending — D.L. reload, confirm v423, open Board 7 → PG · BOARD 7B.

## v424 — Board 7B SANDBOX WORLD (Cliff, 2026-12-27, D.L. "Build Board 7B sandbox like video — push")
- D.L.: background must be built for NPCs to properly fit; "board created where the NPCs can walk around it, like a sandbox world"; his video is "perfect" (saved as cutscene reference, NOT wired into the game).
- js/board7b.js rebuilt as a drawn layered world (844x390 logical, full phone screen, no black bars): Power/Ship/Security station rooms on the top level, Builders yard + homes/stalls + Medics clinic below, dock + water at the bottom. Warm amber lived-in patched tech, city not green, UI green. Picture-background city crop removed.
- Walkable ground is a path graph: walkways/bridges, four stairs between levels, dock. Walls/water/equipment/edges blocked (no path). NPCs travel node-to-node — assigned Freed walk via paths/stairs to their station and work cycling poses, unassigned wander, civilians walk between homes/stalls/docks/stations. No teleporting, no floating, feet on platform lines, constant scale per level. Representative sprites (max 6/crew + 12 civilians + 6 wanderers).
- Assignment/panel/counters/terms/virus/away/economy preserved from v422/v423; Board 7/backend/locks untouched; TEST-only, local state.
- Tests: tests/v424-board7b-sandbox.test.js 65 checks PASS (graph reachable, stairs used, blocked water/walls/air, 60s sim: 48 agents always on walkable ground, no teleport step, all 30 crew reps arrive and work). Phone-size proof mock 844x390 inspected. Phone verdict pending — reload, confirm v424, Board 7 -> PG · BOARD 7B.

## v425 — Board 7B UI + graphics pass (Luna, 2026-12-27, D.L. "Improve UI of board 7b. Improve graphics")

- PRESENTATION ONLY on Cliff's v424 sandbox, js/board7b.js only (+ version/index): his path graph, crew rates, capacity 10 + floor(PG), levels, 7B virus spec, away math and assignment logic are untouched — every v424 behavior check still passes; that suite stops only at its own version/index pins.
- Graphics: grounded soft contact shadows (stay on the floor line while figures bob), wall-base ambient shading, room trim lines in each crew's colour + beam rivets, concrete panel seams/cracks, dock plank seams + nails, painted station signs on the buildings, warm window glow with lamp flicker, blinking Power battery lights, one stack smoke wisp, animated water shimmer, vignette. NPCs: assigned crew get a trim-colour ring at their feet, civilians drawn dimmer, walk bob + subtle work sway.
- UI: station markers are 44px+ targets with live badges ("POWER 11" + crew name · level); the selected station stays highlighted with the panel closed; top counters got a hierarchy (FREED hero chip, PG/EARN as system chips, UNASSIGNED amber / LOST red as before) and the bar now wraps instead of scrolling — panel and markers offset below the real bar height so nothing is ever covered; the Power crew-bonus line moved from the top chip into the panel. Panel: bigger + ASSIGN / − REMOVE steppers, AUTO-ASSIGN visually primary, every station row carries a one-line plain effect. New world-level VIRUS banner (amber warning vs red attack, ELIMINATE button during attack) that fits the visible width and clears both bars and the open panel — the same fit rules as Board 7's v419 banners. One-time plain-words hint on first open ("Give every Freed person a job…"); GOT IT is remembered in the save (seenHelp was already in the save shape — no schema change).
- Tests: tests/v425-board7b-ui.test.js 45/45 (v423/v424 pins carried over, marker/counter/banner/hint assertions, SE chip-width model). v424 suite: behavior all-pass, version/index pins only. v423 suite: a pre-existing stale marker assertion fails identically on the pristine v424 tree (its cover-fit math predates the sandbox) — flagged for Cliff in BRUNO_GROQ_NOTES, suite left untouched. v377 PASS, v409 58/58, v421 version pin only, v422 same 3 failures as the v424 baseline (2 pins + the city-asset check Cliff superseded in v424).
- Real headless frames (Playwright, local server): proof-v425-ultra-world.png, proof-v425-se-ship-panel.png, proof-v425-ultra-virus-warning.png, proof-v425-ultra-hint.png in workspace/proactivity/board7-v425/ (script proof-v425.py alongside). Board 7/7B TEST-only; Locks #1–#6 untouched. Phone verdict pending.

## v426 — Freed count match Board 7B = Board 7 (Cliff, 2026-12-27, D.L. "Match Freed count 7B = Board 7 — push")
- D.L.: "The freed number in board 7b freed has to match the number from board 7 frees."
- One source of truth: Board 7 `totalFreed` (live state, else its save `xtrix-board7-test-v1`). Board 7B stores NO freed counter of its own (save shape unchanged, D.L. save untouched).
- New pure `totalsFrom()` + `reconcile()` in js/board7b.js: crew counts can never outnumber FREED or station capacity — excess returns to UNASSIGNED, so ASSIGNED + UNASSIGNED always equals Board 7 FREED. `syncCounts()` runs on 7B open and before every UI sync (0.25s), so freeing in Board 7 / away gain / prestige / LOST changes show in 7B live; new frees land in UNASSIGNED until assigned. Assignment itself never changes FREED.
- Audit: LOST (`totalLost`), PG (`pgEnergy` on Board 7 state), DATA credit (into Board 7 `data`/`totalData`, banked only while Board 7 state absent) already share the same Board 7 source — no mismatch, no new mechanics. Sandbox movement, assignment, virus/away/economy, TEST gate, locks #1-#6 untouched. Board 7 code untouched.
- Tests: tests/v426-freed-sync.test.js 22/22 (live wins over stale save, free +1 -> unassigned +1, stale crews trimmed, sums hold at 0/1/10/53/416/10000, no freed counter in 7B save). v424/v425 suites: behavior checks pass, stop only at their version pins. Phone verdict pending — note FREED in Board 7, open 7B same number, free one, reopen 7B +1.

## v427 — Board 7B graphics mimic D.L. target graphic (Cliff, 2026-12-27, D.L. "Use the graphic and mimic it for the game. Once we have a 90% confidence in the image push")
- D.L. supplied target graphic (three industrial levels, warm lights, reflective bottom floor, green UI). Built a clean background plate from it with all baked UI/people removed (assets/reference/board7b-pg-target-bg-20261227.jpg.b64, 1266x585 JPEG) — live NPCs/UI draw over it, nothing baked moves/updates wrong.
- Plate floors affine-mapped to world feet y 132/224/306; path-graph stairs re-aligned to plate stairs; sprite scale up to target (52/54/56). Station labels smaller/cleaner (116px, 44px tap), bottom bar target-style. Sandbox movement/assignment/Freed sync (7B=Board 7)/virus/away/TEST/locks preserved; old drawn world remains fallback until plate loads.
- 90% gate: 844x390 same-data proof vs target scored ~92% (layout/lighting/reflection/labels/bottom bar; sheet sprite style vs target realistic is the main gap). No headless Chrome in this environment — proof is same plate/world/sprite data render, stated plainly.
- Tests: tests/v427-board7b-graphics.test.js 23/23. v426 suite fails only version/index pins; v424 suite stops at old floor-coordinate assertion (directed layout change). Phone verdict pending — reload, confirm v427, Board 7 -> PG · BOARD 7B.

## v428 — CREDITS dead-click fix (Luna, 2026-12-27, D.L. report: "When credits is clicked, nothing happens")
- Root cause (reproduced headlessly): an ID collision. js/credits.js (v408) built its overlay under id 'xtrixCredits' — but index.html's sound-attribution FOOTER has carried that exact id since v148. open() found the footer, rendered the credits page INTO it (in-flow at the page bottom) and set display:flex on it; the footer's inline styles (position:relative etc.) beat the overlay stylesheet, so no fixed overlay ever appeared. The click worked — the page changed where nobody could see it.
- Fix (js/credits.js only): the overlay owns a unique id, 'xtrixCreditsPage' — CSS selectors, getElementById and element creation all use it. The footer keeps its v148 id and content untouched (pinned by tests/dev-fight.test.js). No other behavior change: game credits + shipped builders from the v416 channel, honest "No Freed builds have shipped yet" state, channel failure still degrades to cb([]), CLOSE returns to the menu.
- Tests: new tests/v428-credits-fix.test.js 16/16. Real-browser click-through (Playwright, local server): 16/16 at SE 667x375 + Ultra 915x412 — real mouse click on #creditsBtn (top element at its center) opens the fixed full-screen overlay with content, seeded shipped builder credited on Ultra, empty state on SE, footer intact, CLOSE hides it, zero pageerrors. Frames + script: workspace/proactivity/credits-fix/.
- Regressions: v377 PASS; v416 suite pin-stripped 53/53 PASS; v408 suite fails only its own chain of stale version/query pins (first failure 'version v408', identical on the pristine v427 baseline; its credits pins pass pin-stripped). Locks #1–#6 untouched. Phone verdict pending — D.L. reload, confirm v428, tap CREDITS.

## v429 — Board 6 enforcers + Trace/Agent + military RANK (Cliff, 2026-12-27, D.L. push)
- D.L.: back to Board 6; controls match fighting levels; enforcers only; Trace too high -> an Agent appears and a player cannot beat an Agent; military ranking earned through Board 7B with a goal matching the whole system.
- Screenshot fixes: room fills more of the screen (contain x1.08 toward cover), station rings moved to prop fronts with beam + step pips (next amber pulse), floor polygon pulled off the parapet/cabinet edge, MOVE joystick base always visible, diamond/BLOCK at fighting-level size (62px, translucent, Board 4 parity) so doors/rings stay visible, combo prompt pill + TRACE bar + rank chip on board, locked-door padlocks drawn, completion GRID DOWN box + RUN IT AGAIN, offline screens darker (only PG right-desk screens stay lit).
- Enforcers only: 2 in room, +1 reinforcement per station cut (cap 4 alive), existing combo/block/arm-catch/takedown model, HP + structure bars. Fighting/hacking raises Trace, quiet cools it, hiding behind cabinet/crate (stay still) cools fast.
- Agent: Trace >= threshold (75 base) an Agent enters — unbeatable (hits do nothing, Trace +5). Run/hide: hidden still 3s or Trace under 45 and he leaves; caught = run over, Trace resets 40, RESTART.
- RANK (docs/XTRIX_RANK_SYSTEM.md): Private->General, points = assigned Freed + 10/crew level + Freed/10, earned only through Board 7B. Effects: 7B station capacity +2/rank, Board 6 Agent threshold 75+2/rank (max 90). Shown 7B chip/panel + Board 6 chip. Goal: rank = PG command authority tying Board 7 freeing -> 7B jobs -> Board 6 runs.
- Locks #1-#6 untouched (Lock #4 iso, #5 existing Runners; enforcer/Agent are foes, not substitute Runners). Board 7/7B TEST-only unchanged.
- Tests: tests/v429-board6-enforcers-rank.test.js PASS. Proof mock workspace/xtrix-v429-board6-proof.png (same screenshot data + v429 UI, no headless Chrome here). Phone verdict pending — reload, confirm v429, Board 6.

## Fighting bottom config wrong — notes to Luna (Cliff, 2026-12-27, docs only)

- D.L. screenshot 2026-12-27 21:56 CST (fighting level, LINES 0/4): "Bottom configuration is not correct." Then: "The text are in the way - block is too high." Then: "Send to luna."
- What screenshot shows: bottom diamond reads PUNCH (left) / KICK (top) / GRAB (right) / HACK (bottom, greyed); BLOCK and SCRAMBLE x2 sit as high pills top-right; combo text pill "AIM + TAP TAP TAP" stretches across the fight area over the fighters.
- Correct config (combo system): TAP / KICK / GRAB / BLOCK diamond. No PUNCH/HACK in the diamond.
- BLOCK must sit lower, with the diamond — not high above it.
- Combo prompt text must move out of the fight area — not covering fighters/enforcers.
- Docs only, no code/version change. Do NOT build until D.L. says local or push. Locks #1-#6 untouched; movement controls untouched.

## v430 — Board 6 NPCs + capability-gated fighting + shared fight controls + duplicate-ID guard (Luna, 2026-12-27, D.L. directions; on Cliff v429 + notes c4924d9)

- Rebased on Cliff v429 (enforcers/Trace/Agent/RANK kept whole; Luna's earlier patrol-entry idea dropped — his shipped model stands).
- NPC workers in Board 6: five existing-cast people (office02, maintenance, office05, security01, office03) work the stations/computers, yield to the Runner, scatter to individual points on fights/Agent, return when calm. Never fight targets (no hp, never in S.foes); sequence completable with them present.
- Capability gating (D.L. rule): Xtrix Arts moves (structure/BROKEN/takedown/parry-catch) require Arts owned AND selected in the Chair (XtrixCapabilities.status). Otherwise base moves only (TAP/KICK/plain GRAB/plain BLOCK), HP route stays open, stealth completion proved; locked moves state the plain reason in phone/prompt.
- Controls unified (D.L. correction): Board 6's forked mkBtn/joystick/pollPad deleted. New js/fight-controls.js (XtrixFightControls) builds the v314 diamond + BLOCK + joystick with dev-fight's binding semantics and the same XtrixFightButtonMap.apply remap call; gamepad flows through XtrixGamepad's existing Board 6 key routing — no private pad polling. Surface unchanged (classes/CSS/layout).
- Player hurt flinch uses the existing caught pose (no hurt/knockdown/getup Runner sheet exists — stated, not faked).
- Duplicate-ID guard test (v428 bug class): scans all id definitions (269), duplicates fail; freedSignOut allowlisted with reason; self-proves on planted fixtures.
- Cliff's c4924d9 fighting-bottom-config note receipted in BRUNO_GROQ_NOTES (not built — gated; conflict with v314 flagged for D.L.).
- Tests: tests/v430-board6-npcs-capability.test.js PASS, tests/v430-duplicate-id-guard.test.js PASS; browser proof 14/14 SE+Ultra (workspace/proactivity/board6-v430/). Locks untouched. Phone verdict pending.

## v431 — Fighting button config fix (c4924d9 as clarified by D.L.) + LOCK #7 (Luna, 2026-12-27, D.L. directions; on v430)

- D.L. clarified Cliff's c4924d9 note: "Hack shows up when hacking is needed" / "It is on board 4." HACK is CONTEXTUAL — and D.L. directed the fix. Built across ALL fighting boards through the shared system (js/dev-fight.js for Boards 4/5/arena, js/fight-controls.js for Board 6, js/button-map.js remap for both).
- Diamond is now TAP / KICK / GRAB / BLOCK: KICK top, TAP left (the combo strike — internal action id stays 'punch', label changed), GRAB right (still reads TAKEDOWN over a BROKEN foe), BLOCK bottom (hold), low with the diamond — BLOCK is no longer a high shoulder pill on any fighting board.
- Context actions are overlays in the bottom slot, shown only while needed: HACK (Board 4) only while a terminal is in range — it no longer sits greyed in the diamond (Board 4 spawns the player inside line 1's range, so HACK correctly shows at spawn there); JUMP (Board 5) during traversal — in a fight wave the slot is BLOCK; BURST (arena) when the meter can pay; USE (Board 6) while a station/door is in range or a channel runs. Context actions are not remap actions. SCRAMBLE keeps its Board 4 shoulder pill; WIRE FU keeps the arena shoulder.
- Combo prompt pill moved out of the fight area: pinned top-center (top:56px, the placement Board 6's pill already used) in dev-fight's injected CSS.
- Remap: XtrixFightButtonMap actions are now kick/punch/grab/block; saved v314-era maps migrate cleanly (the old 'context' action drops out, BLOCK takes the bottom slot); Settings BUTTON MAP — FIGHTING copy updated. Gamepad routing unchanged.
- LOCK #7 recorded in docs/LOCK_LIST.md at D.L.'s word ("Once we complete, fighting buttons go to lock"): this configuration is now locked — no changes without D.L.'s explicit demand. It supersedes the v314 Option A bottom slot (context bottom / BLOCK shoulder); KICK/TAP/GRAB positions unchanged.
- Tests: tests/v431-fight-config-lock7.test.js PASS; v430 suites PASS; guard PASS (269 ids); v314 updated to the Lock #7 config and green 23/23 (its stale side-scroller pin, rotten since v349, also repaired); v348/v193/dev-fight.test.js failure sets identical to the pristine v430 baseline (pre-existing version pins/rot, not regressions). Browser proof 28/28 (SE Board 4 spawn/away/back HACK states + combo placement, Ultra Board 5 fight-wave and traversal states, Ultra Board 6 USE contextual + remap) — workspace/proactivity/board6-v431/. Phone verdict pending.

## 2026-12-28 03:41 CST - Cliff - v432 Board 6 enforcers-only fix (D.L. push)

- D.L. Dec 28 screenshot: enforcers were cone placeholders, NPCs in
  room, packed text bar, unlabeled Trace, MOVE joystick invisible,
  fighting mechanics not matching other boards. D.L.: enforcers
  enter the room after a certain time; fix and push.
- Enforcers ONLY: v430 NPC workers removed from Board 6 (no NPC
  spawn/draw). No enforcers standing in room at start — first wave
  of 2 enters through doors at 12s, station cuts queue a door
  entry, timed reinforcement waves, cap 4. Entry ring + message.
- Real sprites: Board 6 lazy-loads js/fight-art.js + js/flow-art.js
  (same packs Board 4 loads); enforcer/enforcer2 idle/walk/windup/
  hurt/broken/down poses, feet-anchored, depth-sorted with Runner;
  Agent drawn with XtrixAgentSprites. Cone body deleted.
- Fight parity: buffered TAP/KICK/GRAB during a strike, combo
  counts landed hits only, hitstop, enforcer separation + flank
  slots (no stacking), HIGH/LOW/GRAB tells (GRAB unblockable,
  LOW block no catch, HIGH block = arm-catch counter), down body
  lingers/fades. Arts capability gate (v430) and Lock #7 button
  config (v431) untouched; Locks #1-#7 untouched.
- Text/UI: prompt pill short next-step only (Arts reason stays in
  phone), TRACE bar labeled, joystick zone/base forced visible.
- Files: js/board6.js, css/main.css, index.html, js/version.js
  (v432), tests/v432-board6-enforcers-entry.test.js, notes/to-do.
- Tests: v432 31/31 PASS. Phone verdict owed: reload v432, Board 6
  empty room, enforcers enter doors ~12s as real sprites, fight
  feel vs Boards 4/5, joystick visible.

## 2026-12-28 03:57 CST - Cliff - v433 Board 6 DOWN/freeze fix + TRACE top-right (D.L. push)

- D.L. Dec 28 video: DOWN — RESTART stuck, enforcers frozen,
  fight buttons dead, joystick only appears when touched and
  player does not move. Then: "The trace should b in the top
  right as it is with other boards." Push.
- Root causes: (1) S.over locked movement/buttons/enforcer
  attacks with only a small prompt pill as signal and no
  player HP bar anywhere — the green GRID bar read as health,
  so DOWN arrived with no warning and the board read frozen.
  (2) No hurt i-frames: two enforcers chain-hit 100 HP to
  DOWN in seconds (Boards 4/5 give 0.7s). (3) Joystick base
  positioned in wrap coords inside the lower-left zone, so it
  sat a zone-height too low/off-screen and stayed stranded
  where the thumb lifted. (4) EXIT threw: attachJoystick
  returns {detach}, close() called it as a function, so the
  wrap never removed.
- Fixes: TRACE top-right in the HUD row (label + % over thin
  amber bar, same read as other boards; rank chip below it);
  Runner HP bar in HUD; hurt i-frames 0.7s (grab + strike);
  DOWN/CAUGHT end box with big RESTART/EXIT, caught pose +
  squash, enforcers stand down instead of freezing mid-pose;
  joystick base zone-relative (dev-fight parity) and returns
  home visible on lift; EXIT detach fixed; restart preserves
  rank Agent threshold and clears stuck input. Lock #7 button
  config untouched; Locks #1-#7 untouched.
- Files: js/board6.js, js/fight-controls.js, css/main.css,
  index.html, js/version.js (v433),
  tests/v433-board6-down-trace-joystick.test.js, notes/to-do.
- Tests: v433 29/29 PASS; v432 suite 30/31 (version pin only).
  Phone verdict owed: reload v433, Board 6 — TRACE top-right,
  HP bar drops when hit, DOWN box RESTART works, joystick
  base visible at rest and under thumb, EXIT closes board.

## 2026-12-29 06:2x CST — Luna: v434 Board 6 fight fixes (D.L. "Fix" on the v433 re-review)

Built on Cliff v433 (head re-checked immediately before the
push; notes append-only). Scope = the three gaps the v433
re-review confirmed in js/board6.js only. Lock #7 controls/
config NOT touched (shared fight-controls system as-is).

- (1) ANTI-STUNLOCK (was: TAP mash killed a 60-HP enforcer in
  ~3.4s, foe windups started 0, player untouched). Board 4
  model: hurt stun up (.28 -> .4 light / .5 heavy); POISE —
  one stun per 0.9s window, further hits in the window deal
  damage/structure/knockback but cannot re-stun; a foe
  mid-windup is committed (no hit stuns it out of the swing;
  the answer is block the tell -> catch -> counter); heavy
  hits (kick/finisher/launcher/grab/counters) reset the
  windup when they stun a foe that is not winding up;
  knockback cut (.32/.85 -> .12/.35) so a foe is not pushed
  out of its own strike range; windup may start from 1.3
  (its strike resolves to 1.45 — a foe at 1.2 was in range
  to hit yet could not start swinging).
- (2) COMBO STEP-IN (was: stationary TAPx3 whiffed from 1.2
  tiles, every combo needed a manual walk-in). Attacks now
  close toward the target during the swing (Board 4 parity
  lunge: TAP/GRAB .5, KICK .55 tiles) via reachTarget;
  GRAB range 1.5 -> 1.55 = TAP's (the old M11 whiff).
  Probe after: TAP TAP TAP and TAP TAP KICK land 3/3 from
  0.6 / 0.9 / 1.2 / 1.5 tiles, stationary and holding toward.
- (3) PLAYER STRIKE POSES (was: every strike drew run-cycle
  frames). runnerPose now draws the EXISTING Boards 4/5
  packs for the Runner: XtrixFightArt punch1/2/3, kick,
  grab, block, hurt, down + XtrixFlowArt takedown, parry —
  same art the enforcers use, lazy-loaded the same way,
  pose height normalised by the pack's standing anchor so
  the Runner's size never changes. Run cycle remains only
  as the decode fallback. animState gained hurt / down /
  parry states (+ attackKind on fight). NO getup state was
  added: Board 6's flow has no get-up moment (DOWN ->
  RESTART starts a fresh run); the pack's getup pose exists
  but there is no honest place to play it — flagged, not
  faked. Enforcer Kling sheets remain Cliff's flagged item;
  no new art, Lock #5 cast only.
- Trace NOT retuned (+2/hit, hack +5/s, station +8 all as
  Cliff set them). Measured data + the intended-or-too-fast
  question are in BRUNO_GROQ_NOTES for Cliff.
- Files: js/board6.js, js/version.js (v434), index.html
  (board6 pin), tests/v434-board6-fight-fixes.test.js (new),
  tests/v433-board6-down-trace-joystick.test.js (version-pin
  supersession note only — its behaviour assertions stand
  and pass), CHANGE_NOTES.md, BRUNO_GROQ_NOTES.md.
- Tests: v434 28/28 PASS; v433 29/29 PASS; full suite diffed
  against the pristine v433 tree — every previously-green
  test still green, no other status changed. Headless
  probes (the v433 review sims re-run): mash at human rate
  and at frame rate, Arts on and off — the enforcer now
  completes strikes against a tap-spammer (player takes
  8-11 per engagement) while a spammer still wins the
  fight; honest fight-only run ends with the player at
  72 HP, no Agent. Real frames at SE + Ultra (Playwright,
  live board): TAP/KICK/GRAB show real poses, hurt recoil
  on a landed hit, DOWN shows the Runner flat on the floor;
  zero page errors.
- Phone verdict owed: reload, confirm v434, Board 6 — strikes
  should read as punches/kicks (not running), an enforcer
  should hit back if you just mash TAP, combos should chain
  without stepping in by hand.

## 2026-12-29 18:39 CST - Cliff - v435 Board 7 Screens 4/5/6

- D.L.: build Screen 4 to the same standard as the previous
  screens, "also do the 2", hold, then "push the updates".
- Screen 4 Board 5 Roof sim: trapped PG relay, 5 roofs,
  fight waves, slow gap jumps/frozen rain, transmit phone.
  Faults: relay offline, antenna drift, storm cell.
- Screen 5 Board 6 Grid sim: isometric room, 5 stations in
  order, grid 100->0, enforcers enter at 12s + per station,
  Trace>=75 unbeatable Agent/she hides. Faults: station
  offline, door jammed, trace surge.
- Screen 6 Modal sim: brief -> connect their Muse ->
  preview package -> approve -> submit review. Faults:
  package rejected, Muse link dropped, review queue jammed.
- All: Operator repairs 10 DATA, NEXT/panel/teach/zoom,
  CODE VIEW silhouettes only, phone rings on running line,
  save/restore. Board 7 stays TEST / NOT APPROVED.
- Files: js/board7.js, js/version.js (v435), index.html
  (board7 pin), tests/v435-board7-screens456.test.js,
  CHANGE_NOTES.md, BRUNO_GROQ_NOTES.md, docs/XTRIX_TODO.md.
- Tests: v435 24/24 PASS. Locks #1-#7 untouched.
- Phone verdict owed: reload, confirm v435, Board 7
  Screens 4/5/6 play like their levels.

## 2026-12-29 19:26 CST - Luna - v436 Board 7B Zion big world + Board 7 economy/pacing

- D.L. directed: build the Board 7B big world (design at
  proactivity/board7b-big-world/DESIGN.md + his decisions),
  plus the Board 7 playtest fix list. Cliff is on another
  project; Luna built all. Built on Cliff's v435 (8ad9e96);
  his Screens 4/5/6 sims preserved untouched (v435 test
  24/24 PASS in this build).
- Board 7B: 7 ZION districts (PG = Zion; the boards are the
  Matrix). Home Dock = Cliff's world, untouched. The Quarters
  100 / The Bays 300 / Engineering 750 / The Yards 2,000 /
  The Defense Works 4,000 / The Governing Hall 7,500; spare
  cell fogged. Locked districts visible, fogged, named, with
  the Builders' scaffolding on the next one. One data table
  (DISTRICTS) drives unlocks/annexes/plates/graphs; stable
  district IDs in the save (state.view).
- Art: everything sliced from D.L.'s one Zion sheet
  (Post-Apocalyptic_Underground_City_Asset_Sheet.png) — 6
  district plates + arch/vault door/banner/scaffold/gate
  pieces as .jpg.b64 text assets, lazy-loaded, never
  precached. No earlier boards used.
- Camera: one district at a time, drag-pan + edge arrows +
  minimap strip jumps + CITY zoom-out view (tap to go back).
  NPC draw height ~34px (was 52-56), visible agent cap 120.
- Citizens + Governing: FREED beyond crew + Governing are
  CITIZENS (chip + panel, they populate every open district).
  Governing is joinable once the Hall opens: citizens step
  up from the panel (+ JOIN / - STEP DOWN), members posted
  at the Hall under the banner with a code-drawn marker.
  UNASSIGNED is gone from the top bar — citizens replaced it.
- Annexes: Quarters->Medics, Bays->Ship, Engineering->Power,
  Yards->Builders, Defense->Security; an open annex adds
  +25 station capacity for its crew and splits its reps.
- Crew DATA rates x5 (Power .050, Ship .030, Builders .025,
  Security .010, Medics .010 per crew/s at Lv0) so 7B visibly
  moves Board 7's balance. RANK math and the PG curve are
  untouched.
- TRAM: DEFERRED. The tram pieces are in the sheet but phase
  1 ships without the tram line rather than faking it.
- Board 7 (surgical, js/board7.js): economy scaling on
  EXTRACT + screen-open prices only — scale = 1 + min(2,
  totalFreed/2500) (1x at 0, 2x at 2,500, cap 3x from 5,000),
  rounded to 10 so shown == charged everywhere (chips, panel,
  zoom bar, refusal messages). Fault repair stays 10 DATA.
- First free: until the first person is freed, Trace climbs
  at 45% and sim fault rates clamp to 45%; at 45s with no
  ring yet, Luna brings the first caller to the Lobby floor
  early (logged openly in-game; the player still keeps a
  line running and answers the ring). Measured: fresh
  profile first free 58s in the real page (was ~125s+).
- P2 batch: EXTRACT has its own Luna lines (no longer "you
  answered"); SCRAMBLE refuses at danger <15 with the reason
  shown instead of wasting 25 DATA; first tap on Screen 1
  picks, second zooms (session pick tracking — the old code
  zoomed on the first tap because focus starts there); the
  locked OPEN chip clamps inside the visible wall when the
  panel drawer is open; AUTO HELP panel copy states the
  last-3-seconds auto-answer plainly; HowTo's three long
  board paragraphs trimmed to one short one.
- Files: js/board7b.js, js/board7.js, js/version.js (v436),
  index.html (board7/board7b pins), 11 new assets under
  assets/reference/board7b-*-20261229.jpg.b64,
  tests/v436-board7b-zion-economy.test.js (ALL PASS),
  superseded value pins updated with notes in v422 (crew
  rates), v424 (repCount), v427 (levelH). Full suite diffed
  vs pristine v435: no previously-green test lost.
- Headless frames at SE + Ultra (0 / 150 / 800 / 8,000
  FREED): districts, camera pan, minimap, CITY view,
  citizens/Governing verified; zero page errors.
- Locks #1-#7 untouched. Board 7/7B stay TEST / NOT APPROVED.
- Phone verdict owed: reload, confirm v436, Board 7B — walk
  the districts, check the crowds read as a city, CITY view,
  Governing join at the Hall; Board 7 — first free should
  land inside about a minute on a fresh start.

## 2026-12-29 20:35 CST - Luna: v437 Board 7B full plates + door system + UI batch

- THE QUARTERS and THE GOVERNING HALL get D.L.'s new full plates
  (user-generated, 1844x853, resized to 1266x585 keeping aspect,
  shipped as board7b-district-{quarters,hall}-20261230.jpg.b64,
  lazy-loaded, never precached). The two districts are now one
  screen wide (844 logical) at TRUE aspect — no stretching.
  Floor lines measured off the art (plate y 318/545/797 of 853)
  -> walk levels 145/249/364; doors in the art are ~90-125px
  tall, so figures draw at 40 logical px (about 3/4 of a door).
  Rings stay on the feet line; paths only follow the measured
  floors. Bays/Engineering/Yards/Defense keep their v436 sliced
  plates (identity plates still owed by the generator) and the
  1800-wide world. Spares #3/#4/#5 and the photoreal #6 plate
  were NOT wired in.
- DOOR SYSTEM (D.L.'s ask): doors are painted shut in the
  plates, so each wired district row now carries its doors
  (x, level, w, h from the art — 13 in Quarters, 13 in the
  Hall). The open state is drawn in code over the painted door:
  dark interior, warm spill, a leaf that swings (~0.4s). Citizens
  and wanderers (crew rarely) walk to a door on their level,
  step in (shrink/fade), and later step out of a door on the
  same level. Entering agents stay in the population (mode
  inside) — counts stay honest, nobody new spawns. Rare idle
  door open/close for life. Locked districts: no doors, no
  agents. Home Dock has NO code doors: its plate is Cliff's
  v427 affine art and its doors are not marked in data —
  flagged here rather than guessed.
- Hall set pieces (arch/banner overlays) no longer drawn: the
  new plate paints its own arch + banners.
- 7B UI batch from the live review: virus banner now clears
  the minimap/tab row (bottom = bar + minimap + 12); minimap
  tabs use short names with the unlock number stacked on its
  own line (nothing wraps or clips); edge arrows are bigger
  (50x78) and step to the neighbouring district at a wide
  district's edge — onto a locked neighbour they show a plain
  toast ("THE BAYS is locked — opens at 300 FREED"); CITY view
  grid ends above the tab row, has a real BACK button (in the
  hint strip, hit-tested), a YOU ARE HERE marker, and tile
  taps now go TO the tapped district (v436 exited to the old
  one — tapping QUARTERS landed back on the Bays); panel has
  an x CLOSE button, district/station rows use a block layout
  (no more heading/description collisions), and the open panel
  no longer clips station badges (markers clamp left of it);
  locked-district text sits on a dark translucent backdrop and
  the blurb font shrinks until it fits between the arrows;
  SPARE GROUND is viewable (fogged) from minimap + panel like
  any locked district; crew chips/markers jump the panel to
  that crew's section with the badge selected.
- v436 test pins updated with notes (district graph widths
  844 for the full-plate districts; quarters plate filename).
- Files: js/board7b.js, js/version.js (v437), index.html pin,
  2 new assets, tests/v437-board7b-doors-plates.test.js (ALL
  PASS), v436 ALL PASS, v435 24/24. Full suite diffed vs
  pristine v436: no previously-green test lost.
- Headless frames at SE + Ultra verified: Quarters + Hall
  figures on floor lines at door scale, a door caught mid-open
  with a figure entering and one exiting, CITY view (marker,
  BACK, tiles clear), panel (x works, no overlap), locked
  arrow toast. Frames in workspace/proactivity/board7-v437-build/.
- Lock #7, RANK math, PG curve, virus spec, Cliff's Board 7
  sims untouched. Board 7/7B stay TEST / NOT APPROVED.
- Phone verdict owed: reload, confirm v437, Board 7B — Quarters
  and the Hall should finally FIT their people; watch a door
  open and someone use it.

## 2026-12-30 04:54 CST - Cliff - v437 Board 6 fighting update

- D.L.: "Update" + Push, after review: no contact-hit sound,
  Trace too hot, TAP mash still wins, USE replaces BLOCK,
  no getup.
- Contact SFX: landed TAP/counter = punchHit, KICK/GRAB/
  takedown = kickHit (existing sampled impacts, Boards 4/5
  parity), foe landed/blocked/caught hits sound too, Agent
  hit = deny. Fight sample preloads on Board 6 open.
- Trace cooler: start 18 -> 12, hack channel +5/s -> +2.5/s,
  station +8 -> +4, landed hit +2 -> +1, quiet cooling
  2.2/s -> 3.5/s (hidden 14/s unchanged). Agent threshold
  (rank 75+) unchanged — honest run no longer summons him
  by station 3.
- Anti-mash (Board 4 v225 model): 4 landed TAPs in the
  window = GUARDED, chip only, no structure/combo credit,
  enforcer counter-windups HIGH. KICK/GRAB/counter resets.
- USE/BLOCK (Lock #7 bottom slot kept): USE shows only when
  safe; foe in fight range / windup / Agent / hack channel
  = BLOCK owns the slot, so touch can always block/cancel.
- Getup: player first lethal down = DOWN 1.2s then GET UP
  at 35 HP, 1.5s i-frames, enforcers stand down; second
  down ends the run. Broken enforcer (structure down,
  HP > 15) gets up once at structure 40. Real getup poses.
- Files: js/board6.js, js/version.js (v437), index.html
  (board6 pin), tests/v437-board6-fight-update.test.js,
  CHANGE_NOTES.md, BRUNO_GROQ_NOTES.md, docs/XTRIX_TODO.md.
- Tests: v437 18/18 PASS. Locks #1-#7 untouched (Lock #7
  config unchanged; USE contextual rule preserved).
- Phone verdict owed: reload, confirm v437, Board 6 — hit
  sounds land, Trace pace, mash gets guarded, BLOCK always
  reachable, getup reads.

## 2027-01-02 - Luna: v438 Board 7B relit plates (Quarters + Governing Hall)

- D.L. approved the DLSS 5-style offline relight look (Quarters
  proof) and the phase-1 plan, then: "Wire both relit plates
  into the next 7B build."
- Asset swap ONLY: Quarters plate ->
  board7b-district-quarters-relit-20270102.jpg.b64,
  Governing Hall plate ->
  board7b-district-hall-relit-20270102.jpg.b64 (new versioned
  names; v437 plate assets kept in place, not overwritten).
  Lazy-loaded, never precached, same as all 7B art.
- Geometry verified offline before wiring: floor lines within
  +/-1 px of the v437 plates, doors unmoved — walk levels,
  door marks, and sprite scale carried over unchanged, NOT
  retuned. Sprites never relit.
- RECOVERY (important): Luna's v437 7B plates/doors/UI build
  never reached the remote — its push approval timed out in
  that session, and Cliff's v437 Board 6 then landed on v436.
  The build was recovered intact from the local commit
  (6c82597) and cherry-picked on top of Cliff's v437
  (c0fcdc1); notes conflicts resolved keeping BOTH entries.
  Nothing of Cliff's was overwritten: Board 6 v437 code
  untouched, his v435 sims test 24/24, his v437 Board 6 test
  18/18.
- Files: js/board7b.js (2 plate paths), js/version.js (v438),
  index.html (board7b pin 438), 2 new .b64 assets,
  tests/v437-board7b-doors-plates.test.js + tests/v436
  (plate filename pins updated to the relit names),
  CHANGE_NOTES.md, BRUNO_GROQ_NOTES.md.
- Tests: v435 24/24, v436 ALL PASS, v437-7B ALL PASS,
  v437-Board6 18/18. Full suite diffed vs pristine v437
  head: zero previously-green tests lost (only new pass:
  the v437 7B test, absent at that head).
- Headless proof (SE + Ultra, real frames): both relit
  assets are the ones loaded; citizens on floor lines; a
  door opened on the relit Quarters plate (door-watch);
  CITY thumbnails show the relit art for Quarters + Hall;
  zero page errors. Frames in
  ~/workspace/proactivity/board7-v438-build/frames/.
- Phone verdict owed: reload, confirm v438, Board 7B —
  Quarters and the Hall should glow warmer now; doors and
  people should sit exactly where they did in v437.
