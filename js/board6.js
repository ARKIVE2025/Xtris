/* BOARD 6 — CUT THE GRID (v361 P1 room art/scale/labels/doors;
   v360 P0 fit/HUD, D.L. Dec 25 2026).
   Lock #4: isometric top-down 2.5D builder room, from D.L.'s
   concept image (clean + circled/X markup). First room only:
   exits north / far right / bottom right are real doors, but the
   next rooms are NOT created yet, so they read locked — no fake
   rooms. Every circled station is interactive. No NPCs/enforcers
   in the room yet and no top-right minimap (D.L. Dec 25) — same
   game UI as the rest (title/EXIT, message, prompt, joystick,
   buttons). Fight controls remain for later: the v348 combo base
   adapted to isometric movement: direction aims, TAP TAP TAP,
   TAP TAP KICK finisher, BLOCK/GRAB counter.
   Goal (D.L. Dec 25): cut power from the System — shut down
   their power grid. Board 5 sent PG the power route; here that
   route lets the Runner isolate the System feed, reroute PG
   clear, then cut the main so PG stays lit and the System goes
   dark. Five circled stations in sequence, power 100 -> 0,
   lights dim as it drops. Next rooms still not built: doors
   stay locked. Existing Runners only (Lock #5).
   v358: real isometric prop sprites (board6-sprites.js, cropped
   + magenta-keyed from the approved prop sheet), the existing
   locked Runner drawn from XtrixRunnerSprites/XtrixMotion (walk
   cycle, idle, hack, fight poses — no generated new characters),
   layout aligned to D.L.'s concept (left desk NW, locker north,
   servers/core north, wall terminal + far-right door east, right
   desk SE, crate SW, water/plant west, north + south-east doors),
   depth-sorted props/player, shadows/reflections, combo prompt
   shown, BLOCK hold fixed, gamepad playable. Fully playable
   loop: move/collide, 5-station sequence, 3 locked doors with
   feedback, fight buttons, restart, exit — no dead ends. */
