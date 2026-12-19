/* Jack In service worker — offline after first load */
"use strict";
var CACHE='jack-in-v199';
var ASSETS=[
  './','index.html','manifest.webmanifest',
  'css/main.css','css/board2.css','css/board3.css','css/graphics.css',
  'levels/level1.js','levels/level2.js','levels/level3.js','levels/level4.js',
  'js/save.js','js/capabilities.js','js/firebase-config.js','js/freed.js','js/devtools.js','js/runner-art.js','js/characters.js','js/runner-sprites.js','js/agent-sprites.js','js/motion-sprites.js','js/op-voice.js','js/phone.js','js/operator-live.js','js/ship.js','js/overlay.js','js/runner-engine.js','js/elevator-art.js','js/game.js','js/controls.js','js/pause.js','js/levelselect.js','js/intro.js','js/comic.js','js/comic-art.js','js/prop-sprites.js','js/npc-sprites.js','js/cycle-sprites.js','js/main.js','js/board2-live.js','js/capability-art.js','js/board2-illusion.js','js/board2.js','js/board2-art.js','js/board3-grates.js','js/board3-door.js','js/board3.js','js/runner-anim.js','js/story.js','js/story-art.js','js/board5.js','js/board3-art.js','js/music.js','js/settings-sfx.js','js/graphics-fx.js',
  'assets/icon.svg','assets/xtrix-logo.svg','assets/company-logo.svg','assets/icon-192.png','assets/icon-512.png','assets/apple-touch-icon.png','assets/ship-bridge.svg','assets/operator-chair.svg','assets/cybermatrix.mp3.b64'
];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS);}).then(function(){return self.skipWaiting();}));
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
  /* Code/pages: network first, cache only as the offline fallback.
     Never revalidate files into the versioned cache one at a time, or
     a deploy can mix new index.html with old js/ (seen live: new
     mission text, old "FIND DRIVE" HUD). Big assets stay cache-first. */
  var isAsset=reqUrl.pathname.indexOf('/assets/')>=0;
  /* DEV-only fight/Board4 art+code: lazy-loaded on DEV open,
     runtime-cached after first load, never precached. */
  var isDev=/fight-art|cycle-fight|flow-art|dev-fight|board4-sprites|board4-background|board4-story|board5-art|rooftop-sprites|board5-background/.test(reqUrl.pathname);
  e.respondWith(
    caches.match(e.request,{ignoreSearch:true}).then(function(hit){
      if(isAsset&&hit)return hit; /* v199: dev code network-first, cache fallback only */
      return fetch(e.request).then(function(res){
        if((isDev||isAsset)&&res&&res.ok){var copy=res.clone();
          caches.open(CACHE).then(function(c){c.put(e.request,copy);});}
        return res;
      }).catch(function(){return hit;});
    })
  );
});
