/* Kling character frames (v220 hurt/kneel scale): lazy per-action loader.
   Sheets live in assets/kling-frames/*.webp.b64 (base64 WebP,
   5x2 row-major, cell height 360, standing ~340, feet anchor
   bottom-center). Nothing here is precached: a sheet is fetched
   only when a board that uses it opens / first needs it, decoded
   once, and kept for the session. Missing/failed art returns
   false so every caller keeps its existing fallback sprite. */
(function(root){
  'use strict';
  var CELL_H=360,STAND=340;
  var WIDTHS={'male-punch':301,'female-punch':308,'female-takedown':610,
    'male-takedown':590,'female-kick':294,'male-kick':397,
    'female-block-parry':538,'male-hurt-reaction':515,
    'male-block-parry':353,'female-hurt-down-getup':543,
    'male-hurt-down-getup':553,'enforcer1-punch-kick':314,
    'enforcer1-hurt-broken':463,'enforcer2-punch-kick':356,
    'enforcer2-hurt-broken':392,'agent-transform':274,'agent-grab':440,
    'npc-walk':168,'female-grab-throw':621,'male-grab-throw':552,
    'enforcer1-walk':225,'enforcer2-walk':185,'female-landing-roll':402,
    'male-landing-roll':571,'illusion-reveal':552};
  /* v219/v220 D.L.: NPC size jumps on contact hits; gameplay
     video Board 4 enforcer hurt/juggle giant, kneeling small
     vs female Runner. e1 kneel frames 2-5 are close-up crops
     too (kneel height 267-292 in cell, head/torso ~1.25x) so
     x.80 -> kneel ~0.67 of standing height; e2 kneel 4-7 true
     scale but only 178-193 tall, x1.15-1.18 -> same ~0.64.
     Measured sheets:
     punch/block halves are close-up crops (knees at cell bottom,
     body ~1.35x standing scale) while kick halves are full-body
     ~0.88x; enforcer1 hurt rise frames close-up, kneel frames true.
     Per-frame correction so head/torso match the player in every
     action; standing sheets (walk/punch player/staged) already
     ~340 and stay 1. Audit all 25 sheets 2026-12-19. */
  var SCALE={
    'enforcer1-punch-kick':[.72,.72,.72,.72,.72,1.12,1.12,1.12,1.12,1.12],
    'enforcer2-punch-kick':[.78,.78,.78,.78,.78,1.12,1.12,1.12,1.12,1.12],
    'enforcer1-hurt-broken':[.74,.74,.80,.80,.80,.80,.92,.76,.76,.76],
    'enforcer2-hurt-broken':[1,1,1,1,1.18,1.18,1.15,1.18,1,1],
    'male-block-parry':[.75,.75,.75,.75,.75,.75,1.05,1.05,1,1]};
  function scaleFor(name,frame){
    var t=SCALE[name];return t?t[clamp(Math.round(frame||0),0,9)]:1;
  }
  var cache={};
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  /* progress 0..1 across frame range [from,to] inclusive */
  function frameFor(progress,from,to){
    from=from||0;to=(to==null?9:to);
    return Math.round(from+clamp(progress||0,0,1)*(to-from));
  }
  function load(name){
    if(!WIDTHS[name])return null;
    if(cache[name])return cache[name];
    var entry={img:null,failed:false};
    cache[name]=entry;
    if(typeof root.fetch!=='function'||typeof root.Image!=='function'){
      entry.failed=true;return entry;
    }
    root.fetch('assets/kling-frames/'+name+'.webp.b64?v=220')
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.text();})
      .then(function(b64){
        var bin=root.atob(b64.replace(/\s+/g,''));
        var bytes=new Uint8Array(bin.length);
        for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
        var url=root.URL.createObjectURL(
          new root.Blob([bytes],{type:'image/webp'}));
        var img=new root.Image();
        img.onload=function(){entry.img=img;};
        img.onerror=function(){entry.failed=true;};
        img.src=url;
      }).catch(function(){entry.failed=true;});
    return entry;
  }
  function ready(name){
    var e=cache[name];
    return !!(e&&e.img&&e.img.naturalWidth);
  }
  function preload(names){(names||[]).forEach(load);}
  /* Draw one frame: feet at (x,y), standing height h, facing dir.
     anchorFrac: where the main character's feet sit across the
     cell (0.5 solo; staged two-character sheets anchor the actor
     left-of-center so the opponent lands on their real position).
     Returns false until decoded so callers keep fallback art. */
  function draw(g,name,frame,x,y,h,dir,anchorFrac){
    var e=load(name);
    if(!e||!e.img||!e.img.naturalWidth)return false;
    var cw=WIDTHS[name],f=clamp(Math.round(frame||0),0,9);
    var sc=h/STAND*scaleFor(name,f);
    g.save();
    g.translate(x,y);
    g.scale((dir<0?-1:1)*sc,sc);
    g.drawImage(e.img,(f%5)*cw,Math.floor(f/5)*CELL_H,cw,CELL_H,
      -cw*(anchorFrac==null?0.5:anchorFrac),-CELL_H,cw,CELL_H);
    g.restore();
    return true;
  }
  root.XtrixKling={load:load,ready:ready,preload:preload,draw:draw,
    frameFor:frameFor,widths:WIDTHS,scaleFor:scaleFor};
  if(typeof module!=='undefined'&&module.exports)
    module.exports=root.XtrixKling;
})(typeof window!=='undefined'?window:globalThis);
