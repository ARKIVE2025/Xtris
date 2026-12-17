# Board 4 sprites for Bruno — from D.L. via Cliff, 2026-12-16

D.L. supplied two sprite sheets for Board 4 (Server Vault / Board 1 server
room). Cliff cleaned backgrounds to true alpha, separated, deduped.
**No game code/version changed by this delivery — assets + notes only.**

## How to use
- `sprites-data.js` — `window.XTRIX_BOARD4_SPRITES`, key = filename without
  `.webp`, value = WebP data URI (same pattern as other art files; the
  GitHub connector cannot push binary files, so individual .webp files live
  in Cliff's local package and data URIs are the repo delivery).
- Anchor: **bottom-center**, feet/base at bottom edge (4px pad included).
- Scale warning: sheet 1 poses are ~300px tall, sheet 2 ~230px. Female idle
  and both sweeps/back-kicks came from sheet 2 and are smaller — scale by
  anatomical height like v121, not raw pixels. Green rack is ~183px vs
  other racks ~310px; scale up to match.
- Rack-interact poses have the rack baked into the sprite; use as a
  hack/upload beat pose at a terminal, or crop if you need Runner alone.

## Sprites kept (23 + desk-phone v138)
| file | who | pose | size | suggested Board 4 use |
|---|---|---|---|---|
| `runner-m-idle.webp` | male Runner | idle | 160x308 | Board 4 stance / story panel |
| `runner-m-high-kick.webp` | male Runner | high kick | 297x278 | fight kick variant / finisher |
| `runner-m-knee.webp` | male Runner | knee strike | 138x305 | close-range fight move |
| `runner-m-sweep.webp` | male Runner | low sweep / slide | 291x155 | sweep knockdown move |
| `runner-m-jump-kick.webp` | male Runner | jump kick | 221x229 | air attack |
| `runner-m-back-kick.webp` | male Runner | back / spinning kick | 212x286 | turnaround attack |
| `runner-m-hologram.webp` | male Runner | hologram hack | 169x317 | HACK hold / writing code beat |
| `runner-m-rack-interact.webp` | male Runner + rack | server rack interact | 193x313 | terminal hack at rack (rack baked in) |
| `runner-m-crouch-rack.webp` | male Runner + rack | crouch rack interact | 258x185 | low terminal / upload beat (rack baked in) |
| `runner-f-idle.webp` | female Runner | idle | 137x234 | Board 4 stance / story panel |
| `runner-f-high-kick.webp` | female Runner | high kick | 221x331 | fight kick variant / finisher |
| `runner-f-knee.webp` | female Runner | knee strike | 164x328 | close-range fight move |
| `runner-f-sweep.webp` | female Runner | low sweep / slide | 328x196 | sweep knockdown move |
| `runner-f-jump-kick.webp` | female Runner | jump kick | 163x244 | air attack |
| `runner-f-back-kick.webp` | female Runner | back / spinning kick | 178x243 | turnaround attack |
| `runner-f-hologram.webp` | female Runner | hologram hack | 162x339 | HACK hold / writing code beat |
| `runner-f-rack-interact.webp` | female Runner + rack | server rack interact | 246x334 | terminal hack at rack (rack baked in) |
| `prop-server-rack-normal.webp` | prop | server rack, blue/normal | 134x310 | arena rack / terminal not yet hacked |
| `prop-server-rack-core.webp` | prop | server rack, core/active | 137x311 | active upload / hacked terminal |
| `prop-server-rack-damaged.webp` | prop | server rack, red/damaged | 156x310 | alarm / damaged / Agent arrival state |
| `prop-server-rack-green.webp` | prop | server rack, green/complete | 86x178 | line complete state |
| `prop-server-door.webp` | prop | server vault door | 306x317 | enforcer spawn door / arena dressing |
| `prop-phone-booth.webp` | prop | phone booth | 213x349 | jack-out phone, far right |
| `prop-desk-phone` (data URI only) | prop | desk + desk telephone | 560x438 | Board 4 escape phone on desk, far right (v138, Bruno-generated to match set, true alpha) |

## Dropped / duplicates
- Near-identical second high-kicks, extra hologram poses, duplicate racks/
  door/phone across sheets: kept best (sheet 1 larger/cleaner).
- Sheet 2 "female" crouch-rack pose reads male (short hair, male face) —
  dropped, do not use as female. Female crouch-rack variant still needed
  if wanted; male crouch-rack kept.
- Phone booth glass was near-white in source; interior filled at 88% alpha
  so it doesn't read as holes on dark bg. Check at game scale.

## Story lead (D.L. approved)
"I am becoming a developer" — **Write Access** (see
`assets/board4-story/BOARD4_STORY_V2.md`). Player journey/choices are the
connection. Rejected v1 rescue plot must NOT be used. Groq must not rewrite
story lines.
