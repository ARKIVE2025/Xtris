# XTRIX WIRE FU — arena prototype (v284)

D.L. Dec 21, 2026 overnight: improve the Wire Fu concept, setup
was not liked, action was not clear, new graphics may be needed.
Arena test only. Not a Chair capability. Boards 4/5 refuse it.

## The move in one line

**WIRE VAULT over the bracketed enforcer → HANG at the top →
steer lane → KICK dive.** Vault through his HIGH/LOW/GRAB tell
and the kick becomes a **REBOUND** counter. Tap WIRE again near
a wall for a **WALL REBOUND** back across in the other lane.

## Mechanics compared for Xtrix lanes + fight controller

| Mechanic | Fit | Verdict |
|---|---|---|
| Wire-assisted vault/flip over target | Uses facing + lane, one button, crosses a tell, landing behind him sets up next combo | **Core** |
| Suspended hang, steer + dive kick | Apex pause makes the choice readable on a phone; lane steer uses existing joystick; KICK already means kick | **Core** |
| Rebound counter through a tell | Rewards reading HIGH/LOW/GRAB, same language as parry/avoid; bonus damage/structure | **Core** |
| Wall-run / wall rebound redirect | Arena ends already matter (wall splat); second tap is contextual, lane change is visible | **Secondary** |
| Ceiling hang + drop | No ceiling anchor language in arena, pauses the fight, lane of the drop is ambiguous, heavy new art | Reject for now |
| Wire pull to enemy | Overlaps GRAB/throw, drags lanes together, targeting UI on phone | Reject |
| Wire pull to anchor points | Could work later with authored anchors per board; arena has none, setup cost high | Later, if vault proves out |
| Slow-mo aim | Hang gives the same read without slowing the whole sim or breaking enemy tells | Replaced by hang |

## Numbers (arena only)

- Stamina 100 in 4 pips. Vault 25, wall rebound 15.
- Regen 18/s grounded after 0.8s. No regen in the air.
- Target: nearest vulnerable enforcer ahead 55–330px, lane ±58;
  windup/attack targets preferred. Landing ring 150px past him.
- No target: vault 260px forward to the shown landing.
- Hang 0.32s at apex, lane steer 165px/s, then fall.
- Dive kick 16 dmg; rebound kick +7 dmg, +24 structure.
- I-frames through the vault pass; soft landing, no lag.

## Graphics in v284 / still needed

In: twin harness wires to an overhead anchor, dashed arc preview,
target bracket, landing ring, speed trail, stamina pips,
contextual button (WIRE VAULT 25 / KICK — DIVE! / KICK —
REBOUND! / WIRE — REBOUND 15), existing landing-roll frames
rotated through vault/hang/rebound poses.

Still needed for final: dedicated male/female Runner frames —
vault launch, tucked flip, hang (arms up to wires), dive kick,
wall rebound plant, landing roll exit — full body, legs visible,
coat flowing, same scale/anchor as fight art. Plus a harness
anchor sprite if the procedural anchor reads weak on phone.

## Phone test

Confirm v284, test arena: bracket + arc + LAND ring before tap;
WIRE VAULT; hang steer; KICK dive; vault through a tell for
REBOUND; second WIRE tap near wall. Judge: is the action clear
in one try, hang length, kick timing, wire readability.
