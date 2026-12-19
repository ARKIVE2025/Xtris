# Xtrix rooftop sprites — Board 5 run-jump, 2026-12-18
D.L. approved test look; Cliff built full set. **Assets + notes only, no code/version/SW change. Bruno wires Board 5 test roof (Option A integrated run-jump).**

## Use
- `sprites-data.js` — `window.XTRIX_ROOFTOP_SPRITES`, key = filename without `.webp`, WebP data URI (connector cannot push binary; individual .webp in Cliff local `final/`).
- 28 sprites, ~954KB total WebP, data JS ~1.27MB — lazy-load for Board 5, do not precache for all players if avoidable.
- Anchor bottom-center, base/feet at bottom edge (4px pad). Ledge-grab/climb: hands at top edge.
- Skyline far/mid are opaque dark layers by design (parallax bg), all others true alpha, no black box.
- Perspective is approved 3/4 view, not flat side. Scale by anatomical height: male poses ~520px wide source, female ~340-520; normalize in code vs existing Runner display height.
- Roof slab/parapet/facade are dark; check readability at phone scale, brighten edge highlight in code if gap edge reads unclear. Gap edge + landing top must read before takeoff.

## Sprites (28)
Roof: roof-slab-mid, roof-slab-left-edge, roof-slab-right-edge, roof-parapet, building-facade-windows, lower-roof-ledge, roof-ledge-drain
Props: roof-ac-unit, roof-vent, roof-pipes, roof-skylight, roof-water-tower, roof-antenna, roof-crates
Layers: skyline-far (1600x393 opaque), skyline-mid (1600x244 opaque, derived darker lower crop)
Runner male: runner-m-takeoff/flight/fall/landing-roll/ledge-grab/ledge-climb
Runner female: runner-f-takeoff/flight/fall/landing-roll/ledge-grab/ledge-climb
Sizes/bytes per file in manifest.json.
