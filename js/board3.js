/* XTRIX Board 3 — Act 3: The Switchboard.
   Floors behind maintenance doors: the phone lines are damaged.
   Patch each incoming call to the correct jack before it drops.
   UI matches the game: dark green, arc-cyan, Share Tech Mono. */
"use strict";
(function(root){
  var doc=root.document;
  var FLOORS=[
    {id:1,name:'FLOOR 1 — HOTEL LOBBY EXCHANGE',time:75,need:6,
     dests:['CONCIERGE','SECURITY','ELEVATOR','OPERATOR','VALET','ROOF'],
     calls:[['Front desk','CONCIERGE'],['Guard post','SECURITY'],['Lift car','ELEVATOR'],
            ['Operator','OPERATOR'],['Valet','VALET'],['Helipad','ROOF']]},
    {id:2,name:'FLOOR 2 — GUEST FLOORS EXCHANGE',time:70,need:8,
     dests:['SUITE 201','SUITE 204','HOUSEKEEPING','ROOM SERVICE','SPA','BALLROOM','KITCHEN','LAUNDRY'],
     calls:[['Guest 201','SUITE 201'],['Guest 204','SUITE 204'],['Head housekeeper','HOUSEKEEPING'],
            ['Room service','ROOM SERVICE'],['Spa desk','SPA'],['Events','BALLROOM'],
            ['Chef','KITCHEN'],['Laundry','LAUNDRY']]},
    {id:3,name:'FLOOR 3 — PENTHOUSE EXCHANGE',time:65,need:10,
     dests:['PENTHOUSE','MANAGER','FIRE STN','RADIO','BAKERY','BANK','DOCK 7','HOSPITAL','AIRPORT','POLICE HQ'],
     calls:[['Penthouse guest','PENTHOUSE'],['Hotel manager','MANAGER'],['Fire chief','FIRE STN'],
            ['DJ','RADIO'],['Baker','BAKERY'],['Banker','BANK'],['Captain','DOCK 7'],
            ['Surgeon','HOSPITAL'],['Tower','AIRPORT'],['Officer Bennett','POLICE HQ']]},
    {id:4,name:'FLOOR 4 — ROOF EXCHANGE',time:60,need:8,
     dests:['HELIPAD','ANTENNA','WATER TOWER','SKY BAR','OBSERVATORY','SIGNAL','BEACON','OPERATOR'],
     calls:[['Pilot','HELIPAD'],['Engineer','ANTENNA'],['Plumber','WATER TOWER'],
            ['Bartender','SKY BAR'],['Astronomer','OBSERVATORY'],['Signal tech','SIGNAL'],
            ['Beacon keeper','BEACON'],['Operator','OPERATOR']]}
  ];
  var COLORS=['#37e0ff','#ffb340','#ff5c8a','#46ff7a','#c792ff','#ff7847','#4dd0e1','#ffd54f','#81c784','#f06292'];
  var box=null,state=null,timer=null;
  /* Lines must match floor to floor, in order, for the phone to ring.
     Each floor's patched lines are kept; the escape phone only rings
     once every floor's lines are connected in sequence. */
  /* Admin developer test mode (js/devtools.js, D.L. Dec 15 2026):
     active() is already server-verified-admin only, and its state
     is session memory. While it is on, the line chain reads and
     writes that memory, never localStorage - a test jump cannot
     connect real lines, complete the real board or cloud-sync. */
  function devTest(){
    return (root.XtrixDevTest&&root.XtrixDevTest.active())?root.XtrixDevTest:null;}
  /* Freed standing exactly as Board 1 (js/game.js freedDev):
     Agents cannot touch Freed. Board 3 omitted this, so its
     Agents hunted/grabbed a Freed player Board 1 would ignore. */
  function freedDev3(){return !!(root.XtrixFreed&&root.XtrixFreed.developerMode());}
  /* THROW+ ownership exactly as Board 1 (js/game.js
     throwUpgraded): selected capability only, no Freed/developer
     bypass (D.L. Dec 20); dev preset is whole truth in tests. */
  function throwUpgraded3(){
    var d=devTest(),preset=d?d.capability():null;
    if(preset)return !!preset.throwPlus;
    return !!(root.XtrixCapabilities&&XtrixCapabilities.has('throwPlus'));}
  function linesDone(){
    var d=devTest(),lines=d&&d.lines();
    if(lines)return lines;
    try{return JSON.parse(localStorage.getItem('xtrix-board3-lines')||'[]');}
    catch(e){return [];}
  }
  function markFloorLines(id){
    var d=linesDone();if(d.indexOf(id)<0)d.push(id);
    d.sort();
    var dev=devTest();
    if(dev){dev.setLines(d);return d;} /* test memory only */
    try{localStorage.setItem('xtrix-board3-lines',JSON.stringify(d));}catch(e){}
    return d;
  }
  /* Board 3 complete: test memory while test mode is on (js/save.js
     guards its own writes too), the real save otherwise. */
  function completeBoard3(){
    var d=devTest();
    if(d){d.noteBoardDone(3,
      (root.JackSave&&JackSave.data&&JackSave.data().boards)||{});return;}
    if(root.JackSave&&JackSave.completeBoard)JackSave.completeBoard(3);
  }
  function nextFloorNeeded(){
    var d=linesDone();
    for(var i=1;i<=FLOORS.length;i++)if(d.indexOf(i)<0)return i;
    return 0; /* all connected */
  }

  function el(tag,cls,text){var e=doc.createElement(tag);if(cls)e.className=cls;
    if(text!=null)e.textContent=text;return e;}
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));
    var t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function unlocked(){
    var chairDone=false,dev=devTest(),chair=dev&&dev.chairDone();
    if(chair)chairDone=!!chair.length;
    else try{var cp=JSON.parse(localStorage.getItem('xtrix-board2-v1')||'{}');
      chairDone=!!(cp.done&&cp.done.length);}catch(e){}
    if(dev&&(chair||dev.boardDone(2)!=null))return !!(chairDone||dev.boardDone(2));
    return chairDone||!!((root.JackSave&&JackSave.boardDone&&JackSave.boardDone(2))||
      (root.XtrixFreed&&XtrixFreed.isFreed&&XtrixFreed.isFreed()));
  }
  function ensure(){
    if(box)return;
    box=el('div','b3 hidden');box.id='board3';doc.body.appendChild(box);
  }
  function showBox(){
    ensure();root.XTRIX_BOARD=3;
    box.classList.remove('hidden');doc.body.style.overflow='hidden';
    try{var de=doc.documentElement,rf=de.requestFullscreen||de.webkitRequestFullscreen;
      if(rf&&!doc.fullscreenElement){var p=rf.call(de);if(p&&p.catch)p.catch(function(){});}}catch(e){}
  }
  var act3Playing=false;
  /* Persistent seen flag (D.L. Dec 20): story plays only prior to
     level 1 on Board 3, once ever. WIPE DATA removes every
     xtrix-* key except the gate (js/settings-sfx.js), and clearing
     the browser removes it too, so reset/wipe replays it. */
  var ACT3_SEEN_KEY='xtrix-board3-story-v1';
  function act3Seen(){
    try{return localStorage.getItem(ACT3_SEEN_KEY)==='1';}catch(e){return false;}
  }
  function markAct3Seen(){
    try{localStorage.setItem(ACT3_SEEN_KEY,'1');}catch(e){}
  }
  function open(){
    /* v133: normal entry clears DEV protection */
    if(root.XtrixDevTest&&XtrixDevTest.clearProtection)XtrixDevTest.clearProtection();
    if(!unlocked()||act3Playing)return;
    /* Act 3 story FIRST (D.L. Dec 20): prior to level 1 only,
       once seen never repeats (floors 2-4, retry, re-entry all
       straight to hub). Hub/level select appears only in the
       comic callback (final tap/SKIP/Esc). Order: jack-in seat
       -> story -> hub. */
    if(!act3Seen()&&nextFloorNeeded()===1&&
       root.XtrixComic&&XtrixComic.playAct3){
      act3Playing=true;
      XtrixComic.playAct3(function(){
        act3Playing=false;markAct3Seen();showBox();hub();
      });
    }else{showBox();hub();}
  }
  function close(){
    stopTimer();if(typeof stopRun==='function')stopRun();state=null;root.XTRIX_BOARD=1;
    if(box){box.classList.add('hidden');box.classList.remove('b3-running');box.innerHTML='';}
    doc.body.style.overflow='';doc.documentElement.style.overflow='';doc.body.style.touchAction='';
    try{if(doc.fullscreenElement&&doc.exitFullscreen)doc.exitFullscreen();}catch(e){}
  }
  function stopTimer(){if(timer){clearInterval(timer);timer=null;}}

  function artBg(key){
    var a=root.XTRIX_BOARD3_ART;
    /* Cinematic, not a faded wash: art stays visible, edges/bottom
       fall to black so the panels and controls read on top. */
    box.style.backgroundImage=a&&a[key]?
      'radial-gradient(115% 90% at 50% 38%,rgba(1,8,5,.08) 0%,rgba(1,8,5,.42) 62%,rgba(0,3,2,.88) 100%),'+
      'linear-gradient(rgba(1,8,5,.18),rgba(1,8,5,.08) 40%,rgba(0,3,2,.72)),url('+a[key]+')':'';
    box.style.backgroundSize='cover';box.style.backgroundPosition='center';
  }
  /* Graphics-only image cache (Board 3 art + existing Runner/phone sprites). */
  var imgCache={};
  function cachedImg(key,src){
    if(!src)return null;
    if(!imgCache[key]){var i=new Image();i.src=src;imgCache[key]=i;}
    var im=imgCache[key];return im.complete&&im.naturalWidth?im:null;
  }
  function b3Img(key){var a=root.XTRIX_BOARD3_ART;return cachedImg('b3:'+key,a&&a[key]);}
  /* Level 1 props, reused (D.L., Dec 13): the same embedded sprites
     and numbers as Board 1 — no new art. Terminals are optional
     Trace relief only, never a patch gate; cameras are what make
     Trace real in the hotel - except the roof (Floor 4), where
     D.L. replaced cameras with patrolling drone detectors (v176). */
  function propImg(key){var p=root.XtrixPropSprites&&root.XtrixPropSprites[key];
    return cachedImg('prop:'+key,p&&p.src);}
  /* v232 (D.L.): new server models game-wide (Board 3 terminals). */
  function drawServer(g,state,cx,bottom,h){
    var set=root.XTRIX_SERVER_SPRITES,im=cachedImg('server:'+state,set&&set[state]);
    if(!im)return false;
    var w=h*im.naturalWidth/im.naturalHeight;
    g.drawImage(im,cx-w/2,bottom-h,w,h);return true;
  }
  function drawProp(g,key,cx,bottom,h,maxW){
    var im=propImg(key);if(!im)return false;
    var w=h*im.naturalWidth/im.naturalHeight;if(maxW&&w>maxW)w=maxW;
    g.drawImage(im,cx-w/2,bottom-h,w,h);return true;
  }
  /* 1.5x hotel (D.L., Dec 14 2026): every floor 3900, with its
     OWN layout - the same 2600 floor four times was the issue.
     Regular doors stay dressing in the paintings; unmarked floor
     grates carry HIDE. The maintenance door is only the switchboard
     objective, and its phone leg is long enough to be opposed. */
  var B3_LAYOUTS={
    1:{world:3900,doorX:2350,phoneX:3780,grate:'stone',grates:[650,1350,2000,2750,3400],
       terms:[900,1700,3050],cams:[{x:1050,ph:0},{x:1800,ph:2.2},{x:3100,ph:4.1}],slots:[420,780,1130,1490,1840,2200,2550,2910,3260,3620]},
    2:{world:3900,doorX:2150,phoneX:3800,grate:'guest',grates:[600,1250,1850,2550,3250],
       terms:[900,1600,2900],cams:[{x:1050,ph:1.1},{x:2350,ph:3.2},{x:3450,ph:5.0}],slots:[450,800,1170,1510,1880,2220,2590,2930,3300,3650]},
    3:{world:3900,doorX:2500,phoneX:3820,grate:'stone',grates:[700,1400,2050,2900,3500],
       terms:[1000,1750,3200],cams:[{x:1200,ph:.6},{x:2250,ph:2.8},{x:3300,ph:4.7}],slots:[440,780,1150,1490,1860,2200,2570,2910,3280,3620]},
    4:{world:3900,doorX:2250,phoneX:3790,grate:'roof',grates:[600,1300,1950,2700,3400],
       terms:[950,1650,3050],cams:[],
       drones:[{x:1100,ph:0},{x:2150,ph:2.4},{x:3200,ph:4.4}],
       slots:[460,810,1160,1520,1870,2230,2580,2940,3290,3630]}};
  function b3Layout(id){return B3_LAYOUTS[id]||B3_LAYOUTS[1];}
  function b3Props(id){var L=b3Layout(id);return {
    terms:L.terms.map(function(x){return {x:x,hacked:false};}),
    cams:(L.cams||[]).map(function(c){return {x:c.x,ph:c.ph};}),
    drones:(L.drones||[]).map(function(d){return {x:d.x,ph:d.ph,cx:null,dir:1,mode:'patrol',lockT:0,coolT:0,returnX:null};}),
    grates:L.grates.map(function(x){return {x:x};})};}
  function camCentre(c,t){return root.XtrixRunner.cameraX(c,t);}
  /* v292 (D.L.): ceiling cameras were oversized and floating
     mid-wall (52px tall, bottom y98, CAM label over the sprite,
     cone apex y84, Code Vision node y30). One shared mount now:
     34px tall at the ceiling line (top y6, lens y34), cone apex
     at the lens, floor half-width = detection range 72, Code
     Vision node on the same mount. Drone detectors (roof camera
     replacements) shrink 136->108 wide, node/cone aligned too. */
  var B3_CAM={top:4,h:30,maxW:36,bottom:34,lensY:30,half:72};
  var B3_DRONE={cy:80,w:96};
  /* Roof drone detectors (D.L. Dec 18: "On the roof of board 3.
     We don't need cameras. We need drone like detectors."):
     each drone patrols +-240px around its post at a slow hover
     pace, sensor cone straight down. Detection matches the
     camera standard it replaces - inside 72px of the cone centre
     and not hidden, Trace +5.5/s via the shared engine - so the
     roof reads different without changing the numbers. Timing
     your pass under a patrol, or a roof grate, beats it. */
  var DRONE_RANGE=240,DRONE_RATE=0.45;
  /* v293 (D.L.): a roof drone that spots you LOCKS and follows
     for 3s, Trace rising while its cone holds you. Break it by
     running (sprint 296 outruns its 245 follow and exits the
     72px cone), hiding in a grate, or throwing the trace
     scrambler (scramble window jams the lock; the drone chases
     the false signal instead). Lock expiry / break -> return to
     patrol with a short re-spot cooldown, so the break is real
     and one drone cannot instantly re-lock. Walk 182 cannot
     shake it; that is the point. */
  var DRONE_CONE=72,DRONE_LOCK=3,DRONE_FOLLOW=245,DRONE_RETURN=270,
      DRONE_COOL=1.6;
  function dronePatrolX(d,t){return d.x+Math.sin(t*DRONE_RATE+d.ph)*DRONE_RANGE;}
  function droneX(d,t){return d.cx!=null?d.cx:dronePatrolX(d,t);}
  function droneDir(d,t){return d.mode&&d.mode!=='patrol'?(d.dir||1):
    (Math.cos(t*DRONE_RATE+d.ph)>=0?1:-1);}
  function onDrone(drones,x,t,hidden){
    if(hidden)return false;
    return (drones||[]).some(function(d){
      return Math.abs(x-droneX(d,t))<DRONE_CONE;});}
  function droneLocked(drones){return (drones||[]).some(function(d){
    return d.mode==='lock'&&d.lockT>0;});}
  /* One drone step. P={x,hidden,scrambleT,noiseX}. Returns
     'spot'|'break-hide'|'break-scramble'|'break-run'|'expire'|null. */
  function stepDrone(d,P,dt,t){
    if(d.cx==null)d.cx=dronePatrolX(d,t);
    if(d.coolT>0)d.coolT=Math.max(0,d.coolT-dt);
    if(d.mode==='lock'){
      if(P.hidden){d.mode='return';d.lockT=0;d.coolT=DRONE_COOL;
        d.returnX=null;return 'break-hide';}
      if((P.scrambleT||0)>0){d.mode='return';d.lockT=0;
        d.coolT=Math.max(d.coolT,DRONE_COOL);
        d.returnX=P.noiseX!=null?P.noiseX:null;return 'break-scramble';}
      d.lockT-=dt;
      var dx=P.x-d.cx;
      if(Math.abs(dx)>1)d.dir=dx>0?1:-1;
      d.cx+=Math.max(-DRONE_FOLLOW*dt,Math.min(DRONE_FOLLOW*dt,dx));
      if(Math.abs(P.x-d.cx)>=DRONE_CONE){d.mode='return';d.lockT=0;
        d.coolT=DRONE_COOL;d.returnX=null;return 'break-run';}
      if(d.lockT<=0){d.mode='return';d.lockT=0;d.coolT=DRONE_COOL;
        d.returnX=null;return 'expire';}
      return null;
    }
    if(d.mode==='return'){
      var tx=d.returnX!=null?d.returnX:dronePatrolX(d,t),rdx=tx-d.cx;
      if(Math.abs(rdx)>1)d.dir=rdx>0?1:-1;
      d.cx+=Math.max(-DRONE_RETURN*dt,Math.min(DRONE_RETURN*dt,rdx));
      if(Math.abs(tx-d.cx)<6&&d.returnX==null){d.mode='patrol';d.cx=null;}
      else if(d.returnX!=null&&Math.abs(tx-d.cx)<6)d.returnX=null;
      return null;
    }
    /* patrol: spot only unhidden, unscrambled, off cooldown */
    d.cx=dronePatrolX(d,t);d.dir=droneDir(d,t);
    if(!P.hidden&&!(P.scrambleT>0)&&d.coolT<=0&&
       Math.abs(P.x-d.cx)<DRONE_CONE){
      d.mode='lock';d.lockT=DRONE_LOCK;return 'spot';}
    return null;
  }
  function updateDrones(dt){
    if(!run||!run.drones||!run.drones.length)return;
    var P={x:run.x,hidden:run.hidden,scrambleT:run.scrambleT||0,
      noiseX:run.decoy?run.decoy.x:null};
    run.drones.forEach(function(d){
      var ev=stepDrone(d,P,dt,run.t);
      if(ev==='spot'){run.msg='⚠ DRONE LOCK — RUN / HIDE / SCRAMBLE';
        sfx('warn');}
      else if(ev==='break-hide')run.msg='DRONE LOCK BROKEN — HIDDEN';
      else if(ev==='break-scramble')run.msg='DRONE LOCK SCRAMBLED';
      else if(ev==='break-run')run.msg='DRONE LOCK BROKEN — OUTRAN IT';
      else if(ev==='expire')run.msg='DRONE LOCK LOST — MOVE';
    });
    run.droneLock=droneLocked(run.drones);
  }
  function nearTerm(r){var best=null,bd=70;
    r.terms.forEach(function(tm){var d=Math.abs(r.x-tm.x);
      if(!tm.hacked&&d<bd){bd=d;best=tm;}});return best;}
  /* Side-on floor art per exchange; y aligns each painting's floor
     lane with the Runner's feet (canvas H-90). Gameplay unchanged. */
  var RUN_ART={1:{key:'run1',y:-68},2:{key:'run2',y:-78},3:{key:'run3',y:-52},4:{key:'run4',y:-30}};
  function hub(){
    stopTimer();stopRun(); /* EXIT really stops the run loop */
    state=null;box.classList.remove('b3-running');box.innerHTML='';artBg('lobby');
    var c=el('div','b3-card');
    c.appendChild(el('p','b3-k','ACT 3 — THE SWITCHBOARD'));
    c.appendChild(el('h2','','The lines are damaged.'));
    /* No level hints (D.L. Dec 19): story carries it. */
    var done=linesDone(),need=nextFloorNeeded();
    FLOORS.forEach(function(f){
      var locked=f.id!==need&&done.indexOf(f.id)<0;
      var b=el('button','b3-floor',
        (locked?'🔒 ':'')+f.name+
        (done.indexOf(f.id)>=0?'  ✓ lines connected':''));
      b.disabled=locked;
      b.addEventListener('click',function(){door(f);});
      c.appendChild(b);
    });
    var x=el('button','b3-exit','EXIT');x.addEventListener('click',close);c.appendChild(x);
    box.appendChild(c);
  }

  /* Running level: side-scroll hotel floor. Run to the maintenance
     door — only inside do you see the switchboard. After patching,
     run to the end phone and ENTER: it exits to the next floor in
     order, and rings to jack out once every floor matches (v170). */
  var run=null,runKeys={},runRAF=null,runUi=null,runPaused=false;
  var RUN_SHORT={1:'LOBBY',2:'GUEST FLOORS',3:'PENTHOUSE',4:'ROOF'};
  /* Board 1 UI, reused (D.L., Dec 13: "UI should be the same"): the
     running level is built from Level 1's own DOM shape and css/main.css
     classes (.game-hud/.hud-top/.trace-wrap/.game-wrap/.touch-controls/
     .tc-cluster/.pause-menu, plus shared CODE/phone/terminal/search
     rules) — not a lookalike row of b3 buttons. Only the wiring below
     is Board 3's. v67 (D.L.: "Ensure it operates like board 1"):
     the running level's rules are the shared
     js/runner-engine.js. Only the hotel objective is Board 3's. */

  /* Shared running-board engine (js/runner-engine.js): the hotel
     supplies config/hooks only — floor-grate hides, trap in place, no
     escape phone/Freed, terminal cut -22 every floor. Sprint
     intercept on every floor like Board 1 (v93), with dash,
     cooldown and sprintT persisted on the run.
     Player, Agent, Trace, CODE, THROW, HIDE, capture: the engine. */
  var E=root.XtrixRunner,B3_HACK_CUT=22;
  var runGen=0,kb={};
  function inLeft(){return !!(runKeys.left||kb.ArrowLeft||kb.KeyA);}
  function inRight(){return !!(runKeys.right||kb.ArrowRight||kb.KeyD);}
  function inShift(){return !!(runKeys.shift||kb.ShiftLeft||kb.ShiftRight);}
  function inEnter(){return !!(runKeys.enter||kb.Enter||kb.KeyE);}
  function sfx(n){if(root.XtrixSfx)XtrixSfx.play(n);}
  function engineState(){
    return {world:run.world,floor:run.floor.id,
      player:{x:run.x,dir:run.face,hidden:run.hidden,moving:run.moving,
        sprinting:run.sprinting,phase:run.step,laneY:run.laneY==null?13:run.laneY,
        dashT:run.dashT||0,dashCd:run.dashCd||0,dashVx:run.dashVx||0,dashVy:run.dashVy||0},
      agent:run.agent,agents:run.agents,agentCount:2,traceAgents:[75],people:run.npcs,hides:run.grates,
      trace:run.trace,hunted:run.hunted,noise:run.decoy,proj:run.proj,
      throws:run.decoys,scrambleT:run.scrambleT||0,code:{on:run.codeOn,charge:run.codeCharge},
      working:run.hacking,
      /* Freed standing (Board 1 parity) or test protection:
         engine freed = cannot touch you, CODE held, no intercept. */
      freed:freedDev3()||!!(devTest()&&devTest().invulnerable()),
      /* Earned choice, same source as Board 1 (js/capabilities.js):
         the Capability program being done is not THROW+ ownership. */
      upgraded:throwUpgraded3(),
      pointBlank:!!(root.XtrixCapabilities&&XtrixCapabilities.has('pointBlank')),fasterRun:!!(root.XtrixCapabilities&&XtrixCapabilities.has('faster')),trap:'door', /* Board 1 trap: feedback loop at nearest hide */
      margin:28, /* Board 1 margin */peopleOnFloor:true,intercept:{finalX:run.phoneX},dash:run.dash||0,cooldown:run.cooldown||0,sprintT:run.sprintT||0,caught:false,
      onEvent:function(name,S,A){syncEngine(S);
        var both=(run.agents||[]).filter(function(X){return X.transformed;}).length>=2;
        if(name==='glitch'){run.msg='⚠ —';sfx('warn');}
        else if(name==='agent'){run.msg=both?'⚠ AGENTS — BOTH SIDES':'⚠ AGENT';sfx('warn');}
        else if(name==='agentSpawn'){run.msg='⚠ TRACE HIGH — ANOTHER AGENT';sfx('warn');}
        else if(name==='agentGone')run.msg='TRACE DOWN — AGENT GONE';
        else if(name==='heard')run.msg='⚠ HEARD YOU — CHECK BACK';
        else if(name==='out')run.msg='AGENT OUT';
        else if(name==='trapped'){run.msg='FEEDBACK LOOP — 4.5s';sfx('success');}
        else if(name==='bait')run.msg='FALSE SIGNAL SPENT';
        else if(name==='lost')run.msg='LOST YOU';
        else if(name==='intercept'){run.msg='⚠ AGENT AHEAD';sfx('warn');}
        else if(name==='found')run.msg='⚠ FOUND — RUN / HIDE';
        else if(name==='scrambled')run.msg='TRACE SCRAMBLED';
        else if(name==='scrambleWeak')run.msg='WEAK SCRAMBLE — TOO CLOSE';
        else if(name==='noise')run.msg='FALSE SIGNAL LIVE';
        else if(name==='pulled')run.msg='LOCK BROKEN — FALSE SIGNAL';
        else if(name==='tooClose')run.msg='TOO CLOSE — SCRAMBLER NEEDS 150';
        else if(name==='noDecoys')run.msg='NO SCRAMBLERS';
        else if(name==='codeOn')run.msg='CODE VISION';
        else if(name==='codeRecharging')run.msg='CODE VISION RECHARGING';
        else if(name==='caught'){
          run.caughtT=0;run.hacking=false;run.moving=false;runKeys={};kb={};
          run.msg='CAUGHT';sfx('caught');
          try{if(navigator.vibrate)navigator.vibrate([120,60,200]);}catch(e){}
        }
      }};
  }
  function syncEngine(S){
    run.x=S.player.x;run.face=S.player.dir;run.hidden=S.player.hidden;
    run.laneY=S.player.laneY;run.dashT=S.player.dashT;run.dashCd=S.player.dashCd;
    run.dashVx=S.player.dashVx;run.dashVy=S.player.dashVy;
    run.moving=S.player.moving;run.sprinting=S.player.sprinting;
    run.agent=S.agent;run.agents=S.agents;run.trace=S.trace;run.hunted=S.hunted;
    run.decoy=S.noise;run.proj=S.proj;run.decoys=S.throws;run.scrambleT=S.scrambleT||0;
    run.codeOn=S.code.on;run.codeCharge=S.code.charge;
    run.dash=S.dash;run.cooldown=S.cooldown;run.sprintT=S.sprintT||0;
  }
  function withEngine(fn){var S=engineState(),r=fn(S);syncEngine(S);return r;}
  function cutTrace(n){withEngine(function(S){E.cutTrace(S,n);});}
  function possess3(n){withEngine(function(S){E.possess(S,n);});}
  /* Hotel people (D.L., Dec 15 2026: "On lvl 3, I believe we
     need more NPCs"): TEN unique people a floor, no clones -
     Guest 04, Guest 05 and Maintenance join the seven. Seven on
     3900 was about two people per 1100px screen, and ordinary
     patrol could walk people off the floor, leaving sparse
     stretches; peopleOnFloor above keeps the hotel populated
     (Board 1 does not set it, so its walk-off patrol is exactly
     as before). id/art are internal only - the label over a
     person stays the role (GUEST, HOUSEKEEPING, MAINTENANCE),
     never which guest. Two depth lanes like Board 1 (v306 parity: one lane made
     every host/NPC front-lane, changing scatter/separation/host
     profile vs Board 1). h is only the fallback if a sprite entry carries no
     height; the draw prefers the sprite's own h.
     Slots run about 420 to 3650, 340-370 apart (about three
     people per screen) with small per-floor offsets, shuffled so
     no role owns a spot (fixed spots made the post-patch host a
     learnable tell), jittered +-60 like Board 1. Every slot +-60
     stays inside the 360..world-140 clamp, so the clamp never
     collapses spacing; even worst-case jitter keeps neighbours
     220 apart. The engine picks a random ordinary host >520px
     away, and ten people leave it real candidates at the start,
     at the maintenance door, and for re-possession and the
     sprint intercept. Sight, speeds, Trace, capture, grates,
     decoys and the switchboard are untouched. */
  var B3_CAST=[
    {id:'concierge',role:'CONCIERGE',art:'concierge',h:184},
    {id:'bellhop',role:'BELLHOP',art:'bellhop',h:184},
    {id:'guest01',role:'GUEST',art:'guest',h:184},
    {id:'guest02',role:'GUEST',art:'guest02',h:184},
    {id:'guest03',role:'GUEST',art:'guest03',h:184},
    {id:'guest04',role:'GUEST',art:'guest04',h:184},
    {id:'guest05',role:'GUEST',art:'guest05',h:184},
    {id:'housekeeping01',role:'HOUSEKEEPING',art:'housekeeping',h:184},
    {id:'housekeeping02',role:'HOUSEKEEPING',art:'housekeeping02',h:184},
    {id:'maintenance01',role:'MAINTENANCE',art:'maintenance',h:184}];
  /* v293 (D.L.): the roof is enforcers only — no guest, bellhop
     or housekeeping up there. Same ten slots/host rules; the
     security/enforcer sprite at Board 3 human height 184 (its
     Board 1 h is 114, so the cast h wins in the draw below).
     Uniformed cast: phase/dir/speed vary per person. */
  var B3_ROOF_CAST=[];
  for(var _ei=1;_ei<=10;_ei++)B3_ROOF_CAST.push(
    {id:'enforcer'+(_ei<10?'0':'')+_ei,role:'ENFORCER',
     art:'security01',h:184});
  function castForFloor(id){return id===4?B3_ROOF_CAST:B3_CAST;}
  function spawnHotel(startX){
    var slots=shuffle(b3Layout(run.floor.id).slots.slice());
    run.npcs=castForFloor(run.floor.id).map(function(c,i){
      var x=Math.max(360,Math.min(run.world-140,
        slots[i]+(Math.random()*120-60)));
      return {x:x,dir:Math.random()<0.5?-1:1,id:c.id,art:c.art,role:c.role,
        h:c.h,host:false,lane:i%2, /* Board 1 two depth lanes */
        phase:Math.random()*6,target:x,pauseT:Math.random()*2,
        speed:42+Math.random()*26,moving:false};});
    /* Two secret hosts from floor start (D.L. Dec 18 2026 twist):
       opposite approaches, both >520px away, ordinary, no tell.
       Board 1 keeps one Agent; the engine default is unchanged. */
    withEngine(function(S){E.spawnAgents(S,2);});
  }
  function updateNpcs(dt){withEngine(function(S){E.updatePeople(S,dt);});
    /* v244: NPCs pass props (depth separation, lane in front).
       No terminal/door/phone collision or turn; v242 snapping
       caused duplicate lockstep NPCs. Player reach untouched. */ }
  function unhide3(){withEngine(function(S){E.unhide(S);});}
  function nearestGrate(){var best=null,bd=55;
    (run.grates||[]).forEach(function(h){var d=Math.abs(run.x-h.x);
      if(d<bd){bd=d;best=h;}});return best;}
  /* Grate enter/exit: protection starts on the press (hidden in the
     shared engine at once); the 0.35s drop is only the read. Exit
     stays hidden through the climb, then unhides into the shared
     exit grace - never a pop-out, never capture mid-exit. */
  function startGrateExit(){
    if(run.hidden&&!run.grateAnim)run.grateAnim={kind:'exit',t:0,x:run.x};}
  function updateGrateAnim(dt){
    if(!run.grateAnim)return;
    run.grateAnim.t+=dt;
    if(run.grateAnim.t>=0.35){
      var kind=run.grateAnim.kind;run.grateAnim=null;
      if(kind==='exit')unhide3();
    }
  }
  function toggleHide3(){
    if(run.grateAnim)return;
    if(run.hidden){startGrateExit();run.msg='';}
    else{
      var h=nearestGrate();
      if(!h){run.msg='NO HIDING HERE';return;}
      run.hacking=false;
      withEngine(function(S){E.hideAt(S,h.x);});
      run.grateAnim={kind:'enter',t:0,x:h.x};
      run.msg='HIDDEN';
    }
  }
  function updateAgent3(dt){withEngine(function(S){E.updateAgent(S,dt);});}
  function toggleCode3(){withEngine(function(S){E.toggleCode(S);});}
  function updateCode3(dt){withEngine(function(S){E.updateCode(S,dt);});}
  function throwDecoy3(){withEngine(function(S){E.throwDecoy(S);});}
  /* One frame of the running level. Returns false when the run has
     handed over (switchboard, finish, capture reload). */
  function updateRun(dt){
    var f=run.floor;
    run.t+=dt;run.clock+=dt; /* the run clock is real: +30s hurts */
    if(run.caughtT>=0){
      run.caughtT+=dt;
      if(run.caughtT>E.RULES.caughtFreeze){
        /* Same effect as Level 1 (D.L.): back a floor (Floor 1 fully
           reloads), Trace 85, +30s on the clock, decoys full with the floor.
           No cooldown hack: the new host spawns >520px away and the
           transform itself is the grace, as on Board 1. */
        var prev=FLOORS[f.id-2];
        door(prev||f,{trace:E.RULES.caughtTrace,clock:run.clock+E.RULES.caughtClock,caught:run.caught+1,
          codeCharge:run.codeCharge,
          msg:prev?'CAUGHT — back a floor. Trace 85, +30s.':
                   'CAUGHT — floor reset. Trace 85, +30s.'});
        return false;
      }
      return true; /* frozen in his hand */
    }
    updateCode3(dt);updateGrateAnim(dt);
    /* Board 3 plays as Board 1 (D.L. Dec 20): left/right only.
       Joystick/keyboard/gamepad vertical never moves the player
       up/down; laneY stays on the player line. Dash horizontal. */
    var mv=(inRight()?1:0)-(inLeft()?1:0);
    var my=0;run.laneY=13;
    if(!mv)mv=runKeys.jx||0;
    if(run.hidden&&(mv!==0||my!==0))startGrateExit();
    if(run.grateAnim){mv=0;my=0;runKeys.hide=false;runKeys.throw=false;}
    /* ENTER is contextual: hold-to-HACK near a terminal (2.4s, feet
       planted, Trace -22, once per terminal), door/phone otherwise.
       Optional relief only; patching never requires it. */
    var term=(run.hidden||Math.abs(run.x-run.phoneX)<130)?null:nearTerm(run); /* end phone beats terminal */
    run.hacking=!!(inEnter()&&term);
    if(run.hacking){
      if(run.hackTarget!==term){run.hackTarget=term;run.hackP=0;}
      run.hackP+=dt/E.RULES.hackTime;
      if(run.hackP>=1){
        term.hacked=true;run.hackP=0;run.hackTarget=null;run.hacking=false;
        cutTrace(B3_HACK_CUT);
        /* Hack reward (D.L. Dec 18 2026): each successful terminal
           hack rolls once - 1 in 3 for +1 decoy, max 4 held.
           Board 3 only; starting 2/floor and refill rules stand. */
        var earned=Math.random()<1/3&&run.decoys<4;
        if(earned)run.decoys++;
run.msg=earned?'HACKED ✓ TRACE CUT ✓ +1 SCRAMBLER (◉'+run.decoys+')'
                      :'HACKED ✓ TRACE CUT ✓';
        run.hackDoneT=run.t+1.6;
        if(root.XtrixSfx)XtrixSfx.play('hackDone');
      }
    }else if(run.hackP>0){ /* released: progress decays, Board 1 style */
      run.hackP=Math.max(0,run.hackP-dt*E.RULES.workDecay);
      if(!run.hackP||!term||term!==run.hackTarget){run.hackP=0;run.hackTarget=null;}
    }
    run.moving=((mv!==0||my!==0||(run.dashT||0)>0)&&!run.hidden&&!run.hacking);
    run.sprinting=run.moving&&inShift();
    run.dt=dt;
    /* Board 1 stride standard: rate eases walk 10.5 <-> sprint 15,
       phase never resets (was fixed dt*9 for both speeds - the feet
       churned walking and glided sprinting, D.L. Dec 18). */
    var targetRate=run.moving?(run.sprinting?15:10.5):0;
    run.stepRate=(run.stepRate||0)+(targetRate-(run.stepRate||0))*
      Math.min(1,dt*(run.moving?7:11));
    if(run.stepRate>0.01)run.step+=dt*run.stepRate;
    if(run.moving){withEngine(function(S){E.movePlayer(S,mv,run.sprinting,dt,my);});}
    if(runKeys.hide){runKeys.hide=false;toggleHide3();}
    if(runKeys.code){runKeys.code=false;toggleCode3();}
    if(runKeys.throw){runKeys.throw=false;throwDecoy3();}
    /* exits before the Agent moves: reaching the ringing phone
       first is reaching it first (Board 1). It rings only when
       every floor's lines match in order — D.L.'s design, kept. */
    if(run.patched&&run.rings&&!run.hidden&&Math.abs(run.x-run.phoneX)<130){
      stopRun();finishRun(f);return false;
    }
    if(inEnter()&&!term){ /* ENTER works at door/phone, hidden or not */
      if(Math.abs(run.x-run.doorX)<70&&!run.patched){
        var snap={trace:run.trace,clock:run.clock,caught:run.caught,
          decoys:run.decoys,codeCharge:run.codeCharge,terms:run.terms};
        stopRun();start(f,snap);return false;
      }
      if(Math.abs(run.x-run.phoneX)<130){
        /* End exit (v170, D.L. phone test): a patched floor exits
           here — ENTER advances to the next floor still needed, in
           order, on every floor. All matched: the ringing phone
           jacks out. Unpatched: clear feedback, never a silent
           no-op and never a skip. */
        if(run.patched){
          var need=nextFloorNeeded();
          if(need===0){stopRun();finishRun(f);return false;}
          var nf=FLOORS[need-1];
          door(nf,{trace:run.trace,clock:run.clock,caught:run.caught,
            codeCharge:run.codeCharge,
            msg:'✓ FLOOR '+f.id+' LINES CONNECTED — FLOOR '+need+' NEXT'});
          return false;
        }
        if(run.t-(run.endMsgT||-9)>1.2){run.endMsgT=run.t;
          run.msg='☎ SILENT — patch this floor\'s lines first. Maintenance door ▶';
          sfx('deny');}
      }
    }
    /* Trace (Board 1): no decay, no near-people bonus. 0.5/s base,
       +1.7 hacking, +0.9 sprinting; 100 = hunted. */
    var frozen0=!!(devTest()&&devTest().frozen());
    if(!frozen0)updateDrones(dt);
    var onCam=withEngine(function(S){return E.onCamera(S,run.cams,run.t);});
    var onDr=onDrone(run.drones,run.x,run.t,run.hidden);
    run.onCam=onCam;run.onDrone=onDr;
    var frozen=!!(devTest()&&devTest().frozen());
    withEngine(function(S){E.updateTrace(S,dt,
      {working:run.hacking,onCam:onCam||onDr,frozen:frozen});});
    if((onCam||onDr)&&!frozen&&run.t-run.camWarnT>2.6){run.camWarnT=run.t;
      if(!run.droneLock)run.msg=onDr?'⚠ DRONE':'⚠ CAM';sfx('warn');}
    withEngine(function(S){E.updateDecoy(S,dt);});
    if(frozen){ /* the floor holds still; the developer walks it */
      run.npcs.forEach(function(n){n.moving=false;});
      (run.agents||[]).forEach(function(A){A.moving=false;});
    }else{updateNpcs(dt);updateAgent3(dt);}
    return true;
  }
  function door(f,carry){
    stopRun();runKeys={};kb={};runPaused=false;box.innerHTML='';carry=carry||{};
    box.classList.add('b3-running');
    artBg((RUN_ART[f.id]||RUN_ART[1]).key);
    var wrap=el('div','b3-game');
    wrap.innerHTML=
      '<div class="game-hud">'+
        '<div class="hud-top">'+
          '<div class="status" style="color:var(--amber)">B3 · '+RUN_SHORT[f.id]+'</div>'+
          '<button class="btn panic" id="b3PauseBtn" aria-label="Pause">❚❚</button>'+
          '<button class="btn panic" id="b3RestartBtn" aria-label="Restart level">RESTART</button>'+
          '<button class="btn panic" id="b3ExitBtn" aria-label="Exit to floors">EXIT</button>'+
        '</div>'+
        '<p class="b3-objText mono"></p>'+
        '<div class="b3-objList mono" aria-label="Progress"></div>'+
        '<div class="status b3-gameMsg" aria-live="polite"></div>'+
        '<div class="trace-wrap"><div class="val"><span>TRACE</span><span class="b3-tracePct">0%</span></div>'+
        '<div class="tracebar"><i class="b3-traceBar"></i></div></div>'+
        '<div class="key-legend mono" aria-hidden="true">MOVE · SHIFT RUN · HOLD E ENTER/HACK · C CODE VISION · H HIDE · F THROW · R RETRY · ESC PAUSE</div>'+
      '</div>'+
      '<div class="game-wrap b3-wrap">'+
        '<canvas class="b3-run" width="1100" height="420" aria-label="Hotel floor game"></canvas>'+
        '<div class="b3-searchWrap hidden"><span class="b3-searchLabel">…</span><div class="searchbar"><i class="b3-searchBar"></i></div></div>'+
        '<div class="b3-codeWrap" aria-hidden="true"><span>CODE</span><div class="searchbar"><i class="b3-codeBar"></i></div></div>'+
        '<div class="b3-phoneHud op-hud hidden" role="status" aria-label="Operator Luna — tap to dismiss">'+(window.OperatorHud?OperatorHud.html('b3-phoneFrom','b3-phoneBody'):'<div class="b3-phoneFrom">OPERATOR</div><p class="b3-phoneBody"></p>')+'</div>'+
        '<div class="b3-termHud hidden" aria-hidden="true"><div class="term-head">HOTEL.SYS // TERMINAL</div><pre class="b3-termLog"></pre><div class="searchbar"><i class="b3-termBar"></i></div></div>'+
        '<div class="touch-controls">'+
          '<div class="tc-cluster">'+
            '<div id="b3Joy"></div>'+
            '<button id="b3C" class="pill" aria-label="Code vision — see the system">CODE</button>'+
          '</div>'+
          '<div class="tc-cluster tc-actions">'+
            '<button id="b3Spr" class="pill gp gp-run" data-diamond="run" style="grid-area:bottom" aria-label="Run — hold">RUN</button>'+
            '<button id="b3S" class="pill gp gp-search" data-diamond="search" style="grid-area:top" aria-label="Enter or hack — hold at a terminal">ENTER</button>'+
            '<button id="b3H" class="pill gp gp-hide" data-diamond="hide" style="grid-area:left" aria-label="Hide or come out">HIDE</button>'+
            '<button id="b3T" class="pill gp gp-throw upgraded" data-diamond="throw" style="grid-area:right" aria-label="Throw THROW+ trace scrambler — bigger Trace cut, feedback loop traps him 4.5 seconds">THROW+</button>'+
          '</div>'+
        '</div>'+
        '<div class="pause-menu b3-pauseMenu hidden" role="dialog" aria-label="Paused"><div class="pause-box">'+
          '<div class="status">❚❚ PAUSED</div>'+
          '<button class="btn primary" id="b3PauseResume">▶ RESUME</button>'+
          '<button class="btn" type="button" data-padmap>🎮 CONTROLLER</button>'+
          '<button class="btn" id="b3PauseRestart">RESTART</button>'+
          '<button class="btn" id="b3PauseQuit">QUIT TO FLOORS</button>'+
        '</div></div>'+
      '</div>';
    box.appendChild(wrap);
    /* v321: apply saved remap to this board's diamond now, not
       only via MutationObserver — labels/positions live on entry */
    if(root.XtrixButtonMap&&XtrixButtonMap.apply)XtrixButtonMap.apply(wrap);
    var q=function(sel){return wrap.querySelector(sel);};
    var cv=q('.b3-run');
    runUi={obj:q('.b3-objText'),list:q('.b3-objList'),msg:q('.b3-gameMsg'),
      traceBar:q('.b3-traceBar'),tracePct:q('.b3-tracePct'),codeBar:q('.b3-codeBar'),
      search:q('.b3-searchWrap'),searchLabel:q('.b3-searchLabel'),searchBar:q('.b3-searchBar'),
      phone:q('.b3-phoneHud'),phoneFrom:q('.b3-phoneFrom'),phoneBody:q('.b3-phoneBody'),
      term:q('.b3-termHud'),termLog:q('.b3-termLog'),termBar:q('.b3-termBar'),
      pause:q('.b3-pauseMenu'),enter:q('#b3S'),hide:q('#b3H'),code:q('#b3C')};
    /* Level 1 input, mirrored from js/controls.js: pointer capture per
       finger, a hold survives another finger lifting, taps fire on
       pointerdown and swallow only the click right after it. */
    var holdPointers={};
    function bindHold(id,prop){
      var b=q('#'+id);if(!b)return;
      function on(e){e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(err){}
        (holdPointers[prop]||(holdPointers[prop]={}))[e.pointerId]=true;
        runKeys[prop]=true;b.classList.add('held');}
      function off(e){var m=holdPointers[prop];if(m&&e&&e.pointerId!=null)delete m[e.pointerId];
        if(m&&Object.keys(m).length)return;
        runKeys[prop]=false;b.classList.remove('held');}
      b.addEventListener('pointerdown',on);
      b.addEventListener('pointerup',off);
      b.addEventListener('pointercancel',off);
      b.addEventListener('lostpointercapture',off);
    }
    function bindTap(id,prop){
      var b=q('#'+id);if(!b)return;var lastDown=0;
      b.addEventListener('pointerdown',function(e){e.preventDefault();lastDown=Date.now();runKeys[prop]=true;});
      b.addEventListener('click',function(){if(Date.now()-lastDown<600)return;runKeys[prop]=true;});
    }
    if(root.XtrixMove){var jz=q('#b3Joy');if(jz)root.__b3Joy=XtrixMove.attach(jz,{
      onVector:function(x,y){runKeys.jx=x;runKeys.jy=0;},
      onDash:function(x,y){if(x&&run&&!run.hidden)withEngine(function(S){E.dashPlayer(S,x,0);});}});}
    bindHold('b3Spr','shift');bindHold('b3S','enter');
    bindTap('b3H','hide');bindTap('b3T','throw');bindTap('b3C','code');
    /* The button tells the truth about the chosen capability. */
    var tb=q('#b3T');
    if(tb){var up=throwUpgraded3();
      tb.textContent=up?'THROW+':'THROW';tb.classList.toggle('upgraded',up);
      tb.setAttribute('aria-label',up?'Throw THROW+ trace scrambler — feedback loop 4.5 seconds':'Throw trace scrambler — cuts Trace, breaks his lock');}
    runUi.phone.addEventListener('pointerdown',function(e){
      e.preventDefault();if(window.XtrixOpVoice)XtrixOpVoice.stop();if(run)run.phoneOff=run.phoneKey;runUi.phone.classList.add('hidden');});
    q('#b3ExitBtn').addEventListener('click',hub);
    q('#b3RestartBtn').addEventListener('click',function(){door(f);});
    q('#b3PauseBtn').addEventListener('click',function(){setRunPaused(!runPaused);});
    q('#b3PauseResume').addEventListener('click',function(){setRunPaused(false);});
    q('#b3PauseRestart').addEventListener('click',function(){door(f);});
    q('#b3PauseQuit').addEventListener('click',hub);
    var lay=b3Layout(f.id),props=b3Props(f.id);
    run={floor:f,x:carry.x!=null?carry.x:120,world:lay.world,doorX:lay.doorX,phoneX:lay.phoneX,grateKind:lay.grate,grates:props.grates,grateAnim:null,
      patched:!!carry.patched||linesDone().indexOf(f.id)>=0,
      rings:!!carry.rings||nextFloorNeeded()===0,face:1,step:0,
      trace:carry.trace||0,hunted:(carry.trace||0)>=100,hidden:false,
      codeOn:false,codeCharge:carry.codeCharge!=null?carry.codeCharge:E.RULES.codeMax,
      decoys:carry.decoys!=null?carry.decoys:E.RULES.decoysPerFloor,decoy:null,proj:null,
      caught:carry.caught||0,caughtT:-1,clock:carry.clock||0,t:0,
      moving:false,sprinting:false,hacking:false,msg:carry.msg||'',
      terms:carry.terms||props.terms,cams:props.cams,drones:props.drones,
      hackP:0,hackTarget:null,camWarnT:-9,dash:0,cooldown:0,sprintT:0,npcs:[],agent:null,agents:[]};
    spawnHotel(run.x);
    var gen=++runGen;
    drawRun(cv);
    var last=performance.now();
    function loop(now){
      if(!run||gen!==runGen)return; /* a stopped/replaced run never revives */
      if(runPaused||(window.XtrixGamepad&&XtrixGamepad.isOpen&&XtrixGamepad.isOpen())||(window.XtrixCapabilityHud&&XtrixCapabilityHud.isOpen())){last=now;runRAF=requestAnimationFrame(loop);return;}
      var dt=Math.min(0.05,(now-last)/1000);last=now;
      if(!updateRun(dt))return; /* handed over: its own loop/screen owns the frame */
      if(!run||gen!==runGen)return;
      drawRun(cv);
      runRAF=requestAnimationFrame(loop);
    }
    runRAF=requestAnimationFrame(loop);
  }
  function setRunPaused(v){
    runPaused=!!v;runKeys={};kb={};
    if(runUi&&runUi.pause)runUi.pause.classList.toggle('hidden',!runPaused);
  }
  function stopRun(){run=null;runGen++;runPaused=false;if(runRAF)cancelAnimationFrame(runRAF);runRAF=null;}
  /* Paint Level 1's HUD from Board 3 state. Words and bars only. */
  function paintRunUi(){
    if(!run||!runUi)return;
    var u=runUi,term=(run.hidden||Math.abs(run.x-run.phoneX)<130)?null:nearTerm(run);
    u.obj.textContent=!run.patched?'◎ MAINTENANCE DOOR ▶':
      run.rings?'☎ PHONE ▶▶':'✓ LINES · EXIT ▶ FLOOR '+nextFloorNeeded();
    u.list.textContent=(run.patched?'▣ ':'▢ ')+'⚡'+
      run.terms.filter(function(t){return t.hacked;}).length+'/'+run.terms.length+' ◉'+run.decoys+
      ' ⏱'+Math.floor(run.clock/60)+':'+('0'+Math.floor(run.clock%60)).slice(-2);
    u.msg.textContent=run.msg||'';
    u.traceBar.style.width=run.trace+'%';
    u.tracePct.textContent=Math.floor(run.trace)+'%'+(run.hunted?' ⚠':(run.droneLock?' DRONE LOCK':(run.onDrone?' DRONE':(run.onCam?' CAM':''))));
    u.codeBar.style.width=run.codeCharge+'%';
    u.enter.textContent=term?'HACK':'ENTER';
    u.enter.classList.toggle('ready',!!(!run.hidden&&(term||
      (!run.patched&&Math.abs(run.x-run.doorX)<70)||
      (Math.abs(run.x-run.phoneX)<130))));
    u.hide.classList.toggle('ready',!!nearestGrate()&&!run.hidden);
    u.code.classList.toggle('held',run.codeOn);
    var hacking=run.hackP>0,done=run.hackDoneT&&run.t<run.hackDoneT;
    u.search.classList.toggle('hidden',!hacking);
    if(hacking){u.searchLabel.textContent='HACKING…';
      u.searchBar.style.width=Math.min(100,run.hackP*100)+'%';}
    u.term.classList.toggle('hidden',!(hacking||done));
    if(hacking||done){
      var steps=['> handshake HOTEL.SYS … ok','> spoofing staff badge … ok',
        '> trace route found: '+Math.floor(run.trace)+'%','> burning route …','> writing false signal …'];
      var n=done?steps.length:Math.max(1,Math.ceil(run.hackP*steps.length));
      u.termLog.textContent=steps.slice(0,n).join('\n')+
        (done?'\n> ACCESS ✓  TRACE '+Math.floor(run.trace)+'%':'');
      u.termBar.style.width=Math.min(100,(done?1:run.hackP)*100)+'%';
    }
    var key=!run.patched?'start':run.rings?'ring':'patched';
    run.phoneKey=key;
    /* v277: ringing phone is immediate info - Operator text on
       capability phone once, not the normal Operator HUD. */
    if(key==='ring'&&run.phoneTextKey!==key){
      run.phoneTextKey=key;run.phoneOff=key;
      if(window.XtrixCapabilityHud&&XtrixCapabilityHud.text)
        XtrixCapabilityHud.text("There it is. Phone. Go — don't stop to celebrate yet.");
    }
    if(run.phoneOff===key)u.phone.classList.add('hidden');
    else{
      u.phoneFrom.textContent='OPERATOR · TRACE '+Math.floor(run.trace)+'%';
      /* Operator two-signals statement, rewritten whole (D.L.
         Dec 19): story from Act 3 start through the roof, no
         level hints. Old b3start voice clips say the old words,
         so start lines are text-card only until re-recorded. */
      u.phoneBody.textContent=key==='start'?
        (run.floor.id===1?"Bad news: two of them in this hotel. Good news: you've got me. Move.":run.floor.id===4?"Enforcers and drones up here. A drone lock follows you — run, hide, or scramble it.":"Next floor. Lines are humming wrong up here — maintenance room's where we fix that."):
        key==='ring'?"There it is. Phone. Go — don't stop to celebrate yet.":
        "That's one. Hear that? Getting closer.";
      if(u.phone.classList.contains('hidden')&&window.OperatorHud)OperatorHud.pulse(u.phone);
      u.phone.classList.remove('hidden'); /* v256: Board 3 text-only, no voice */
    }
  }

  /* CODE VISION - identical to Board 1 (D.L. Dec 18: "not the same
     as board 1... how it should be on every board that uses it").
     Same field: black, glyph rain (same glyphs/speed/alpha/hash),
     ground line, diamond nodes with stems/rings/labels, camera
     cones. The hotel art and props do NOT show through - Board 1
     replaces the world, so Board 3 does too. Timing/reveal numbers
     were already the shared engine's (100 charge, 25/s drain,
     8/s recharge, 25 to start, +1.5 Trace/s). Grates stay
     unmarked by design (detection work, as before); both hosts
     burn red, ordinary people green, Runner cyan, Agent red. */
  function b3ph(a,b){var x=Math.sin(a*127.1+b*311.7)*43758.5453;
    return x-Math.floor(x);}
  var B3_CODE_GLYPHS='01アイウエオカキクケコサシスセソZ*+=<>';
  var tintCache={};
  function tintedImg(key,img,color){
    if(tintCache[key])return tintCache[key];
    var c=doc.createElement('canvas');
    c.width=img.naturalWidth;c.height=img.naturalHeight;
    var x=c.getContext('2d');x.drawImage(img,0,0);
    x.globalCompositeOperation='source-in';x.fillStyle=color;
    x.fillRect(0,0,c.width,c.height);tintCache[key]=c;return c;}
  function drawCodeField3(g,W,H,cam,ground){
    var t=run.t;
    g.fillStyle='#000402';g.fillRect(0,0,W,H);
    g.font='13px monospace';g.textAlign='center';
    var cols=Math.ceil(W/26)+1,rows=Math.ceil(H/22)+1;
    for(var c=0;c<cols;c++){
      var wx=c+Math.floor(cam/26),speed=30+b3ph(wx,7)*70;
      for(var r=0;r<rows;r++){
        var y=((r*22+t*speed)%(H+22))-11;
        var a=.08+.30*b3ph(wx,r+Math.floor(t*2));
        g.fillStyle='rgba(70,255,122,'+a+')';
        g.fillText(B3_CODE_GLYPHS[Math.floor(b3ph(wx*3,r*7+Math.floor(t*3))*B3_CODE_GLYPHS.length)%B3_CODE_GLYPHS.length],c*26-(cam%26)+10,y);
      }
    }
    g.strokeStyle='rgba(70,255,122,.65)';g.lineWidth=1;
    g.beginPath();g.moveTo(0,ground);g.lineTo(W,ground);g.stroke();
    function node(x,y,col,label,ring){
      var sx=x-cam;if(sx<-60||sx>W+60)return;
      g.strokeStyle=col;g.fillStyle=col;
      if(ring){g.beginPath();g.arc(sx,y,15+3*Math.sin(t*5),0,7);g.stroke();}
      g.save();g.translate(sx,y);g.rotate(Math.PI/4);g.fillRect(-5,-5,10,10);g.restore();
      g.beginPath();g.moveTo(sx,y+8);g.lineTo(sx,ground);g.stroke();
      g.font='9px monospace';g.fillText(label,sx,y-22);g.font='13px monospace';
    }
    run.terms.forEach(function(tm){node(tm.x,ground-78,
      tm.hacked?'rgba(120,150,130,.5)':'#37e0ff',
      tm.hacked?'BURNED':'TERMINAL',!tm.hacked);});
    run.cams.forEach(function(c2){
      var ctr=camCentre(c2,t);
      g.fillStyle='rgba(255,59,48,.10)';
      g.beginPath();g.moveTo(c2.x-cam,B3_CAM.lensY);g.lineTo(ctr-cam-B3_CAM.half,ground);
      g.lineTo(ctr-cam+B3_CAM.half,ground);g.closePath();g.fill();
      node(c2.x,B3_CAM.lensY,'#ff3b30','CAM');});
    (run.drones||[]).forEach(function(d){
      var dx2=droneX(d,t);
      g.fillStyle='rgba(255,59,48,.10)';
      g.beginPath();g.moveTo(dx2-cam,B3_DRONE.cy+16);g.lineTo(dx2-cam-72,ground);
      g.lineTo(dx2-cam+72,ground);g.closePath();g.fill();
      node(dx2,B3_DRONE.cy,'#ff3b30',d.mode==='lock'?'DRONE LOCK':'DRONE',true);});
    node(run.doorX,ground-124,run.patched?'#46ff7a':'rgba(255,179,64,.7)',
      'MAINTENANCE',!run.patched);
    node(run.phoneX,ground-94,'#ffb340',
      run.rings?'EXIT ☎':'ESCAPE ☎',true);
  }
  function drawRun(cv){
    /* v200: one bad sprite/frame must never blank the hotel. */
    try{drawRunFrame(cv);}catch(err){
      try{var g2=cv.getContext('2d');
        g2.fillStyle='#03150d';g2.fillRect(0,0,cv.width,cv.height);
        g2.fillStyle='#46ff7a';g2.font='700 20px monospace';
        g2.textAlign='center';
        g2.fillText('SIGNAL RECOVERING…',cv.width/2,cv.height/2);
      }catch(e){}
      if(root.console&&console.warn)console.warn('board3 render',err);
    }
  }
  function drawRunFrame(cv){
    var g=cv.getContext('2d'),W=cv.width,H=cv.height;
    var cam=Math.max(0,Math.min(run.world-W,run.x-W/2));
    g.clearRect(0,0,W,H);
    var grad=g.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,'#06231a');grad.addColorStop(.75,'#03150d');grad.addColorStop(1,'#010805');
    g.fillStyle=grad;g.fillRect(0,0,W,H);
    if(run.codeOn)drawCodeField3(g,W,H,cam,H-90);
    else{
    /* Cinematic side-on floor painting, mirrored tiles (no seams),
       scrolling 1:1 with the camera. Flat corridor stays as the
       fallback until the embedded WebP decodes. */
    var ra=RUN_ART[run.floor.id]||RUN_ART[1],bg=b3Img(ra.key);
    var reduced=!!(root.matchMedia&&
      root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if(bg){
      /* Parallax (D.L. approved, Cliff plan): each floor painting
         splits at its natural breaks — ceiling/chandeliers far
         0.32, window wall/wainscot mid 0.70, floor exact 1.0 with
         the Runner's feet — mirrored tiles, feathered seams, no
         fake whole-background slide. Reduced motion: all 1.0. */
      var bh=470,bw=bh*bg.naturalWidth/bg.naturalHeight;
      [[0,.15,.32],[.15,.80,.70],[.80,1,1]].forEach(function(band){
        var f=reduced?1:band[2],off=cam*f;
        var sy=band[0]*bg.naturalHeight,
            sh=(band[1]-band[0])*bg.naturalHeight;
        var dy=ra.y+band[0]*bh,dh=(band[1]-band[0])*bh;
        var first=Math.floor(off/bw)-1;
        for(var ti=first;ti*bw-off<W+bw;ti++){
          var tx=ti*bw-off;
          if(Math.abs(ti%2)===1){g.save();g.translate(tx+bw,0);
            g.scale(-1,1);
            g.drawImage(bg,0,sy,bg.naturalWidth,sh,0,dy,bw,dh);
            g.restore();}
          else g.drawImage(bg,0,sy,bg.naturalWidth,sh,tx,dy,bw,dh);
        }
      });
      [.15,.80].forEach(function(seam){
        var sy2=ra.y+seam*bh,gr=g.createLinearGradient(0,sy2-6,0,sy2+6);
        gr.addColorStop(0,'rgba(1,8,5,0)');
        gr.addColorStop(.5,'rgba(1,8,5,.34)');
        gr.addColorStop(1,'rgba(1,8,5,0)');
        g.fillStyle=gr;g.fillRect(0,sy2-6,W,12);
      });
      /* top/bottom cinematic falloff (v241: no contact shadows) */
      var fg=g.createLinearGradient(0,0,0,H);
      fg.addColorStop(0,'rgba(0,3,2,.55)');fg.addColorStop(.22,'rgba(0,3,2,0)');
      fg.addColorStop(.8,'rgba(0,3,2,0)');fg.addColorStop(1,'rgba(0,3,2,.62)');
      g.fillStyle=fg;g.fillRect(0,0,W,H);
      g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,H-90,W,3);
    }else{
      /* hotel corridor fallback: columns/doors/sconces are the
         mid layer (0.70); carpet below stays exact 1.0 */
      for(var wx=80;wx<run.world;wx+=260){
        var sx=wx-(reduced?cam:cam*.70);
        if(sx<-160||sx>W+160)continue;
        g.fillStyle='rgba(20,70,45,.85)';g.fillRect(sx,60,26,H-150);
        g.fillStyle='rgba(255,200,110,.9)';
        g.beginPath();g.arc(sx+13,110,7,0,7);g.fill();
        var lg=g.createRadialGradient(sx+13,110,4,sx+13,110,120);
        lg.addColorStop(0,'rgba(255,190,90,.28)');lg.addColorStop(1,'rgba(255,190,90,0)');
        g.fillStyle=lg;g.fillRect(sx-110,0,246,260);
        g.fillStyle='rgba(8,34,22,.95)';g.fillRect(sx+70,150,84,H-240);
        g.strokeStyle='rgba(255,200,110,.35)';g.strokeRect(sx+70,150,84,H-240);
        g.fillStyle='rgba(255,220,150,.8)';g.fillRect(sx+140,265,5,5);
      }
      /* carpet + floor */
      g.fillStyle='#0a2e1c';g.fillRect(0,H-90,W,90);
      g.fillStyle='rgba(180,40,60,.55)';g.fillRect(0,H-90,W,10);
      g.fillStyle='rgba(255,210,130,.5)';
      for(var fx=-(cam%90);fx<W;fx+=90)g.fillRect(fx,H-46,44,3);
    }
    /* Unmarked floor grates: no marker, glow or label, and CODE
       VISION below deliberately does not node them. Detection work. */
    run.grates.forEach(function(h){
      var hx=h.x-cam;if(hx<-90||hx>W+90)return;
      var open=!!(run.grateAnim&&run.grateAnim.x===h.x);
      var art=root.XTRIX_BOARD3_GRATES,key=run.grateKind+(open?'-open':'');
      var im=cachedImg('grate:'+key,art&&art[key]);
      if(im){g.save();g.globalAlpha=.9;g.drawImage(im,hx-60,H-104,120,30);g.restore();}
      else{g.fillStyle='rgba(8,12,10,.95)';g.beginPath();
        g.moveTo(hx-46,H-100);g.lineTo(hx+46,H-100);g.lineTo(hx+58,H-76);g.lineTo(hx-58,H-76);g.closePath();g.fill();
        g.strokeStyle='rgba(170,140,90,.65)';g.stroke();
        if(!open){g.strokeStyle='rgba(90,105,95,.8)';
          for(var bi=-4;bi<=4;bi++){g.beginPath();g.moveTo(hx+bi*10,H-100);g.lineTo(hx+bi*13,H-76);g.stroke();}}}
    });
    /* Level 1 terminals + cameras, sprite with code fallback */
    run.terms.forEach(function(tm){
      var tx=tm.x-cam;if(tx<-90||tx>W+90)return;
      if(!drawServer(g,tm.hacked?'hacked':(run.hackTarget===tm&&run.hackP>0?'core':'normal'),tx,H-86,192)){
        g.fillStyle='#2c352e';g.fillRect(tx-26,H-140,52,7);g.fillRect(tx-4,H-133,8,43);
        g.fillStyle='#0d1710';g.fillRect(tx-22,H-192,44,48);
        g.strokeStyle=tm.hacked?'#3a4a3e':'#46ff7a';g.lineWidth=2;g.strokeRect(tx-22,H-192,44,48);
        g.fillStyle=tm.hacked?'#3f5a46':'#46ff7a';
        if(tm.hacked){g.font='10px monospace';g.textAlign='center';g.fillText('HACKED',tx,H-164);}
        else{g.fillRect(tx-15,H-184,30,4);g.fillRect(tx-15,H-174,20,4);g.fillRect(tx-15,H-164,25,4);}
      }
      if(!tm.hacked){g.fillStyle='rgba(157,184,163,.9)';g.font='12px monospace';
        g.textAlign='center';g.fillText('\u26a1',tx,H-290) /* v238 marker tied above terminal top */;}
    });
    run.cams.forEach(function(c){
      var cx=c.x-cam;if(cx<-260||cx>W+260)return;
      var ctr=camCentre(c,run.t)-cam;
      var hotC=Math.abs(run.x-(ctr+cam))<B3_CAM.half&&!run.hidden;
      g.fillStyle=hotC?'rgba(255,59,48,.16)':'rgba(255,80,50,.07)';
      g.beginPath();g.moveTo(cx,B3_CAM.lensY);g.lineTo(ctr-B3_CAM.half,H-90);g.lineTo(ctr+B3_CAM.half,H-90);
      g.closePath();g.fill();
      /* ceiling mount stem so the unit hangs from the layout's
         ceiling line instead of floating on the wall */
      g.fillStyle='rgba(20,28,24,.92)';g.fillRect(cx-9,0,18,5);
      g.fillRect(cx-2,0,4,B3_CAM.top+4);
      if(!drawProp(g,'cameraCeiling',cx,B3_CAM.bottom,B3_CAM.h,B3_CAM.maxW)){
        g.fillStyle='#22282a';g.fillRect(cx-11,B3_CAM.top+8,22,13);}
      g.fillStyle=(Math.floor(run.t*2)%2)?'#ff3b30':'#7a1d16';
      g.beginPath();g.arc(cx,B3_CAM.lensY,3,0,7);g.fill();
    });
    /* Roof drone detectors: sprite patrols with its cone, hover
       bob + tilt into travel, red eye leading. Cone brightens
       while it has you. Code-drawn fallback if art is missing. */
    (run.drones||[]).forEach(function(d,i){
      var wx=droneX(d,run.t),dx3=wx-cam;
      if(dx3<-280||dx3>W+280)return;
      var dir=droneDir(d,run.t);
      var bobY=Math.sin(run.t*2.1+d.ph*2)*5,cy=B3_DRONE.cy+bobY;
      var hot=(d.mode==='lock')||(run.onDrone&&Math.abs(run.x-wx)<72);
      g.fillStyle=hot?'rgba(255,59,48,.20)':'rgba(255,80,50,.08)';
      g.beginPath();g.moveTo(dx3,cy+16);g.lineTo(dx3-72,H-90);
      g.lineTo(dx3+72,H-90);g.closePath();g.fill();
      var dim=propImg('droneDetector');
      if(dim){var dw=B3_DRONE.w,dh=dw*dim.naturalHeight/dim.naturalWidth;
        g.save();g.translate(dx3,cy);g.rotate(dir*0.045);g.scale(dir,1);
        g.drawImage(dim,-dw/2,-dh/2,dw,dh);g.restore();}
      else{g.save();g.translate(dx3,cy);g.scale(dir,1);
        g.fillStyle='#232a2e';g.beginPath();
        g.ellipse(0,0,42,15,0,0,7);g.fill();
        g.strokeStyle='rgba(180,200,205,.7)';g.lineWidth=3;
        g.beginPath();g.moveTo(-58,-12);g.lineTo(-18,-12);
        g.moveTo(18,-12);g.lineTo(58,-12);g.stroke();
        g.fillStyle='#ff3b30';g.beginPath();g.arc(30,4,7,0,7);g.fill();
        g.restore();}
      g.fillStyle=(Math.floor(run.t*2+i)%2)?'#ff3b30':'#7a1d16';
      g.beginPath();g.arc(dx3,cy-24,3.5,0,7);g.fill();
      g.fillStyle='rgba(255,120,100,.85)';g.font='10px monospace';
      g.textAlign='center';g.fillText(d.mode==='lock'?'DRONE LOCK '+Math.ceil(d.lockT):'DRONE',dx3,cy-34);
    });
    /* maintenance door (the switchboard objective, not a hide):
       D.L.-approved walnut/brass hotel service door (v169), hotel
       scale beside the NPCs, bottom grounded at the floor line.
       No orange box or floating label; the brass plaque, teal seam
       and the HUD/prompt carry the objective read. */
    var dx=run.doorX-cam;
    var doorImg=cachedImg('b3:maintDoor',root.XTRIX_BOARD3_DOOR);
    var doorH=200,doorW=96 /* v238 1.18x human ~170 */,doorY=H-90-doorH;
    g.save(); /* v241: no door shadow/glow */
    if(doorImg)g.drawImage(doorImg,dx-doorW/2,doorY,doorW,doorH);
    else{ /* code-drawn walnut fallback while/if art is unavailable */
      g.fillStyle='#2a1a10';g.fillRect(dx-46,doorY+8,92,doorH-8);
      g.strokeStyle='#4a2f1a';g.lineWidth=3;g.strokeRect(dx-46,doorY+8,92,doorH-8);
      g.strokeStyle='#3a2413';g.lineWidth=2;
      g.strokeRect(dx-34,doorY+34,28,110);g.strokeRect(dx+6,doorY+34,28,110);
      g.strokeRect(dx-34,doorY+158,28,38);g.strokeRect(dx+6,doorY+158,28,38);
      g.fillStyle='#8a6a34';g.fillRect(dx-40,H-112,80,16);
      g.fillRect(dx-26,doorY+84,52,11);
      g.beginPath();g.arc(dx+34,doorY+140,5,0,7);g.fill();}
    g.restore();
    if(run.patched){g.fillStyle='#46ff7a';g.font='700 17px monospace';
      g.textAlign='center';g.fillText('✓',dx,doorY+78);}
    /* escape phone */
    var px=run.phoneX-cam;
    g.fillStyle=run.patched?'#46ff7a':'rgba(180,220,195,.85)';
    g.font='700 15px monospace';
    g.fillStyle='rgba(0,5,3,.78)';g.fillRect(px-52,132,104,24);
    g.fillStyle=run.patched?'#46ff7a':'rgba(180,220,195,.9)';
    g.fillText(run.patched?(run.rings?'☎ ESCAPE':'☎ EXIT'):'☎ SILENT',px,149);
    var propKey=run.patched&&run.rings?'phoneRinging':(run.patched?'phoneEscapeOn':'phoneEscapeOff');
    var prop=root.XtrixPropSprites&&root.XtrixPropSprites[propKey];
    var phoneImg=cachedImg('prop:'+propKey,prop&&prop.src);
    if(phoneImg){var ph=168,pw=ph*phoneImg.naturalWidth/phoneImg.naturalHeight;
      g.save();
      g.drawImage(phoneImg,px-pw/2,H-90-ph,pw,ph);g.restore();}
    else g.fillRect(px-16,170,32,120);
    if(run.patched&&run.rings){
      var pulse=8+Math.sin(performance.now()/160)*5;
      g.strokeStyle='rgba(70,255,122,.8)';g.lineWidth=2;
      g.beginPath();g.arc(px,190,pulse+14,0,7);g.stroke();
    }
    } /* end hotel art/props - CODE replaces the world, Board 1 style */
    /* runner — hidden in a grate: no body once it closes; the
       0.35s enter/exit sinks or raises the body clipped at the floor */
    var rx=run.x-cam,ry=H-90+((run.laneY==null?13:run.laneY)-13),bob=Math.abs(Math.sin(run.step))*5;
    var grateSink=0;
    if(run.grateAnim){var gp=Math.min(1,run.grateAnim.t/0.35);
      grateSink=(run.grateAnim.kind==='enter'?gp:1-gp)*195;}
    if(!run.hidden||run.grateAnim){
    g.save();g.beginPath();g.rect(0,0,W,ry+8);g.clip();g.translate(0,grateSink);
    var rid=root.XtrixCharacters&&XtrixCharacters.runnerId?XtrixCharacters.runnerId():'runnerM';
    var moving=run.moving;
    /* Shared Runner pose/animation standard (js/runner-anim.js) */
    if(!run.anim&&root.XtrixRunnerAnim)run.anim=XtrixRunnerAnim.create();
    var pose=run.anim?run.anim.update({caught:run.caughtT>=0,hidden:run.hidden,
      hacking:run.hacking,sprinting:run.sprinting,moving:moving},run.dt||1/60):
      (run.caughtT>=0?'caught':moving?'walk':'idle');
    var off=run.anim?run.anim.offsets(run.step):{bob:bob,sway:0,rot:0,scaleY:1};
    /* v189 real cycle frame walk/run, phase = run.step (ground
       speed); old pose fallback while art loads/fails. */
    var mf=(pose==='walk'||pose==='run')&&root.XtrixMotion?
      root.XtrixMotion.frame(rid,pose,run.step):null;
    var spr=mf||(root.XtrixRunnerSprites&&root.XtrixRunnerSprites[rid]&&
      root.XtrixRunnerSprites[rid][pose]);
    var sprKey=mf?('motion:'+mf._key):('runner:'+rid+':'+pose);
    var sprImg=spr&&cachedImg(sprKey,spr.src);
    if(mf&&!sprImg){spr=root.XtrixRunnerSprites&&root.XtrixRunnerSprites[rid]&&
      root.XtrixRunnerSprites[rid][pose];sprKey='runner:'+rid+':'+pose;
      sprImg=spr&&cachedImg(sprKey,spr.src);mf=null;}
    if(sprImg){
      var sc=.82;g.save();g.translate(rx+(mf?off.sway*0.2:off.sway),ry-(mf?off.bob*0.2:off.bob));
      g.rotate(off.rot*run.face);g.scale(run.face,mf?1:off.scaleY);
      g.shadowColor='rgba(70,255,170,.45)';g.shadowBlur=14;
      g.drawImage(run.codeOn?tintedImg(sprKey,sprImg,'rgba(55,224,255,.88)'):sprImg,-spr.ax*sc,-spr.ay*sc,
        sprImg.naturalWidth*sc,sprImg.naturalHeight*sc);g.restore();
    }else{
      g.save();g.translate(rx,ry-bob);g.scale(run.face,1);
      g.fillStyle='#0d0d12'; /* long coat */
      g.beginPath();g.moveTo(-13,-108);g.lineTo(13,-108);g.lineTo(20,-8);g.lineTo(-20,-8);g.closePath();g.fill();
      g.fillStyle='#c1272d';g.fillRect(8,-104,5,88); /* red lining */
      g.fillStyle='#5b3a29';g.beginPath();g.arc(0,-122,13,0,7);g.fill(); /* head */
      g.fillStyle='#111';g.fillRect(-13,-138,26,10); /* hair */
      g.strokeStyle='#0d0d12';g.lineWidth=8;g.lineCap='round';
      var sw=Math.sin(run.step)*16;
      g.beginPath();g.moveTo(0,-96);g.lineTo(sw,-58);g.stroke();
      g.beginPath();g.moveTo(0,-96);g.lineTo(-sw,-58);g.stroke();
      g.beginPath();g.moveTo(-6,-10);g.lineTo(sw*.8,0);g.stroke();
      g.beginPath();g.moveTo(6,-10);g.lineTo(-sw*.8,0);g.stroke();
      g.restore();
    }
    g.restore();
    }
    /* NPCs + Agent */
    run.npcs.forEach(function(n){
      if(n.host&&(run.agents||[]).some(function(A){
        return A.host===n&&(A.transformed||A.state==='glitch');}))return;
      var nx=n.x-cam;if(nx<-80||nx>W+80)return;
      /* D.L.'s hotel people at honest scale, each person their own
         sprite (n.art) at that sprite's own crown-to-sole height,
         soles on y330 beside the ~187px Runner, walk bob and mirror
         as Board 1. CODE: green ordinary / red-white host silhouette,
         labels and reveal unchanged - the label is the role only, so
         five guests never read as numbered suspects. Missing or
         loading art still falls back flat. */
      var spr=root.XtrixNpcSprites&&root.XtrixNpcSprites[n.art];
      /* v307: same ground line as player both lanes; depth = 95% scale/0.78 alpha only, no lane feet offset (was back -26, front 0). yOff scatter/separation preserved (Lock #1). */
      var laneBase=13;
      var hotelArt=[n.art,((n.h||(spr&&spr.h)||180)*(n.lane===0?0.95:1))];
      /* Walking (D.L. Dec 18 glitch): cycle frames were picked by
         wall clock, so every person stepped in sync and the frame
         fought the stride bob. Lock the frame to this person's own
         phase; bob/alpha are Board 1's (-2, 0.92). */
      if(root.XtrixCycles)root.XtrixCycles.phase=
        n.moving===false?null:(n.phase||0);
      var painted=root.XtrixNpc&&
        XtrixNpc.draw(g,hotelArt[0],n.moving===false?'idle':'walk',nx,H-90+laneBase-13+(n.yOff||0),n.dir,hotelArt[1],n.lane===0?0.78:0.92,
          run.codeOn?(n.host?'host':'green'):null,
          n.moving?-Math.abs(Math.sin(n.phase||0))*2:0);
      if(root.XtrixCycles)root.XtrixCycles.phase=null;
      if(!painted){
        g.save();g.translate(nx,H-90+laneBase-13+(n.yOff||0));g.scale(n.dir*1.44*(n.lane===0?0.95:1),1.44*(n.lane===0?0.95:1)); /* fallback at max NPC height */
        g.fillStyle=n.role==='HOUSEKEEPING'?'#274b63':n.role==='MAINTENANCE'?'#39424a':n.role==='CONCIERGE'?'#5b2333':n.role==='ENFORCER'?'#1c2126':'#333a45';
        g.beginPath();g.moveTo(-11,-100);g.lineTo(11,-100);g.lineTo(16,-6);g.lineTo(-16,-6);g.closePath();g.fill();
        g.fillStyle='#c9a07a';g.beginPath();g.arc(0,-114,11,0,7);g.fill();
        g.fillStyle='#1a1a1a';g.fillRect(-11,-128,22,8);
        g.restore();
      }
      /* label declutter (v140): role labels hide when a neighbour is
         close enough to overlap; CODE/HOST always draw (host tell
         readability preserved). */
      var crowded=run.npcs.some(function(m){return m!==n&&Math.abs(m.x-n.x)<64;});
      if(run.codeOn||!crowded){
        g.fillStyle=run.codeOn?(n.host?'#ff5c5c':'#37e0ff'):'rgba(214,255,224,.75)';
        g.font='11px monospace';g.textAlign='center';
        g.fillText(run.codeOn?(n.host?'HOST':'CODE') : n.role,nx,(painted?ry-hotelArt[1]-10:ry-140)+(n.yOff||0));}
    });
    (run.agents||[]).forEach(function(agent){
    if(agent.transformed||agent.state==='glitch'){
      var ax=agent.x-cam,aSt=agent.state;
      var aKey=run.caughtT>=0?'grab':aSt==='glitch'?'transform':
        !agent.moving?'idle':aSt==='chase'?'chase':'walk'; /* Board 1 poses */
      var aMf=aKey==='chase'&&root.XtrixMotion?
        root.XtrixMotion.frame('agent','chase',agent.phase||0):null;
      var aSpr=aMf||(root.XtrixAgentSprites&&root.XtrixAgentSprites[aKey]);
      var aImgKey=aMf?('motion:'+aMf._key):('agent:'+aKey);
      var aImg=aSpr&&cachedImg(aImgKey,aSpr.src);
      if(aMf&&!aImg){aSpr=root.XtrixAgentSprites&&root.XtrixAgentSprites[aKey];
        aImgKey='agent:'+aKey;aImg=aSpr&&cachedImg(aImgKey,aSpr.src);}
      /* Level 1 glitch effect around the Agent */
      if(aSt==='glitch'||Math.random()<0.35){
        for(var gi=0;gi<5;gi++){
          g.fillStyle='rgba('+(Math.random()<0.5?'70,255,122':'255,60,60')+','+(0.12+Math.random()*0.25)+')';
          g.fillRect(ax-46+Math.random()*30,ry-190+Math.random()*180,60+Math.random()*50,3);
        }
      }
      if(aImg){
        var asc=0.78;
        g.save();g.translate(ax,H-90) /* v307 Agent feet on player ground line */;g.scale(agent.dir<0?-1:1,1) /* facing = movement, not the player */;
        g.shadowColor='rgba(255,60,60,.75)';g.shadowBlur=18;
        g.drawImage(run.codeOn?tintedImg(aImgKey,aImg,'rgba(255,70,50,.92)'):aImg,-aSpr.ax*asc,-aSpr.ay*asc,
          aImg.naturalWidth*asc,aImg.naturalHeight*asc);
        g.restore();
      }else{
        g.save();g.translate(ax,H-90) /* v307 Agent feet on player ground line */;g.scale(agent.dir<0?-1:1,1) /* facing = movement, not the player */;
        g.shadowColor='rgba(255,60,60,.8)';g.shadowBlur=18;
        g.fillStyle='#050507';
        g.beginPath();g.moveTo(-14,-112);g.lineTo(14,-112);g.lineTo(20,-6);g.lineTo(-20,-6);g.closePath();g.fill();
        g.fillStyle='#e8e0d0';g.beginPath();g.arc(0,-126,12,0,7);g.fill();
        g.fillStyle='#000';g.fillRect(-12,-140,24,9);
        g.fillStyle='#d4af37';g.fillRect(2,-122,10,5);
        g.fillStyle='#c1272d';g.fillRect(8,-100,5,10);
        g.restore();
      }
      g.fillStyle='#ff5c5c';g.font='700 13px monospace';g.textAlign='center';
      g.fillText(aSt==='trapped'?'TRAPPED':aSt==='glitch'?'⚠':'AGENT',ax,ry-205);
    }
    });
    if(run.caughtT>=0)E.drawCaught(g,W,H);
    if(run.proj){var ppx=run.proj.x0+(run.proj.x1-run.proj.x0)*run.proj.t-cam,
        ppy=ry-70-Math.sin(Math.PI*run.proj.t)*90;
      g.fillStyle='#ffb340';g.fillRect(ppx-3,ppy-3,6,6);}
    if(run.decoy){
      var ddx=run.decoy.x-cam,pr=(run.t*40)%50;
      g.strokeStyle='rgba(255,179,64,'+(1-pr/50)+')';g.lineWidth=2;
      g.beginPath();g.arc(ddx,ry-4,8+pr,0,7);g.stroke();
      if(!drawProp(g,'decoy',ddx,ry+2,14,24)){
        g.fillStyle='#ffb340';g.beginPath();
        g.arc(ddx,ry-8,7+Math.sin(performance.now()/120)*2,0,7);g.fill();}
    }
    if(run.hidden){
      if(run.codeOn){
        g.strokeStyle='#37e0ff';g.fillStyle='#37e0ff';g.lineWidth=1;
        g.save();g.translate(rx,ry-70);g.rotate(Math.PI/4);
        g.fillRect(-5,-5,10,10);g.restore();
        g.beginPath();g.arc(rx,ry-70,14+3*Math.sin(run.t*5),0,7);g.stroke();}
      g.fillStyle='#46ff7a';g.font='11px monospace';g.textAlign='center';
      g.fillText('HIDDEN',rx,ry-230);
    }
    if(!reduced&&!run.codeOn){
      /* Foreground parallax 1.22: sparse pillar edges at the
         screen edges only, fading before they can cover people,
         prompts or controls. Canvas only — never blocks taps. */
      for(var fi=0;fi<4;fi++){
        var span=W+480;
        var fx=((fi*980-cam*1.22)%span+span)%span-240;
        var edge=Math.min(fx,W-fx);
        if(edge>80)continue;
        var fa=.32*Math.max(0,1-edge/80);
        g.fillStyle='rgba(2,8,6,'+fa+')';
        g.fillRect(fx-16,0,32,H);
        g.fillStyle='rgba(255,200,110,'+(fa*.45)+')';
        g.fillRect(fx+(fx<W/2?14:-16),0,2,H);
      }
    }
    /* prompts — Level 1's single boxed prompt over the Runner */
    var pTerm=run.hidden?null:nearTerm(run),promptTxt=null;
    if(run.hackP>0)promptTxt='…';
    else if(pTerm)promptTxt='HOLD HACK';
    else if(!run.patched&&Math.abs(run.x-run.doorX)<70)promptTxt='ENTER — PATCH LINES';
    else if(!run.hidden&&nearestGrate())promptTxt='HIDE';
    else if(!run.hidden&&run.patched&&run.rings)promptTxt='☎ ▶▶';
    else if(Math.abs(run.x-run.phoneX)<130)promptTxt=!run.patched?'☎ SILENT — PATCH LINES FIRST':
      run.rings?'ENTER — JACK OUT':'ENTER — EXIT TO FLOOR '+nextFloorNeeded();
    if(promptTxt){
      g.font='12px monospace';g.textAlign='center';
      var pw=((g.measureText(promptTxt)||{}).width||80)+18;
      g.fillStyle='rgba(0,0,0,.62)';g.fillRect(rx-pw/2,ry-228,pw,21);
      g.strokeStyle='rgba(70,255,122,.55)';g.lineWidth=1;g.strokeRect(rx-pw/2,ry-228,pw,21);
      g.fillStyle='#d6ffe0';g.fillText(promptTxt,rx,ry-212);
    }
    paintRunUi();
  }
  function finishRun(f){
    state={floor:f,score:state?state.score:0,done:true};
    if(f.id===FLOORS.length)completeBoard3();
    box.classList.remove('b3-running');box.innerHTML='';artBg('lobby');
    var c=el('div','b3-card');
    c.appendChild(el('p','b3-k',f.name));
    c.appendChild(el('h2','','Out. Lines restored.'));
    c.appendChild(el('p','b3-dim','Score '+state.score+'.'+
      (f.id===FLOORS.length?' ACT 3 COMPLETE — the hotel can hear itself again. BOARD 4 — SERVER VAULT is unlocked.':'')));
    var next=FLOORS[f.id];
    var b=el('button','b3-primary',next?'NEXT FLOOR':'RETURN TO THE CHAIR');
    b.addEventListener('click',function(){
      if(next)door(next);
      else{close();if(root.XtrixBoard2&&XtrixBoard2.returnToChair)XtrixBoard2.returnToChair(3);}
    });
    c.appendChild(b);
    if(!next){ /* Board 4 door straight off the clear (v177) */
      var b4=el('button','b3-primary','ACT 4 — SERVER VAULT ▸');
      b4.addEventListener('click',function(){close();
        if(root.XtrixBoard4&&XtrixBoard4.open)XtrixBoard4.open();});
      c.appendChild(b4);
    }
    var back=el('button','b3-exit','BACK TO FLOORS');
    back.addEventListener('click',hub);c.appendChild(back);
    box.appendChild(c);
    if(root.XtrixSfx)XtrixSfx.play('success');
  }

  var boardGen=0;
  function start(f,snap){
    state={floor:f,calls:shuffle(f.calls),dests:shuffle(f.dests),idx:0,score:0,time:f.time,
      selected:null,patched:{},done:false,locked:false,gen:++boardGen,snap:snap||null};
    render();
    stopTimer();
    timer=setInterval(function(){
      if(!state||state.done)return;
      state.time-=0.25;
      var t=doc.getElementById('b3Time');
      if(t)t.textContent=Math.max(0,Math.ceil(state.time))+'s';
      if(state.time<=0)finish(false);
    },250);
  }

  function render(){
    var f=state.floor;box.classList.remove('b3-running');box.innerHTML='';artBg('board');
    var wrap=el('div','b3-board');
    var head=el('div','b3-head');
    head.appendChild(el('span','b3-k',f.name));
    var hud=el('span','b3-hud');
    hud.innerHTML='PATCHED <b>'+state.idx+'/'+f.need+'</b> · SCORE <b>'+state.score+
      '</b> · <b id="b3Time">'+Math.ceil(state.time)+'s</b>';
    head.appendChild(hud);
    var x=el('button','b3-exit','EXIT');x.addEventListener('click',hub);head.appendChild(x);
    wrap.appendChild(head);

    var main=el('div','b3-main');
    /* incoming calls */
    var left=el('div','b3-calls');
    left.appendChild(el('p','b3-k','INCOMING CALLS'));
    state.calls.forEach(function(call,i){
      var done=i<state.idx,active=i===state.idx;
      var card=el('button','b3-call'+(active?' active':'')+(done?' done':''),
        (done?'✓ ':'☎ ')+call[0]+(active?' → patch to '+call[1]:''));
      card.disabled=!active;
      if(active)card.addEventListener('click',function(){
        state.selected=i;render();});
      left.appendChild(card);
    });
    main.appendChild(left);

    /* switchboard */
    var board=el('div','b3-grid');
    var svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','b3-cables');board.appendChild(svg);
    state.dests.forEach(function(dest){
      var patched=state.patched[dest]!=null;
      var cell=el('button','b3-jack'+(patched?' patched':''));
      cell.innerHTML='<span class="b3-jack-name">'+dest+'</span>'+
        '<span class="b3-lights"><i class="'+(patched?'on-green':'on-red')+'"></i>'+
        '<i class="'+(patched?'on-green':'')+'"></i><i></i></span>'+
        '<span class="b3-socket"'+(patched?' style="border-color:'+COLORS[state.patched[dest]%COLORS.length]+';box-shadow:0 0 14px '+COLORS[state.patched[dest]%COLORS.length]+'"':'')+'></span>';
      cell.disabled=patched;
      cell.addEventListener('click',function(){patch(dest,cell);});
      board.appendChild(cell);
    });
    main.appendChild(board);
    wrap.appendChild(main);
    var msg=el('p','b3-msg',state.msg||'Tap the ringing call, then its jack.');
    wrap.appendChild(msg);
    box.appendChild(wrap);
    drawCables(svg);
  }

  function drawCables(svg){
    /* cables from patched sockets down to the operator rail */
    requestAnimationFrame(function(){
      var board=svg.parentNode;if(!board)return;
      var br=board.getBoundingClientRect();
      svg.setAttribute('viewBox','0 0 '+br.width+' '+br.height);
      var socks=board.querySelectorAll('.b3-jack.patched .b3-socket');
      socks.forEach(function(s,i){
        var r=s.getBoundingClientRect();
        var x=r.left-br.left+r.width/2,y=r.top-br.top+r.height/2;
        var path=doc.createElementNS('http://www.w3.org/2000/svg','path');
        var sag=60+((i*37)%50);
        path.setAttribute('d','M '+x+' '+y+' C '+x+' '+(y+sag)+', '+(br.width/2)+' '+(br.height-30)+', '+(br.width/2)+' '+br.height);
        path.setAttribute('fill','none');
        path.setAttribute('stroke',COLORS[i%COLORS.length]);
        path.setAttribute('stroke-width','4');
        path.setAttribute('stroke-linecap','round');
        path.setAttribute('opacity','0.9');
        svg.appendChild(path);
      });
    });
  }

  function patch(dest,cell){
    if(!state||state.done||state.locked)return; /* spark lock: no double-patch */
    var call=state.calls[state.idx];
    if(!call)return;
    if(dest===call[1]){
      state.patched[dest]=state.idx;
      state.idx++;state.score+=250+Math.ceil(state.time)*5;
      state.msg='✓ '+call[0]+' connected to '+dest+'.';
      if(root.XtrixSfx)XtrixSfx.play('success');
      if(state.idx>=state.floor.need){
        var f2=state.floor,sc=state.score,snap=state.snap||{};
        state.done=true;stopTimer();
        markFloorLines(f2.id);
        /* Trace persists through the switchboard, -15 like the
           elevator breather — never a reset. Clock, decoys, CODE
           charge and hacked terminals carry; people respawn with
           the host far from the door. */
        door(f2,{patched:true,x:b3Layout(f2.id).doorX,rings:nextFloorNeeded()===0,
          trace:Math.max(0,(snap.trace||0)-15),clock:snap.clock||0,
          caught:snap.caught||0,decoys:snap.decoys,codeCharge:snap.codeCharge,
          terms:snap.terms});
        state={floor:f2,score:sc,done:false};
        return;}
      render();
    }else{
      state.time=Math.max(0,state.time-4);state.score=Math.max(0,state.score-100);
      state.msg='⚡ SPARK — wrong jack. '+call[0]+' needs '+call[1]+'. −4s';
      if(root.XtrixSfx)XtrixSfx.play('deny');
      if(navigator.vibrate)try{navigator.vibrate(80);}catch(e){}
      cell.classList.add('spark');
      /* input locked through the spark, and the redraw only lands
         if this exact board is still up — EXIT/timeout/retry during
         the 450ms used to resurrect a dead board (softlock) */
      state.locked=true;var gen=state.gen;
      setTimeout(function(){
        if(state&&state.gen===gen&&!state.done){state.locked=false;render();}
      },450);
    }
  }

  function finish(won){
    if(!state||state.done)return;
    state.done=true;stopTimer();
    if(won&&nextFloorNeeded()===0)completeBoard3(); /* all lines, not floor 3 */
    box.innerHTML='';
    var c=el('div','b3-card');
    c.appendChild(el('p','b3-k',state.floor.name));
    c.appendChild(el('h2','',won?'Lines restored.':'The board went dark.'));
    c.appendChild(el('p','b3-dim',won?
      'Every call patched. Score '+state.score+'.'+
      (nextFloorNeeded()===0?' ACT 3 COMPLETE — BOARD 4 — SERVER VAULT is unlocked.':''):
      'Calls dropped. Score '+state.score+'. The Operator believes in you. Again.'));
    var again=el('button','b3-primary',won?'NEXT FLOOR':'RETRY');
    again.addEventListener('click',function(){
      var next=FLOORS[state.floor.id]; /* id is 1-based: next index = id */
      if(won&&next)door(next);else if(won)hub();else start(state.floor);
    });
    c.appendChild(again);
    var back=el('button','b3-exit','BACK TO FLOORS');
    back.addEventListener('click',hub);c.appendChild(back);
    box.appendChild(c);
    if(root.XtrixSfx)XtrixSfx.play(won?'success':'caught');
  }

  /* ---------- admin developer jumps (js/devtools.js) ----------
     Server-verified admin only: canUse() decides, activate() turns
     session test mode on, so lines and completion reached from
     here write test memory, never the real save, cloud or Freed.
     The Chair gate and the line order are bypassed for the jump
     only; speeds, sight, Trace numbers and normal play are
     untouched, and a floor still starts through door() itself. */
  function devOn(){
    var d=root.XtrixDevTest;
    return (d&&d.canUse()&&d.activate())?d:null;
  }
  function devFloor(n){
    return FLOORS.filter(function(f){return f.id===Number(n);})[0]||null;}
  function devTrace(d){
    var t=d.traceValue();
    return t==null?0:Math.max(0,Math.min(100,Number(t)||0));
  }
  function devFullDecoys(){
    var r=(E&&E.RULES)||{};return r.decoysPerFloor!=null?r.decoysPerFloor:2;}
  function devOpenFloor(n){
    var f=devFloor(n);if(!f)return false;
    var d=devOn();if(!d)return false;
    stopTimer();state=null;showBox();
    door(f,{trace:devTrace(d),decoys:devFullDecoys()});
    return !!run;
  }
  function devSwitchboard(n){
    var f=devFloor(n);if(!f)return false;
    var d=devOn();if(!d)return false;
    stopTimer();stopRun();showBox();
    var r=(E&&E.RULES)||{};
    /* The snapshot entering the maintenance door would carry, so
       patching it hands back a sane run: test Trace or 0 (the
       usual -15 breather still applies), full decoys and CODE,
       fresh terminals. Lines land in test memory only. */
    start(f,{trace:devTrace(d),clock:0,caught:0,decoys:devFullDecoys(),
      codeCharge:r.codeMax!=null?r.codeMax:100,terms:b3Props(f.id).terms});
    return !!state;
  }
  function devSetTrace(n){
    if(!devTest()||!run||n==null||!isFinite(Number(n)))return false;
    run.trace=Math.max(0,Math.min(100,Number(n)));
    run.hunted=run.trace>=100;
    return true;
  }
  function devRefill(){
    if(!devTest()||!run)return false;
    run.decoys=devFullDecoys();
    return true;
  }
  function devCurrent(){
    if(!(root.XtrixDevTest&&root.XtrixDevTest.canUse()))return null;
    if(run)return {mode:'run',floor:run.floor.id,x:run.x,trace:run.trace,
      hunted:run.hunted,decoys:run.decoys,patched:run.patched,rings:run.rings,
      lines:linesDone()};
    if(state&&state.floor)return {mode:state.done?'done':'switchboard',
      floor:state.floor.id,idx:state.idx||0,score:state.score||0,
      trace:state.snap?state.snap.trace:null,lines:linesDone()};
    return null;
  }
  function wire(){
    var b=doc.getElementById('board3Btn');
    if(b&&!b.__b3){b.__b3=true;b.addEventListener('click',function(){if(root.XtrixJackInTransition)root.XtrixJackInTransition(function(){open();});else open();});}
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',wire);else wire();
  /* Keyboard by e.code, as js/controls.js: Shift no longer turns
     'e' into 'E' and drops the hold, taps ignore key repeat. */
  doc.addEventListener('keydown',function(e){
    if(!box||box.classList.contains('hidden'))return;
    if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;
    if((e.code==='Escape'||e.code==='KeyP')&&run&&!e.repeat){setRunPaused(!runPaused);return;}
    if(e.code==='Escape'){hub();return;}
    if(runPaused||!run)return;
    kb[e.code]=true;
    if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space'].indexOf(e.code)>=0&&e.preventDefault)e.preventDefault();
    if(e.repeat)return;
    if(e.code==='KeyR'){door(run.floor);return;}
    /* Double-tap left/right dashes (Board 1 horizontal only);
       gamepad RT sends the same double-tap. Up/Down/W/S: no move. */
    var dashDir={'ArrowLeft':[-1,0],'KeyA':[-1,0],'ArrowRight':[1,0],
      'KeyD':[1,0]}[e.code];
    if(dashDir){
      var nowD=Date.now(),lastD=root.__b3DashTap;
      if(lastD&&lastD.dir===e.code&&nowD-lastD.t<300&&run&&!run.hidden)
        withEngine(function(S){E.dashPlayer(S,dashDir[0],dashDir[1]);});
      root.__b3DashTap={dir:e.code,t:nowD};
    }
    if(e.code==='KeyH')runKeys.hide=true; /* H hides, as Board 1 */
    if(e.code==='KeyC'||e.code==='KeyV')runKeys.code=true;
    if(e.code==='KeyF')runKeys.throw=true;
  });
  doc.addEventListener('keyup',function(e){kb[e.code]=false;});
  root.XtrixBoard3={open:open,close:close,unlocked:unlocked,
    devOpenFloor:devOpenFloor,devSwitchboard:devSwitchboard,
    devSetTrace:devSetTrace,devRefill:devRefill,devCurrent:devCurrent,
    _state:function(){return state;},_run:function(){return run;},
    _props:{b3Props:b3Props,b3Layout:b3Layout,layouts:B3_LAYOUTS,cast:B3_CAST,roofCast:B3_ROOF_CAST,castForFloor:castForFloor,stepDrone:stepDrone,droneLocked:droneLocked,droneConsts:{cone:DRONE_CONE,lock:DRONE_LOCK,follow:DRONE_FOLLOW,cool:DRONE_COOL},nearestGrate:nearestGrate,camCentre:camCentre,nearTerm:nearTerm,droneX:droneX,droneDir:droneDir,onDrone:onDrone,camGeom:B3_CAM,droneGeom:B3_DRONE},FLOORS:FLOORS};
})(typeof window!=='undefined'?window:globalThis);
