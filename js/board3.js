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
  function linesDone(){
    try{return JSON.parse(localStorage.getItem('xtrix-board3-lines')||'[]');}
    catch(e){return [];}
  }
  function markFloorLines(id){
    var d=linesDone();if(d.indexOf(id)<0)d.push(id);
    d.sort();try{localStorage.setItem('xtrix-board3-lines',JSON.stringify(d));}catch(e){}
    return d;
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
    return !!((root.JackSave&&JackSave.boardDone&&JackSave.boardDone(2))||
      (root.XtrixFreed&&XtrixFreed.isFreed&&XtrixFreed.isFreed()));
  }
  function ensure(){
    if(box)return;
    box=el('div','b3 hidden');box.id='board3';doc.body.appendChild(box);
  }
  function open(){
    if(!unlocked())return;
    ensure();root.XTRIX_BOARD=3;
    box.classList.remove('hidden');doc.body.style.overflow='hidden';
    try{var de=doc.documentElement,rf=de.requestFullscreen||de.webkitRequestFullscreen;
      if(rf&&!doc.fullscreenElement){var p=rf.call(de);if(p&&p.catch)p.catch(function(){});}}catch(e){}
    hub();
  }
  function close(){
    stopTimer();if(typeof stopRun==='function')stopRun();state=null;root.XTRIX_BOARD=1;
    if(box){box.classList.add('hidden');box.classList.remove('b3-running');box.innerHTML='';}
    doc.body.style.overflow='';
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
     Trace real in the hotel. */
  function propImg(key){var p=root.XtrixPropSprites&&root.XtrixPropSprites[key];
    return cachedImg('prop:'+key,p&&p.src);}
  function drawProp(g,key,cx,bottom,h,maxW){
    var im=propImg(key);if(!im)return false;
    var w=h*im.naturalWidth/im.naturalHeight;if(maxW&&w>maxW)w=maxW;
    g.drawImage(im,cx-w/2,bottom-h,w,h);return true;
  }
  function b3Props(){return {
    terms:[{x:560,hacked:false},{x:1450,hacked:false}],
    cams:[{x:1000,ph:0},{x:2150,ph:2.2}]};}
  function camCentre(c,t){return c.x+Math.sin(t*0.7+c.ph)*150;}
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
    c.appendChild(el('p','b3-dim','The hotel lines are down. Behind every maintenance door, a switchboard. Patch each incoming call to the correct jack before it drops. Wrong jack: spark, time lost.'));
    var done=linesDone(),need=nextFloorNeeded();
    c.appendChild(el('p','b3-dim','Line chain: '+FLOORS.map(function(f){
      return (done.indexOf(f.id)>=0?'✓':'○')+' Floor '+f.id;}).join(' → ')+
      (need===0?' — all lines match. The phone can ring.':
       ' — connect Floor '+need+' next, in order, or the phone will not ring.')));
    FLOORS.forEach(function(f){
      var locked=f.id!==need&&done.indexOf(f.id)<0;
      var b=el('button','b3-floor',
        (locked?'🔒 ':'')+f.name+'  ·  '+f.need+' calls  ·  '+f.time+'s'+
        (done.indexOf(f.id)>=0?'  ✓ lines connected':''));
      b.disabled=locked;
      b.addEventListener('click',function(){door(f);});
      c.appendChild(b);
    });
    var x=el('button','b3-exit','EXIT');x.addEventListener('click',close);c.appendChild(x);
    box.appendChild(c);
  }

  /* Running level: side-scroll hotel floor. Run to the maintenance
     door (the hide) — only inside do you see the switchboard.
     After patching, run to the ringing escape phone. */
  var run=null,runKeys={},runRAF=null,runUi=null,runPaused=false;
  var RUN_SHORT={1:'LOBBY',2:'GUEST FLOORS',3:'PENTHOUSE',4:'ROOF'};
  /* Board 1 UI, reused (D.L., Dec 13: "UI should be the same"): the
     running level is built from Level 1's own DOM shape and css/main.css
     classes (.game-hud/.hud-top/.trace-wrap/.game-wrap/.touch-controls/
     .tc-cluster/.pause-menu, plus shared CODE/phone/terminal/search
     rules) — not a lookalike row of b3 buttons. Only the wiring below
     is Board 3's. v67 (D.L.: "Ensure it operates like board 1"):
     the running level's rules are Board 1's too — see the engine
     below. Only the hotel objective is Board 3's. */

  /* ===== Board 1 gameplay, ported (D.L., Dec 13: "check board 3
     gameplay. Ensure it operates like board 1.") The hotel keeps
     its objective — 4 floors, switchboard behind the maintenance
     door, lines in order, silent-to-ringing phone — and everything
     that hunts you is js/game.js: a secret host among ordinary
     people, facing-only vision, drift/stare/hearing, glitch then
     transform on sight or Trace 75, chase to last-seen, search and
     give up, hide bypass with grace and check-back, CODE charge,
     THROW+ noise trap, Trace with no decay, caught = back a floor.
     Floor tuning is Board 1's levels/levelN.js table, floor for
     floor; terminal cut stays the v59 -22 on every hotel floor.
     Deliberate hotel differences: one hide door, the trap holds
     him in place (no second door to trap him behind), no lobby
     intercept / escape phone / Freed immunity / cloud save. */
  var B3_TUNE={1:{sight:320,transformTime:1.0,hostSpeed:58},
               2:{sight:340,transformTime:0.9,hostSpeed:64},
               3:{sight:370,transformTime:0.65,hostSpeed:78},
               4:{sight:350,transformTime:0.8,hostSpeed:72}};
  var HIDE_BYPASS_DIST=560,HIDE_BYPASS_MIN=4.0,HIDE_EXIT_GRACE=2.8;
  var runGen=0,kb={};
  function tune(){return B3_TUNE[run.floor.id]||B3_TUNE[1];}
  function inLeft(){return !!(runKeys.left||kb.ArrowLeft||kb.KeyA);}
  function inRight(){return !!(runKeys.right||kb.ArrowRight||kb.KeyD);}
  function inShift(){return !!(runKeys.shift||kb.ShiftLeft||kb.ShiftRight);}
  function inEnter(){return !!(runKeys.enter||kb.Enter||kb.KeyE);}
  function moveToward3(o,tx,sp,dt){
    var d=tx-o.x;
    /* clamp the step: overshoot oscillation reads as a stall (Board 1) */
    if(Math.abs(d)>4){o.dir=d>0?1:-1;o.x+=o.dir*Math.min(sp*dt,Math.abs(d));
      o.phase=(o.phase||0)+dt*11;o.moving=true;return true;}
    o.moving=false;return false;
  }
  function randomPatrolX(){return 120+Math.random()*(run.world-240);}
  function farPatrolX(){
    for(var i=0;i<12;i++){var x=randomPatrolX();if(Math.abs(x-run.x)>=380)return x;}
    return run.x<run.world/2?run.world-160:160;
  }
  /* Facing-only vision (plus point-blank sense). Hidden is hidden. */
  function canSee3(range){
    if(run.hidden)return false;
    var d=run.x-run.agent.x;
    return Math.abs(d)<72||(d*run.agent.dir>0&&Math.abs(d)<range);
  }
  function cutTrace(n){
    run.trace=Math.max(0,run.trace-n);
    if(run.hunted&&run.trace<100)run.hunted=false;
  }
  function syncHost3(){var a=run.agent;
    a.host.x=a.x;a.host.dir=a.dir;a.host.phase=a.phase;a.host.moving=a.moving;}
  function possess3(n){
    run.npcs.forEach(function(m){m.host=m===n;});
    run.agent={host:n,x:n.x,dir:n.dir,phase:n.phase||0,state:'host',
      transformed:false,glitchT:0,lastSeen:run.x,lostT:0,cycle:0,
      target:n.x,bypass:null,seekPhase:'go',seekT:0,seekDir:1,
      checkX:null,checkbackT:0,trapT:0,moving:false};
  }
  /* Hotel people patrol like Board 1 workers; the host is random
     (Bruno v64) but never spawned on top of you: >520px away when
     anyone is, else the farthest person. */
  function spawnHotel(startX){
    var roles=['CONCIERGE','GUEST','HOUSEKEEPING','BELLHOP'];
    run.npcs=roles.map(function(r,i){var x=700+i*500;
      return {x:x,dir:i%2?-1:1,role:r,host:false,phase:Math.random()*6,
        target:x,pauseT:Math.random()*2,speed:42+Math.random()*26,moving:false};});
    var far=run.npcs.filter(function(n){return Math.abs(n.x-startX)>520;});
    var pool=far.length?far:run.npcs.slice().sort(function(a,b){
      return Math.abs(b.x-startX)-Math.abs(a.x-startX);}).slice(0,1);
    possess3(pool[Math.floor(Math.random()*pool.length)]);
  }
  function updateNpcs(dt){
    run.npcs.forEach(function(n){
      if(n===run.agent.host)return; /* the host is driven by updateAgent3 */
      if(n.pauseT>0){n.pauseT-=dt;n.moving=false;return;}
      if(!moveToward3(n,n.target,n.speed,dt)){
        n.pauseT=1+Math.random()*3;
        n.target=180+Math.random()*(run.world-360);
      }
    });
  }
  /* HIDE IS POWER (Board 1, D.L. Dec 12): behind the maintenance
     door he MUST bypass you — chasing, seeking, glitching, or
     watching you enter makes no difference. 560px beyond the door
     (clamped), no vision/hearing/touch for at least 4s, leaving
     during it guarantees 2.8s more grace. Trace -35 when a fresh
     bypass starts only, so re-hiding cannot farm it. */
  function startBypass3(){
    var a=run.agent,fresh=!a.bypass;
    var hideX=run.x,d=hideX-a.x,dir;
    if(Math.abs(d)>60)dir=d>0?1:-1; /* keep coming — and go past */
    else{dir=a.dir||1;
      if((dir>0?run.world-80-hideX:hideX-80)<380)dir=-dir;}
    a.bypass={hideX:hideX,dir:dir,t:0,graceT:0,
      targetX:Math.max(80,Math.min(run.world-80,hideX+dir*HIDE_BYPASS_DIST))};
    if(a.state!=='glitch')a.state='bypass';
    if(fresh)cutTrace(35);
  }
  function unhide3(){
    if(!run.hidden)return;
    run.hidden=false;
    if(run.agent.bypass)
      run.agent.bypass.graceT=Math.max(run.agent.bypass.graceT,HIDE_EXIT_GRACE);
  }
  function toggleHide3(){
    if(run.hidden){unhide3();run.msg='';}
    else if(Math.abs(run.x-run.doorX)<80){
      run.x=run.doorX; /* behind the door, not beside it */
      run.hidden=true;run.hacking=false;run.moving=false;
      if(run.agent.bypass)startBypass3(); /* re-hiding restarts the bypass */
      run.msg='HIDDEN';
    }else run.msg='NO HIDING HERE';
  }
  function updateBypass3(dt){
    var a=run.agent,b=a.bypass;b.t+=dt;
    if(b.graceT>0)b.graceT-=dt;
    if(a.state==='glitch'){
      a.glitchT-=dt;
      if(a.glitchT<=0){a.transformed=true;a.state='bypass';run.msg='⚠ AGENT';
        if(root.XtrixSfx)XtrixSfx.play('warn');}
      return;
    }
    a.state='bypass';
    /* Exiting and following him is not a free tail (Board 1):
       behind him within 170px, or moving his way within 320px
       after 0.6s, and he checks back — 1.2s stand, then he seeks
       where you are. Exiting away keeps full grace. */
    if(!run.hidden&&b.t>=0.6&&(run.x-a.x)*b.dir<0&&
        (Math.abs(a.x-run.x)<170||
         (run.moving&&run.face===b.dir&&Math.abs(a.x-run.x)<320))){
      a.bypass=null;a.lastSeen=run.x;a.lostT=0;
      a.state=a.transformed?'seek':'host';a.checkbackT=1.2;
      if(a.transformed){a.seekPhase='look';a.seekT=0;a.seekDir=-b.dir;a.checkX=null;}
      run.msg='⚠ HE HEARD YOU';syncHost3();return;
    }
    var sp=a.transformed?172:Math.max(105,tune().hostSpeed+45);
    var arrived=!moveToward3(a,b.targetX,sp,dt);
    if(arrived)a.dir=b.dir; /* facing away from the door, never back at it */
    if(arrived&&b.t>=HIDE_BYPASS_MIN&&b.graceT<=0){
      var dir=b.dir;a.bypass=null;a.lostT=0;a.lastSeen=a.x;a.cycle=0;
      a.state=a.transformed?'patrol':'host';
      var cont=Math.max(80,Math.min(run.world-80,a.x+dir*420));
      a.target=Math.abs(cont-run.x)>=320?cont:farPatrolX();
    }
  }
  function updateAgent3(dt){
    var a=run.agent;
    /* Trapped is trapped: the full 3s in place. Sight, close
       presence and hiding do not cancel it, and he cannot touch
       you. Then he patrols far — fairness after, not during. */
    if(a.state==='trapped'){
      a.trapT-=dt;a.moving=false;
      if(a.trapT<=0){a.state='patrol';a.lostT=0;a.target=farPatrolX();
        run.msg="HE'S OUT";}
      syncHost3();return;
    }
    var dist=Math.abs(a.x-run.x);
    a.moving=false;
    /* A hidden player is never a target. Anyone aware of you, and
       anyone who comes near the door, is sent past it. A far-away
       unaware patrol is NOT summoned — hiding must not call him. */
    if(run.hidden&&!a.bypass&&(a.state==='glitch'||a.state==='chase'||
        (a.state==='seek'&&dist<=900)||(a.transformed&&run.hunted&&dist<=760)||dist<=320))
      startBypass3();
    if(a.bypass){updateBypass3(dt);syncHost3();return;} /* no vision, no hearing, no touch */
    if(a.state==='host'){
      a.cycle+=dt;
      var hears=!run.hidden&&((run.hacking&&dist<520)||(run.sprinting&&dist<380));
      if(run.hidden){
        /* no address for you: patrol like a worker, away from the door */
        if(Math.abs(a.x-a.target)<10||Math.abs(a.target-run.x)<320)a.target=farPatrolX();
        moveToward3(a,a.target,tune().hostSpeed,dt);
      }else if(canSee3(tune().sight)||run.trace>=75){
        a.state='glitch';a.glitchT=tune().transformTime;
        a.dir=run.x>=a.x?1:-1;run.msg='⚠ —';
        if(root.XtrixSfx)XtrixSfx.play('warn');
      }else if(hears){
        moveToward3(a,run.x,82,dt);
      }else if(a.cycle%5<3.2){
        moveToward3(a,run.x,tune().hostSpeed,dt); /* drifts your way, too steady */
      }else{
        a.dir=run.x>=a.x?1:-1; /* stands and stares, 1.8s */
      }
      syncHost3();return;
    }
    if(a.state==='glitch'){
      a.glitchT-=dt;if(!run.hidden)a.dir=run.x>=a.x?1:-1;
      if(a.glitchT<=0){a.transformed=true;a.state=run.hidden?'seek':'chase';
        if(a.state==='seek'){a.seekPhase='go';a.seekT=0;a.checkX=null;}
        else a.lastSeen=run.x;
        run.msg='⚠ AGENT';if(root.XtrixSfx)XtrixSfx.play('warn');}
      syncHost3();return;
    }
    /* transformed */
    if(a.checkbackT>0){a.checkbackT-=dt;a.moving=false;
      a.dir=run.x>=a.x?1:-1;syncHost3();return;}
    var sees=canSee3(tune().sight+40);
    var hears2=!run.hidden&&((run.hacking&&dist<520)||(run.sprinting&&dist<380));
    if(run.decoy&&!((sees||dist<100)&&dist<150)){
      a.state='decoy'; /* a decoy really does break the chase — from 150px out */
    }else if(run.hidden){
      if(a.state==='chase'){a.state='seek';a.seekPhase='go';a.seekT=0;a.checkX=null;}
    }else if(sees||(dist<100&&(run.hunted||a.state==='seek'||a.state==='decoy'||a.state==='chase'))){
      /* sight, or close presence while hunting; a patrol that lost
         you can still be slipped past from behind */
      a.state='chase';a.lastSeen=run.x;a.lostT=0;
    }else if(a.state==='chase'){
      a.state='seek';a.seekPhase='go';a.seekT=0;a.checkX=null;
    }else if(hears2&&(a.state==='seek'||a.state==='patrol')){
      a.lastSeen=run.x+(Math.random()*240-120); /* noise is a direction, not an address */
      if(a.state==='patrol'){a.state='seek';a.seekPhase='go';a.seekT=0;a.checkX=null;}
    }
    if(a.state==='chase'){
      moveToward3(a,run.hunted?run.x:a.lastSeen,run.hunted?188:196,dt);
    }else if(a.state==='decoy'&&run.decoy){
      if(Math.abs(run.decoy.x-a.x)>30)moveToward3(a,run.decoy.x,156,dt);
      else{run.decoy=null;a.state='trapped';a.trapT=3;a.moving=false;
        run.msg='TRAPPED — 3s';if(root.XtrixSfx)XtrixSfx.play('success');}
    }else if(a.state==='seek'){
      /* search, don't camp: last-seen, look, one more point, give up */
      if(a.seekPhase==='go'){
        if(!moveToward3(a,a.lastSeen,150,dt)){a.seekPhase='look';a.seekT=0;a.seekDir=a.dir;}
      }else if(a.seekPhase==='look'){
        a.moving=false;a.seekT+=dt;
        a.dir=a.seekT<0.65?a.seekDir:-a.seekDir;
        if(a.seekT>=1.3){
          a.seekPhase='check';a.seekT=0;
          a.checkX=Math.max(80,Math.min(run.world-80,a.lastSeen+(a.x<a.lastSeen?170:-170)));
        }
      }else if(a.seekPhase==='check'){
        if(!moveToward3(a,a.checkX,132,dt)){a.seekPhase='look2';a.seekT=0;a.seekDir=a.dir;}
      }else{
        a.moving=false;a.seekT+=dt;
        a.dir=a.seekT<0.5?a.seekDir:-a.seekDir;
        if(a.seekT>=1.0){
          a.state='patrol';a.lostT=0;
          a.target=run.x<run.world/2?run.world-200:200; /* far zone: exit window */
          var wasHunted=run.hunted;cutTrace(35);
          if(wasHunted&&!run.hunted)run.msg='HE LOST YOU';
        }
      }
    }else{ /* patrol: off your screen, he may be someone else — far only */
      a.state='patrol';a.lostT+=dt;
      if(a.lostT>2&&dist>650){
        var far=run.npcs.filter(function(n){
          return n!==a.host&&Math.abs(n.x-run.x)>520;});
        if(far.length){
          var old=a.host;
          possess3(far[Math.floor(Math.random()*far.length)]);
          old.pauseT=2;old.target=randomPatrolX();return;
        }
        a.lostT=0;
      }
      if(Math.abs(a.x-a.target)<10||(run.hidden&&Math.abs(a.target-run.x)<320))
        a.target=run.hidden?farPatrolX():randomPatrolX();
      moveToward3(a,a.target,100,dt);
    }
    syncHost3();
    if(Math.abs(a.x-run.x)<30&&!run.hidden){
      /* grab freeze first (Board 1: 1.7s), penalty after */
      run.caughtT=0;run.hacking=false;run.moving=false;runKeys={};kb={};
      a.dir=run.x>a.x?1:-1;run.msg='CAUGHT';
      if(root.XtrixSfx)XtrixSfx.play('caught');
      try{if(navigator.vibrate)navigator.vibrate([120,60,200]);}catch(e){}
    }
  }
  /* CODE VISION (Board 1): 100 charge, drains 25/s, recharges 8/s
     while off, needs 25 to start, +1.5 Trace/s while on. */
  function toggleCode3(){
    if(run.codeOn)run.codeOn=false;
    else if(run.codeCharge>=25){run.codeOn=true;run.msg='CODE VISION';}
    else run.msg='CODE VISION RECHARGING';
  }
  function updateCode3(dt){
    if(run.codeOn){
      run.codeCharge=Math.max(0,run.codeCharge-25*dt);
      if(!run.hunted)run.trace=Math.min(100,run.trace+1.5*dt);
      if(run.codeCharge<=0)run.codeOn=false;
    }else run.codeCharge=Math.min(100,run.codeCharge+8*dt);
  }
  /* THROW+ (Board 1): 2 a floor, 300px facing, clamped, 0.45s
     flight, then 10s of noise. Transformed Agent only — the host
     never investigates, and point-blank sight beats the noise. */
  function throwDecoy3(){
    if(run.hidden||run.proj)return;
    if(run.decoys<=0){run.msg='NO DECOYS';return;}
    run.decoys--;
    run.proj={x0:run.x,x1:Math.max(40,Math.min(run.world-40,run.x+run.face*300)),t:0};
  }
  /* One frame of the running level. Returns false when the run has
     handed over (switchboard, finish, capture reload). */
  function updateRun(dt){
    var f=run.floor;
    run.t+=dt;run.clock+=dt; /* the run clock is real: +30s hurts */
    if(run.caughtT>=0){
      run.caughtT+=dt;
      if(run.caughtT>1.7){
        /* Same effect as Level 1 (D.L.): back a floor (Floor 1 fully
           reloads), Trace 85, +30s on the clock, one decoy lost.
           No cooldown hack: the new host spawns >520px away and the
           transform itself is the grace, as on Board 1. */
        var prev=FLOORS[f.id-2];
        door(prev||f,{trace:85,clock:run.clock+30,caught:run.caught+1,
          decoys:Math.max(0,run.decoys-1),codeCharge:run.codeCharge,
          msg:prev?'CAUGHT — back a floor. Trace 85, +30s, decoy lost.':
                   'CAUGHT — floor reset. Trace 85, +30s, decoy lost.'});
        return false;
      }
      return true; /* frozen in his hand */
    }
    updateCode3(dt);
    var mv=(inRight()?1:0)-(inLeft()?1:0);
    if(run.hidden&&mv!==0)unhide3(); /* movement comes out of the hide */
    /* ENTER is contextual: hold-to-HACK near a terminal (2.4s, feet
       planted, Trace -22, once per terminal), door/phone otherwise.
       Optional relief only; patching never requires it. */
    var term=run.hidden?null:nearTerm(run);
    run.hacking=!!(inEnter()&&term);
    if(run.hacking){
      if(run.hackTarget!==term){run.hackTarget=term;run.hackP=0;}
      run.hackP+=dt/2.4;
      if(run.hackP>=1){
        term.hacked=true;run.hackP=0;run.hackTarget=null;run.hacking=false;
        cutTrace(22);
        run.msg='HACKED ✓ TRACE CUT ✓';run.hackDoneT=run.t+1.6;
        if(root.XtrixSfx)XtrixSfx.play('success');
      }
    }else if(run.hackP>0){ /* released: progress decays, Board 1 style */
      run.hackP=Math.max(0,run.hackP-dt*0.18);
      if(!run.hackP||!term||term!==run.hackTarget){run.hackP=0;run.hackTarget=null;}
    }
    run.moving=mv!==0&&!run.hidden&&!run.hacking;
    run.sprinting=run.moving&&inShift();
    if(run.moving){
      run.face=mv;run.x+=mv*(run.sprinting?296:182)*dt;run.step+=dt*9;
      run.x=Math.max(40,Math.min(run.world-40,run.x));
    }
    if(runKeys.hide){runKeys.hide=false;toggleHide3();}
    if(runKeys.code){runKeys.code=false;toggleCode3();}
    if(runKeys.throw){runKeys.throw=false;throwDecoy3();}
    /* exits before the Agent moves: reaching the ringing phone
       first is reaching it first (Board 1). It rings only when
       every floor's lines match in order — D.L.'s design, kept. */
    if(run.patched&&run.rings&&!run.hidden&&Math.abs(run.x-run.phoneX)<70){
      stopRun();finishRun(f);return false;
    }
    if(inEnter()&&!term&&!run.hidden){
      if(Math.abs(run.x-run.doorX)<70&&!run.patched){
        var snap={trace:run.trace,clock:run.clock,caught:run.caught,
          decoys:run.decoys,codeCharge:run.codeCharge,terms:run.terms};
        stopRun();start(f,snap);return false;
      }
      if(run.patched&&Math.abs(run.x-run.phoneX)<70)
        run.msg='The phone is silent — lines must match floor to floor, in order. Next: Floor '+nextFloorNeeded()+'.';
    }
    /* Trace (Board 1): no decay, no near-people bonus. 0.5/s base,
       +1.7 hacking, +0.9 sprinting; 100 = hunted. */
    if(!run.hunted){
      run.trace=Math.min(100,run.trace+dt*0.5+(run.hacking?dt*1.7:0)+(run.sprinting?dt*0.9:0));
      if(run.trace>=100){run.hunted=true;run.msg='⚠ FOUND — RUN / HIDE';}
    }
    var onCam=!run.hidden&&run.cams.some(function(c){
      return Math.abs(run.x-camCentre(c,run.t))<72;});
    run.onCam=onCam;
    if(onCam){
      run.trace=Math.min(100,run.trace+dt*5.5);
      if(run.t-run.camWarnT>2.6){run.camWarnT=run.t;run.msg='⚠ CAM';
        if(root.XtrixSfx)XtrixSfx.play('warn');}
      if(run.trace>=100&&!run.hunted){run.hunted=true;run.msg='⚠ FOUND — RUN / HIDE';}
    }
    if(run.proj){run.proj.t+=dt/0.45;
      if(run.proj.t>=1){run.decoy={x:run.proj.x1,age:0};run.proj=null;run.msg='NOISE';}}
    if(run.decoy){run.decoy.age+=dt;if(run.decoy.age>10)run.decoy=null;}
    updateNpcs(dt);updateAgent3(dt);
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
        '<div class="key-legend mono" aria-hidden="true">MOVE · SHIFT RUN · HOLD E ENTER/HACK · C CODE VISION · DOWN HIDE · F THROW · R RETRY · ESC PAUSE</div>'+
      '</div>'+
      '<div class="game-wrap b3-wrap">'+
        '<canvas class="b3-run" width="1100" height="420" aria-label="Hotel floor game"></canvas>'+
        '<div class="b3-searchWrap hidden"><span class="b3-searchLabel">…</span><div class="searchbar"><i class="b3-searchBar"></i></div></div>'+
        '<div class="b3-codeWrap" aria-hidden="true"><span>CODE</span><div class="searchbar"><i class="b3-codeBar"></i></div></div>'+
        '<div class="b3-phoneHud hidden" role="status" aria-label="Operator phone — tap to dismiss"><div class="b3-phoneFrom">☎ OPERATOR</div><p class="b3-phoneBody"></p></div>'+
        '<div class="b3-termHud hidden" aria-hidden="true"><div class="term-head">HOTEL.SYS // TERMINAL</div><pre class="b3-termLog"></pre><div class="searchbar"><i class="b3-termBar"></i></div></div>'+
        '<div class="touch-controls">'+
          '<div class="tc-cluster">'+
            '<button id="b3L" aria-label="Move left">◀</button>'+
            '<button id="b3R" aria-label="Move right">▶</button>'+
            '<button id="b3C" class="pill" aria-label="Code vision — see the system">CODE</button>'+
          '</div>'+
          '<div class="tc-cluster">'+
            '<button id="b3Spr" class="pill" aria-label="Run — hold">RUN</button>'+
            '<button id="b3S" class="pill" aria-label="Enter or hack — hold at a terminal">ENTER</button>'+
            '<button id="b3H" class="pill" aria-label="Hide or come out">HIDE</button>'+
            '<button id="b3T" class="pill upgraded" aria-label="Throw upgraded decoy — traps him for 3 seconds">THROW+</button>'+
          '</div>'+
        '</div>'+
        '<div class="pause-menu b3-pauseMenu hidden" role="dialog" aria-label="Paused"><div class="pause-box">'+
          '<div class="status">❚❚ PAUSED</div>'+
          '<button class="btn primary" id="b3PauseResume">▶ RESUME</button>'+
          '<button class="btn" id="b3PauseRestart">RESTART</button>'+
          '<button class="btn" id="b3PauseQuit">QUIT TO FLOORS</button>'+
        '</div></div>'+
      '</div>';
    box.appendChild(wrap);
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
    bindHold('b3L','left');bindHold('b3R','right');
    bindHold('b3Spr','shift');bindHold('b3S','enter');
    bindTap('b3H','hide');bindTap('b3T','throw');bindTap('b3C','code');
    runUi.phone.addEventListener('pointerdown',function(e){
      e.preventDefault();if(run)run.phoneOff=run.phoneKey;runUi.phone.classList.add('hidden');});
    q('#b3ExitBtn').addEventListener('click',hub);
    q('#b3RestartBtn').addEventListener('click',function(){door(f);});
    q('#b3PauseBtn').addEventListener('click',function(){setRunPaused(!runPaused);});
    q('#b3PauseResume').addEventListener('click',function(){setRunPaused(false);});
    q('#b3PauseRestart').addEventListener('click',function(){door(f);});
    q('#b3PauseQuit').addEventListener('click',hub);
    run={floor:f,x:carry.x!=null?carry.x:120,world:2600,doorX:1900,phoneX:2450,
      patched:!!carry.patched,rings:!!carry.rings,face:1,step:0,
      trace:carry.trace||0,hunted:(carry.trace||0)>=100,hidden:false,
      codeOn:false,codeCharge:carry.codeCharge!=null?carry.codeCharge:100,
      decoys:carry.decoys!=null?carry.decoys:2,decoy:null,proj:null,
      caught:carry.caught||0,caughtT:-1,clock:carry.clock||0,t:0,
      moving:false,sprinting:false,hacking:false,msg:carry.msg||'',
      terms:carry.terms||b3Props().terms,cams:b3Props().cams,
      hackP:0,hackTarget:null,camWarnT:-9,npcs:[],agent:null};
    spawnHotel(run.x);
    var gen=++runGen;
    drawRun(cv);
    var last=performance.now();
    function loop(now){
      if(!run||gen!==runGen)return; /* a stopped/replaced run never revives */
      if(runPaused){last=now;runRAF=requestAnimationFrame(loop);return;}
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
    var u=runUi,term=run.hidden?null:nearTerm(run);
    u.obj.textContent=!run.patched?'◎ MAINTENANCE DOOR ▶':
      run.rings?'☎ PHONE ▶▶':'✓ LINES · FLOOR '+nextFloorNeeded()+' NEXT';
    u.list.textContent=(run.patched?'▣ ':'▢ ')+'⚡'+
      run.terms.filter(function(t){return t.hacked;}).length+'/2 ◉'+run.decoys+
      ' ⏱'+Math.floor(run.clock/60)+':'+('0'+Math.floor(run.clock%60)).slice(-2);
    u.msg.textContent=run.msg||'';
    u.traceBar.style.width=run.trace+'%';
    u.tracePct.textContent=Math.floor(run.trace)+'%'+(run.hunted?' ⚠':(run.onCam?' CAM':''));
    u.codeBar.style.width=run.codeCharge+'%';
    u.enter.textContent=term?'HACK':'ENTER';
    u.enter.classList.toggle('ready',!!(!run.hidden&&(term||
      (!run.patched&&Math.abs(run.x-run.doorX)<70)||
      (run.patched&&Math.abs(run.x-run.phoneX)<70))));
    u.hide.classList.toggle('ready',Math.abs(run.x-run.doorX)<80&&!run.hidden);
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
    if(run.phoneOff===key)u.phone.classList.add('hidden');
    else{
      u.phoneFrom.textContent='☎ OPERATOR · TRACE '+Math.floor(run.trace)+'%';
      u.phoneBody.textContent=key==='start'?
        'The lines are damaged. Maintenance door, then patch them in order. Watch the people.':
        key==='ring'?'All lines match. That phone is ringing — RUN.':
        'Floor lines connected. Floor '+nextFloorNeeded()+' next, in order.';
      u.phone.classList.remove('hidden');
    }
  }
  function drawRun(cv){
    var g=cv.getContext('2d'),W=cv.width,H=cv.height;
    var cam=Math.max(0,Math.min(run.world-W,run.x-W/2));
    g.clearRect(0,0,W,H);
    var grad=g.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,'#06231a');grad.addColorStop(.75,'#03150d');grad.addColorStop(1,'#010805');
    g.fillStyle=grad;g.fillRect(0,0,W,H);
    /* Cinematic side-on floor painting, mirrored tiles (no seams),
       scrolling 1:1 with the camera. Flat corridor stays as the
       fallback until the embedded WebP decodes. */
    var ra=RUN_ART[run.floor.id]||RUN_ART[1],bg=b3Img(ra.key);
    if(bg){
      var bh=470,bw=bh*bg.naturalWidth/bg.naturalHeight;
      var first=Math.floor(cam/bw);
      for(var ti=first;ti*bw<cam+W;ti++){
        var tx=ti*bw-cam;
        if(Math.abs(ti%2)===1){g.save();g.translate(tx+bw,0);g.scale(-1,1);
          g.drawImage(bg,0,ra.y,bw,bh);g.restore();}
        else g.drawImage(bg,tx,ra.y,bw,bh);
      }
      /* ground contact shadow + top/bottom cinematic falloff */
      var fg=g.createLinearGradient(0,0,0,H);
      fg.addColorStop(0,'rgba(0,3,2,.55)');fg.addColorStop(.22,'rgba(0,3,2,0)');
      fg.addColorStop(.8,'rgba(0,3,2,0)');fg.addColorStop(1,'rgba(0,3,2,.62)');
      g.fillStyle=fg;g.fillRect(0,0,W,H);
      g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,H-90,W,3);
    }else{
      /* hotel corridor: columns, doors, sconces */
      for(var wx=80;wx<run.world;wx+=260){
        var sx=wx-cam;if(sx<-160||sx>W+160)continue;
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
    /* Level 1 terminals + cameras, sprite with code fallback */
    run.terms.forEach(function(tm){
      var tx=tm.x-cam;if(tx<-90||tx>W+90)return;
      g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(tx,H-86,30,6,0,0,7);g.fill();
      if(!drawProp(g,tm.hacked?'terminalHacked':'terminalActive',tx,H-88,120,76)){
        g.fillStyle='#2c352e';g.fillRect(tx-26,H-140,52,7);g.fillRect(tx-4,H-133,8,43);
        g.fillStyle='#0d1710';g.fillRect(tx-22,H-192,44,48);
        g.strokeStyle=tm.hacked?'#3a4a3e':'#46ff7a';g.lineWidth=2;g.strokeRect(tx-22,H-192,44,48);
        g.fillStyle=tm.hacked?'#3f5a46':'#46ff7a';
        if(tm.hacked){g.font='10px monospace';g.textAlign='center';g.fillText('HACKED',tx,H-164);}
        else{g.fillRect(tx-15,H-184,30,4);g.fillRect(tx-15,H-174,20,4);g.fillRect(tx-15,H-164,25,4);}
      }
      if(!tm.hacked){g.fillStyle='rgba(157,184,163,.9)';g.font='12px monospace';
        g.textAlign='center';g.fillText('\u26a1',tx,H-216);}
    });
    run.cams.forEach(function(c){
      var cx=c.x-cam;if(cx<-260||cx>W+260)return;
      var ctr=camCentre(c,run.t)-cam;
      g.fillStyle='rgba(255,80,50,.07)';
      g.beginPath();g.moveTo(cx,84);g.lineTo(ctr-78,H-90);g.lineTo(ctr+78,H-90);
      g.closePath();g.fill();
      if(!drawProp(g,'cameraCeiling',cx,98,52,64)){
        g.fillStyle='#22282a';g.fillRect(cx-14,62,28,16);}
      g.fillStyle=(Math.floor(run.t*2)%2)?'#ff3b30':'#7a1d16';
      g.beginPath();g.arc(cx,88,3.5,0,7);g.fill();
      g.fillStyle='rgba(255,120,100,.8)';g.font='10px monospace';g.textAlign='center';
      g.fillText('CAM',cx,58);
    });
    /* maintenance door (the hide) */
    var dx=run.doorX-cam;
    var doorImg=b3Img('door');
    g.save();g.shadowColor=run.patched?'rgba(70,255,122,.85)':'rgba(255,179,64,.7)';g.shadowBlur=26;
    if(doorImg)g.drawImage(doorImg,535,80,340,590,dx-64,112,128,H-202);
    else{g.fillStyle=run.patched?'#123524':'#1a2b33';g.fillRect(dx-46,120,92,H-210);}
    g.restore();
    g.strokeStyle=run.patched?'#46ff7a':'#ffb340';g.lineWidth=3;g.strokeRect(dx-64,112,128,H-202);
    g.fillStyle=run.patched?'#46ff7a':'#ffb340';
    g.font='700 15px monospace';g.textAlign='center';
    g.fillStyle='rgba(0,5,3,.78)';g.fillRect(dx-82,86,164,24);g.fillStyle=run.patched?'#46ff7a':'#ffb340';
    g.fillText(run.patched?'✓ LINES FIXED':'MAINTENANCE',dx,103);
    g.fillRect(dx+30,268,7,7);
    /* escape phone */
    var px=run.phoneX-cam;
    g.fillStyle=run.patched?'#46ff7a':'rgba(180,220,195,.85)';
    g.font='700 15px monospace';
    g.fillStyle='rgba(0,5,3,.78)';g.fillRect(px-52,132,104,24);
    g.fillStyle=run.patched?'#46ff7a':'rgba(180,220,195,.9)';
    g.fillText(run.patched?'☎ ESCAPE':'☎',px,149);
    var propKey=run.patched&&run.rings?'phoneRinging':(run.patched?'phoneEscapeOn':'phoneEscapeOff');
    var prop=root.XtrixPropSprites&&root.XtrixPropSprites[propKey];
    var phoneImg=cachedImg('prop:'+propKey,prop&&prop.src);
    if(phoneImg){var ph=168,pw=ph*phoneImg.naturalWidth/phoneImg.naturalHeight;
      g.save();if(run.patched){g.shadowColor='rgba(70,255,122,.9)';g.shadowBlur=24;}
      g.drawImage(phoneImg,px-pw/2,H-90-ph,pw,ph);g.restore();}
    else g.fillRect(px-16,170,32,120);
    if(run.patched&&run.rings){
      var pulse=8+Math.sin(performance.now()/160)*5;
      g.strokeStyle='rgba(70,255,122,.8)';g.lineWidth=2;
      g.beginPath();g.arc(px,190,pulse+14,0,7);g.stroke();
    }
    /* runner — hidden means behind the door: no body, as Level 1 */
    var rx=run.x-cam,ry=H-90,bob=Math.abs(Math.sin(run.step))*5;
    if(!run.hidden){
    g.fillStyle='rgba(0,0,0,.45)';
    g.beginPath();g.ellipse(rx,ry+4,26,7,0,0,7);g.fill();
    var rid=root.XtrixCharacters&&XtrixCharacters.runnerId?XtrixCharacters.runnerId():'runnerM';
    var moving=run.moving;
    var spr=root.XtrixRunnerSprites&&root.XtrixRunnerSprites[rid]&&
      root.XtrixRunnerSprites[rid][moving?'run':'idle'];
    var sprImg=spr&&cachedImg('runner:'+rid+':'+(moving?'run':'idle'),spr.src);
    if(sprImg){
      var sc=.82;g.save();g.translate(rx,ry);g.scale(run.face,1);
      g.shadowColor='rgba(70,255,170,.45)';g.shadowBlur=14;
      g.drawImage(sprImg,-spr.ax*sc,-spr.ay*sc-(moving?bob:0),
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
    }
    /* NPCs + Agent */
    run.npcs.forEach(function(n){
      if(n.host&&(run.agent.transformed||run.agent.state==='glitch'))return;
      var nx=n.x-cam;if(nx<-80||nx>W+80)return;
      /* D.L.'s hotel people at honest scale (Concierge 184,
         Guest 180, Housekeeping 178, Bellhop 182px crown-to-sole),
         soles on y330 beside the ~187px Runner, walk bob and mirror
         as Board 1. CODE: green ordinary / red-white host silhouette,
         labels and reveal unchanged. All four roles painted now;
         missing/loading art still falls back flat. */
      var hotelArt={CONCIERGE:['concierge',184],GUEST:['guest',180],
        HOUSEKEEPING:['housekeeping',178],BELLHOP:['bellhop',182]}[n.role];
      var painted=hotelArt&&root.XtrixNpc&&
        XtrixNpc.draw(g,hotelArt[0],n.moving===false?'idle':'walk',nx,ry,n.dir,hotelArt[1],1,
          run.codeOn?(n.host?'host':'green'):null,
          -Math.abs(Math.sin(n.phase||0))*3);
      if(!painted){
        g.save();g.translate(nx,ry);g.scale(n.dir,1);
        g.fillStyle=n.role==='HOUSEKEEPING'?'#274b63':n.role==='CONCIERGE'?'#5b2333':'#333a45';
        g.beginPath();g.moveTo(-11,-100);g.lineTo(11,-100);g.lineTo(16,-6);g.lineTo(-16,-6);g.closePath();g.fill();
        g.fillStyle='#c9a07a';g.beginPath();g.arc(0,-114,11,0,7);g.fill();
        g.fillStyle='#1a1a1a';g.fillRect(-11,-128,22,8);
        g.restore();
      }
      g.fillStyle=run.codeOn?(n.host?'#ff5c5c':'#37e0ff'):'rgba(214,255,224,.75)';
      g.font='11px monospace';g.textAlign='center';
      g.fillText(run.codeOn?(n.host?'HOST':'CODE') : n.role,nx,painted?ry-hotelArt[1]-10:ry-140);
    });
    if(run.agent.transformed||run.agent.state==='glitch'){
      var ax=run.agent.x-cam,aSt=run.agent.state;
      var aKey=run.caughtT>=0?'grab':aSt==='glitch'?'transform':
        !run.agent.moving?'idle':aSt==='chase'?'chase':'walk'; /* Board 1 poses */
      var aSpr=root.XtrixAgentSprites&&root.XtrixAgentSprites[aKey];
      var aImg=aSpr&&cachedImg('agent:'+aKey,aSpr.src);
      /* Level 1 glitch effect around the Agent */
      if(aSt==='glitch'||Math.random()<0.35){
        for(var gi=0;gi<5;gi++){
          g.fillStyle='rgba('+(Math.random()<0.5?'70,255,122':'255,60,60')+','+(0.12+Math.random()*0.25)+')';
          g.fillRect(ax-46+Math.random()*30,ry-190+Math.random()*180,60+Math.random()*50,3);
        }
      }
      if(aImg){
        var asc=0.78;
        g.save();g.translate(ax,ry);g.scale(run.agent.dir<0?-1:1,1) /* facing = movement, not the player */;
        g.shadowColor='rgba(255,60,60,.75)';g.shadowBlur=18;
        g.drawImage(aImg,-aSpr.ax*asc,-aSpr.ay*asc,
          aImg.naturalWidth*asc,aImg.naturalHeight*asc);
        g.restore();
      }else{
        g.save();g.translate(ax,ry);g.scale(run.agent.dir<0?-1:1,1) /* facing = movement, not the player */;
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
      if(run.caughtT>=0){
        /* Bruno's Board 1 caught effects (373e1c9), ported onto this
           1.7s grab freeze: red flash, glitch slices, shaking CAUGHT.
           Sound + vibrate [120,60,200] fire when the grab lands. */
        g.fillStyle='rgba(255,30,30,'+(0.16+Math.random()*0.18)+')';
        g.fillRect(0,0,W,H);
        for(var ci=0;ci<14;ci++){
          g.fillStyle='rgba('+(Math.random()<0.5?'255,60,60':'70,255,122')+','+(0.2+Math.random()*0.4)+')';
          g.fillRect(Math.random()*W,Math.random()*H,80+Math.random()*220,3+Math.random()*5);
        }
        g.fillStyle='#ff5c5c';g.font='700 54px monospace';g.textAlign='center';
        g.shadowColor='rgba(255,0,0,.9)';g.shadowBlur=26;
        g.fillText('CAUGHT',W/2+(Math.random()-0.5)*10,H/2);
        g.shadowBlur=0;
      }
    }
    if(run.proj){var ppx=run.proj.x0+(run.proj.x1-run.proj.x0)*run.proj.t-cam,
        ppy=ry-70-Math.sin(Math.PI*run.proj.t)*90;
      g.fillStyle='#ffb340';g.fillRect(ppx-3,ppy-3,6,6);}
    if(run.decoy){
      var ddx=run.decoy.x-cam,pr=(run.t*40)%50;
      g.strokeStyle='rgba(255,179,64,'+(1-pr/50)+')';g.lineWidth=2;
      g.beginPath();g.arc(ddx,ry-4,8+pr,0,7);g.stroke();
      if(!drawProp(g,'decoy',ddx,ry+2,18,30)){
        g.fillStyle='#ffb340';g.beginPath();
        g.arc(ddx,ry-8,7+Math.sin(performance.now()/120)*2,0,7);g.fill();}
    }
    if(run.hidden){
      g.fillStyle='#46ff7a';g.font='11px monospace';g.textAlign='center';
      g.fillText('HIDDEN',rx,ry-230);
    }
    if(run.codeOn){
      g.fillStyle='rgba(55,224,255,.08)';g.fillRect(0,0,W,H);
      /* code-drawn system nodes, Board 1 labels and colours */
      var node=function(x,y,col,label,ring){
        var sx=x-cam;if(sx<-70||sx>W+70)return;
        g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.5;
        if(ring){g.beginPath();g.arc(sx,y,16+3*Math.sin(run.t*5),0,7);g.stroke();}
        g.save();g.translate(sx,y);g.rotate(Math.PI/4);g.fillRect(-5,-5,10,10);g.restore();
        g.beginPath();g.moveTo(sx,y+8);g.lineTo(sx,ry);g.stroke();
        g.font='10px monospace';g.textAlign='center';g.fillText(label,sx,y-24);
      };
      run.terms.forEach(function(tm){node(tm.x,ry-80,
        tm.hacked?'rgba(120,150,130,.6)':'#37e0ff',tm.hacked?'BURNED':'TERMINAL',!tm.hacked);});
      run.cams.forEach(function(c){node(c.x,84,'#ff3b30','CAM');});
      node(run.doorX,ry-110,'rgba(255,179,64,.85)','MAINTENANCE',!run.patched);
      node(run.phoneX,ry-100,'#ffb340','ESCAPE',true);
    }
    /* prompts — Level 1's single boxed prompt over the Runner */
    var pTerm=run.hidden?null:nearTerm(run),promptTxt=null;
    if(run.hackP>0)promptTxt='…';
    else if(pTerm)promptTxt='HOLD HACK';
    else if(!run.hidden&&!run.patched&&Math.abs(run.x-run.doorX)<70)promptTxt='ENTER';
    else if(!run.hidden&&Math.abs(run.x-run.doorX)<80)promptTxt='↓ HIDE';
    else if(!run.hidden&&run.patched&&run.rings)promptTxt='☎ ▶▶';
    else if(!run.hidden&&run.patched&&Math.abs(run.x-run.phoneX)<70)promptTxt='ENTER ☎';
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
    if(f.id===FLOORS.length&&root.JackSave&&JackSave.completeBoard)JackSave.completeBoard(3);
    box.classList.remove('b3-running');box.innerHTML='';artBg('lobby');
    var c=el('div','b3-card');
    c.appendChild(el('p','b3-k',f.name));
    c.appendChild(el('h2','','Out. Lines restored.'));
    c.appendChild(el('p','b3-dim','Score '+state.score+'.'+
      (f.id===FLOORS.length?' ACT 3 COMPLETE — the hotel can hear itself again.':'')));
    var next=FLOORS[f.id];
    var b=el('button','b3-primary',next?'NEXT FLOOR':'BACK TO FLOORS');
    b.addEventListener('click',function(){if(next)door(next);else hub();});
    c.appendChild(b);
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
        door(f2,{patched:true,x:1900,rings:nextFloorNeeded()===0,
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
    if(won&&state.floor.id===3&&root.JackSave&&JackSave.completeBoard)
      JackSave.completeBoard(3);
    box.innerHTML='';
    var c=el('div','b3-card');
    c.appendChild(el('p','b3-k',state.floor.name));
    c.appendChild(el('h2','',won?'Lines restored.':'The board went dark.'));
    c.appendChild(el('p','b3-dim',won?
      'Every call patched. Score '+state.score+'.'+
      (state.floor.id===3?' ACT 3 COMPLETE — the hotel can hear itself again.':''):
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

  function wire(){
    var b=doc.getElementById('board3Btn');
    if(b&&!b.__b3){b.__b3=true;b.addEventListener('click',open);}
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
    if(e.code==='ArrowDown'||e.code==='KeyS'||e.code==='KeyH')runKeys.hide=true;
    if(e.code==='KeyC'||e.code==='KeyV')runKeys.code=true;
    if(e.code==='KeyF')runKeys.throw=true;
  });
  doc.addEventListener('keyup',function(e){kb[e.code]=false;});
  root.XtrixBoard3={open:open,close:close,unlocked:unlocked,
    _state:function(){return state;},_run:function(){return run;},
    _props:{b3Props:b3Props,camCentre:camCentre,nearTerm:nearTerm},FLOORS:FLOORS};
})(typeof window!=='undefined'?window:globalThis);
