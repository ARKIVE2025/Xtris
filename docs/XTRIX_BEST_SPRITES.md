# XTRIX BEST SPRITES — image-generator sheet brief

For D.L.'s image generator (the one that made Runner/Agent/props).
Upload reference image + paste ONE prompt = ONE sheet.
One character, one action set per sheet. Test 3 first, then batch.

## LOCK — paste into every prompt
```
Sprite sheet, [ROWS]x[COLS] grid, [N] poses of the SAME character,
read left-to-right, top-to-bottom. Equal cells, generous empty
spacing, no pose overlaps or touches another cell or sheet edge.
Same scale, same head size, same proportions in every cell.
Feet soles on the same baseline in every cell (kneeling/down:
knee/body contact on that baseline). Side view facing RIGHT.
Full body head-to-boots with margin in EVERY pose, legs and
boots always visible, nothing cropped. Same face, hair, skin
tone, outfit, colors as the reference image in every cell.
Premium painted cinematic semi-realistic game art matching the
reference: dark green-black night, key light upper-left, cool
green rim light, bold silhouette readable at phone size.
Flat solid magenta background #FF00FF, nothing else.
No text, labels, numbers, logos, watermark, shadow, floor,
glow, smoke, effects. Original character only.
```
Background: **magenta** — nothing in the cast/props is magenta,
so it cuts out clean; white blends into shirts, lights, screens.
Only exception: if generator offers TRUE transparent PNG alpha,
use that instead. NEVER checkerboard (it bakes in as pixels).
Game mirrors sheets for left-facing: no readable text/insignia.

## CAST — locked, reference image decides
- **Male Runner:** Black man, short curly hair, beard, sunglasses,
  long black coat dark-red lining, tactical gear, knee pads, boots.
- **Female Runner:** Black woman, curly high ponytail, NO
  sunglasses, same coat/gear language, her own silhouette.
- **Agent:** black suit, metallic mask, straight gold visor,
  red pocket square. Ordinary host until transform — no tell.
- **Enforcer 1:** bald, beard, navy tactical suit, grey/orange
  armor vest, knee pads, black boots, darker brown skin.
  Slightly shorter/bulkier than Runner (draws ×0.92 height).
- **Enforcer 2:** female, braided bun, burgundy vest, navy suit,
  shin guards, black boots. ×0.92 Runner height.
- **NPCs:** ordinary tired night-shift people, diverse age/build/
  skin/hair, muted clothes, blank badges. Never sunglasses,
  Agent suit/earpiece, glow, sinister look — host stays invisible.

## SHEETS — players (BOTH Runners, each sheet)
Upload that Runner's reference. Filename `runner-m-[action].png`
/ `runner-f-[action].png`.
- `idle` 2x2=4: stand, breathe, weight shift, guard up.
- `walk` 2x3=6: contact/pass/contact-other/pass + 2 mid.
  Arms swing OPPOSITE legs.
- `run` 2x4=8: contact, passing, flight knee-drive, reach,
  contact-other, passing, flight-other, reach-other.
  Arms MUST alternate opposite legs, fists chest height.
- `punch` 3x6=18: jab arc (guard-coil-extend-retract),
  cross arc, heavy hook arc, 6 poses each. Full extension
  pose clear in each arc. Return to guard.
- `kick` 3x6=18: front kick chamber-extend-hold-retract,
  side kick arc, knee strike arc, 6 each. Support foot planted.
- `low-kick` 2x4=8: crouch, sweep leg low along ground,
  contact low, recover to guard. Aimed at downed enemy.
- `block` 2x3=6: guard up, forearm block high, parry deflect,
  block low, recoil, back to guard.
- `grab` 2x4=8: reach, collar grab, pull in, knee, throw
  release, enemy leaves frame side, recover, guard.
  (Runner only in sheet — no second character.)
- `takedown` 2x4=8: step in, arm control, sweep leg, drive
  down, kneel finish, rise, guard, idle. Runner only.
- `hurt` 2x4=8: flinch, stagger back, clutch, fall to knee,
  down on side, push up, kneel, stand guard.
- `hack` 2x3=6: crouch at terminal height, hands typing,
  glance back, typing, stand, guard. No terminal in sheet.
- `jump` 2x4=8: crouch, launch, rise tucked, peak reach,
  fall, landing crouch, roll, stand guard.

