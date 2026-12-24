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
    'male-block-parry':353,'male-arm-catch':538,'female-hurt-down-getup':543,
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
    'male-block-parry':[1.05,1.05,1.05,1.05,1.05,1.05,1.05,1.05,1,1],
    /* v294 grab size: staged grab/takedown opponent measured
       330-345 cell px visible vs Runner 302-334 in the same
       frame, drawn at player height = opponent 234 arena,
       +9% over enforcer standing 215 (.92 rule). Whole-sheet
       x.96 is the compromise one sheet allows: opponent
       ~225, Runner holding ~211/200 (crouch pose). Female
       enforcer targets never use these sheets (dev-fight
       gate) — baked opponent is the male enforcer1. */
    'male-grab-throw':[.96,.96,.96,.96,.96,.96,.96,.96,.96,.96],
    'female-grab-throw':[.96,.96,.96,.96,.96,.96,.96,.96,.96,.96],
    /* v324 D.L.: female takedown animation bigger than it
       should be; male checked, same defect. Staged pair at
       x.96 drew opponent ~219 arena (over enforcer standing
       215) and female peak frame 5 (354 cell) at full Runner
       height 234. Takedown-only x.92 (the enforcer height
       rule): opponent ~210, Runner ~210 stance / 224 peak,
       feet sole stays cell bottom. Grab-throw unchanged. */
    'male-takedown':[.92,.92,.92,.92,.92,.92,.92,.92,.92,.92],
    'female-takedown':[.92,.92,.92,.92,.92,.92,.92,.92,.92,.92]};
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
  /* v251: sheet asset version, NOT the game version — bumping it
     with every release would re-download ~6MB of sheets. */
  var VER=323;
  /* Anchor defaults = today's call-site values (kick support
     foot .30, punch .43, solo .50). Explicit anchorFrac still
     wins (staged two-character sheets). */
  var ANCHOR={'female-kick':.30,'male-kick':.30,
    'female-punch':.43,'male-punch':.43};
  function anchorFor(name){return ANCHOR[name]==null?.5:ANCHOR[name];}
  var SEGMENTS={
    punch:{punch1:[0,5],punch2:[6,11],punch3:[12,17]},
    kick:{kick:[0,17]}};
  /* Extension frame per sheet, measured alpha bbox reach:
     female-kick peak 13 (plateau 11-14), male-kick peak 11
     (plateau 9-12), punch local 3 in each segment. */
  var HIT_FRAME={'female-kick':13,'male-kick':11,
    'female-punch':3,'male-punch':3};
  var cache={};
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  /* progress 0..1 across frame range [from,to] inclusive.
     v251: to omitted + name given defaults to the sheet's last
     frame; without name behaviour is unchanged (9). */
  function frameFor(progress,from,to,name){
    from=from||0;
    to=(to==null?(name&&FRAMES[name]?FRAMES[name]-1:9):to);
    return Math.round(from+clamp(progress||0,0,1)*(to-from));
  }
  function segmentRange(name,segment){
    var kind=/kick$/.test(name||'')?'kick':'punch';
    var seg=SEGMENTS[kind]&&SEGMENTS[kind][segment];
    return seg||[0,(FRAMES[name]||10)-1];
  }
  function frameForSegment(name,segment,progress){
    var r=segmentRange(name,segment);
    return frameFor(progress,r[0],r[1]);
  }
  /* v251 frame sync from MOVE timing, not a frame-data table:
     fd is {startup,active,recovery} in frames OR a live move
     {hitAt,hitEnd,dur} (t in the same unit), so Board 4/5 keep
     their own timing — only the drawn frame syncs to it.
     startup: wind-up arriving at extension on first active
     frame; active: play the extension plateau (hit -> hit+1,
     near-equal reach, no frozen hold); recovery: return to
     guard (segment end). */
  function frameForMove(name,segment,t,fd){
    var r=segmentRange(name,segment),start=r[0],end=r[1];
    var hit=start+(HIT_FRAME[name]==null?3:HIT_FRAME[name]);
    if(hit>end)hit=end;
    var plateau=Math.min(end,hit+1);
    var su,ac,re;
    if(fd&&fd.startup!=null){su=fd.startup;ac=fd.active||0;
      re=fd.recovery||0;}
    else if(fd&&fd.hitAt!=null){su=fd.hitAt;
      ac=Math.max(0,(fd.hitEnd||fd.hitAt)-fd.hitAt);
      re=Math.max(0,(fd.dur||fd.hitEnd||fd.hitAt)-(fd.hitEnd||fd.hitAt));}
    else return frameForSegment(name,segment,0);
    t=Math.max(0,t||0);
    var f;
    if(t<su)f=start+(su?t/su:1)*(hit-start);
    else if(t<su+ac)f=hit+(ac?(t-su)/ac:1)*(plateau-hit);
    else f=plateau+(re?clamp((t-su-ac)/re,0,1):1)*(end-plateau);
    return Math.round(clamp(f,start,end));
  }
  function now(){return root.Date&&root.Date.now?root.Date.now():0;}
  function status(name){
    var e=cache[name];
    if(!e)return 'idle';
    if(e.img&&e.img.naturalWidth)return 'ready';
    return e.failed?'failed':'loading';
  }
  /* v251 retry: fetch/decode failure retries twice (1s, then
     3s); ready() stays false meanwhile so fallback art shows.
     After the last retry failed=true. Only an EXPLICIT load()
     or preload() at least 10s later may try again — draw()
     calls ensure() non-explicitly every frame and must never
     re-fetch a dead sheet on a timer. */
  function attempt(name,entry,tries){
    entry.failed=false;entry.state='loading';
    if(typeof root.fetch!=='function'||typeof root.Image!=='function'){
      entry.failed=true;entry.failedAt=now();return;
    }
    var fail=function(){
      if(tries<2&&typeof root.setTimeout==='function'){
        root.setTimeout(function(){attempt(name,entry,tries+1);},
          tries===0?1000:3000);
      }else{entry.failed=true;entry.failedAt=now();}
    };
    root.fetch('assets/kling-frames/'+name+'.webp.b64?v='+VER)
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.text();})
      .then(function(b64){
        var bin=root.atob(b64.replace(/\s+/g,''));
        var bytes=new Uint8Array(bin.length);
        for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
        var url=root.URL.createObjectURL(
          new root.Blob([bytes],{type:'image/webp'}));
        var img=new root.Image();
        img.onload=function(){entry.img=img;entry.failed=false;
          if(root.URL.revokeObjectURL)root.URL.revokeObjectURL(url);};
        img.onerror=function(){
          if(root.URL.revokeObjectURL)root.URL.revokeObjectURL(url);
          fail();};
        img.src=url;
      }).catch(fail);
  }
  function ensure(name,explicit){
    if(!WIDTHS[name])return null;
    var entry=cache[name];
    if(entry){
      if(explicit&&entry.failed&&now()-(entry.failedAt||0)>=10000)
        attempt(name,entry,0);
      return entry;
    }
    entry={img:null,failed:false,failedAt:0,state:'idle'};
    cache[name]=entry;
    attempt(name,entry,0);
    return entry;
  }
  function load(name){return ensure(name,true);}
  function ready(name){
    var e=cache[name];
    return !!(e&&e.img&&e.img.naturalWidth);
  }
  function preload(names){
    (names||[]).forEach(function(n){ensure(n,true);});}
  /* v251: the CURRENT fight preload list, wrapped — spec list
     dropped hurt-down-getup/landing-roll/enforcer walks/
     flow-punch and added npc-walk; keeping the real list. */
  function preloadFight(gender){
    var kg=(gender==='female'||gender==='runnerF')?'female':'male';
    var list=[kg+'-punch',kg+'-kick',kg+'-block-parry',
      kg+'-grab-throw',kg+'-takedown',kg+'-hurt-down-getup',
      kg+'-landing-roll','enforcer1-punch-kick','enforcer1-hurt-broken',
      'enforcer1-walk','enforcer1-flow-punch','enforcer2-punch-kick',
      'enforcer2-hurt-broken','enforcer2-walk','agent-transform',
      'agent-grab'];
    if(kg==='male')list.push('male-hurt-reaction','male-arm-catch');
    preload(list);
    return list;
  }
  /* Resolves true when all named sheets are ready, false after
     maxMs; never rejects. Callers start anyway either way. */
  function whenReady(names,maxMs){
    var P=root.Promise;
    if(!P)return null;
    names=names||[];
    return new P(function(resolve){
      var t0=now();
      (function check(){
        if(names.every(ready))return resolve(true);
        if(now()-t0>=(maxMs||0))return resolve(false);
        if(typeof root.setTimeout==='function')
          root.setTimeout(check,50);
        else resolve(false);
      })();
    });
  }
  /* Draw one frame: feet at (x,y), standing height h, facing dir.
     anchorFrac: where the main character's feet sit across the
     cell (0.5 solo; staged two-character sheets anchor the actor
     left-of-center so the opponent lands on their real position).
     Returns false until decoded so callers keep fallback art. */
  function draw(g,name,frame,x,y,h,dir,anchorFrac){
    var e=ensure(name,false);
    if(!e||!e.img||!e.img.naturalWidth)return false;
    var cw=WIDTHS[name],f=safeFrame(name,frame);
    var cols=COLS[name]||5,ch=HEIGHTS[name]||CELL_H;
    var sc=h/STAND*scaleFor(name,f);
    g.save();
    g.translate(x,y);
    g.scale((dir<0?-1:1)*sc,sc);
    g.drawImage(e.img,(f%cols)*cw,Math.floor(f/cols)*ch,cw,ch,
      -cw*(anchorFrac==null?anchorFor(name):anchorFrac),-ch,cw,ch);
    g.restore();
    return true;
  }
  root.XtrixKling={load:load,ready:ready,preload:preload,draw:draw,
    frameFor:frameFor,widths:WIDTHS,frames:FRAMES,cols:COLS,heights:HEIGHTS,scaleFor:scaleFor,safeFrame:safeFrame,remap:REMAP,
    status:status,anchor:ANCHOR,anchorFor:anchorFor,segments:SEGMENTS,
    hitFrame:HIT_FRAME,frameForSegment:frameForSegment,
    frameForMove:frameForMove,preloadFight:preloadFight,
    whenReady:whenReady,VER:VER};
  if(typeof module!=='undefined'&&module.exports)
    module.exports=root.XtrixKling;
})(typeof window!=='undefined'?window:globalThis);
