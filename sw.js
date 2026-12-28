/* Jack In service worker — offline after first load */
"use strict";
importScripts('js/version.js');
var CACHE='jack-in-'+self.XTRIX_VERSION;
var ASSETS=[
  './','index.html','manifest.webmanifest',
  'css/main.css','css/board2.css','css/board3.css','css/graphics.css',
  'js/version.js','js/update.js','levels/level1.js','levels/level2.js','levels/level3.js','levels/level4.js',
  'js/save.js','js/capabilities.js','js/capability-hud.js','js/firebase-config.js','js/freed.js','js/cloudsave.js','js/devtools.js','js/kling-frames.js','js/wire-fu-art.js','js/runner-art.js','js/characters.js','js/runner-sprites.js','js/agent-sprites.js','js/motion-sprites.js','js/op-voice.js','js/operator-hud.js','js/modal-package.js','js/shipped.js','js/modal.js','js/credits.js','js/phone.js','js/operator-live.js','js/ship.js','js/overlay.js','js/runner-engine.js','js/move-controller.js','js/elevator-art.js','js/game.js','js/controls.js','js/gamepad.js','js/pause.js','js/levelselect.js','js/intro.js','js/comic.js','js/comic-art.js','js/prop-sprites.js','js/npc-sprites.js','js/cycle-sprites.js','js/main.js','js/board2-live.js','js/capability-art.js','js/board2-illusion.js','js/board2.js','js/board2-art.js','js/board3-grates.js','js/board3-door.js','js/board3.js','js/runner-anim.js','js/story.js','js/story-art.js','js/board5.js','js/fight-controls.js','js/board6-art.js','js/board6.js','js/board7.js','js/board7b.js','js/board3-art.js','js/music.js','js/settings-sfx.js','js/button-map.js','js/graphics-fx.js',
  'assets/icon.svg','assets/xtrix-logo.svg','assets/company-logo.svg','assets/icon-192.svg','assets/icon-512.svg','assets/apple-touch-icon.svg','assets/ship-bridge.svg','assets/operator-chair.svg','assets/cybermatrix.mp3.b64'
];
self.addEventListener('install',function(e){
  /* v200: precache bypassing HTTP cache, so a new SW never installs
     a mix of new index with old board code/art. One failed asset
     must not block activation (that left phones on the old SW). */
  e.waitUntil(caches.open(CACHE).then(function(c){
    /* v331: intro clip NOT precached (runtime cache-first keeps it
       after first play); registration already waits for splash.
       v327: precache 4 at a time, not ~70 parallel reloads — the
       burst competed with first-play intro video decode. Big b64
       assets reuse the HTTP cache instead of re-downloading. */
    var queue=ASSETS.slice();
    function worker(){
      var a=queue.shift();if(!a)return Promise.resolve();
      var big=/\.mp4\.b64$|\.mp3\.b64$/.test(a);
      return c.add(new Request(a,{cache:big?'default':'reload'})).catch(function(){}).then(worker);
    }
    return Promise.all([worker(),worker(),worker(),worker()]);
  }).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){return k===CACHE?null:caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  /* Live Operator + Firebase Auth/Freed API: cross-origin, network only, never cached. */
  var reqUrl=new URL(e.request.url);
  if(reqUrl.origin!==self.location.origin||/xtrixOperator|xtrixFreed|operator/i.test(reqUrl.pathname))return;
  /* v332: Admin Console is network-only, never cached/stale. */
  if(/\/admin\.html$|\/js\/admin\.js$/.test(reqUrl.pathname))return;
  /* Lock #6: live-version check is network-only, never cached
     (a cached newer version.js would mask an old build). */
  if(reqUrl.searchParams.has('xtrix-live-check'))return;
  /* Code/pages: network first, cache only as the offline fallback.
     Never revalidate files into the versioned cache one at a time, or
     a deploy can mix new index.html with old js/ (seen live: new
     mission text, old "FIND DRIVE" HUD). Big assets stay cache-first. */
  var isAsset=reqUrl.pathname.indexOf('/assets/')>=0;
  /* Board art/data is code, not a static icon: network-first like
     js/, or cache-first+ignoreSearch serves the previous build's
     Board 4/5 art against new render code (blank boards, v200).
     Only icons/music/logo stay cache-first. */
  var isBoardArt=/board[0-9]|fight-art|cycle-fight|flow-art|dev-fight|rooftop-sprites|kling-frames/.test(reqUrl.pathname);
  var cacheFirst=isAsset&&!isBoardArt;
  e.respondWith(
    /* Current cache only: the global match searches every cache, so
       a not-yet-deleted old cache could answer for this build. */
    caches.open(CACHE).then(function(c){
      return c.match(e.request,{ignoreSearch:true}).then(function(hit){
        if(cacheFirst&&hit)return hit;
        /* v396 root-cause fix (Lock #6 takeover loop): network-first
           must also bypass the HTTP cache. Pages serves js with
           max-age=600 and script URLs carry a fixed ?v= query, so a
           default-mode fetch answered from HTTP cache returned the
           OLD version.js after an update reload — the page landed
           back on the old build with UPDATE READY still showing,
           and every tap repeated it. no-store = truly fresh code. */
        return fetch(e.request,{cache:'no-store'}).then(function(res){
          if(res&&res.ok){var copy=res.clone();c.put(e.request,copy);}
          return res;
        }).catch(function(){return hit;});
      });
    })
  );
});
