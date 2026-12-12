# XTRIX Agent sprites — 2026-12-12

D.L. supplied a generated Agent portrait and three pose sheets (all JPEG/RGB, no alpha, dark scenic backgrounds with labels/reflections).

## Check and choice
- Sheet 2 (walk/chase/blue-gold transform/grab): grab includes a hooded victim.
- Sheet 3 (idle/walk/chase/gold transform/solo grab): **chosen** — most consistent, solo grab, no horns. Walk/chase shoes overlapped in the source.
- Sheet 4 (walk/chase/orange transform/grab): victim in grab and horn-like mask details that do not match the portrait/sheet 3.
- Portrait: theatrical full-body Agent. **Held, not forced into the start or caught screen** — it would crowd PLAY/caught readability and add load; keep as the design reference for a future game-over/comic panel.

## Extraction
- Sheet 3 background, labels, floor and reflections removed to solid white with an image edit, then walk/chase separated with completed shoes. Poses extracted by masks, neighbour fragment beside transform removed, halo decontamination, true-alpha WebP.
- Dark and light contact sheets inspected: no black/white boxes, neighbour fragments, or missing limbs.
- Agent idle draws about 122 game px, slightly taller than the Runners (about 114); corrections idle 1.00, walk 1.01, chase 1.03, transform 1.01, grab 1.05. Feet anchors in `js/agent-sprites.js`; chase drawn airborne.

## Gameplay
- Transformed Agent only; the untransformed host remains an ordinary worker.
- States: grab during caught > transform during glitch > idle when still > chase in chase > walk for seek/decoy/patrol movement. Left is a flip. CODE vision uses a red silhouette. Code-drawn figure remains fallback.
- Limit: one pose per state with restrained bob, not a full walk/chase animation cycle.
