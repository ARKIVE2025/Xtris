/* Jack In service worker — offline after first load */
"use strict";
var CACHE='jack-in-v5';
var ASSETS=[
  './','index.html','manifest.webmanifest',
  'css/main.css',
  'levels/level1.js','levels/level2.js','levels/level3.js','levels/level4.js',
  'js/save.js','js/ship.js','js/overlay.js','js/game.js','js/controls.js','js/pause.js','js/levelselect.js','js/main.js','js/music.js',
  'assets/icon.svg','assets/icon-192.png','assets/icon-512.png','assets/apple-touch-icon.png','assets/ship-bridge.svg','assets/operator-chair.svg','assets/cybermatrix.mp3.b64'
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
  e.respondWith(
    caches.match(e.request,{ignoreSearch:true}).then(function(hit){
      var net=fetch(e.request).then(function(res){
        if(res&&res.ok&&new URL(e.request.url).origin===self.location.origin){
          var copy=res.clone();
          caches.open(CACHE).then(function(c){c.put(e.request,copy);});
        }
        return res;
      }).catch(function(){return hit;});
      return hit||net;
    })
  );
});
