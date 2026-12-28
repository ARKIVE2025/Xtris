# XTRIX LOCK LIST

Created 2026-12-20 at D.L.'s direction: "I like how the agent and the NPCs
reaction currently is on board 1. We need to create a lock list. Meaning
these things cannot be changed unless specifically demanded."

## Rules

- **Locked items cannot be changed, tuned, or refactored in behavior**
  unless D.L. specifically demands that item. A general fix, cleanup,
  balance pass, or "improvement" does not unlock anything.
- **Builders (Cliff and Luna) check this list before every change.**
  If a planned change touches a locked item, stop and get D.L.'s
  specific demand for that item first.
- **Bugfix exception:** a fix that preserves the locked behavior
  exactly is allowed, but it must prove it — run the locked item's
  tests (named in the entry) and report them passing. If the fix
  would change the feel, timing, speeds, or reactions, it is not a
  preserving bugfix; it needs D.L.'s demand.
- **Adding or removing a lock only on D.L.'s say-so, dated.** Record
  the date, version, and D.L.'s words in the entry. Nobody else can
  lock or unlock.
- When D.L. demands a change to a locked item, update the entry in
  the same push: new version/date and the new exact behavior.

## Locked items

| # | Locked item | Board | Locked at version + date | Exact behavior | Unlock only by |
|---|---|---|---|---|---|
| 1 | Agent + NPC reactions | Board 1 (shared engine: also Board 3 + illusion) | v245, 2026-12-20 (built on v244) | NPCs are unique people, no duplicates, no lockstep: same-lane separation 36px, phase/speed desynced by slot, varied pace, unique worker ids. NPCs pass props freely in front (props sit below the long green line, NPC lane in front) — no blocking, turning, snapping, or sticking at server/printer/door/desk/terminals/phone/elevator (v244). NPCs in a moving transformed Agent's path scatter: depth sidestep (yOff ±12) + flee burst 230 for 0.75s, then resume their patrol target. Separation never pushes NPCs ahead of a transformed Agent; the Agent passes beside them, never sticks to or surfs NPCs. Speeds: Agent chase 297, hunted 216, player sprint cap 296. Tests: `tests/v244-npc-pass-props.test.js` 13/13, `tests/v245-agent-scatter.test.js` 12/12. | D.L. specifically demanding a change to Board 1 Agent/NPC reactions |
| 2 | Agents walk through the ends, nothing blocks them | Boards 1 + 3 + illusion (shared engine) | v255, 2026-12-20 | D.L.: "Agents walk through the ends of each side. They are not blocked by anything." An Agent (host or transformed, either Agent on Board 3) walks through the left and right ends of the floor: no floor-end clamp on the Agent in any state (patrol, bypass, seek/check, chase, host drift), patrol/bypass/check targets may sit past the end, and props, doors, NPCs, and edges never block, turn, snap, or stick him. He only regenerates in someone far after walking off (past -80 / world+80). Ordinary NPCs on Board 3 still stay on the floor (peopleOnFloor) — that clamp is for them only, never the Agent. Tests: `tests/v255-hide-exit-lock2.test.js` (patrol + bypass through both ends, no Agent clamp in engine). | D.L. specifically demanding a change to Agents walking through the ends / being blocked |
| 3 | Same ground line on side-scrolling boards | Boards 1 + 3 + illusion + any future 2D side-scroller / horizontal-movement board (player can only go right or left) | v307, 2026-12-22 | D.L. Dec 22, 2026: NPCs are not walking on the same line as the player — add lock. On every side-scrolling board where the player can only go right or left, NPCs, secret hosts, and transformed Agents must walk the SAME ground line as the player, feet planted on the floor line. Lane/depth may read only as subtle scale (back lane 95%) and alpha (0.78) — lane depth can never raise, lower, or float feet off the player's ground line (no back-lane feet offset, no Agent laneY feet offset). Temporary Lock #1 scatter/separation depth sidestep (yOff) is the only brief exception and must settle back onto the ground line. Tests: `tests/v307-ground-line.test.js` 12/12 (player vs NPC both lanes vs Agent feet, Boards 1/3/illusion). | D.L. specifically demanding a change to the same-ground-line rule |
| 4 | Board 6 visual style — isometric top-down builder room | Board 6 (future) | Design lock, 2026-12-25 (on v354; docs only, no version bump) | D.L. Dec 25, 2026, on the NASA CubeSat Builder screenshot: "Board 6 idea and style" / "I'm not sure if the goals yet but I do want this style. Lock it in." Board 6 is built in isometric top-down 2.5D builder-room style: the room seen from above at an angle, workstations/props laid out around a readable floor, character moving within the room between stations. Style reference only — no NASA/CubeSat assets, names, or content copied. GOAL DECIDED by D.L. Dec 25 2026 (v357): cut power from the System / shut down their power grid, PG rerouted clear and stays lit. Next rooms beyond the locked doors are not decided/built. This lock covers style/layout. | D.L. specifically demanding a change to the Board 6 isometric builder-room style |

