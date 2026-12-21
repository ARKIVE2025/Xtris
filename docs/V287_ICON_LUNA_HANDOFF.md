# Luna handoff — Xtrix v287 real PNG icon (D.L. approved)

Cliff's GitHub connector is UTF-8 text-only and cannot push binary PNGs, so this is a notes/assets-only handoff. **v287 is NOT live yet.** Current main when staged: v286 `b67d7890f98f47940326fd75cc4203d45c401275`.

## Luna: do exactly this
1. Check `CHANGE_NOTES.md`, `BRUNO_GROQ_NOTES.md`, `docs/LOCK_LIST.md`, and current `main` first. If main moved past v286, reconcile and use the next unmixed version/cache instead of forcing v287; update markers/cache/test/notes consistently.
2. Decode these staged files (standard base64, whitespace ignored):
   - `assets/reference/v287-icon/icon.png.b64` -> `assets/icon.png` (512x512, 326561 bytes, sha256 `5efe81fe5d0be60860cad7b06e57ef3b10f0771e3719517c85340097a87bb07b`)
   - `assets/reference/v287-icon/icon-512.png.b64` -> `assets/icon-512.png` (512x512, 326561 bytes, sha256 `5efe81fe5d0be60860cad7b06e57ef3b10f0771e3719517c85340097a87bb07b`)
   - `assets/reference/v287-icon/icon-192.png.b64` -> `assets/icon-192.png` (192x192, 46156 bytes, sha256 `2b1badb5c790d4526ed9472a11d895f0c908b7b2b1cd4c7712ed1c9512c488d9`)
   - `assets/reference/v287-icon/apple-touch-icon.png.b64` -> `assets/apple-touch-icon.png` (180x180, 40414 bytes, sha256 `29769e46b83a706ad7d5113ce1d6cd6162e29acee6fb42a0ec80672215c1241b`)
   Verify PNG signature, dimensions, and hashes after decode. These overwrite the old PNG icon files; do not point references at PNGs before overwriting them.
3. Apply the exact text diffs below to `index.html`, `manifest.webmanifest`, and `sw.js` (markers v287, cache `jack-in-v287` if main is still v286).
4. Add `tests/v287-icon.test.js` with the exact content below; run it (expected `v287-icon 10/10`) plus SW syntax and manifest JSON checks.
5. Append the two note entries below to `BRUNO_GROQ_NOTES.md` and `CHANGE_NOTES.md`, and add your confirmation back in `BRUNO_GROQ_NOTES.md` (commit/version/tests) so Cliff/D.L. can see it landed.
6. Recheck `main` immediately before pushing; reconcile, never overwrite. Push as one unmixed v287 commit (or next version if main moved).
7. Format only: same approved icon art/branding. Locks, gameplay, story, HUD, and storyline HOLD untouched. No other changes.
8. Phone check after landing: reload https://arkive2025.github.io/Xtris/ confirm v287, remove/re-add home-screen icon, confirm doors/XTRIX icon.

## Exact diff — index.html
```diff
--- a/index.html
+++ b/index.html
@@ -27,8 +27,8 @@
 <title>XTRIX — Jack In</title>
 <link rel="manifest" href="manifest.webmanifest" />
-<link rel="icon" href="assets/icon.svg" type="image/svg+xml" />
-<link rel="apple-touch-icon" sizes="180x180" href="assets/apple-touch-icon.svg" />
-<link rel="icon" sizes="192x192" href="assets/icon-192.svg" type="image/svg+xml" />
-<link rel="icon" sizes="512x512" href="assets/icon-512.svg" type="image/svg+xml" />
+<link rel="icon" href="assets/icon.png" type="image/png" />
+<link rel="apple-touch-icon" sizes="180x180" href="assets/apple-touch-icon.png" />
+<link rel="icon" sizes="192x192" href="assets/icon-192.png" type="image/png" />
+<link rel="icon" sizes="512x512" href="assets/icon-512.png" type="image/png" />
 <link rel="preload" as="image" href="assets/company-logo.svg" />
 <link rel="preload" as="image" href="assets/ship-bridge.svg" />
@@ -228,5 +228,5 @@
     <div class="intro-rule"></div>
     <div class="intro-tagline">HE KNOWS YOU ARE INSIDE</div>
-    <div class="intro-version" id="introVersion">VERSION v286</div>
+    <div class="intro-version" id="introVersion">VERSION v287</div>
     <div class="intro-progress"><i id="bootBar"></i></div>
   </div>
@@ -255,5 +255,5 @@
     <div class="game-title">
       <img class="xtrix-logo" src="assets/xtrix-logo.svg" alt="XTRIX logo — a neural jack port cut by an X" />
-      <p class="k">BETA · STEALTH-ACTION · <span id="titleVersion">v286</span></p>
+      <p class="k">BETA · STEALTH-ACTION · <span id="titleVersion">v287</span></p>
       <h1>XTRIX</h1>
       <p class="subtitle">JACK IN</p>
```

