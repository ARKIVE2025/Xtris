/* BOARD 6 — CUT THE GRID (v363 camera + live computers, D.L. Dec 25 2026).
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
   until next rooms are built. No NPCs, no top-right map.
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
    {id:'east',label:'EAST DOOR',x:14.55,y:5.05,side:'east'},
    {id:'southeast',label:'SOUTH-EAST DOOR',x:12.3,y:7.65,side:'southeast'}];
  /* Five stations, shutdown sequence, stand points in front of
     the pictured props: left desk, locker, crate by the core,
     right desk, wall terminal beside the far-right door. */
  var STATIONS=[
    {id:'leftDesk',label:'LEFT TERMINAL',x:3.05,y:5.05,r:1.05,step:1,
     action:'ISOLATE THE FEED',power:80,
     line:'ISOLATED — the System feed is cut off from the city lines. Grid at 80%.'},
    {id:'locker',label:'BREAKER CABINET',x:4.0,y:3.3,r:1.0,step:2,
     action:'PULL THE BREAKER',power:60,
     line:'BREAKER PULLED — heavy contacts drop open. Grid at 60%.'},
    {id:'crate',label:'CRATE',x:9.0,y:3.25,r:1.0,step:3,
     action:'DRAIN THE CELLS',power:40,
     line:'CELLS DRAINED — stored charge bleeds off safe. Grid at 40%.'},
    {id:'rightDesk',label:'RIGHT TERMINAL',x:12.1,y:5.05,r:1.05,step:4,
     action:'REROUTE PG CLEAR',power:20,
     line:'PG REROUTED CLEAR on the route you sent from the roof — PG stays lit. Grid at 20%.'},
    {id:'wallTerm',label:'WALL TERMINAL',x:13.6,y:5.2,r:0.95,step:5,
     action:'CUT THE MAIN',power:0,
     line:'MAIN CUT — THE SYSTEM GRID IS DOWN. PG HAS POWER. THEY DO NOT.'}];
  STATIONS.forEach(function(st){st.ring={x:st.x,y:st.y};});
  /* Pictured props: collision footprints in image units. */
  var PROPS=[
    {sprite:'desk',x:0.65,y:2.55,w:3.0,h:2.15,drawW:3.0,station:'leftDesk'},
    {sprite:'server',x:3.55,y:0.55,w:4.35,h:2.45,drawW:4.35,station:'locker'},
    {sprite:'crate',x:8.25,y:1.65,w:1.55,h:1.15,drawW:1.55,station:'crate'},
    {sprite:'desk',x:10.95,y:2.55,w:2.75,h:2.15,drawW:2.75,station:'rightDesk'},
    {sprite:'wallTerm',x:13.8,y:3.35,w:0.65,h:1.65,drawW:0.65,station:'wallTerm'},
    {sprite:'core',x:2.85,y:5.75,w:2.25,h:2.1,drawW:2.25},
    {sprite:'door',x:12.7,y:5.9,w:3.3,h:3.1,drawW:3.3}];
  var SOLIDS=PROPS.map(function(pr){
    return {x:pr.x,y:pr.y,w:pr.w,h:pr.h};});
  /* Walkable floor polygon in image units (the pictured floor). */
  var FLOOR=[[0.45,4.85],[3.4,2.95],[7.9,2.55],[10.55,2.15],
    [14.7,4.15],[15.55,5.0],[13.1,8.75],[5.2,8.95],[0.45,6.6]];
  /* Foreground slices (normalized image rects) redrawn over the
     Runner when his feet are behind them — depth behind desks. */
  var OCCLUDERS=[
    {x:0.035,y:0.235,w:0.20,h:0.30},   /* left desk */
    {x:0.21,y:0.03,w:0.29,h:0.305},    /* locker/servers/core */
    {x:0.515,y:0.165,w:0.10,h:0.15},   /* crate */
    {x:0.68,y:0.20,w:0.185,h:0.285},   /* right desk */
    {x:0.86,y:0.305,w:0.045,h:0.17},   /* wall terminal */
    {x:0.175,y:0.635,w:0.15,h:0.22},   /* bottom cabinet */
    {x:0.78,y:0.575,w:0.22,h:0.425}];  /* south-east door frame */
  /* Live computer screens, normalized polygons on D.L.'s image.
     step = station that takes that group offline; step 0 stays
     lit (PG route). Overlays only — the picture is untouched. */
  var SCREENS=[
    {id:'left1',step:1,pts:[[0.066,0.318],[0.097,0.300],[0.097,0.405],[0.066,0.425]]},
    {id:'left2',step:1,pts:[[0.102,0.292],[0.150,0.262],[0.150,0.368],[0.102,0.398]]},
    {id:'left3',step:1,pts:[[0.156,0.258],[0.200,0.232],[0.200,0.330],[0.156,0.358]]},
    {id:'locker',step:2,pts:[[0.268,0.128],[0.282,0.124],[0.282,0.158],[0.268,0.162]]},
    {id:'server1',step:2,pts:[[0.335,0.118],[0.368,0.108],[0.368,0.302],[0.335,0.312]]},
    {id:'server2',step:2,pts:[[0.372,0.105],[0.405,0.098],[0.405,0.290],[0.372,0.298]]},
    {id:'core',step:3,pts:[[0.438,0.075],[0.478,0.065],[0.478,0.255],[0.438,0.265]]},
    {id:'server3',step:3,pts:[[0.515,0.105],[0.548,0.098],[0.548,0.282],[0.515,0.290]]},
    {id:'right1',step:0,pts:[[0.758,0.252],[0.800,0.232],[0.800,0.330],[0.758,0.352]]},
    {id:'right2',step:0,pts:[[0.806,0.268],[0.852,0.250],[0.852,0.352],[0.806,0.370]]},
    {id:'right3',step:0,pts:[[0.857,0.292],[0.886,0.280],[0.886,0.368],[0.857,0.380]]},
    {id:'wallTerm',step:5,pts:[[0.892,0.408],[0.914,0.398],[0.914,0.478],[0.892,0.488]]},
    {id:'cabinet',step:5,pts:[[0.288,0.682],[0.312,0.672],[0.312,0.760],[0.288,0.770]]}];
  function screenBrightness(screen,S){
    if(!screen||screen.step===0)return 1;
    if(S&&S.step>=screen.step)return 0.06;
    /* each earlier cut browns the remaining System screens */
    return Math.max(0.45,1-((S?S.step:0)*0.12));}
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
  var CAMERA_ZOOM=1.12;
  function layout(W,H,camera){
    var scale=Math.max(W/ROOM.w,H/ROOM.h)*CAMERA_ZOOM;
    var drawW=ROOM.w*scale,drawH=ROOM.h*scale;
    var ox=camera?camera.x:(W-drawW)/2;
    var oy=camera?camera.y:(H-drawH)/2;
    ox=clamp(ox,Math.min(0,W-drawW),0);
    oy=clamp(oy,Math.min(0,H-drawH),0);
    var small=H<520;
    return {scale:scale,tw:scale,th:scale,ox:ox,oy:oy,
      drawW:drawW,drawH:drawH,fullBleed:drawW>=W-0.5&&drawH>=H-0.5,
      cameraZoom:CAMERA_ZOOM,
      panX:Math.max(0,drawW-W),panY:Math.max(0,drawH-H),
      uiScale:small?0.86:1,
      cluster:{x:W-8-(small?200:232),y:H-8-(small?196:232),
        w:small?200:232,h:small?196:232},
      joy:{x:10,y:H-10-116,w:116,h:116}};}
  function cameraTarget(W,H,player,camera){
    var lay=layout(W,H,camera);
    var ox=lay.ox,oy=lay.oy;
    var qx=ox+player.x*lay.scale,qy=oy+player.y*lay.scale;
    /* follow band: room only moves when Runner nears an edge,
       then pans just enough — gentle, no constant drift */
    if(qx<W*0.38)ox+=W*0.38-qx;
    else if(qx>W*0.62)ox-=qx-W*0.62;
    if(qy<H*0.42)oy+=H*0.42-qy;
    else if(qy>H*0.68)oy-=qy-H*0.68;
    return {x:clamp(ox,-lay.panX,0),y:clamp(oy,-lay.panY,0)};}
  function stepCamera(camera,W,H,player,dt,reduced){
    var t=cameraTarget(W,H,player,camera);
    if(!camera)return t;
    if(reduced||!(dt>0)){camera.x=t.x;camera.y=t.y;return camera;}
    var k=1-Math.exp(-3.2*dt);
    camera.x+=(t.x-camera.x)*k;
    camera.y+=(t.y-camera.y)*k;
    var lay=layout(W,H);
    camera.x=clamp(camera.x,-lay.panX,0);
    camera.y=clamp(camera.y,-lay.panY,0);
    return camera;}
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
  /* ---- fight model (pure, testable; no NPCs in room yet) ---- */
  function newFighter(x,y,hp){return {x:x,y:y,hp:hp,maxHp:hp,
    structure:0,state:'idle',t:0,face:1,faceY:0,down:false,
    windup:0,cool:0,flash:0};}
  function newState(runnerId){
    return {runner:runnerId==='runnerF'?'runnerF':'runnerM',
      player:Object.assign(newFighter(7.6,5.6,100),{combo:0,comboT:0,
        blocking:false,attackT:0,attackKind:null,catchT:0}),
      foes:[],
      checked:{},power:100,step:0,complete:false,
      message:'BOARD 6 — CUT THE GRID. PG has the route from the roof. '+
        'Now shut down the System power grid: start at the LEFT TERMINAL.',
      prompt:'',over:false,won:false,time:0};}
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
  function hitFoe(S,f,dmg,structure,launch){
    f.hp-=dmg;f.structure+=structure;f.flash=0.18;
    var p=S.player,dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy)||1;
    f.x+=dx/d*(launch?0.85:0.32);f.y+=dy/d*(launch?0.85:0.32);
    collide(f,0.3);
    if(f.hp<=0||f.structure>=100){f.down=true;f.state='down';f.hp=Math.max(0,f.hp);}
    else{f.state='hurt';f.t=0.28;f.windup=0;}
    if(S.foes.length&&S.foes.every(function(e){return e.down;})){
      S.message='ROOM CLEAR — stations and doors are yours to check.';}
  }
  function playerTap(S,move){
    var p=S.player;if(S.over||p.attackT>0.12)return null;
    aimDir(S,move);
    if(p.catchT>0){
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
    var finisher=p.combo>=2;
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
      if(f.windup>0){
        f.windup-=dt;
        if(f.windup<=0){
          f.cool=1.15;
          if(d<1.45){
            if(p.blocking){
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
        f.x+=f.face*sp*dt;f.y+=f.faceY*sp*dt;collide(f,0.3);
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
  var LOGIC={ROOM:ROOM,DOORS:DOORS,STATIONS:STATIONS,SOLIDS:SOLIDS,
    PROPS:PROPS,FLOOR:FLOOR,OCCLUDERS:OCCLUDERS,inFloor:inFloor,
    screenToGrid:screenToGrid,gridToScreen:gridToScreen,collide:collide,
    nearestStation:nearestStation,nearestDoor:nearestDoor,
    nearestInteract:nearestInteract,SCREENS:SCREENS,
    screenBrightness:screenBrightness,CAMERA_ZOOM:CAMERA_ZOOM,
    cameraTarget:cameraTarget,stepCamera:stepCamera,
    nextStation:nextStation,objective:objective,layout:layout,
    toScreen:toScreen,useStation:useStation,
    labelVisible:labelVisible,depthOf:depthOf,
    visibleHeightTiles:visibleHeightTiles,
    PLAYER_H_TILES:PLAYER_H_TILES,DOOR_DRAW_W:DOOR_DRAW_W,
    SPRITE_ASPECT:SPRITE_ASPECT,
    newState:newState,playerTap:playerTap,playerKick:playerKick,
    playerGrab:playerGrab,stepFoes:stepFoes,comboPrompt:comboPrompt,
    targetInFront:targetInFront,unlocked:unlocked};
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
    wrap.appendChild(hud);
    /* controls: floating MOVE joystick + BLOCK shoulder +
       fight diamond, identical classes to Boards 4/5/arena */
    var controls=el('div','df-controls b6-controls');
    controls.style.display='flex';
    var joyZone=el('div','df-joyzone');
    joyZone.style.display='block';
    joyZone.setAttribute('aria-label','Move - drag left thumb');
    var joyBase=el('div','df-joybase'),joyKnob=el('div','df-joyknob');
    var joyLabel=el('span','df-joylabel','MOVE');
    joyBase.appendChild(joyKnob);joyZone.appendChild(joyBase);
    joyZone.appendChild(joyLabel);wrap.appendChild(joyZone);
    var acts=el('div','df-acts');
    var shoulders=el('div','df-shoulders');
    var blockBtn=el('button','df-act df-shoulder','BLOCK');blockBtn.type='button';
    shoulders.appendChild(blockBtn);acts.appendChild(shoulders);
    var diamond=el('div','df-diamond');
    function mkBtn(label,action,area,fn,hold){
      var b=el('button','df-act df-main df-diamond-btn',label);
      b.type='button';b.setAttribute('data-fight-diamond',action);
      b.style.gridArea=area;
      var fired=0;
      b.addEventListener('pointerdown',function(e){e.preventDefault();
        var now=Date.now();if(now-fired<90)return;fired=now;fn(true);});
      if(hold){var off=function(){fn(false);};
        b.addEventListener('pointerup',off);
        b.addEventListener('pointercancel',off);
        b.addEventListener('pointerleave',off);}
      diamond.appendChild(b);return b;}
    var move={x:0,y:0},keys={},padBlock=false,padPrev=[];
    mkBtn('KICK','kick','top',function(){playerKick(S,currentMove());});
    mkBtn('TAP','punch','left',function(){playerTap(S,currentMove());});
    mkBtn('GRAB','grab','right',function(){playerGrab(S,currentMove());});
    var useBtn=mkBtn('USE','context','bottom',function(){interact();});
    acts.appendChild(diamond);
    if(root.XtrixFightButtonMap&&XtrixFightButtonMap.apply)
      XtrixFightButtonMap.apply(acts);
    controls.appendChild(acts);wrap.appendChild(controls);
    var blockHeld=false;
    blockBtn.addEventListener('pointerdown',function(e){
      e.preventDefault();blockHeld=true;blockBtn.classList.add('held');});
    ['pointerup','pointercancel','pointerleave'].forEach(function(ev){
      blockBtn.addEventListener(ev,function(){
        blockHeld=false;blockBtn.classList.remove('held');});});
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
    function phoneInfo(urgent){
      if(!root.XtrixCapabilityHud||!XtrixCapabilityHud.setBoardInfo)return;
      var near=nearestInteract(S.player);
      var prompt=near?(near.kind==='station'?
          'USE: '+near.item.action+' — '+near.item.label:
          near.item.label+' — LOCKED'):
        comboPrompt(S);
      var info={title:'BOARD 6 — CUT THE GRID',power:S.power,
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
      if(near&&near.kind==='station'){
        aimDir(S,{x:near.item.x-S.player.x,y:near.item.y-S.player.y});
        S.player.useT=0.85;useStation(S,near.item.id);
        if(S.complete&&!savedComplete){savedComplete=true;
          if(root.JackSave&&JackSave.completeBoard)JackSave.completeBoard(6);
          if(root.JackSave&&JackSave.recordBoardScore&&S.time>0)
            JackSave.recordBoardScore(6,S.time,Math.max(100,1200-Math.round(S.time)*5));
          phoneInfo(true);return;}}
      else if(near&&near.kind==='door'){
        S.message=near.item.label+' — LOCKED. '+(S.complete?
          'Grid is down; the next room is not built yet.':
          'Cut the grid first — '+objective(S)+'.');}
      else{var n=nextStation(S);
        S.message=n?('Next: '+n.action+' at the '+n.label+'.'):
          'Grid is down. PG stays lit.';}
      phoneInfo(false);}
    /* floating joystick, same behaviour as fight boards */
    var joyId=null,joyCx=84,joyCy=0;
    function joyPlace(x,y){
      var r=wrap.getBoundingClientRect();
      joyCx=clamp(x,58,Math.max(58,r.width*0.42-20));
      joyCy=clamp(y,r.height*0.42,r.height-58);
      joyBase.style.left=joyCx+'px';joyBase.style.top=joyCy+'px';}
    function joySet(e){
      var dx=e.clientX-joyCx,dy=e.clientY-joyCy;
      var m=Math.hypot(dx,dy),max=46;
      if(m>max){dx*=max/m;dy*=max/m;}
      joyKnob.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';
      move.x=dx/max;move.y=dy/max;
      if(Math.hypot(move.x,move.y)<0.16){move.x=0;move.y=0;}}
    joyZone.addEventListener('pointerdown',function(e){
      joyId=e.pointerId;joyPlace(e.clientX,e.clientY);
      joyBase.classList.add('active');
      try{joyZone.setPointerCapture(e.pointerId);}catch(err){}
      joySet(e);e.preventDefault();});
    joyZone.addEventListener('pointermove',function(e){
      if(e.pointerId===joyId)joySet(e);});
    function joyEnd(e){if(e.pointerId!==joyId)return;joyId=null;
      move.x=0;move.y=0;joyKnob.style.transform='';
      joyBase.classList.remove('active');}
    joyZone.addEventListener('pointerup',joyEnd);
    joyZone.addEventListener('pointercancel',joyEnd);
    function setPaused(on){
      paused=!!on;
      pauseMenu.classList.toggle('hidden',!paused);}
    pauseBtn.addEventListener('click',function(){setPaused(true);});
    resumeBtn.addEventListener('click',function(){setPaused(false);});
    restartBtn.addEventListener('click',function(){
      S=newState(runnerId);savedComplete=false;camera=null;setPaused(false);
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
      if(root.XtrixCapabilityHud&&XtrixCapabilityHud.setBoardInfo)
        XtrixCapabilityHud.setBoardInfo(null);
      if(devFab&&!devWasHidden)devFab.classList.remove('hidden');
      wrap.remove();}
    exit.addEventListener('click',close);
    pauseExit.addEventListener('click',close);
    function pollPad(){
      var pads=root.navigator&&navigator.getGamepads?navigator.getGamepads():[];
      var gp=null;for(var i=0;i<pads.length;i++)
        if(pads[i]&&pads[i].connected){gp=pads[i];break;}
      padBlock=false;if(!gp){padPrev=[];return;}
      var ax=gp.axes[0]||0,ay=gp.axes[1]||0;
      if(Math.hypot(ax,ay)>0.22){move.x=ax;move.y=ay;}
      function btn(n){return !!(gp.buttons[n]&&gp.buttons[n].pressed);}
      padBlock=btn(4);
      var edge=function(n){return btn(n)&&!padPrev[n];};
      if(edge(9))setPaused(!paused);
      else if(!paused){
        if(edge(0))interact();
        if(edge(2))playerTap(S,currentMove());
        if(edge(3))playerKick(S,currentMove());
        if(edge(1))playerGrab(S,currentMove());}
      padPrev=gp.buttons.map(function(b){return b.pressed;});}
    function step(dt){
      pollPad();
      if(paused)return;
      S.time+=dt;var p=S.player;p.useT=Math.max(0,(p.useT||0)-dt);
      p.attackT=Math.max(0,p.attackT-dt);
      p.comboT-=dt;if(p.comboT<=0)p.combo=0;
      p.catchT=Math.max(0,p.catchT-dt);
      p.flash=Math.max(0,p.flash-dt);
      p.blocking=blockHeld||padBlock||!!(keys.ShiftLeft||keys.ShiftRight||keys.KeyU);
      var mv=currentMove();p.moving=false;
      if(!S.over&&(mv.x||mv.y)&&p.attackT<=0.05){
        var g=screenToGrid(mv.x,mv.y),m=Math.hypot(g.x,g.y)||1;
        var sp=3.4*Math.min(1,Math.hypot(mv.x,mv.y)+0.35);
        var nx=p.x+g.x/m*sp*dt,ny=p.y+g.y/m*sp*dt;
        var trial={x:nx,y:p.y};collide(trial,0.3);p.x=trial.x;
        trial={x:p.x,y:ny};collide(trial,0.3);p.y=trial.y;
        aimDir(S,{x:g.x/m,y:g.y/m});
        p.walk=(p.walk||0)+dt*9;p.moving=true;}
      stepFoes(S,dt);
      camera=stepCamera(camera,wrap.clientWidth,wrap.clientHeight,S.player,dt,reducedMotion);
      var near=nearestInteract(p);
      useBtn.textContent=near&&near.kind==='door'?'DOOR':'USE';
      useBtn.classList.toggle('ready',!!near);
      powerFill.style.width=S.power+'%';
      powerBar.classList.toggle('low',S.power<=20);
      phoneInfo(false);}
    /* ---- drawing: D.L.'s image full-screen + existing Runner ---- */
    var imgCache={};
    function img(src){if(!src)return null;
      if(imgCache[src])return imgCache[src];
      var i=new Image();i.src=src;imgCache[src]=i;return i;}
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
        c.drawImage(art,lay.ox,lay.oy,lay.drawW,lay.drawH);}
      else{ /* only until the room image decodes */
        var bg=c.createLinearGradient(0,0,0,H);
        bg.addColorStop(0,'#03130b');bg.addColorStop(1,'#010604');
        c.fillStyle=bg;c.fillRect(0,0,W,H);}
      /* lights dim as grid power drops */
      if(S.power<100){c.fillStyle='rgba(0,2,1,'+
        ((100-S.power)/100*0.45)+')';c.fillRect(0,0,W,H);}
      drawScreens(c,lay);
      function P(gx,gy){return toScreen(lay,gx,gy);}
      /* station rings only — no words on the board */
      STATIONS.forEach(function(st){
        var q=P(st.x,st.y),near=nearestStation(S.player)===st;
        var done=S.checked[st.id],isNext=nextStation(S)===st;
        if(!done&&!isNext&&!near)return;
        var rw=lay.scale*0.52,rh=lay.scale*0.20;
        c.beginPath();c.ellipse(q.x,q.y,rw,rh,0,0,Math.PI*2);
        c.strokeStyle=done?'rgba(70,255,122,.9)':near?'#37e0ff':
          'rgba(255,179,64,.95)';
        c.lineWidth=near?3:2;c.stroke();
        if(isNext&&!done){var pu=1+Math.sin(S.time*4)*0.1;
          c.beginPath();c.ellipse(q.x,q.y,rw*pu,rh*pu,0,0,Math.PI*2);
          c.strokeStyle='rgba(255,179,64,.4)';c.stroke();}});
      drawPlayer(c,lay,P);
      /* depth: pictured props in front of the Runner redraw over
         him from the same image — identical look, real occlusion */
      if(artReady){
        var px=S.player.x/ROOM.w,py=S.player.y/ROOM.h;
        OCCLUDERS.forEach(function(o){
          if(py<o.y+o.h-0.02&&px>o.x-0.03&&px<o.x+o.w+0.03){
            c.drawImage(art,
              o.x*art.naturalWidth,o.y*art.naturalHeight,
              o.w*art.naturalWidth,o.h*art.naturalHeight,
              lay.ox+o.x*lay.drawW,lay.oy+o.y*lay.drawH,
              o.w*lay.drawW,o.h*lay.drawH);}});}
      if(S.power<100){ /* keep dimming consistent over slices */
        c.fillStyle='rgba(0,2,1,'+((100-S.power)/100*0.18)+')';
        c.fillRect(0,0,W,H);}}
    function drawScreens(c,lay){
      SCREENS.forEach(function(sc,idx){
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
          /* scrolling code/data bars, deterministic per screen */
          var rows=Math.max(3,Math.floor(h/7));
          var off=reducedMotion?0:(S.time*(10+idx*2))%7;
          for(var r=-1;r<rows;r++){
            var y=minY+r*7+off;
            var seed=Math.sin((idx+1)*37.7+r*12.9)*43758.5;
            var frac=seed-Math.floor(seed);
            c.fillStyle='rgba(170,255,205,'+(0.42*a)+')';
            c.fillRect(minX+2+frac*w*0.25,y,
              Math.max(3,w*(0.25+frac*0.55)),2);}
          /* blinking status light */
          var blink=reducedMotion||Math.sin(S.time*3.4+idx*1.9)>-0.2;
          if(blink){c.beginPath();
            c.arc(maxX-4,minY+5,2.2,0,Math.PI*2);
            c.fillStyle='rgba(190,255,215,'+(0.95*a)+')';c.fill();}}
        else{
          /* offline: dark glass over the pictured glow */
          c.fillStyle='rgba(0,8,4,0.62)';
          c.fillRect(minX,minY,w,h);}
        c.restore();});}
    function drawPlayer(c,lay,P){
      var p=S.player,q=P(p.x,p.y);
      var pose=runnerPose();
      var Hgt=clamp(lay.drawH*0.30,92,170);
      c.beginPath();c.ellipse(q.x,q.y,Hgt*0.30,Hgt*0.09,0,0,Math.PI*2);
      c.fillStyle='rgba(0,0,0,.6)';c.fill();
      var screenFace=p.face>=0?1:-1,drawn=false;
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