| 5 | Existing Runner characters — identity + look | All boards, sprites, art, isometric versions | Design lock, 2026-12-25 (on v356; docs only, no version bump) | D.L. Dec 25, 2026, on generated sprite sheets: "These are new characters" / "Lock our existing characters as well." The existing male and female Runners are the only Runner identities: male coat Runner (short hair, beard, black leather long coat, red lining, armored pants/boots) and female coat Runner (curly ponytail, same coat/outfit), same painted style/proportions as already in the game. No new characters, faces, hairstyles, outfits, or substitute Runners in sprites, boards, portraits, marketing, or generated art. Isometric / Board 6 versions must be the same two people in the same look, only the camera/pose/animation changes. Generated sheets that invent new Runner faces/characters are rejected and must not be integrated. | D.L. specifically demanding a change to the existing Runner characters' identity or look |

| 6 | Forced latest update | Whole game / entry | v366, 2026-12-25 | D.L.: "Build forced latest update" / "Lock this feature." Every load checks the live version (cache-bypassed) before the splash/intro; a newer build clears old game caches only (saves/auth untouched) and reloads once (session guard, no loop). Found mid-play it shows UPDATE READY; ONE tap anywhere starts the update immediately with visible staged progress (v396, D.L. explicit demand replacing the v383 two-tap arm; mid-board warning rides in the progress state, run may restart, saves/auth kept); a failed update shows UPDATE FAILED — TAP TO RETRY; SW code fetch is cache:'no-store' so the reload cannot be answered the old build from HTTP cache (v396 takeover fix) — automatic update never interrupts mid-game/intro. Offline/timeout plays the cached build. Tests: `tests/v366-forced-update.test.js`, `tests/v396-update-onetap.test.js` (v376/v383 tap assertions superseded by v396 at D.L.'s demand). | D.L. specifically demanding a change to the forced latest update |
| 7 | Fighting button configuration — one shared system on all fighting boards | Boards 4/5/6 + DEV arena (every fighting board from Board 4 on) | v431, 2026-12-27 | ONE shared fighting control system on every fighting board: Boards 4/5/arena run js/dev-fight.js; Board 6 runs js/fight-controls.js — the same surface, the same BUTTON MAP — FIGHTING remap (XtrixFightButtonMap.apply), the same XtrixGamepad routing. No board-specific fighting buttons, no forked copies that can drift. Diamond: KICK top, TAP left (the combo strike; internal action id 'punch'), GRAB right (reads TAKEDOWN over a BROKEN foe), BLOCK bottom (hold) — BLOCK sits low with the diamond, never as a high shoulder pill. Context actions are overlays in the bottom slot, shown only while needed: HACK on Board 4 only while a terminal is in range (never sitting greyed in the diamond), JUMP on Board 5 during traversal, BURST in the arena when the meter can pay, USE on Board 6 while a station/door is in range. SCRAMBLE (Board 4) and WIRE FU (arena) stay shoulder pills. The combo prompt pill sits top-center, out of the fight area. A remap made on any fighting board is the same remap on every fighting board. D.L.'s words, 2026-12-27: "For fighting boards, we should not be creating new button controls. Same system for all fighting boards which start at board 4." / "Hack shows up when hacking is needed" / "Once we complete, fighting buttons go to lock." Tests: `tests/v431-fight-config-lock7.test.js`. | D.L. specifically demanding a change to the fighting button configuration |

## Board 7 design-match rule (2026-12-26, v401)

D.L.: "Lets ensure all boards created in board 7 match it's
previous design unless otherwise specified." Every Board 7 monitor
must match its represented board's previous design — layout, props,
cast, objective and opening read — unless D.L. specifies otherwise.
Specified exception: CODE VIEW shows silhouettes only, no actual
players and no game buttons. Board 2 has no monitor (player is on
the ship). Audit before adding/changing a Board 7 screen.

## Dated exception — Trace-scaled Agent count (v353, 2026-12-25)

D.L. specifically demanded: "Add Trace-scaled Agents" (after
asking whether higher Trace brings more Agents; it did not).
Lock #1 exception for COUNT only — reactions, scatter,
pass-props, ground line, and speeds (chase 297 / hunted 216 /
sprint cap 296) stay locked unchanged. New exact behavior:
Board 1 base 1 Agent, +1 at Trace 50, +1 at Trace 75, cap 3;
Board 3 base 2, +1 at Trace 75, cap 3. Extras spawn far
(>520px) with the 1.1s glitch tell and release back to an
ordinary person when Trace drops 5 under their threshold
(never mid-trap/bypass). Decoy/hide/pass-by apply per Agent.
Tests: `tests/v353-trace-agents.test.js` 31/31.

## Lock #4 — Board 6 style (2026-12-25)

D.L. sent the NASA CubeSat Builder screenshot as the Board 6
idea/style reference and said: "I'm not sure if the goals yet
but I do want this style. Lock it in."

- Locked: isometric top-down 2.5D builder room — angled
  overhead view, stations/props around a readable floor,
  character moving within the room.
- Reference only: no NASA/CubeSat assets, names, or content.
- Goal decided by D.L. Dec 25 (v357): cut power from the
  System / shut down their power grid. Next rooms not
  decided/built — doors stay locked until D.L. directs.
- Docs only on v354; no code, no version bump.

## Lock #5 — Existing Runner characters (2026-12-25)

D.L. reviewed generated isometric sprite sheets and said:
"These are new characters" / "Lock our existing characters
as well."

- Locked: the existing male and female Runner identity/look
  already in the game — male coat Runner (short hair, beard,
  black leather long coat, red lining, armored pants/boots);
  female coat Runner (curly ponytail, same coat/outfit); same
  painted style/proportions.
- No new characters/faces/hairstyles/outfits or substitute
  Runners in any sprite, board, portrait, marketing, or
  generated art.
- Isometric / Board 6 versions must match the existing two
  Runners; only camera angle, pose, and animation may change.
- The Dec 25 generated new-character Runner sheets are
  REJECTED — do not integrate them.
- Docs only on v356; no code, no version bump.

## Lock #6 — Forced latest update (2026-12-25)

D.L. asked how every player gets the latest updates, picked
"Build forced latest update", then: "Lock this feature."

- Locked: on load, before splash/intro, the game checks the
  live `js/version.js` bypassing cache (SW network-only for
  the check). Newer build: old `jack-in-*` game caches cleared
  (localStorage saves/auth never touched), one guarded reload
  into the latest build. No reload loop (session guard).
- Found during play: UPDATE READY banner; applies at the
  title / on return from a board. Automatic update never
  mid-game, never during the intro video (v336 preserved).
- One-tap update (v396, D.L. explicit demand, replacing the
  v383 two-tap arm): ONE tap on UPDATE READY anywhere — title,
  intro, or mid-board — starts the update immediately. Visible
  staged progress from the first tap (UPDATING… CHECKING →
  DOWNLOADING NEW BUILD → CLEARING OLD CACHES → RELOADING);
  mid-board, the warning "this run may restart, saves kept"
  rides in the progress state instead of blocking on a second
  tap. Extra taps while updating are absorbed. A failed update
  shows UPDATE FAILED — TAP TO RETRY; never silent. After the
  reload, UPDATE COMPLETE ✓ shows the landed version.
- Readiness gate (v397): the tap finishes only on proof the
  new service worker is live — a non-baseline worker reaching
  activated, or the registration's active worker changing with
  the live cache present. A present cache alone no longer
  finishes an update (intermittent first-tap reload into the
  old build, reproduced v394→v395); the UPDATING… progress
  state stays visible while it waits, and the hard timeout
  fails loud (TAP TO RETRY) instead of reloading blind.
- Takeover root-cause fix (v396): the service worker's
  network-first fetch for code/pages uses cache:'no-store'.
  Pages serves js with max-age=600 under a fixed ?v= query, so
  a default-mode fetch answered the update reload with the OLD
  version.js from HTTP cache — the tap reloaded to the old
  build with the prompt still up (reproduced on v394→v395).
- Offline or check timeout: cached build plays; recheck on
  interval / tab visible / back online.
- Caveat: players on a pre-Lock-#6 build may need one manual
  reload to receive v366; every build after that self-updates.
- No removal or weakening without D.L. specifically demanding
  a change to Lock #6. Tests: tests/v366-forced-update.test.js.

## Lock #7 — Fighting button configuration (2026-12-27)

D.L. directed the fighting-config fix on his Board 4
screenshot (Cliff's note c4924d9), clarified "Hack shows up
when hacking is needed" / "It is on board 4", and then:
"Once we complete, fighting buttons go to lock."

- Locked: ONE shared fighting control system on every
  fighting board from Board 4 on — Boards 4/5/arena
  (js/dev-fight.js) and Board 6 (js/fight-controls.js) present
  the same surface, use the same BUTTON MAP — FIGHTING remap
  (XtrixFightButtonMap.apply in js/button-map.js) and the
  same XtrixGamepad routing. No board-specific fighting
  buttons and no forked control copies that can drift.
- Diamond: KICK top, TAP left (the combo strike; internal
  action id 'punch'), GRAB right (reads TAKEDOWN over a
  BROKEN foe), BLOCK bottom (hold). BLOCK sits low with the
  diamond — it is never a high shoulder pill again.
- Context actions are overlays in the bottom slot, shown
  only while needed: HACK (Board 4) only while a terminal is
  in range — it never sits greyed in the diamond; JUMP
  (Board 5) during traversal; BURST (arena) when the meter
  can pay; USE (Board 6) while a station/door is in range.
  Context actions are not remap actions.
- SCRAMBLE (Board 4) and WIRE FU (arena) stay shoulder
  pills. The combo prompt pill sits top-center, out of the
  fight area, on every fighting board.
- A remap made on any fighting board is the same remap on
  all of them. Saved v314-era maps migrate: the old 'context'
  action drops out and BLOCK takes the bottom slot.
- Built in v431 at D.L.'s direction, superseding the v314
  Option A bottom slot (context bottom / BLOCK shoulder).
  The v314 positions for KICK/TAP/GRAB are unchanged.
- No change to this configuration without D.L. specifically
  demanding it. Tests:
  tests/v431-fight-config-lock7.test.js.