## SHEETS — enforcers (EACH, reference = that enforcer)
`enforcer1-[action].png` / `enforcer2-[action].png`
- `idle-guard` 2x2=4 · `walk` 2x3=6 (guard up, arms opposite
  legs) · `punch` 2x4=8 (coil, jab extend, cross extend,
  retract, guard…) · `kick` 2x4=8 · `hurt` 2x4=8 (flinch,
  stagger, kneel BROKEN head down, down, get up, guard).
Missing first: Enforcer 2 punch + hurt (old art cropped legs).

## SHEETS — Agent (reference = Agent)
`agent-[action].png`
- `idle` 2x2=4 · `walk` 2x3=6 · `chase` 2x4=8 run cycle,
  arms alternate, upright relentless, coat tails back ·
  `grab` 2x3=6 (reach, seize collar height, lift, hold,
  release, stand) Agent only · `hurt` 2x3=6.

## SHEETS — NPCs remaining (idle+walk, SAME person)
One sheet per person: `npc-[floor]-[nn].png`, 2x4=8:
idle, idle shift, walk contact, passing, contact-other,
passing, idle look, walk reach. Arms opposite legs in walk.
Sets: Office 04/06/07, Security 02/03/04, Servers 01–04,
Lobby 01–04. Optional: Operator portrait (front, 1 pose).
Each person different age/build/skin/hair/clothes; same height
class as Runner, never a head shorter.

## SHEETS — board props / servers
Front view, slight top, base on baseline, one item type per
sheet, states in cells. `prop-[name].png`
- `server-rack` 1x3: normal / core-green hacking / damaged —
  SAME rack, only lights change. Tall narrow, readable lights.
- `terminal` 1x3: idle / active / hacked-green.
- `phone` 1x2: desk phone off / ringing (no motion lines).
- `elevator` 1x2: doors closed / open dark inside.
- `hide-door` 1x4: Office plain / Security red stripe /
  Servers cyan vents / Lobby gold trim.
- `items` 2x4: decoy puck, keycard, manifest drive, camera,
  desk, copier, cabinet, safe — then searched/open versions
  as second sheet `prop-items-searched.png` same grid/order.
Characters must read in front of racks — clear silhouette,
no busy detail at character height.

## Background pieces (no characters/UI/text baked in)
Separate layer images, edges continuable side-to-side:
far skyline, mid buildings, wall, floor — one prompt each,
`bg-[board]-[layer].png`. Board 5: wet roof deck same material
edge-to-edge, thick lip, facade below lip only. Board 4:
server wall, clear reflective floor band, background racks
dimmer than terminal racks.

## PROMPT — copy-paste per sheet
```
[LOCK block above, with rows/cols/N filled]
Character: [cast line]. Reference image = exact same person,
face, hair, skin tone, outfit, painting style.
Poses in order: [pose list from sheet spec above].
Every pose full body head-to-boots, same scale, feet on same
baseline, generous spacing, flat magenta background.
```
Props: swap character line for `Object: [item], front view
slight top, same object every cell, only [lights/state] changes.`

## TEST FIRST — 3 sheets, stop if any fails twice
1. `enforcer2-punch.png` — legs/scale/skin check (old = cropped)
2. `runner-m-block.png` — full-body guard check (old = cropped)
3. `npc-office-04.png` — NPC height/style vs Runner check
Pass all 3 → batch in order: players, enforcers, Agent,
NPCs, props, backgrounds. One sheet reviewed before next set.

## PASS / FAIL — judge every sheet before next
PASS only if ALL: grid exact, cells equal, no overlap ·
head-to-boots + margin every pose, legs/boots visible ·
same scale/head size/baseline every cell, no drift ·
face/hair/skin tone/outfit identical every cell ·
run/walk arms alternate opposite legs · action arc complete,
ends back at guard/idle · magenta flat (or true alpha),
no checkerboard · no text/shadow/effects · reads beside
Runner at phone size.
FAIL = regenerate, failed lock repeated FIRST in prompt.
Legs cut or scale drift = reject whole sheet, never fix by
stretching. Held until D.L. says: PG cast sheet, Board 5 sheet.

## DELIVER
Exact filename per sheet, PNG, biggest size generator offers.
Cliff cuts cells, keys magenta to alpha, anchors feet, wires in.
Phone verdict decides — sheet alone doesn't.
