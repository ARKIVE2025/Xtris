# XTRIX Change Notes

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

## 2026-12-13 09:42 CST - Cliff - XTRIX (ARKIVE2025/Xtris)

- CAPABILITY white room (D.L.: "more cinematic and nostalgic than the rest. The white screen. The player in the middle... like AR to demonstrate the upgrade. Review, to ensure no overwriting"). Built on Bruno's f0d654a (v46 Capability + backend deploy note), head rechecked before push; Board 1 game.js, Files/Terminal/Code, hub flow and the Act gate untouched.
- Scene: pure white room, selected male/female Runner sprite in the middle with a soft shadow, horizon ring, slow scan line, subtle film grain. Three tap-advance Operator lines ("White room. Just you.") with SKIP, then the same six steps with AR holograms: HIDE (door + Agent who walks past; bypass 4s+, Trace -35, exit grace 2.8s), CODE VISION (DATA/TERMINAL/BLIND SPOT/CAM/ESCAPE nodes, red host, about 4s, Trace +1.5/s, item never marked), THROW (floor 1 locked / level 2 gates, 2 decoys a floor, thrown the way you face), NOISE (dotted trajectory, rings, he turns to the sound), TRAP (nearest door, 3s), then YOUR TURN — tap a side of the white and the puck flies that way, he goes to the noise and ends behind the door, SKIP DEMO included. Numbers read from live game.js, none invented; the holograms show the intended rules and this pass changed no Board 1 logic (known decoy sight/teleport and capture-penalty bugs still open, separate pass).
- Old SIGNAL PAGE stage, CSS and page-creation removed. Same save KEY (xtrix-board2-v1) and same 'build' completion id; a signal saved by an older build is kept, not deleted. Same .b2-top, so EXIT stays clear of settings/music; portrait, short-landscape and prefers-reduced-motion layouts (reduced motion throws straight to the result).
- Service worker `jack-in-v47`, version display v47, board2 css/js v47. Files: `js/board2.js`, `css/board2.css`, `index.html`, `sw.js`, `tests/board2.test.js`, `tests/capability.test.js`, `CHANGE_NOTES.md`.
- Tests: capability 26/26 (fake-DOM playthrough: male tap-throw, female reduced-motion, old save, other stages), board2 81/81, agent-camp 34/34, comic 16/16, freed 60/60, lobby 25/25, overlap 26/26, props 32/32, syntax clean.
- Next: D.L. phone playtest — does the white read cinematic, is the Runner big enough in landscape, do the AR panels cover the Agent hologram, does the tap throw feel right?
