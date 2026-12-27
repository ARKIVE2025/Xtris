/* Jack In — Board 1 engine (Meridian Office, 4 floors).
   Floors are data in levels/levelN.js. One dive goes down: elevator
   between floors, an escape phone on each floor, and the ringing
   phone at the end of the lobby is the only real exit.
   Phase 1: office workers everywhere. One is secretly the Agent's
   host; he glitches, transforms, and can re-possess someone else. */
"use strict";
  var traceBar=document.getElementById('traceBar'),tracePct=document.getElementById('tracePct');
  var gameCv=document.getElementById('game'),gx=gameCv.getContext('2d');
  var GW=960,GH=420,FLOOR=356;
  var LEVELS_ALL={1:LEVEL1};
  if(typeof LEVEL2!=='undefined')LEVELS_ALL[2]=LEVEL2;
  if(typeof LEVEL3!=='undefined')LEVELS_ALL[3]=LEVEL3;
  if(typeof LEVEL4!=='undefined')LEVELS_ALL[4]=LEVEL4;
  var LV=LEVEL1,WORLD=LV.world,PHONE_X=LV.escapeX;
  var objText=document.getElementById('objText'),gameMsg=document.getElementById('gameMsg');
  var searchWrap=document.getElementById('searchWrap'),searchBar=document.getElementById('searchBar'),searchLabel=document.getElementById('searchLabel');
  var gameRunning=false,gameRaf=null,lastT=0,trace=0,hunted=false,dead=false,elapsed=0,msgTimer=null;
  var keys={},touch={l:false,r:false,s:false,spr:false,jx:0,jy:0};
  var spots=[],hides=[],terms=[],workers=[],objIdx=0,P=null,A=null,agents=[];
  var hacks=0,totalHacks=0,camWarnT=-9,transition=null;
  var noise=null,proj=null,throwsLeft=2,scrambleT=0,caughtT=-1,prevWantSearch=false,hideMoveLatch=false;
  var tSBtn=document.getElementById('tS'),tHBtn=document.getElementById('tH'),tTBtn=document.getElementById('tT');
  /* CODE VISION: see the system, briefly. 100 charge, drains 25/s
     (about 4 seconds), recharges 8/s while off, needs 25 to start,
     and adds 1.5 Trace/s — looking at the system lets it look back.
     It shows nodes (spots, terminals, cameras, phones, people) and
     the host/Agent burns bright, but every search spot looks the
     same: it never marks the keycard or the drive. */
  var codeVision={on:false,charge:100};
  var traceMsg={t50:false,t75:false,t100:false,cam:false};
  var termResultT=0;
  /* Freed Developer: which floors this dive actually saw, so a Freed
     claim means the whole board, not a lobby-only level select. */
  var runInfo={startId:1,visited:[1]};
  function freedDev(){return !!(window.XtrixFreed&&XtrixFreed.developerMode());}
  function freedFrozen(){return !!(window.XtrixFreed&&XtrixFreed.frozen());}
  /* Admin developer test mode (js/devtools.js): session-only, and
     active() is already server-verified-admin only. These helpers
     are deliberately NOT freedDev(): test protection must never
     open the Freed terminal, bypass THROW+, or paint Freed. */
  function devTest(){
    return (window.XtrixDevTest&&XtrixDevTest.active())?window.XtrixDevTest:null;}
  function devInvulnerable(){var d=devTest();return !!(d&&d.invulnerable());}
  function floorFrozen(){var d=devTest();
    return freedFrozen()||!!(d&&d.frozen());}
  function runnerLook(){
    return (window.XtrixCharacters&&XtrixCharacters.runner().look)||
      {coat:'#181d1a',pants:'#10130f',skin:'#e0ac82',hair:'#0d0d0d',accent:'#46ff7a',longHair:false};
  }
  function phoneCtx(){return {floorNo:LV.floorNo,floorName:LV.short,trace:trace,
    objective:LV.objective,runner:window.XtrixCharacters?XtrixCharacters.runnerId():'runnerM'};}
  function phone(event,urgent){if(window.JackPhone)JackPhone.send(event,phoneCtx(),!!urgent);}
  /* Shared running-board engine (js/runner-engine.js): Board 1
     supplies Meridian config/hooks only. Player, Agent, Trace,
     CODE, THROW, HIDE and capture numbers all live in the engine. */
  var E=window.XtrixRunner;
  function engineState(){
    return {world:WORLD,floor:LV.id,player:P,agent:A,agents:agents,agentCount:1,traceAgents:[50,75],people:workers,
      hides:hides,trace:trace,hunted:hunted,noise:noise,proj:proj,
      throws:throwsLeft,scrambleT:scrambleT,code:codeVision,working:!!(P&&P.searching),
      freed:freedDev(),upgraded:throwUpgraded(),pointBlank:!!(window.XtrixCapabilities&&XtrixCapabilities.has('pointBlank')),fasterRun:!!(window.XtrixCapabilities&&XtrixCapabilities.has('faster')),trap:'door',margin:28,
      intercept:{finalX:LV.elevatorX||LV.finalPhoneX},
      dash:lobbyDash,cooldown:lobbyCooldown,sprintT:sprintT,caught:false,
      onEvent:function(name,S){syncEngine(S);
        if(name==='glitch'){flash('⚠ —','var(--red)');phone('glitch',true);}
        else if(name==='agent'){flash(agents.length>1?'⚠ AGENTS — TRACE HIGH':'⚠ AGENT','var(--red)');phone('agent');}
        else if(name==='agentSpawn')flash('⚠ TRACE HIGH — ANOTHER AGENT','var(--red)');
        else if(name==='agentGone')flash('TRACE DOWN — AGENT GONE','var(--green)');
        else if(name==='heard')flash('⚠ HE HEARD YOU','var(--amber)');
        else if(name==='out')flash('HE\u2019S OUT','var(--amber)');
        else if(name==='trapped'){flash('FEEDBACK LOOP — 4.5s','var(--green)');phone('hacked');}
        else if(name==='bait')flash('FALSE SIGNAL SPENT','var(--amber)');
        else if(name==='lost')flash('HE LOST YOU','var(--green)');
        else if(name==='intercept'){flash("⚠ HE'S AHEAD",'var(--red)');phone('glitch',true);}
        else if(name==='found')flash('⚠ FOUND — RUN / HIDE','var(--red)');
        else if(name==='scrambled')flash('TRACE SCRAMBLED','var(--green)');
        else if(name==='scrambleWeak')flash('WEAK SCRAMBLE — TOO CLOSE','var(--amber)');
        else if(name==='noise')flash('FALSE SIGNAL LIVE','var(--amber)');
        else if(name==='pulled')flash('LOCK BROKEN — HE TAKES THE FALSE SIGNAL','var(--amber)');
        else if(name==='tooClose')flash('TOO CLOSE \u2014 SCRAMBLER NEEDS 150','var(--red)');
        else if(name==='noDecoys')flash('NO SCRAMBLERS','var(--amber)');
        else if(name==='codeOn')flash(freedDev()?'CODE — THE SUGGESTIONS ARE THE CODE':'CODE VISION','var(--green)');
        else if(name==='codeRecharging')flash('CODE VISION RECHARGING','var(--amber)');
        else if(name==='codeLow'){phone('codeLow');
          var b=document.getElementById('tC');if(b)b.classList.remove('held');}
        else if(name==='caught'){
          dead=true;caughtT=0;P.searching=false;P.moving=false;
          searchWrap.classList.add('hidden');
          flash('CAUGHT','var(--red)');phone('caught',true);
          try{if(navigator.vibrate)navigator.vibrate([120,60,200]);}catch(e){}
        }
      }};
  }
  function syncEngine(S){
    A=S.agent;agents=S.agents||(A?[A]:[]);trace=S.trace;hunted=S.hunted;noise=S.noise;proj=S.proj;
    throwsLeft=S.throws;scrambleT=S.scrambleT||0;lobbyDash=S.dash;lobbyCooldown=S.cooldown;sprintT=S.sprintT||0;
  }
  function withEngine(fn){var S=engineState(),r=fn(S);syncEngine(S);return r;}
  function toggleCodeVision(){
    if(!gameRunning||dead||transition)return codeVision.on;
    withEngine(function(S){E.toggleCode(S);});
    var b=document.getElementById('tC');if(b)b.classList.toggle('held',codeVision.on);
    return codeVision.on;
  }
  function updateCodeVision(dt){
    withEngine(function(S){E.updateCode(S,dt);});
    var bar=document.getElementById('codeBar');
    if(bar)bar.style.width=codeVision.charge+'%';
  }
  /* Operator advice during play (D.L. Dec 18): feel on the phone
     with the Operator. State-aware, words only, never spammy:
     one advice line per 18s at most, same advice per 45s, urgent
     scripted warnings always jump it. Live Groq words it when
     voice is off (operator-live CALM advice events); scripted
     line is the fallback and the voiced-card text. The escape-
     phone line on a verified Agent ('agent' event) is unchanged. */
  var adviceAt=-99,adviceSeen={};
  function advice(event){
    if(elapsed-adviceAt<18)return;
    if(adviceSeen[event]!=null&&elapsed-adviceSeen[event]<45)return;
    adviceAt=elapsed;adviceSeen[event]=elapsed;phone(event);
  }
  function checkAdvice(){
    if(dead||transition||caughtT>=0||P.hidden||P.searching||floorFrozen())return;
    if(elapsed<6)return; /* let the dive-start line land first */
    var dist=A?Math.abs(A.x-P.x):9999;
    if(P.sprinting&&sprintT>3.5){advice('adviceHeat');return;}
    if(A&&A.transformed&&A.state==='chase'&&dist<520&&throwsLeft>0&&!noise){
      advice('adviceDecoy');return;}
    if(trace>=75&&inHideZone()){advice('adviceHide');return;}
    if(LV.objective==='hack'&&!objectiveDone()&&trace>=55&&nearTerm()){
      advice('adviceTerminal');return;}
    if(LV.objective==='escape'&&A&&A.transformed){advice('advicePhone');return;}
    if(trace>=60&&throwsLeft>0&&A&&A.transformed){advice('adviceDecoy');return;}
  }
  function checkTraceMsgs(){
    if(trace<40)traceMsg.t50=false;
    if(trace<65)traceMsg.t75=false;
    if(trace<90)traceMsg.t100=false;
    if(trace>=100&&!traceMsg.t100){traceMsg.t100=true;phone('trace100',true);}
    else if(trace>=75&&!traceMsg.t75){traceMsg.t75=true;phone('trace75');}
    else if(trace>=50&&!traceMsg.t50){traceMsg.t50=true;phone('trace50');}
  }
  /* Terminal overlay: hacking looks like hacking. Same hold, same
     timing — this only shows the work. */
  function paintTerminal(progress,result){
    var box=document.getElementById('termHud');if(!box)return;
    if(progress==null&&!result){box.classList.add('hidden');return;}
    var log=document.getElementById('termLog'),bar=document.getElementById('termBar');
    var steps=['> handshake MERIDIAN.SYS … ok','> spoofing badge id … ok',
      '> trace route found: '+Math.floor(trace)+'%','> burning route …','> writing false signal …'];
    var n=result?steps.length:Math.max(1,Math.ceil(progress*steps.length));
    if(log)log.textContent=steps.slice(0,n).join('\n')+(result?'\n> '+result:'');
    if(bar)bar.style.width=Math.min(100,(result?1:progress)*100)+'%';
    box.classList.remove('hidden');
  }
  var objList=document.getElementById('objList');
  function resizeGame(){
    var r=gameCv.parentElement.getBoundingClientRect();
    var w=Math.max(300,Math.floor(r.width)),h=Math.max(260,Math.floor(r.height));
    var dpr=Math.min(2,window.devicePixelRatio||1);
    gameCv.width=Math.round(w*dpr);gameCv.height=Math.round(h*dpr);
    gx.setTransform(dpr,0,0,dpr,0,0);
    GW=w;GH=h;FLOOR=h-64;
  }
  window.addEventListener('resize',function(){if(overlay.classList.contains('open')&&!phaseIn.classList.contains('hidden'))resizeGame();});
  function roomName(x){
    var name=LV.rooms[0][1];
    for(var i=0;i<LV.rooms.length;i++)if(x>=LV.rooms[i][0]-120)name=LV.rooms[i][1];
    return name;
  }
  function objectiveDone(){
    if(LV.objective==='search')return !!(P&&P.hasObj);
    if(LV.objective==='hack')return hacks>=(LV.requiredHacks||1);
    return true; /* lobby: the run itself is the job */
  }
  function updateObjList(){
    if(!objList)return;
    var need=LV.objective==='hack'?(LV.requiredHacks||1):terms.length;
    objList.textContent=(objectiveDone()&&LV.objective!=='escape'?'▣ ':'▢ ')+'⚡'+Math.min(hacks,need)+'/'+need+' ◉'+throwsLeft;
  }
  function setObjectiveText(){
    objText.textContent=objectiveDone()?LV.doneText:LV.findText;
    updateObjList();
  }
  function flash(msg,color){
    gameMsg.textContent=msg;gameMsg.style.color=color||'var(--green)';
    if(msgTimer)clearTimeout(msgTimer);
    msgTimer=setTimeout(function(){if(gameRunning)gameMsg.textContent='';},3400);
  }
  var WORKER_LOOKS=[
    {coat:'#31435a',pants:'#1c2126',skin:'#e0ac82',hair:'#241a12'},
    {coat:'#59323a',pants:'#241c1e',skin:'#8a5a3b',hair:'#0d0d0d'},
    {coat:'#3d4a42',pants:'#20261f',skin:'#d9b08c',hair:'#4a3421'},
    {coat:'#5a4632',pants:'#262019',skin:'#6e452a',hair:'#0d0d0d'},
    {coat:'#39413a',pants:'#1a1e1a',skin:'#e8c39a',hair:'#6b6b6b'},
    {coat:'#2c3e50',pants:'#181d24',skin:'#c98e64',hair:'#1a120b'},
    {coat:'#4a3a5a',pants:'#201a26',skin:'#e0ac82',hair:'#0d0d0d'},
    {coat:'#274b63',pants:'#18222a',skin:'#c98e64',hair:'#2a1c10'},
    {coat:'#5a3a2c',pants:'#26201c',skin:'#8a5a3b',hair:'#101010'},
    {coat:'#3a4a5a',pants:'#1c2226',skin:'#e8c39a',hair:'#3a2a1a'}];
  function spawnWorkers(){
    workers=[];
    var n=LV.workers||10; /* D.L. Dec 17 lever 2: denser floors, 10 like Board 3 */
    for(var i=0;i<n;i++){
      var x=420+(WORLD-700)*(n===1?0.5:i/(n-1))+(Math.random()*120-60);
      workers.push({id:'b1-'+LV.id+'-'+i,x:Math.max(360,Math.min(WORLD-140,x)),dir:Math.random()<0.5?-1:1,
        phase:Math.random()*6,lane:i%2,target:x,pauseT:Math.random()*2,
        speed:42+Math.random()*26,moving:false,look:WORKER_LOOKS[i%WORKER_LOOKS.length]});
    }
  }
  function pickHost(exclude){
    return withEngine(function(S){return E.pickHost(S,exclude);});
  }
  function possess(w){withEngine(function(S){E.possess(S,w);});}
  function loadFloor(id){loadCitySky();
    LV=LEVELS_ALL[id]||LEVEL1;WORLD=LV.world;PHONE_X=LV.escapeX;
    if(window.JackLevels&&JackLevels.setCurrent)JackLevels.setCurrent(LV.id);
    var tag=document.getElementById('hudLevel');
    if(tag)tag.textContent='L'+LV.id+' · '+LV.short;
    spots=LV.spots.map(function(s){return {x:s.x,label:s.label,kind:s.kind,searched:false,searchable:true};});
    hides=LV.hides.map(function(h){return {x:h.x};});
    terms=LV.terminals.map(function(t){return {x:t.x,hacked:false};});
    hacks=0;lobbyDash=0;lobbyCooldown=0;sprintT=0;camWarnT=-9;traceMsg.cam=false;codeVision.on=false;noise=null;proj=null;scrambleT=0;throwsLeft=E.RULES.decoysPerFloor; /* full decoys every floor load, capture included (D.L., Dec 14) */caughtT=-1;prevWantSearch=false;
    objIdx=Math.floor(Math.random()*spots.length);
    P={x:LV.startX,dir:1,phase:0,laneY:13,moving:false,sprinting:false,hidden:false,hasObj:false,searching:false,searchP:0,searchTarget:null,spot:null,term:null};
    agents=[];A=null;spawnWorkers();possess(pickHost(null));resetPlayerAnim();
    dead=false;hunted=trace>=100;
    if(runInfo.visited.indexOf(LV.id)<0)runInfo.visited.push(LV.id);
    searchWrap.classList.add('hidden');
    setObjectiveText();paintThrowBtn();
  }
  function resetGame(startId){
    trace=0;hunted=false;elapsed=0;totalHacks=0;transition=null;adviceAt=-99;adviceSeen={};
    runInfo={startId:startId||1,visited:[]};
    if(window.XtrixFreed)XtrixFreed.closeElevator(false);
    codeVision={on:false,charge:100};traceMsg={t50:false,t75:false,t100:false,cam:false};termResultT=0;paintTerminal(null);
    if(window.JackPhone)JackPhone.reset();
    loadFloor(startId||1);
    traceBar.style.width='0%';tracePct.textContent='0%';gameMsg.textContent='';
  }
  function nearSpot(){var best=null,bd=72;
    for(var i=0;i<spots.length;i++){var d=Math.abs(P.x-spots[i].x);
      if(!spots[i].searched&&d<bd){bd=d;best=spots[i];}}
    return best;
  }
  function nearTerm(){var best=null,bd=72;
    for(var i=0;i<terms.length;i++){var d=Math.abs(P.x-terms[i].x);
      if(!terms[i].hacked&&d<bd){bd=d;best=terms[i];}}
    return best;
  }
  /* One interaction target, used by prompt, button and hold alike.
     Bruno's wider 72px windows can overlap (Security spot 1810 /
     terminal 1680, Lobby 2180 / 2000), so the NEAREST eligible
     target wins; an exact midpoint goes to the terminal. Standing
     closer to the other one always reaches it, and feet are planted
     during a hold, so the choice cannot flicker mid-action. */
  function nearInteract(){
    var spot=nearSpot(),term=nearTerm();
    if(spot&&term){
      if(Math.abs(P.x-term.x)<=Math.abs(P.x-spot.x))spot=null;else term=null;
    }
    return {spot:spot,term:term};
  }
  function nearestHide(){var best=null,bd=1e9;
    for(var i=0;i<hides.length;i++){var d=Math.abs(P.x-hides[i].x);if(d<bd){bd=d;best=hides[i];}}
    return bd<58?best:null;} /* v351: wider door zone, one tap while arriving */
  function inHideZone(){return !!nearestHide();}
  /* HIDE IS POWER (D.L., Dec 12): if you make it to a door and get
     behind it, he MUST bypass you — chasing, seeking, glitching, or
     watching you enter makes no difference. There is no saw-you-enter
     capture any more. He walks past the door to a point 560px beyond
     it (clamped at the floor edge), cannot see, hear, reacquire or
     touch you for at least 4 seconds, and leaving the door during
     the bypass guarantees 2.8 more seconds of grace, so the player
     always gets a real head start forward. Trace is cut when the
     bypass starts: reaching the door is the reward. */
  function startBypass(){withEngine(function(S){E.startBypass(S);});}
  function unhide(){withEngine(function(S){E.unhide(S);});}
  function toggleHide(){
    if(!gameRunning||dead||transition)return;
    if(P.hidden){unhide();flash('','var(--muted)');}
    else{
      var h=nearestHide();
      if(!h){flash('NO HIDING HERE','var(--amber)');return;}
      P.searching=false;
      /* v351 (D.L. phone): tapping HIDE while the MOVE stick/key is
         still held hid, then held movement unhid next frame — felt
         like needing two taps. Latch that held input: stay hidden
         until movement is released and pressed again. */
      hideMoveLatch=!!(keys.ArrowLeft||keys.ArrowRight||keys.KeyA||keys.KeyD||touch.jx);
      withEngine(function(S){E.hideAt(S,h.x);});
      flash('HIDDEN','var(--green)');
    }
  }
  /* THROW skill: level 1 from the start it is the trace scrambler
     decoy. Completing Board 1 earns ONE capability, chosen in the
     Chair (D.L., Dec 14 2026): THROW+ (the full 4.5s trap, still
     needs 150px) or POINT-BLANK (any distance, no trap); Board 3
     earns the other. js/capabilities.js owns ownership - the
     Capability program being done no longer means THROW+, and
     Freed/developer status grants no capability (D.L. Dec 20:
     no auto capabilities, must be selected at the ship).
     Same 2 decoys
     a floor and facing throw at every tier. */
  function throwUpgraded(){
    /* A developer capability preset is the whole truth for the
       test: NONE means basic THROW even for a Freed admin, so the
       Freed/isFreed bypass below must not leak into it. */
    var d=devTest(),preset=d?d.capability():null;
    if(preset)return !!preset.throwPlus;
    return !!(window.XtrixCapabilities&&XtrixCapabilities.has('throwPlus'));
  }
  function paintThrowBtn(){
    if(!tTBtn)return;
    var up=throwUpgraded();
    tTBtn.textContent=up?'THROW+':'THROW';
    tTBtn.classList.toggle('upgraded',up);
    tTBtn.setAttribute('aria-label',up?
      'Throw THROW+ trace scrambler — bigger Trace cut, feedback loop traps him 4.5 seconds':
      'Throw trace scrambler — cuts Trace, breaks his lock');
  }
  function throwDecoy(){
    if(!gameRunning||dead||transition)return;
    if(withEngine(function(S){return E.throwDecoy(S);}))updateObjList();
  }
  function moveToward(o,tx,sp,dt){return E.moveToward(o,tx,sp,dt);}
  function randomPatrolX(){return withEngine(function(S){return E.randomPatrolX(S);});}
  function farPatrolX(){return withEngine(function(S){return E.farPatrolX(S);});}
  function canSee(range){return withEngine(function(S){return E.canSee(S,range);});}
  function updateWorkers(dt){withEngine(function(S){E.updatePeople(S,dt);});
    /* v244 (D.L. Dec 20): NPCs PASS props. Props sit pushed
       back below the long green line (v243); the NPC lane is
       in front, depth-separated, so no prop collision, turn,
       snap or stuck logic. v242 blockers snapped workers to
       identical prop-edge x/target/pause = duplicated NPCs
       walking in lockstep. Player interact/hide untouched. */ }
  function syncHost(){withEngine(function(S){E.syncHost(S);});}
  function updateBypass(dt){withEngine(function(S){E.updateBypass(S,dt);});}
  /* Sprint intercept lives in the shared engine; Board 1 opts in
     on EVERY floor via engineState().intercept (v93 - Lobby-only
     let D.L. sprint to the elevator untouched once he had
     passed). sprintT must persist too, or sprint heat resets
     every frame and never builds. */
  var lobbyDash=0,lobbyCooldown=0,sprintT=0;
  function lobbyDashLimit(){return withEngine(function(S){return E.dashLimit(S);});}
  function updateLobbyIntercept(dt){withEngine(function(S){E.updateIntercept(S,dt);});}
  function updateAgent(dt){withEngine(function(S){
    /* Test protection reuses the engine's cannot-touch-you path,
       scoped to this one call: CODE VISION, THROW, the elevator
       and every Freed visual still read the real account. */
    if(devInvulnerable())S.freed=true;
    E.updateAgent(S,dt);});}
  function beginTransition(kind,toId,rideOpts){
    /* rideOpts.devRide lets developer options ask for the NORMAL
       car (false) even on a Freed account, or the terminal car
       (true) - but true still needs real Freed developer mode,
       so the terminal can never be faked from here. */
    /* D.L. Dec 18: feedback before Board 1 Level 4. The ride from
       Level 3 (SERVERS) into Level 4 (LOBBY) opens the Operator CLI
       for EVERY player who reaches it, guest or not - not Freed-only.
       Freed developer rides keep opening on any elevator. An explicit
       devRide:false (developer normal-car test) still suppresses it. */
    /* Asked ONCE (D.L. Dec 18): only this L3->L4 Lobby ride, and
       never again once asked (answered or skipped) — the flag
       persists in save. Freed developer rides stay separate. */
    var feedbackRide=kind==='elevator'&&toId===4&&LV.id===3&&
      !(rideOpts&&rideOpts.devRide===false)&&
      !(window.JackSave&&JackSave.flag&&JackSave.flag('elevatorFeedbackAsked'));
    var devRide=kind==='elevator'&&
      (((rideOpts&&rideOpts.devRide!=null)?!!rideOpts.devRide&&freedDev():freedDev())||feedbackRide);
    transition={kind:kind,t:0,from:LV,toId:toId,swapped:false,devRide:devRide,feedbackRide:feedbackRide,
      throwUpgrade:false&&kind==='elevator'&&toId===2&&
        !(window.JackSave&&JackSave.isUnlocked&&JackSave.isUnlocked(2)),
      /* a Freed ride lasts as long as the writing does; submit/skip ends it */
      dur:devRide?86400:(kind==='elevator'?3.0:1.2)};
    if(window.XtrixOpVoice)XtrixOpVoice.speak(kind==='caught'?'gotYou':'elev'+LV.id,{urgent:kind==='caught'});
    P.searching=false;P.moving=false;searchWrap.classList.add('hidden');
    if(typeof clearInput==='function')clearInput();
    if(devRide){
      var from=LV,near=null,best=1e9;
      spots.forEach(function(s){var d=Math.abs(s.x-P.x);if(d<best){best=d;near=s;}});
      transition.ctx={floorId:from.id,floorNo:from.floorNo,floorName:from.short,room:roomName(P.x),
        feedback:!!feedbackRide,
        spot:near?near.label:null,
        toFloorName:(LEVELS_ALL[toId]||{}).short||'',
        runner:window.XtrixCharacters?XtrixCharacters.runnerId():'runnerM'};
      /* updateTransition opens the terminal at t>=0.65 — driven by the
         game loop itself, not a lone timer that can be throttled/lost */
    }else if(kind==='elevator'&&window.XtrixFreed){
      /* never silent: the dark panel says WHY it is dark */
      var why=XtrixFreed.terminalLockReason?XtrixFreed.terminalLockReason():null;
      if(why)setTimeout(function(){if(transition)flash(why,'var(--amber)');},900);
    }
  }
  function updateTransition(dt){
    transition.t+=dt;
    if(transition.devRide&&!transition.termOpened&&transition.t>=0.65){
      transition.termOpened=true; /* doors closed: the terminal wakes */
      if(window.XtrixFreed)XtrixFreed.openElevator(transition.ctx,function(){
        if(transition&&transition.devRide)transition.dur=transition.t+0.6;});
      else transition.dur=transition.t+0.6; /* never trap the player */
    }
    var swapAt=transition.kind==='elevator'?1.1:0.5;
    if(!transition.swapped&&transition.t>=swapAt){
      transition.swapped=true;
      if(transition.kind==='elevator'){
        trace=Math.max(0,trace-15);hunted=false; /* the car is a breather, not a reset */
        /* test rides persist no progression (save.js guards too) */
        if(!devTest()&&window.JackSave&&JackSave.unlock)JackSave.unlock(transition.toId);
      }else if(transition.kind==='caught'){
        trace=E.RULES.caughtTrace;hunted=false; /* they have your signal now */
      }else{
        trace=Math.min(trace,60);hunted=false; /* you got out, but they know your signal */
      }
      loadFloor(transition.toId);
    }
    if(transition.t>=transition.dur){
      var kind=transition.kind,upgraded=transition.throwUpgrade;transition=null;
      codeVision.on=false;
      if(kind==='elevator'){codeVision.charge=100;phone('upload');phone(LV.objective==='escape'?'lobby':'floor');}
      else phone('escape');
      if(upgraded){phone('throwUpgrade',true);flash('THROW+ — TRAP UNLOCKED','var(--green)');paintThrowBtn();}
      else flash(kind==='elevator'?LV.name.toUpperCase():kind==='caught'?'CAUGHT — BACK UP · TRACE 40':'BACK UP — '+LV.short,kind==='caught'?'var(--red)':'var(--green)');
      setObjectiveText();
    }
  }
  function updateGame(dt){
    if(!(transition&&transition.devRide))elapsed+=dt; /* writing time is not run time */
    if(transition){updatePlayerAnim(dt);updateTransition(dt);return;}
    if(caughtT>=0){caughtT+=dt;updatePlayerAnim(dt);
      if(caughtT>E.RULES.caughtFreeze){
        /* Capture costs MORE than reaching the escape phone (D.L.):
           phone = back one floor, Trace capped 60. Caught = back one
           floor (floor 1 resets), Trace 40, +30s on the clock.
           Decoys restore full with the floor (D.L., Dec 14). Letting him take you is never the cheap exit. */
        caughtT=-1;dead=false;elapsed+=E.RULES.caughtClock;
        beginTransition('caught',Math.max(1,LV.id-1));
      }return;}
    updateCodeVision(dt);checkTraceMsgs();checkAdvice();
    if(termResultT>0){termResultT-=dt;if(termResultT<=0)paintTerminal(null);}
    /* Board 1 is left/right only (D.L. Dec 19): joystick and
       keyboard vertical input never moves the player up/down;
       laneY stays on the player line. Dash is horizontal too. */
    var mv=0,my=0;
    if(keys.ArrowLeft||keys.KeyA)mv-=1;
    if(keys.ArrowRight||keys.KeyD)mv+=1;
    if(!mv)mv=touch.jx||0;
    if(P.hidden&&mv===0)hideMoveLatch=false;
    if(P.hidden&&(mv!==0||my!==0)&&!hideMoveLatch)unhide();
    if(P.hidden&&hideMoveLatch)mv=0;
    P.moving=((mv!==0||my!==0||(P.dashT||0)>0)&&!P.hidden);
    P.sprinting=P.moving&&(keys.ShiftLeft||keys.ShiftRight||touch.spr);
    var wantSearch=(keys.KeyE||touch.s)&&!P.hidden;
    var interact=nearInteract(),spot=interact.spot,term=interact.term;
    if(tSBtn){tSBtn.classList.toggle('ready',!!(spot||term));tSBtn.textContent=term?'HACK':'SEARCH';}
    if(tHBtn){tHBtn.classList.toggle('ready',inHideZone()&&!P.hidden);tHBtn.textContent=P.hidden?'COME OUT':'HIDE';}
    if(wantSearch&&!prevWantSearch&&!spot&&!term)flash('NOTHING HERE','var(--amber)');
    prevWantSearch=wantSearch;
    P.searching=!!(wantSearch&&(spot||term));
    if(P.searching){P.moving=false;P.sprinting=false;} /* feet are planted: no sprint Trace/hearing while you work */
    if(P.searching){
      var curTarget=spot||term;
      if(P.searchTarget!==curTarget){P.searchTarget=curTarget;P.searchP=0;}
      P.spot=spot;P.term=term;P.searchP+=dt/(spot?E.RULES.searchTime:E.RULES.hackTime);
      searchWrap.classList.remove('hidden');
      searchLabel.textContent=spot?'SEARCHING…':'HACKING…';
      searchBar.style.width=Math.min(100,P.searchP*100)+'%';
      if(term)paintTerminal(P.searchP);else if(termResultT<=0)paintTerminal(null);
      if(P.searchP>=1){
        P.searching=false;P.searchP=0;P.searchTarget=null;searchWrap.classList.add('hidden');
        if(spot){
          spot.searched=true;
          if(LV.objective==='search'&&!P.hasObj&&spots.indexOf(spot)===objIdx){P.hasObj=true;if(window.XtrixSfx)XtrixSfx.play('searchDone');flash(LV.item+' ✓ → ELEVATOR ▶','var(--green)');phone('objective');}
          else{if(window.XtrixSfx)XtrixSfx.play('searchEmpty');flash('EMPTY','var(--amber)');}
        }else if(term){
          term.hacked=true;hacks++;totalHacks++;if(window.XtrixSfx)XtrixSfx.play('hackDone');
          trace=Math.max(0,trace-(LV.hackTraceCut||22));
          if(hunted&&trace<100){hunted=false;flash('TRACE CUT ✓','var(--green)');}
          else if(LV.objective==='search'&&!P.hasObj)flash(LV.item+' → '+roomName(spots[objIdx].x),'var(--green)');
          else if(LV.objective==='hack'&&objectiveDone())flash('SECURITY DOWN ✓ → ELEVATOR ▶','var(--green)');
          else flash('HACKED ✓','var(--green)');
          paintTerminal(1,'ACCESS ✓  TRACE '+Math.floor(trace)+'%'+(LV.objective==='search'&&!P.hasObj?'  ·  '+LV.item+' → '+roomName(spots[objIdx].x):''));
          termResultT=1.6;
          if(LV.objective==='hack'&&objectiveDone())phone('objective');else phone('hacked');
        }
        setObjectiveText();P.spot=null;P.term=null;
      }
    }else{
      if(termResultT<=0)paintTerminal(null);
      if(P.searchP>0){
        var nearTarget=spot||term;
        if(P.searchTarget&&nearTarget&&nearTarget!==P.searchTarget){
          P.searchP=0;P.searchTarget=null;searchWrap.classList.add('hidden');
        }else{
          P.searchP=Math.max(0,P.searchP-dt*E.RULES.workDecay);
          if(P.searchP>0){searchWrap.classList.remove('hidden');searchBar.style.width=(P.searchP*100)+'%';}
          else{P.searchTarget=null;searchWrap.classList.add('hidden');}
        }
      }else searchWrap.classList.add('hidden');
      if(P.moving)withEngine(function(S){E.movePlayer(S,mv,P.sprinting,dt,my);});
    }
    updatePlayerAnim(dt);
    /* v395: the Lobby phone really rings — audible as you close
       in, stops when answered/left/paused (Settings PHONE RING) */
    if(window.XtrixPhoneRing){
      if(LV.exit==='phone'&&Math.abs(P.x-LV.finalPhoneX)<1100)
        XtrixPhoneRing.start('board1');
      else XtrixPhoneRing.stop('board1');}
    /* exits are checked before the Agent moves: reaching the phone
       or the elevator first is reaching it first */
    if(LV.exit==='phone'&&P.x>LV.finalPhoneX-44){
      if(window.XtrixPhoneRing)XtrixPhoneRing.stop('board1');
      dead=true;gameRunning=false;endDive(true,'Out clean ✓','');return;
    }
    if(LV.exit==='elevator'&&(objectiveDone()||freedDev())&&P.x>LV.elevatorX-48){
      /* Freed developer (unscored, any floor anyway): the lift is
         always theirs — objective-gating it meant D.L. could walk
         to the elevator in Freed mode and nothing ever happened */
      beginTransition('elevator',LV.id+1);return;
    }
    if((A.transformed||A.state==='glitch')&&P.x<LV.escapeX+44){
      beginTransition('escape',Math.max(1,LV.id-1));return;
    }
    var onCam=withEngine(function(S){return E.onCamera(S,LV.cameras,elapsed);});
    withEngine(function(S){E.updateTrace(S,dt,
      {working:P.searching,onCam:onCam,frozen:floorFrozen()});});
    if(onCam&&!floorFrozen()&&elapsed-camWarnT>2.6){
      camWarnT=elapsed;flash('⚠ CAM','var(--amber)');
      if(!traceMsg.cam){traceMsg.cam=true;phone('camera');}}
    traceBar.style.width=trace+'%';
    tracePct.textContent=Math.floor(trace)+'%'+(hunted?' ⚠':(onCam?' CAM':''));
    withEngine(function(S){E.updateDecoy(S,dt);});
    if(!floorFrozen()){updateWorkers(dt);updateAgent(dt);}
    /* frozen (Freed or developer test): the floor holds still,
       the player walks it; Trace holds too, as it always has */
  }
  /* ---------- sprite + scenery drawing ---------- */
  function drawFigure(x,feet,dir,ph,o){
    gx.save();if(o.alpha!=null)gx.globalAlpha=o.alpha;gx.translate(x,feet);gx.scale(dir*(o.scale||1),o.scale||1);
    var cr=o.crouch?12:0;
    var sw=o.moving?Math.sin(ph)*7:0,sw2=o.moving?Math.sin(ph+Math.PI)*7:0;
    gx.strokeStyle=o.pants;gx.lineWidth=6;gx.lineCap='round';
    gx.beginPath();gx.moveTo(0,-36+cr);gx.lineTo(sw,-2);gx.moveTo(0,-36+cr);gx.lineTo(sw2,-2);gx.stroke();
    gx.fillStyle='#080808';gx.fillRect(sw-2,-4,10,4);gx.fillRect(sw2-2,-4,10,4);
    var sway=o.moving?Math.sin(ph)*1.6:0;
    gx.fillStyle=o.coat;
    gx.beginPath();
    gx.moveTo(-8,-80+cr);gx.lineTo(8,-80+cr);gx.lineTo(11+sway,-30+cr);gx.lineTo(3,-30+cr);gx.lineTo(0,-58+cr);gx.lineTo(-3,-30+cr);gx.lineTo(-11+sway,-30+cr);gx.closePath();gx.fill();
    gx.strokeStyle='rgba(120,255,160,.35)';gx.lineWidth=1;
    gx.beginPath();gx.moveTo(-8,-80+cr);gx.lineTo(-11+sway,-30+cr);gx.stroke();
    if(o.agent){gx.fillStyle='#e9e9e9';gx.fillRect(-2.5,-78+cr,5,20);gx.fillStyle='#0d0d0d';gx.fillRect(-1.2,-78+cr,2.4,17);}
    else{gx.fillStyle='#1d2f24';gx.fillRect(-2,-78+cr,4,18);}
    var asw=o.moving?Math.sin(ph+Math.PI)*5:1;
    gx.strokeStyle=o.coat;gx.lineWidth=5;
    gx.beginPath();gx.moveTo(5,-74+cr);gx.lineTo(8+asw,-47+cr);gx.stroke();
    gx.beginPath();gx.moveTo(-5,-74+cr);gx.lineTo(-8-asw,-47+cr);gx.stroke();
    gx.fillStyle=o.skin;gx.beginPath();gx.arc(1,-90+cr,8,0,7);gx.fill();
    gx.fillStyle=o.hair;gx.beginPath();gx.arc(1,-93+cr,8,Math.PI,0);gx.fill();gx.fillRect(-7,-93+cr,16,3);
    if(o.longHair){gx.fillStyle=o.hair;gx.fillRect(-9,-94+cr,7,34);gx.beginPath();gx.arc(0,-92+cr,9,Math.PI,0);gx.fill();}
    if(o.accent){gx.fillStyle=o.accent;gx.fillRect(-2,-64+cr,4,3);}
    gx.fillStyle='#040404';gx.fillRect(-5,-91+cr,13,4);
    if(o.agent){gx.strokeStyle='#3a3a3a';gx.lineWidth=1;gx.beginPath();gx.moveTo(7,-88+cr);gx.quadraticCurveTo(12,-79+cr,8,-71+cr);gx.stroke();}
    gx.restore();
  }

  /* Runner animation: one repaired pose per state, brought alive with a
     real procedural cycle — delta-time stride phase eased between
     walk/sprint, contact squash + passing stretch, weight lean, turn
     squash instead of mirror-pop, pose crossfades, breathing idle,
     search/hack rhythm, hide settle, caught struggle, footstep dust.
     Visual only: speeds, catch distance and difficulty timings are
     untouched. Agent/worker animation is deliberately not changed. */
  var spriteImgs={},spriteTints={};
  var REDUCED_MOTION=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var MOTION=REDUCED_MOTION?0.35:1;
  var playerAnim=null;
  var dustPool=[];
  for(var dpi=0;dpi<24;dpi++)dustPool.push({x:0,age:9,life:0.45,vx:0});
  var dustIdx=0,lastStepCycle=0;
  function resetPlayerAnim(){
    playerAnim={pose:'idle',prevPose:null,fade:1,poseT:0,rate:0,lean:0,
      squash:0,visDir:1,turnT:0,turnFrom:1,breath:Math.random()*6};
    lastStepCycle=0;
    for(var i=0;i<dustPool.length;i++)dustPool[i].age=9;
  }
  resetPlayerAnim();
  function poseLean(pose){
    return pose==='run'?0.055:pose==='walk'?0.022:pose==='search'?0.06:
      pose==='hack'?0.042:pose==='crouch'?0.03:pose==='caught'?-0.07:0;
  }
  function updatePlayerAnim(dt){
    if(!P||dt<=0)return;
    var a=playerAnim,pose=runnerPose();
    if(pose!==a.pose){
      a.prevPose=a.pose;a.pose=pose;a.fade=0;a.poseT=0;
      /* anticipation / settle impulses, recovered by the spring below */
      if(pose==='walk'||pose==='run')a.squash=Math.max(a.squash,0.035);
      else if(pose==='idle')a.squash=Math.min(a.squash,-0.045);
      else if(pose==='crouch')a.squash=Math.min(a.squash,-0.055);
      else if(pose==='caught')a.squash=Math.max(a.squash,0.05);
    }
    a.poseT+=dt;
    a.fade=Math.min(1,a.fade+dt/0.09);
    a.breath+=dt;
    /* stride: phase rate eases walk<->sprint, phase itself never resets,
       so feet keep their place in the cycle across speed changes */
    var targetRate=P.moving?(P.sprinting?15:10.5):0;
    a.rate+=(targetRate-a.rate)*Math.min(1,dt*(P.moving?7:11));
    if(a.rate>0.01)P.phase+=dt*a.rate;
    /* footstep dust on each contact (phase crossing a multiple of PI) */
    var cyc=Math.floor(P.phase/Math.PI);
    if(P.moving&&cyc!==lastStepCycle){
      lastStepCycle=cyc;
      if(!REDUCED_MOTION){
        var d=dustPool[dustIdx];dustIdx=(dustIdx+1)%dustPool.length;
        d.x=P.x-P.dir*6;d.age=0;d.life=P.sprinting?0.55:0.4;
        d.vx=-P.dir*(P.sprinting?46:24);
      }
    }
    for(var i=0;i<dustPool.length;i++){
      var p=dustPool[i];
      if(p.age<p.life){p.age+=dt;p.x+=p.vx*dt;}
    }
    /* lean eases toward the state's weight; squash springs back */
    a.lean+=(poseLean(pose)*MOTION-a.lean)*Math.min(1,dt*9);
    a.squash+=(0-a.squash)*Math.min(1,dt*10);
    /* direction change: quick turn squash, flip at the midpoint */
    if(P.dir!==a.visDir&&a.turnT<=0){a.turnT=0.14;a.turnFrom=a.visDir;}
    if(a.turnT>0){
      a.turnT-=dt;
      if(a.turnT<=0.07)a.visDir=P.dir;
      if(a.turnT<=0){a.turnT=0;a.visDir=P.dir;}
    }
  }
  /* Transform for the current frame of the cycle. Contact = |sin| low
     (both feet down, squash), passing = |sin| high (stretch, airborne
     on sprint). Returns into a reused object: no per-frame allocation. */
  var animOut={bob:0,sway:0,lean:0,sx:1,sy:1,shadow:1};
  function playerTransform(){
    var a=playerAnim,pose=a.pose,o=animOut;
    var s=Math.sin(P.phase),lift=Math.abs(s);
    o.bob=0;o.sway=0;o.sx=1;o.sy=1;o.shadow=1;
    if(pose==='walk'||pose==='run'){
      var run=pose==='run';
      /* v189: cycle frames carry their own lift/stride; keep only a
         whisper of procedural motion so feet stay planted. */
      var cycArt=!!window.XtrixMotion;
      o.bob=cycArt?(-lift*0.8):(run?(-5.5-lift*3.6):(-lift*2.4));
      o.sway=s*(cycArt?0.4:(run?2.0:1.3));
      var cyc=(lift-0.5)*2; /* -1 contact .. +1 passing */
      o.sy=1+cyc*(cycArt?0.008:(run?0.035:0.022));
      o.sx=1-cyc*(cycArt?0.005:(run?0.02:0.013));
      o.shadow=1-lift*(run?0.34:0.16);
    }else if(pose==='idle'){
      o.bob=Math.sin(a.breath*1.7)*0.8;
      o.sway=Math.sin(a.breath*0.85)*0.7;
      o.sy=1+Math.sin(a.breath*1.7)*0.008;
    }else if(pose==='search'){
      var pulse=Math.abs(Math.sin(P.searchP*Math.PI*4));
      o.bob=-pulse*1.6;o.sway=Math.sin(P.searchP*Math.PI*8)*0.8;
      o.sy=1-pulse*0.02;
    }else if(pose==='hack'){
      var tap=Math.abs(Math.sin(a.poseT*9));
      o.bob=-tap*0.7;o.sway=Math.sin(a.poseT*18)*0.35;
    }else if(pose==='crouch'){
      o.bob=Math.sin(a.breath*1.3)*0.55;
      o.sy=1+Math.sin(a.breath*1.3)*0.01;
    }else if(pose==='caught'){
      var k=Math.max(0,1-caughtT*0.9);
      o.sway=Math.sin(caughtT*26)*3.2*k;
      o.bob=-Math.abs(Math.sin(caughtT*13))*2.4*k;
      o.sy=1+Math.sin(caughtT*26)*0.02*k;
    }
    o.bob*=MOTION;o.sway*=MOTION;
    o.sy=1+(o.sy-1)*MOTION;o.sx=1+(o.sx-1)*MOTION;
    /* settle/anticipation spring + turn squash */
    o.sy*=1+a.squash*MOTION;
    o.sx*=1-a.squash*0.6*MOTION;
    if(a.turnT>0){
      var tp=1-a.turnT/0.14;
      o.sx*=Math.max(0.12,Math.abs(Math.cos(tp*Math.PI)));
    }
    o.lean=a.lean+(pose==='walk'||pose==='run'?s*0.012*MOTION:0);
    return o;
  }
  function runnerPose(){
    if(caughtT>=0)return 'caught';
    if(P.hidden)return 'crouch';
    if(P.searching)return P.term?'hack':'search';
    if(P.sprinting)return 'run';
    if(P.moving)return 'walk';
    return 'idle';
  }
  function spriteImage(id,pose){
    var key=id+':'+pose;
    if(spriteImgs[key])return spriteImgs[key];
    var d=null;
    if(window.XtrixMotion){var mp=pose.split(':');
      if(mp.length===3)d=XtrixMotion.data[mp[0]]&&XtrixMotion.data[mp[0]][mp[1]]&&XtrixMotion.data[mp[0]][mp[1]][+mp[2]];}
    if(!d)d=id==='agent'?(window.XtrixAgentSprites&&XtrixAgentSprites[pose]):(window.XtrixRunnerSprites&&XtrixRunnerSprites[id]&&XtrixRunnerSprites[id][pose]);
    if(!d||typeof Image==='undefined')return null;
    var img=new Image();img._failed=false;
    img.onerror=function(){img._failed=true;};img.src=d.src;
    spriteImgs[key]=img;return img;
  }
  function tintedSprite(key,img,color){
    if(spriteTints[key])return spriteTints[key];
    var c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
    var x=c.getContext('2d');x.drawImage(img,0,0);
    x.globalCompositeOperation='source-in';x.fillStyle=color||'rgba(55,224,255,.88)';x.fillRect(0,0,c.width,c.height);
    spriteTints[key]=c;return c;
  }
  function drawRunnerPose(id,pose,tr,alpha){
    /* v189 real cycle frame for walk/run, phase-locked to ground
       speed; old single pose stays the fallback. */
    var mf=(pose==='walk'||pose==='run')&&window.XtrixMotion?
      XtrixMotion.frame(id,pose,P.phase):null;
    var d=mf||(window.XtrixRunnerSprites&&XtrixRunnerSprites[id]&&XtrixRunnerSprites[id][pose]);
    var img=mf?spriteImage(id,mf._key):spriteImage(id,pose);
    if(mf&&(!img||img._failed||!img.complete||!img.naturalWidth)){
      d=window.XtrixRunnerSprites&&XtrixRunnerSprites[id]&&XtrixRunnerSprites[id][pose];
      img=spriteImage(id,pose);mf=null;}
    if(!d||!img||img._failed||!img.complete||!img.naturalWidth)return false;
    gx.save();
    gx.globalAlpha=alpha;
    gx.translate(tr.sway,tr.bob);
    gx.scale(playerAnim.visDir*tr.sx,tr.sy);
    gx.rotate(tr.lean);
    var src=codeVision.on?tintedSprite(id+':'+(mf?mf._key:pose),img):img;
    gx.drawImage(src,-d.ax/2,-d.ay/2,img.naturalWidth/2,img.naturalHeight/2);
    gx.restore();return true;
  }
  function drawRunnerSprite(x,feet){
    var id=window.XtrixCharacters?XtrixCharacters.runnerId():'runnerM';
    var a=playerAnim,tr=playerTransform();
    /* footstep dust, behind the feet, grounded on the floor line */
    var cam=P.x-x;
    for(var i=0;i<dustPool.length;i++){
      var p=dustPool[i];
      if(p.age>=p.life)continue;
      var k=p.age/p.life;
      gx.fillStyle='rgba(157,184,163,'+(0.28*(1-k))+')';
      gx.beginPath();gx.ellipse(p.x-cam,feet+3-k*4,4+k*9,2+k*2.5,0,0,7);gx.fill();
    }
    gx.save();gx.translate(x,feet);
    /* v241: no contact shadow (D.L.) - feet on GROUND line */
    var ok=true;
    if(a.fade<1&&a.prevPose){
      /* sprint ghost: the outgoing pose trails as a motion smear */
      var ghost=a.pose==='run'?0.35:1;
      ok=drawRunnerPose(id,a.prevPose,tr,(1-a.fade)*ghost)&&ok;
    }
    ok=drawRunnerPose(id,a.pose,tr,(a.fade<1&&a.prevPose)?a.fade:1)&&ok;
    gx.restore();return ok;
  }

  /* Agent sprites: transformed Agent only. The untransformed host
     stays an ordinary code-drawn worker, so possession stays hidden. */
  /* v412 (D.L. phone Dec 27): pose/facing/phase are PER AGENT.
     Trace extras were drawn with the primary Agent's dir, so an
     extra passing the hidden door walked backwards. */
  function agentPose(X){
    X=X||A;
    if(caughtT>=0)return 'grab';
    if(X.state==='glitch')return 'transform';
    if(!X.moving)return 'idle';
    if(X.state==='chase')return 'chase';
    return 'walk';
  }
  function drawAgentSprite(x,feet,X){
    X=X||A;
    var pose=agentPose(X);
    /* v206 Kling Agent transform/grab (lazy, fallback below).
       Grab sheet is staged (Agent + male Runner): flag suppresses
       the separate player draw this frame. */
    if(window.XtrixKling&&(pose==='transform'||pose==='grab')){
      var male=!window.XtrixCharacters||!XtrixCharacters.runnerId||
        XtrixCharacters.runnerId()!=='runnerF';
      if(pose==='transform'){
        XtrixKling.load('agent-transform');
        var gp2=1-Math.max(0,Math.min(1,
          X.glitchT/E.tune({floor:LV.id}).transformTime));
        if(XtrixKling.draw(gx,'agent-transform',
            XtrixKling.frameFor(gp2),x,feet,118,X.dir,0.5))return true;
      }else if(male){
        XtrixKling.load('agent-grab');
        if(XtrixKling.draw(gx,'agent-grab',
            XtrixKling.frameFor(Math.min(1,caughtT/1.2)),
            x,feet,118,X.dir,0.36)){window.__klingStaged=true;return true;}
      }
    }
    var mf=pose==='chase'&&window.XtrixMotion?
      XtrixMotion.frame('agent','chase',X.phase):null;
    var d=mf||(window.XtrixAgentSprites&&XtrixAgentSprites[pose]);
    var img=mf?spriteImage('agent',mf._key):spriteImage('agent',pose);
    if(mf&&(!img||img._failed||!img.complete||!img.naturalWidth)){
      d=window.XtrixAgentSprites&&XtrixAgentSprites[pose];
      img=spriteImage('agent',pose);mf=null;}
    if(!d||!img||img._failed||!img.complete||!img.naturalWidth)return false;
    var bob=pose==='walk'?-Math.abs(Math.sin(X.phase))*2:
      pose==='chase'?(mf?-Math.abs(Math.sin(X.phase))*0.8:-5-Math.abs(Math.sin(X.phase))*3):0;
    gx.save();gx.translate(x,feet);
    gx.scale(X.dir<0?-1:1,1);
    if(pose==='chase')gx.rotate(0.025);
    var src=codeVision.on?tintedSprite('agent:'+(mf?mf._key:pose),img,'rgba(255,70,50,.92)'):img;
    gx.drawImage(src,-d.ax/2,-d.ay/2+bob,img.naturalWidth/2,img.naturalHeight/2);
    gx.restore();return true;
  }

  /* Prop sprites (D.L.'s generated art, js/prop-sprites.js). Every
     prop keeps its code-drawn fallback if the art is missing or
     still loading; hitboxes and gameplay never depend on sprites.
     CODE vision stays code-drawn nodes. */
  function propImage(name){
    var key='prop:'+name;
    if(spriteImgs[key])return spriteImgs[key];
    var d=window.XtrixPropSprites&&XtrixPropSprites[name];
    if(!d||typeof Image==='undefined')return null;
    var img=new Image();img._failed=false;
    img.onerror=function(){img._failed=true;};img.src=d.src;
    spriteImgs[key]=img;return img;
  }
  /* Draw centered on cx, bottom on the baseline, h tall; width from
     the art's aspect, clamped so wide art never swallows the floor. */
  function drawPropSprite(name,cx,bottom,h,maxW){
    var img=propImage(name);
    if(!img||img._failed||!img.complete||!img.naturalWidth)return false;
    var w=h*img.naturalWidth/img.naturalHeight;
    if(maxW&&w>maxW)w=maxW;
    gx.drawImage(img,cx-w/2,bottom-h,w,h);
    return true;
  }
  /* v233 (D.L.: too tall): heights -20% game-wide, uniform
     scale, width natural ratio. v232 models, 4 states from
     assets/server-sprites/server-data.js, same scale/baseline. */
  function drawServerSprite(state,cx,bottom,h,alpha){
    var set=window.XTRIX_SERVER_SPRITES,src=set&&set[state];
    if(!src)return false;
    var key='server:'+state;
    if(!spriteImgs[key]){var im=new Image();im._failed=false;
      im.onerror=function(){im._failed=true;};im.src=src;spriteImgs[key]=im;}
    var img=spriteImgs[key];
    if(img._failed||!img.complete||!img.naturalWidth)return false;
    var w=h*img.naturalWidth/img.naturalHeight;
    gx.save();if(alpha!=null)gx.globalAlpha=alpha;
    gx.drawImage(img,cx-w/2,bottom-h,w,h);gx.restore();return true;
  }
  function drawProp(s,cam,t){
    var x=s.x-cam;if(x<-70||x>GW+70)return;
    gx.save();gx.translate(x,FLOOR+4); /* v243: pushed back, base right below long green floor line (FLOOR); characters feet GROUND=FLOOR+18 walk in front */
    if(s.kind==='desk'){
      var dg=gx.createLinearGradient(0,-86,0,0);
      dg.addColorStop(0,'#55483a');dg.addColorStop(.6,'#3a2e22');dg.addColorStop(1,'#201812');
      gx.fillStyle=dg;gx.fillRect(-44,-54,88,8); /* desktop */
      gx.fillStyle='rgba(255,220,170,.3)';gx.fillRect(-44,-54,88,2);
      gx.fillStyle='#2a2018';gx.fillRect(-41,-46,30,46);gx.fillRect(12,-46,28,46); /* pedestals */
      gx.strokeStyle='rgba(0,0,0,.65)';
      for(var dr=0;dr<3;dr++){gx.strokeRect(-37,-42+dr*14,22,11);gx.strokeRect(16,-42+dr*14,20,11);
        gx.fillStyle='#a08a64';gx.fillRect(-29,-37+dr*14,7,2);gx.fillRect(23,-37+dr*14,7,2);}
      gx.fillStyle='#0a0f0c';gx.fillRect(-20,-86,40,27); /* monitor */
      gx.strokeStyle='#2f5a38';gx.strokeRect(-20,-86,40,27);
      var mg2=gx.createLinearGradient(0,-86,0,-59);
      mg2.addColorStop(0,'rgba(70,255,122,.32)');mg2.addColorStop(1,'rgba(70,255,122,.07)');
      gx.fillStyle=mg2;gx.fillRect(-18,-84,36,23);
      gx.fillStyle='#46ff7a';gx.fillRect(-14,-79,22,2);gx.fillRect(-14,-73,15,2);gx.fillRect(-14,-67,19,2);
      gx.fillStyle='#151a16';gx.fillRect(-3,-59,6,5);gx.fillRect(-14,-55,28,2); /* stand */
      gx.fillStyle='#2c332c';gx.fillRect(20,-60,18,6); /* keyboard */
      gx.fillStyle='#d8e8da';gx.fillRect(-40,-59,13,5); /* papers */
      gx.fillStyle='#7a2e2e';gx.fillRect(28,-66,5,12); /* mug/book */
    }else if(s.kind==='copier'){
      var cg=gx.createLinearGradient(-30,0,30,0);
      cg.addColorStop(0,'#39413c');cg.addColorStop(.45,'#6e7a6e');cg.addColorStop(.75,'#525e54');cg.addColorStop(1,'#2c332e');
      gx.fillStyle=cg;gx.beginPath();gx.moveTo(-30,0);gx.lineTo(-30,-58);gx.lineTo(-22,-78);gx.lineTo(24,-78);gx.lineTo(30,-66);gx.lineTo(30,0);gx.closePath();gx.fill();
      gx.fillStyle='#232a25';gx.fillRect(-24,-78,50,10); /* scanner lid */
      gx.fillStyle='rgba(255,255,255,.22)';gx.fillRect(-22,-70,46,2);
      gx.fillStyle='#eef4e8';gx.fillRect(-16,-84,30,7); /* feeder paper */
      gx.strokeStyle='rgba(0,0,0,.35)';gx.strokeRect(-16,-84,30,7);
      gx.fillStyle='#141a15';gx.fillRect(-20,-50,40,11); /* output slot */
      gx.fillStyle='#f2f6ec';gx.beginPath();gx.moveTo(-15,-49);gx.lineTo(15,-49);gx.lineTo(19,-36);gx.lineTo(-11,-36);gx.closePath();gx.fill(); /* paper out */
      gx.strokeStyle='rgba(0,0,0,.3)';gx.beginPath();gx.moveTo(-8,-44);gx.lineTo(13,-44);gx.moveTo(-7,-40);gx.lineTo(15,-40);gx.stroke();
      gx.fillStyle='#313a33';gx.fillRect(-22,-30,44,22); /* paper drawer */
      gx.strokeStyle='rgba(0,0,0,.55)';gx.strokeRect(-22,-30,44,22);
      gx.fillStyle='#9aa79c';gx.fillRect(-8,-20,16,3); /* drawer handle */
      gx.fillStyle='#0d130e';gx.fillRect(10,-66,16,10); /* control panel */
      gx.fillStyle='#46ff7a';gx.fillRect(12,-63,8,2);gx.fillStyle='#ffb340';gx.fillRect(22,-63,2,2);
      gx.fillStyle='rgba(255,255,255,.14)';gx.fillRect(-30,-58,4,58); /* side light */
      gx.fillStyle='rgba(0,0,0,.45)';gx.fillRect(-30,-5,60,5); /* plinth */
    }else if(s.kind==='cabinet'){
      gx.fillStyle='#4a524a';gx.fillRect(-20,-84,40,84);
      gx.strokeStyle='#20261f';for(var i=0;i<4;i++){gx.strokeRect(-16,-80+i*20,32,16);gx.fillStyle='#20261f';gx.fillRect(-4,-72+i*20,8,3);}
    }else if(s.kind==='safe'){
      gx.fillStyle='#23282a';gx.fillRect(-22,-62,44,62);gx.strokeStyle='#4a555a';gx.strokeRect(-18,-58,36,54);
      gx.beginPath();gx.arc(0,-34,9,0,7);gx.stroke();gx.fillStyle='#ffb340';gx.fillRect(-2,-56,4,4);
    }else if(s.kind==='plant'){
      gx.fillStyle='#6b4a2f';gx.fillRect(-13,-22,26,22);
      gx.strokeStyle='#2e8b47';gx.lineWidth=3;
      for(var j=-2;j<=2;j++){gx.beginPath();gx.moveTo(0,-22);gx.quadraticCurveTo(j*7,-44,j*11,-56-Math.abs(j)*2);gx.stroke();}
    }else if(s.kind==='server'){
      if(!drawServerSprite('normal',0,0,118)){ /* height fine (D.L.), base grounded */
      gx.fillStyle='#141a16';gx.fillRect(-24,-96,48,96);gx.strokeStyle='#2f5a38';gx.strokeRect(-24,-96,48,96);
      for(var r=0;r<6;r++){gx.fillStyle=(Math.floor(t*2)+r)%3?'#1d7a38':'#46ff7a';gx.fillRect(-18,-88+r*15,5,5);gx.fillStyle='#223528';gx.fillRect(-9,-88+r*15,26,3);}}
    }else if(s.kind==='locker'){
      gx.fillStyle='#3d4a42';gx.fillRect(-24,-88,48,88);
      gx.strokeStyle='#1c231e';gx.strokeRect(-20,-84,18,80);gx.strokeRect(2,-84,18,80);
      gx.fillStyle='#141a16';gx.fillRect(-16,-76,10,3);gx.fillRect(6,-76,10,3);
    }else{
      gx.fillStyle='#39413a';for(var b=0;b<3;b++)gx.fillRect(-30,-30-b*24,60,5);
      gx.fillStyle='#5a4632';gx.fillRect(-26,-52,16,20);gx.fillStyle='#31435a';gx.fillRect(-4,-76,18,20);gx.fillStyle='#59323a';gx.fillRect(12,-52,14,20);
    }
    gx.fillStyle='rgba(255,255,255,.13)';gx.fillRect(-30,-97,60,2); /* rim light */
    /* per-floor prop reskin accents */
    var pwin=LV.theme&&LV.theme.win;
    if(pwin==='slit'){ /* security: hazard band + red tag */
      gx.fillStyle='rgba(255,179,64,.75)';gx.fillRect(-30,-14,60,5);
      gx.fillStyle='rgba(0,0,0,.7)';for(var hb=-28;hb<28;hb+=12)gx.fillRect(hb,-14,6,5);
      gx.fillStyle='#ff3b30';gx.fillRect(20,-92,8,12);
    }else if(pwin==='racks'){ /* servers: cable bundle dropping to floor */
      gx.strokeStyle='rgba(55,224,255,.5)';gx.lineWidth=2;
      gx.beginPath();gx.moveTo(-24,-70);gx.quadraticCurveTo(-38,-34,-30,0);gx.stroke();
      gx.strokeStyle='rgba(70,255,122,.4)';
      gx.beginPath();gx.moveTo(24,-60);gx.quadraticCurveTo(36,-28,28,0);gx.stroke();gx.lineWidth=1;
    }else if(pwin==='atrium'){ /* lobby: gold trim + rope line */
      gx.fillStyle='rgba(255,179,64,.55)';gx.fillRect(-30,-6,60,3);
      gx.strokeStyle='rgba(180,40,50,.8)';gx.lineWidth=3;
      gx.beginPath();gx.moveTo(-34,-34);gx.quadraticCurveTo(0,-22,34,-34);gx.stroke();gx.lineWidth=1;
      gx.fillStyle='#c9a227';gx.fillRect(-36,-40,4,40);gx.fillRect(32,-40,4,40);
    }
    if(s.searched){gx.fillStyle='rgba(0,0,0,.38)';if(s.kind==='server')gx.fillRect(-25,-118,50,120);else gx.fillRect(-32,-98,64,98);}
    gx.restore();
    if(!s.searchable){}
    else if(s.searched){
      gx.fillStyle='rgba(140,160,145,.75)';gx.font='10px monospace';gx.textAlign='center';
      gx.fillText('✓',x,FLOOR+4-((s.kind==='server'?118:86)+8));
    }else{
      /* v238: small marker tied just above this prop's own top */
      var topH=s.kind==='server'?118:s.kind==='cabinet'||s.kind==='locker'?88:
        s.kind==='desk'?86:s.kind==='copier'?78:s.kind==='safe'?62:80;
      var bob=Math.sin(t*3+s.x)*1.5,my=FLOOR+4-topH-9+bob;
      gx.strokeStyle='rgba(70,255,122,.45)';gx.lineWidth=1;
      gx.beginPath();gx.moveTo(x,my+4);gx.lineTo(x,FLOOR+4-topH-1);gx.stroke();
      gx.fillStyle='rgba(70,255,122,'+(0.14+0.08*Math.sin(t*3+s.x))+')';
      gx.beginPath();gx.arc(x,my,6,0,7);gx.fill();
      gx.fillStyle='#46ff7a';gx.save();gx.translate(x,my);gx.rotate(Math.PI/4);gx.fillRect(-2.5,-2.5,5,5);gx.restore();
    }
  }
  function ph(a,b){var x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x);}
  var CITY_LAYERS=[
    {f:.25,bw:54,min:.34,rng:.30,s:1,col:'#0a2214',win:0},
    {f:.32,bw:44,min:.26,rng:.34,s:2,col:'#0d2e1c',win:1},
    {f:.38,bw:38,min:.18,rng:.40,s:3,col:'#103a24',win:2}
  ];
  /* v238 (D.L.): Board 5 painted city through the office glass.
     Lazy-loads assets/board5-background/bg-data.js once (never
     precached); code city below stays as the loading fallback. */
  var citySky=null,citySkyTried=false;
  function loadCitySky(){
    if(citySkyTried||typeof document==='undefined')return;
    citySkyTried=true;
    var done=function(){
      var set=window.XTRIX_BOARD5_BG,src=set&&(typeof set==='string'?set:set.sky);
      if(!src)return;
      var im=new Image();im._failed=false;
      im.onerror=function(){im._failed=true;};im.src=src;citySky=im;};
    if(window.XTRIX_BOARD5_BG)done();
    else{var sc=document.createElement('script');
      sc.src='assets/board5-background/bg-data.js?v=243';
      sc.onload=done;document.head.appendChild(sc);}
  }
  function drawCity(cam,t,x0,y0,w,h,idx,wx){
    loadCitySky();
    gx.save();gx.beginPath();gx.rect(x0,y0,w,h);gx.clip();
    if(citySky&&!citySky._failed&&citySky.complete&&citySky.naturalWidth){
      /* skyline parallax 0.22: city drifts far slower than the
         interior; mirrored tiling, clipped to the pane */
      var iw=citySky.naturalWidth,ih=citySky.naturalHeight;
      var dh=h*1.55,dw=dh*iw/ih;
      /* v240: ONE continuous panorama across every pane - phase is
         world-anchored (wx), so neighbouring windows show different
         city, never the same poster twice. Parallax .22. */
      var phase=(wx||0)-(REDUCED_MOTION?0:cam*.78);
      var first=Math.floor(phase/dw)-1;
      gx.fillStyle='#06120c';gx.fillRect(x0,y0,w,h);
      gx.globalAlpha=.62; /* dimmer/desat: night city behind glass, not a poster */
      for(var ti=first;(ti+1)*dw-phase<w+dw;ti++){
        var tx=x0+ti*dw-phase;
        if(Math.abs(ti%2)===1){gx.save();gx.translate(tx+dw,0);gx.scale(-1,1);
          gx.drawImage(citySky,0,y0+h-dh,dw,dh);gx.restore();}
        else gx.drawImage(citySky,tx,y0+h-dh,dw,dh);
      }
      gx.globalAlpha=1;
      /* glass: dark tint + diagonal reflection over the city */
      gx.fillStyle='rgba(8,26,18,.42)';gx.fillRect(x0,y0,w,h);
      var refl=gx.createLinearGradient(x0,y0,x0+w,y0+h);
      refl.addColorStop(0,'rgba(220,255,235,.13)');refl.addColorStop(.35,'rgba(220,255,235,0)');
      refl.addColorStop(.7,'rgba(220,255,235,.07)');refl.addColorStop(1,'rgba(220,255,235,0)');
      gx.fillStyle=refl;gx.fillRect(x0,y0,w,h);
      var hz2=gx.createLinearGradient(0,y0+h*.55,0,y0+h);
      hz2.addColorStop(0,'rgba(70,255,122,0)');hz2.addColorStop(1,'rgba(70,255,122,.07)');
      gx.fillStyle=hz2;gx.fillRect(x0,y0+h*.55,w,h*.45);
      gx.restore();return;
    }
    var sg=gx.createLinearGradient(0,y0,0,y0+h);
    sg.addColorStop(0,'#010703');sg.addColorStop(.6,'#082414');sg.addColorStop(1,'#14502c');
    gx.fillStyle=sg;gx.fillRect(x0,y0,w,h);
    /* stars */
    for(var k=0;k<16;k++){
      var stx=x0+((((k*53)-cam*.02)%w)+w)%w,sty=y0+4+((k*29)%Math.floor(h*.45));
      gx.fillStyle='rgba(214,255,224,'+(.25+.35*Math.abs(Math.sin(t*1.6+k)))+')';gx.fillRect(stx,sty,1.5,1.5);
    }
    /* moon */
    if(idx%3===1){
      var mx=x0+w*.68-((cam*.03)%20),my=y0+h*.2;
      var mg=gx.createRadialGradient(mx,my,2,mx,my,34);mg.addColorStop(0,'rgba(214,255,224,.35)');mg.addColorStop(1,'rgba(214,255,224,0)');
      gx.fillStyle=mg;gx.fillRect(mx-34,my-34,68,68);
      gx.fillStyle='#d6ffe0';gx.beginPath();gx.arc(mx,my,11,0,7);gx.fill();
      gx.fillStyle='rgba(8,36,20,.35)';gx.beginPath();gx.arc(mx-3,my-2,3,0,7);gx.fill();gx.beginPath();gx.arc(mx+4,my+3,2,0,7);gx.fill();
    }
    /* skyline layers */
    for(var li=0;li<CITY_LAYERS.length;li++){
      var L=CITY_LAYERS[li],off=cam*L.f;
      var i0=Math.floor((x0+off)/L.bw)-1,i1=Math.floor((x0+w+off)/L.bw)+1;
      for(var i=i0;i<=i1;i++){
        var hh=ph(i,L.s),bh=h*(L.min+L.rng*hh),bx=i*L.bw-off,by=y0+h-bh;
        gx.fillStyle=L.col;gx.fillRect(bx,by,L.bw-3,bh);
        if(L.win){
          for(var wy=by+7;wy<y0+h-5;wy+=L.win===2?9:11){
            for(var wx2=bx+4;wx2<bx+L.bw-9;wx2+=L.win===2?8:10){
              var hv=ph(wx2*.37+i,wy*.21+L.s);
              if(hv>.55&&!(hv>.96&&Math.sin(t*3+hv*50)>0)){
                gx.fillStyle=hv>.93?'rgba(255,179,64,.55)':'rgba(70,255,122,'+(L.win===2?.5:.3)+')';
                gx.fillRect(wx2,wy,3,L.win===2?4:3);
              }
            }
          }
        }
        if(hh>.78){
          gx.fillStyle=L.col;gx.fillRect(bx+L.bw/2-2,by-14,2,14);
          if(Math.floor(t*1.3+i)%2)gx.fillStyle='#ff3b30';else gx.fillStyle='#5a1410';
          gx.fillRect(bx+L.bw/2-3,by-17,4,4);
        }
      }
    }
    /* street haze */
    var hz=gx.createLinearGradient(0,y0+h*.55,0,y0+h);hz.addColorStop(0,'rgba(70,255,122,0)');hz.addColorStop(1,'rgba(70,255,122,.16)');
    gx.fillStyle=hz;gx.fillRect(x0,y0+h*.55,w,h*.45);
    gx.restore();
  }
  function drawOffice(cam,t){
    var TH=LV.theme||{wall:'#0c1610',wall2:'#122419',floor:'#182119',accent:'#46ff7a',win:'city',light:'rgba(210,255,220,.16)'};
    var grd=gx.createLinearGradient(0,0,0,GH);
    grd.addColorStop(0,TH.wall);grd.addColorStop(.72,TH.wall2);grd.addColorStop(1,'#0a0f0b');
    gx.fillStyle=grd;gx.fillRect(0,0,GW,GH);
    /* wall panel seams = mid parallax layer 0.70 (Cliff plan) + baseboard + ceiling shadow */
    gx.strokeStyle='rgba(0,0,0,.28)';gx.lineWidth=1;
    for(var wp=-((cam*(REDUCED_MOTION?1:.70))%190);wp<GW;wp+=190){gx.beginPath();gx.moveTo(wp,0);gx.lineTo(wp,FLOOR);gx.stroke();}
    gx.strokeStyle='rgba(255,255,255,.045)';
    for(var wp2=-((cam*(REDUCED_MOTION?1:.70))%190)+2;wp2<GW;wp2+=190){gx.beginPath();gx.moveTo(wp2,0);gx.lineTo(wp2,FLOOR);gx.stroke();}
    gx.fillStyle='rgba(0,0,0,.5)';gx.fillRect(0,FLOOR-10,GW,10);
    gx.globalAlpha=.35;gx.fillStyle=TH.accent;gx.fillRect(0,FLOOR-11,GW,1);gx.globalAlpha=1;
    var csh=gx.createLinearGradient(0,0,0,54);
    csh.addColorStop(0,'rgba(0,0,0,.55)');csh.addColorStop(1,'rgba(0,0,0,0)');
    gx.fillStyle=csh;gx.fillRect(0,0,GW,54);
    /* per-floor backdrop: each level reads different at a glance */
    if(TH.win==='city'||TH.win==='atrium'){
    /* windows with Board 5 city through glass (atrium = taller, wider, gold trim) */
    var wstep=TH.win==='atrium'?460:380,ww=TH.win==='atrium'?300:220,wtop=TH.win==='atrium'?24:40;
    for(var wx=80;wx<WORLD;wx+=wstep){
      var sx=wx-cam;if(sx<-340||sx>GW+40)continue;
      var wh=Math.max(120,FLOOR-(TH.win==='atrium'?120:168));
      drawCity(cam,t,sx,wtop,ww,wh,Math.round(wx/wstep),wx);
      gx.fillStyle='rgba(255,255,255,.05)';gx.beginPath();gx.moveTo(sx,wtop);gx.lineTo(sx+90,wtop);gx.lineTo(sx+20,wtop+wh);gx.lineTo(sx,wtop+wh);gx.closePath();gx.fill();
      gx.strokeStyle=TH.accent;gx.globalAlpha=.55;gx.lineWidth=2;gx.strokeRect(sx,wtop,ww,wh);
      gx.beginPath();gx.moveTo(sx+ww/2,wtop);gx.lineTo(sx+ww/2,wtop+wh);
      gx.moveTo(sx,wtop+wh*.45);gx.lineTo(sx+ww,wtop+wh*.45);gx.stroke();gx.globalAlpha=1;
      gx.fillStyle='#1b2a1f';gx.fillRect(sx-6,wtop+wh,ww+12,6);
      var shaft=gx.createLinearGradient(0,wtop+wh,0,FLOOR+18);
      shaft.addColorStop(0,'rgba(160,255,190,.06)');shaft.addColorStop(1,'rgba(160,255,190,0)');
      gx.fillStyle=shaft;gx.beginPath();
      gx.moveTo(sx+18,wtop+wh);gx.lineTo(sx+ww-30,wtop+wh);
      gx.lineTo(sx+ww+36,FLOOR+18);gx.lineTo(sx+52,FLOOR+18);gx.closePath();gx.fill();
    }
    if(TH.win==='atrium'){ /* marble columns between windows */
      for(var colx=40;colx<WORLD;colx+=460){var csx=colx-cam;if(csx<-60||csx>GW+60)continue;
        gx.fillStyle='#2a2f28';gx.fillRect(csx,0,34,FLOOR);
        gx.fillStyle='rgba(255,179,64,.35)';gx.fillRect(csx,0,3,FLOOR);gx.fillRect(csx+31,0,3,FLOOR);
        gx.fillStyle='#3a4038';gx.fillRect(csx-4,0,42,18);gx.fillRect(csx-4,FLOOR-16,42,16);}
    }
    }else if(TH.win==='slit'){ /* SECURITY: slit windows + monitor wall */
      for(var mx2=120;mx2<WORLD;mx2+=520){var msx=mx2-cam;if(msx<-420||msx>GW+40)continue;
        gx.fillStyle='#0a0e14';gx.fillRect(msx,34,340,26);
        gx.strokeStyle='rgba(255,59,48,.5)';gx.lineWidth=2;gx.strokeRect(msx,34,340,26);
        for(var mb=0;mb<8;mb++)drawCity(cam,t,msx+6+mb*42,38,36,18,mb+Math.round(mx2/520),mx2+mb*42);
        for(var mon=0;mon<6;mon++){var mox=msx+mon*58,moy=86+(mon%2)*52;
          gx.fillStyle='#0d1218';gx.fillRect(mox,moy,50,38);
          gx.strokeStyle=mon%3?'rgba(90,160,255,.55)':'rgba(255,59,48,.65)';gx.lineWidth=1;gx.strokeRect(mox,moy,50,38);
          gx.fillStyle='rgba(120,200,255,.5)';
          for(var ml=0;ml<4;ml++)gx.fillRect(mox+5,moy+6+ml*8,18+((mon*13+ml*17)%20),2);
          if(mon%3===0){gx.fillStyle=(Math.floor(t*2)%2)?'#ff3b30':'#7a1d16';gx.beginPath();gx.arc(mox+44,moy+6,2.5,0,7);gx.fill();}}
      }
    }else if(TH.win==='racks'){ /* SERVERS: no windows, rack rows + cable trays + cold mist */
      /* v232: background rack row = new server models, dimmed
         behind the gameplay layer (was code-drawn rack rows). */
      for(var rk=60;rk<WORLD;rk+=150){var rsx=rk-cam;if(rsx<-160||rsx>GW+40)continue;
        if(!drawServerSprite('normal',rsx+59,FLOOR+6,Math.min(150,(FLOOR-44)*.62),.42)){
        gx.fillStyle='#0a1214';gx.fillRect(rsx,52,118,FLOOR-52);
        gx.strokeStyle='rgba(55,224,255,.28)';gx.lineWidth=1;gx.strokeRect(rsx,52,118,FLOOR-52);}}
      gx.strokeStyle='rgba(55,224,255,.35)';gx.lineWidth=3;
      gx.beginPath();gx.moveTo(0,34);gx.lineTo(GW,34);gx.stroke();
      gx.lineWidth=1;gx.beginPath();gx.moveTo(0,42);gx.lineTo(GW,42);gx.stroke();
      for(var mist=0;mist<7;mist++){var mxx=((mist*211-cam*.4)%(GW+240)+(GW+240))%(GW+240)-120;
        gx.fillStyle='rgba(160,230,255,.05)';gx.beginPath();gx.ellipse(mxx,FLOOR-26-(mist%3)*16,110,20,0,0,7);gx.fill();}
    }
    /* mid parallax 0.70: glass partitions + desk silhouettes drift
       slower than the gameplay layer (doors/phones/terminals/people
       exact 1.0, drawn later and never covered by this layer) */
    if(!REDUCED_MOTION){
      for(var mp=-((cam*.70)%520);mp<GW+120;mp+=520){
        gx.fillStyle='rgba(120,220,190,.07)';
        gx.fillRect(mp,54,96,FLOOR-54);
        gx.strokeStyle='rgba(160,255,210,.14)';gx.lineWidth=1;
        gx.strokeRect(mp,54,96,FLOOR-54);
        gx.beginPath();gx.moveTo(mp+48,54);gx.lineTo(mp+48,FLOOR);
        gx.stroke();
        gx.fillStyle='rgba(4,12,8,.18)';
        gx.fillRect(mp+118,FLOOR-8,120,8);
      }
    }
    /* ceiling light strips + cones + floor pools */
    for(var lx=40;lx<WORLD;lx+=300){var lsx=lx-cam;if(lsx<-220||lsx>GW+220)continue;
      var cone=gx.createLinearGradient(0,22,0,FLOOR);
      cone.addColorStop(0,TH.light);cone.addColorStop(1,'rgba(0,0,0,0)');
      gx.fillStyle=cone;gx.beginPath();
      gx.moveTo(lsx,22);gx.lineTo(lsx+120,22);gx.lineTo(lsx+190,FLOOR);gx.lineTo(lsx-70,FLOOR);gx.closePath();gx.fill();
      gx.fillStyle=TH.light;gx.beginPath();gx.ellipse(lsx+60,FLOOR+16,110,13,0,0,7);gx.fill();
      gx.fillRect(lsx,16,120,6);
      gx.fillStyle='rgba(255,255,255,.5)';gx.fillRect(lsx+4,17,112,2);
      gx.fillStyle='rgba(230,255,238,.35)';
      for(var dm=0;dm<7;dm++){var dmx=lsx+14+((dm*53+lx)%96)+Math.sin(t*.7+dm*1.7+lx)*5,
        dmy=34+((dm*61+Math.floor(t*9)*(dm%3+1))%(FLOOR-70));
        gx.fillRect(dmx,dmy,1.6,1.6);}}
    /* floor sheen: bright seam fading down the strip */
    var sheen=gx.createLinearGradient(0,FLOOR,0,GH);
    sheen.addColorStop(0,'rgba(255,255,255,.07)');sheen.addColorStop(.4,'rgba(255,255,255,0)');sheen.addColorStop(1,'rgba(0,0,0,.35)');
    gx.fillStyle=sheen;gx.fillRect(0,FLOOR,GW,GH-FLOOR);
    var rooms=LV.rooms; /* labels drawn at end of drawOffice, front layer */
    /* floor */
    gx.fillStyle=TH.floor;gx.fillRect(0,FLOOR,GW,GH-FLOOR);
    gx.globalAlpha=.5;gx.fillStyle=TH.accent;gx.fillRect(0,FLOOR,GW,2);gx.globalAlpha=1;
    if(TH.win==='atrium'){ /* marble checker */
      for(var chk=0;chk<GW/64+1;chk++)for(var crow=0;crow<3;crow++){
        if((chk+crow+Math.floor(cam/64))%2)continue;
        gx.fillStyle='rgba(230,225,205,.10)';
        gx.fillRect(chk*64-(cam%64),FLOOR+crow*((GH-FLOOR)/3),64,(GH-FLOOR)/3);}
    }else if(TH.win==='slit'){ /* hazard stripe along the checkpoint line */
      for(var hz2=-((cam)%44);hz2<GW;hz2+=44){
        gx.fillStyle='rgba(255,179,64,.5)';gx.beginPath();
        gx.moveTo(hz2,FLOOR+8);gx.lineTo(hz2+22,FLOOR+8);gx.lineTo(hz2+12,FLOOR+20);gx.lineTo(hz2-10,FLOOR+20);gx.closePath();gx.fill();}
    }else if(TH.win==='racks'){ /* raised-floor grid, cyan seams */
      gx.strokeStyle='rgba(55,224,255,.22)';
      for(var gx2=-((cam)%56);gx2<GW;gx2+=56){gx.beginPath();gx.moveTo(gx2,FLOOR);gx.lineTo(gx2-10,GH);gx.stroke();}
      gx.beginPath();gx.moveTo(0,FLOOR+(GH-FLOOR)/2);gx.lineTo(GW,FLOOR+(GH-FLOOR)/2);gx.stroke();
    }
    gx.strokeStyle='rgba(0,0,0,.35)';
    for(var fx=-((cam)%90);fx<GW;fx+=90){gx.beginPath();gx.moveTo(fx,FLOOR+4);gx.lineTo(fx-14,GH);gx.stroke();}
    /* hide zones: real closed doors, themed per floor. The Runner
       is BEHIND the occupied one — no body is drawn at all, and the
       Agent walks in front of it when he bypasses. */
    for(var hi=0;hi<hides.length;hi++){
      var hx=hides[hi].x-cam;if(hx<-70||hx>GW+70)continue;
      var occupied=P.hidden&&Math.abs(P.x-hides[hi].x)<4;
      var doorName=TH.win==='racks'?'hideDoorServers':TH.win==='slit'?'hideDoorSecurity':TH.win==='atrium'?'hideDoorLobby':'hideDoorOffice';
      /* v238: door 140 tall (1.19x human 118), base on the
         base FLOOR+4 right below green line, framed */
      gx.fillStyle='rgba(0,0,0,.5)';gx.fillRect(hx-40,FLOOR-124,80,128);
      gx.fillStyle=TH.wall2;gx.fillRect(hx-37,FLOOR-122,74,126);
      if(drawPropSprite(doorName,hx,FLOOR+4,126,76)){
        if(occupied){gx.strokeStyle='#46ff7a';gx.lineWidth=2;gx.strokeRect(hx-34,FLOOR-120,68,124);gx.lineWidth=1;}
      }else{
      gx.fillStyle='rgba(0,0,0,.45)';gx.fillRect(hx-36,FLOOR-164,72,168); /* frame */
      gx.fillStyle=TH.wall2;gx.fillRect(hx-33,FLOOR-162,66,166);
      gx.strokeStyle=occupied?'#46ff7a':TH.accent;gx.globalAlpha=occupied?1:.45;gx.lineWidth=occupied?2:1;
      gx.strokeRect(hx-33,FLOOR-162,66,166);gx.globalAlpha=1;gx.lineWidth=1;
      gx.fillStyle=TH.wall;gx.fillRect(hx-27,FLOOR-156,54,160); /* door leaf, base FLOOR+4 */
      gx.strokeStyle='rgba(0,0,0,.6)';
      gx.strokeRect(hx-20,FLOOR-148,40,52);gx.strokeRect(hx-20,FLOOR-86,40,58); /* panels */
      gx.strokeStyle='rgba(255,255,255,.10)';
      gx.strokeRect(hx-19,FLOOR-147,38,50);gx.strokeRect(hx-19,FLOOR-85,38,56);
      if(TH.win==='racks'){gx.fillStyle='rgba(55,224,255,.5)';for(var dv=0;dv<4;dv++)gx.fillRect(hx-16,FLOOR-142+dv*7,32,2);}
      else if(TH.win==='slit'){gx.fillStyle='rgba(255,80,64,.55)';gx.fillRect(hx-27,FLOOR-114,54,5);}
      else if(TH.win==='atrium'){gx.fillStyle='rgba(255,179,64,.35)';gx.fillRect(hx-27,FLOOR-162,54,4);}
      gx.fillStyle=occupied?'#46ff7a':'#9db8a3';
      gx.beginPath();gx.arc(hx+19,FLOOR-90,3.5,0,7);gx.fill(); /* handle */
      gx.fillRect(hx+19,FLOOR-91.5,8,3);
      }
      if(occupied){ /* light under the door: someone is in there */
        gx.fillStyle='rgba(70,255,122,.75)';gx.fillRect(hx-27,FLOOR-2,54,2);
      }else{
        gx.fillStyle='rgba(157,184,163,.8)';gx.font='10px monospace';gx.textAlign='center';
        gx.fillText('↓',hx,FLOOR-130);
      }
    }
    /* hackable terminals — they run the trace; hacking one burns it */
    for(var ti=0;ti<terms.length;ti++){
      var tx2=terms[ti].x-cam;if(tx2<-70||tx2>GW+70)continue;
      gx.save();gx.translate(tx2,FLOOR+4); /* v243 base below green line */
      if(!drawServerSprite(terms[ti].hacked?'hacked':(P.term===terms[ti]&&P.searchP>0?'core':'normal'),0,0,118)){
      gx.fillStyle='#2c352e';gx.fillRect(-20,-40,40,6);gx.fillRect(-3,-34,6,34);
      gx.fillStyle='#0d1710';gx.fillRect(-17,-78,34,36);
      gx.strokeStyle=terms[ti].hacked?'#3a4a3e':'#46ff7a';gx.lineWidth=1;gx.strokeRect(-17,-78,34,36);
      gx.fillStyle=terms[ti].hacked?'#3f5a46':'#46ff7a';
      if(terms[ti].hacked){gx.font='9px monospace';gx.textAlign='center';gx.fillText('HACKED',0,-56);}
      else{gx.fillRect(-12,-72,24,3);gx.fillRect(-12,-65,16,3);gx.fillRect(-12,-58,20,3);}
      }
      gx.restore();
      if(!terms[ti].hacked){gx.fillStyle='rgba(157,184,163,.85)';gx.font='10px monospace';gx.textAlign='center';gx.fillText('⚡',tx2,FLOOR+4-126);}
    }
    /* security cameras + sweeping cones */
    for(var cmi=0;cmi<LV.cameras.length;cmi++){
      var cmx=LV.cameras[cmi].x-cam;if(cmx<-240||cmx>GW+240)continue;
      var ctr=LV.cameras[cmi].x+Math.sin(t*0.7+LV.cameras[cmi].ph)*150-cam;
      gx.fillStyle='rgba(255,80,50,.07)';
      gx.beginPath();gx.moveTo(cmx,30);gx.lineTo(ctr-78,FLOOR);gx.lineTo(ctr+78,FLOOR);gx.closePath();gx.fill();
      if(!drawPropSprite('cameraCeiling',cmx,44,42,52)){
        gx.fillStyle='#22282a';gx.fillRect(cmx-11,14,22,13);
      }
      gx.fillStyle=(Math.floor(t*2)%2)?'#ff3b30':'#7a1d16';gx.beginPath();gx.arc(cmx,33,3,0,7);gx.fill();
      gx.fillStyle='rgba(255,120,100,.75)';gx.font='9px monospace';gx.textAlign='center';gx.fillText('CAM',cmx,10);
    }
    /* search props */
    for(var si=0;si<spots.length;si++)drawProp(spots[si],cam,t);
    /* escape phone (each floor, far left) — only live once he is on you */
    function drawPhoneBooth(x,active,label,color){
      if(x<-90||x>GW+90)return;
      gx.save();gx.translate(x,FLOOR);
      if(active){gx.strokeStyle=color;gx.lineWidth=2;gx.beginPath();gx.arc(0,-52,30+4*Math.sin(t*6),0,7);gx.stroke();
        gx.beginPath();gx.arc(0,-52,42+6*Math.sin(t*6+1),0,7);gx.stroke();}
      var booth=label==='RINGING'?'phoneRinging':(active?'phoneEscapeOn':'phoneEscapeOff');
      if(!drawPropSprite(booth,0,4,142,76)){
        gx.fillStyle='#10160f';gx.fillRect(-24,-118,48,118);
        gx.strokeStyle=active?color:'#2f5a38';gx.lineWidth=2;gx.strokeRect(-24,-118,48,118);
        gx.fillStyle=active?color:'#5c7263';gx.font='26px monospace';gx.textAlign='center';gx.fillText('☎',0,-66);
      }
      gx.fillStyle=active?color:'#5c7263';gx.font='9px monospace';gx.textAlign='center';gx.fillText(label,0,-146);
      gx.restore();
    }
    drawPhoneBooth(LV.escapeX-cam,!!(A&&(A.transformed||A.state==='glitch')),'ESCAPE','#ffb340');
    if(LV.exit==='phone')drawPhoneBooth(LV.finalPhoneX-cam,true,'RINGING','#46ff7a');
    /* elevator (far right, floors 1-3) */
    if(LV.exit==='elevator'){
      var ex=LV.elevatorX-cam;
      if(ex>-110&&ex<GW+110){
        var open=objectiveDone()||freedDev();
        var liftArt=drawPropSprite(open?'elevatorOpen':'elevatorClosed',ex,FLOOR+4,214,136);
        if(!liftArt){
        gx.fillStyle='#1b211c';gx.fillRect(ex-42,FLOOR-206,84,210);
        if(open){gx.fillStyle='rgba(70,255,122,.20)';gx.fillRect(ex-30,FLOOR-196,60,196);}
        gx.strokeStyle=open?'#46ff7a':'#46544a';gx.lineWidth=2;gx.strokeRect(ex-42,FLOOR-206,84,210);
        gx.beginPath();
        gx.moveTo(ex-(open?30:0),FLOOR-206);gx.lineTo(ex-(open?30:0),FLOOR+4);
        if(open){gx.moveTo(ex+30,FLOOR-206);gx.lineTo(ex+30,FLOOR+4);}
        gx.stroke();
        }
        gx.fillStyle=open?'#46ff7a':'#7a5a16';gx.fillRect(ex-3,FLOOR-218,6,6);
        gx.font='10px monospace';gx.textAlign='center';gx.fillText(open?'▼ LIFT':'LIFT',ex,FLOOR-228);
      }
    }
    /* v246 room labels: zone names, NOT prop labels. Zone starts
       coincide with terminals/props (CUBICLES sat on the server
       terminal, D.L. screenshot), so place each label on clear
       wall: nudge x until >=105px from every spot/terminal/hide
       door/phone/elevator, high band FLOOR-196 above prop tops
       and the HOLD prompt (GROUND-138). Front layer, unclipped. */
    gx.font='11px monospace';gx.textAlign='left';
    var labelObs=[];
    spots.forEach(function(sp){labelObs.push(sp.x);});
    terms.forEach(function(tm){labelObs.push(tm.x);});
    hides.forEach(function(h){labelObs.push(h.x);});
    if(LV.escapeX)labelObs.push(LV.escapeX);
    if(LV.finalPhoneX)labelObs.push(LV.finalPhoneX);
    if(LV.elevatorX)labelObs.push(LV.elevatorX);
    for(var ri=0;ri<rooms.length;ri++){
      var lw=((gx.measureText(rooms[ri][1])||{}).width||70)+10;
      var lx=null;
      for(var oi=0;oi<=40&&lx==null;oi++){
        var cand=rooms[ri][0]+(oi%2?1:-1)*Math.ceil(oi/2)*30,clear=true;
        for(var ob=0;ob<labelObs.length;ob++)
          if(Math.abs(cand+lw/2-labelObs[ob])<105){clear=false;break;}
        if(clear){lx=cand;break;}
      }
      if(lx==null)lx=rooms[ri][0]+600;
      var rx=lx-cam;if(rx>-180&&rx<GW){
        gx.fillStyle='rgba(0,0,0,.55)';gx.fillRect(rx-5,FLOOR-196,lw,16);
        gx.globalAlpha=.85;gx.fillStyle=TH.accent;gx.fillRect(rx-5,FLOOR-196,2,16);gx.globalAlpha=1;
        gx.fillStyle='rgba(214,255,224,.9)';gx.fillText(rooms[ri][1],rx,FLOOR-184);}}
  }
  function drawCaught(){
    var a=Math.min(1,caughtT*1.5);
    var g=gx.createRadialGradient(GW/2,GH/2,GH*.25,GW/2,GH/2,GW*.6);
    g.addColorStop(0,'rgba(255,40,30,0)');g.addColorStop(1,'rgba(255,40,30,'+(.65*a)+')');
    gx.fillStyle=g;gx.fillRect(0,0,GW,GH);
    if(caughtT<.15){gx.fillStyle='rgba(255,255,255,'+(.5*(1-caughtT/.15))+')';gx.fillRect(0,0,GW,GH);}
    gx.fillStyle='rgba(0,0,0,'+(.5*a)+')';gx.fillRect(0,GH/2-36,GW,72);
    gx.textAlign='center';gx.fillStyle='rgba(255,59,48,'+a+')';gx.font='bold 40px Rajdhani,monospace';gx.fillText('CAUGHT',GW/2,GH/2+8);
    gx.fillStyle='rgba(214,255,224,'+(.8*a)+')';gx.font='11px monospace';gx.fillText('TRACE LOST',GW/2,GH/2+28);
  }
  function renderGame(t){
    gx.save();
    if(caughtT>=0){var k=Math.max(0,1-caughtT*1.2)*9;gx.translate((Math.random()-.5)*k,(Math.random()-.5)*k);}
    renderScene(t);
    var vg=gx.createRadialGradient(GW/2,GH/2,GH*.42,GW/2,GH/2,GW*.62);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.42)');
    gx.fillStyle=vg;gx.fillRect(0,0,GW,GH);
    drawSystemGlitch(t);
    gx.restore();
    if(caughtT>=0)drawCaught();
    if(transition)drawTransition(t);
  }
  /* FPV elevator (D.L., Dec 14 2026): no sprite in the image - you
     ARE the Runner, so the selection can never mismatch. One painted
     car (js/elevator-art.js, baked displays blanked) with the doors,
     real floor counter, flicker, passing glow and seam code drawn
     over it. Timing is the old ride exactly: doors 0.6s, swap behind
     closed doors at 1.1s, Freed terminal at 0.65s in the same car.
     No art / caught ride: the code-drawn doors below still run. */
  var elevatorImg=null,elevatorImgTried=false;
  function elevatorArt(){
    if(!elevatorImgTried){elevatorImgTried=true;
      try{var a=window.XtrixElevatorArt;
        if(a&&a.src){elevatorImg=new Image();elevatorImg.src=a.src;}}catch(e){elevatorImg=null;}}
    return (elevatorImg&&elevatorImg.complete&&elevatorImg.naturalWidth)?elevatorImg:null;
  }
  function drawFpvElevator(tr,close){
    var art=window.XtrixElevatorArt,img=art&&elevatorArt();
    if(!img)return false;
    var D=art.door,C=art.counter;
    var sc=Math.max(GW/art.w,GH/art.h);
    /* cover the canvas, doors kept in frame in portrait too */
    var dx=Math.max(GW-art.w*sc,Math.min(0,GW/2-(D.x+D.r)/2*sc));
    var dy=Math.max(GH-art.h*sc,Math.min(0,GH/2-(D.y+D.b)/2*sc));
    var X=function(v){return dx+v*sc;},Y=function(v){return dy+v*sc;};
    var to=LEVELS_ALL[tr.toId]||LV;
    var moving=tr.t>=0.6&&tr.t<=tr.dur-0.6;
    gx.drawImage(img,dx,dy,art.w*sc,art.h*sc);
    /* sliding doors: the floor beyond, then the painted panels */
    var gap=1-close,theme=(tr.swapped?to:tr.from).theme||{};
    gx.save();
    gx.beginPath();gx.rect(X(D.x),Y(D.y),(D.r-D.x)*sc,(D.b-D.y)*sc);gx.clip();
    var g=gx.createLinearGradient(0,Y(D.y),0,Y(D.b));
    g.addColorStop(0,theme.wall2||'#16281a');g.addColorStop(1,theme.wall||'#0c1610');
    gx.fillStyle=g;gx.fillRect(X(D.x),Y(D.y),(D.r-D.x)*sc,(D.b-D.y)*sc);
    /* the floor beyond: its own light, a back wall and a floor line */
    gx.globalAlpha=0.20+0.25*gap;gx.fillStyle=theme.accent||'#46ff7a';
    gx.fillRect(X(D.x+36),Y(D.y+30),(D.r-D.x-72)*sc,(D.b-D.y-120)*sc);
    gx.globalAlpha=1;gx.fillStyle='rgba(0,0,0,.55)';
    gx.fillRect(X(D.x),Y(D.b-86),(D.r-D.x)*sc,86*sc);
    gx.fillStyle=theme.accent||'#46ff7a';gx.globalAlpha=.7;
    gx.fillRect(X(D.x+36),Y(D.y+30),(D.r-D.x-72)*sc,3);gx.globalAlpha=1;
    var lw=D.seam-D.x,rw=D.r-D.seam;
    gx.drawImage(img,D.x,D.y,lw,D.b-D.y,X(D.x-gap*lw*0.94),Y(D.y),lw*sc,(D.b-D.y)*sc);
    gx.drawImage(img,D.seam,D.y,rw,D.b-D.y,X(D.seam+gap*rw*0.94),Y(D.y),rw*sc,(D.b-D.y)*sc);
    gx.restore();
    if(moving&&!REDUCED_MOTION){
      /* passing floors: a band of light runs down the steel */
      var py=((tr.t*0.9)%1)*GH;
      var lg=gx.createLinearGradient(0,py-46,0,py+46);
      lg.addColorStop(0,'rgba(120,255,180,0)');lg.addColorStop(0.5,'rgba(120,255,180,.13)');
      lg.addColorStop(1,'rgba(120,255,180,0)');
      gx.fillStyle=lg;gx.fillRect(0,py-46,GW,92);
      /* ceiling flicker, rare and short */
      if(Math.sin(tr.t*23.7)>0.965){gx.fillStyle='rgba(0,0,0,.38)';gx.fillRect(0,0,GW,GH);}
    }
    /* real counter from game state: from floor to destination */
    var cp=Math.max(0,Math.min(1,(tr.t-0.6)/0.9));
    var no=Math.round(tr.from.floorNo+(to.floorNo-tr.from.floorNo)*cp);
    var arrow=to.floorNo<tr.from.floorNo?'▼':to.floorNo>tr.from.floorNo?'▲':'●';
    gx.textAlign='center';
    if(X(C.x)>-10){ /* the panel display itself, when in frame */
      gx.fillStyle='#46ff7a';gx.font='bold '+Math.max(9,22*sc)+'px monospace';
      gx.fillText(String(no),X(C.x+C.w/2),Y(C.y+C.h/2)+7*sc);
    }
    if(close>0.8&&!REDUCED_MOTION){ /* code in the seam */
      gx.fillStyle='rgba(70,255,122,.65)';gx.font='12px monospace';
      for(var c=0;c<16;c++)
        gx.fillText('01アイウエオカキク'[c%9],X(D.seam)+((c%3)-1)*7,
          Y(D.y)+(((c*53)+tr.t*300)%((D.b-D.y)*sc)));
    }
    if(close>0.92){
      gx.fillStyle='rgba(4,12,8,.92)';gx.fillRect(GW/2-56,26,112,46);
      gx.strokeStyle='#46ff7a';gx.lineWidth=1;gx.strokeRect(GW/2-56,26,112,46);
      gx.fillStyle='#46ff7a';gx.font='bold 30px Rajdhani,monospace';
      gx.fillText(arrow+' '+no,GW/2,60);
      gx.fillStyle='rgba(0,0,0,.62)';gx.fillRect(0,GH-62,GW,62);
      gx.font='11px monospace';gx.fillStyle='rgba(214,255,224,.92)';
      gx.fillText('OPERATOR: '+(tr.from.operator||'KEEP MOVING.').toUpperCase(),GW/2,GH-40);
      gx.fillText(to.name.toUpperCase()+'  ·  UPLOADING FLOOR PLAN…',GW/2,GH-20);
    }
    return true;
  }
  function drawTransition(t){
    var tr=transition,p=tr.t/tr.dur;
    if(tr.kind==='escape'){
      gx.fillStyle='rgba(0,0,0,'+Math.min(1,Math.sin(Math.PI*Math.min(1,p))*1.4)+')';gx.fillRect(0,0,GW,GH);
      gx.fillStyle='#46ff7a';gx.font='15px monospace';gx.textAlign='center';
      for(var i=0;i<40;i++)gx.fillText('01アイウエオカキク'[i%9],(i*97)%GW,((i*61)+tr.t*500)%GH);
      gx.font='bold 22px Rajdhani,monospace';gx.fillText('EMERGENCY JACK-OUT',GW/2,GH/2);
      gx.font='11px monospace';gx.fillText('OPERATOR: GOT YOU. BACK UP A FLOOR.',GW/2,GH/2+26);
      return;
    }
    /* elevator: doors close, counter drops, code in the gap, doors open */
    var close=tr.t<0.6?tr.t/0.6:(tr.t>tr.dur-0.6?Math.max(0,1-(tr.t-(tr.dur-0.6))/0.6):1);
    var shake=(tr.t>=0.6&&tr.t<=tr.dur-0.6&&!REDUCED_MOTION)?Math.sin(tr.t*40)*1.5:0; /* moving the whole Freed ride */
    gx.save();gx.translate(0,shake);
    if(tr.kind==='elevator'&&drawFpvElevator(tr,close)){gx.restore();return;}
    gx.fillStyle='#141a16';
    gx.fillRect(0,0,GW/2*close,GH);gx.fillRect(GW-GW/2*close,0,GW/2*close,GH);
    gx.strokeStyle='#3a4a3e';gx.lineWidth=2;
    for(var d=0;d<6;d++){
      gx.beginPath();gx.moveTo(GW/2*close-d*46,0);gx.lineTo(GW/2*close-d*46,GH);gx.stroke();
      gx.beginPath();gx.moveTo(GW-GW/2*close+d*46,0);gx.lineTo(GW-GW/2*close+d*46,GH);gx.stroke();
    }
    if(close>0.92){
      var to=LEVELS_ALL[tr.toId]||LV;
      var mid=tr.t>=1.5;
      gx.fillStyle='rgba(70,255,122,.5)';gx.font='13px monospace';gx.textAlign='center';
      for(var c=0;c<18;c++)gx.fillText('01アイウエオカキク'[c%9],GW/2+((c%3)-1)*8,((c*53)+tr.t*340)%GH);
      gx.fillStyle='#0d1710';gx.fillRect(GW/2-56,34,112,46);
      gx.strokeStyle='#46ff7a';gx.strokeRect(GW/2-56,34,112,46);
      gx.fillStyle='#46ff7a';gx.font='bold 30px Rajdhani,monospace';
      gx.fillText('▼ '+(mid?to.floorNo:tr.from.floorNo),GW/2,68);
      gx.font='11px monospace';gx.fillStyle='rgba(214,255,224,.85)';
      gx.fillText('OPERATOR: '+(tr.from.operator||'KEEP MOVING.').toUpperCase(),GW/2,GH-42);
      gx.fillText(to.name.toUpperCase()+'  ·  UPLOADING FLOOR PLAN…',GW/2,GH-22);
    }
    gx.restore();
  }
  var CODE_GLYPHS='01アイウエオカキクケコサシスセソZ*+=<>';
  function drawCodeField(cam,t){
    gx.fillStyle='#000402';gx.fillRect(0,0,GW,GH);
    gx.font='13px monospace';gx.textAlign='center';
    var cols=Math.ceil(GW/26)+1,rows=Math.ceil(GH/22)+1;
    for(var c=0;c<cols;c++){
      var wx=c+Math.floor(cam/26),speed=30+ph(wx,7)*70;
      for(var r=0;r<rows;r++){
        var y=((r*22+t*speed)%(GH+22))-11;
        var a=.08+.30*ph(wx,r+Math.floor(t*2));
        gx.fillStyle='rgba(70,255,122,'+a+')';
        gx.fillText(CODE_GLYPHS[Math.floor(ph(wx*3,r*7+Math.floor(t*3))*CODE_GLYPHS.length)%CODE_GLYPHS.length],c*26-(cam%26)+10,y);
      }
    }
    gx.strokeStyle='rgba(70,255,122,.65)';gx.lineWidth=1;
    gx.beginPath();gx.moveTo(0,FLOOR+14);gx.lineTo(GW,FLOOR+14);gx.stroke();
    function node(x,y,col,label,ring){
      var sx=x-cam;if(sx<-60||sx>GW+60)return;
      gx.strokeStyle=col;gx.fillStyle=col;
      if(ring){gx.beginPath();gx.arc(sx,y,15+3*Math.sin(t*5),0,7);gx.stroke();}
      gx.save();gx.translate(sx,y);gx.rotate(Math.PI/4);gx.fillRect(-5,-5,10,10);gx.restore();
      gx.beginPath();gx.moveTo(sx,y+8);gx.lineTo(sx,FLOOR+14);gx.stroke();
      gx.font='9px monospace';gx.fillText(label,sx,y-22);gx.font='13px monospace';
    }
    /* every search spot is the same node — the item is never marked */
    spots.forEach(function(s){if(!s.searched)node(s.x,FLOOR-52,'rgba(70,255,122,.9)','DATA');});
    terms.forEach(function(x){node(x.x,FLOOR-64,x.hacked?'rgba(120,150,130,.5)':'#37e0ff',x.hacked?'BURNED':'TERMINAL',!x.hacked);});
    hides.forEach(function(h){node(h.x,FLOOR-70,'rgba(157,184,163,.55)','BLIND SPOT');});
    LV.cameras.forEach(function(c2){
      var ctr=c2.x+Math.sin(t*0.7+c2.ph)*150;
      gx.fillStyle='rgba(255,59,48,.10)';
      gx.beginPath();gx.moveTo(c2.x-cam,26);gx.lineTo(ctr-cam-78,FLOOR+14);gx.lineTo(ctr-cam+78,FLOOR+14);gx.closePath();gx.fill();
      node(c2.x,30,'#ff3b30','CAM');
    });
    node(LV.escapeX,FLOOR-80,'#ffb340','ESCAPE ☎',true);
    if(LV.exit==='phone')node(LV.finalPhoneX,FLOOR-80,'#46ff7a','EXIT ☎',true);
    if(LV.exit==='elevator')node(LV.elevatorX,FLOOR-110,objectiveDone()?'#46ff7a':'rgba(255,179,64,.7)','ELEVATOR',objectiveDone());
    /* Freed: the other developers' suggestions, readable in the code */
    if(window.XtrixFreed){
      var lines=XtrixFreed.codeLines();
      if(lines.length){
        gx.textAlign='left';gx.font='11px monospace';
        gx.fillStyle='rgba(0,10,4,.72)';gx.fillRect(10,8,Math.min(GW-20,560),18+lines.length*15);
        gx.fillStyle='#46ff7a';gx.fillText('// FREED CODE — REVIEWED BY A HUMAN, NEVER AUTO-SHIPPED',18,24);
        gx.fillStyle='rgba(180,255,205,.92)';
        lines.forEach(function(s,i){gx.fillText(s,18,42+i*15);});
        gx.textAlign='center';
      }
    }
  }
  function codeLook(base,bright){
    if(!codeVision.on)return base;
    var o={};for(var k in base)o[k]=base[k];
    o.coat=bright?'rgba(255,70,50,.92)':'rgba(20,120,55,.75)';
    o.pants=bright?'rgba(255,70,50,.8)':'rgba(12,80,38,.75)';
    o.skin=bright?'#ffffff':'rgba(140,255,180,.9)';
    o.hair=bright?'#ffffff':'rgba(70,255,122,.9)';
    return o;
  }
  /* The system fights back: brief tears/flicker as Trace climbs.
     Short bursts only, a few rectangles — cheap and not nauseating. */
  function drawSystemGlitch(t){
    if(trace<50||transition)return;
    var k=(trace-50)/50,period=2.4-k*1.4,phase=t%period;
    if(phase>0.13)return;
    gx.fillStyle='rgba(0,0,0,'+(.18*k+0.08)+')';gx.fillRect(0,0,GW,GH);
    for(var i=0;i<5;i++){
      var y=ph(i,Math.floor(t/period))*GH,h=3+ph(i,9)*10*k+2;
      gx.fillStyle=i%2?'rgba(70,255,122,'+(.25+k*.4)+')':'rgba(255,59,48,'+(.15+k*.3)+')';
      gx.fillRect((ph(i,4)-.5)*60*k,y,GW,h);
    }
    gx.fillStyle='rgba(214,255,224,'+(.35+k*.4)+')';gx.font='10px monospace';gx.textAlign='left';
    gx.fillText(trace>=85?'SYS // SIGNAL LOCK':'SYS // DEJA VU',12,20);
  }
  function renderScene(t){
    var cam=Math.max(0,Math.min(WORLD-GW,P.x-GW/2));
    if(codeVision.on)drawCodeField(cam,t);else drawOffice(cam,t);
    /* Ground lines: FLOOR is the wall/floor seam, not where feet go.
       People stand IN the 64px floor strip below it — NPCs both lanes,
       player and Agent on one shared ground line (v307, D.L. screenshot).
       (Workers used to draw at FLOOR-24/FLOOR-8, up on the wall.) */
    var GROUND=FLOOR+18,BACK_GROUND=GROUND;var pGround=GROUND+((P.laneY==null?13:P.laneY)-13);var aGround=GROUND; /* v307 NPC/host/Agent feet on player ground line; lane depth scale/alpha only */
    /* office workers, two depth lanes — one of them is not a worker */
    var laneOrder=[0,1];
    for(var li2=0;li2<2;li2++){
      for(var wi=0;wi<workers.length;wi++){
        var w=workers[wi];
        if(w.lane!==laneOrder[li2])continue;
        if(agents.some(function(X){return w===X.host&&(X.transformed||X.state==='glitch');}))continue;
        if(Math.abs(w.x-cam-GW/2)>GW/2+80)continue;
        /* Painted NPC if this slot has one (js/npc-sprites.js); the
           host goes through this same call with no tell — only CODE
           vision colours him, exactly as the flat figure did. Front
           lane per-person height, back lane 95% and dimmer; missing
           or still-loading art keeps the code-drawn worker. */
        var npcKey=window.XtrixNpc&&XtrixNpc.castFor(LV.id,wi);
        var npcH=npcKey&&(window.XtrixNpc.BOARD1_H||114); /* v252: office height for ALL cast, not sprite h (hotel h=184 giant) */
        var painted=npcKey&&XtrixNpc.draw(gx,npcKey,w.moving?'walk':'idle',w.x-cam,
          (w.lane===0?BACK_GROUND:GROUND)+(w.yOff||0),w.dir,npcH*(w.lane===0?0.95:1),
          w.lane===0?0.78:0.92,
          codeVision.on?(agents.some(function(X){return w===X.host;})?'host':'green'):null,
          w.moving?-Math.abs(Math.sin(w.phase))*2:0);
        /* v248: NO shared Kling npc-walk fallback — every missing-art
           slot drew the same tan-coat woman (clones). Missing art
           keeps this worker's own code-drawn look below. */
        if(!painted)drawFigure(w.x-cam,(w.lane===0?BACK_GROUND:GROUND)+(w.yOff||0),w.dir,w.phase,
          codeLook({coat:w.look.coat,pants:w.look.pants,skin:w.look.skin,hair:w.look.hair,
           agent:false,moving:w.moving,crouch:false,scale:w.lane===0?1.07:1.13,alpha:w.lane===0?0.78:0.92},
           agents.some(function(X){return w===X.host;})));
      }
    }
    agents.forEach(function(X){
    if(X.state==='glitch'){
      /* ease from the host's lane onto the player's ground line, so
         transforming never pops him up or down */
      var gp=1-Math.max(0,Math.min(1,X.glitchT/E.tune({floor:LV.id}).transformTime));
      var hostY=(X.host&&X.host.lane===0)?BACK_GROUND:GROUND;
      var hostS=(X.host&&X.host.lane===0)?0.90:0.95;
      if(!drawAgentSprite(X.x-cam+(Math.random()-0.5)*8,hostY+(aGround-hostY)*gp,X))for(var g2=0;g2<3;g2++){
        drawFigure(X.x-cam+(Math.random()-0.5)*14,hostY+(aGround-hostY)*gp,X.dir,X.phase,
          {coat:g2?'#123d22':'#101012',pants:'#0c0c0e',skin:'#d9b08c',hair:'#1a1a1a',
           agent:!!g2,moving:false,crouch:false,scale:hostS+(1-hostS)*gp,alpha:g2?0.45:0.9});
      }
      gx.fillStyle='#46ff7a';gx.font='13px monospace';gx.textAlign='center';
      for(var gc=0;gc<10;gc++)gx.fillText('01アイウ'[gc%5],X.x-cam+((gc*37)%60)-30,GROUND-((gc*29)%120));
    }else if(X.transformed){
      if(!drawAgentSprite(X.x-cam,aGround,X))drawFigure(X.x-cam,aGround,X.dir,X.phase,codeLook({coat:'#101012',pants:'#0c0c0e',skin:'#d9b08c',hair:'#1a1a1a',agent:true,moving:X.moving,crouch:false},true));
      if(X.state==='chase'){gx.fillStyle='#ff3b30';gx.font='bold 22px monospace';gx.textAlign='center';gx.fillText('!',X.x-cam,aGround-128+Math.sin(t*8)*3);}
    }
    });
    /* player */
    if(noise){var nx=noise.x-cam,pr=(t*40)%50;gx.strokeStyle='rgba(255,179,64,'+(1-pr/50)+')';gx.lineWidth=2;gx.beginPath();gx.arc(nx,GROUND-4,8+pr,0,7);gx.stroke();if(!drawPropSprite('decoy',nx,GROUND+2,14,24)){gx.fillStyle='#ffb340';gx.fillRect(nx-4,GROUND-8,8,8);}}
    if(proj){var px=proj.x0+(proj.x1-proj.x0)*proj.t-cam,py=FLOOR-70-Math.sin(Math.PI*proj.t)*90;gx.fillStyle='#ffb340';gx.fillRect(px-3,py-3,6,6);}
    var inZone=inHideZone();
    var rl=runnerLook();
    var pLook={coat:rl.coat,pants:rl.pants,skin:rl.skin,hair:rl.hair,accent:rl.accent,longHair:rl.longHair,agent:false,moving:P.moving,crouch:P.hidden};
    if(codeVision.on){pLook.coat='rgba(30,160,190,.85)';pLook.pants='rgba(20,110,140,.85)';pLook.skin='#eaffff';pLook.hair=rl.accent;}
    if(freedDev()&&!P.hidden){
      /* visible phase: the system can see you, it just cannot touch you */
      gx.strokeStyle='rgba(55,224,255,'+(0.55+0.3*Math.sin(t*4))+')';gx.lineWidth=2;
      gx.beginPath();gx.ellipse(P.x-cam,pGround-46,30,52,0,0,7);gx.stroke();
      gx.fillStyle='#37e0ff';gx.font='10px monospace';gx.textAlign='center';
      gx.fillText('FREED',P.x-cam,pGround-106);
    }
    if(P.hidden){
      /* Behind the closed door: no sprite, no body, no shadow.
         Only a cue for the player — HIDDEN over the door, and in
         CODE vision a cyan node where the door is. */
      if(codeVision.on){
        gx.strokeStyle='#37e0ff';gx.fillStyle='#37e0ff';gx.lineWidth=1;
        gx.save();gx.translate(P.x-cam,pGround-70);gx.rotate(Math.PI/4);
        gx.fillRect(-5,-5,10,10);gx.restore();
        gx.beginPath();gx.arc(P.x-cam,GROUND-70,14+3*Math.sin(t*5),0,7);gx.stroke();
      }
      gx.fillStyle='#46ff7a';gx.font='11px monospace';gx.textAlign='center';
      gx.fillText('HIDDEN',P.x-cam,pGround-148);
    }else if(window.__klingStaged){window.__klingStaged=false;}
    else if(!drawRunnerSprite(P.x-cam,pGround))drawFigure(P.x-cam,pGround,P.dir,P.phase,pLook);
    /* foreground parallax 1.22: sparse pillar/desk edges at the
       screen edges only, fading out before they can cover people
       or prompts (prompt is drawn after this, on top) */
    if(!codeVision.on&&!REDUCED_MOTION){
      for(var fi=0;fi<4;fi++){
        var span=GW+480;
        var fg=((fi*980-cam*1.22)%span+span)%span-240;
        var edge=Math.min(fg,GW-fg);
        if(edge>80)continue;
        var fa=.34*Math.max(0,1-edge/80);
        gx.fillStyle='rgba(2,6,4,'+fa+')';
        gx.fillRect(fg-15,0,30,GH);
        gx.fillRect(fg-15,GH-46,110,46);
        gx.fillStyle='rgba(70,255,122,'+(fa*.4)+')';
        gx.fillRect(fg+(fg<GW/2?13:-15),0,2,GH);
      }
    }
    /* prompts — single words only */
    gx.font='12px monospace';gx.textAlign='center';
    var promptTxt=null;
    var pInteract=nearInteract(),pSpot=pInteract.spot,pTerm=pInteract.term;
    if(pSpot&&!P.hidden){promptTxt=P.searching?'…':'HOLD SEARCH';}
    else if(pTerm&&!P.hidden){promptTxt=P.searching?'…':'HOLD HACK';}
    else if(inZone&&!P.hidden){promptTxt='↓ HIDE';}
    else if(!P.hidden&&LV.exit==='elevator'&&freedDev()){promptTxt='ELEVATOR ▶ TERMINAL';}
    else if(!P.hidden&&LV.exit==='elevator'&&objectiveDone()&&LV.id===3&&!(window.JackSave&&JackSave.flag&&JackSave.flag('elevatorFeedbackAsked'))){promptTxt='ELEVATOR ▶ OPERATOR FEEDBACK';}
    else if(!P.hidden&&LV.exit==='elevator'&&objectiveDone()){promptTxt='ELEVATOR ▶';}
    else if(!P.hidden&&LV.exit==='elevator'&&P.x>LV.elevatorX-160){promptTxt='LIFT LOCKED — FINISH THE FLOOR';}
    else if(!P.hidden&&LV.exit==='phone'){promptTxt='☎ ▶';}
    if(promptTxt){
      var pw=((gx.measureText(promptTxt)||{}).width||80)+18;
      gx.fillStyle='rgba(0,0,0,.62)';gx.fillRect(P.x-cam-pw/2,GROUND-138,pw,21);
      gx.strokeStyle='rgba(70,255,122,.55)';gx.lineWidth=1;gx.strokeRect(P.x-cam-pw/2,GROUND-138,pw,21);
      gx.fillStyle='#d6ffe0';gx.fillText(promptTxt,P.x-cam,GROUND-122);
    }
  }
  function rotateBlocking(){
    var rh=document.getElementById('rotateHint');
    return !!(rh&&window.getComputedStyle(rh).display!=='none');
  }
  function gameLoop(ts){
    if(!gameRunning)return;
    if(rotateBlocking()||(window.JackPause&&JackPause.paused)||(window.XtrixGamepad&&XtrixGamepad.isOpen&&XtrixGamepad.isOpen())||(window.XtrixCapabilityHud&&XtrixCapabilityHud.isOpen())){if(window.XtrixPhoneRing)XtrixPhoneRing.stop('board1');lastT=ts;gameRaf=requestAnimationFrame(gameLoop);return;}
    var dt=Math.max(0,Math.min(0.05,(ts-lastT)/1000||0.016));lastT=ts;
    updateGame(dt);
    if(gameRunning)renderGame(elapsed);
    if(gameRunning)gameRaf=requestAnimationFrame(gameLoop);
  }
  function startGame(forceId){
    /* forceId is developer options only; players start where the
       level select (and its real gates) put them. */
    var startId=LEVELS_ALL[forceId]?forceId:
      ((window.JackLevels&&JackLevels.current())||1);
    resizeGame();
    resetGame(startId);gameRunning=true;lastT=performance.now();
    cancelAnimationFrame(gameRaf);gameRaf=requestAnimationFrame(gameLoop);
    if(window.XtrixFreed)XtrixFreed.refreshHud();
    paintThrowBtn(); /* developer mode may only be known by now */
    flash(LV.name.toUpperCase(),'var(--green)');phone('diveStart');if(LV.objective==='escape')phone('lobby');
  }
  function stopGame(){if(window.XtrixPhoneRing)XtrixPhoneRing.stop('board1');gameRunning=false;codeVision.on=false;paintTerminal(null);if(window.JackPhone)JackPhone.reset();cancelAnimationFrame(gameRaf);searchWrap.classList.add('hidden');if(tSBtn)tSBtn.classList.remove('ready');if(tHBtn)tHBtn.classList.remove('ready');}

  /* Freed Developer bridge — the only door freed.js has into the engine. */
  window.XtrixFreedGame={
    run:function(){return {startFloor:runInfo.startId,visited:runInfo.visited.slice(),
      elapsed:elapsed,totalHacks:totalHacks,trace:trace,
      developerMode:freedDev(),
      runner:window.XtrixCharacters?XtrixCharacters.runnerId():'runnerM'};},
    goFloor:function(id){
      if(!freedDev()||!LEVELS_ALL[id]||!gameRunning)return false;
      if(transition)return false;
      dead=false;caughtT=-1;hunted=false;
      if(id===LV.id){loadFloor(id);flash(LV.name.toUpperCase()+' — FREED','var(--green)');setObjectiveText();return true;}
      /* Any-floor IS the elevator: the L1-L4 buttons used to teleport
         past the car, so the developer terminal could never open on
         the route a Freed player actually takes. Skip rides on. */
      beginTransition('elevator',id);return true;},
    context:function(){return {floorId:LV.id,floorName:LV.short,
      room:P?roomName(P.x):null};}
  };

  /* Admin developer options, Board 1 (js/devtools.js owns the UI).
     Every method refuses anyone the server did not call admin, and
     turns session-only test mode on first, so a jump can never
     write real progression, mint a reward or claim Freed
     (js/main.js endDive, js/save.js). Gameplay itself is the real
     floor, real numbers - only the doors in are different. */
  function devGate(){
    return !!(window.XtrixDevTest&&XtrixDevTest.canUse()&&XtrixDevTest.activate());}
  function paintTraceHud(){
    traceBar.style.width=trace+'%';
    tracePct.textContent=Math.floor(trace)+'%'+(hunted?' ⚠':'');}
  function devApplyTrace(n){
    if(typeof n!=='number'||!isFinite(n))return false;
    trace=Math.max(0,Math.min(100,n));hunted=trace>=100;paintTraceHud();
    return true;}
  function devOpenFloor(id){
    if(typeof id!=='number'||!Number.isInteger(id)||!LEVELS_ALL[id])return false;
    if(window.JackPause)JackPause.resume();
    if(typeof clearTimers==='function')clearTimers();
    if(typeof stopRain==='function')stopRain();
    if(typeof clearInput==='function')clearInput();
    /* Straight into gameplay: no comic, no seat, no level gate,
       and no fullscreen/orientation lock - portrait is one of the
       things being checked. resetGame also closes any elevator
       terminal a ride left open. */
    overlay.classList.add('open');document.body.style.overflow='hidden';
    var inner=document.querySelector('.overlay .inner');
    if(inner)inner.classList.add('game-mode');
    phaseSeat.classList.add('hidden');phaseEnd.classList.add('hidden');
    phaseIn.classList.remove('hidden');
    canvas.style.display='none';
    startGame(id); /* full decoys, like every floor load */
    var d=devTest(),wanted=d?d.traceValue():null;
    if(wanted!=null)devApplyTrace(wanted);
    throwsLeft=E.RULES.decoysPerFloor;updateObjList();paintThrowBtn();
    return true;
  }
  window.XtrixDevBoard1={
    openFloor:function(id){return devGate()&&devOpenFloor(id);},
    close:function(){
      if(!devGate())return false;
      if(!overlay.classList.contains('open')&&!gameRunning)return false;
      if(typeof closeOverlay==='function')closeOverlay();
      else{ /* main.js normally owns this; never leave a live floor */
        if(window.JackPause)JackPause.resume();
        if(typeof clearTimers==='function')clearTimers();
        if(typeof stopRain==='function')stopRain();
        stopGame();if(typeof clearInput==='function')clearInput();
        var inner=document.querySelector('.overlay .inner');
        if(inner)inner.classList.remove('game-mode');
        overlay.classList.remove('open');document.body.style.overflow='';}
      return true;},
    ride:function(kind){
      if(!devGate())return false;
      if(['elevator','caught','escape','freed'].indexOf(kind)<0)return false;
      /* The terminal is never faked: no real Freed developer mode
         on this account, no ride, and no floor opened either. */
      if(kind==='freed'&&!freedDev())return false;
      var car=(kind==='elevator'||kind==='freed');
      /* A suitable floor first if needed: nothing running, a ride
         or capture already in flight, or (for the car) the lobby,
         which has no elevator down. Fresh cars run Office ->
         Security; fresh caught/escape run Security -> Office, the
         real back-one-floor price. A floor already up rides from
         where it is. */
      if(!gameRunning||!overlay.classList.contains('open')||transition||
          caughtT>=0||dead||(car&&(LV.exit!=='elevator'||!LEVELS_ALL[LV.id+1]))){
        if(!devOpenFloor(car?1:(LEVELS_ALL[2]?2:1)))return false;}
      if(car){
        if(!LEVELS_ALL[LV.id+1])return false;
        /* 'elevator' is the normal FPV car even for a Freed
           developer; 'freed' is the terminal car (rechecked
           against the real account inside beginTransition). */
        beginTransition('elevator',LV.id+1,{devRide:kind==='freed'});
      }else beginTransition(kind,Math.max(1,LV.id-1));
      return true;},
    setTrace:function(n){
      if(!devGate()||!gameRunning)return false;
      return devApplyTrace(n);},
    refillDecoys:function(){
      if(!devGate()||!gameRunning)return false;
      throwsLeft=E.RULES.decoysPerFloor;updateObjList();return true;},
    repaint:function(){
      if(!devGate())return false;
      paintThrowBtn();if(P)updateObjList();return true;},
    current:function(){
      if(!devGate())return null;
      return {running:gameRunning,floor:LV?LV.id:null,
        trace:trace,decoys:throwsLeft};}
  };
