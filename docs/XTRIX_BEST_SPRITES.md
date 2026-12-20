# XTRIX BEST SPRITES — generator brief (v231, 2026-12-19)

One file. Hand to Kling / Flow / image gen with reference images.
Goal: best sprite, first try. Test first, batch after pass.

## LOCK — every generation, no exceptions
- ONE character/item, ONE action, ONE image/clip. No sheets/grids
  (staged 2-character composites are the only exception, below).
- Side view, facing RIGHT. Game mirrors for left: no text/logos/
  numbers/readable insignia (they flip).
- **Full body head-to-boots in EVERY frame**, margin all around,
  nothing touches an edge. Cropped legs = reject, never scale-fix.
- **Fixed camera, NO zoom**, no pan. Character stays in place
  unless the action travels.
- Same face, hair, skin tone, outfit, proportions every frame.
  Skin tone lock in words + reference image. No drift.
- Background: image gen = true transparent PNG/WebP alpha.
  Video (Kling/Flow) = flat solid magenta `#FF00FF`, nothing
  magenta on the character. NEVER checkerboard/white/room.
- No text, logo, watermark, shadow, floor, glow ring, reflection.
  Game draws shadows/labels/glow in code.
- Feet anchor: soles on one baseline, bottom-center. Normalize by
  head/torso size vs Runner, anchor by real contact (soles/knees).
- Painted cinematic, semi-realistic, dark green-black night,
  key light upper-left, cool green rim. Bold silhouette, reads
  at phone size. Original XTRIX only — no copied faces/costumes.

## CAST — locked designs
- **Male Runner:** Black man, short curly hair, beard, sunglasses,
  long black coat dark-red lining, tactical gear, knee pads, boots.
- **Female Runner:** Black woman, curly high ponytail, NO
  sunglasses, same coat/gear language, her own silhouette.
- **Agent:** black suit, metallic mask, straight gold visor,
  red pocket square. Ordinary host until transform — no tell.
- **Enforcer 1:** bald, beard, navy tactical suit, grey/orange
  armor vest, knee pads, black boots. Draws ×0.92 Runner height.
- **Enforcer 2:** female, braided bun, burgundy vest, navy suit,
  shin guards, black boots. ×0.92 Runner height.
- **NPCs:** ordinary tired night-shift people, diverse age/build/
  skin/hair, muted clothes, blank badges. Never sunglasses, Agent
  suit/earpiece, glow, sinister look — host must stay invisible.

## PROMPT TEMPLATES — copy-paste, fill [ ]
Image (still pose):
```
[CHARACTER], [POSE], side view facing right, full body head-to-boots
with margin, premium painted cinematic game sprite, dark green-black
night, green rim light, same face/outfit/skin tone as reference,
transparent background, no text, no shadow
```
Video (Kling/Flow, 720p, 5s, no audio, start frame = reference;
loops/transforms also upload END frame):
```
Side view 2D game sprite animation, flat solid magenta background,
fixed camera no zoom, full body head-to-boots visible every frame.
[CHARACTER] [ACTION ARC: start pose -> strike -> return to start
pose]. Same face, hair, skin tone, outfit every frame. Painted
realistic game art. No smoke, no effects, no text.
```
Action arc rule: dense frames from the arc only (18f punch/kick
proven), extension frame = hit moment. Whole-clip 10f sampling
= choppy. Say the full arc, end where you started.

## STAGED 2-CHARACTER (grab/takedown/block/Agent grab)
- Composite start frame with BOTH approved characters already in
  image. Never "invisible opponent" — generator invents one.
- Prompt names who does what to whom, freeze/end pose explicit.
- Transform/illusion: start frame ordinary, END frame Agent(s).

## WHAT TO GENERATE — priority order
### TEST FIRST (3, stop if any fails twice)
1. `test-enforcer2-punch` video — full-body lock (old clip cropped)
2. `test-male-block-parry` video — solo high guard (old cropped)
3. `test-npc-office04-idle` image — cast height vs Runner check

### Players (both Runners, each action)
idle, walk 6f (arms opposite legs), run 8f (arms alternate),
punch jab/cross/heavy, kick, low kick/sweep, block/parry,
grab-throw, takedown, hurt, down, getup, hack/search, hide/crouch,
jump, landing roll, caught struggle.
Files: `runner-[m/f]-[action].webp` / clip `runner-[m/f]-[action].mp4`

### Enforcers 1+2 (each)
idle/guard, walk loop, punch, kick, hurt, BROKEN kneel, down,
getup. Files: `enforcer[1/2]-[action]`
Missing now: Enforcer 2 punch + hurt (cropped), male block.

### Agent
idle, walk, chase run 8f, transform (start+end), grab/caught,
hurt. Files: `agent-[action]`

### NPCs remaining (idle + walk each, same person both)
Office 04/06/07, Security 02–04, Servers 01–04, Lobby 01–04.
Optional: Operator portrait. Board 3 hotel cast done (10/floor).
Files: `npc-[floor]-[nn]-[idle/walk].webp`
Walk: stride matched to ground speed, arms opposite legs,
phase/pace varies per person — no glide, no lockstep clones.

### Board props / servers (front view, slight top, one item)
Server rack normal/core-green/damaged (same object, only lights
change), hack terminal active/hacked, desk phone off/ringing,
elevator closed/open, hide door, decoy puck, keycard, manifest
drive, camera, desk/copier/cabinet/safe/plant/locker/shelf
closed+searched pairs. Files: `prop-[name]-[state].webp`
Rack: tall, narrow, readable lights, base on baseline, clear
silhouette — characters must read in front of it, never merge.

### Backgrounds (layers, never bake characters/UI/text)
Far skyline / mid buildings / wall / floor, edges continuable,
parallax-ready. Board 5: wet roof deck edge-to-edge same material,
thick lip, facade below lip only, props grounded back lane.
Board 4: server wall, clear reflective floor band, racks in
background must not swallow terminal racks or characters.

### Held — do NOT generate/use until D.L. says
PG 27-person cast sheet (ship/PG later). Board 5 sprite sheet.

## PASS / FAIL — judge every return before next spend
PASS only if ALL: head-to-boots every frame · no zoom/crop ·
face/skin/outfit locked · feet grounded, anchor steady ·
magenta flat or true alpha · no text/shadow/smoke · action arc
complete, returns to start · reads at phone size beside Runner.
FAIL = regenerate with the failed lock repeated first in prompt.
Track credits; ~10 Kling credits left 2026-12-19 — test first.

## DELIVER
Exact filename, one file per pose/clip, contact sheet at game
scale beside Runner before wiring. Lazy-load heavy sheets,
never precache. Phone verdict decides — tests alone don't.
