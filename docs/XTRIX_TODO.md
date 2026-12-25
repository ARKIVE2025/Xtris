# XTRIX To-Do — Dec 24, 2026

Shared Cliff + Luna list. Check `docs/LOCK_LIST.md` before every change.
Locks #1/#2/#3/#4/#5 cannot change unless D.L. specifically demands that item.

## Unfinished — phone verdicts owed (D.L.)

- [ ] v358 Board 6 sprites + player + layout: prop sprites,
  existing Runner scale/feet/walk, layout vs concept, walk
  all 5 stations in order (grid 100->0), 3 doors, fight
  buttons, no NPCs/minimap, both Runners (work done,
  removed from unfinished)

- [ ] v354 Board 3 jack-in straight to gameplay (no floor
  select, current floor) + Operator runner report serious/
  concise, skip rides on (work done, removed from unfinished)

- [ ] v353 Trace-scaled Agents: Board 1 second Agent past
  Trace 50, third past 75, extras gone when Trace drops;
  Board 3 third at 75 (work done, removed from unfinished)

- [ ] v352 Board 3 controller label reads Move only in
  Settings, version v352 (work done, removed from unfinished)

- [ ] v351 Board 1 HIDE one tap: run to door, tap HIDE once
  while holding MOVE, stays hidden; release + MOVE to exit
  (work done, removed from unfinished)

- [ ] v350 Board 1 Level 2 hack 4 terminals: objective reads
  HACK 4, counter x/4, elevator shut at 3 / opens at 4,
  both Runners (work done, removed from unfinished)
- [ ] v349 Board 1 controller default (D.L. screenshot):
  LT/LB Code Vision, RT Dash, RB/B Trace scrambler, Y Hide,
  X Run, A Search / hack in Settings + gameplay, remap moves
  touch + pad together (work done, removed from unfinished)
- [ ] v348 combo controls: combo prompt read, TAP TAP TAP /
  TAP TAP KICK, direction aim left/right, block + grab counter
  both sides, bigger buttons — arena/Board 4/Board 5, both
  Runners (work done, removed from unfinished)
- [ ] Wire Fu v345 animation: flip spin, hang sway/bob, dive
  extension, landing squash, no baton, text clear — arena,
  both Runners (v338 clarity work done, removed)
- [ ] Board 5 v340-v342: rain freeze, code edges, slow
  edge-to-edge jump, dense code rain, zoom only 3rd jump
- [ ] Board 5 v347: story read (carry PG signal to phone),
  Level 2 wider gaps normal jumps only (Wire Fu jumping
  removed v347), both Runners
- [ ] Current build on phone: intro video full play (first visit /
  incognito), hexagon line-to-phone logo, version display correct
- [ ] Controller remap translates to gameplay: labels move, buttons
  active, pad + touch diamond in sync
- [ ] Arm-catch + auto-counter both Runners; takedown scale parity
- [ ] v309 Program 05 POWER readable/spaced, numbers flow
- [ ] v308 Board 3 decoy pull/release/hunt, no run-through
- [ ] v307 NPC feet ground line Board 3
- [ ] v300-306 phone UI, Freed gate, Meridian score, guest public
  list, Board 3 parity
- [ ] Older: Board 5 jump/props, fight tells, NPC sticking/clones,
  Modal, Xtrix OS

## Unfinished — backend deploys / Admin / Modal (Dec 24)

- [ ] REDEPLOY both backends after v344 firearms (D.L., Cloud
  Shell, never bare, never --force):
  `firebase deploy --only functions:xtrixFreed --project modals-270fa`
  `firebase deploy --only functions:xtrixOperator --project modals-270fa`
  Until then live RAG still refuses firearms and the server
  strips `mechanics` on Modal submit. Remove this item once
  deployed + verified (D.L. rule: done work leaves the list).
- [ ] Verify in Admin after redeploy: Ask Luna firearms answer
  says yes with guardrails; Modal MECHANICS firearm package
  submits with mechanics intact; Admin preview shows tracers,
  ammo/reload, AGENT UNHARMED
- [ ] Admin stats verify (v332-v335, backend deployed per Cliff
  to-do cleanup): combined report populates (logins, active,
  scores, levels completed, highest board, public/guest),
  individual player rows populate, VERSION badge correct,
  pending approvals/suggestions highlighted amber + first
