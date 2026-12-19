/* Kling character frames (v206): lazy per-action loader.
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
    root.fetch('assets/kling-frames/'+name+'.webp.b64?v=208')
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
    var sc=h/STAND;
    g.save();
    g.translate(x,y);
    g.scale((dir<0?-1:1)*sc,sc);
    g.drawImage(e.img,(f%5)*cw,Math.floor(f/5)*CELL_H,cw,CELL_H,
      -cw*(anchorFrac==null?0.5:anchorFrac),-CELL_H,cw,CELL_H);
    g.restore();
    return true;
  }
  root.XtrixKling={load:load,ready:ready,preload:preload,draw:draw,
    frameFor:frameFor,widths:WIDTHS};
  if(typeof module!=='undefined'&&module.exports)
    module.exports=root.XtrixKling;
})(typeof window!=='undefined'?window:globalThis);
