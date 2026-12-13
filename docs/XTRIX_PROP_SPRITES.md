# XTRIX prop sprites — generator brief

Hand this whole file to the image generator. It covers the terminals,
computers and props that are actually drawn in code today in Board 1, the
Meridian Office (`js/game.js`, `levels/level1-4.js`, checked 2026-12-12 at
SW v33). Nothing here is a character. The Runners, Agent and workers already
exist or are handled separately.

## The game, in one paragraph

XTRIX is an original, dark, Matrix-inspired stealth game for a phone in
landscape. A Runner slips through a corporate tower at night while an Agent
hunts them. It is a side-scrolling 2D game: characters walk left and right in
side view, and props stand against the back wall, so **props are drawn
straight on from the front**, camera at the prop's mid-height, with only a
slight hint of the top surface. No dramatic perspective, no isometric view.
Default canvas 960 x 420 (it resizes to the phone). The wall/floor seam is
64 px above the bottom; characters stand 14 px below that seam. The Runner is
about 114 px tall and the Agent about 122 px, so a 96 px server rack comes up
to the Runner's shoulder and a 206 px elevator towers over both. Keep that
scale honest: do not make small props heroic or tall props squat.

Art must match the existing Runner and Agent sprites: painted comic art,
semi-realistic, cinematic night lighting, deep green-black shadows, a cool
rim light, readable silhouettes at small phone size. Original designs only —
no film logos, costumes, faces, names or quotes.

## Floor palettes (from the level files)

| Floor | Place | Walls | Floor | Accent | Feel |
|---|---|---|---|---|---|
| 14 | Office | `#0c1610` / `#16281a` | `#1c261d` | green `#46ff7a` | City windows at night, green light |
| 9 | Security | `#0a0f16` / `#101826` | `#141a24` | red `#ff5040` | Slit windows, monitor wall, hazard stripes |
| 5 | Servers | `#050b0d` / `#081417` | `#0c1618` | cyan `#37e0ff` | No windows, rack rows, cold mist |
| 1 | Lobby | `#141a12` / `#1e2618` | `#232a1e` | gold `#ffb340` | Atrium, marble columns, checker floor |

Color meanings never change: **green = system / go / the real ringing phone,
amber = escape phone and decoy, red = cameras and danger, cyan = server floor
and CODE vision.**

## Hard rules — every image, no exceptions

These come from real failures with the character sheets (JPEGs with baked
checkerboards, poses touching, clipped coats). Do not repeat them.

1. **ONE prop per image.** No sheets, no grids, no before/after pairs, no
   extra props, people, hands or scenery.
2. **True transparent PNG with an alpha channel.** Not a checkerboard, not
   white, not a dark room behind it. If the tool truly cannot do alpha, use
   one flat solid magenta `#FF00FF` background and say so — never a
   checkerboard.
3. **Nothing cropped.** At least 48 px of clear padding on every side.
   Nothing touches a canvas edge.
4. **No text at all.** No labels, logos, brand names, numbers, signs, readable
   screen text or writing on boxes. Screens show abstract bars and shapes.
5. **No baked shadow, glow ring, light cone, reflection pool or floor.** The
   game draws soft shadows, search markers, camera cones, phone rings and
   light cones in code. A prop may glow from its own lamp or screen, but the
   glow stays on the object.
6. **Baseline:** the bottom of the prop sits on one flat line 48 px above the
   canvas bottom, centered left-to-right. Exceptions are the ceiling camera
   and light strip (mount at the top) and the keycard, drive and decoy
   (centered).
7. **Same light every time:** key light from upper left, cool green rim light
   from the right, dark night exposure. Props must sit together in one room.
8. **Exact filename** from the heading, lowercase, as written.
9. Source art is about 4x the in-game size. Draw detail that survives being
   shrunk: bold shapes, clear lights, no fine print or tiny clutter.

## State variants

Where a prompt says "the EXACT same", edit the first image rather than
inventing a new object. Same object, same framing, same scale, same camera,
same baseline. **Only the named lights, screen or open door/drawer change.**
If the generator cannot edit, generate the pair back to back with the same
seed and style reference, and flag any drift.

Searched props are currently darkened in code with a check mark. The searched
sprites below replace that with real open/empty art, so keep them the same
size as the unsearched version or the prop will jump when searched.

## STYLE BLOCK — paste this into every prompt

Every prompt below starts with `[STYLE BLOCK]`. Replace it with this text:

