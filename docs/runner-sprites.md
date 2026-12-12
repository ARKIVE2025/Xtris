# XTRIX Runner asset check — 2026-12-12

D.L. confirmed he generated these images for XTRIX, then asked that the pose sheet be checked for clean separation, consistent scale, and true transparency before implementation.

## Male pose sheet — HELD, not ready / not implemented
- Source: `workspace/user/files/1000027559_2_y29r.png`, actually JPEG/RGB 1536x1024, no alpha channel, white background.
- Independent threshold + connected-component check: 7 disconnected figures, but tightly packed with overlapping bounding boxes. Idle-to-walk horizontal bbox gap only 4px; other bbox overlaps: walk/run 21px, run/crouch 115px, crouch/search 9px, search/hack 26px, hack/caught 31px. Simple equal-cell slicing would include neighbours.
- Bboxes (x0,y0,x1,y1): idle 6,224,204,773 (199x550); walk 209,239,446,773 (238x535); run 426,252,730,765 (305x514); crouch 616,423,892,772 (277x350); search 884,274,1149,781 (266x508); hack 1124,252,1350,778 (227x527); caught 1320,236,1529,777 (210x542, raised hands included).
- Baselines spread 765–781; excluding airborne run, 772–781. Pose heights alone do not prove one anatomical scale; blind equal-height scaling would distort crouch/caught and head size.
- Visual zoom: RUN coat tail has a clear vertical flat cut/clipping on its left side. Other limbs/props look present, but idle is 6px from left edge and caught 6px from right; JPEG white-edge halo risk remains.
- Decision: do not implement, repair, or reconstruct the clipped coat without D.L. approval. Await corrected sheet.

## Correction specs for generator
- True transparent PNG with alpha; no white/checkerboard background, no shadows or text.
- Prefer 7 individual PNGs; otherwise one sheet with equal cells, one pose centered per cell, at least 80px clear padding around every pose, no overlap and nothing touching cell/canvas edges.
- Same character, outfit, anatomical scale and head size in every pose; do not resize poses to equal height.
- Common ground baseline for idle/walk/crouch/search/hack/caught; run may be airborne but keep same scale and full coat.
- Full coat, hands, feet and laptop visible; no clipped or flat-cut edges.
- Poses: idle, walk, run, crouch/hide, search, hack, caught; all facing right, side view.

## Portraits — pass for Runner selection only
- Male: JPEG/RGB 1024x1536, baked checkerboard/background artifacts. Female: JPEG/RGB 1024x1536, white.
- Backgrounds and enclosed background removed, edges inspected on dark; no checkerboard/white box or visible artifacts in cleaned transparent WebP. Tight top/bottom source margins, so selection art only, not sprites.
- Optimized 278x560 transparent WebP each, about 31KB each before base64.

## Female pose sheet — HELD, not ready / not implemented
- Source: `workspace/user/files/1000027560_3_f8r7.png`, actually JPEG/RGB 1536x1024, no alpha, white background.
- Independent thresholds 180/205/230/245 all find only 5 large components for 7 poses. At 205: idle+walk merged 7,195,483,832; run 428,223,736,792; crouch 589,399,902,836; search 899,263,1175,835; hack+caught merged 1120,200,1534,841.
- Idle+walk touch and hack+caught touch, so clean separation fails. Caught reaches the right canvas edge. Run bottom 792 (airborne); other component bottoms 832-841, so baseline/scale normalization is not established.
- Same correction specs as male: true transparent PNGs, preferably individual, generous padding, no touching/overlap/clipping, same anatomical scale/head size, common baseline.

## Completed 2026-12-12 after D.L. approved completion
- All 7 poses per Runner extracted by component masks and manual cut lines where female poses touched; white/halo decontamination and true alpha WebP.
- Male RUN clipped coat tail repaired with cloned coat texture into a tapered edge. Female caught-sleeve fragment above the hack tablet removed. Dark contact sheet inspected: no neighbour fragments or white boxes.
- Anatomical corrections (not equal heights): male idle 1.00, walk 1.01, run 1.02, crouch 1.03, search 1.03, hack 1.01, caught 1.02; female idle/walk/hack/caught 1.00, run 1.01, crouch 1.02, search 1.03. Feet anchors are in `js/runner-sprites.js`; run is drawn airborne.
- State priority: caught > crouch/hidden > hack/search by actual target > run > walk > idle. Left is a flip. CODE vision uses a cyan silhouette. Code-drawn figure remains fallback.
- Limit: one pose per state, with restrained bob. This is not a full walk/run animation cycle.
