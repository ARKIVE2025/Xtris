# XTRIX MODAL — labeled options (design, Dec 20, 2026)

Status: **design recorded, not built.** D.L. approved the direction
Dec 20, 2026, 2:25 p.m. CST: "I like it. We will label model
[modal] options. That's 1. Another would-be the look of the board.
Another fighting mechanics. Another animation."

## What a modal is

A modal is a simulation inside the simulation: a small, looped,
safe test floor opened from the elevator developer terminal
(**OPEN MODAL**). The thing being worked on is copied in exactly
as it is — bug and all. The player diagnoses it in plain words,
fixes it with fragments earned in the Chair (Files / Terminal /
Code / Capability), and the loop proves the fix before anything
is submitted. **SUBMIT FIX** sends it to review like Freed
suggestions; approved work ships in a later version with the
player credited.

The modal is a sandbox. **No player ever live-edits the game, and
no raw code is typed into a modal.** Players pick fragments and
values; the game owns the code, the save, and what ships.

## The labeled options

### 1. NPC FIX

- **Player can change:** one broken NPC — sticking, cloning /
  duplicate art, wrong size, blocked patrol, lockstep marching,
  not scattering from the Agent, feet off the floor.
- **Fragments:** pathing (patrol target / turn points), spacing
  (separation, desync phase), art slot (unique cast member),
  speed / pace, scatter reaction, scale / feet anchor.
- **Loop proof:** the copied NPC patrols the modal floor on a
  loop, with props and a test Agent pass. Clean loops — no
  sticking, no duplicates, scatter-and-resume — prove the fix.
  Still broken means adjust and run again; submit stays locked
  until the loop passes.
- **Submit / review:** SUBMIT FIX sends the fragment set, the
  board/floor/NPC it came from, and the passing loop result.
  Approved = the real NPC is patched in a later version, player
  credited. Rejected = modal copy is discarded, live game
  untouched.

### 2. BOARD LOOK

- **Player can change:** how a board looks — prop placement and
  real-world prop sizes, labels matching the prop under them,
  props attached to their surface (roof deck, floor line),
  background / city / skyline, lighting and color grade, ground
  material reading clearly as what the player stands on.
- **Fragments:** prop set + size table, label placement, surface
  attachment (base on the deck/floor line), backdrop layer,
  lighting / tint, ground material.
- **Loop proof:** the modal floor renders the board section at
  phone landscape size with a Runner standing in it. Proof is
  visual and checked: feet and prop bases on the same surface,
  labels on clear wall above the right prop, nothing floating,
  sinking, or blocking the play lane or controls.
- **Submit / review:** SUBMIT FIX sends the fragment set plus a
  phone-size mock of the loop. Approved = the board look ships
  in a later version, player credited. A look change never
  changes gameplay, speeds, or reactions by itself.

### 3. FIGHTING MECHANICS

- **Player can change:** how a fight plays — tells (HIGH / LOW /
  GRAB), parry / avoid / dash-avoid answers, combo routes,
  hold-heavy, input buffer / cancels, enemy variants
  (BLOCKER / GRABBER / RUSHER / ARMOR behavior), structure /
  BROKEN payoff, BURST cost.
- **Fragments:** tell set, answer set, combo route, enemy
  behavior role, structure values, focus cost — all within the
  existing fight system, not a new engine.
- **Loop proof:** a looped modal arena fight against a test
  enforcer using the **same fight move controller as the whole
  game** (joystick lanes, flick / double-tap dash, same
  buttons). Proof: every tell is readable and answerable, no
  stacking / one-button mash wins, honest range, takedown only
  on BROKEN. The removed back-kick does not come back.
- **Submit / review:** SUBMIT FIX sends the fragment set and the
  loop result. Approved = mechanics ship in a later version,
  player credited, and the same controller stays everywhere —
  a modal fight must never fork the controls.

### 4. ANIMATION

- **Player can change:** how a character moves — walk / run
  cycles, punch / kick arcs, block / parry, hurt / BROKEN,
  grab / throw, takedown, landing, Agent transform / chase.
- **Fragments:** frame set / arc density, timing ease, support-
  foot lock, scale / contact anchor, action remap (full-body
  frames only — cropped frames are dropped, never stretched).
- **Loop proof:** the action loops in the modal beside a Runner
  reference at game scale. Proof: **true to the source motion**
  (dense arc, no sparse sampling that reads as a different
  move), legs visible in every frame, feet planted on the
  surface with no slide, sink, or scale pop, size correct
  against the Runner (enforcers under Runner height).
