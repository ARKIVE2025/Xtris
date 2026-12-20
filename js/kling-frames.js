/* Kling character frames (v230 dense punch arcs; v226 dense kick arcs; v224 scale/contact): lazy loader.
   Sheets live in assets/kling-frames/*.webp.b64 (base64 WebP,
   5x2 row-major, cell height 360, standing ~340, feet anchor
   bottom-center). Nothing here is precached: a sheet is fetched
   only when a board that uses it opens / first needs it, decoded
   once, and kept for the session. Missing/failed art returns
   false so every caller keeps its existing fallback sprite. */
(function(root){
  'use strict';
  var CELL_H=360,STAND=340;
  var WIDTHS={'male-punch':383,'female-punch':380,'female-takedown':610,
    'male-takedown':590,'female-kick':459,'male-kick':470,
    'female-block-parry':538,'male-hurt-reaction':515,
    'male-block-parry':353,'female-hurt-down-getup':543,
    'male-hurt-down-getup':553,'enforcer1-punch-kick':314,
    'enforcer1-hurt-broken':463,'enforcer2-punch-kick':356,
    'enforcer2-hurt-broken':392,'agent-transform':274,'agent-grab':440,
    'npc-walk':168,'female-grab-throw':621,'male-grab-throw':552,
    'enforcer1-walk':225,'enforcer1-flow-punch':398,'enforcer2-walk':185,'female-landing-roll':402,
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
  /* v221 D.L. phone video: size issue not fixed, legs cut off.
     Audit all 25 sheets (alpha bbox + bottom-row width): the
     close-up crops have knees/shins at cell bottom (bottom-row
     alpha 117-224px wide vs 25-90 for real shoes), so no scale
     pass can restore legs that were never in the frame, and the
     wide torso reads giant beside the Runner. Cropped frames are
     DROPPED: draw() remaps them to the nearest full-body frame
     of the same sheet (legs/feet visible, sole on cell bottom).
     Dropped: enforcer1 punch 0-4, enforcer2 punch 0-4,
     enforcer1 hurt 0,1,7,8,9, male block-parry 0-5.
     Kept full-body: enforcer guard/kick halves, e1 kneel 2-6,
     e2 hurt/kneel all, male parry 6-9, all Runner sheets.
     Scales retuned so drawn height matches Runner standing
     (~340 cell): e1 guard 336x1.0, kick crouch x1.05-1.08,
     e1 kneel ~0.65 standing, e2 kneel ~0.64. */
  /* v224 D.L. video: size/feet STILL off. Root causes measured
     (alpha bbox, game-size contact mock vs Runner 234px):
     e1 hurt frame 6 was shin-cropped close-up (bbox 287x320,
     bottom-row 117px, giant head/torso) used for every hurt/air;
     e1 kneel 2-5 close-up mass (bbox ~330 wide) at x.80;
     e1 kick 7-9 anatomical LARGER than guard yet scaled UP
     1.05-1.08; Flow punch slim/small-head at scale 1 vs walk;
     e2 hurt 1-3,8 small-head at scale 1 vs guard 1.12.
     Fix: hurt remaps to kneel 5 / guard (dev-fight), kneel x.70
     (drawn ~124px = 0.53 Runner, head matches walk), kick
     x.92-.95, Flow x1.06 (height still under Runner: 340x1.06
     x.92=332<340 cell), e2 hurt x1.08-1.12. Contact: every
     cell bbox bottom=360 sole/knee line; rotation dip fixed
     in dev-fight drawFighter (lift by |sin rot|). */
  var REMAP={
    'enforcer1-punch-kick':[5,5,6,6,9,5,6,7,8,9],
    'enforcer2-punch-kick':[5,5,6,8,9,5,6,7,8,9],
    'enforcer1-hurt-broken':[5,5,2,3,4,5,5,5,5,5],
    'male-block-parry':[6,6,7,7,6,6,6,7,8,9]};
  var SCALE={
    'enforcer1-punch-kick':[1,1,1,1,1,1,1,.92,.95,.95],
    'enforcer2-punch-kick':[1.12,1.12,1.12,1.12,1.12,1.12,1.12,1.12,1.12,1.12],
    'enforcer1-hurt-broken':[.70,.70,.70,.70,.70,.70,.70,.70,.70,.70],
    'enforcer2-hurt-broken':[1,1.08,1.08,1.12,1.18,1.18,1.15,1.18,1.08,1],
    'enforcer1-flow-punch':[1.06,1.06,1.06,1.06,1.06,1.06,1.06,1.06,1.06,1.06],
    'male-block-parry':[1.05,1.05,1.05,1.05,1.05,1.05,1.05,1.05,1,1]};
  function safeFrame(name,frame){
    var f=clamp(Math.round(frame||0),0,(FRAMES[name]||10)-1),t=REMAP[name];
    return t?t[f]:f;
  }
  function scaleFor(name,frame){
    var t=SCALE[name];return t?t[safeFrame(name,frame)]:1;
  }
  /* v226 D.L.: kick not as smooth as source video. Cause: old
     sheets sampled 10 frames across the whole 5s clip (4 guard/
     idle, 1 extension, spin, recover) played linear in .44s.
     New kick sheets: 18 frames from the kick arc only
     (female 2.30-3.32s, male 1.42-2.54s), fixed crop window so
     support-foot anchor never jitters, 6x3 grid, cell 459/470x400,
     standing 340, anchor frac .30 (support foot, not cell center). */
  /* v230 D.L.: punch not true to source video - same defect as
     kick. Dense 18f punch arcs both Runners, 3 segments x 6
     (punch1 jab 0-5, punch2 cross 6-11, punch3 heavy 12-17;
     local 3 = extension), cell 383/380x400, anchor .43. */
  var FRAMES={'female-kick':18,'male-kick':18,'female-punch':18,'male-punch':18};
  var COLS={'female-kick':6,'male-kick':6,'female-punch':6,'male-punch':6};
  var HEIGHTS={'female-kick':400,'male-kick':400,'female-punch':400,'male-punch':400};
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
    root.fetch('assets/kling-frames/'+name+'.webp.b64?v=230')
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
    var cw=WIDTHS[name],f=safeFrame(name,frame);
    var cols=COLS[name]||5,ch=HEIGHTS[name]||CELL_H;
    var sc=h/STAND*scaleFor(name,f);
    g.save();
    g.translate(x,y);
    g.scale((dir<0?-1:1)*sc,sc);
    g.drawImage(e.img,(f%cols)*cw,Math.floor(f/cols)*ch,cw,ch,
      -cw*(anchorFrac==null?0.5:anchorFrac),-ch,cw,ch);
    g.restore();
    return true;
  }
  root.XtrixKling={load:load,ready:ready,preload:preload,draw:draw,
    frameFor:frameFor,widths:WIDTHS,frames:FRAMES,cols:COLS,heights:HEIGHTS,scaleFor:scaleFor,safeFrame:safeFrame,remap:REMAP};
  if(typeof module!=='undefined'&&module.exports)
    module.exports=root.XtrixKling;
})(typeof window!=='undefined'?window:globalThis);