```text
Single 2D game prop sprite for a dark Matrix-inspired stealth game, original
design, painted comic art matching semi-realistic character sprites,
straight-on front view with a slight hint of the top surface, camera at the
object's mid-height, no perspective distortion, deep green-black night
palette, key light from upper left, cool green rim light, cinematic, bold
readable silhouette at small phone size, one object only, centered, bottom of
the object on a flat baseline near the bottom, generous padding, true
transparent PNG background with alpha channel:
```

## Negative prompt — use with every image

```text
people, person, hands, character, text, letters, numbers, logo, brand,
label, sign, watermark, checkerboard, white background, room, wall, floor,
scenery, cast shadow, glow ring, light cone, reflection, multiple objects,
sprite sheet, grid, collage, cropped, cut off, touching edge, isometric,
top-down, cartoon, chibi, pixel art, blurry, washed out, daylight
```

## Batches, in order

- **Batch 1 — core interactive (15):** what the player hacks, hides behind,
  runs to and throws. Do these first; the game changes most from them.
- **Batch 2 — search props (16):** the eight prop kinds in code (`desk`,
  `copier`, `cabinet`, `safe`, `plant`, `server`, `locker`, `shelf`), each
  unsearched and searched.
- **Batch 3 — floor variants and dressing (11):** security, server and lobby
  versions plus background pieces. Nice, not blocking.

42 sprites total. Deliver a batch at a time so scale or style problems are
caught early, not after all 42.

## Batch 1 — core interactive

Terminals, camera, phones, elevator, hide doors, decoy and the two objective items. Terminals are 40 x 78 in code, phone booths 48 x 118, hide doors 72 x 164, the elevator 84 x 206.

### terminal-active.png
- In game: 40 x 78 px. Source canvas: 512 x 640 px.
- Note: Unhacked state. Screen must read bright at phone size.

```text
[STYLE BLOCK] a freestanding hackable computer terminal on a slim pedestal: dark gunmetal kiosk, angled keyboard shelf at waist height, upright monitor with a bright green (#46ff7a) screen showing only abstract glowing code bars and a simple circuit diagram, thin green edge lighting, small cable port at the base.
```

### terminal-hacked.png
- In game: 40 x 78 px. Source canvas: 512 x 640 px.
- Note: State variant of terminal-active. Only screen, lights and loose cable change. No word HACKED in the art; code can add it.

```text
[STYLE BLOCK] the EXACT same freestanding computer terminal, same framing and scale, now hacked: screen dim dark teal with one small pale-green check symbol made of light and a few faint dead code bars, edge lighting almost off, one cable hanging loose from the port.
```

### camera-ceiling.png
- In game: 22 x 20 (body) px. Source canvas: 512 x 512 px.
- Note: Mount touches the top padding line. Do NOT draw the light cone; the game sweeps it in code.

```text
[STYLE BLOCK] a compact ceiling-mounted security camera seen from the front-side: short ceiling mount at the very top, dark gunmetal housing, glass lens with a deep red center, one tiny red recording LED.
```

### phone-escape-off.png
- In game: 48 x 118 px. Source canvas: 512 x 768 px.
- Note: Escape phone before the Agent is on you. No sign or lettering.

```text
[STYLE BLOCK] a tall narrow wall-mounted payphone booth in a dark corporate tower: black-green metal frame, glass side panels, old corded handset on a cradle, coin/keypad plate, all lights off and dormant, muted green-grey metal.
```

### phone-escape-on.png
- In game: 48 x 118 px. Source canvas: 512 x 768 px.
- Note: State variant. Amber only. No glow rings around the booth; code draws them.

```text
[STYLE BLOCK] the EXACT same payphone booth, same framing and scale, now live: amber (#ffb340) light glowing from the top lamp and around the handset, warm reflections on the glass, handset slightly lifted by its ringing vibration.
```

### phone-ringing.png
- In game: 48 x 118 px. Source canvas: 512 x 768 px.
- Note: Green is the real exit, amber is escape. Never mix the colors.

```text
[STYLE BLOCK] the EXACT same payphone booth, same framing and scale, as the final exit: vivid green (#46ff7a) light flooding the top lamp and handset, green reflections on glass and metal, handset trembling on its cradle.
```

### elevator-closed.png
- In game: 84 x 206 px. Source canvas: 640 x 1024 px.
- Note: Much taller than the characters, as in code. No floor number; code draws labels.

```text
[STYLE BLOCK] a tall corporate elevator front with both brushed dark-steel doors fully closed: center seam, black-green stone surround, thin muted brass inlay, one small unlit indicator lamp above the doors, call plate at the side with no numbers or letters.
```

### elevator-open.png
- In game: 84 x 206 px. Source canvas: 640 x 1024 px.
- Note: State variant. Interior empty: no people, no text, no floor number.

