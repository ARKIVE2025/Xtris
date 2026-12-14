# XTRIX NPC sprites — generator brief

Hand this whole file to the image generator, with the existing Runner and
Agent sprites as style references. D.L. asked on 2026-12-13 for serious
graphic improvements to the NPCs and offered to have them made with the same
generator that made the Runner, Agent and props, so the style stays one game.

Checked against the code on `main` at SW v58, commit
`d59a6920dbf21f21c3e9d26e6508300ea026b06e` (Bruno: Board 3 Board 1 controls,
hotel NPCs, Agent possession/chase), in `js/game.js`, `levels/level1-4.js`,
`js/board3.js`, `js/board2.js`, `js/ship.js`, `js/phone.js` and
`js/characters.js`. This is a docs-only brief: no game code was changed for it.

## The game, in one paragraph

XTRIX is an original, dark, Matrix-inspired stealth game for a phone in
landscape. A Runner slips through a corporate tower and then a hotel at night
while an Agent secretly possesses ordinary people and hunts them. It is a
side-scrolling 2D game: everybody walks left and right in exact side profile.
The Runners and transformed Agent already have painted sprites made by D.L.;
the NPCs are still flat code-drawn figures, and they look smaller and cheaper
than everybody else. These sprites fix that. Art must match the existing
Runner and Agent sprites: painted comic art, semi-realistic, cinematic night
lighting, deep green-black shadows, a cool rim light, readable silhouettes at
small phone size. Original designs only — no film logos, costumes, faces,
names or quotes.

**Attach the Runner idle/walk and Agent idle sprites as style references for
every generation** if the generator accepts references. Match their painting,
proportions, lighting and level of detail. Do not copy their faces, coats or
costumes: NPCs are ordinary people, not heroes and not Agents.

## What is actually in the code today

### Board 1 — Meridian Office (`js/game.js`, all four floors)

- **7 workers on every floor** (`workers:7` in each level file): Floor 14
  Office, Floor 9 Security, Floor 5 Servers, Floor 1 Lobby. Today all four
  floors reuse the same 7 flat color looks (`WORKER_LOOKS`); there are no
  floor uniforms in code yet.
- **One worker is secretly the Agent's host.** The host is picked from the
  workers, can be re-possessed into someone else, and is drawn exactly like
  the worker he is inside until the existing glitch/transform. In CODE vision
  ordinary people are green and the host/Agent burns red-white.
- **Two depth lanes.** `FLOOR` is the wall/floor seam, 64 px above the bottom
  of the canvas (default canvas 960 x 420, resized to the phone). Back lane
  feet at `FLOOR+4`, front lane / Runner / Agent feet at `FLOOR+14`. Lane is
  `i%2`, so the same cast is split across both lanes; nobody needs separate
  back-lane art.
- **States are only idle and walk.** A worker pauses 1-4 seconds
  (`moving:false`), then walks to a new target at 42-68 px/s
  (`moving:true`, `phase += dt*11`). Facing is `dir` -1/+1 and left is a
  mirror flip in code, exactly like the Runner and Agent. No crouch, search,
  hack, run, caught or death pose exists for a worker, so none is requested.
  One walk pose plus the code bob is the same system the Runner/Agent use.
- **Current flat size is the problem, not the target.** The code figure is
  101 units crown-to-sole, drawn at scale 0.95 in front (about **96 px**,
  alpha 0.92) and 0.90 in back (about **91 px**, alpha 0.78). The Runner
  idle sprite is **114 px** crown-to-sole (female about 113 px) and the
  transformed Agent about **122 px**. NPCs must not stay a head shorter than
  the Runner.

**Board 1 integration target (use the per-person height in each prompt):**
front lane **108-113 px** crown-to-sole depending on the person, feet on
`FLOOR+14`; back lane the same sprite at about 95% of that height (roughly
103-107 px), feet on `FLOOR+4`, slightly dimmer. That puts ordinary adults
beside the 114 px Runner without making anybody rival the 122 px Agent.
Scale by measured crown-to-sole in the art, never by canvas height.

### Board 3 — The Switchboard hotel (`js/board3.js`, v58)

The actual v58 roster is the same **4 NPCs on every hotel floor** (Lobby,
Guest Floors, Penthouse, Roof), on one lane. No other hotel roles are drawn,
so no other hotel roles are requested:

| Role in code | Starts at x | First direction | Current flat color |
|---|---:|---|---|
| `CONCIERGE` | 700 | right | `#5b2333` |
| `GUEST` | 1250 | left | `#333a45` |
| `HOUSEKEEPING` | 1650 | right | `#274b63` |
| `BELLHOP` | 2200 | left | `#333a45` |

- Canvas is fixed **1100 x 420**; world 2600; everybody's ground line is
  `ry = H-90` (**y 330**). There are no depth lanes in Board 3.
- NPCs patrol continuously at **55 px/s** between x 200 and x 2400 and flip
  at the ends. Current code has no NPC pause, so **walk is the pose seen
  today**; idle is still requested for each person so integration can add a
  pause or a still moment without new art, and so every character is approved
  standing before the walk is made. Role labels are drawn in code above the
  head; never bake a label into the art.