- [ ] Modal verify (v337-v344): Package v1 builder/import/export,
  Muse invite in developer flow, backend submission queue,
  Admin playable preview + approve/needs-changes/reject,
  Ask Luna RAG answers, v343 layout on SE + S25 Ultra
- [ ] Firearms phone verdict v344: MECHANICS controls, LOOP
  firing/ammo/reload, both phones; developer boards only,
  core Boards 1-5 + Locks #1/#2/#3 unchanged, Agent
  unkillable, civilian NPCs never targets

## Unfinished — Luna handoffs

- [ ] Luna: Board 6 inspection (D.L. Dec 25, v358 screenshot):
  independently inspect vs concept, write error list + fix
  plan in BRUNO_GROQ_NOTES.md (details there: Lock #4
  isometric, Lock #5 existing Runners, cut-the-grid goal,
  5-station sequence, 3 locked doors north/far-right/
  bottom-right, no NPCs/minimap, same UI, fully playable).
  Cliff errors: clipped room, wireframe walls, oversized/
  crowded props, blocking/duplicate text, overlapping labels,
  EXIT/settings overlap, buttons over east door/wall terminal,
  unclear doors, misplaced rings, bright floor grid, player
  scale/feet, DEV visible
- [ ] Luna: real MP4 intro video (native streaming) per
  `docs/V331_INTRO_MP4_LUNA_HANDOFF.md`, confirm back in notes
- [ ] Luna: v287 real-PNG icon push + home-screen check
- [ ] Luna: Lock #1/#2/#3/#4/#5 confirmations in `BRUNO_GROQ_NOTES.md`
- [ ] Board 5 sprite sheet send to Luna — approval needed

## Unfinished — build / reconcile

- [ ] Modal unlock reconcile: opens after Board 5 and shows entire
  game vs developer gate; Option 5 developer-unlocked only
- [ ] Operator HUD real story portrait; voice elevator/ship only,
  boards HUD/text
- [ ] PG build board after power lessons (learn first, build later;
  real numbers, average PG home per square foot)
- [ ] Basic THROW inside 150px decision
- [ ] Lobby level-select Act gate bypass
- [ ] Board 3 missing Board 1 systems, keycard/drive
- [ ] README update, portrait controls verify

## Held / decisions

- [ ] Animation controller proof — HOLD, proof/design only for now
- [ ] Teaser kit: hold for generator-final art vs use test poster
- [ ] Generator-final primary poster (mystery only, no players,
  WHAT IS THE XTRIX?)
- [ ] Storyline + PG power approved, Cliff updates; Boards 6-9/boss
  proposals not canon until D.L. approves those specifically
- [ ] Board 6 first room BUILT v355, NPCs/minimap removed v356
  (Lock #4 isometric, D.L. concept): 5 circled stations
  interactive, north/east/south-east doors locked until next
  rooms created, fight controls remain for later, no NPCs yet.
  Board 6 goal DECIDED Dec 25 (D.L.): cut power from the
  System / shut down their power grid — built v357 first room;
  sprites + existing Runner + concept layout v358.
  Next rooms beyond the 3 locked doors NOT decided/built
- [ ] Lock #5 existing Runners (D.L. Dec 25): male/female
  identity/look locked, no new characters/faces in sprites or
  boards; isometric versions must match existing Runners.
  Generated new-character sheets REJECTED, do not integrate
- [ ] PG cast sheet held — do not clean/split/use until D.L. says so

## Done

- [x] Freed only Boards 1-5, sign-in score, gamertag opt-in
- [x] Gamepad diamond + remappable buttons, movement untouched
- [x] PG POWER lessons v309-311, efficient-home/lithium labels
- [x] Taglines: WHAT IS THE XTRIX? / Run. Learn. Earn Write
  Access. / Five boards. Real skills. One way out. (no developer
  spoiler in marketing)
- [x] Arm-catch + auto-counter both Runners v323; takedown scale
  v324
- [x] Mentor INFORMATIUS + Oracle character references sent to Luna
- [x] Hexagon line-to-phone intro logo v328; intro first-visit
  fixes v331+
- [x] Admin Console v332-v335: combined stats + individual
  players, version badge, pending highlighted; backend
  deployed/verified (Cliff cleanup, Dec 24)
- [x] Modal Package v1 + backend submissions + Admin preview +
  Ask Luna RAG v337-v339; layout repair v341/v343
- [x] Developer firearms mechanic built v344 (redeploy +
  phone verdict still open above)
