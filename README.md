# Jack In

Matrix-style browser game. Jack in from the ship, go down through the
Meridian Office, and get the manifest out before the Agent lays a hand
on you. Mobile-first, landscape. Live: https://arkive2025.github.io/Xtris/

## Board 1 — Meridian Office (4 floors, one dive)

- **L1 Office** — find the keycard, reach the elevator
- **L2 Security** — hack 3 terminals under the cameras, reach the elevator
- **L3 Servers** — take the actual drive; possession is faster here
- **L4 Lobby** — run for the ringing phone. That phone is the only real exit

Workers walk every floor. One of them is secretly the Agent's host: he
acts a little off, and when he spots you (facing-only vision) or Trace
runs high he glitches, transforms, and chases. Lose him and he may
re-possess someone else off-screen. Hiding and decoys break a chase.
Each floor has an escape phone — run to it before he touches you and
you are sent back up a floor (Floor 1 restarts Floor 1); caught first
is game over. Trace carries between floors, eases in the elevator,
and is capped after an emergency jack-out. No abilities yet (Phase 2).

## Structure (plug-in files — index stays thin)

- `index.html` — thin shell: loading screen, page containers, links to css/js
- `css/main.css` — all styling
- `js/ship.js` — ship front end (clock, hero view, chair parts)
- `js/overlay.js` — jack-in overlay + code rain
- `js/game.js` — engine: floors, workers/possession, elevator, escape phones
- `js/controls.js` — keyboard + touch controls
- `js/save.js` / `js/pause.js` / `js/levelselect.js` — save, pause, floor select
- `js/main.js` — dive flow, boot loader, service worker registration
- `js/music.js` + `assets/cybermatrix.mp3.b64` — looping CYBERMATRIX music
- `levels/level1.js` … `level4.js` — floor data; the engine reads the shape
- `assets/` — ship/chair art, PWA icons
- `manifest.webmanifest` + `sw.js` — installable PWA, offline after first load

Managed by Bruno.