## Exact diff — manifest.webmanifest
```diff
--- a/manifest.webmanifest
+++ b/manifest.webmanifest
@@ -12,19 +12,19 @@
   "icons": [
     {
-      "src": "assets/icon-192.svg",
+      "src": "assets/icon-192.png",
       "sizes": "192x192",
-      "type": "image/svg+xml",
+      "type": "image/png",
       "purpose": "any"
     },
     {
-      "src": "assets/icon-512.svg",
+      "src": "assets/icon-512.png",
       "sizes": "512x512",
-      "type": "image/svg+xml",
+      "type": "image/png",
       "purpose": "any"
     },
     {
-      "src": "assets/icon.svg",
-      "sizes": "any",
-      "type": "image/svg+xml",
+      "src": "assets/icon.png",
+      "sizes": "512x512",
+      "type": "image/png",
       "purpose": "any"
     }
```

## Exact diff — sw.js
```diff
--- a/sw.js
+++ b/sw.js
@@ -1,5 +1,5 @@
 /* Jack In service worker — offline after first load */
 "use strict";
-var CACHE='jack-in-v286';
+var CACHE='jack-in-v287';
 var ASSETS=[
   './','index.html','manifest.webmanifest',
@@ -7,5 +7,5 @@
   'levels/level1.js','levels/level2.js','levels/level3.js','levels/level4.js',
   'js/save.js','js/capabilities.js','js/capability-hud.js','js/firebase-config.js','js/freed.js','js/devtools.js','js/kling-frames.js','js/wire-fu-art.js','js/runner-art.js','js/characters.js','js/runner-sprites.js','js/agent-sprites.js','js/motion-sprites.js','js/op-voice.js','js/operator-hud.js','js/modal.js','js/phone.js','js/operator-live.js','js/ship.js','js/overlay.js','js/runner-engine.js','js/move-controller.js','js/elevator-art.js','js/game.js','js/controls.js','js/gamepad.js','js/pause.js','js/levelselect.js','js/intro.js','js/comic.js','js/comic-art.js','js/prop-sprites.js','js/npc-sprites.js','js/cycle-sprites.js','js/main.js','js/board2-live.js','js/capability-art.js','js/board2-illusion.js','js/board2.js','js/board2-art.js','js/board3-grates.js','js/board3-door.js','js/board3.js','js/runner-anim.js','js/story.js','js/story-art.js','js/board5.js','js/board3-art.js','js/music.js','js/settings-sfx.js','js/graphics-fx.js',
-  'assets/icon.svg','assets/xtrix-logo.svg','assets/company-logo.svg','assets/icon-192.svg','assets/icon-512.svg','assets/apple-touch-icon.svg','assets/ship-bridge.svg','assets/operator-chair.svg','assets/cybermatrix.mp3.b64'
+  'assets/icon.png','assets/xtrix-logo.svg','assets/company-logo.svg','assets/icon-192.png','assets/icon-512.png','assets/apple-touch-icon.png','assets/ship-bridge.svg','assets/operator-chair.svg','assets/cybermatrix.mp3.b64'
 ];
 self.addEventListener('install',function(e){
```

## Exact file — tests/v287-icon.test.js
```js
const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),man=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
ok(idx.includes('VERSION v287'),'version');ok(sw.includes("jack-in-v287"),'cache');
ok(!idx.includes('icon-192.svg')&&!idx.includes('apple-touch-icon.svg')&&!idx.includes('assets/icon.svg'),'svg icon refs gone');
ok(idx.includes('assets/icon.png')&&idx.includes('assets/icon-192.png')&&idx.includes('assets/icon-512.png')&&idx.includes('assets/apple-touch-icon.png'),'png icon refs');
ok(man.icons.length===3&&man.icons.every(i=>i.src.endsWith('.png')&&i.type==='image/png'),'manifest png icons');
for(const [f,s] of [['assets/icon.png',512],['assets/icon-512.png',512],['assets/icon-192.png',192],['assets/apple-touch-icon.png',180]]){const b=fs.readFileSync(f);ok(b.slice(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&b.readUInt32BE(16)===s&&b.readUInt32BE(20)===s,f+' real png '+s);}
ok(sw.includes('assets/icon-512.png')&&!sw.includes('icon-512.svg'),'sw precache png');
console.log(`v287-icon ${n}/${n}`);
```

## Append to BRUNO_GROQ_NOTES.md
```md
## 2026-12-21 — Cliff: v287 icon real PNGs
- Luna — D.L. approved format-only fix on v286. Same
  approved icon art/branding; manifest 192/512 +
  apple 180 + favicon are real PNGs now, not SVG
  wrappers. Markers v287, cache jack-in-v287.
  Locks/gameplay/story/HUD/HOLD untouched.
  Phone: reload v287, re-add home icon. - Cliff
```

## Append to CHANGE_NOTES.md
```md
## v287 — Icon real PNG format (Cliff, 21 Dec 2026)
- D.L. approved format fix. Built on v286 b67d789.
- Same approved poster-branding icon art; manifest
  192/512, apple-touch 180, favicon now REAL PNG files
  (assets/icon-192.png, icon-512.png, icon.png,
  apple-touch-icon.png), replacing v286 SVG wrappers
  for iPhone/Android home-screen safety.
- Markers v287 index/SW cache jack-in-v287.
- Lock #1/#2, gameplay/story/HUD, HOLD untouched.
- Tests v287-icon. Phone: reload v287, remove/re-add
  home-screen icon, confirm doors/XTRIX icon.
```
