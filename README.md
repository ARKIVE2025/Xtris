# Jack In

Matrix-style browser game. Jack in from the ship, find the hidden drive in the
office before the agent finds you, reach the exit phone to jack out.
Mobile-first, landscape. Live: https://arkive2025.github.io/Xtris/

## Structure (plug-in files — index stays thin)

- `index.html` — thin shell: loading screen, page containers, links to css/js
- `css/main.css` — all styling
- `js/ship.js` — ship front end (clock, hero view, chair parts)
- `js/overlay.js` — jack-in overlay + code rain
- `js/game.js` — game engine (office run, agent, cameras, terminals)
- `js/controls.js` — keyboard + touch controls
- `js/main.js` — dive flow, boot loader, service worker registration
- `js/music.js` + `assets/cybermatrix.mp3.b64` — looping CYBERMATRIX music
- `levels/level1.js` — Level 1 data; future levels plug in the same way
- `assets/` — ship/chair art and the PWA icon (SVG wrappers so they push as text)
- `manifest.webmanifest` + `sw.js` — installable PWA, offline after first load

Managed by Bruno.