- Trace rises near people; at Trace 55 the host is removed and the Agent
  chases. CODE vision today is a cyan wash plus code labels (`HOST` in red,
  `CODE` in cyan), not a sprite silhouette.
- **Current flat size is badly mismatched.** The NPC shape reaches 128 px
  above the ground line and its body stops 6 px short of it (about **122 px**
  of figure, floating); the flat Agent reaches 140 px (about 134 px of
  figure). The real Runner sprite is drawn at scale 0.82 of its 2x art:
  male idle about **187 px**, male run about 178 px, female idle about
  186 px. That is why the hotel people look small and flat beside the Runner.

**Board 3 integration target (use the per-person height in each prompt):**
**178-184 px** crown-to-sole, soles exactly on `y 330`, beside the roughly
187 px Runner. If integration instead rescales the Runner, rescale the NPCs
and Agent by the same factor and keep these ratios; do not put the new art
back at 122-128 px. Labels, shadows and CODE treatment stay in code.

> **Gameplay tell to fix separately in code — do not bake it into art.**
> In v58 the Board 3 host is always `HOUSEKEEPING` (`host:true` is fixed in
> the roster, on every floor). Once a player learns that, the secret is gone
> before CODE vision or the transform. The housekeeper below is therefore
> deliberately the most ordinary person in the hotel: no sinister face, no
> glow, no sunglasses, no earpiece, no special color. Randomizing the host
> among the four is a code fix for Bruno/Cliff, not part of this docs pass
> and not something the generator should hint at.

### The transformed Agent — no new design

Board 3's flat black Agent shape should be replaced at integration with
**D.L.'s existing Agent sprites** (`js/agent-sprites.js`: idle, walk, chase,
transform, grab), the same design as Board 1. There is deliberately **no
Agent prompt in this file**. Integration note: the existing Agent idle is
about 122 px at Board 1 scale against the 114 px Runner (about 1.07x), so at
Board 3's roughly 187 px Runner he belongs near **195-200 px** crown-to-sole,
soles on `y 330` — not the current flat 134 px. Chase is the moving pose;
trapped can hold idle/walk behind the existing code label. Gameplay, speed
and catch distance do not change because the art got honest.

### Board 2 and the ship — no flat NPCs

Board 2 (`js/board2.js`) has no code-drawn people: the ship hub is painted
Runner art, Capability uses the real Runner/Agent sprites, and the Operator
is text only (`☎ OPERATOR` panels; the phone HUD in `js/phone.js` is also
text). `js/ship.js` is the chair/bridge front end, with no crew figures.
Captain and Mechanic exist only as placeholder cast entries in
`js/characters.js`, with no locked look, so they are not requested here. One
**optional** Operator portrait is at the end, only if D.L. wants a face on the
voice; it is not needed to fix the NPCs.

## Floor palettes (from the level files)

| Floor | Place | Walls | Floor | Accent | People should read as |
|---|---|---|---|---|---|
| 14 | Office | `#0c1610` / `#16281a` | `#1c261d` | green `#46ff7a` | Night office staff, muted business clothes |
| 9 | Security | `#0a0f16` / `#101826` | `#141a24` | red `#ff5040` | Blue-black uniforms, one muted red stripe |
| 5 | Servers | `#050b0d` / `#081417` | `#0c1618` | cyan `#37e0ff` | Cold-room techs, teal work clothes, cyan piping |
| 1 | Lobby | `#141a12` / `#1e2618` | `#232a1e` | gold `#ffb340` | Reception and visitors, olive and muted gold |
| Board 3 | Hotel | painted floors | carpet / roof | green, amber, red | Burgundy, green-black and gold hotel staff; one guest |

Color meanings never change: **green = system / go, amber = escape phone and
decoy, red = cameras and danger, cyan = server floor and CODE vision.** NPC
clothes stay muted. Nobody glows green, cyan or red; glow is gameplay, and
the game adds it in code.

## Hard rules — every image, no exceptions

These come from real failures with the character sheets (JPEGs with baked
checkerboards, poses touching, clipped coats) and from how possession works.

1. **ONE character, ONE pose, ONE image.** No sheets, no grids, no pairs, no
   extra people, reflections, scenery, furniture or props beyond the one
   small held item named in the prompt.
2. **Exact side profile, facing right.** Not three-quarter, not front, not
   looking at the camera. The game mirrors the sprite for left, so anything
   readable or one-sided will flip: no text, no logos, no numbers, no
   insignia with letters, badges and name plates blank.
3. **Full body, nothing cropped.** Crown, hands, coat hems and both shoes
   fully visible, at least 64 px of clear padding on every side. Nothing
   touches a canvas edge. Canvas 640 x 1024 px, person about 880 px
   crown-to-sole, centered left-to-right.
4. **True transparent PNG with an alpha channel.** Not a checkerboard, not
   white, not a dark room. If the tool truly cannot do alpha, use one flat
   solid magenta `#FF00FF` background and say so — never a checkerboard,
   never a gradient, never magenta anywhere on the person.
5. **No text at all.** No labels, logos, brand names, numbers, signs,
   watermarks or writing on badges, folders, bags or uniforms.
6. **No baked shadow, floor, glow ring, light cone, reflection or outline
   halo.** The game draws contact shadows, labels, CODE color and glitches
   in code. Rim light belongs on the person only.
