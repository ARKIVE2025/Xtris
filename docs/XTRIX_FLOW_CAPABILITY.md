# XTRIX — FLOW capability spec

Status: WIRED v147 (D.L. approved fighting tested, add to game).
Board 4 full clear (all lines hacked + jack out, no DEV preset)
completes Board 4 in the real save; FLOW is then learned in the
Chair CAPABILITY summary (claimFlow, save flag in capabilities).
Board 4 fight uses FLOW when learned, basic before; env throws
into terminals/racks + escape desk. Arena remains the test space.
Board 4 entry is still DEV/admin until its real gate is built -
that is the smallest earnable path for now. D.L. direction, 17 Dec 2026: Sifu-style
fighting as a capability, unlocked after Board 4, learned in the Chair
(the standing capability standard), tested first in the DEV arena.

## Identity

- Name: **FLOW** (Chair ladder label; plain-language lesson: "your
  hands learn the room"). Before FLOW, fighting is the basic set:
  punch chain, kick, jump kick, block, grab/throw, dash, burst.
- Unlock: Board 4 (Write Access) clear makes FLOW available in the
  Chair under CAPABILITY; it is learned there, never granted by
  passing a level alone. Until learned, every board keeps basic
  fighting. The Agent is never structure-broken or taken down —
  FLOW buys breathing room, it does not beat the Agent.

## Mechanics (lane-system translation)

1. **Parry timing.** Tapping BLOCK opens a 0.18s parry window.
   A faced hit landing inside it is deflected: no damage, the
   attacker staggers, their structure jumps, combo survives, focus
   gains. Holding block after the window is a normal block; blocked
   hits build the Runner's own structure, and a full meter guard-
   breaks the Runner (brief stun) — holding block forever is not
   safe. Back is still open, same as basic block.
2. **Structure break + takedown.** Every enforcer has a structure
   meter (bar under health). Landed hits, parries, throws and
   environmental impacts fill it; it decays if you back off.
   Full = BROKEN: the enforcer stands open ~2.2s. PUNCH/KICK/GRAB
   near them, or the TAKEDOWN button (E on keyboard), finishes
   them in one committed move. Miss the window and they recover
   with structure reset.
3. **Flow combos / target-switch.** While a combo chain is alive,
   the next strike steps to the nearest other enforcer in reach
   (~300px, lane-aware): the Runner turns, closes distance, and
   shifts lane toward them instead of whiffing at the first body.
   Windup/attacking enforcers are preferred targets — flow answers
   the next threat. Chain window and counter are the existing ones.
4. **Environmental throws.** Throwing an enforcer into arena
   fixtures (doors/walls in the arena; racks/terminals when this
   reaches Board 4-style boards) deals bonus damage and breaks
   structure. On timed boards the takedown/env finish is the
   breathing-room reward (Board 4 knockdown +1s (capped +12s) rule applies).
5. **Enemy behaviour.** Unchanged turn-taking/flank rules: one
   attacker while you are free, two while committed. FLOW rewards
   reading tells, it does not remove pressure.

## Controls

Touch: existing buttons; BLOCK tap = parry attempt, hold = block;
TAKEDOWN button enables when a broken enforcer is in reach.
Keyboard: Shift block/parry, E takedown, J/K/L unchanged.
DEV arena has a FLOW/BASIC toggle for feel comparison; BASIC is the
exact pre-FLOW fight.

## Numbers (prototype, phone verdict tunes)

Parry window 0.18s; parry structure +34; structure max 100
(enforcer) / 130 (heavy); punch 12/14/22, kick 20; structure decay
7/s after 2.5s untouched; broken window 2.2s; takedown 999 (finish)
with 0.45s commit; env throw +14 bonus; Runner structure max 100,
blocked hit +20, decay 10/s after 1.5s, guard-break stun 0.8s.

## Later wiring (not this build)

Settled 17 Dec (D.L. via Cliff notes): FLOW unlocks AFTER Board 4,
basic Board 4 fighting first, Board 4 forcing FLOW off is correct
for the first clear. Chair CAPABILITY entry after Board 4,
capability save flag, story beat, tutorial lesson in Chair plain
language, real-board wiring only where D.L./design allows - gated
on Board 4 becoming a real (non-DEV) board and D.L. phone verdict
on arena feel, so the unlock is earnable and the feel is proven
before it is taught. Sprite needs: parry/deflect pose, takedown
pose, broken/open pose per Runner/enforcer (prototype reuses
block/grab/hurt poses + ring/tick cues). Agent answer: parry can
deflect enforcers only; against the Agent FLOW buys space via
decoy/dash/escape, never structure/takedown.