```text
[STYLE BLOCK] the EXACT same elevator front, same framing and scale, doors fully open into a dark cab lit by green (#46ff7a) ceiling light: brushed steel cab walls, a rear handrail, faint green code-like light strips, indicator lamp bright green.
```

### hide-door-office.png
- In game: 72 x 164 px. Source canvas: 512 x 1024 px.
- Note: Runner hides fully behind it. Door must be opaque and closed.

```text
[STYLE BLOCK] a closed dark office closet door in its frame, deep green-black wood (#0c1610 / #16281a), two recessed panels, brushed handle on the right, thin green rim light on the frame.
```

### hide-door-security.png
- In game: 72 x 164 px. Source canvas: 512 x 1024 px.
- Note: Same door proportions as office version. No warning text.

```text
[STYLE BLOCK] a closed reinforced security-floor door in its frame, blue-black steel (#0a0f16 / #101826), two recessed panels, one horizontal red (#ff5040) security stripe, heavy handle on the right, scuffed kick plate.
```

### hide-door-servers.png
- In game: 72 x 164 px. Source canvas: 512 x 1024 px.
- Note: Same door proportions. Cyan is this floor's accent.

```text
[STYLE BLOCK] a closed server-floor maintenance door in its frame, near-black teal steel (#050b0d / #081417), ventilation slats glowing faint cyan (#37e0ff) near the top, recessed panels, handle on the right, frost on the lower edge.
```

### hide-door-lobby.png
- In game: 72 x 164 px. Source canvas: 512 x 1024 px.
- Note: Same door proportions. Gold, not bright yellow.

```text
[STYLE BLOCK] a closed grand lobby service door in its frame, dark olive-green wood (#141a12 / #1e2618), two recessed panels, muted gold (#ffb340) trim along the top, brass handle on the right.
```

### decoy-noisemaker.png
- In game: 8 x 8 in world (icon-large source) px. Source canvas: 512 x 512 px.
- Note: Drawn tiny in game, so one bold amber shape. No sound rings; code draws them.

```text
[STYLE BLOCK] a small thrown electronic noisemaker puck, three-quarter front view: black disc, amber (#ffb340) speaker grille and one bright amber LED, scratched metal rim.
```

### keycard.png
- In game: pickup/HUD, about 36 x 24 px. Source canvas: 640 x 512 px.
- Note: No name, photo, logo, numbers or text of any kind.

```text
[STYLE BLOCK] a corporate keycard floating flat to camera, matte black-green card, glowing green circuit traces and one gold contact chip, worn edges.
```

### manifest-drive.png
- In game: pickup/HUD, about 32 x 16 px. Source canvas: 640 x 512 px.
- Note: The manifest. No brand, logo or text.

```text
[STYLE BLOCK] a rugged encrypted data drive, three-quarter front view: black metal USB-style drive, cyan-green status light, exposed circuit detail under a smoked shell, short braided lanyard loop.
```

## Batch 2 — search props

The eight `kind` values in the level files. In code: desk 60 x 66, copier 48 x 58, cabinet 40 x 84, safe 44 x 62, planter about 44 x 60, server 48 x 96, locker 48 x 88, shelves 60 x 76. Generate each pair together.

### desk-office.png
- In game: 60 x 66 px. Source canvas: 640 x 640 px.
- Note: Reception and cubicle desks. Monitor is part of the sprite.

```text
[STYLE BLOCK] an office desk with one drawer pedestal, a desktop computer monitor showing abstract green code bars, keyboard, a small desk phone and a neat stack of blank folders, dark grey-green laminate.
```

### desk-office-searched.png
- In game: 60 x 66 px. Source canvas: 640 x 640 px.
- Note: Searched/empty state. Only drawer, folders and screen change.

```text
[STYLE BLOCK] the EXACT same office desk and computer, same framing, after being searched: drawer pulled open and empty, folders fanned out, monitor screen dimmer.
```

### copier.png
- In game: 48 x 58 px. Source canvas: 512 x 640 px.
- Note: Feet/base must reach the baseline; current code copier floats, the sprite must not.

```text
[STYLE BLOCK] a bulky office copier-printer, pale grey-green body gone grimy in dark light, glass lid, paper tray with blank pages, one small green status light, control panel with abstract lights only.
```

### copier-searched.png
- In game: 48 x 58 px. Source canvas: 512 x 640 px.
- Note: Searched/empty state.

```text
[STYLE BLOCK] the EXACT same copier, same framing, after being searched: lid raised, paper tray pulled out empty, status light amber.
```