7. **Baseline:** the soles sit on one flat line 64 px above the canvas
   bottom. Idle: both soles on it. Walk: the forward heel and rear toe touch
   it. Nobody floats, nobody sinks.
8. **Same person across idle and walk.** Generate idle first, then upload
   that exact idle as the reference for the walk. Same face, hair, build,
   clothing, colors, badge, held item, scale and head size; only the pose
   changes. Do not resize the walk to a different anatomical scale because
   a stride is wider or a head sits slightly lower.
9. **The secret host is ordinary.** Any Board 1 worker can be possessed, and
   the Board 3 housekeeper currently is. No NPC gets sunglasses, an Agent
   earpiece, a black Agent suit, glowing eyes, a sinister expression, a
   special aura or a unique danger color. Before the existing glitch/CODE
   rules, there must be no visual tell at all.
10. **Same light every time:** key light from upper left, cool green rim
    light from the right, dark night exposure, matching the Runner/Agent
    references. Hotel staff may take a warmer amber edge from the sconces,
    but keep the same key light and green-black shadows.
11. **Diverse, believable adults.** Keep the age, build, skin, hair and
    clothing in each prompt. Ordinary tired people on a night shift, not
    fashion models, not superheroes, not caricatures. Correct hands and
    feet: two arms, two legs, no extra or fused limbs.
12. **Exact filename** from the heading, lowercase, as written.
13. Source art is far larger than the phone sprite. Draw detail that
    survives being shrunk to about 110 px (Board 1) or 180 px (Board 3):
    bold silhouette, clear hair shape, one readable clothing color, no fine
    print or tiny clutter.

## STYLE BLOCK — paste this into every prompt

Every prompt below starts with `[STYLE BLOCK]`. Replace it with this text:

```text
Single full-body 2D game character sprite for a dark Matrix-inspired stealth
game, original design, painted comic art matching the attached semi-realistic
Runner and Agent character sprites in painting, proportions, lighting and
detail, exact side profile facing right, deep green-black night palette, key
light from upper left, cool green rim light on the person only, cinematic,
bold readable silhouette at small phone size, one ordinary adult only,
centered, soles on a flat baseline near the bottom, generous padding, true
transparent PNG background with alpha channel:
```

## Negative prompt — use with every image

```text
multiple people, second person, crowd, sprite sheet, grid, collage, pair of
poses, front view, three-quarter view, looking at camera, facing left, text,
letters, numbers, logo, brand, label, name tag text, sign, watermark,
checkerboard, white background, room, wall, floor, scenery, furniture, cast
shadow, glow ring, light cone, reflection, aura, glowing eyes, sunglasses,
earpiece, black agent suit, weapon, gun, sinister, heroic pose, running,
jumping, cropped, cut off, touching edge, extra limbs, extra fingers, fused
legs, cartoon, chibi, pixel art, blurry, washed out, daylight
```

## Batches, in order

- **TEST 3 FIRST (3):** one office worker idle, the same worker walk, one
  security guard idle. Send these back before making anything else, so
  style, profile, transparency, baseline and same-person drift are caught
  on 3 images, not 46.
- **Batch 1 — Board 1 office cast (12):** the other six office workers, idle
  and walk. With the test worker that is the full 7-person cast the code
  spawns today, and the game is fixed on every floor even if nothing else
  is ever made.
- **Batch 2 — Board 3 hotel (8):** the actual v58 concierge, guest,
  housekeeping and bellhop, idle and walk.
- **Batch 3 — Security and Servers (15):** the test guard's walk, three more
  security staff, and four server techs, idle and walk.
- **Batch 4 — Lobby (8):** four lobby people, idle and walk.
- **Optional (1):** Operator portrait, only if D.L. wants a face on the voice.

46 required sprites, 47 with the optional portrait. Floor variants are
deliberately 4 floor-specific people per themed floor, not 7 new people per
floor: at integration each themed floor can field its 4 uniformed people plus
3 of the core office cast, which keeps 7 distinct people on the floor, keeps
the host unpredictable, and does not ask the generator for 28 office-tower
characters. Office keeps all 7 core workers. If D.L. later wants a floor in
full uniform, that is a second brief, not a silent expansion of this one.

Deliver a batch at a time. Do not rename, resize or compress the files into
JPEGs; integration will clean, measure, anchor and optimize them.

## TEST 3 FIRST

Make only these three, in this order, and send them back for a scale and style check. The walk must use the finished office idle as its reference image.

### npc-office-01-idle.png
- In game: 111 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk.

