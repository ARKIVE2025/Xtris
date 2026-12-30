/* BOARD 6 — CUT THE GRID (v437 contact SFX + Trace/mash/getup; v434 anti-stunlock poise + combo
   step-in + real Runner fight poses (Luna, D.L. "Fix" on the
   v433 re-review); v432 enforcers-only timed entry +
   real fight sprites + other-board fight mechanics; v430
   capability-gated fighting; v429 Trace/Agent + controls; v367 code-only hack animations at the props, D.L. Dec 25 2026).
   Built from D.L.'s generated image: the room art IS his image
   (board6-art.js, baked Runners removed), filling the whole
   screen identical to the picture — same desks, locker, servers,
   power core, crate, wall terminal, three glowing doors
   (north / far right / bottom right), reflective tile floor.
   Lock #4 isometric top-down builder room; Lock #5 existing
   Runners only, ONE selected Runner plays at a time.
   No words on the board (D.L.): no title, objective, labels or
   message boxes over the room. All words live in the Xtrix OS
   phone sidebar, which is present in this board (GRID screen:
   objective, message, prompt, station checklist). UI controls
   match the rest of the game: df HUD pills, floating MOVE
   joystick, BLOCK shoulder + fight diamond (KICK top, TAP left,
   GRAB right, USE bottom context), remappable diamond.
   Goal: cut power from the System — shut down their power grid,
   PG rerouted clear and stays lit. Five stations in sequence,
   grid 100 -> 0, room lights dim as it drops. Doors locked
   until next rooms are built. No top-right map.
   v432 (D.L. Dec 28 screenshot): ENFORCERS ONLY — no NPC
   workers in the room (v430 cast removed), no cone
   placeholders. Enforcers ENTER through the doors after a
   set time, drawn with the real Boards 4/5 fight sprites
   (js/fight-art.js + js/flow-art.js, lazy-loaded like
   Board 4); the Agent uses XtrixAgentSprites. Fighting follows
   D.L.'s capability rule: XTRIX ARTS moves (structure /
   BROKEN / takedown / parry-catch) work only when Arts is
   LEARNED and SELECTED in the Chair; everyone else gets the
   plain base moves (TAP combo, KICK, plain GRAB, plain BLOCK)
   and the board stays completable without throwing a punch.
   Coordinates are image units: x 0..16, y 0..9 across the
   picture, so collision/interact/doors align with the art.
   Depth: foreground slices of the same image redraw over the
   Runner when his feet are behind a desk/cabinet/door frame. */