- **Submit / review:** SUBMIT FIX sends the fragment set, the
  source reference, and the loop result. Approved = animation
  ships in a later version, player credited. Animation that
  changes timing also re-proves the fight loop (option 3)
  before it can ship.

### 5. CREATE NEW WORLDS — developer-unlocked

- **Unlock:** only after the player becomes a developer
  (Freed / Write Access earned — the full journey: escape,
  Chair lessons, first change uploaded and reviewed). Options
  1–4 are fix/improve tools available earlier on the developer
  path; Option 5 is the reward at the end of it. A player who
  has not become a developer sees Option 5 locked, with what
  unlocks it stated plainly.
- **Player can change:** build a whole new world/board inside
  the modal from fragments — setting and look (option 2
  fragments), layout and objective (reach the phone, hack the
  terminals, connect the lines, cross the roofs), NPC cast and
  patrols (option 1 fragments), Agent presence and host rules,
  fight encounters (option 3 fragments), animation set
  (option 4 fragments), Operator lines in the guide voice.
- **Fragments:** board shell (running/stealth, fight, rooftop
  traversal), floor/room set, prop + label set, objective set,
  NPC cast + patrol set, host/Agent set, encounter set, exit
  set (phone/elevator). Same shared engine and same controls
  as every real board — a new world is built from Xtrix parts,
  not a forked game.
- **Loop proof:** the modal world is fully playable start to
  exit at phone landscape size — jack in, objective completable,
  exit reachable, no dead buttons, no sticking/cloning NPCs,
  feet/props/labels correct, fight tells answerable, Agent
  rules intact (including locks). The creator must complete
  their own world in the loop before submit unlocks; an
  unbeatable or broken world cannot be submitted.
- **Submit / review:** SUBMIT WORLD sends the fragment set, the
  completed loop proof, and the creator's name. Approved = the
  world can become a real board/world in a later version,
  credited to its creator, shipped through the normal builder
  + version process. Rejected / needs work = stays in the
  creator's modal to revise; nothing reaches other players
  unreviewed.

## Progression

- **Options 1–4 (NPC FIX, BOARD LOOK, FIGHTING MECHANICS,
  ANIMATION)** — fix and improve what exists. Available earlier
  on the developer path (exact unlock per option is a
  Luna/D.L. build decision), so players learn the modal by
  repairing the world before they are trusted to create one.
- **Option 5 (CREATE NEW WORLDS)** — unlocked only by becoming
  a developer/Freed. Creation is the earned end of the journey:
  escape → learn → first change reviewed → developer → build
  worlds within.

## Guardrails (all options)

- **Locks win.** Locked items (`docs/LOCK_LIST.md` — #1 Agent/NPC
  reactions, #2 Agents through the ends) cannot be changed,
  tuned, or refactored through a modal unless D.L. specifically
  demands that locked item. A modal proposal touching a lock is
  held for D.L., never auto-approved, and a preserving fix must
  still pass the locked tests.
- **Sandbox only.** The modal works on a copy. Nothing a player
  does in a modal touches the live board, other players, saves,
  or the real code. Approved work ships through the normal
  builder + version process, credited to the player.
- **Fragments, not raw code.** Chair-earned fragments and values
  only. The game owns answers, saves, and shipping — the same
  rule as Groq rewriting graded Chair steps.
- **Same game everywhere.** Same gameplay/UI on every
  running/stealth board, same fight move controller in every
  fight. A modal option must not fork controls or systems.
- **Phone truth.** Loop proof is at phone landscape size, and a
  shipped modal fix is not "fixed" until it reads right on a
  phone — feet/surface, labels, tells, and animation included.
- **Access follows the journey.** Modals open from the elevator
  developer terminal. Options 1–4 come earlier on the developer
  path (exact unlock per option is a Luna/D.L. build decision);
  **Option 5 CREATE NEW WORLDS unlocks only after becoming a
  developer/Freed** — never before, never purchasable, never
  granted by a modal submission itself.

## For Luna

Design only — no code, version, or service-worker change in the
push that added this doc. Luna: please confirm receipt in notes
and give your plan: modal shell (copy-in, loop, submit), how
each labeled option maps to existing systems (runner-engine,
dev-fight, kling-frames, board art), fragment sets per option,
review/credit pipeline, progression/unlock wiring (1–4 earlier,
5 developer-only), and which option you would build first.
Locks #1/#2 untouched.