```text
[STYLE BLOCK] a 38-year-old Black woman with deep brown skin, black box braids gathered into a low bun, average athletic build, wearing a slate-blue blazer (#31435a) over a pale grey-green blouse, charcoal trousers (#1c2126), black low ankle boots, and a blank pale ID badge on a dark lanyard. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-office-01-walk.png
- In game: 111 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this.

```text
[STYLE BLOCK] a 38-year-old Black woman with deep brown skin, black box braids gathered into a low bun, average athletic build, wearing a slate-blue blazer (#31435a) over a pale grey-green blouse, charcoal trousers (#1c2126), black low ankle boots, and a blank pale ID badge on a dark lanyard. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-security-01-idle.png
- In game: 113 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. No weapon, no sunglasses, no earpiece: a guard, not an Agent.

```text
[STYLE BLOCK] a 42-year-old Black man with deep brown skin, very short black hair and a short salt-and-pepper beard, tall broad build, wearing a blue-black corporate security uniform (#101826) with a structured jacket, one narrow muted-red chest stripe (#ff5040), dark trousers, black boots, a blank silver badge with no letters or numbers, and a small shoulder radio. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

## Batch 1 — Board 1 office cast

The remaining six of the 7 workers in `WORKER_LOOKS`, keeping each look's clothing colors. Any one of the seven can be the secret host, so nobody is dressed or lit like a villain.

### npc-office-02-idle.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk.

```text
[STYLE BLOCK] a 31-year-old South Asian man with medium brown skin, short black hair and a neat short beard, slim build, wearing a burgundy blazer (#59323a) over a dark grey shirt, black-brown trousers (#241c1e), brown dress shoes, and a blank pale ID badge clipped at his belt. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-office-02-walk.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this.

```text
[STYLE BLOCK] a 31-year-old South Asian man with medium brown skin, short black hair and a neat short beard, slim build, wearing a burgundy blazer (#59323a) over a dark grey shirt, black-brown trousers (#241c1e), brown dress shoes, and a blank pale ID badge clipped at his belt. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-office-03-idle.png
- In game: 109 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk.

```text
[STYLE BLOCK] a 45-year-old white woman with light skin, shoulder-length auburn hair worn loose, soft average build, wearing a sage-green cardigan-jacket (#3d4a42) over a cream top, dark olive trousers (#20261f), black flat shoes, and thin round eyeglasses. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-office-03-walk.png
- In game: 109 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this.

```text
[STYLE BLOCK] a 45-year-old white woman with light skin, shoulder-length auburn hair worn loose, soft average build, wearing a sage-green cardigan-jacket (#3d4a42) over a cream top, dark olive trousers (#20261f), black flat shoes, and thin round eyeglasses. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-office-04-idle.png
- In game: 112 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk.

```text
[STYLE BLOCK] a 29-year-old Latino man with warm brown skin, short dark wavy hair, broad shoulders, wearing a brown tweed jacket (#5a4632) over a black crew-neck shirt, dark brown trousers (#262019), black shoes, and holding one plain blank manila folder flat against his near thigh. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-office-04-walk.png
- In game: 112 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this.

```text
[STYLE BLOCK] a 29-year-old Latino man with warm brown skin, short dark wavy hair, broad shoulders, wearing a brown tweed jacket (#5a4632) over a black crew-neck shirt, dark brown trousers (#262019), black shoes, and holding one plain blank manila folder flat against his near thigh. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-office-05-idle.png
- In game: 108 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk.

```text
[STYLE BLOCK] a 62-year-old white man with light skin, short silver-grey hair and a trimmed grey moustache, slightly stooped average build, wearing a grey-green jacket (#39413a) over a muted blue shirt, charcoal trousers (#1a1e1a), worn black shoes, and rectangular eyeglasses. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-office-05-walk.png
- In game: 108 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this.

```text
[STYLE BLOCK] a 62-year-old white man with light skin, short silver-grey hair and a trimmed grey moustache, slightly stooped average build, wearing a grey-green jacket (#39413a) over a muted blue shirt, charcoal trousers (#1a1e1a), worn black shoes, and rectangular eyeglasses. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-office-06-idle.png
- In game: 109 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk.

```text
[STYLE BLOCK] a 34-year-old East Asian woman with light-medium skin, straight black hair in a low ponytail, slim build, wearing a steel-blue tailored jacket (#2c3e50) over a dark teal top, black straight trousers (#181d24), black loafers, and a blank pale ID badge on a dark lanyard. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-office-06-walk.png
- In game: 109 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this.

```text
[STYLE BLOCK] a 34-year-old East Asian woman with light-medium skin, straight black hair in a low ponytail, slim build, wearing a steel-blue tailored jacket (#2c3e50) over a dark teal top, black straight trousers (#181d24), black loafers, and a blank pale ID badge on a dark lanyard. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-office-07-idle.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk.

```text
[STYLE BLOCK] a 41-year-old Middle Eastern woman with olive skin, long dark curly hair worn over one shoulder, curvy build, wearing a plum blazer (#4a3a5a) over a black top, dark plum-black trousers (#201a26), black ankle boots, and small plain gold hoop earrings. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-office-07-walk.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this.

```text
[STYLE BLOCK] a 41-year-old Middle Eastern woman with olive skin, long dark curly hair worn over one shoulder, curvy build, wearing a plum blazer (#4a3a5a) over a black top, dark plum-black trousers (#201a26), black ankle boots, and small plain gold hoop earrings. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

## Batch 2 — Board 3 hotel

The exact four roles in v58, same people on all four hotel floors. Warmer amber edge light from the hotel sconces is welcome; the key light, green-black shadows and painting stay with the Runner/Agent references. No carts, no luggage, no scenery: they patrol a side-scrolling floor and flip left/right.

### npc-hotel-concierge-idle.png
- In game: 184 px crown-to-sole on the Board 3 ground line (Runner about 187 px). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. Role in code: `CONCIERGE`; the game draws that label, so no label in the art.

```text
[STYLE BLOCK] a 44-year-old Black man with deep brown skin, short black hair with grey at the temples and a neat short beard, tall elegant build, wearing a deep burgundy hotel concierge tailcoat-style jacket (#5b2333) with muted gold buttons and trim, cream shirt, dark green-black waistcoat, charcoal trousers, polished black shoes, and a blank gold name plate with no letters. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-hotel-concierge-walk.png
- In game: 184 px crown-to-sole on the Board 3 ground line (Runner about 187 px). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. Role in code: `CONCIERGE`; the game draws that label, so no label in the art.

```text
[STYLE BLOCK] a 44-year-old Black man with deep brown skin, short black hair with grey at the temples and a neat short beard, tall elegant build, wearing a deep burgundy hotel concierge tailcoat-style jacket (#5b2333) with muted gold buttons and trim, cream shirt, dark green-black waistcoat, charcoal trousers, polished black shoes, and a blank gold name plate with no letters. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-hotel-guest-idle.png
- In game: 180 px crown-to-sole on the Board 3 ground line (Runner about 187 px). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. Role in code: `GUEST`; the game draws that label, so no label in the art.

```text
[STYLE BLOCK] a 37-year-old East Asian woman with light-medium skin, long straight black hair, slim build, wearing an elegant slate-grey travelling coat (#333a45) over a deep green dress, dark tights, black ankle boots, and carrying one plain small dark handbag low in her near hand. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-hotel-guest-walk.png
- In game: 180 px crown-to-sole on the Board 3 ground line (Runner about 187 px). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. Role in code: `GUEST`; the game draws that label, so no label in the art.

```text
[STYLE BLOCK] a 37-year-old East Asian woman with light-medium skin, long straight black hair, slim build, wearing an elegant slate-grey travelling coat (#333a45) over a deep green dress, dark tights, black ankle boots, and carrying one plain small dark handbag low in her near hand. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-hotel-housekeeping-idle.png
- In game: 178 px crown-to-sole on the Board 3 ground line (Runner about 187 px). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. Role in code: `HOUSEKEEPING`; the game draws that label, so no label in the art. She is currently the fixed host in code and must still look completely ordinary — no tell of any kind.

```text
[STYLE BLOCK] a 46-year-old Latina woman with warm brown skin, black hair with a few grey strands in a practical bun, sturdy ordinary build, wearing a muted blue hotel housekeeping dress-uniform (#274b63) with a clean pale grey apron, dark trousers underneath, black work shoes, and a blank pale ID badge; completely ordinary and tired on a night shift, with no sinister expression and no special glow or marking. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-hotel-housekeeping-walk.png
- In game: 178 px crown-to-sole on the Board 3 ground line (Runner about 187 px). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. Role in code: `HOUSEKEEPING`; the game draws that label, so no label in the art. She is currently the fixed host in code and must still look completely ordinary — no tell of any kind.

```text
[STYLE BLOCK] a 46-year-old Latina woman with warm brown skin, black hair with a few grey strands in a practical bun, sturdy ordinary build, wearing a muted blue hotel housekeeping dress-uniform (#274b63) with a clean pale grey apron, dark trousers underneath, black work shoes, and a blank pale ID badge; completely ordinary and tired on a night shift, with no sinister expression and no special glow or marking. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-hotel-bellhop-idle.png
- In game: 182 px crown-to-sole on the Board 3 ground line (Runner about 187 px). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. Role in code: `BELLHOP`; the game draws that label, so no label in the art.

```text
[STYLE BLOCK] a 26-year-old white man with light skin, short reddish-brown hair, slim athletic build, wearing a dark green-black hotel bellhop jacket with muted gold braid and buttons, charcoal trousers with a thin gold side stripe, polished black shoes, and a blank gold name plate with no letters; no cap, no luggage cart. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-hotel-bellhop-walk.png
- In game: 182 px crown-to-sole on the Board 3 ground line (Runner about 187 px). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. Role in code: `BELLHOP`; the game draws that label, so no label in the art.

```text
[STYLE BLOCK] a 26-year-old white man with light skin, short reddish-brown hair, slim athletic build, wearing a dark green-black hotel bellhop jacket with muted gold braid and buttons, charcoal trousers with a thin gold side stripe, polished black shoes, and a blank gold name plate with no letters; no cap, no luggage cart. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

## Batch 3 — Security and Servers

Floor 9 and Floor 5 uniforms. Security red and server cyan are thin muted accents only; red still means cameras and danger, cyan still means servers and CODE vision, and no person glows.

### npc-security-01-walk.png
- In game: 113 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. No weapon, no sunglasses, no earpiece.

```text
[STYLE BLOCK] a 42-year-old Black man with deep brown skin, very short black hair and a short salt-and-pepper beard, tall broad build, wearing a blue-black corporate security uniform (#101826) with a structured jacket, one narrow muted-red chest stripe (#ff5040), dark trousers, black boots, a blank silver badge with no letters or numbers, and a small shoulder radio. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-security-02-idle.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. No weapon, no sunglasses, no earpiece.

```text
[STYLE BLOCK] a 36-year-old Latina woman with warm brown skin, black hair in a tight bun, strong average build, wearing a blue-black corporate security uniform (#101826) with a structured jacket, one narrow muted-red chest stripe (#ff5040), dark trousers, black boots, a blank silver badge with no letters or numbers, and a utility belt with a radio and keys. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-security-02-walk.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. No weapon, no sunglasses, no earpiece.

```text
[STYLE BLOCK] a 36-year-old Latina woman with warm brown skin, black hair in a tight bun, strong average build, wearing a blue-black corporate security uniform (#101826) with a structured jacket, one narrow muted-red chest stripe (#ff5040), dark trousers, black boots, a blank silver badge with no letters or numbers, and a utility belt with a radio and keys. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-security-03-idle.png
- In game: 109 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. No weapon, no sunglasses, no earpiece.

```text
[STYLE BLOCK] a 52-year-old white man with light skin, thinning grey-brown hair, heavy-set build, wearing a blue-black security sweater uniform (#0a0f16) with reinforced shoulders, one narrow muted-red stripe (#ff5040), dark trousers, black boots, a blank pale ID badge, and a small shoulder radio. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-security-03-walk.png
- In game: 109 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. No weapon, no sunglasses, no earpiece.

```text
[STYLE BLOCK] a 52-year-old white man with light skin, thinning grey-brown hair, heavy-set build, wearing a blue-black security sweater uniform (#0a0f16) with reinforced shoulders, one narrow muted-red stripe (#ff5040), dark trousers, black boots, a blank pale ID badge, and a small shoulder radio. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-security-04-idle.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. No weapon, no sunglasses, no earpiece.

```text
[STYLE BLOCK] a 28-year-old East Asian man with light-medium skin, short black hair, slim build, wearing a blue-black security control-room uniform (#101826) with a zip jacket, one narrow muted-red chest stripe (#ff5040), dark trousers, black trainers, and a blank pale ID badge on a dark lanyard. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-security-04-walk.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. No weapon, no sunglasses, no earpiece.

```text
[STYLE BLOCK] a 28-year-old East Asian man with light-medium skin, short black hair, slim build, wearing a blue-black security control-room uniform (#101826) with a zip jacket, one narrow muted-red chest stripe (#ff5040), dark trousers, black trainers, and a blank pale ID badge on a dark lanyard. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-servers-01-idle.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. Cold room clothing, but no hood up and no Runner coat.

```text
[STYLE BLOCK] a 33-year-old white woman with light skin, dark blonde hair in a messy ponytail, average build, wearing a near-black teal work jacket (#081417) with subtle cyan piping (#37e0ff), dark grey shirt, black cargo trousers, work boots, a blank pale ID badge, and a small tool pouch at her belt. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-servers-01-walk.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. Cold room clothing, but no hood up and no Runner coat.

```text
[STYLE BLOCK] a 33-year-old white woman with light skin, dark blonde hair in a messy ponytail, average build, wearing a near-black teal work jacket (#081417) with subtle cyan piping (#37e0ff), dark grey shirt, black cargo trousers, work boots, a blank pale ID badge, and a small tool pouch at her belt. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-servers-02-idle.png
- In game: 112 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. Cold room clothing, but no hood up and no Runner coat.

```text
[STYLE BLOCK] a 39-year-old Black man with dark brown skin, short black twists and a short beard, tall slim build, wearing a charcoal insulated vest over a deep teal long-sleeve shirt, black cargo trousers, work boots, a blank pale ID badge, and one coiled plain network cable held low in his near hand. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-servers-02-walk.png
- In game: 112 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. Cold room clothing, but no hood up and no Runner coat.

```text
[STYLE BLOCK] a 39-year-old Black man with dark brown skin, short black twists and a short beard, tall slim build, wearing a charcoal insulated vest over a deep teal long-sleeve shirt, black cargo trousers, work boots, a blank pale ID badge, and one coiled plain network cable held low in his near hand. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-servers-03-idle.png
- In game: 109 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. Cold room clothing, but no hood up and no Runner coat.

```text
[STYLE BLOCK] a 27-year-old South Asian woman with medium brown skin, long black hair in a braid, slim build, wearing a dark teal zip jacket with subtle cyan piping (#37e0ff), black trousers, dark trainers, clear safety glasses pushed up on her head, and a blank pale ID badge. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-servers-03-walk.png
- In game: 109 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. Cold room clothing, but no hood up and no Runner coat.

```text
[STYLE BLOCK] a 27-year-old South Asian woman with medium brown skin, long black hair in a braid, slim build, wearing a dark teal zip jacket with subtle cyan piping (#37e0ff), black trousers, dark trainers, clear safety glasses pushed up on her head, and a blank pale ID badge. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-servers-04-idle.png
- In game: 108 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk. Cold room clothing, but no hood up and no Runner coat.

```text
[STYLE BLOCK] a 48-year-old Latino man with warm brown skin, short grey-streaked black hair, stocky build, wearing a heavy near-black teal maintenance jacket (#050b0d), dark work trousers, steel-toe boots, a tool belt with plain unbranded tools, and a blank pale ID badge. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-servers-04-walk.png
- In game: 108 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this. Cold room clothing, but no hood up and no Runner coat.

```text
[STYLE BLOCK] a 48-year-old Latino man with warm brown skin, short grey-streaked black hair, stocky build, wearing a heavy near-black teal maintenance jacket (#050b0d), dark work trousers, steel-toe boots, a tool belt with plain unbranded tools, and a blank pale ID badge. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

## Batch 4 — Lobby

Floor 1 reception, an executive, a courier and facilities, in olive and muted gold. The lobby is the run for the ringing phone, so these people must read in one glance at speed.

### npc-lobby-01-idle.png
- In game: 111 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk.

```text
[STYLE BLOCK] a 35-year-old Black woman with rich brown skin, sleek black hair in a low chignon, elegant average build, wearing a dark olive-green corporate reception suit (#1e2618) with muted gold trim (#ffb340), a cream blouse, straight trousers, black low heels, and a blank gold name plate with no letters. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-lobby-01-walk.png
- In game: 111 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this.

```text
[STYLE BLOCK] a 35-year-old Black woman with rich brown skin, sleek black hair in a low chignon, elegant average build, wearing a dark olive-green corporate reception suit (#1e2618) with muted gold trim (#ffb340), a cream blouse, straight trousers, black low heels, and a blank gold name plate with no letters. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-lobby-02-idle.png
- In game: 112 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk.

```text
[STYLE BLOCK] a 50-year-old white man with light skin, neat silver hair, tall slim executive build, wearing a charcoal-olive suit (#232a1e), pale shirt, dark green tie, polished black shoes, and carrying one plain black briefcase low in his near hand. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-lobby-02-walk.png
- In game: 112 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this.

```text
[STYLE BLOCK] a 50-year-old white man with light skin, neat silver hair, tall slim executive build, wearing a charcoal-olive suit (#232a1e), pale shirt, dark green tie, polished black shoes, and carrying one plain black briefcase low in his near hand. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-lobby-03-idle.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk.

```text
[STYLE BLOCK] a 30-year-old East Asian man with light-medium skin, short black hair, athletic build, wearing a dark olive courier jacket with muted gold piping (#ffb340), black trousers, dark trainers, a blank pale ID badge, and a plain dark messenger bag worn across his back. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-lobby-03-walk.png
- In game: 110 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this.

```text
[STYLE BLOCK] a 30-year-old East Asian man with light-medium skin, short black hair, athletic build, wearing a dark olive courier jacket with muted gold piping (#ffb340), black trousers, dark trainers, a blank pale ID badge, and a plain dark messenger bag worn across his back. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

### npc-lobby-04-idle.png
- In game: 108 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Generate this first; it becomes the reference for the walk.

```text
[STYLE BLOCK] a 57-year-old Latina woman with warm brown skin, grey-streaked black hair in a bun, sturdy build, wearing a dark olive-grey facilities uniform (#141a12) with muted gold trim (#ffb340), dark trousers, black work shoes, and a blank pale ID badge. IDLE pose: standing still in exact side profile facing right, weight settled naturally, both feet flat on the same baseline and slightly apart, arms relaxed at the sides, head turned right in profile, calm ordinary night-shift expression, not looking at the camera, not posing heroically.
```

### npc-lobby-04-walk.png
- In game: 108 px crown-to-sole in the Board 1 front lane (back lane about 95%). Source canvas: 640 x 1024 px.
- Note: Upload the matching idle image as the character reference before generating this.

```text
[STYLE BLOCK] a 57-year-old Latina woman with warm brown skin, grey-streaked black hair in a bun, sturdy build, wearing a dark olive-grey facilities uniform (#141a12) with muted gold trim (#ffb340), dark trousers, black work shoes, and a blank pale ID badge. WALK pose: the EXACT same person, face, hair, body, clothing, colors, badge and any held item as the idle reference image, now in one clear mid-stride walking pose in exact side profile facing right, front foot reaching forward with the heel just touching the baseline, rear foot pushing off on the toe, knees naturally bent, arms swinging opposite the legs, clothing moving only slightly, head turned right in profile, calm ordinary walking pace, not running, not lunging, not looking at the camera.
```

## Optional — Operator portrait

Only if D.L. wants a face on the voice. The Operator is text only today: the
phone HUD is about 205-230 px wide with no portrait slot, and Board 2 uses
`☎ OPERATOR` panels. `js/characters.js` locks no name, look or backstory, so
this prompt is a starting direction for D.L. to approve or change, not canon.
It is the one image in this file that is not a side-profile gameplay sprite.

### operator-portrait.png
- In game: optional HUD/panel portrait, likely shown at about 56-96 px.
  Source canvas: 768 x 768 px.
- Note: Head and shoulders only. No chair, no screens, no text; the panels
  already carry the words.

```text
Single 2D game character portrait for a dark Matrix-inspired stealth game,
original design, painted comic art matching the attached semi-realistic
Runner and Agent character sprites in painting and lighting, head and
shoulders, three-quarter view looking slightly off camera, deep green-black
night palette, key light from upper left, cool green rim light, cinematic,
readable at small phone size, one person only, generous padding, true
transparent PNG background with alpha channel: a 40-year-old Black woman
ship operator with deep brown skin, short black locs pulled back, calm
focused expression, worn dark olive work jacket over a black shirt, one
plain communications headset with the microphone boom lowered, faint green
monitor light on one side of her face, no sunglasses, no jewelry with
letters, no text.
```

## Delivery checklist

Before sending a batch, check every file:

- [ ] Filename exactly as listed, PNG, not JPEG
- [ ] One person, one pose, transparent background (open it on dark green —
      no box, no checkerboard, no halo), or flat `#FF00FF` and you said so
- [ ] Exact side profile facing right (Operator portrait excepted)
- [ ] Full body, nothing cropped, padding on all sides, both shoes visible
- [ ] Soles on the baseline; nobody floating
- [ ] No text, logo, numbers, scenery, shadow, glow or second person
- [ ] No sunglasses, earpiece, Agent suit, glowing eyes or sinister face —
      the host could be any of them and must not show it
- [ ] Idle and walk side by side: same person, same clothes, same head size
      and scale, only the pose changed
- [ ] Beside the Runner reference, the person looks like an adult in the
      same game, not a smaller or cheaper figure
- [ ] Shrunk to about 110 px tall (Board 1) or 180 px (Board 3) the hair,
      clothing color and direction still read in one glance
- [ ] Hands and feet correct: two arms, two legs, nothing extra or fused

## Naming table

| Batch | Files |
|---|---|
| Test 3 | npc-office-01-idle, npc-office-01-walk, npc-security-01-idle |
| 1 Office | npc-office-02 to npc-office-07, each -idle and -walk (12) |
| 2 Hotel | npc-hotel-concierge, npc-hotel-guest, npc-hotel-housekeeping, npc-hotel-bellhop, each -idle and -walk (8) |
| 3 Security/Servers | npc-security-01-walk, npc-security-02 to npc-security-04 idle/walk, npc-servers-01 to npc-servers-04 idle/walk (15) |
| 4 Lobby | npc-lobby-01 to npc-lobby-04, each -idle and -walk (8) |
| Optional | operator-portrait |

All `.png`.

## Implementation notes for Bruno/Cliff, not the generator

- Docs only in this pass. No game code, service worker or version change was
  made for this brief, matching the prop-sprite brief convention.
- Keep the code-drawn figures as fallback if art is missing or still loading.
  Hitboxes, AI, possession, sight, hide, decoy, Freed, Trace, timers and
  speeds must never depend on sprites.
- Anchor by measured crown-to-sole and sole line, not canvas size. Board 1:
  per-person front height from this file, feet `FLOOR+14`, back lane about
  95% at `FLOOR+4`; consider lifting the old 0.92/0.78 alpha so painted
  people do not look washed out, and judge it on D.L.'s phone. Board 3:
  178-184 px at `y 330` while the Runner is about 187 px, or preserve those
  ratios if the Runner is rescaled.
- Board 1 assignment must stay stable and distinct per floor: 7 core workers
  on Office; on Security/Servers/Lobby, the 4 floor people plus a fixed,
  documented 3 of the core cast. The host uses the sprite of the worker he
  is inside, with no extra tint, outline or animation before the existing
  glitch. CODE vision tints the sprite silhouette green for ordinary people
  and red-white for the host/Agent, the way Runner/Agent tints already work;
  it must never reveal the keycard or drive.
- Board 3: reuse D.L.'s existing Agent sprites at honest scale, keep code
  labels/shadows, and fix the fixed `HOUSEKEEPING` host in code as its own
  gameplay change with D.L./Bruno — random host among the four, CODE still
  the only early reveal. Do not smuggle that rules change into an art commit
  without saying so.
- Clean alpha, check every sprite on dark and light, optimize to embedded
  WebP like the Runner/Agent/prop art, and test assignment, host
  indistinguishability, idle/walk, facing flip, both Board 1 lanes, Board 3
  ground line, CODE treatment and fallback before pushing.

## v97 addendum — Board 3 seven unique people (2026-12-14)

The brief above is the v58 record; the hotel roster has since changed.
D.L. approved Board 3 matching Board 1's seven people a floor, three new
NPCs first and no clones. The cast in `js/board3.js` (`B3_CAST`) is:

| Internal id | Art key in `js/npc-sprites.js` | Visible label |
| --- | --- | --- |
| `concierge` | `concierge` | CONCIERGE |
| `bellhop` | `bellhop` | BELLHOP |
| `guest01` | `guest` | GUEST |
| `guest02` | `guest02` | GUEST |
| `guest03` | `guest03` | GUEST |
| `housekeeping01` | `housekeeping` | HOUSEKEEPING |
| `housekeeping02` | `housekeeping02` | HOUSEKEEPING |

- Ids and art keys are internal only. The label over a person stays the
  role, so three guests never read as numbered suspects.
- Each new sprite follows the existing hotel contract: idle + walk,
  true-alpha WebP data URI, `h` crown-to-sole at honest hotel scale
  (tests accept 168-192; existing hotel people are 178-184), embedded
  at half size so 440 embedded px is one person, `ax` body centre and
  `ay` sole line (430-455), idle and walk sharing that pair scale.
  The draw prefers the sprite's own `h`; `B3_CAST` heights are only a
  fallback. Missing or loading art still falls back flat.
- No clone art: every person their own idle and walk (tested).
- One lane, as before. Spawn slots are Board 1's spread on the 3900
  hotel floor with small per-floor offsets, shuffled, jittered +-60;
  see `B3_LAYOUTS` and `tests/board3-npcs.test.js`.
