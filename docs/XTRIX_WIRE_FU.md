# XTRIX WIRE FU — arena prototype (v322 Option A)

D.L. Dec 23 2026 pick: Option A, hang longer hit harder.
Arena test only. Not a Chair capability yet. Boards 4/5 refuse
it. Specialty skill: full recharge meter to use, so it cannot
be used frequently.

## The move in one line

**Flip up → HANG in the air (up to 1.5s) → SELECT an enforcer
→ KICK dives at him.** No rig, no wires, nothing to catch —
the films' wires are invisible; only the unorthodox movement
shows. Coat/code-ripple trail sells it.

## How it plays

- Press WIRE FU (full meter): Runner flips up and hangs
  suspended at the apex. Enemies move at 60% speed during the
  hang — his perception, world does not stop.
- Select: joystick left/right cycles brackets, tap an enforcer
  on screen, or TARGET button cycles. Default = nearest.
  Gold bracket = selected.
- KICK dives at the selected enforcer (lane steers to him).
  No confirm before 1.5s = soft landing, no attack.
- Charge equation: instant dive 18 dmg / 14 structure;
  scales to full hang 28 dmg / 30 structure; knockdown from
  1.2s hang. Charge bar + DMG number over the Runner.
- Risk: at 1.0s hang the enforcer below starts an anti-air
  tell; still hanging at 1.38s in his reach = hit out of the
  air for 8. Missed dive = 0.35s landing lag.
- Rebound counter kept: flip through a HIGH/LOW/GRAB tell,
  dive gets +4 dmg (cap 32) + 8 structure.
- Wall rebound kept, once per use, no extra cost.

## Recharge (cannot spam)

- One use empties the meter. Recharge ~6s grounded (0.4s
  delay after landing), never in the air.
- Visible meter in HUD: WIRE FU READY (green glow) /
  RECHARGE x.xs counting down; button shows the same
  countdown, TARGET + current DMG while hanging.

## Numbers vs baselines

Punch 7–14, kick 13, jump kick 15, BURST 18, enforcer HP
42–86. Full-charge 28 is about two-thirds of a basic
enforcer — special without one-shotting.

## Phone test

Confirm v322, arena: meter READY → WIRE FU → hang brackets,
stick/tap select, KICK dive at chosen man; instant vs full
hang damage; anti-air after 1s; meter countdown ~6s before
next use; no rig/wires anywhere. Judge hang feel, select
speed, charge payoff. Then Chair specialty slot call.

## v338 clarity pass (Cliff, 24 Dec 2026)

D.L.: begin Wire Fu fix first (Luna backend separate). Diagnosis
of v322 Option A on current main: mechanic worked, setup/action
reading did not. PUNCH also dived undocumented; KICK fired on
release while the anti-air clock ran; default target could be
the man behind; no-target start still said SELECT TARGET;
close-range dive forced 300px/s and overshot; tutorial line
never matched live state; TARGET button label hid that KICK
is the dive verb.

Fixes, arena only, Boards 4/5 still refuse, movement/locks
untouched:
- One live step prompt at all times: READY -> FLIPPING ->
  HANGING (select + KICK = DIVE + live DMG + anti-air warning)
  -> REBOUND -> RECHARGING countdown.
- KICK is the only dive verb and fires on press in Wire Fu;
  KICK button lights "KICK — DIVE <dmg>" during hang/vault;
  shoulder button reads TARGET ▸ NEXT (tap cycles) / NO TARGET.
- Default target = nearest man in flip direction; pre-use gold
  bracket labeled WIRE FU TARGET on that man.
- No target in range: honest NO TARGET banner/prompt.
- Close-range dive speed scales to distance, no overshoot.
- Charge bar shows red anti-air zone from 1s + knockdown tick.
- Wire poses get small tilt/sway (airborne, reduced-motion off);
  both Runners same code/art path, feet anchor unchanged.
- HUD meter label by phase: CHARGE <dmg> in hang, not CHARGING.

Tests tests/v338-wire-fu.test.js 41/41 functional (both
Runners, punch-no-dive, facing target, no-target, close dive,
cycle, wall rebound, anti-air, recharge, Board 4 refuse).
Phone verdict pending: one-try clarity of the step prompt,
KICK dive timing, hang feel, select speed.

## v345 animation fix (Cliff, 24 Dec 2026)

D.L. video: hang pose stiff/static arms-up, dive/kick unclear,
baton pickup reappeared, text crowded over the fight. Approved
animation fix. Arena only, Boards 4/5 refuse, movement/locks
untouched, physics/hitboxes/timing/feet/scale unchanged.

- Procedural motion over the same D.L. sheets, both Runners
  (`wireAnim` in js/dev-fight.js): launch squash -> tucked spin
  -> hang pendulum sway + bob + entry settle wobble, shake as
  anti-air closes -> dive spin into extended kick with stretch
  and ghost trail -> landing squash/spring recover. Pose
  crossfades hide the cuts; rotation around body centre in the
  air, feet anchor on landing; reduced-motion draws still.
  Touchdown dust burst + thump.
- Baton removed for good (D.L. v197): no props spawn, no
  pickup/throw/label, context button is BURST only, grab never
  picks anything up, punch gets no weapon bonus.
- One short prompt at a time (READY / FLIP… KICK = DIVE /
  ◀▶ SELECT · KICK = DIVE / ANTI-AIR — KICK NOW! / RECHARGE
  x.xs); duplicate banners over the fight removed, arena
  banner smaller/higher, hint shorter and hides on Wire Fu
  use, bracket/charge labels trimmed (gold bracket + red zone
  read alone; DMG stays on KICK button + charge bar).

Tests tests/v345-wire-fu-anim.test.js 44/44 (both Runners
spin/sway/bob/dive/land, baton gone every verb, concise
prompts, rebound, Board 4 refuse). Phone verdict pending:
hang sway, dive read, landing, text clear of the fight.

## v347 — Board 5 Wire Fu jumping removed (Cliff, 24 Dec 2026)
D.L.: "Remove the wire fu jumping." The v346 Board 5 Level 2
hang/dive traversal and its capability/select gate are gone;
Level 2 gaps are wider normal running jumps. Wire Fu combat
above stays arena-only, unchanged.
