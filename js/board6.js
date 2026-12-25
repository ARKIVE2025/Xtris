/* BOARD 6 — CUT THE GRID (v357, D.L. Dec 25 2026).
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
   stay locked. Existing Runners only (Lock #5). */
"use strict";
(function(root){
  var doc=root.document;
  /* ---- room definition (grid units; x east, y south) ---- */
  var ROOM={w:12,h:9};
  var DOORS=[
    {id:'north',label:'NORTH DOOR',x:0.55,y:0,side:'north'},
    {id:'east',label:'EAST DOOR',x:ROOM.w,y:2.1,side:'east'},
    {id:'southeast',label:'SOUTH-EAST DOOR',x:ROOM.w,y:7.4,side:'east'}];
  /* Circled in D.L.'s markup — every one interactive. */
  /* Circled in D.L.'s markup — every one interactive, in the
     shutdown sequence: isolate -> breaker -> drain -> reroute
     PG clear -> cut the main. */
  var STATIONS=[
    {id:'leftDesk',label:'LEFT TERMINAL',x:2.2,y:1.15,r:1.15,step:1,
     action:'ISOLATE THE FEED',power:80,
     line:'ISOLATED — the System feed is cut off from the city lines. Grid at 80%.'},
    {id:'locker',label:'LOCKER',x:4.35,y:0.75,r:1.0,step:2,
     action:'PULL THE BREAKER',power:60,
     line:'BREAKER PULLED — heavy contacts drop open. Grid at 60%.'},
    {id:'crate',label:'CRATE',x:2.6,y:6.9,r:1.1,step:3,
     action:'DRAIN THE CELLS',power:40,
     line:'CELLS DRAINED — stored charge bleeds off safe. Grid at 40%.'},
    {id:'rightDesk',label:'RIGHT TERMINAL',x:8.6,y:6.2,r:1.2,step:4,
     action:'REROUTE PG CLEAR',power:20,
     line:'PG REROUTED CLEAR on the route you sent from the roof — PG stays lit. Grid at 20%.'},
    {id:'wallTerm',label:'WALL TERMINAL',x:11.35,y:3.6,r:1.05,step:5,
     action:'CUT THE MAIN',power:0,
     line:'MAIN CUT — THE SYSTEM GRID IS DOWN. PG HAS POWER. THEY DO NOT.'}];
  /* Solid props (grid rects) — desks, servers, core, crates. */
  var SOLIDS=[
    {x:1.2,y:0.25,w:2.6,h:0.95},{x:4.0,y:0.15,w:0.8,h:0.8},
    {x:6.1,y:0.1,w:1.7,h:0.8},{x:8.1,y:0.1,w:0.9,h:0.9},
    {x:9.3,y:1.5,w:1.0,h:0.8},{x:7.7,y:5.5,w:2.4,h:1.05},
    {x:2.0,y:6.45,w:1.25,h:0.95},{x:10.15,y:6.9,w:0.9,h:0.8},
    {x:0.25,y:2.2,w:0.7,h:0.9}];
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
      player:Object.assign(newFighter(6,4.6,100),{combo:0,comboT:0,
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
  var LOGIC={ROOM:ROOM,DOORS:DOORS,STATIONS:STATIONS,SOLIDS:SOLIDS,
    screenToGrid:screenToGrid,gridToScreen:gridToScreen,collide:collide,
    nearestStation:nearestStation,nearestDoor:nearestDoor,
    nextStation:nextStation,objective:objective,useStation:useStation,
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
    hud.style.cssText='position:absolute;top:8px;left:10px;right:10px;display:flex;'+
      'justify-content:space-between;align-items:flex-start;pointer-events:none;gap:8px';
    var title=el('div','','BOARD 6 — CUT THE GRID');
    title.style.cssText='font:700 15px "Share Tech Mono",monospace;letter-spacing:.18em;color:#46ff7a;'+
      'background:rgba(1,10,5,.72);border:1px solid rgba(70,255,122,.5);padding:7px 10px';
    var exit=el('button','','EXIT');exit.type='button';
    exit.style.cssText='pointer-events:auto;min-height:44px;padding:8px 16px;background:rgba(6,43,22,.9);'+
      'color:#9dffbe;border:1px solid rgba(70,255,122,.7);border-radius:8px;font:700 15px Rajdhani,sans-serif;cursor:pointer';
    hud.appendChild(title);hud.appendChild(exit);wrap.appendChild(hud);
    var msg=el('div','b6-msg');
    msg.style.cssText='position:absolute;left:50%;transform:translateX(-50%);top:56px;'+
      'max-width:min(680px,92vw);text-align:center;background:rgba(1,10,5,.78);'+
      'border:1px solid rgba(70,255,122,.45);padding:7px 12px;font-size:16px;line-height:1.3;pointer-events:none';
    wrap.appendChild(msg);
    var prompt=el('div','b6-prompt');
    prompt.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:118px;'+
      'background:rgba(1,10,5,.78);border:1px solid rgba(55,224,255,.55);color:#bffcff;'+
      'padding:5px 12px;font:700 14px "Share Tech Mono",monospace;letter-spacing:.08em;pointer-events:none;white-space:nowrap';
    wrap.appendChild(prompt);
    /* joystick (screen-relative, isometric inverse in step) */
    var joy=el('div','b6-joy'),nub=el('div','b6-nub');
    joy.style.cssText='position:absolute;left:18px;bottom:18px;width:118px;height:118px;'+
      'border:2px solid rgba(70,255,122,.65);border-radius:50%;background:rgba(2,20,10,.45)';
    nub.style.cssText='position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;'+
      'border:2px solid rgba(70,255,122,.9);border-radius:50%;background:rgba(20,90,45,.65)';
    joy.appendChild(nub);wrap.appendChild(joy);
    var move={x:0,y:0},keys={};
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
    btns.style.cssText='position:absolute;right:14px;bottom:14px;width:196px;height:196px';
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
    var useBtn=mkBtn('USE',62,128,62,function(){interact();});
    mkBtn('TAP',62,58,72,function(){playerTap(S,currentMove());});
    mkBtn('KICK',0,58,62,function(){playerKick(S,currentMove());});
    mkBtn('GRAB',124,58,62,function(){playerGrab(S,currentMove());});
    mkBtn('BLOCK',62,0,58,function(on){S.player.blocking=!!on;},true);
    wrap.appendChild(btns);
    var restart=el('button','','RESTART');restart.type='button';
    restart.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:170px;'+
      'display:none;min-height:48px;padding:10px 26px;background:#062b16;color:#9dffbe;'+
      'border:1px solid rgba(70,255,122,.8);border-radius:8px;font:700 17px Rajdhani,sans-serif;cursor:pointer';
    restart.addEventListener('click',function(){
      S=newState(runnerId);restart.style.display='none';});
    wrap.appendChild(restart);
    doc.body.appendChild(wrap);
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
      if(st)useStation(S,st.id);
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
      wrap.remove();}
    exit.addEventListener('click',close);
    function step(dt){
      S.time+=dt;var p=S.player;
      p.attackT=Math.max(0,p.attackT-dt);
      p.comboT-=dt;if(p.comboT<=0)p.combo=0;
      p.catchT=Math.max(0,p.catchT-dt);
      p.flash=Math.max(0,p.flash-dt);
      p.blocking=p.blocking||!!(keys.ShiftLeft||keys.ShiftRight||keys.KeyU);
      if(!keys.ShiftLeft&&!keys.ShiftRight&&!keys.KeyU&&
         !btns.querySelector(':active'))p.blocking=false;
      var mv=currentMove();
      if(!S.over&&(mv.x||mv.y)&&p.attackT<=0.05){
        var g=screenToGrid(mv.x,mv.y),m=Math.hypot(g.x,g.y)||1;
        var sp=3.1;
        p.x+=g.x/m*sp*dt*Math.min(1,Math.hypot(mv.x,mv.y)+0.35);
        p.y+=g.y/m*sp*dt*Math.min(1,Math.hypot(mv.x,mv.y)+0.35);
        collide(p,0.34);aimDir(S,{x:g.x/m,y:g.y/m});
        p.walk=(p.walk||0)+dt*9;}
      stepFoes(S,dt);
      var st=nearestStation(p),dr=nearestDoor(p);
      useBtn.textContent=st?'USE':dr?'DOOR':'USE';
      useBtn.style.borderColor=(st||dr)?'#37e0ff':'rgba(70,255,122,.75)';
      msg.textContent=S.message;
      prompt.textContent=objective(S)+
        (st?' · USE: '+st.action:dr?' · '+dr.label+' (locked)':'');
      restart.textContent=S.complete?'RUN IT AGAIN':'RESTART';
      restart.style.display=(S.over||S.complete)?'block':'none';}
    /* ---- drawing ---- */
    function draw(){
      var W=wrap.clientWidth,H=wrap.clientHeight,dpr=Math.min(2,root.devicePixelRatio||1);
      if(cv.width!==W*dpr||cv.height!==H*dpr){cv.width=W*dpr;cv.height=H*dpr;}
      var c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
      c.fillStyle='#010604';c.fillRect(0,0,W,H);
      var tw=Math.min(W/10.6,H/6.4),th=tw/2;
      var ox=W/2,oy=H*0.10;
      function P(gx,gy,z){var s=gridToScreen(gx,gy,tw,th);
        return {x:ox+s.x,y:oy+s.y-(z||0)*th};}
      function poly(pts,fill,stroke){c.beginPath();
        pts.forEach(function(q,i){if(i)c.lineTo(q.x,q.y);else c.moveTo(q.x,q.y);});
        c.closePath();if(fill){c.fillStyle=fill;c.fill();}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}
      function box(gx,gy,w,h,z,top,side){
        var a=P(gx,gy,z),b=P(gx+w,gy,z),d=P(gx+w,gy+h,z),e=P(gx,gy+h,z);
        var a0=P(gx,gy,0),b0=P(gx+w,gy,0),d0=P(gx+w,gy+h,0),e0=P(gx,gy+h,0);
        poly([e,d,d0,e0],side,'rgba(70,255,122,.25)');
        poly([b,d,d0,b0],side,'rgba(70,255,122,.18)');
        poly([a,b,d,e],top,'rgba(70,255,122,.4)');}
      /* floor tiles */
      for(var y=0;y<ROOM.h;y++)for(var x=0;x<ROOM.w;x++){
        poly([P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)],
          (x+y)%2?'#0a1a12':'#0d2117','rgba(70,255,122,.16)');}
      /* back walls (north-west + north-east) */
      var wallH=2.1;
      poly([P(0,0,wallH),P(ROOM.w,0,wallH),P(ROOM.w,0),P(0,0)],
        '#0b1f16','rgba(70,255,122,.35)');
      poly([P(0,0,wallH),P(0,ROOM.h,wallH),P(0,ROOM.h),P(0,0)],
        '#08170f','rgba(70,255,122,.3)');
      /* wall screens / glow strips */
      c.fillStyle='rgba(70,255,122,'+(0.15+0.6*S.power/100)+')';
      [[1.4,0],[5.2,0],[8.8,0]].forEach(function(s){
        var a=P(s[0],0,1.55),b=P(s[0]+1.5,0,1.55),d=P(s[0]+1.5,0,0.95),e=P(s[0],0,0.95);
        poly([a,b,d,e],'rgba(10,70,35,.9)','rgba(70,255,122,.8)');});
      /* doors */
      DOORS.forEach(function(dr){
        var near=nearestDoor(S.player)===dr;
        var a,b;
        if(dr.side==='north'){a=P(dr.x,0,1.7);b=P(dr.x+1.1,0,1.7);
          poly([a,b,P(dr.x+1.1,0),P(dr.x,0)],near?'#14532d':'#062b16',
            near?'#37e0ff':'#46ff7a');}
        else{a=P(ROOM.w,dr.y,1.7);b=P(ROOM.w,dr.y+1.1,1.7);
          poly([a,b,P(ROOM.w,dr.y+1.1),P(ROOM.w,dr.y)],near?'#14532d':'#062b16',
            near?'#37e0ff':'#46ff7a');}
        var lp=P(dr.side==='north'?dr.x+0.55:ROOM.w,
                 dr.side==='north'?0:dr.y+0.55,1.95);
        c.fillStyle=near?'#bffcff':'#9dffbe';
        c.font='700 11px "Share Tech Mono",monospace';c.textAlign='center';
        c.fillText(dr.label+' 🔒',lp.x,lp.y);});
      /* props */
      box(1.2,0.25,2.6,0.95,0.85,'#16382a','#0d2419'); /* left desk */
      box(4.0,0.15,0.8,0.8,1.9,'#1c4634','#102a1e');  /* locker */
      box(6.1,0.1,1.7,0.8,2.0,'#123526','#0a2015');   /* servers */
      box(8.1,0.1,0.9,0.9,1.7,'#1e5c3a','#123a24');   /* power core */
      box(9.3,1.5,1.0,0.8,0.8,'#16382a','#0d2419');
      box(7.7,5.5,2.4,1.05,0.85,'#16382a','#0d2419'); /* right desk */
      box(2.0,6.45,1.25,0.95,0.8,'#1c4634','#102a1e');/* crate */
      box(10.15,6.9,0.9,0.8,0.7,'#16382a','#0d2419'); /* cart */
      box(0.25,2.2,0.7,0.9,0.9,'#123526','#0a2015');  /* water/plant */
      /* lights dim as grid power drops (markers/player stay readable) */
      if(S.power<100){c.fillStyle='rgba(0,2,1,'+
        ((100-S.power)/100*0.55)+')';c.fillRect(0,0,W,H);}
      /* station markers */
      STATIONS.forEach(function(st){
        var q=P(st.x,st.y),near=nearestStation(S.player)===st;
        var done=S.checked[st.id];
        c.beginPath();c.ellipse(q.x,q.y,tw*0.42,th*0.42,0,0,Math.PI*2);
        var isNext=nextStation(S)===st;
        c.strokeStyle=done?'rgba(70,255,122,.95)':near?'#37e0ff':
          isNext?'rgba(255,179,64,.95)':'rgba(120,160,135,.45)';
        c.lineWidth=near?3:2;c.stroke();
        c.fillStyle=done?'#46ff7a':near?'#bffcff':'#ffb340';
        c.font='700 11px "Share Tech Mono",monospace';c.textAlign='center';
        c.fillText((done?'✓ ':isNext?'▸ ':'')+st.label,q.x,q.y-th*0.75);});
      /* figures, depth-sorted */
      function figure(f,isPlayer){
        var q=P(f.x,f.y),s=th*1.55;
        var bob=f.state==='walk'||(isPlayer&&f.walk)?
          Math.sin((f.walk||S.time*8))*s*0.03:0;
        c.beginPath();c.ellipse(q.x,q.y,s*0.34,s*0.13,0,0,Math.PI*2);
        c.fillStyle='rgba(0,0,0,.55)';c.fill();
        var coat=isPlayer?(S.runner==='runnerF'?'#14262b':'#181d1a'):'#101418';
        var accent=isPlayer?(S.runner==='runnerF'?'#37e0ff':'#46ff7a'):'#ff5470';
        if(f.flash>0)coat='#e8fff0';
        var lean=f.state==='windup'?-s*0.08:
          (isPlayer&&f.attackT>0.15?s*0.1:0);
        var dirx=f.face>=0?1:-1;
        c.fillStyle=coat;
        c.beginPath();
        c.moveTo(q.x-s*0.20,q.y+bob);
        c.lineTo(q.x-s*0.13+lean*dirx,q.y-s*0.92+bob);
        c.lineTo(q.x+s*0.13+lean*dirx,q.y-s*0.92+bob);
        c.lineTo(q.x+s*0.22,q.y+bob);
        c.closePath();c.fill();
        c.strokeStyle=accent;c.lineWidth=2;c.stroke();
        /* legs */
        c.strokeStyle='#0a0d0b';c.lineWidth=Math.max(3,s*0.09);
        c.beginPath();
        c.moveTo(q.x-s*0.07,q.y-s*0.34+bob);c.lineTo(q.x-s*0.11,q.y);
        c.moveTo(q.x+s*0.07,q.y-s*0.34+bob);c.lineTo(q.x+s*0.12,q.y);
        c.stroke();
        /* arm: strike / block / idle */
        c.strokeStyle=coat;c.lineWidth=Math.max(3,s*0.1);
        c.beginPath();c.moveTo(q.x+lean*dirx,q.y-s*0.8+bob);
        if(isPlayer&&f.attackT>0.12)
          c.lineTo(q.x+dirx*s*0.52,q.y-s*0.72+bob);
        else if(f.state==='windup')
          c.lineTo(q.x-dirx*s*0.4,q.y-s*1.05+bob);
        else if(isPlayer&&f.blocking)
          c.lineTo(q.x+dirx*s*0.3,q.y-s*0.95+bob);
        else c.lineTo(q.x+dirx*s*0.26,q.y-s*0.45+bob);
        c.stroke();
        /* head + hair */
        c.beginPath();c.arc(q.x+lean*dirx,q.y-s*1.06+bob,s*0.16,0,Math.PI*2);
        c.fillStyle=isPlayer?(S.runner==='runnerF'?'#c98e64':'#e0ac82'):'#c9a189';
        c.fill();c.strokeStyle='#050807';c.lineWidth=1;c.stroke();
        c.beginPath();c.arc(q.x+lean*dirx,q.y-s*1.12+bob,s*0.16,Math.PI,Math.PI*2);
        c.fillStyle='#090909';c.fill();
        if(isPlayer&&S.runner==='runnerF'){
          c.fillRect(q.x-s*0.17+lean*dirx,q.y-s*1.14+bob,s*0.12,s*0.55);}
        if(f.down){c.fillStyle='#ff5470';c.font='700 12px Rajdhani,sans-serif';
          c.textAlign='center';c.fillText('DOWN',q.x,q.y-s*1.35);}
        /* hp / structure */
        if(!f.down&&!isPlayer){
          c.fillStyle='rgba(0,0,0,.6)';
          c.fillRect(q.x-s*0.3,q.y-s*1.42,s*0.6,5);
          c.fillStyle=isPlayer?'#46ff7a':'#ff5470';
          c.fillRect(q.x-s*0.3,q.y-s*1.42,s*0.6*clamp(f.hp/f.maxHp,0,1),5);
          if(!isPlayer&&f.structure>0){
            c.fillStyle='#ffb340';
            c.fillRect(q.x-s*0.3,q.y-s*1.42+6,s*0.6*clamp(f.structure/100,0,1),3);}}
      }
      var actors=S.foes.map(function(f){return {f:f,p:false};});
      actors.push({f:S.player,p:true});
      actors.sort(function(a,b){return (a.f.x+a.f.y)-(b.f.x+b.f.y);});
      actors.forEach(function(a){figure(a.f,a.p);});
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