### filing-cabinet.png
- In game: 40 x 84 px. Source canvas: 512 x 768 px.
- Note: Blank labels only.

```text
[STYLE BLOCK] a tall four-drawer steel filing cabinet, desaturated green-grey metal, recessed handles, blank label holders, scuffs and one dented corner.
```

### filing-cabinet-searched.png
- In game: 40 x 84 px. Source canvas: 512 x 768 px.
- Note: Searched/empty state.

```text
[STYLE BLOCK] the EXACT same filing cabinet, same framing, after being searched: second drawer open and empty, a few blank folders tilted inside.
```

### safe.png
- In game: 44 x 62 px. Source canvas: 512 x 640 px.
- Note: Glass-office, security and data safe base.

```text
[STYLE BLOCK] a heavy floor safe, charcoal steel, thick door, round combination dial with no numbers, three-spoke handle, one tiny amber indicator light.
```

### safe-searched.png
- In game: 44 x 62 px. Source canvas: 512 x 640 px.
- Note: Searched/empty state. Keep total width close to closed version.

```text
[STYLE BLOCK] the EXACT same safe, same framing, door swung open toward camera-left revealing an empty dark interior and one empty shelf.
```

### planter-office.png
- In game: 44 x 60 px. Source canvas: 512 x 640 px.
- Note: Search spot, so it must read as an object, not background.

```text
[STYLE BLOCK] a corporate planter with a dark bronze pot and tall glossy green leaves, moody rim light, a few leaves catching green light.
```

### planter-office-searched.png
- In game: 44 x 60 px. Source canvas: 512 x 640 px.
- Note: Searched/empty state.

```text
[STYLE BLOCK] the EXACT same planter, same framing, leaves parted in the middle and soil disturbed after a search.
```

### server-rack.png
- In game: 48 x 96 px. Source canvas: 512 x 768 px.
- Note: Office server rack. LEDs are dots, never text.

```text
[STYLE BLOCK] a tall server rack, black cabinet with mesh door, six server units, green (#46ff7a) status LEDs and dark vents, thin green edge light.
```

### server-rack-searched.png
- In game: 48 x 96 px. Source canvas: 512 x 768 px.
- Note: Searched/empty state.

```text
[STYLE BLOCK] the EXACT same server rack, same framing, mesh door ajar, one server unit slid out with an empty drive bay, several LEDs dark.
```

### locker.png
- In game: 48 x 88 px. Source canvas: 512 x 768 px.
- Note: Break-room, security and tool locker base.

```text
[STYLE BLOCK] a pair of tall steel lockers, dark green-grey, ventilation slots, recessed handles, blank number plates, scuffed bases.
```

### locker-searched.png
- In game: 48 x 88 px. Source canvas: 512 x 768 px.
- Note: Searched/empty state.

```text
[STYLE BLOCK] the EXACT same pair of lockers, same framing, right door open on an empty interior with one bare hook.
```

### storage-shelves.png
- In game: 60 x 76 px. Source canvas: 640 x 768 px.
- Note: No writing on any box.

```text
[STYLE BLOCK] industrial storage shelves, three dark steel shelves with blank archive boxes in muted brown, slate blue and burgundy, one coiled cable.
```

### storage-shelves-searched.png
- In game: 60 x 76 px. Source canvas: 640 x 768 px.
- Note: Searched/empty state.

```text
[STYLE BLOCK] the EXACT same storage shelves, same framing, one archive box open and empty, another pulled halfway out.
```

## Batch 3 — floor variants and dressing

Same footprints as the props they replace, so code can swap by floor theme. Background pieces stay darker and lower contrast than interactive props.

### desk-checkpoint-security.png
- In game: 60 x 66 px. Source canvas: 640 x 640 px.
- Note: Floor 9 variant of the desk. Camera feeds are shapes, no faces, no text.

```text
[STYLE BLOCK] a security checkpoint desk, blue-black steel (#0a0f16), two monitors with abstract blue camera feeds and one red recording dot, badge reader with red light, hazard-yellow edge stripe.
```

### monitor-bank-security.png
- In game: 48 x 96 px. Source canvas: 512 x 768 px.
- Note: Floor 9 search spot currently drawn as a server. No people in the feeds.

```text
[STYLE BLOCK] a standing bank of six security monitors in a black frame, abstract blue and red surveillance images of empty corridors, small red LEDs, cables dropping from the base.
```

### monitor-wall-panel.png
- In game: 50 x 38 each, tiled by code px. Source canvas: 640 x 512 px.
- Note: Background dressing. Flat front view, no stand, no text.