"use strict";
(function(root){
  var doc=root.document;
  /* ---- room definition (grid units; x east, y south) ---- */
  var ROOM={w:13,h:9};
  var DOORS=[
    {id:'north',label:'NORTH DOOR',x:5.5,y:0,side:'north'},
    {id:'east',label:'EAST DOOR',x:ROOM.w,y:1.65,side:'east'},
    {id:'southeast',label:'SOUTH-EAST DOOR',x:ROOM.w,y:7.55,side:'east'}];
  /* Circled in D.L.'s markup — every one interactive, in the
     shutdown sequence: isolate -> breaker -> drain -> reroute
     PG clear -> cut the main. Positions match his concept:
     left desk NW, locker north, crate SW, right desk SE,
     wall terminal east beside the far-right door. */
  var STATIONS=[
    {id:'leftDesk',label:'LEFT TERMINAL',x:2.55,y:1.35,ring:{x:2.55,y:2.05},labelZ:4.1,r:1.15,step:1,
     action:'ISOLATE THE FEED',power:80,
     line:'ISOLATED — the System feed is cut off from the city lines. Grid at 80%.'},
    {id:'locker',label:'BREAKER CABINET',x:4.72,y:0.95,ring:{x:4.72,y:1.7},labelZ:3.9,r:1.0,step:2,
     action:'PULL THE BREAKER',power:60,
     line:'BREAKER PULLED — heavy contacts drop open. Grid at 60%.'},
    {id:'crate',label:'CRATE',x:3.0,y:7.0,ring:{x:3.0,y:7.95},labelZ:2.6,r:1.1,step:3,
     action:'DRAIN THE CELLS',power:40,
     line:'CELLS DRAINED — stored charge bleeds off safe. Grid at 40%.'},
    {id:'rightDesk',label:'RIGHT TERMINAL',x:9.75,y:6.35,ring:{x:9.75,y:7.25},labelZ:4.1,r:1.2,step:4,
     action:'REROUTE PG CLEAR',power:20,
     line:'PG REROUTED CLEAR on the route you sent from the roof — PG stays lit. Grid at 20%.'},
    {id:'wallTerm',label:'WALL TERMINAL',x:11.2,y:3.35,ring:{x:10.75,y:4.35},labelZ:3.1,r:1.05,step:5,
     action:'CUT THE MAIN',power:0,
     line:'MAIN CUT — THE SYSTEM GRID IS DOWN. PG HAS POWER. THEY DO NOT.'}];
  /* Sprite props (grid rect = collision footprint, drawW = sprite
     width in tile units). Layout follows D.L.'s concept image. */
  /* P1 scale table: player visible height = 3.4*th = 1.7 tiles.
     drawW chosen so visible prop height (drawW x sprite aspect)
     reads vs Runner: desk+monitors ~1.05x, server cabinet .94x,
     core .87x, crate .59x, wall terminal .63x, plant/water .62x.
     Door drawW 1.55 -> 1.88 tiles = 1.10x Runner (taller, in wall).
     Non-station props draw dimmer so they do not read as stations. */
  var PLAYER_H_TILES=1.7,DOOR_DRAW_W=1.55;
  var SPRITE_ASPECT={desk:0.94,server:2.05,core:1.56,crate:0.95,
    wallTerm:1.07,door:1.21,plant:1.67,water:2.14};
  function visibleHeightTiles(sprite,drawW){
    return drawW*(SPRITE_ASPECT[sprite]||1);}
  var PROPS=[
    {sprite:'water',x:0.3,y:3.45,w:0.55,h:0.55,drawW:0.5},
    {sprite:'plant',x:1.0,y:2.7,w:0.7,h:0.7,drawW:0.62},
    {sprite:'desk',x:1.55,y:0.3,w:2.25,h:1.0,drawW:1.9,station:'leftDesk'},
    {sprite:'server',x:4.3,y:0.15,w:0.85,h:0.85,drawW:0.78,station:'locker'},
    {sprite:'server',x:7.15,y:0.12,w:0.95,h:0.85,drawW:0.78},
    {sprite:'core',x:8.35,y:0.12,w:1.05,h:0.9,drawW:0.95},
    {sprite:'crate',x:9.75,y:1.7,w:1.05,h:0.85,drawW:1.05},
    {sprite:'wallTerm',x:10.7,y:2.7,w:1.0,h:1.05,drawW:1.0,station:'wallTerm'},
    {sprite:'desk',x:8.6,y:5.65,w:2.3,h:1.05,drawW:1.9,station:'rightDesk'},
    {sprite:'core',x:10.15,y:6.35,w:0.7,h:0.65,drawW:0.7},
    {sprite:'crate',x:2.35,y:6.55,w:1.3,h:0.95,drawW:1.05,station:'crate'}];
  /* P1 labels: only next / near / done stations are labelled. */
  function labelVisible(S,st,near){
    return !!(S.checked[st.id]||near||nextStation(S)===st);}
  /* One depth rule: front-corner grid sum (x+y) for everything. */
  function depthOf(x,y){return x+y;}
  var SOLIDS=PROPS.map(function(pr){
    return {x:pr.x,y:pr.y,w:pr.w,h:pr.h};});
  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  function dist(a,b){var dx=a.x-b.x,dy=a.y-b.y;return Math.hypot(dx,dy);}
  /* Screen vector -> grid vector (isometric inverse). Screen right
     is grid +x/-y diagonal; screen down is +x/+y diagonal. */
  function screenToGrid(sx,sy){
    return {x:(sx/2+sy),y:(sy-sx/2)};}
  function gridToScreen(gx,gy,tw,th){
    return {x:(gx-gy)*tw/2,y:(gx+gy)*th/2};}
  function collide(p,r){
    p.x=clamp(p.x,0.45,ROOM.w-0.45);p.y=clamp(p.y,0.45,ROOM.h-0.45);
    SOLIDS.forEach(function(s){
      var nx=clamp(p.x,s.x,s.x+s.w),ny=clamp(p.y,s.y,s.y+s.h);
      var dx=p.x-nx,dy=p.y-ny,d2=dx*dx+dy*dy;
      if(d2<r*r){
        if(d2<1e-6){p.y=s.y+s.h+r;return;}
        var d=Math.sqrt(d2);p.x=nx+dx/d*r;p.y=ny+dy/d*r;}
    });
    p.x=clamp(p.x,0.45,ROOM.w-0.45);p.y=clamp(p.y,0.45,ROOM.h-0.45);
    return p;}
  function nearestStation(p){
    var best=null,bd=1e9;
    STATIONS.forEach(function(s){var d=dist(p,s);
      if(d<s.r+0.55&&d<bd){bd=d;best=s;}});
    return best;}
  function nearestDoor(p){
    var best=null,bd=1e9;
    DOORS.forEach(function(d){var dd=dist(p,d);
      if(dd<1.25&&dd<bd){bd=dd;best=d;}});
    return best;}
  function nextStation(S){
    return STATIONS.filter(function(st){return st.step===S.step+1;})[0]||null;}
  /* P0 fit: whole room incl. wall tops inside the viewport, with
     a reserved right column for the button cluster so the east /
     south-east doors and wall terminal are never covered, and a
     top band for the HUD. Room diamond is 11 tiles wide; total
     height is floor (5.5 tiles) + wall (2.35 th = 1.175 tiles). */
  var WALL_H=2.35;
  function layout(W,H){
    var small=W<600;
    var reserveR=small?128:180,top=58,bottom=8,left=8;
    var tw=Math.min((W-left-reserveR)/11,(H-top-bottom)/6.675);
    tw=Math.max(12,tw);
    var th=tw/2;
    var ox=W-reserveR-6.5*tw; /* right corner clear of cluster */
    if(ox-4.5*tw<left)ox=left+4.5*tw;
    var oy=top+WALL_H*th; /* north floor corner; wall top = top */
    var clusterW=small?122:156,clusterH=small?128:164;
    return {tw:tw,th:th,ox:ox,oy:oy,wallH:WALL_H,uiScale:small?0.78:1,
      left:ox-4.5*tw,right:ox+6.5*tw,wallTop:oy-WALL_H*th,
      floorBottom:oy+11*th,
      cluster:{x:W-8-clusterW,y:H-8-clusterH,w:clusterW,h:clusterH},
      joy:{x:10,y:H-10-(small?88:104),w:small?88:104,h:small?88:104}};}
  function objective(S){
    if(S.complete)return 'GRID DOWN — PG LIT, SYSTEM DARK';
    var n=nextStation(S);
    return 'GRID '+S.power+'% · '+(n?n.action+' — '+n.label:'');}
  /* One station, in sequence only. Wrong order changes nothing
     and names the next step; each right step drops grid power. */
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
    S.message=st.line;
    if(S.power<=0){S.complete=true;S.won=true;
      S.message=st.line+' Doors stay locked until the next rooms are built.';}
    return S.complete?'complete':'step';}
  function devActive(){
    return !!(root.XtrixDevTest&&root.XtrixDevTest.active&&
      root.XtrixDevTest.active());}
  function unlocked(){
    if(devActive())return true;
    return !!(root.JackSave&&JackSave.boardDone&&JackSave.boardDone(5));}
  /* ---- fight model (pure, testable) ---- */
  function newFighter(x,y,hp){return {x:x,y:y,hp:hp,maxHp:hp,
    structure:0,state:'idle',t:0,face:1,faceY:0,down:false,
    windup:0,cool:0,flash:0};}
  function newState(runnerId){
    return {runner:runnerId==='runnerF'?'runnerF':'runnerM',
      player:Object.assign(newFighter(5.6,4.4,100),{combo:0,comboT:0,
        blocking:false,attackT:0,attackKind:null,catchT:0}),
      foes:[], /* no NPCs/enforcers yet (D.L. Dec 25); fight model kept for later */
      checked:{},power:100,step:0,complete:false,
      message:'BOARD 6 — CUT THE GRID. PG has the route from the roof. '+
        'Now shut down the System power grid: start at the LEFT TERMINAL.',
      prompt:'',over:false,won:false,time:0};}
  function aimDir(S,move){
    /* Direction aims (v348): held move direction picks the side;
       no direction auto-faces the nearest threat. */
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
      if(dot<0.25)return; /* no hit behind */
      if(d<bd){bd=d;best=f;}});
    return best;}
  function hitFoe(S,f,dmg,structure,launch){
    f.hp-=dmg;f.structure+=structure;f.flash=0.18;
    var p=S.player,dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy)||1;
    f.x+=dx/d*(launch?0.85:0.32);f.y+=dy/d*(launch?0.85:0.32);
    collide(f,0.34);
    if(f.hp<=0||f.structure>=100){f.down=true;f.state='down';f.hp=Math.max(0,f.hp);}
    else{f.state='hurt';f.t=0.28;f.windup=0;}
    if(S.foes.every(function(e){return e.down;})){
      S.won=true;S.message='ROOM CLEAR — stations and doors are yours to check.';}
  }
  function playerTap(S,move){
    var p=S.player;if(S.over||p.attackT>0.12)return null;
    aimDir(S,move);
    if(p.catchT>0){ /* arm-catch counter: TAP = punch counter */
      var c=targetInFront(S,1.6);p.catchT=0;p.attackT=0.3;p.attackKind='counter';
      if(c)hitFoe(S,c,10,24,false);return 'counter';}
    p.combo=(p.comboT>0)?Math.min(3,p.combo+1):1;p.comboT=1.1;
    p.attackT=0.3;p.attackKind='tap'+p.combo;
    var f=targetInFront(S,1.55);
    if(f)hitFoe(S,f,p.combo===3?12:8,p.combo===3?22:14,p.combo===3);
    if(p.combo>=3)p.combo=0;
    return p.attackKind;}
  function playerKick(S,move){
    var p=S.player;if(S.over||p.attackT>0.12)return null;
    aimDir(S,move);
    if(p.catchT>0){var c=targetInFront(S,1.7);p.catchT=0;
      p.attackT=0.38;p.attackKind='counterKick';
      if(c)hitFoe(S,c,13,28,true);return 'counterKick';}
    var finisher=p.combo>=2; /* TAP TAP KICK */
    p.attackT=0.4;p.attackKind=finisher?'finisher':'kick';
    var f=targetInFront(S,1.75);
    if(f)hitFoe(S,f,finisher?18:11,finisher?34:18,finisher);
    p.combo=0;p.comboT=0;
    return p.attackKind;}
  function playerGrab(S,move){
    var p=S.player;if(S.over||p.attackT>0.12)return null;
    aimDir(S,move);
    var f=targetInFront(S,1.5);
    p.attackT=0.42;
    if(p.catchT>0){p.catchT=0;p.attackKind='grabCounter';
      if(f)hitFoe(S,f,14,32,true);return 'grabCounter';}
    if(f&&f.structure>=70){p.attackKind='takedown';
      hitFoe(S,f,999,999,true);return 'takedown';}
    p.attackKind='grab';
    if(f)hitFoe(S,f,7,20,true);
    return 'grab';}
  function stepFoes(S,dt){
    var p=S.player;
    S.foes.forEach(function(f){
      if(f.down)return;
      f.flash=Math.max(0,f.flash-dt);f.cool-=dt;
      if(f.state==='hurt'){f.t-=dt;if(f.t<=0)f.state='idle';return;}
      var d=dist(p,f),dx=p.x-f.x,dy=p.y-f.y;
      if(d>0.01){f.face=dx/d;f.faceY=dy/d;}
      if(f.windup>0){ /* telegraphed strike lands unless blocked */
        f.windup-=dt;
        if(f.windup<=0){
          f.cool=1.15;
          if(d<1.45){
            if(p.blocking){ /* BLOCK both directions -> arm catch */
              p.face=f.face*-1;p.faceY=f.faceY*-1;p.catchT=0.85;
              f.state='caught';f.t=0.85;
              S.message='CAUGHT — TAP, KICK or GRAB to counter!';}
            else{p.hp-=11;p.flash=0.25;p.combo=0;
              S.message='HIT — hold BLOCK, then counter.';
              if(p.hp<=0){p.hp=0;S.over=true;
                S.message='DOWN — tap RESTART to run the room again.';}}
          }
        }
        return;}
      if(f.state==='caught'){f.t-=dt;if(f.t<=0)f.state='idle';return;}
      if(d>1.15){var sp=d>3.4?1.55:1.15;
        f.x+=f.face*sp*dt;f.y+=f.faceY*sp*dt;collide(f,0.34);
        f.state='walk';}
      else if(f.cool<=0&&!S.over){f.windup=0.55;f.state='windup';}
      else f.state='idle';
    });}
  function comboPrompt(S){
    var p=S.player;
    if(S.over)return 'DOWN — RESTART';
    if(p.catchT>0)return 'COUNTER: TAP · KICK · GRAB';
    var broken=S.foes.some(function(f){return !f.down&&f.structure>=70;});
    if(broken)return 'BROKEN — GRAB = TAKEDOWN';
    if(p.combo===1)return 'TAP ▸ TAP ▸ KICK FINISHER';
    if(p.combo===2)return 'KICK = FINISHER · TAP = LAUNCH';
    if(p.blocking)return 'BLOCKING — catch the strike';
    return 'AIM + TAP TAP TAP · TAP TAP KICK';}
  var LOGIC={ROOM:ROOM,DOORS:DOORS,STATIONS:STATIONS,SOLIDS:SOLIDS,PROPS:PROPS,
    screenToGrid:screenToGrid,gridToScreen:gridToScreen,collide:collide,
    nearestStation:nearestStation,nearestDoor:nearestDoor,
    nextStation:nextStation,objective:objective,layout:layout,WALL_H:WALL_H,useStation:useStation,
    labelVisible:labelVisible,depthOf:depthOf,visibleHeightTiles:visibleHeightTiles,
    PLAYER_H_TILES:PLAYER_H_TILES,DOOR_DRAW_W:DOOR_DRAW_W,SPRITE_ASPECT:SPRITE_ASPECT,
    newState:newState,playerTap:playerTap,playerKick:playerKick,
    playerGrab:playerGrab,stepFoes:stepFoes,comboPrompt:comboPrompt,
    targetInFront:targetInFront,unlocked:unlocked};
  if(typeof module!=='undefined'&&module.exports)module.exports=LOGIC;
  if(!doc)return;
  /* ---- playable overlay ---- */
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
    var S=newState(runnerId);
    var wrap=el('div','xtrix-board6');
    wrap.setAttribute('role','dialog');
    wrap.setAttribute('aria-label','Board 6 cut the grid');
    wrap.style.cssText='position:fixed;inset:0;z-index:70;background:#010604;'+
      'overflow:hidden;font-family:Rajdhani,system-ui,sans-serif;color:#d6ffe0;'+
      'touch-action:none;user-select:none;-webkit-user-select:none';
    var cv=el('canvas','b6-canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';
    wrap.appendChild(cv);
    var hud=el('div','b6-hud');
    hud.style.cssText='position:absolute;top:calc(env(safe-area-inset-top,0px) + 6px);'+
      'left:calc(env(safe-area-inset-left,0px) + 10px);'+
      'right:calc(env(safe-area-inset-right,0px) + 72px);display:flex;'+
      'justify-content:space-between;align-items:flex-start;pointer-events:none;gap:8px';
    /* one objective surface: title + grid/next-step in one panel */
    var title=el('div','b6-title');
    title.style.cssText='font:700 13px "Share Tech Mono",monospace;letter-spacing:.08em;color:#46ff7a;'+
      'background:rgba(1,10,5,.78);border:1px solid rgba(70,255,122,.5);padding:5px 10px;'+
      'max-width:min(560px,calc(100vw - 190px));line-height:1.35;white-space:pre-line';
    var exit=el('button','','EXIT');exit.type='button';
    exit.style.cssText='pointer-events:auto;min-height:44px;padding:8px 16px;background:rgba(6,43,22,.9);'+
      'color:#9dffbe;border:1px solid rgba(70,255,122,.7);border-radius:8px;font:700 15px Rajdhani,sans-serif;cursor:pointer';
    hud.appendChild(title);hud.appendChild(exit);wrap.appendChild(hud);
    var msg=el('div','b6-msg');
    msg.style.cssText='position:absolute;left:calc((100vw - 180px)/2);transform:translateX(-50%);'+
      'bottom:calc(env(safe-area-inset-bottom,0px) + 52px);display:none;'+
      'max-width:min(560px,calc(100vw - 300px));text-align:center;background:rgba(1,10,5,.85);'+
      'border:1px solid rgba(70,255,122,.45);padding:6px 12px;font-size:15px;line-height:1.3;pointer-events:none';
    wrap.appendChild(msg);
    var prompt=el('div','b6-prompt');
    prompt.style.cssText='position:absolute;left:calc((100vw - 180px)/2);transform:translateX(-50%);'+
      'bottom:calc(env(safe-area-inset-bottom,0px) + 12px);display:none;'+
      'background:rgba(1,10,5,.78);border:1px solid rgba(55,224,255,.55);color:#bffcff;'+
      'padding:5px 12px;font:700 13px "Share Tech Mono",monospace;letter-spacing:.06em;pointer-events:none;white-space:pre-line;text-align:center;max-width:94vw';
    wrap.appendChild(prompt);
    /* joystick (screen-relative, isometric inverse in step) */
    var joy=el('div','b6-joy'),nub=el('div','b6-nub');
    joy.style.cssText='position:absolute;left:calc(env(safe-area-inset-left,0px) + 10px);'+
      'bottom:calc(env(safe-area-inset-bottom,0px) + 10px);width:104px;height:104px;'+
      'transform-origin:bottom left;'+
      'border:2px solid rgba(70,255,122,.65);border-radius:50%;background:rgba(2,20,10,.45)';
    nub.style.cssText='position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;'+
      'border:2px solid rgba(70,255,122,.9);border-radius:50%;background:rgba(20,90,45,.65)';
    joy.appendChild(nub);wrap.appendChild(joy);
    var move={x:0,y:0},keys={},padBlock=false,padPrev=[];
    var lastMsg=S.message,msgUntil=0; /* initial line lives in title panel */
    var joyId=null;
    function joySet(e){var r=joy.getBoundingClientRect();
      var dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
      var m=Math.hypot(dx,dy),max=r.width/2-8;
      if(m>max){dx*=max/m;dy*=max/m;}
      nub.style.transform='translate('+dx+'px,'+dy+'px)';
      move.x=dx/max;move.y=dy/max;
      if(Math.hypot(move.x,move.y)<0.16){move.x=0;move.y=0;}}
    joy.addEventListener('pointerdown',function(e){joyId=e.pointerId;
      joy.setPointerCapture(e.pointerId);joySet(e);e.preventDefault();});
    joy.addEventListener('pointermove',function(e){
      if(e.pointerId===joyId)joySet(e);});
    function joyEnd(e){if(e.pointerId!==joyId)return;joyId=null;
      move.x=0;move.y=0;nub.style.transform='';}
    joy.addEventListener('pointerup',joyEnd);
    joy.addEventListener('pointercancel',joyEnd);
    /* fight + use buttons, big diamond-ish cluster */
    var btns=el('div','b6-btns');
    btns.style.cssText='position:absolute;right:calc(env(safe-area-inset-right,0px) + 8px);'+
      'bottom:calc(env(safe-area-inset-bottom,0px) + 8px);width:156px;height:164px;'+
      'transform-origin:bottom right;';
    function mkBtn(label,right,bottom,size,fn,hold){
      var b=el('button','',label);b.type='button';
      b.style.cssText='position:absolute;right:'+right+'px;bottom:'+bottom+'px;'+
        'width:'+size+'px;height:'+size+'px;border-radius:50%;'+
        'background:rgba(4,32,16,.82);color:#c9ffe0;border:2px solid rgba(70,255,122,.75);'+
        'font:700 14px Rajdhani,sans-serif;letter-spacing:.05em;cursor:pointer;touch-action:none';
      var fired=0;
      b.addEventListener('pointerdown',function(e){e.preventDefault();
        var now=Date.now();if(now-fired<90)return;fired=now;fn(true);});
      if(hold){var off=function(){fn(false);};
        b.addEventListener('pointerup',off);
        b.addEventListener('pointercancel',off);
        b.addEventListener('pointerleave',off);}
      btns.appendChild(b);return b;}
    var useBtn=mkBtn('USE',51,110,54,function(){interact();});
    mkBtn('TAP',47,47,62,function(){playerTap(S,currentMove());});
    mkBtn('KICK',0,51,54,function(){playerKick(S,currentMove());});
    mkBtn('GRAB',102,51,54,function(){playerGrab(S,currentMove());});
    var blockHeld=false;
    mkBtn('BLOCK',52,0,52,function(on){blockHeld=!!on;},true);
    wrap.appendChild(btns);
    var restart=el('button','','RESTART');restart.type='button';
    restart.style.cssText='position:absolute;left:calc((100vw - 180px)/2);transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 96px);'+
      'display:none;min-height:48px;padding:10px 26px;background:#062b16;color:#9dffbe;'+
      'border:1px solid rgba(70,255,122,.8);border-radius:8px;font:700 17px Rajdhani,sans-serif;cursor:pointer';
    restart.addEventListener('click',function(){
      S=newState(runnerId);lastMsg=S.message;msg.style.display='none';restart.style.display='none';});
    wrap.appendChild(restart);
    doc.body.appendChild(wrap);
    var devFab=doc.getElementById('xtrixDevFab');
    var devWasHidden=!devFab||devFab.classList.contains('hidden');
    if(devFab)devFab.classList.add('hidden'); /* P0: no DEV over room */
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
      var st=nearestStation(S.player),dr=nearestDoor(S.player);
      if(st){aimDir(S,{x:st.x-S.player.x,y:st.y-S.player.y});
        S.player.useT=0.85;useStation(S,st.id);}
      else if(dr){S.message=dr.label+' — LOCKED. '+(S.complete?
        'Grid is down; the next room is not built yet.':
        'Cut the grid first — '+objective(S)+'.');}
      else {var n=nextStation(S);
        S.message=n?('Next: '+n.action+' at the '+n.label+'.'):
          'Grid is down. PG stays lit.';}}
    function onKey(e){
      if(e.code==='Escape'){close();return;}
      keys[e.code]=e.type==='keydown';
      if(e.type!=='keydown'||e.repeat)return;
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
      if(devFab&&!devWasHidden)devFab.classList.remove('hidden');
      wrap.remove();}
    exit.addEventListener('click',close);
    function pollPad(){
      var pads=root.navigator&&navigator.getGamepads?navigator.getGamepads():[];
      var gp=null;for(var i=0;i<pads.length;i++)if(pads[i]&&pads[i].connected){gp=pads[i];break;}
      padBlock=false;if(!gp){padPrev=[];return;}
      var ax=gp.axes[0]||0,ay=gp.axes[1]||0;
      if(Math.hypot(ax,ay)>0.22){move.x=ax;move.y=ay;}
      else if(joyId===null&&(Math.abs(move.x)>0||Math.abs(move.y)>0)&&
              !keys.ArrowLeft&&!keys.ArrowRight){/* keep touch/key move */}
      function btn(n){return !!(gp.buttons[n]&&gp.buttons[n].pressed);}
      padBlock=btn(4); /* LB */
      var edge=function(n){return btn(n)&&!padPrev[n];};
      if(edge(0))interact();              /* A use */
      if(edge(2))playerTap(S,currentMove());   /* X tap */
      if(edge(3))playerKick(S,currentMove());  /* Y kick */
      if(edge(1))playerGrab(S,currentMove());  /* B grab */
      if(edge(9))close();                 /* Menu exit */
      padPrev=gp.buttons.map(function(b){return b.pressed;});}
    function step(dt){
      S.time+=dt;var p=S.player;p.useT=Math.max(0,(p.useT||0)-dt);pollPad();
      p.attackT=Math.max(0,p.attackT-dt);
      p.comboT-=dt;if(p.comboT<=0)p.combo=0;
      p.catchT=Math.max(0,p.catchT-dt);
      p.flash=Math.max(0,p.flash-dt);
      p.blocking=blockHeld||padBlock||!!(keys.ShiftLeft||keys.ShiftRight||keys.KeyU);
      var mv=currentMove();p.moving=false;
      if(!S.over&&(mv.x||mv.y)&&p.attackT<=0.05){
        var g=screenToGrid(mv.x,mv.y),m=Math.hypot(g.x,g.y)||1;
        var sp=3.1;
        p.x+=g.x/m*sp*dt*Math.min(1,Math.hypot(mv.x,mv.y)+0.35);
        p.y+=g.y/m*sp*dt*Math.min(1,Math.hypot(mv.x,mv.y)+0.35);
        collide(p,0.34);aimDir(S,{x:g.x/m,y:g.y/m});
        p.walk=(p.walk||0)+dt*9;p.moving=true;}
      stepFoes(S,dt);
      var st=nearestStation(p),dr=nearestDoor(p);
      useBtn.textContent=st?'USE':dr?'DOOR':'USE';
      useBtn.style.borderColor=(st||dr)?'#37e0ff':'rgba(70,255,122,.75)';
      title.textContent='BOARD 6 — CUT THE GRID\n'+objective(S);
      if(S.message!==lastMsg){lastMsg=S.message;msgUntil=S.time+4.5;}
      msg.textContent=S.message;
      msg.style.display=(S.complete||S.over||S.time<msgUntil)?'block':'none';
      var fighting=S.foes.length>0||p.combo>0||p.catchT>0||p.blocking;
      var lines=[];
      if(st)lines.push('USE: '+st.action);
      else if(dr)lines.push(dr.label+' — LOCKED');
      if(fighting)lines.push(comboPrompt(S));
      prompt.textContent=lines.join('\n');
      prompt.style.display=lines.length?'block':'none';
      restart.textContent=S.complete?'RUN IT AGAIN':'RESTART';
      restart.style.display=(S.over||S.complete)?'block':'none';}
    /* ---- drawing: sprite room + existing locked Runner ---- */
    var imgCache={};
    function img(src){if(!src)return null;
      if(imgCache[src])return imgCache[src];
      var i=new Image();i.src=src;imgCache[src]=i;return i;}
    function propImg(name){
      var d=root.XtrixBoard6Sprites&&XtrixBoard6Sprites[name];
      return d?img(d.src):null;}
    function runnerPose(){
      var p=S.player,id=S.runner;
      var sprites=root.XtrixRunnerSprites&&XtrixRunnerSprites[id];
      if(p.useT>0&&sprites&&sprites.hack)return sprites.hack;
      if(p.attackT>0.1&&sprites&&sprites.run)return sprites.run;
      if(p.blocking&&sprites&&sprites.crouch)return sprites.crouch;
      if(p.moving&&root.XtrixMotion&&XtrixMotion.frame){
        var f=XtrixMotion.frame(id,'walk',p.walk||0);
        if(f)return f;}
      if(p.moving&&sprites&&sprites.walk)return sprites.walk;
      return sprites?sprites.idle:null;}
    function draw(){
      var W=wrap.clientWidth,H=wrap.clientHeight,dpr=Math.min(2,root.devicePixelRatio||1);
      if(cv.width!==W*dpr||cv.height!==H*dpr){cv.width=W*dpr;cv.height=H*dpr;}
      var c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
      var bg=c.createLinearGradient(0,0,0,H);
      bg.addColorStop(0,'#03130b');bg.addColorStop(1,'#010604');
      c.fillStyle=bg;c.fillRect(0,0,W,H);
      /* P0 fit: layout() reserves HUD top + right button column */
      var lay=layout(W,H),tw=lay.tw,th=lay.th,ox=lay.ox,oy=lay.oy;
      btns.style.transform='scale('+lay.uiScale+')';
      joy.style.transform='scale('+lay.uiScale+')';
      function P(gx,gy,z){var s=gridToScreen(gx,gy,tw,th);
        return {x:ox+s.x,y:oy+s.y-(z||0)*th};}
      function poly(pts,fill,stroke){c.beginPath();
        pts.forEach(function(q,i){if(i)c.lineTo(q.x,q.y);else c.moveTo(q.x,q.y);});
        c.closePath();if(fill){c.fillStyle=fill;c.fill();}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}
      var dim=0.35+0.65*S.power/100;
      /* P1 floor: shipped floor sprite tiled per tile (slab
         texture + green edge), code tiles only until it decodes.
         Grid stroke kept faint so floor reads solid, not wireframe. */
      var floorIm=propImg('floor');
      var floorReady=floorIm&&floorIm.complete&&floorIm.naturalWidth;
      poly([P(0,0),P(ROOM.w,0),P(ROOM.w,ROOM.h),P(0,ROOM.h)],'#08170f',null);
      for(var y=0;y<ROOM.h;y++)for(var x=0;x<ROOM.w;x++){
        if(floorReady){
          var fc=P(x+0.5,y+0.5),fw=tw*1.06,fh=fw*floorIm.naturalHeight/floorIm.naturalWidth;
          c.save();c.globalAlpha=0.92;
          c.drawImage(floorIm,fc.x-fw/2,fc.y-fh/2,fw,fh);c.restore();
        }else{
          var base=(x+y)%2?'#0c2016':'#10281b';
          poly([P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)],base,null);}
        poly([P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)],null,
          'rgba(70,255,122,'+(0.04+0.04*dim)+')');}
      /* floor reflection streaks under the north stations */
      c.save();c.globalCompositeOperation='lighter';
      [[2.6,1.6],[4.7,1.2],[8.8,1.3],[11.5,3.9],[9,6.7]].forEach(function(q){
        var a=P(q[0],q[1]),b=P(q[0],q[1]+2.4);
        var lg=c.createLinearGradient(a.x,a.y,b.x,b.y);
        lg.addColorStop(0,'rgba(70,255,122,'+(0.20*dim)+')');
        lg.addColorStop(1,'rgba(70,255,122,0)');
        c.fillStyle=lg;c.beginPath();
        c.ellipse((a.x+b.x)/2,(a.y+b.y)/2,tw*0.32,th*1.5,0.5,0,Math.PI*2);c.fill();});
      c.restore();
      /* P1 back walls: solid panels with thickness cap + base
         trim (concept walls, not wireframe). North wall lighter,
         west wall darker; screens + light strip on north wall. */
      var wallH=lay.wallH,cap=0.34;
      function wallQuad(a,b,fill,stroke){
        poly([P(a.x,a.y,wallH),P(b.x,b.y,wallH),P(b.x,b.y),P(a.x,a.y)],fill,stroke);}
      /* cap: top thickness slab stepping back from both walls */
      poly([P(0,0,wallH),P(ROOM.w,0,wallH),P(ROOM.w,-cap,wallH+cap*0.5),P(0,-cap,wallH+cap*0.5)],
        '#173d28','rgba(70,255,122,.55)');
      poly([P(0,0,wallH),P(0,ROOM.h,wallH),P(-cap,ROOM.h,wallH+cap*0.5),P(-cap,0,wallH+cap*0.5)],
        '#102c1d','rgba(70,255,122,.45)');
      var nw=c.createLinearGradient(0,P(0,0,wallH).y,0,P(0,0).y);
      nw.addColorStop(0,'#143824');nw.addColorStop(0.75,'#0c2317');nw.addColorStop(1,'#081a10');
      wallQuad({x:0,y:0},{x:ROOM.w,y:0},nw,'rgba(70,255,122,.5)');
      var ww=c.createLinearGradient(0,P(0,0,wallH).y,0,P(0,0).y);
      ww.addColorStop(0,'#0f2c1c');ww.addColorStop(1,'#06130c');
      wallQuad({x:0,y:0},{x:0,y:ROOM.h},ww,'rgba(70,255,122,.4)');
      /* panel seams + horizontal rail + base trim, both walls */
      c.lineWidth=1;
      for(var i=1;i<ROOM.w;i++){
        var a=P(i,0,wallH),b=P(i,0);
        c.strokeStyle='rgba(0,0,0,.45)';c.beginPath();
        c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
        c.strokeStyle='rgba(70,255,122,.10)';c.beginPath();
        c.moveTo(a.x+1,a.y);c.lineTo(b.x+1,b.y);c.stroke();}
      for(var j=1;j<ROOM.h;j++){
        var a2=P(0,j,wallH),b2=P(0,j);
        c.strokeStyle='rgba(0,0,0,.45)';c.beginPath();
        c.moveTo(a2.x,a2.y);c.lineTo(b2.x,b2.y);c.stroke();}
      [1.55,0.28].forEach(function(z){
        c.strokeStyle=z>1?'rgba(70,255,122,.28)':'rgba(70,255,122,.5)';
        c.lineWidth=z>1?1:2;c.beginPath();
        var r1=P(0,0,z),r2=P(ROOM.w,0,z),r3=P(0,ROOM.h,z);
        c.moveTo(r1.x,r1.y);c.lineTo(r2.x,r2.y);
        c.moveTo(r1.x,r1.y);c.lineTo(r3.x,r3.y);c.stroke();});
      /* wall sprite corner piece read as a partition in proof;
         solid code walls above are the concept wall (P1 plan: or). */
      [[0.35,0],[9.9,0]].forEach(function(scr){
        poly([P(scr[0],0,1.95),P(scr[0]+1.9,0,1.95),P(scr[0]+1.9,0,1.1),P(scr[0],0,1.1)],
          'rgba(8,60,32,'+(0.35+0.6*dim)+')','rgba(70,255,122,.85)');
        var ctr=P(scr[0]+0.95,0,1.52);
        c.beginPath();c.arc(ctr.x,ctr.y,th*0.34,0,Math.PI*2);
        c.strokeStyle='rgba(140,255,190,'+(0.4+0.6*dim)+')';c.stroke();
        c.beginPath();c.moveTo(ctr.x-th*0.5,ctr.y);c.lineTo(ctr.x+th*0.5,ctr.y);
        c.moveTo(ctr.x,ctr.y-th*0.34);c.lineTo(ctr.x,ctr.y+th*0.34);c.stroke();});
      c.strokeStyle='rgba(70,255,122,'+(0.25+0.65*dim)+')';c.lineWidth=2;
      c.beginPath();
      var s1=P(0.3,0,2.18),s2=P(ROOM.w-0.3,0,2.18);
      c.moveTo(s1.x,s1.y);c.lineTo(s2.x,s2.y);c.stroke();
      /* sprite blit anchored bottom-center on the floor */
      function blit(im,cx,gy,drawW,flip,alpha){
        if(!im||!im.complete||!im.naturalWidth)return false;
        var w=drawW*tw,h=w*im.naturalHeight/im.naturalWidth;
        var q=P(cx,gy);
        c.save();if(alpha!=null)c.globalAlpha=alpha;
        c.beginPath();c.ellipse(q.x,q.y,w*0.36,th*0.30,0,0,Math.PI*2);
        c.fillStyle='rgba(0,0,0,.5)';c.fill();
        if(flip){c.translate(q.x,0);c.scale(-1,1);c.translate(-q.x,0);}
        c.drawImage(im,q.x-w/2,q.y-h+th*0.18,w,h);
        c.restore();return true;}
      function fallbackBox(pr){
        var a=P(pr.x,pr.y,1),b=P(pr.x+pr.w,pr.y,1),
            d=P(pr.x+pr.w,pr.y+pr.h,1),e=P(pr.x,pr.y+pr.h,1);
        poly([e,d,P(pr.x+pr.w,pr.y+pr.h),P(pr.x,pr.y+pr.h)],'#0d2419','rgba(70,255,122,.3)');
        poly([b,d,P(pr.x+pr.w,pr.y+pr.h),P(pr.x+pr.w,pr.y)],'#0d2419','rgba(70,255,122,.22)');
        poly([a,b,d,e],'#16382a','rgba(70,255,122,.45)');}
      /* P1 doors set into walls, taller than Runner (1.10x).
         North door in back wall; east doors in raised wall
         segments on the east edge, drawn after the front parapet
         so the frame sits in the wall, not floating in the room. */
      function doorLabel(dr,cx,gy,near){
        var lp=P(cx,gy,4.05),txt=dr.label+' 🔒';
        c.font='700 11px "Share Tech Mono",monospace';c.textAlign='center';
        var w=c.measureText(txt).width+12;
        c.fillStyle='rgba(1,10,5,.82)';
        c.fillRect(lp.x-w/2,lp.y-13,w,17);
        c.strokeStyle=near?'#37e0ff':'rgba(70,255,122,.5)';c.lineWidth=1;
        c.strokeRect(lp.x-w/2,lp.y-13,w,17);
        c.fillStyle=near?'#bffcff':'#9dffbe';
        c.fillText(txt,lp.x,lp.y);}
      function drawDoor(dr){
        var near=nearestDoor(S.player)===dr;
        if(dr.side==='north'){
          var cx=dr.x+0.55,gy=0.06;
          blit(propImg('door'),cx,gy,DOOR_DRAW_W,false);
          doorLabel(dr,cx,gy,near);return;}
        var y0=dr.y-0.85,y1=dr.y+0.85,segH=wallH*0.92;
        poly([P(ROOM.w,y0,segH),P(ROOM.w,y1,segH),P(ROOM.w,y1),P(ROOM.w,y0)],
          '#0e2a1a','rgba(70,255,122,.55)');
        poly([P(ROOM.w,y0,segH),P(ROOM.w,y1,segH),
              P(ROOM.w+cap,y1,segH+cap*0.5),P(ROOM.w+cap,y0,segH+cap*0.5)],
          '#173d28','rgba(70,255,122,.55)');
        var ecx=ROOM.w-0.05,egy=dr.y+0.1;
        blit(propImg('door'),ecx,egy,DOOR_DRAW_W,true);
        doorLabel(dr,ecx,egy,near);}
      DOORS.filter(function(d){return d.side==='north';}).forEach(drawDoor);
      /* depth-sorted props + player: one rule, front-corner x+y */
      var drawables=PROPS.map(function(pr){
        return {depth:depthOf(pr.x+pr.w,pr.y+pr.h),pr:pr};});
      drawables.push({depth:depthOf(S.player.x,S.player.y)+0.01,player:true});
      drawables.sort(function(a,b){return a.depth-b.depth;});
      drawables.forEach(function(d){
        if(d.player){drawPlayer();return;}
        var pr=d.pr;
        if(!blit(propImg(pr.sprite),pr.x+pr.w/2,pr.y+pr.h,pr.drawW,false,
            pr.station?1:0.8))
          fallbackBox(pr);});
      /* front parapets last: occlude feet at south/east edges */
      poly([P(0,ROOM.h,0.55),P(ROOM.w,ROOM.h,0.55),P(ROOM.w,ROOM.h),P(0,ROOM.h)],
        '#07170e','rgba(70,255,122,.4)');
      poly([P(0,ROOM.h,0.55),P(ROOM.w,ROOM.h,0.55),
            P(ROOM.w,ROOM.h+cap,0.55+cap*0.5),P(0,ROOM.h+cap,0.55+cap*0.5)],
        '#102c1d','rgba(70,255,122,.45)');
      poly([P(ROOM.w,0,0.55),P(ROOM.w,ROOM.h,0.55),P(ROOM.w,ROOM.h),P(ROOM.w,0)],
        '#0a2013','rgba(70,255,122,.35)');
      DOORS.filter(function(d){return d.side!=='north';}).forEach(drawDoor);
      function drawPlayer(){
        var p=S.player,q=P(p.x,p.y);
        var pose=runnerPose();
        var Hgt=th*3.4; /* concept scale vs desks/doors */
        c.beginPath();c.ellipse(q.x,q.y,Hgt*0.30,Hgt*0.10,0,0,Math.PI*2);
        c.fillStyle='rgba(0,0,0,.6)';c.fill();
        var screenFace=(p.face-p.faceY)>=0?1:-1;
        var drawn=false;
        if(pose&&pose.src){
          var im=img(pose.src);
          if(im&&im.complete&&im.naturalWidth){
            var scale=Hgt/(pose.ay||228);
            var w=im.naturalWidth*scale,h=im.naturalHeight*scale;
            c.save();
            if(p.flash>0)c.globalAlpha=0.65;
            if(screenFace<0){c.translate(q.x,0);c.scale(-1,1);c.translate(-q.x,0);}
            c.drawImage(im,q.x-(pose.ax||60)*scale,q.y-(pose.ay||228)*scale,w,h);
            c.restore();drawn=true;}}
        if(!drawn){ /* only until the existing sprite decodes */
          c.fillStyle=S.runner==='runnerF'?'#14262b':'#181d1a';
          c.beginPath();
          c.moveTo(q.x-Hgt*0.16,q.y);c.lineTo(q.x-Hgt*0.10,q.y-Hgt*0.82);
          c.lineTo(q.x+Hgt*0.10,q.y-Hgt*0.82);c.lineTo(q.x+Hgt*0.18,q.y);
          c.closePath();c.fill();
          c.strokeStyle='#46ff7a';c.stroke();
          c.beginPath();c.arc(q.x,q.y-Hgt*0.94,Hgt*0.13,0,Math.PI*2);
          c.fillStyle=S.runner==='runnerF'?'#c98e64':'#e0ac82';c.fill();}
        /* fight read: strike arc / block ring */
        if(p.attackT>0.08){
          c.beginPath();
          c.arc(q.x,q.y-Hgt*0.55,Hgt*0.52,
            screenFace>0?-0.9:Math.PI-0.9,screenFace>0?0.7:Math.PI+0.7);
          c.strokeStyle='rgba(140,255,190,.9)';c.lineWidth=3;c.stroke();}
        if(p.blocking){
          c.beginPath();c.ellipse(q.x,q.y-Hgt*0.5,Hgt*0.34,Hgt*0.52,0,0,Math.PI*2);
          c.strokeStyle='rgba(55,224,255,.85)';c.lineWidth=2.5;c.stroke();}}
      /* lights dim as grid power drops (markers/player stay readable) */
      if(S.power<100){c.fillStyle='rgba(0,2,1,'+
        ((100-S.power)/100*0.42)+')';c.fillRect(0,0,W,H);}
      /* P1 station markers: floor ring in front of the prop
         (stand point), label only next/near/done, pill-backed
         above the prop so it never sits inside the sprite. */
      STATIONS.forEach(function(st){
        var q=P(st.ring.x,st.ring.y),near=nearestStation(S.player)===st;
        var done=S.checked[st.id],isNext=nextStation(S)===st;
        c.beginPath();c.ellipse(q.x,q.y,tw*0.44,th*0.44,0,0,Math.PI*2);
        c.strokeStyle=done?'rgba(70,255,122,.95)':near?'#37e0ff':
          isNext?'rgba(255,179,64,.95)':'rgba(120,160,135,.35)';
        c.lineWidth=near?3:2;c.stroke();
        if(isNext&&!done){var pu=1+Math.sin(S.time*4)*0.08;
          c.beginPath();c.ellipse(q.x,q.y,tw*0.44*pu,th*0.44*pu,0,0,Math.PI*2);
          c.strokeStyle='rgba(255,179,64,.4)';c.stroke();}
        if(!labelVisible(S,st,near))return;
        var lp=P(st.x,st.y,st.labelZ),txt=(done?'✓ ':isNext?'▸ ':'')+st.label;
        c.font='700 11px "Share Tech Mono",monospace';c.textAlign='center';
        var w=c.measureText(txt).width+12;
        c.fillStyle='rgba(1,10,5,.85)';c.fillRect(lp.x-w/2,lp.y-13,w,17);
        c.strokeStyle=done?'rgba(70,255,122,.8)':near?'#37e0ff':'rgba(255,179,64,.8)';
        c.lineWidth=1;c.strokeRect(lp.x-w/2,lp.y-13,w,17);
        c.fillStyle=done?'#46ff7a':near?'#bffcff':'#ffb340';
        c.fillText(txt,lp.x,lp.y);});
    }
    function frame(now){
      if(closed)return;
      var dt=Math.min(0.05,(now-last)/1000);last=now;
      step(dt);draw();
      raf=requestAnimationFrame(frame);}
    raf=requestAnimationFrame(frame);
    if(root.XtrixJackInTransition){/* entry already handled by caller */}
    return true;}
  root.XtrixBoard6={start:start,unlocked:unlocked,logic:LOGIC,
    isOpen:function(){return open;}};
})(typeof window!=='undefined'?window:this);