"use strict";
(function(root){
  var doc=root.document;
  var ROOM={w:16,h:9};
  /* Doors in the image: north (top, right of core), far right
     (east wall), bottom right (south-east frame). Points are
     where the Runner stands to use them. */
  var DOORS=[
    {id:'north',label:'NORTH DOOR',x:10.75,y:2.5,side:'north'},
    {id:'east',label:'EAST DOOR',x:14.75,y:4.75,side:'east'},
    {id:'southeast',label:'SOUTH-EAST DOOR',x:12.35,y:7.55,side:'southeast'}];
  /* Five stations, shutdown sequence, stand points in front of
     the pictured props: left desk, locker, crate by the core,
     right desk, wall terminal beside the far-right door. */
  var STATIONS=[
    {id:'leftDesk',label:'LEFT TERMINAL',x:2.75,y:4.95,r:1.05,step:1,
     action:'ISOLATE THE FEED',power:80,hackKind:'type',hackDur:2.6,hackAt:[0.125,0.30],
     line:'ISOLATED — the System feed is cut off from the city lines. Grid at 80%.'},
    {id:'locker',label:'BREAKER CABINET',x:4.2,y:3.25,r:1.0,step:2,
     action:'PULL THE BREAKER',power:60,hackKind:'pull',hackDur:2.5,hackAt:[0.269,0.17],
     line:'BREAKER PULLED — heavy contacts drop open. Grid at 60%.'},
    {id:'crate',label:'CRATE',x:9.35,y:3.05,r:1.0,step:3,
     action:'DRAIN THE CELLS',power:40,hackKind:'kneel',hackDur:3.0,hackAt:[0.50,0.22],
     line:'CELLS DRAINED — stored charge bleeds off safe. Grid at 40%.'},
    {id:'rightDesk',label:'RIGHT TERMINAL',x:12.35,y:4.85,r:1.05,step:4,
     action:'REROUTE PG CLEAR',power:20,hackKind:'reroute',hackDur:2.8,hackAt:[0.79,0.24],
     line:'PG REROUTED CLEAR on the route you sent from the roof — PG stays lit. Grid at 20%.'},
    {id:'wallTerm',label:'WALL TERMINAL',x:13.95,y:4.65,r:0.95,step:5,
     action:'CUT THE MAIN',power:0,hackKind:'cut',hackDur:3.0,hackAt:[0.884,0.34],
     line:'MAIN CUT — THE SYSTEM GRID IS DOWN. PG HAS POWER. THEY DO NOT.'}];
  var RINGS={leftDesk:[2.2,4.55],locker:[4.2,2.92],crate:[9.35,2.78],
    rightDesk:[12.4,4.38],wallTerm:[14.3,4.42]};
  STATIONS.forEach(function(st){var r=RINGS[st.id]||[st.x,st.y];
    st.ring={x:r[0],y:r[1]};});
  /* Pictured props: collision footprints in image units. */
  var PROPS=[
    {sprite:'desk',x:0.75,y:2.35,w:2.85,h:2.05,drawW:2.85,station:'leftDesk'},
    {sprite:'locker',x:3.75,y:0.65,w:0.95,h:2.15,drawW:0.95,station:'locker'},
    {sprite:'server',x:4.95,y:0.35,w:2.0,h:2.15,drawW:2.0},
    {sprite:'core',x:6.85,y:0.25,w:1.45,h:2.45,drawW:1.45},
    {sprite:'crate',x:8.65,y:1.55,w:1.45,h:1.05,drawW:1.45,station:'crate'},
    {sprite:'desk',x:11.25,y:2.25,w:2.85,h:1.95,drawW:2.85,station:'rightDesk'},
    {sprite:'wallTerm',x:14.35,y:3.0,w:0.55,h:1.25,drawW:0.55,station:'wallTerm'},
    {sprite:'cabinet',x:2.9,y:5.85,w:2.05,h:1.65,drawW:2.05},
    {sprite:'doorFrame',x:13.0,y:5.7,w:2.9,h:3.2,drawW:2.9}];
  var SOLIDS=PROPS.map(function(pr){
    return {x:pr.x,y:pr.y,w:pr.w,h:pr.h};});
  /* Walkable floor polygon in image units (the pictured floor). */
  var FLOOR=[[0.7,4.95],[3.55,2.95],[7.9,2.6],[10.55,2.25],
    [14.85,4.2],[15.2,5.0],[13.05,8.3],[5.2,8.45],[0.7,6.25]];
  /* Exact interactive-prop sprites: pixel rects measured on
     D.L.'s 1440x803 image (normalized). The sprite IS that slice
     of the pictured prop, redrawn at the identical rect, so
     desks/locker/servers/core/crate/wall terminal/cabinet align
     1:1 with the room art — no offset, no substitute art.
     front = normalized y of the prop's front floor edge; the
     sprite redraws over the Runner only when his feet are
     behind that edge (real depth), screens re-animated on top. */
  var PROP_SPRITES=[
    {id:'leftDesk',station:'leftDesk',x:0.038,y:0.185,w:0.205,h:0.345,front:0.50},
    {id:'locker',station:'locker',x:0.228,y:0.045,w:0.082,h:0.265,front:0.315},
    {id:'serversL',x:0.315,y:0.030,w:0.105,h:0.250,front:0.29},
    {id:'core',station:'crate',x:0.410,y:0.000,w:0.128,h:0.295,front:0.30},
    {id:'serversR',x:0.532,y:0.025,w:0.082,h:0.225,front:0.26},
    {id:'crate',station:'crate',x:0.532,y:0.155,w:0.100,h:0.150,front:0.305},
    {id:'rightDesk',station:'rightDesk',x:0.700,y:0.155,w:0.175,h:0.335,front:0.475},
    {id:'wallTerm',station:'wallTerm',x:0.862,y:0.285,w:0.045,h:0.245,front:0.525},
    {id:'cabinet',x:0.185,y:0.610,w:0.145,h:0.235,front:0.845},
    {id:'seDoor',x:0.775,y:0.560,w:0.225,h:0.440,front:1.0}];
  var OCCLUDERS=PROP_SPRITES;
  /* Live computer screens: polygons measured on the pictured
     monitor glass (v365 — v363 polygons sat ~5-9% too low, the
     offset D.L. flagged). step = station taking that group
     offline; step 0 stays lit (PG route). */
  var SCREENS=[
    {id:'left1',step:1,prop:'leftDesk',pts:[[0.062,0.297],[0.099,0.272],[0.099,0.357],[0.062,0.382]]},
    {id:'left2',step:1,prop:'leftDesk',pts:[[0.102,0.260],[0.150,0.235],[0.150,0.315],[0.102,0.340]]},
    {id:'left3',step:1,prop:'leftDesk',pts:[[0.152,0.227],[0.197,0.202],[0.197,0.278],[0.152,0.303]]},
    {id:'locker',step:2,prop:'locker',pts:[[0.272,0.105],[0.288,0.100],[0.288,0.140],[0.272,0.145]]},
    {id:'server1',step:2,prop:'serversL',pts:[[0.345,0.095],[0.375,0.088],[0.375,0.245],[0.345,0.252]]},
    {id:'server2',step:2,prop:'serversL',pts:[[0.380,0.088],[0.408,0.082],[0.408,0.235],[0.380,0.242]]},
    {id:'core',step:3,prop:'core',pts:[[0.445,0.045],[0.488,0.038],[0.488,0.185],[0.445,0.192]]},
    {id:'server3',step:3,prop:'serversR',pts:[[0.545,0.075],[0.575,0.068],[0.575,0.205],[0.545,0.212]]},
    {id:'right1',step:0,prop:'rightDesk',pts:[[0.734,0.173],[0.779,0.193],[0.779,0.263],[0.734,0.243]]},
    {id:'right2',step:0,prop:'rightDesk',pts:[[0.780,0.193],[0.820,0.213],[0.820,0.290],[0.780,0.270]]},
    {id:'right3',step:0,prop:'rightDesk',pts:[[0.819,0.223],[0.849,0.238],[0.849,0.314],[0.819,0.298]]},
    {id:'wallTerm',step:5,prop:'wallTerm',pts:[[0.870,0.310],[0.897,0.298],[0.897,0.357],[0.870,0.369]]},
    {id:'cabinet',step:5,prop:'cabinet',pts:[[0.292,0.665],[0.314,0.657],[0.314,0.730],[0.292,0.738]]}];
  /* Bilinear point inside a screen quad (u across, v down) so
     code bars follow the monitor slant exactly. */
  function quadPoint(pts,u,v){
    var top={x:pts[0].x+(pts[1].x-pts[0].x)*u,
             y:pts[0].y+(pts[1].y-pts[0].y)*u};
    var bot={x:pts[3].x+(pts[2].x-pts[3].x)*u,
             y:pts[3].y+(pts[2].y-pts[3].y)*u};
    return {x:top.x+(bot.x-top.x)*v,y:top.y+(bot.y-top.y)*v};}
  function screenBrightness(screen,S){
    if(!screen)return 1;
    var hk=S&&S.hack;
    if(hk&&screen.step===hk.step){
      /* surge, then progressive dim as the channel lands */
      return hk.prog<0.15?1.35:Math.max(0.06,1.2-(hk.prog-0.15)/0.85*1.14);}
    if(hk&&hk.kind==='reroute'&&screen.step===0)
      return 1+hk.prog*0.6; /* PG screens brighten, stay lit */
    if(screen.step===0)return 1;
    if(S&&S.step>=screen.step)return 0.06;
    /* each earlier cut browns the remaining System screens */
    return Math.max(0.45,1-((S?S.step:0)*0.12));}
  function displayPower(S){
    if(!S||!S.hack)return S?S.power:100;
    var st=STATIONS.filter(function(x){return x.id===S.hack.id;})[0];
    if(!st)return S.power;
    return Math.round(S.power+(st.power-S.power)*S.hack.prog);}
  var PLAYER_H_TILES=2.7,DOOR_DRAW_W=1.55;
  var SPRITE_ASPECT={desk:0.94,server:2.05,core:1.56,crate:0.95,
    wallTerm:1.07,door:1.21,plant:1.67,water:2.14};
  function visibleHeightTiles(sprite,drawW){
    return drawW*(SPRITE_ASPECT[sprite]||1);}
  /* No words on the board: labels live in the phone. */
  function labelVisible(){return false;}
  function depthOf(x,y){return x+y;}
  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  function dist(a,b){var dx=a.x-b.x,dy=a.y-b.y;return Math.hypot(dx,dy);}
  /* Screen vector -> image-unit vector (screen-relative move). */
  function screenToGrid(sx,sy){return {x:sx,y:sy*0.9};}
  function gridToScreen(gx,gy,tw,th){
    return {x:gx*tw,y:gy*(th==null?tw:th)};}
  function inFloor(x,y){
    var inside=false;
    for(var i=0,j=FLOOR.length-1;i<FLOOR.length;j=i++){
      var xi=FLOOR[i][0],yi=FLOOR[i][1],xj=FLOOR[j][0],yj=FLOOR[j][1];
      if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside;}
    return inside;}
  function collide(p,r){
    r=r||0.3;
    SOLIDS.forEach(function(s){
      var nx=clamp(p.x,s.x,s.x+s.w),ny=clamp(p.y,s.y,s.y+s.h);
      var dx=p.x-nx,dy=p.y-ny,d2=dx*dx+dy*dy;
      if(d2<r*r){
        if(d2<1e-6){p.y=s.y+s.h+r;return;}
        var d=Math.sqrt(d2);p.x=nx+dx/d*r;p.y=ny+dy/d*r;}
    });
    if(!inFloor(p.x,p.y)){
      /* pull back toward room centre until on the floor */
      for(var i=0;i<24&&!inFloor(p.x,p.y);i++){
        p.x+=(8-p.x)*0.08;p.y+=(5.6-p.y)*0.08;}}
    p.x=clamp(p.x,0.45,ROOM.w-0.45);p.y=clamp(p.y,1.9,ROOM.h-0.25);
    return p;}
  function nearestStation(p){
    var best=null,bd=1e9;
    STATIONS.forEach(function(s){var d=dist(p,s);
      if(d<s.r&&d<bd){bd=d;best=s;}});
    return best;}
  function nearestDoor(p){
    var best=null,bd=1e9;
    DOORS.forEach(function(d){var dd=dist(p,d);
      if(dd<1.05&&dd<bd){bd=dd;best=d;}});
    return best;}
  /* USE picks whichever interactable is truly nearest, so a
     door never loses to a nearby station (Luna P2). */
  function nearestInteract(p){
    var st=nearestStation(p),dr=nearestDoor(p);
    if(st&&dr)return dist(p,st)<=dist(p,dr)?
      {kind:'station',item:st}:{kind:'door',item:dr};
    if(st)return {kind:'station',item:st};
    if(dr)return {kind:'door',item:dr};
    return null;}
  function nextStation(S){
    return STATIONS.filter(function(st){return st.step===S.step+1;})[0]||null;}
  /* Camera fit (v363, D.L.): zoom a little past cover so the
     screen can move and reveal the FULL image edge to edge,
     instead of cropping it. Camera gently follows the Runner,
     clamped so no void ever shows; HUD/controls are DOM and
     never pan. layout(W,H) with no camera = centred. */
  var CAMERA_ZOOM=1;
  function layout(W,H,camera){
    /* v364: identical image CONTAINED whole — every door visible
       on SE + Ultra; a darkened cover copy fills the screen
       behind it, so the board still fills the screen with no
       crop and no camera pan hiding the right/bottom doors. */
    var scale=Math.min(Math.max(W/ROOM.w,H/ROOM.h),Math.min(W/ROOM.w,H/ROOM.h)*1.08);
    var drawW=ROOM.w*scale,drawH=ROOM.h*scale;
    var ox=(W-drawW)/2,oy=(H-drawH)/2;
    var small=H<520;
    return {scale:scale,tw:scale,th:scale,ox:ox,oy:oy,
      drawW:drawW,drawH:drawH,fullBleed:true,contained:true,
      cameraZoom:CAMERA_ZOOM,panX:0,panY:0,
      uiScale:small?0.86:1,
      cluster:{x:W-46-(small?200:232),y:H-8-(small?196:232),
        w:small?200:232,h:small?196:232},
      joy:{x:10,y:H-10-116,w:116,h:116}};}
  function cameraTarget(W,H,player,camera){
    var lay=layout(W,H);return {x:lay.ox,y:lay.oy};}
  function stepCamera(camera,W,H,player,dt,reduced){
    var t=cameraTarget(W,H,player,camera);
    if(!camera)return t;camera.x=t.x;camera.y=t.y;return camera;}
  function poseScale(Hgt,pose){return Hgt/228;}
  /* Player animation (v365, D.L.: "player has no animation
     now"): explicit state machine over the EXISTING Runner
     frames (Lock #5). Walk = 6-frame cycle advanced by stride
     phase; fight = the real Boards 4/5 fight poses since v434
     (run cycle is only the fallback until the fight pack
     decodes); block = crouch; hurt/down/parry states added
     v434; idle = idle pose with a 1px breathing bob (scale
     NEVER changes — constant size). */
  function animState(S){
    var p=S.player;
    if(S.hack)return {kind:'hack',hackKind:S.hack.kind,
      prog:S.hack.prog,index:Math.floor(S.hack.prog*8)%8};
    if(S.over||p.downT>0)return {kind:'down',index:0,prog:0};
    if(p.getupT>0)return {kind:'getup',index:0,prog:0};
    if(p.attackT>0.02){
      var dur=p.attackKind==='kick'||p.attackKind==='finisher'||
        p.attackKind==='counterKick'?0.4:
        p.attackKind==='grab'||p.attackKind==='takedown'||
        p.attackKind==='grabCounter'?0.42:0.3;
      var prog=1-Math.max(0,Math.min(1,p.attackT/dur));
      /* v434: attackKind rides along so runnerPose can pick the
         REAL fight pose (punch1/2/3, kick, grab, takedown) —
         index stays for the run-cycle fallback + old tests */
      return {kind:'fight',attackKind:p.attackKind,
        index:Math.min(7,Math.floor(prog*8)),prog:prog};}
    /* v434 hurt: a landed hit on the Runner shows (was only a
       red flash over whatever pose happened to be up) */
    if(p.flash>0.12)return {kind:'hurt',index:0,prog:0};
    if(p.blocking&&p.catchT>0)return {kind:'parry',index:0,prog:0};
    if(p.blocking)return {kind:'block',index:0,prog:0};
    if(p.useT>0)return {kind:'use',index:0,prog:0};
    if(p.moving)return {kind:'walk',
      index:Math.floor(((p.walk||0)%(Math.PI*2))/(Math.PI*2)*6)%6,
      prog:((p.walk||0)%(Math.PI*2))/(Math.PI*2)};
    return {kind:'idle',index:0,prog:0};}
  function playerHeight(drawH){return drawH*0.245;}
  function toScreen(lay,gx,gy){
    return {x:lay.ox+gx*lay.scale,y:lay.oy+gy*lay.scale};}
  function objective(S){
    if(S.complete)return 'GRID DOWN — PG LIT, SYSTEM DARK';
    var n=nextStation(S);
    return 'GRID '+S.power+'% · '+(n?n.action+' — '+n.label:'');}
  function useStation(S,id){
    var st=STATIONS.filter(function(x){return x.id===id;})[0];
    if(!st)return null;
    if(S.complete){S.message='GRID IS DOWN. PG stays lit on its own route. '+
      'Doors stay locked until the next rooms are built.';return 'complete';}
    if(S.checked[id]){S.message=st.label+' — already done. '+objective(S)+'.';
      return 'done';}
    var n=nextStation(S);
    if(st.step!==S.step+1){
      S.message='NOT YET — '+(n?n.action+' at the '+n.label+' first.':'')+
        ' Grid holds at '+S.power+'%.';
      return 'wrong-order';}
    S.checked[id]=true;S.step=st.step;S.power=st.power;
    S.trace=clamp((S.trace||0)+4,0,100); /* v437 cooler */
    if(S.power>0)queueEnforcers(S,1,2.5); /* enter via door, timed */
    S.message=st.line;
    if(S.power<=0){S.complete=true;S.won=true;
      S.message=st.line+' Doors stay locked until the next rooms are built.';}
    return S.complete?'complete':'step';}
  /* v367 hack channel: USE starts a 2.5-3s channel at the prop;
     completion (power drop, screens offline) lands only when the
     channel finishes. Move hard or BLOCK cancels, nothing lost. */
  function startHack(S,id){
    if(S.hack)return 'busy';
    var st=STATIONS.filter(function(x){return x.id===id;})[0];
    if(!st)return null;
    if(S.complete||S.checked[id]||st.step!==S.step+1)
      return useStation(S,id); /* wrong-order/done/complete copy */
    S.hack={id:st.id,step:st.step,kind:st.hackKind||'type',
      t:0,dur:st.hackDur||2.7,prog:0,ticks:0,at:st.hackAt};
    S.player.useT=S.hack.dur;S.player.moving=false;
    S.message=st.action+' — working… move or BLOCK to cancel.';
    return 'start';}
  function cancelHack(S){
    if(!S.hack)return null;
    var st=STATIONS.filter(function(x){return x.id===S.hack.id;})[0];
    S.hack=null;S.player.useT=0;
    S.message='CANCELLED — '+(st?st.action+' not done. ':'')+objective(S)+'.';
    return 'cancel';}
  function stepHack(S,dt,input){
    if(!S.hack)return null;
    input=input||{};
    if(input.blocking||(input.moveMag||0)>0.45)return cancelHack(S);
    var hk=S.hack;hk.t+=dt;hk.prog=Math.min(1,hk.t/hk.dur);
    S.player.useT=Math.max(0,hk.dur-hk.t);
    var tick=Math.floor(hk.prog*8);
    if(tick>hk.ticks){hk.ticks=tick;hk.tickNow=true;}else hk.tickNow=false;
    if(hk.prog>=1){
      var id=hk.id,kind=hk.kind;S.hack=null;S.player.useT=0;
      S.hackFlash=0.65;S.hackFlashAt=hk.at;S.hackFlashKind=kind;
      return useStation(S,id);}
    return 'working';}
  function devActive(){
    return !!(root.XtrixDevTest&&root.XtrixDevTest.active&&
      root.XtrixDevTest.active());}
  function unlocked(){
    if(devActive())return true;
    return !!(root.JackSave&&JackSave.boardDone&&JackSave.boardDone(5));}
  /* ---- fight model (pure, testable; no NPCs in room yet) ---- */
  function newFighter(x,y,hp){return {x:x,y:y,hp:hp,maxHp:hp,
    structure:0,state:'idle',t:0,face:1,faceY:0,down:false,
    windup:0,cool:0,flash:0,poiseUntil:0};}
  var ENFORCER_FIRST_AT=12,ENFORCER_WAVE_EVERY=45;
  var ENTRY_DOORS=[{x:10.75,y:2.55,tx:10.2,ty:3.6},
    {x:14.7,y:4.8,tx:13.4,ty:5.2},{x:12.5,y:7.7,tx:11.6,ty:6.9}];
  var enforcerSeq=0;
  function spawnEnforcer(x,y){var f=newFighter(x,y,60);f.kind='enforcer';
    f.variant=(enforcerSeq++%3===2)?'enforcer2':'enforcer';
    f.tell=null;f.enterT=0;f.downT=0;f.slot=enforcerSeq%4;return f;}
  /* Enforcers enter the room after a set time (D.L. Dec 28):
     queued, then they walk in through a door — never already
     standing in the room at start, never on the Runner. */
  function queueEnforcers(S,n,delay){
    S.entryQueue=(S.entryQueue||0)+n;
    if(S.entryAt==null)S.entryAt=S.time+(delay==null?0:delay);
    return S.entryQueue;}
  function stepEntry(S,dt){
    if(S.complete||S.over)return;
    if(S.time>=ENFORCER_FIRST_AT&&!S.firstWaveDone){
      S.firstWaveDone=true;queueEnforcers(S,2,0);
      S.message='ENFORCERS ENTERING — doors north and east. '+
        'Fight, or keep cutting the grid.';}
    if(S.firstWaveDone&&S.power>0&&
       S.time>=(S.nextWaveAt||1e9)){
      S.nextWaveAt=S.time+ENFORCER_WAVE_EVERY;
      var alive=S.foes.filter(function(f){
        return f.kind==='enforcer'&&!f.down;}).length;
      if(alive<3)queueEnforcers(S,1,0);}
    if(!S.entryQueue||S.time<(S.entryAt||0))return;
    var alive2=S.foes.filter(function(f){
      return f.kind==='enforcer'&&!f.down;}).length;
    if(alive2>=4)return;
    S.entryQueue--;S.entryAt=S.time+1.6;
    var d=ENTRY_DOORS[(S.entryCount=(S.entryCount||0)+1)%ENTRY_DOORS.length];
    var f=spawnEnforcer(d.x,d.y);
    f.state='enter';f.enterT=1.4;f.tx=d.tx;f.ty=d.ty;
    f.face=d.tx>=d.x?1:-1;f.faceY=0;
    S.foes.push(f);}
  function spawnAgent(S){if(S.agent)return S.agent;
    var a=newFighter(10.75,2.7,Infinity);a.kind='agent';a.state='hunt';
    S.agent=a;S.foes.push(a);
    S.message='AGENT — YOU CANNOT BEAT HIM. RUN. HIDE BEHIND THE CABINET OR CRATE.';
    return a;}
  function agentLeaves(S){if(!S.agent)return;
    S.foes=S.foes.filter(function(f){return f!==S.agent;});S.agent=null;
    S.hideT=0;S.message='HE LOST YOU. Trace cooling — finish the grid.';}
  var HIDE_SPOTS=[{x:3.9,y:7.3,r:1.15},{x:9.35,y:3.35,r:1.0}];
  function inHideSpot(p){return HIDE_SPOTS.some(function(h){
    return Math.hypot(p.x-h.x,p.y-h.y)<h.r;});}
  /* ---- NPC workers (v430, D.L. "The NPCs need to be added") ----
     Existing XtrixNpc cast ONLY (Lock #5 — no new characters):
     office workers + maintenance + the security guard, the
     people who would staff a builder room. Each has their own
     work spots and their own scatter point + reaction delay
     (Lock #1 spirit: unique reactions, nobody clones a row).
     They work, walk between spots, step out of the Runner's
     way, and flee when a fight breaks out near them or the
     Agent enters. They are NEVER fight targets: targetInFront /
     hitFoe only ever scan S.foes, and NPCs carry no hp. */
  var NPC_KEYS=['office02','maintenance','office05','security01','office03'];
  var NPC_SPOTS=[{x:2.6,y:5.6},{x:5.9,y:3.15},{x:7.6,y:3.35},
    {x:12.3,y:5.6},{x:5.6,y:6.9}];
  var NPC_SCATTER=[{x:1.7,y:5.5},{x:5.4,y:3.45},{x:8.0,y:7.9},
    {x:14.55,y:5.55},{x:11.8,y:7.6}];
  function spawnNpcs(){return [];} /* v432: enforcers only */
  function npcDanger(S,n){
    if(S.agent)return true;
    if(S.player.attackT>0.1&&dist(S.player,n)<2.6)return true;
    return S.foes.some(function(f){return !f.down&&
      (f.state==='windup'||f.state==='hurt')&&dist(f,n)<2.6;});}
  function npcMoveTo(n,tx,ty,sp,dt){
    var dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy);
    if(d<0.08){n.moving=false;return true;}
    n.dir=dx>=0?1:-1;n.moving=true;
    n.x+=dx/d*sp*dt;n.y+=dy/d*sp*dt;collide(n,0.3);return false;}
  function stepNpcs(S,dt){
    if(!S.npcs||!S.npcs.length)return;
    var p=S.player;
    S.npcs.forEach(function(n,i){
      var danger=npcDanger(S,n);
      if(danger){n.calm=0;n.react+=dt;}
      else{n.react=0;n.calm+=dt;}
      if(n.state!=='flee'&&n.state!=='shelter'&&danger&&n.react>=n.delay){
        n.state='flee';n.moving=false;}
      if(n.state==='flee'){
        if(npcMoveTo(n,n.scatter.x,n.scatter.y,2.6,dt))n.state='shelter';
        return;}
      if(n.state==='shelter'){
        n.moving=false;
        if(n.calm>2.5)n.state='return';
        return;}
      if(n.state==='return'){
        var h=NPC_SPOTS[n.spot];
        if(npcMoveTo(n,h.x,h.y,1.5,dt)){n.state='work';n.t=6+i*1.3;}
        return;}
      /* yield: step out of the Runner's way, sideways first */
      var pd=dist(p,n);
      if(pd<0.8){
        var ax=pd>0.01?(n.x-p.x)/pd:n.dir,
            ay=pd>0.01?(n.y-p.y)/pd:0;
        n.x+=(-ay*0.6+ax*0.5)*1.9*dt;n.y+=(ax*0.6+ay*0.5)*1.9*dt;
        collide(n,0.3);n.dir=p.x>=n.x?-1:1;}
      if(n.state==='walk'){
        var s2=NPC_SPOTS[n.spot];
        if(npcMoveTo(n,s2.x,s2.y,1.15,dt)){n.state='work';n.t=6+((i*2.3)%5);}
        return;}
      /* work: stand the spot, then stroll to the next one */
      n.moving=false;n.t-=dt;
      if(n.t<=0){n.spot=(n.spot+1+(i%2))%NPC_SPOTS.length;n.state='walk';}
    });}
  /* ---- capability gate (v430, D.L.: "Fighting depends on
     user's capability choices") ---- Arts moves exist only for
     a player who LEARNED Xtrix Arts in the Chair (after Board 4)
     AND has it SELECTED — the game's own own+select rule, read
     through XtrixCapabilities.status(). No capability API
     (headless logic tests) = Arts on, matching DEV behaviour. */
  function artsState(){
    var C=root.XtrixCapabilities;
    if(!C||!C.status)return {on:true,owned:true,selected:true,known:false};
    try{var st=C.status();
      var owned=!!st.flow,selected=!!(st.selected&&st.selected.flow);
      return {on:owned&&selected,owned:owned,selected:selected,known:true};
    }catch(e){return {on:true,owned:true,selected:true,known:false};}}
  function artsReason(S){
    if(!S.arts||S.arts.on)return '';
    if(!S.arts.owned)return 'XTRIX ARTS NOT LEARNED — it is learned in the '+
      'Chair after Board 4. Base moves only here: TAP / KICK / GRAB / BLOCK.';
    return 'XTRIX ARTS NOT SELECTED — choose it in the Chair for parry + '+
      'takedowns. Base moves only here: TAP / KICK / GRAB / BLOCK.';}
  /* Trace: fighting/hacking raises it; quiet + hiding cools it.
     >=75 an Agent appears (unbeatable); hide still 3s or cool
     under 45 and he leaves. Catch = run over, Trace resets 40. */
  function stepTrace(S,dt,quiet){
    if(S.over||S.complete)return;
    if(S.hack)S.trace+=2.5*dt; /* v437: was 5 — Agent by station 3 */
    if(quiet)S.trace-=(S.player.hidden?14:3.5)*dt;
    S.trace=clamp(S.trace,0,100);
    if(S.trace>=(S.agentTrace||75)&&!S.agent)spawnAgent(S);
    if(S.agent){
      if(S.player.hidden&&quiet){S.hideT+=dt;
        if(S.hideT>=3){S.trace=40;agentLeaves(S);return;}}
      else S.hideT=0;
      if(S.trace<45)agentLeaves(S);}}
  function newState(runnerId,opts){
    var arts=(opts&&opts.arts)?opts.arts:artsState();
    var S={runner:runnerId==='runnerF'?'runnerF':'runnerM',
      player:Object.assign(newFighter(7.6,5.9,100),{combo:0,comboT:0,
        blocking:false,attackT:0,attackKind:null,catchT:0,hidden:false,invuln:0,downT:0,getupT:0,getups:1}),
      foes:[],npcs:spawnNpcs(),arts:arts,
      entryQueue:0,entryAt:null,entryCount:0,firstWaveDone:false,
      nextWaveAt:ENFORCER_FIRST_AT+ENFORCER_WAVE_EVERY,
      buffer:null,hitstop:0,sfxEvents:[],
      trace:12,agent:null,agentTrace:75,hideT:0,caught:false,
      checked:{},power:100,step:0,complete:false,hack:null,hackFlash:0,hackFlashAt:null,hackFlashKind:null,
      message:'BOARD 6 — CUT THE GRID. PG has the route from the roof. '+
        'Now shut down the System power grid: start at the LEFT TERMINAL.',
      prompt:'',over:false,won:false,time:0};
    if(!arts.on)S.message+=' '+artsReason(S);
    return S;}
  function aimDir(S,move){
    var p=S.player;
    if(move&&(Math.abs(move.x)>0.2||Math.abs(move.y)>0.2)){
      var m=Math.hypot(move.x,move.y);
      p.face=move.x/m;p.faceY=move.y/m;return {x:p.face,y:p.faceY};}
    var best=null,bd=1e9;
    S.foes.forEach(function(f){if(f.down)return;var d=dist(p,f);
      if(d<bd){bd=d;best=f;}});
    if(best&&bd>0.01){p.face=(best.x-p.x)/bd;p.faceY=(best.y-p.y)/bd;}
    return {x:p.face,y:p.faceY};}
  function targetInFront(S,range){
    var p=S.player,best=null,bd=1e9;
    S.foes.forEach(function(f){if(f.down)return;
      var dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy);
      if(d>range||d<0.01)return;
      var dot=(dx*p.face+dy*p.faceY)/d;
      if(dot<0.25)return;
      if(d<bd){bd=d;best=f;}});
    return best;}
  /* v434 combo step-in (Board 4 parity lunge): an attack
     closes toward its target during the swing, so a landed
     hit's knockback cannot strand the rest of the combo out
     of range — on v433 every next combo needed a manual
     walk-in first. reachTarget finds a foe inside
     range+lunge, steps in, and returns it only if it is now
     inside the true range. */
  function stepIn(S,f,amount){
    var p=S.player,dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy);
    if(d<=0.8)return;
    var step=Math.min(amount,d-0.8);
    p.x+=dx/d*step;p.y+=dy/d*step;collide(p,0.3);}
  function reachTarget(S,range,lunge){
    var f=targetInFront(S,range+lunge);
    if(!f)return null;
    stepIn(S,f,lunge);
    var p=S.player;
    return Math.hypot(f.x-p.x,f.y-p.y)<=range+0.06?f:null;}
  function queueSfx(S,name){if(!S.sfxEvents)S.sfxEvents=[];
    S.sfxEvents.push(name);if(S.sfxEvents.length>12)S.sfxEvents.shift();}
  function drainSfx(S){var q=S.sfxEvents||[];S.sfxEvents=[];return q;}
  function contextUseVisible(S,near){
    /* v437 USE/BLOCK: Lock #7 bottom slot — USE only when safe.
       In a fight / windup / Agent / hack channel, BLOCK owns the
       slot so touch players can always block or cancel. */
    if(!near||S.hack||S.over||S.agent)return false;
    return !S.foes.some(function(f){return !f.down&&
      f.kind==='enforcer'&&(dist(S.player,f)<2.1||f.state==='windup');});}
  function playerDown(S){
    var p=S.player;
    if(p.getups>0&&!S.caught){p.getups--;p.hp=0;p.downT=1.2;
      p.combo=0;p.attackT=0;p.catchT=0;S.buffer=null;
      S.message='DOWN — GET UP. One getup left used; next down ends the run.';
      queueSfx(S,'kickHit');return 'getup';}
    p.hp=0;S.over=true;
    S.message='DOWN — tap RESTART to run the room again.';
    queueSfx(S,'kickHit');return 'down';}
  function hitFoe(S,f,dmg,structure,launch,heavy,kind){
    if(f.kind==='agent'){S.trace=clamp(S.trace+5,0,100);f.flash=0.1;
      queueSfx(S,'deny');
      S.message='AGENT — YOU CANNOT BEAT HIM. RUN. HIDE.';return;}
    S.trace=clamp((S.trace||0)+1,0,100); /* v437 cooler */
    /* v437 anti-mash (Board 4 v225 model): 4 landed TAPs inside
       the window and he guards — chip only, no structure/combo
       credit, counter windup. KICK/GRAB/counter resets it. */
    if(kind==='tap'){
      f.mashHits=(f.mashHits||0)+1;f.mashT=1.4;
      if(f.mashHits>=4&&f.hp>2){
        f.hp=Math.max(1,f.hp-1);f.flash=0.18;f.mashHits=0;
        S.player.combo=0;S.player.comboT=0;
        if(f.state!=='windup'){f.state='windup';f.windup=0.55;
          f.tell='HIGH';}
        queueSfx(S,'punchHit');
        S.message='GUARDED — TAP mash read. KICK, GRAB or BLOCK-counter.';
        return;}
    }else{f.mashHits=0;f.mashT=0;}
    queueSfx(S,(kind==='kick'||kind==='finisher'||kind==='counterKick'||
      kind==='grab'||kind==='grabCounter'||kind==='takedown')?
      'kickHit':'punchHit');
    /* structure is an XTRIX ARTS mechanic (v430 capability
       gate): without Arts selected, hits deal HP damage only —
       no structure, no BROKEN, no takedown. HP always works,
       so enforcers stay beatable on base moves alone. */
    f.hp-=dmg;f.structure+=(S.arts&&S.arts.on)?structure:0;f.flash=0.18;
    var p=S.player,dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy)||1;
    /* v434: knockback cut (0.32/0.85 -> 0.12/0.35) — with the
       step-in above, combos chain from mid-distance, and a
       foe is no longer pushed out of its own strike range
       (on the first build it had to walk back before it
       could even start its windup, and died mid-swing) */
    f.x+=dx/d*(launch?0.35:0.12);f.y+=dy/d*(launch?0.35:0.12);
    collide(f,0.3);
    if(f.hp<=0||f.structure>=100){f.down=true;f.state='down';f.downT=2.2;f.hp=Math.max(0,f.hp);
      f.canGetup=f.hp>15&&!f.gotUp;}
    else if((S.time||0)>=(f.poiseUntil||0)&&
            f.state!=='windup'){
      /* v434 anti-stunlock, Board 4 model. ONE stun per POISE
         window (0.9s from the stun): inside the window further
         hits still deal damage/structure/knockback, but they
         cannot put the foe back into hurt — so no attack
         rhythm (TAP mash, kick loop) can lock an enforcer out
         of ever swinging (v433: mash killed in ~3.4s with foe
         windups started 0). Stuns are longer than v433's .28
         (Board 4: punch .38-.40, heavy .55). HEAVY hits
         (kick / finisher / launcher / grab / counters) also
         reset the windup outright. And a foe already
         mid-windup is COMMITTED: no hit stuns it out of the
         swing — the swing plays through and the answer is
         Board 4's answer: block the tell, catch, counter. */
      f.state='hurt';f.t=heavy?0.5:0.4;
      if(heavy)f.windup=0;
      f.poiseUntil=(S.time||0)+0.9;}
    /* else POISE / committed windup: damage landed, but the
       foe's state and swing are untouched — it fights on */
    var enf=S.foes.filter(function(e){return e.kind==='enforcer';});
    if(enf.length&&enf.every(function(e){return e.down;})&&!S.agent){
      S.message='ENFORCERS DOWN — stations and doors are yours to check.';}
  }
  function bufferInput(S,kind,move){
    S.buffer={kind:kind,move:move?{x:move.x,y:move.y}:null,t:0.35};
    return 'buffered';}
  function playerTap(S,move){
    var p=S.player;if(S.hack||S.over||p.downT>0||p.getupT>0)return null;
    if(p.attackT>0.12)return bufferInput(S,'tap',move);
    aimDir(S,move);
    if(p.catchT>0){
      var c=reachTarget(S,1.6,0.5);p.catchT=0;p.attackT=0.3;p.attackKind='counter';
      if(c)hitFoe(S,c,10,24,false,true,'counter');return 'counter';}
    var step=(p.comboT>0)?Math.min(3,p.combo+1):1;
    p.attackT=0.3;p.attackKind='tap'+step;
    var f=reachTarget(S,1.55,0.5);
    if(f){p.combo=step;p.comboT=1.1;S.hitstop=step===3?0.07:0.04;
      hitFoe(S,f,step===3?12:8,step===3?22:14,step===3,step===3,'tap');}
    else p.combo=0; /* combo counts landed hits only */
    if(p.combo>=3)p.combo=0;
    return p.attackKind;}
  function playerKick(S,move){
    var p=S.player;if(S.hack||S.over||p.downT>0||p.getupT>0)return null;
    if(p.attackT>0.12)return bufferInput(S,'kick',move);
    aimDir(S,move);
    if(p.catchT>0){var c=reachTarget(S,1.7,0.55);p.catchT=0;
      p.attackT=0.38;p.attackKind='counterKick';
      if(c)hitFoe(S,c,13,28,true,true,'counterKick');return 'counterKick';}
    var finisher=p.combo>=2;
    p.attackT=0.4;p.attackKind=finisher?'finisher':'kick';
    var f=reachTarget(S,1.75,0.55);
    if(f){S.hitstop=finisher?0.09:0.05;
      hitFoe(S,f,finisher?18:11,finisher?34:18,finisher,true,finisher?'finisher':'kick');}
    p.combo=0;p.comboT=0;
    return p.attackKind;}
  function playerGrab(S,move){
    var p=S.player;if(S.hack||S.over||p.downT>0||p.getupT>0)return null;
    if(p.attackT>0.12)return bufferInput(S,'grab',move);
    aimDir(S,move);
    /* v434: GRAB range now matches TAP (1.55, was 1.5 — the
       takedown used to whiff where a TAP connected) */
    var f=reachTarget(S,1.55,0.5);
    p.attackT=0.42;
    if(p.catchT>0){p.catchT=0;p.attackKind='grabCounter';
      if(f)hitFoe(S,f,14,32,true,true,'grabCounter');return 'grabCounter';}
    if(f&&f.structure>=70&&S.arts&&S.arts.on){p.attackKind='takedown';
      hitFoe(S,f,999,999,true,true,'takedown');return 'takedown';}
    p.attackKind='grab';
    if(f){hitFoe(S,f,7,20,true,true,'grab');
      /* v430: a GRAB without Arts is a PLAIN grab — say why it
         was not a takedown, in the phone, never a dead button. */
      if(S.arts&&!S.arts.on)S.message='PLAIN GRAB — '+artsReason(S);}
    return 'grab';}
  function stepFoes(S,dt){
    var p=S.player;
    p.invuln=Math.max(0,(p.invuln||0)-dt);
    if(p.downT>0){p.downT-=dt;
      S.foes.forEach(function(f){if(!f.down&&f.kind==='enforcer'){
        f.windup=0;f.state='idle';}});
      if(p.downT<=0){p.hp=35;p.getupT=0.45;p.invuln=1.5;
        S.message='GET UP — 35 HP. Next down ends the run.';}
      return;}
    if(p.getupT>0)p.getupT=Math.max(0,p.getupT-dt);
    if(S.over){ /* v433: run over — enforcers stand down instead
       of freezing mid-pose around a standing Runner (video) */
      S.foes.forEach(function(f){if(!f.down&&f.kind==='enforcer'){
        f.windup=0;f.state='idle';f.flash=Math.max(0,f.flash-dt);}});
      return;}
    stepEntry(S,dt);
    /* separation: enforcers never stack/climb each other or
       stand inside the Runner (other-board fight parity) */
    S.foes.forEach(function(f){
      if(f.down||f.kind!=='enforcer')return;
      S.foes.forEach(function(o){
        if(o===f||o.down||o.kind!=='enforcer')return;
        var dx=f.x-o.x,dy=f.y-o.y,d=Math.hypot(dx,dy);
        if(d<0.62){var push=(0.62-d)*0.5;
          if(d<=0.01){dx=(f.slot%2)?1:-1;dy=0.4;d=Math.hypot(dx,dy);push=0.31;}
          f.x+=dx/d*push;f.y+=dy/d*push;collide(f,0.3);}});
      var pd=dist(p,f);
      if(pd>0.01&&pd<0.55&&f.state!=='enter'){
        f.x+=(f.x-p.x)/pd*(0.55-pd);f.y+=(f.y-p.y)/pd*(0.55-pd);
        collide(f,0.3);}});
    S.foes.forEach(function(f){
      if(f.mashT>0){f.mashT-=dt;if(f.mashT<=0)f.mashHits=0;}
      if(f.state==='getup'){f.t-=dt;if(f.t<=0){f.state='idle';f.cool=0.8;}return;}
      if(f.down){f.downT=Math.max(0,(f.downT||0)-dt);
        if(f.downT<=0&&f.canGetup){f.down=false;f.gotUp=true;
          f.canGetup=false;f.structure=40;f.state='getup';f.t=0.45;
          f.windup=0;S.message='ENFORCER GETS UP — finish him with KICK/GRAB.';}
        return;}
      if(f.state==='enter'){
        f.flash=Math.max(0,f.flash-dt);
        var edx=f.tx-f.x,edy=f.ty-f.y,ed=Math.hypot(edx,edy);
        if(ed>0.05){f.face=edx/ed;f.faceY=edy/ed;
          f.x+=f.face*1.7*dt;f.y+=f.faceY*1.7*dt;collide(f,0.3);}
        f.enterT-=dt;
        if(f.enterT<=0||ed<=0.05){f.state='idle';f.cool=0.5;}
        return;}
      if(f.kind==='agent'){
        f.flash=Math.max(0,f.flash-dt);
        var ad=dist(p,f),adx=p.x-f.x,ady=p.y-f.y;
        if(ad>0.01){f.face=adx/ad;f.faceY=ady/ad;}
        if(p.hidden&&ad>1.6){f.state='search';
          f.x+=Math.sin(S.time*0.7)*0.8*dt;collide(f,0.3);return;}
        f.state='hunt';
        if(ad<0.55&&!S.over){S.over=true;S.caught=true;S.trace=40;
          S.message='CAUGHT BY THE AGENT — tap RESTART. Next time: hide, cool Trace.';
          return;}
        var asp=3.85;f.x+=f.face*asp*dt;f.y+=f.faceY*asp*dt;
        collide(f,0.3);return;}
      f.flash=Math.max(0,f.flash-dt);f.cool-=dt;if(f.windup<=0)f.tell=f.tell;
      if(f.state==='hurt'){f.t-=dt;if(f.t<=0)f.state='idle';return;}
      var d=dist(p,f),dx=p.x-f.x,dy=p.y-f.y;
      if(d>0.01){f.face=dx/d;f.faceY=dy/d;}
      if(f.windup>0){
        f.windup-=dt;
        if(f.windup<=0){
          f.cool=1.15;
          if(d<1.45){
            if(f.tell==='GRAB'){
              /* GRAB tell is unblockable (other boards): move */
              if(p.invuln>0){S.message='SLIPPED THE GRAB — keep moving.';}
              else{p.hp-=9;p.flash=0.25;p.combo=0;p.invuln=0.7;queueSfx(S,'kickHit');
              S.message='GRABBED — GRAB tell cannot be blocked. Move off it.';
              if(p.hp<=0)playerDown(S);}}
            else if(p.blocking&&f.tell==='LOW'){
              p.flash=0.1;f.cool=Math.max(f.cool,0.6);queueSfx(S,'punchHit');
              S.message='LOW BLOCKED — no catch on a low strike.';}
            else if(p.blocking&&!(S.arts&&S.arts.on)){
              /* v430 plain BLOCK (no Arts selected): the hit is
                 stopped, no damage — but parry/catch is an Arts
                 move, so no counter window opens. */
              p.flash=0.1;f.cool=Math.max(f.cool,0.6);queueSfx(S,'punchHit');
              S.message='BLOCKED — parry + counters need XTRIX ARTS. '+
                artsReason(S);}
            else if(p.blocking){
              p.face=f.face*-1;p.faceY=f.faceY*-1;p.catchT=0.85;
              f.state='caught';f.t=0.85;queueSfx(S,'punchHit');
              S.message='CAUGHT — TAP, KICK or GRAB to counter!';}
            else if(p.invuln>0){
              /* v433 hurt i-frames (Boards 4/5 parity, dev-fight
                 0.7s): two enforcers cannot chain-hit the Runner
                 to DOWN with no chance to move or block */
              S.message='HIT — move, hold BLOCK, then counter.';}
            else{p.hp-=f.tell==='LOW'?8:11;p.flash=0.25;p.combo=0;
              p.invuln=0.7;queueSfx(S,f.tell==='LOW'?'kickHit':'punchHit');
              S.message='HIT — hold BLOCK, then counter.';
              if(p.hp<=0)playerDown(S);}
          }
        }
        return;}
      if(f.state==='caught'){f.t-=dt;if(f.t<=0)f.state='idle';return;}
      if(d>1.3){
        /* v434: windup may start from 1.3 — a foe's strike
           resolves out to 1.45, so a foe knocked to 1.2 was
           INSIDE its own strike range yet could not start
           swinging; it had to walk back first and died
           mid-walk under TAP pressure */
        /* flank slot: approach offset around the Runner so two
           enforcers do not queue on one line */
        var ang=Math.atan2(p.y-f.y,p.x-f.x)+
          ((f.slot%2)?0.55:-0.55)*(d>2.2?1:0.3);
        var sp=d>3.4?1.55:1.15;
        f.x+=Math.cos(ang)*sp*dt;f.y+=Math.sin(ang)*sp*dt;
        collide(f,0.3);f.state='walk';}
      else if(f.cool<=0&&!S.over){
        f.windup=0.55;f.state='windup';
        f.tell=(f.slot%4===3)?'GRAB':(f.slot%4===1)?'LOW':'HIGH';
        f.slot++;}
      else f.state='idle';
    });}
  function comboPrompt(S){
    var p=S.player;
    if(S.over)return S.caught?'CAUGHT — RESTART':'DOWN — RESTART';
    if(S.player.downT>0)return 'DOWN — GET UP';
    if(S.player.getupT>0)return 'GET UP — MOVE · BLOCK';
    if(!S.firstWaveDone&&!S.foes.length)
      return 'CUT THE GRID — ENFORCERS IN '+
        Math.max(0,Math.ceil(ENFORCER_FIRST_AT-S.time))+'s';
    if(S.arts&&!S.arts.on&&p.combo===0&&!S.agent)
      return 'TAP TAP TAP · TAP TAP KICK';
    if(S.agent)return S.player.hidden?'HIDDEN — STAY STILL':'AGENT — RUN · HIDE CABINET/CRATE';
    if(p.catchT>0)return 'COUNTER: TAP · KICK · GRAB';
    var broken=S.foes.some(function(f){return !f.down&&f.structure>=70;});
    if(broken)return 'BROKEN — GRAB = TAKEDOWN';
    if(p.combo===1)return 'TAP ▸ TAP ▸ KICK FINISHER';
    if(p.combo===2)return 'KICK = FINISHER · TAP = LAUNCH';
    if(p.blocking)return 'BLOCKING — catch the strike';
    return 'AIM + TAP TAP TAP · TAP TAP KICK';}
  var LOGIC={ROOM:ROOM,DOORS:DOORS,STATIONS:STATIONS,SOLIDS:SOLIDS,
    PROPS:PROPS,FLOOR:FLOOR,OCCLUDERS:OCCLUDERS,inFloor:inFloor,
    screenToGrid:screenToGrid,gridToScreen:gridToScreen,collide:collide,
    nearestStation:nearestStation,nearestDoor:nearestDoor,
    nearestInteract:nearestInteract,SCREENS:SCREENS,
    screenBrightness:screenBrightness,PROP_SPRITES:PROP_SPRITES,quadPoint:quadPoint,animState:animState,CAMERA_ZOOM:CAMERA_ZOOM,
    cameraTarget:cameraTarget,stepCamera:stepCamera,poseScale:poseScale,playerHeight:playerHeight,
    nextStation:nextStation,objective:objective,layout:layout,startHack:startHack,stepHack:stepHack,cancelHack:cancelHack,displayPower:displayPower,
    toScreen:toScreen,useStation:useStation,
    labelVisible:labelVisible,depthOf:depthOf,
    visibleHeightTiles:visibleHeightTiles,
    PLAYER_H_TILES:PLAYER_H_TILES,DOOR_DRAW_W:DOOR_DRAW_W,
    SPRITE_ASPECT:SPRITE_ASPECT,
    newState:newState,playerTap:playerTap,playerKick:playerKick,
    playerGrab:playerGrab,stepFoes:stepFoes,comboPrompt:comboPrompt,stepTrace:stepTrace,spawnAgent:spawnAgent,agentLeaves:agentLeaves,inHideSpot:inHideSpot,HIDE_SPOTS:HIDE_SPOTS,
    targetInFront:targetInFront,hitFoe:hitFoe,drainSfx:drainSfx,contextUseVisible:contextUseVisible,playerDown:playerDown,unlocked:unlocked,queueEnforcers:queueEnforcers,
    stepEntry:stepEntry,ENFORCER_FIRST_AT:ENFORCER_FIRST_AT,ENTRY_DOORS:ENTRY_DOORS,
    spawnNpcs:spawnNpcs,stepNpcs:stepNpcs,NPC_KEYS:NPC_KEYS,
    NPC_SPOTS:NPC_SPOTS,NPC_SCATTER:NPC_SCATTER,
    artsState:artsState,artsReason:artsReason,npcDanger:npcDanger};
  if(typeof module!=='undefined'&&module.exports)module.exports=LOGIC;
  if(!doc)return;
  /* ---- playable overlay: same UI as the rest of the game ---- */
  function el(tag,cls,text){var e=doc.createElement(tag);
    if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  var open=false;
  function start(){
    if(open)return true;
    if(!unlocked())return false;
    if(!devActive()&&root.XtrixFreed&&XtrixFreed.requireSignIn&&
       !XtrixFreed.requireSignIn('BOARD 6 — CUT THE GRID'))return false;
    open=true;
    var runnerId=root.XtrixCharacters&&XtrixCharacters.runnerId?
      XtrixCharacters.runnerId():'runnerM';
    var S=newState(runnerId),paused=false,savedComplete=false;
    var camera=null;
    var reducedMotion=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var wrap=el('div','xtrix-board6');
    wrap.setAttribute('role','dialog');
    wrap.setAttribute('aria-label','Board 6 cut the grid');
    wrap.style.cssText='position:fixed;inset:0;z-index:70;background:#010604;'+
      'overflow:hidden;font-family:Rajdhani,system-ui,sans-serif;color:#d6ffe0;'+
      'touch-action:none;user-select:none;-webkit-user-select:none';
    var cv=el('canvas','b6-canvas');
    cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
    wrap.appendChild(cv);
    /* HUD: same pills as fight boards, no words over the room —
       EXIT / RESTART / pause + grid power bar only. */
    var hud=el('div','df-hud b6-hud');
    hud.style.cssText='position:absolute;top:0;left:0;right:0;'+
      'background:linear-gradient(180deg,rgba(3,6,4,.72),rgba(3,6,4,0));'+
      'border-bottom:0;pointer-events:none';
    var exit=el('button','df-btn df-exit','EXIT');exit.type='button';
    var restartBtn=el('button','df-btn','RESTART');restartBtn.type='button';
    var pauseBtn=el('button','df-btn df-pause','❚❚');pauseBtn.type='button';
    pauseBtn.setAttribute('aria-label','Pause');
    [exit,restartBtn,pauseBtn].forEach(function(b){
      b.style.pointerEvents='auto';hud.appendChild(b);});
    var powerBar=el('div','df-health b6-power');
    powerBar.setAttribute('aria-label','Grid power');
    var powerFill=el('i');powerBar.appendChild(powerFill);
    hud.appendChild(powerBar);
    /* v433: player HP visible (Boards 4/5 health bar) — the
       green GRID bar alone read as health, so DOWN arrived
       with no warning (D.L. Dec 28 video) */
    var hpBar=el('div','df-health b6-hp');
    hpBar.setAttribute('aria-label','Runner health');
    var hpFill=el('i');hpBar.appendChild(hpFill);
    hud.appendChild(hpBar);
    /* v433 (D.L.): TRACE top-right in the HUD row, same read as
       the other boards (label + % over a thin amber bar) — not
       a pill floating top-center over the room */
    var traceWrap=el('div','trace-wrap b6-trace-wrap');
    var traceVal=el('div','val');
    traceVal.appendChild(el('span','','TRACE'));
    var tracePct=el('span','','18%');traceVal.appendChild(tracePct);
    var traceBar=el('div','tracebar');var traceFill=el('i');
    traceBar.appendChild(traceFill);
    traceWrap.appendChild(traceVal);traceWrap.appendChild(traceBar);
    hud.appendChild(traceWrap);
    wrap.appendChild(hud);
    var promptPill=el('div','b6-prompt','');wrap.appendChild(promptPill);
    /* real Boards 4/5 fight sprites, lazy like Board 4 */
    ['js/fight-art.js?v=316','js/flow-art.js?v=295'].forEach(function(src){
      if((src.indexOf('fight-art')>=0&&root.XtrixFightArt)||
         (src.indexOf('flow-art')>=0&&root.XtrixFlowArt))return;
      var sc=doc.createElement('script');sc.src=src;
      sc.onload=function(){preloadFoeArt();};
      doc.head.appendChild(sc);});
    var rankChip=el('div','b6-rank','');wrap.appendChild(rankChip);
    var completeBox=el('div','b6-complete hidden');
    completeBox.style.display='none';
    completeBox.innerHTML='<b>GRID DOWN</b><div>PG HAS POWER. THEY DO NOT.</div>';
    var againBtn=el('button','df-btn','RUN IT AGAIN');againBtn.type='button';
    completeBox.appendChild(againBtn);wrap.appendChild(completeBox);
    againBtn.addEventListener('click',function(){restartBtn.click();});
    /* v433: DOWN / CAUGHT gets a real end box like the fight
       boards (df-end) with big RESTART / EXIT — before, the
       only signal was a small prompt pill while movement,
       buttons and enforcers all locked, so the board read as
       frozen/broken (D.L. Dec 28 video) */
    var downBox=el('div','b6-down hidden');
    downBox.style.display='none';
    var downTitle=el('b','','DOWN');downBox.appendChild(downTitle);
    var downText=el('p','','');downBox.appendChild(downText);
    var downRow=el('div','b6-down-row');
    var downRestart=el('button','df-btn','RESTART');downRestart.type='button';
    var downExit=el('button','df-btn df-exit','EXIT');downExit.type='button';
    downRow.appendChild(downRestart);downRow.appendChild(downExit);
    downBox.appendChild(downRow);wrap.appendChild(downBox);
    downRestart.addEventListener('click',function(){restartBtn.click();});
    downExit.addEventListener('click',function(){exit.click();});
    function rankLabel(){
      try{var P=root.XtrixBoard7B&&XtrixBoard7B._pure;
        if(P&&P.rankFor){var raw=JSON.parse(localStorage.getItem('xtrix-board7b-v1')||'null');
          var b7=JSON.parse(localStorage.getItem('xtrix-board7-test-v1')||'null');
          var r=P.rankFor(P.sanitize(raw),b7?b7.totalFreed||0:0);
          return '★ '+r.name.toUpperCase();}}catch(e){}
      return '★ PRIVATE';}
    rankChip.textContent=rankLabel();
    try{var P2=root.XtrixBoard7B&&XtrixBoard7B._pure;
      if(P2&&P2.rankFor){var raw2=JSON.parse(localStorage.getItem('xtrix-board7b-v1')||'null');
        var b72=JSON.parse(localStorage.getItem('xtrix-board7-test-v1')||'null');
        S.agentTrace=P2.rankFor(P2.sanitize(raw2),b72?b72.totalFreed||0:0).agentTrace;}}catch(e){}
    /* controls (v430, D.L. correction): the SHARED fighting-
       board system (js/fight-controls.js) — the same v314
       diamond, the same XtrixFightButtonMap remap call
       dev-fight makes, the same joystick build. Board 6 has
       NO private control code: no own diamond builder, no own
       pad polling (XtrixGamepad routes the pad to keys for
       Board 6 exactly as for Boards 4/5 — KeyJ/KeyK/KeyL/KeyE/
       ShiftLeft/KeyP, handled by onKey below). */
    var move={x:0,y:0},keys={},blockHeld=false;
    var fc=root.XtrixFightControls.build(wrap,{
      onKick:function(){playerKick(S,currentMove());drainSfx(S).forEach(sfx);},
      onPunch:function(){playerTap(S,currentMove());drainSfx(S).forEach(sfx);},
      onGrab:function(){playerGrab(S,currentMove());drainSfx(S).forEach(sfx);},
      onContext:function(){interact();},
      contextLabel:'USE',
      onBlock:function(on){blockHeld=on;}});
    fc.controls.classList.add('b6-controls');
    var useBtn=fc.buttons.context;
    var joyDetach=root.XtrixFightControls.attachJoystick(
      fc.joyZone,fc.joyBase,fc.joyKnob,wrap,
      function(x,y){move.x=x;move.y=y;});
    /* pause menu, same as fight boards */
    var pauseMenu=el('div','pause-menu hidden');
    pauseMenu.setAttribute('role','dialog');
    pauseMenu.setAttribute('aria-label','Paused');
    var pauseBox=el('div','pause-box');
    pauseBox.appendChild(el('div','status','❚❚ PAUSED'));
    var resumeBtn=el('button','btn primary','▶ RESUME');resumeBtn.type='button';
    var padBtn=el('button','btn','🎮 CONTROLLER');padBtn.type='button';
    padBtn.setAttribute('data-padmap','');
    var pauseExit=el('button','btn','EXIT');pauseExit.type='button';
    pauseBox.appendChild(resumeBtn);pauseBox.appendChild(padBtn);
    pauseBox.appendChild(pauseExit);pauseMenu.appendChild(pauseBox);
    wrap.appendChild(pauseMenu);
    var rotate=el('div','df-rotate');
    var rotateIn=el('div');
    rotateIn.appendChild(el('div','rot-ico','90°'));
    rotateIn.appendChild(el('p','','ROTATE · LANDSCAPE'));
    rotate.appendChild(rotateIn);wrap.appendChild(rotate);
    doc.body.appendChild(wrap);
    var devFab=doc.getElementById('xtrixDevFab');
    var devWasHidden=!devFab||devFab.classList.contains('hidden');
    if(devFab)devFab.classList.add('hidden');
    /* words live in the Xtrix OS phone sidebar (GRID screen) */
    var lastPhoneKey='';
    function sfx(name){if(root.XtrixSfx&&XtrixSfx.play)XtrixSfx.play(name);}
    if(root.XtrixSfx&&XtrixSfx.preloadFight)XtrixSfx.preloadFight();
    function phoneInfo(urgent){
      if(!root.XtrixCapabilityHud||!XtrixCapabilityHud.setBoardInfo)return;
      var near=nearestInteract(S.player);
      var prompt=S.hack?('HACKING '+Math.round(S.hack.prog*100)+
          '% — move or BLOCK to cancel'):
        near?(near.kind==='station'?
          'USE: '+near.item.action+' — '+near.item.label:
          near.item.label+' — LOCKED'):
        comboPrompt(S);
      var info={title:'BOARD 6 — CUT THE GRID',power:displayPower(S),
        hackPct:S.hack?Math.round(S.hack.prog*100):null,
        objective:objective(S),message:S.message,prompt:prompt,
        steps:STATIONS.map(function(st){return {
          label:st.action+' — '+st.label,
          state:S.checked[st.id]?'done':
            nextStation(S)===st?'next':'locked'};}),
        doors:'Doors north / far right / bottom right — locked '+
          'until the next rooms are built.',
        urgent:!!urgent};
      var key=JSON.stringify(info);
      if(key===lastPhoneKey)return;lastPhoneKey=key;
      XtrixCapabilityHud.setBoardInfo(info);}
    function currentMove(){
      var x=move.x,y=move.y;
      if(keys.ArrowLeft||keys.KeyA)x-=1;
      if(keys.ArrowRight||keys.KeyD)x+=1;
      if(keys.ArrowUp||keys.KeyW)y-=1;
      if(keys.ArrowDown||keys.KeyS)y+=1;
      var m=Math.hypot(x,y);
      if(m>1){x/=m;y/=m;}
      return {x:x,y:y};}
    function interact(){
      if(paused)return;
      var near=nearestInteract(S.player);
      if(S.hack)return;
      if(near&&near.kind==='station'){
        aimDir(S,{x:near.item.x-S.player.x,y:near.item.y-S.player.y});
        var r=startHack(S,near.item.id);
        if(r==='start')sfx('hackStart');else sfx('deny');}
      else if(near&&near.kind==='door'){sfx('deny');
        S.message=near.item.label+' — LOCKED. '+(S.complete?
          'Grid is down; the next room is not built yet.':
          'Cut the grid first — '+objective(S)+'.');}
      else{var n=nextStation(S);
        S.message=n?('Next: '+n.action+' at the '+n.label+'.'):
          'Grid is down. PG stays lit.';}
      phoneInfo(false);}
    function setPaused(on){
      paused=!!on;
      pauseMenu.classList.toggle('hidden',!paused);}
    pauseBtn.addEventListener('click',function(){setPaused(true);});
    resumeBtn.addEventListener('click',function(){setPaused(false);});
    restartBtn.addEventListener('click',function(){
      var keepTrace=S.agentTrace;
      S=newState(runnerId);S.agentTrace=keepTrace;
      savedComplete=false;camera=null;setPaused(false);
      move.x=0;move.y=0;blockHeld=false;keys={};
      lastPhoneKey='';phoneInfo(false);});
    function onKey(e){
      if(e.code==='Escape'||e.code==='KeyP'){
        if(e.type==='keydown'&&!e.repeat)setPaused(!paused);return;}
      keys[e.code]=e.type==='keydown';
      if(e.type!=='keydown'||e.repeat||paused)return;
      if(e.code==='KeyJ')playerTap(S,currentMove());
      else if(e.code==='KeyK')playerKick(S,currentMove());
      else if(e.code==='KeyL')playerGrab(S,currentMove());
      else if(e.code==='KeyE'||e.code==='Enter')interact();
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].indexOf(e.code)>=0)
        e.preventDefault();}
    function onKeyUp(e){keys[e.code]=false;}
    root.addEventListener('keydown',onKey);
    root.addEventListener('keyup',onKeyUp);
    var raf=0,last=performance.now(),closed=false;
    function close(){if(closed)return;closed=true;open=false;
      cancelAnimationFrame(raf);
      root.removeEventListener('keydown',onKey);
      root.removeEventListener('keyup',onKeyUp);
      if(joyDetach&&joyDetach.detach)joyDetach.detach();
      if(root.XtrixCapabilityHud&&XtrixCapabilityHud.setBoardInfo)
        XtrixCapabilityHud.setBoardInfo(null);
      if(devFab&&!devWasHidden)devFab.classList.remove('hidden');
      wrap.remove();}
    exit.addEventListener('click',close);
    pauseExit.addEventListener('click',close);
    function step(dt){
      if(paused)return;
      if(S.hitstop>0){S.hitstop-=dt;dt*=0.25;}
      S.time+=dt;var p=S.player;
      if(S.buffer){S.buffer.t-=dt;
        if(S.buffer.t<=0)S.buffer=null;
        else if(p.attackT<=0.12&&!S.hack&&!S.over){
          var b=S.buffer;S.buffer=null;
          if(b.kind==='tap')playerTap(S,b.move);
          else if(b.kind==='kick')playerKick(S,b.move);
          else playerGrab(S,b.move);}}
      S.hackFlash=Math.max(0,(S.hackFlash||0)-dt);
      if(!S.hack)p.useT=Math.max(0,(p.useT||0)-dt);
      p.attackT=Math.max(0,p.attackT-dt);
      p.comboT-=dt;if(p.comboT<=0)p.combo=0;
      p.catchT=Math.max(0,p.catchT-dt);
      p.flash=Math.max(0,p.flash-dt);
      p.blocking=blockHeld||!!(keys.ShiftLeft||keys.ShiftRight||keys.KeyU);
      var mv=currentMove();p.moving=false;
      if(S.hack){
        var hr=stepHack(S,dt,{moveMag:Math.hypot(mv.x,mv.y),
          blocking:p.blocking});
        if(hr==='cancel')sfx('deny');
        else if(hr==='working'&&S.hack&&S.hack.tickNow)sfx('hackTick');
        else if(hr==='step'||hr==='complete'){
          sfx('hackDone');
          if(S.hackFlashKind==='pull'||S.hackFlashKind==='cut')sfx('hackClunk');
          if(S.complete&&!savedComplete){savedComplete=true;
            if(root.JackSave&&JackSave.completeBoard)JackSave.completeBoard(6);
            if(root.JackSave&&JackSave.recordBoardScore&&S.time>0)
              JackSave.recordBoardScore(6,S.time,Math.max(100,1200-Math.round(S.time)*5));
            phoneInfo(true);}}}
      if(!S.hack&&!S.over&&p.downT<=0&&p.getupT<=0&&(mv.x||mv.y)&&p.attackT<=0.05){
        var g=screenToGrid(mv.x,mv.y),m=Math.hypot(g.x,g.y)||1;
        var sp=3.4*Math.min(1,Math.hypot(mv.x,mv.y)+0.35);
        var nx=p.x+g.x/m*sp*dt,ny=p.y+g.y/m*sp*dt;
        var trial={x:nx,y:p.y};collide(trial,0.3);p.x=trial.x;
        trial={x:p.x,y:ny};collide(trial,0.3);p.y=trial.y;
        aimDir(S,{x:g.x/m,y:g.y/m});
        p.walk=(p.walk||0)+dt*11;p.moving=true;}
      p.hidden=inHideSpot(p)&&!p.moving&&!S.hack;
      stepTrace(S,dt,!p.moving&&p.attackT<=0);
      stepFoes(S,dt);
      drainSfx(S).forEach(sfx); /* v437 contact hits */
      stepNpcs(S,dt);
      promptPill.textContent=comboPrompt(S);
      promptPill.classList.toggle('danger',!!S.agent);
      traceFill.style.width=S.trace+'%';
      tracePct.textContent=Math.round(S.trace)+'%';
      hpFill.style.width=Math.max(0,S.player.hp)+'%';
      hpBar.classList.toggle('low',S.player.hp<=30);
      downBox.style.display=S.over?'block':'none';
      if(S.over){downTitle.textContent=S.caught?'CAUGHT':'DOWN';
        downText.textContent=S.message;}
      completeBox.style.display=S.complete?'block':'none';
      camera=stepCamera(camera,wrap.clientWidth,wrap.clientHeight,S.player,dt,reducedMotion);
      var near=nearestInteract(p);
      useBtn.textContent=near&&near.kind==='door'?'DOOR':'USE';
      /* fight-board parity: GRAB reads TAKEDOWN while a foe is
         BROKEN (and Arts is on — the only way structure rises) */
      fc.buttons.grab.textContent=(S.arts&&S.arts.on&&
        S.foes.some(function(f){return !f.down&&f.structure>=70;}))?
        'TAKEDOWN':'GRAB';
      useBtn.classList.toggle('ready',!!near);
      /* v431 LOCK #7: USE is contextual — it appears in the
         bottom slot only while a station/door is in range (or a
         channel is running); BLOCK owns the slot otherwise */
      useBtn.style.display=contextUseVisible(S,near)?'':'none'; /* v437 BLOCK priority */
      powerFill.style.width=displayPower(S)+'%';
      powerBar.classList.toggle('low',displayPower(S)<=20);
      phoneInfo(false);}
    /* ---- drawing: D.L.'s image full-screen + existing Runner ---- */
    var imgCache={};
    function img(src){if(!src)return null;
      if(imgCache[src])return imgCache[src];
      var i=new Image();i.src=src;imgCache[src]=i;return i;}
    /* Preload every existing-Runner frame once so the walk/
       fight cycle never stalls on decode (v365). */
    (function preload(){
      var sets=[];
      if(root.XtrixMotion&&XtrixMotion.data&&XtrixMotion.data[runnerId])
        sets.push(XtrixMotion.data[runnerId].walk,
                  XtrixMotion.data[runnerId].run);
      if(root.XtrixRunnerSprites&&XtrixRunnerSprites[runnerId])
        sets.push(Object.keys(XtrixRunnerSprites[runnerId]).map(
          function(k){return XtrixRunnerSprites[runnerId][k];}));
      /* v434: Runner fight poses too, when the packs are
         already in (the lazy-load onload covers the rest) */
      [root.XtrixFightArt,root.XtrixFlowArt].forEach(function(pack){
        if(pack&&pack[runnerId])sets.push(Object.keys(pack[runnerId])
          .map(function(k){return pack[runnerId][k];}));});
      sets.forEach(function(set){(set||[]).forEach(function(f){
        if(f&&f.src)img(f.src);});});})();
    /* v434: poseRefAy is the standing-height anchor of the
       pack the current pose came from, so a fight-pack pose
       (anchor ~244) and a Runner-sprite pose (anchor 228)
       draw at the SAME on-screen height — set by runnerPose,
       read by drawPlayer. */
    var poseRefAy=228;
    function runnerPose(){
      var id=S.runner,anim=animState(S);
      var sprites=root.XtrixRunnerSprites&&XtrixRunnerSprites[id];
      var motion=root.XtrixMotion&&XtrixMotion.data&&
        XtrixMotion.data[id];
      var fight=root.XtrixFightArt&&XtrixFightArt[id];
      var flow=root.XtrixFlowArt&&XtrixFlowArt[id];
      poseRefAy=228;
      function packPose(entry){
        if(!entry||!entry.src)return null;
        poseRefAy=(fight&&fight.idle&&fight.idle.ay)||228;
        return entry;}
      if(anim.kind==='fight'){
        /* v434: the REAL fight poses Board 4 uses — the same
           XtrixFightArt / XtrixFlowArt packs the enforcers
           draw from (existing art only, Lock #5). Until v434
           Board 6 mapped every strike to the run cycle, so
           TAP/KICK/GRAB all showed a running stride. The run
           cycle remains ONLY as the fallback while the pack
           is still decoding. */
        var pn={tap1:'punch1',tap2:'punch2',tap3:'punch3',
          kick:'kick',finisher:'kick',counterKick:'kick',
          counter:'punch2',grab:'grab',grabCounter:'grab',
          takedown:'takedown'}[anim.attackKind];
        if(pn==='takedown'&&flow){var td=packPose(flow.takedown);
          if(td)return td;}
        if(fight&&pn){var fp=packPose(fight[pn]);if(fp)return fp;}
        if(motion&&motion.run)
          return motion.run[anim.index%motion.run.length];}
      if(anim.kind==='walk'&&motion&&motion.walk)
        return motion.walk[anim.index%motion.walk.length];
      /* v434 hurt/down/parry from the same existing packs
         (v430 note superseded: the Runner-sprite set has no
         hurt sheet, but XtrixFightArt always had hurt/down
         and XtrixFlowArt the parry — Board 4 uses them).
         The old caught-pose flinch stays as the fallback
         until the fight pack decodes. There is no getup
         STATE in Board 6's flow; v437 adds a real getup
         moment (one player getup, broken enforcer getup). */
      if(anim.kind==='down'){
        if(fight){var dn=packPose(fight.down);if(dn)return dn;}
        if(sprites&&sprites.caught)return sprites.caught;}
      if(anim.kind==='getup'){
        if(fight){var gu=packPose(fight.getup);if(gu)return gu;}
        if(sprites&&sprites.crouch)return sprites.crouch;}
      if(anim.kind==='hurt'){
        if(fight){var hu=packPose(fight.hurt);if(hu)return hu;}
        if(sprites&&sprites.caught)return sprites.caught;}
      if(anim.kind==='parry'){
        if(flow){var pa=packPose(flow.parry);if(pa)return pa;}
        if(sprites&&sprites.crouch)return sprites.crouch;}
      if(anim.kind==='block'){
        if(fight){var bl=packPose(fight.block);if(bl)return bl;}
        if(sprites&&sprites.crouch)return sprites.crouch;}
      if(anim.kind==='use'&&sprites&&sprites.idle)
        return sprites.idle;
      return sprites?sprites.idle:null;}
    function draw(){
      var W=wrap.clientWidth,H=wrap.clientHeight;
      var dpr=Math.min(2,root.devicePixelRatio||1);
      if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){
        cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
      var c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
      if(!camera)camera=cameraTarget(W,H,S.player);
      var lay=layout(W,H,camera);
      var art=root.XtrixBoard6Art&&img(XtrixBoard6Art.src);
      var artReady=art&&art.complete&&art.naturalWidth;
      if(artReady){
        var cs=Math.max(W/ROOM.w,H/ROOM.h);
        c.save();c.globalAlpha=0.55;
        try{c.filter='blur(14px) brightness(0.55)';}catch(e){}
        c.drawImage(art,(W-ROOM.w*cs)/2,(H-ROOM.h*cs)/2,ROOM.w*cs,ROOM.h*cs);
        c.restore();
        c.drawImage(art,lay.ox,lay.oy,lay.drawW,lay.drawH);}
      else{ /* only until the room image decodes */
        var bg=c.createLinearGradient(0,0,0,H);
        bg.addColorStop(0,'#03130b');bg.addColorStop(1,'#010604');
        c.fillStyle=bg;c.fillRect(0,0,W,H);}
      /* lights dim as grid power drops */
      var dp=displayPower(S);
      if(dp<100){c.fillStyle='rgba(0,2,1,'+
        ((100-dp)/100*0.45)+')';c.fillRect(0,0,W,H);}
      drawScreens(c,lay);
      function P(gx,gy){return toScreen(lay,gx,gy);}
      /* station rings only — no words on the board */
      STATIONS.forEach(function(st){
        var q=P(st.ring.x,st.ring.y),near=nearestStation(S.player)===st;
        var done=S.checked[st.id],isNext=nextStation(S)===st;
        if(!done&&!isNext&&!near)return;
        var rw=lay.scale*0.52,rh=lay.scale*0.20;
        c.beginPath();c.ellipse(q.x,q.y,rw,rh,0,0,Math.PI*2);
        c.strokeStyle=done?'rgba(70,255,122,.9)':near?'#37e0ff':
          'rgba(255,179,64,.95)';
        c.lineWidth=near?3:2;c.stroke();
        var pq2=P(st.x,st.y-0.55);
        c.beginPath();c.moveTo(q.x,q.y);c.lineTo(pq2.x,pq2.y);
        c.strokeStyle='rgba(255,179,64,.35)';c.lineWidth=1.5;c.stroke();
        for(var pip=0;pip<st.step;pip++){c.beginPath();
          c.arc(q.x+(pip-(st.step-1)/2)*9,q.y+rh+9,2.6,0,Math.PI*2);
          c.fillStyle=done?'#46ff7a':'#ffb340';c.fill();}
        if(isNext&&!done){var pu=1+Math.sin(S.time*4)*0.1;
          c.beginPath();c.ellipse(q.x,q.y,rw*pu,rh*pu,0,0,Math.PI*2);
          c.strokeStyle='rgba(255,179,64,.4)';c.stroke();}});
      DOORS.forEach(function(d){var dq=P(d.x,d.y-0.9);
        c.save();c.strokeStyle='rgba(255,179,64,.9)';c.lineWidth=2;
        c.strokeRect(dq.x-7,dq.y-2,14,11);
        c.beginPath();c.arc(dq.x,dq.y-2,5,Math.PI,0);c.stroke();
        c.fillStyle='#ffb340';c.beginPath();c.arc(dq.x,dq.y+3,2,0,Math.PI*2);c.fill();
        c.restore();});
      S.foes.forEach(function(f){if(f.y<=S.player.y)drawFoe(c,lay,P,f);});
      drawPlayer(c,lay,P);
      S.foes.forEach(function(f){if(f.y>S.player.y)drawFoe(c,lay,P,f);});
      /* depth: exact prop sprites redraw over the Runner when
         his feet are behind the prop front edge; that prop's
         computer animation re-runs on its glass (v365).
         v430: the same slice redraws over an NPC worker whose
         feet are behind the prop, so crew depth matches. */
      if(artReady){
        var px=S.player.x/ROOM.w,py=S.player.y/ROOM.h;
        PROP_SPRITES.forEach(function(o){
          var over=py<(o.front||o.y+o.h)-0.03&&px>o.x-0.02&&px<o.x+o.w+0.02;
          if(over){
            c.drawImage(art,
              o.x*art.naturalWidth,o.y*art.naturalHeight,
              o.w*art.naturalWidth,o.h*art.naturalHeight,
              lay.ox+o.x*lay.drawW,lay.oy+o.y*lay.drawH,
              o.w*lay.drawW,o.h*lay.drawH);
            drawScreens(c,lay,o.id);}});}
      if(dp<100){ /* keep dimming consistent over slices */
        c.fillStyle='rgba(0,2,1,'+((100-dp)/100*0.18)+')';
        c.fillRect(0,0,W,H);}
      drawHackFx(c,lay,P);}
    /* v367 code-only hack FX: progress ring at the station,
       code stream hands->prop, surge glow, sparks, completion
       flash. Per station: type / pull / kneel-drain / reroute
       route line / cut overload. Reduced motion: static ring +
       steady glow, no particles. */
    function drawHackFx(c,lay,P){
      var hk=S.hack;
      if(S.hackFlash>0&&S.hackFlashAt){
        var fx=lay.ox+S.hackFlashAt[0]*lay.drawW,
            fy=lay.oy+S.hackFlashAt[1]*lay.drawH;
        var fa=S.hackFlash/0.65;
        var grd=c.createRadialGradient(fx,fy,2,fx,fy,lay.scale*1.5);
        grd.addColorStop(0,'rgba(190,255,215,'+(0.75*fa)+')');
        grd.addColorStop(1,'rgba(70,255,122,0)');
        c.fillStyle=grd;c.beginPath();
        c.arc(fx,fy,lay.scale*1.5,0,Math.PI*2);c.fill();}
      if(!hk)return;
      var st=STATIONS.filter(function(x){return x.id===hk.id;})[0];
      var q=P(st.x,st.y),p=S.player,pq=P(p.x,p.y);
      var Hgt=playerHeight(lay.drawH);
      var tx=lay.ox+hk.at[0]*lay.drawW,ty=lay.oy+hk.at[1]*lay.drawH;
      var col=hk.kind==='reroute'?'70,255,122':
        hk.kind==='cut'?'255,179,64':'55,224,255';
      /* progress ring on the floor at the station */
      c.beginPath();
      c.ellipse(q.x,q.y,lay.scale*0.62,lay.scale*0.24,0,0,Math.PI*2);
      c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=4;c.stroke();
      c.beginPath();
      c.ellipse(q.x,q.y,lay.scale*0.62,lay.scale*0.24,0,
        -Math.PI/2,-Math.PI/2+hk.prog*Math.PI*2);
      c.strokeStyle='rgba('+col+',.95)';c.lineWidth=4;c.stroke();
      /* surge glow on the prop */
      var pulse=reducedMotion?0.5:0.5+0.5*Math.sin(S.time*10);
      var gg=c.createRadialGradient(tx,ty,2,tx,ty,lay.scale*1.15);
      gg.addColorStop(0,'rgba('+col+','+(0.28+0.3*pulse)+')');
      gg.addColorStop(1,'rgba('+col+',0)');
      c.fillStyle=gg;c.beginPath();
      c.arc(tx,ty,lay.scale*1.15,0,Math.PI*2);c.fill();
      /* hands point + code stream to the prop */
      var hx=pq.x+(p.face>=0?1:-1)*Hgt*0.16,
          hy=pq.y-Hgt*(hk.kind==='kneel'?0.38:0.58);
      c.save();c.lineCap='round';
      for(var i=0;i<3;i++){
        var off=(i-1)*5;
        c.beginPath();c.moveTo(hx,hy+off*0.4);
        c.quadraticCurveTo((hx+tx)/2,(hy+ty)/2-14-Math.abs(off),tx,ty+off);
        c.strokeStyle='rgba('+col+','+(0.20+0.14*pulse)+')';
        c.lineWidth=2;c.stroke();}
      if(!reducedMotion){
        c.font='bold '+Math.max(10,lay.scale*0.22)+'px monospace';
        for(var n=0;n<14;n++){
          var u=(S.time*0.9+n/14)%1;
          var mx=hx+(tx-hx)*u,my=hy+(ty-hy)*u-Math.sin(u*Math.PI)*16;
          c.fillStyle='rgba(190,255,215,'+(0.35+0.6*u)+')';
          c.fillText(n%2?'1':'0',mx,my);}
        /* sparks at the prop, denser near completion */
        var sparks=hk.kind==='type'||hk.kind==='reroute'?6:12;
        for(var k=0;k<sparks;k++){
          var seed=Math.sin(k*91.7+Math.floor(S.time*18)*37.3)*43758.5;
          var fr=seed-Math.floor(seed),ang=fr*Math.PI*2;
          var len=lay.scale*(0.12+fr*0.3)*(0.4+hk.prog);
          c.beginPath();c.moveTo(tx,ty);
          c.lineTo(tx+Math.cos(ang)*len,ty+Math.sin(ang)*len*0.7);
          c.strokeStyle='rgba(255,220,150,.85)';c.lineWidth=1.6;c.stroke();}}
      /* reroute: green route line pulses toward PG (right door) */
      if(hk.kind==='reroute'){
        c.beginPath();c.moveTo(tx,ty);
        c.quadraticCurveTo(tx+lay.scale*1.6,ty-lay.scale*0.7,
          lay.ox+lay.drawW*0.93,lay.oy+lay.drawH*0.42);
        c.strokeStyle='rgba(70,255,122,'+(0.35+0.4*pulse)+')';
        c.lineWidth=3;c.setLineDash(reducedMotion?[]:[8,7]);
        c.lineDashOffset=reducedMotion?0:-S.time*60;c.stroke();
        c.setLineDash([]);}
      /* drain: cable glow core->crate, slowing pulse */
      if(hk.kind==='kneel'){
        var cx=lay.ox+0.468*lay.drawW,cy=lay.oy+0.14*lay.drawH;
        c.beginPath();c.moveTo(cx,cy);
        c.quadraticCurveTo((cx+tx)/2,Math.max(cy,ty)+lay.scale*0.4,tx,ty);
        c.strokeStyle='rgba(55,224,255,'+(0.25+0.45*(1-hk.prog)*pulse)+')';
        c.lineWidth=3;c.stroke();}
      c.restore();}
    function drawScreens(c,lay,onlyProp){
      SCREENS.forEach(function(sc,idx){
        if(onlyProp&&sc.prop!==onlyProp)return;
        var bright=screenBrightness(sc,S);
        var pts=sc.pts.map(function(pt){return {
          x:lay.ox+pt[0]*lay.drawW,y:lay.oy+pt[1]*lay.drawH};});
        var minX=Math.min.apply(null,pts.map(function(q){return q.x;}));
        var maxX=Math.max.apply(null,pts.map(function(q){return q.x;}));
        var minY=Math.min.apply(null,pts.map(function(q){return q.y;}));
        var maxY=Math.max.apply(null,pts.map(function(q){return q.y;}));
        var w=maxX-minX,h=maxY-minY;if(w<3||h<3)return;
        var flick=reducedMotion?1:
          0.88+0.12*Math.sin(S.time*7+idx*2.7)+
          (Math.sin(S.time*23+idx*9)>0.96?-0.25:0);
        var a=bright*flick;
        c.save();
        c.beginPath();pts.forEach(function(q,i){
          if(i)c.lineTo(q.x,q.y);else c.moveTo(q.x,q.y);});
        c.closePath();c.clip();
        if(a>0.08){
          c.shadowColor='rgba(70,255,122,.9)';
          c.shadowBlur=8*a;
          c.fillStyle='rgba(45,255,130,'+(0.09*a)+')';
          c.fillRect(minX,minY,w,h);
          c.shadowBlur=0;
          /* scrolling code bars INSIDE the monitor quad —
             rows follow the glass slant, zero offset (v365) */
          var rows=Math.max(3,Math.floor(h/7));
          var off=reducedMotion?0:((S.time*(0.25+idx*0.04))%1);
          c.lineCap='round';
          for(var r=0;r<rows;r++){
            var v=((r+off)/rows)%1;
            var seed=Math.sin((idx+1)*37.7+Math.floor(r+off)*12.9)*43758.5;
            var frac=seed-Math.floor(seed);
            var u0=0.08+frac*0.2,u1=Math.min(0.92,u0+0.3+frac*0.45);
            var a1=quadPoint(pts,u0,v),a2=quadPoint(pts,u1,v);
            c.beginPath();c.moveTo(a1.x,a1.y);c.lineTo(a2.x,a2.y);
            c.strokeStyle='rgba(170,255,205,'+(0.42*a)+')';
            c.lineWidth=2;c.stroke();}
          /* blinking status light */
          var blink=reducedMotion||Math.sin(S.time*3.4+idx*1.9)>-0.2;
          if(blink){c.beginPath();
            c.arc(maxX-4,minY+5,2.2,0,Math.PI*2);
            c.fillStyle='rgba(190,255,215,'+(0.95*a)+')';c.fill();}}
        else{
          /* offline: dark glass over the pictured glow */
          c.fillStyle='rgba(0,8,4,0.88)';
          c.fillRect(minX,minY,w,h);}
        c.restore();});}
    function preloadFoeArt(){
      [root.XtrixFightArt,root.XtrixFlowArt].forEach(function(pack){
        if(!pack)return;
        /* v434: the Runner's own fight poses preload too, so
           the first TAP never waits on a decode */
        ['enforcer','enforcer2','runnerM','runnerF'].forEach(function(who){
          if(!pack[who])return;
          Object.keys(pack[who]).forEach(function(pose){
            var e=pack[who][pose];if(e&&e.src)img(e.src);});});});
      if(root.XtrixAgentSprites)Object.keys(root.XtrixAgentSprites)
        .forEach(function(k){var e=root.XtrixAgentSprites[k];
          if(e&&e.src)img(e.src);});}
    preloadFoeArt();
    function foePose(f){
      if(f.kind==='agent'){
        var A=root.XtrixAgentSprites;
        return A?(A.chase||A.idle):null;}
      var who=f.variant||'enforcer';
      var flow=root.XtrixFlowArt,fight=root.XtrixFightArt;
      var pose=f.down?'down':f.state==='getup'?'getup':f.state==='enter'||f.state==='walk'?'walk':
        f.state==='windup'?(f.tell==='LOW'?'windupLow':'windup'):
        f.state==='hurt'?'hurt':f.state==='caught'?'parried':
        f.structure>=70?'broken':'idle';
      if(flow&&flow[who]&&flow[who][pose])return flow[who][pose];
      if(fight&&fight[who]){
        var fp=pose==='windup'||pose==='windupLow'||pose==='parried'?
          'punch1':pose==='broken'?'hurt':pose;
        return fight[who][fp]||fight[who].idle;}
      return null;}
    function drawFoe(c,lay,P,f){
      var fq=P(f.x,f.y),fh=playerHeight(lay.drawH)*
        (f.kind==='agent'?1.02:0.96);
      c.beginPath();c.ellipse(fq.x,fq.y,fh*0.28,fh*0.08,0,0,Math.PI*2);
      c.fillStyle='rgba(0,0,0,.6)';c.fill();
      var entry=foePose(f),drawn=false;
      if(entry&&entry.src){
        var im=img(entry.src);
        if(im&&im.complete&&im.naturalWidth){
          var idle=(root.XtrixFightArt&&
            root.XtrixFightArt[f.variant||'enforcer']&&
            root.XtrixFightArt[f.variant||'enforcer'].idle)||entry;
          var sc=fh/(idle.ay||entry.ay||im.naturalHeight);
          var bob=(f.state==='walk'||f.state==='enter')&&!reducedMotion?
            Math.abs(Math.sin(S.time*9+f.slot))*2:0;
          c.save();
          if(f.flash>0)c.globalAlpha=0.75;
          if(f.down&&!f.canGetup)c.globalAlpha=Math.min(1,(f.downT||0)/0.6);
          var face=f.face>=0?1:-1;
          if(face<0){c.translate(fq.x,0);c.scale(-1,1);
            c.translate(-fq.x,0);}
          c.drawImage(im,fq.x-(entry.ax||60)*sc,
            fq.y-bob-(entry.ay||228)*sc,
            im.naturalWidth*sc,im.naturalHeight*sc);
          c.restore();drawn=true;}}
      if(!drawn){ /* only until the real sprite decodes */
        c.fillStyle='rgba(10,16,22,.85)';
        c.fillRect(fq.x-fh*0.11,fq.y-fh*0.92,fh*0.22,fh*0.92);}
      if(f.state==='enter'){
        c.beginPath();c.ellipse(fq.x,fq.y,fh*0.4,fh*0.12,0,0,Math.PI*2);
        c.strokeStyle='rgba(255,179,64,.9)';c.lineWidth=2;c.stroke();}
      if(f.kind==='enforcer'&&!f.down){
        c.fillStyle='rgba(0,0,0,.7)';
        c.fillRect(fq.x-22,fq.y-fh-12,44,5);
        c.fillStyle='#37e0ff';
        c.fillRect(fq.x-22,fq.y-fh-12,44*Math.max(0,f.hp/f.maxHp),5);
        c.fillStyle='#ffb340';
        c.fillRect(fq.x-22,fq.y-fh-6,44*Math.min(1,f.structure/100),3);
        if(f.state==='windup'&&f.tell){
          c.font='700 15px Rajdhani,system-ui,sans-serif';
          c.textAlign='center';
          c.fillStyle=f.tell==='GRAB'?'#ff5a46':
            f.tell==='LOW'?'#ffd24a':'#ffb340';
          c.fillText(f.tell+' !',fq.x,fq.y-fh-18);}}
      else if(f.kind==='agent'){
        c.beginPath();c.ellipse(fq.x,fq.y,fh*0.42,fh*0.13,0,0,Math.PI*2);
        c.strokeStyle='rgba(255,95,109,.9)';c.lineWidth=2.5;c.stroke();}}
    function drawPlayer(c,lay,P){
      var p=S.player,q=P(p.x,p.y);
      var pose=runnerPose();
      var Hgt=playerHeight(lay.drawH);
      c.beginPath();c.ellipse(q.x,q.y,Hgt*0.30,Hgt*0.09,0,0,Math.PI*2);
      c.fillStyle='rgba(0,0,0,.6)';c.fill();
      var screenFace=p.face>=0?1:-1,drawn=false;
      if(pose&&pose.src){
        var im=img(pose.src);
        if(im&&im.complete&&im.naturalWidth){
          /* v434: scale by the pose pack's own standing
             anchor (poseRefAy, set by runnerPose) so fight
             poses match the Runner's normal height exactly */
          var scale=Hgt/(poseRefAy||228);
          var w=im.naturalWidth*scale,h=im.naturalHeight*scale;
          c.save();
          if(p.flash>0)c.globalAlpha=0.65;
          if(screenFace<0){c.translate(q.x,0);c.scale(-1,1);c.translate(-q.x,0);}
          var anim=animState(S);
          var bob=anim.kind==='idle'&&!reducedMotion?Math.sin(S.time*2.2)*1:0;
          /* the .72 squash belonged to the old caught-pose
             DOWN read; the real down pose lies flat already */
          var lean=0,squash=(S.over&&anim.kind!=='down')?0.72:1;
          if(anim.kind==='hack'){
            var pr=anim.prog,tap=reducedMotion?0:Math.sin(S.time*14);
            if(anim.hackKind==='type'||anim.hackKind==='reroute'){
              lean=screenFace*Hgt*0.03;bob+=tap*1.4;}
            else if(anim.hackKind==='pull'){
              lean=screenFace*Hgt*(0.05-0.11*pr);bob+=pr*3;}
            else if(anim.hackKind==='kneel'){squash=0.84;lean=screenFace*Hgt*0.02;}
            else if(anim.hackKind==='cut'){lean=screenFace*Hgt*0.04;bob+=tap*0.8;}}
          c.drawImage(im,q.x+lean-(pose.ax||60)*scale,
            q.y+bob-(pose.ay||228)*scale*squash,w,h*squash);
          c.restore();drawn=true;}}
      if(!drawn){
        c.fillStyle=S.runner==='runnerF'?'#14262b':'#181d1a';
        c.beginPath();
        c.moveTo(q.x-Hgt*0.16,q.y);c.lineTo(q.x-Hgt*0.10,q.y-Hgt*0.82);
        c.lineTo(q.x+Hgt*0.10,q.y-Hgt*0.82);c.lineTo(q.x+Hgt*0.18,q.y);
        c.closePath();c.fill();
        c.strokeStyle='#46ff7a';c.stroke();
        c.beginPath();c.arc(q.x,q.y-Hgt*0.94,Hgt*0.13,0,Math.PI*2);
        c.fillStyle=S.runner==='runnerF'?'#c98e64':'#e0ac82';c.fill();}
      if(p.attackT>0.08){
        c.beginPath();
        c.arc(q.x,q.y-Hgt*0.55,Hgt*0.52,
          screenFace>0?-0.9:Math.PI-0.9,screenFace>0?0.7:Math.PI+0.7);
        c.strokeStyle='rgba(140,255,190,.9)';c.lineWidth=3;c.stroke();}
      if(p.blocking){
        c.beginPath();c.ellipse(q.x,q.y-Hgt*0.5,Hgt*0.34,Hgt*0.52,0,0,Math.PI*2);
        c.strokeStyle='rgba(55,224,255,.85)';c.lineWidth=2.5;c.stroke();}}
    function frame(now){
      if(closed)return;
      var dt=Math.min(0.05,(now-last)/1000);last=now;
      step(dt);draw();
      raf=requestAnimationFrame(frame);}
    phoneInfo(false);
    raf=requestAnimationFrame(frame);
    return true;}
  root.XtrixBoard6={start:start,unlocked:unlocked,logic:LOGIC,
    isOpen:function(){return open;}};
})(typeof window!=='undefined'?window:this);