```text
[STYLE BLOCK] one wall-mounted security monitor, black bezel, abstract blue surveillance image of an empty corridor with a few glowing data bars and one red dot.
```

### server-rack-cyan.png
- In game: 48 x 96 px. Source canvas: 512 x 768 px.
- Note: Floor 5 search racks.

```text
[STYLE BLOCK] a tall server rack in a cold dark server hall, near-black teal cabinet, cyan (#37e0ff) and green status LEDs, frost on vents, cyan and green cable bundles dropping to the floor.
```

### server-rack-backdrop.png
- In game: 118 x about 304, tiled by code px. Source canvas: 640 x 1024 px.
- Note: Background only. Edges must tile cleanly side by side.

```text
[STYLE BLOCK] a wide wall of server racks seen straight on, near-black teal cabinets, nine rows of units, sparse cyan and green LEDs, very dark and low contrast so characters stand out in front.
```

### desk-reception-lobby.png
- In game: 60 x 66 px. Source canvas: 640 x 640 px.
- Note: Floor 1 desks. No hotel name or lettering.

```text
[STYLE BLOCK] a grand lobby reception desk, dark stone and olive-green wood, muted gold (#ffb340) trim, one slim monitor with abstract green bars, a brass desk lamp.
```

### planter-lobby.png
- In game: 44 x 60 px. Source canvas: 512 x 640 px.
- Note: Floor 1 planters.

```text
[STYLE BLOCK] a grand lobby planter, dark stone pot with gold band, tall palm-like green leaves catching warm gold light.
```

### lobby-column.png
- In game: 34 x full floor height px. Source canvas: 512 x 1024 px.
- Note: Background dressing. Vertical, symmetrical, no scenery.

```text
[STYLE BLOCK] one tall marble lobby column straight on, dark green-grey marble, thin gold inlay lines, simple capital at top and plinth at bottom.
```

### cubicle-partition.png
- In game: about 90 x 92 px. Source canvas: 768 x 768 px.
- Note: Dressing for the cubicles room. Blank chart, no readable text.

```text
[STYLE BLOCK] an office cubicle partition with frosted green glass upper panel, dark fabric lower panel, one pinned blank chart made of abstract bars, aluminium frame.
```

### ceiling-light-strip.png
- In game: 120 x 6 px. Source canvas: 1024 x 256 px.
- Note: Fixture only. Do NOT draw the light cone or floor pool; code draws them.

```text
[STYLE BLOCK] a long slim ceiling light strip straight on, dark housing, bright pale-green diffuser.
```

### elevator-door-leaf.png
- In game: full-screen transition, one leaf px. Source canvas: 768 x 1024 px.
- Note: For the elevator ride transition. No counter, number or text; code draws them.

```text
[STYLE BLOCK] one brushed dark-steel elevator door leaf filling the frame, vertical panel seams, green-black reflections, worn lower edge.
```

## Delivery checklist

Before sending a batch, check every file:

- [ ] Filename exactly as listed
- [ ] One prop, transparent PNG (open it on dark green — no box, no halo)
- [ ] Nothing cropped, padding on all sides
- [ ] No text, logo, numbers or people anywhere
- [ ] No baked shadow, cone, ring or floor
- [ ] Bottom on the baseline; tall props still tall, small props still small
- [ ] State pairs side by side: same object, same size, only the state changed
- [ ] Shrunk to its in-game size it still reads in one glance
- [ ] Colors obey the meanings: green go, amber escape, red danger, cyan servers

## Naming table

| Batch | Files |
|---|---|
| 1 | terminal-active, terminal-hacked, camera-ceiling, phone-escape-off, phone-escape-on, phone-ringing, elevator-closed, elevator-open, hide-door-office, hide-door-security, hide-door-servers, hide-door-lobby, decoy-noisemaker, keycard, manifest-drive |
| 2 | desk-office, desk-office-searched, copier, copier-searched, filing-cabinet, filing-cabinet-searched, safe, safe-searched, planter-office, planter-office-searched, server-rack, server-rack-searched, locker, locker-searched, storage-shelves, storage-shelves-searched |
| 3 | desk-checkpoint-security, monitor-bank-security, monitor-wall-panel, server-rack-cyan, server-rack-backdrop, desk-reception-lobby, planter-lobby, lobby-column, cubicle-partition, ceiling-light-strip, elevator-door-leaf |

All `.png`. Implementation note for Bruno/Cliff, not the generator: sprites
need code-drawn fallbacks kept, anchors at the prop's code `x` and `FLOOR`
seam (hide doors and phones extend to the character ground line), and CODE
vision stays code-drawn nodes — it must never reveal which spot holds the
keycard or drive.
