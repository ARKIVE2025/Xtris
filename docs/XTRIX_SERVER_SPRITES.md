# XTRIX SERVER SPRITES — Board 4 only

For D.L.'s image generator. Servers/terminals ONLY — no people.
Upload current rack reference (if any) + paste ONE prompt = ONE sheet.

## LOCK — paste into every prompt
```
Sprite sheet, [ROWS]x[COLS] grid, [N] server racks, read
left-to-right, top-to-bottom. Equal cells, generous empty
spacing, no rack overlaps/touches another cell or sheet edge.
Same rack, same scale, same proportions, base on the same
baseline in every cell. Front view, slight 3/4 from the right,
slight top — matching a side-scrolling game board.
Tall narrow rack: height about 1.35x a standing person,
width about 0.45x its height. Whole rack visible, margin
above/below, nothing cropped. Dark gunmetal cabinet, vented
doors, stacked drive bays, small status lights, one screen
panel upper third, thick cables at the side. Premium painted
cinematic semi-realistic game art: dark green-black night,
key light upper-left, cool green rim light, bold silhouette
readable at phone size, characters must read in front of it.
Flat solid magenta background #FF00FF, nothing else.
No people, text, labels, numbers, logos, watermark, floor,
shadow, smoke, motion lines. Original design only.
```
Magenta cuts clean (nothing on rack is magenta). Only exception:
TRUE transparent PNG alpha if generator offers it. NEVER
checkerboard — it bakes in as pixels. No baked glow halo;
glow stays on lights/screen only, game adds effects.

## STATES — same rack, only lights/screen change
1. **normal** — idle: dim cyan screen, sparse amber/green
   status lights, most bays dark. Quiet, background-level.
2. **core** — hacking: screen bright cyan-white, core light
   column lit cyan, more lights on, cables faint cyan glow.
   Clearly the active terminal, brightest of the four.
3. **hacked** — done: screen and light column solid green,
   steady green status row, calm. Reads "complete" at a glance.
4. **damaged** — Agent phase: screen cracked/dark, red and
   amber warning lights, one door ajar, scorch marks, a loose
   hanging cable. No fire, no smoke, no sparks baked in.

State must read by COLOR alone at phone size, behind a
character: dim cyan / bright cyan / green / red-amber.

## VARIANTS — 4 terminals, not clones
Same cabinet family, small differences only:
- **A:** screen upper-left, cables right side, full light column.
- **B:** screen upper-right, cables left side, split light column.
- **C:** taller screen, fewer drive bays, thicker side cables.
- **D:** narrow screen, more drive bays, vents across the top.
Never change height/width/baseline between variants — game
places all four on one floor line, 700px apart.

## SHEETS
- `server-test.png` — 1x4: variant A in normal/core/hacked/
  damaged. TEST FIRST (below).
- `server-a.png` … `server-d.png` — 1x4 each: that variant in
  the 4 states, same order every sheet.
- Optional later, only if D.L. asks: `server-bg.png` 1x3 dim
  background racks (no screen glow, darker, no states).

## PROMPT — copy-paste per sheet
```
[LOCK block above, rows/cols/N filled: 1x4, N=4]
Rack variant [A/B/C/D]: [variant line]. Same exact rack in
all 4 cells — same cabinet, screen, cables, proportions.
Only lights/screen/door change, in this order:
1 normal: dim cyan screen, sparse amber/green lights.
2 core: bright cyan-white screen, cyan light column lit.
3 hacked: solid green screen and light column.
4 damaged: cracked dark screen, red/amber warnings, door
ajar, scorch marks, loose cable, no fire or smoke.
Flat magenta background, base on same baseline, equal cells.
```

## TEST FIRST — 1 sheet, stop if it fails twice
`server-test.png` (variant A, 4 states). Pass → generate
B/C/D sheets, one reviewed before the next. Fail twice →
send Cliff the sheet before generating more.

## PASS / FAIL
PASS only if ALL: grid exact 1x4, cells equal, no overlap ·
same rack/scale/baseline every cell, whole rack + margin ·
4 states read by color alone at small size · tall narrow
proportions, screen upper third · magenta flat (or true
alpha), no checkerboard · no people/text/numbers/logos ·
no floor/shadow/fire/smoke · dark enough that a character
in front stays readable, core state brightest.
FAIL = regenerate, failed lock repeated FIRST in prompt.
Scale drift between cells = reject whole sheet, never stretch.

## DELIVER
Exact filename, PNG, biggest size generator offers.
Cliff cuts cells, keys magenta to alpha, anchors base,
wires states to hack progress. Phone verdict decides.
