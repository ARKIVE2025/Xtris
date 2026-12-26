/* Jack In — dive flow, boot loader, service worker */
"use strict";

  function endDive(ok,title,text){
    if(window.JackPause)JackPause.resume();
    /* Admin developer test mode (js/devtools.js) is an unscored
       developer dive too: no best time, no boards[1], no story
       count and no Freed claim below, however the dive was set up.
       active() is server-verified-admin only, so players never
       see this branch. */
    var testDive=!!(window.XtrixDevTest&&XtrixDevTest.active());
    var devDive=testDive||!!(window.XtrixFreed&&XtrixFreed.developerMode());
    var runScore=null;
    if(ok&&window.JackSave&&window.JackLevels&&!devDive){
      var lvl=JackLevels.current();
      var score=Math.max(0,Math.round(1600-elapsed*2+totalHacks*60+throwsLeft*40-Math.floor(trace)));
      runScore=score;
      var res=JackSave.recordWin(lvl,elapsed,score);
      text='Meridian Office clear · Score '+score+' · Time '+JackSave.fmtTime(elapsed)+' · Best '+JackSave.fmtTime(res.best.time)+(res.newBest?' ★':'')+(res.unlockedNext?' · L'+(lvl+1)+' unlocked':'');
      if(JackLevels.setCurrent)JackLevels.setCurrent(1); /* retry = the whole board */
      JackLevels.refresh();
    }else if(ok&&devDive){
      text='Developer dive · unscored — best times stay honest.';
      if(window.JackLevels&&JackLevels.setCurrent)JackLevels.setCurrent(1);
    }
    if(ok&&!testDive&&window.XtrixFreed&&window.XtrixFreedGame){
      /* guest note / Freed claim; never blocks the result screen.
         Test dives skip it entirely - a set-up run claims nothing. */
      XtrixFreed.onWin(XtrixFreedGame.run()).then(function(note){
        var t=document.getElementById('endText');
        if(t&&note&&t.textContent.indexOf(note)<0)t.textContent=(t.textContent?t.textContent+' ':'')+note;
      }).catch(function(){});
    }
    clearTimers();stopRain();stopGame();clearInput();
    document.querySelector('.overlay .inner').classList.remove('game-mode');
    phaseSeat.classList.add('hidden');phaseIn.classList.add('hidden');phaseEnd.classList.remove('hidden');
    document.getElementById('endStatus').textContent=ok?'OUT':'DISCONNECTED';
    document.getElementById('endStatus').style.color=ok?'var(--green)':'var(--red)';
    document.getElementById('endTitle').textContent=title;
    document.getElementById('endText').textContent=text||'';
    /* Board 1 complete -> Act 2 transition (D.L.): full board only,
       floor 1 through the ringing phone in one dive. */
    var act2=document.getElementById('act2Btn');
    if(act2){
      var run=(window.XtrixFreedGame&&XtrixFreedGame.run)?XtrixFreedGame.run():null;
      var fullBoard=!!(ok&&run&&run.startFloor===1&&
        [1,2,3,4].every(function(n){return run.visited.indexOf(n)>=0;}));
      act2.classList.toggle('hidden',!fullBoard);
      /* Developer dives are unscored and mint nothing: no boards[1],
         so no capability choice can be farmed in developer mode. */
      if(fullBoard&&!devDive&&window.JackSave&&JackSave.completeBoard){
        JackSave.completeBoard(1);
        /* v304: board-keyed score so Meridian shows in YOUR SCORES */
        if(runScore!=null&&JackSave.recordBoardScore)JackSave.recordBoardScore(1,elapsed,runScore);}
      if(fullBoard&&!testDive&&window.XtrixStory&&!window.__xtrixFreed1){window.__xtrixFreed1=true;XtrixStory.freePeople(1,1);}
      if(fullBoard)document.getElementById('endText').textContent=
        (text?text+' · ':'')+'ACT 1 COMPLETE — the Chair is waiting.';
    }
  }
  function goAct2(){
    /* The clear that showed this button earns the Chair even if
       save/levels were unavailable at endDive time. */
    if(window.JackSave&&JackSave.completeBoard&&!(window.XtrixDevTest&&XtrixDevTest.active()))JackSave.completeBoard(1,true);
    closeOverlay();
    var open2=function(){if(window.XtrixBoard2&&XtrixBoard2.returnToChair)XtrixBoard2.returnToChair(1);else if(window.XtrixBoard2&&XtrixBoard2.open)XtrixBoard2.open();};
    var go2=function(){jackInTransition(open2);};if(window.XtrixStory)XtrixStory.transition(1,2,go2);else go2();
  }
  function retryGame(){
    clearTimers();stopRain();stopGame();clearInput();
    phaseSeat.classList.add('hidden');phaseEnd.classList.add('hidden');phaseIn.classList.remove('hidden');
    document.querySelector('.overlay .inner').classList.add('game-mode');
    canvas.style.display='none';
    startGame();
  }
  /* v167 shared jack-in transition (Cliff task, D.L. direction):
     every board entry gets the seat sequence. Tap/key skips,
     reduced-motion goes straight in, fail-safe always fires. */
  var jackInBusy=false;
  function jackInTransition(done,opts){
    opts=opts||{};
    if(jackInBusy)return false;
    var reduced=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if(reduced){done&&done();return true;}
    jackInBusy=true;
    overlay.classList.add('open');document.body.style.overflow='hidden';
    document.querySelector('.overlay .inner').classList.remove('game-mode');
    phaseSeat.classList.remove('hidden');phaseIn.classList.add('hidden');phaseEnd.classList.add('hidden');
    canvas.style.display='';startRain();
    var dur=opts.fast?1600:2800,finished=false;
    var steps=[[0,'SIT BACK','Jacking in\u2026',8],[.32,'','\u2026',38],[.58,'','Dropping\u2026',72],[.85,'LINK','In.',100]];
    steps.forEach(function(st){later(function(){seatStatus.textContent=st[1];seatTitle.textContent=st[2];seatText.textContent='';seatBar.style.width=st[3]+'%';seatPct.textContent=st[3]+'%';},Math.round(dur*st[0]));});
    function finish(){
      if(finished)return;finished=true;jackInBusy=false;
      overlay.removeEventListener('click',finish,true);
      document.removeEventListener('keydown',keySkip,true);
      clearTimers();stopRain();canvas.style.display='none';
      phaseSeat.classList.add('hidden');
      overlay.classList.remove('open');
      document.body.style.overflow='';document.documentElement.style.overflow=''; /* v191 frozen-scroll fix: transition must not leave page locked; destination board re-locks itself */
      if(done)done();
    }
    function keySkip(e){if(e.key==='Enter'||e.key===' '||e.key==='Escape')finish();}
    overlay.addEventListener('click',finish,true);
    document.addEventListener('keydown',keySkip,true);
    later(finish,dur);
    setTimeout(finish,dur+1500); /* fail-safe: never trap behind animation */
    return true;
  }
  window.XtrixJackInTransition=jackInTransition;
  function openJackIn(){
    /* v133: normal PLAY clears DEV protection (see devtools) */
    if(window.XtrixDevTest&&XtrixDevTest.clearProtection)XtrixDevTest.clearProtection();
    try{var de=document.documentElement,rf=de.requestFullscreen||de.webkitRequestFullscreen;if(rf&&!document.fullscreenElement){var fp=rf.call(de);if(fp&&fp.catch)fp.catch(function(){});}}catch(e){}
    try{if(screen.orientation&&screen.orientation.lock){var pr=screen.orientation.lock('landscape');if(pr&&pr.catch)pr.catch(function(){});}}catch(e){}
    overlay.classList.add('open');document.body.style.overflow='hidden';
    document.querySelector('.overlay .inner').classList.remove('game-mode');
    phaseSeat.classList.remove('hidden');phaseIn.classList.add('hidden');phaseEnd.classList.add('hidden');
    /* Comic briefing (Dec 12): a Floor 14 start gets the Operator's panels
       while the signal locks in, then drops straight into gameplay.
       Level select 2-4, retry/restart and Freed developer dives keep the
       seat sequence / direct start below. Art failure = callback at once. */
    var lvlNow=window.JackLevels&&JackLevels.current?JackLevels.current():1;
    var devNow=!!(window.XtrixFreed&&XtrixFreed.developerMode&&XtrixFreed.developerMode());
    if(lvlNow===1&&!devNow&&window.XtrixComic){
      canvas.style.display='none';
      XtrixComic.play(function(){
        if(!overlay.classList.contains('open'))return;
        phaseSeat.classList.add('hidden');phaseIn.classList.remove('hidden');
        document.querySelector('.overlay .inner').classList.add('game-mode');
        canvas.style.display='none';
        startGame();
      });
      return;
    }
    canvas.style.display='';startRain();seatBar.style.width='0%';seatPct.textContent='0%';
    var steps=[
      [0,'SIT BACK','Jacking in…','',8],
      [1100,'','…','',38],
      [2300,'','Dropping…','',72],
      [3500,'LINK','In.','',100]
    ];
    steps.forEach(function(s){
      later(function(){seatStatus.textContent=s[1];seatTitle.textContent=s[2];seatText.textContent=s[3];seatBar.style.width=s[4]+'%';seatPct.textContent=s[4]+'%';},s[0]);
    });
    later(function(){
      phaseSeat.classList.add('hidden');phaseIn.classList.remove('hidden');
      document.querySelector('.overlay .inner').classList.add('game-mode');
      stopRain();canvas.style.display='none';
      startGame();
    },4300);
  }
  function closeOverlay(){if(window.JackPause)JackPause.resume();if(window.JackLevels)JackLevels.refresh();try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();}catch(e){}clearTimers();stopRain();stopGame();clearInput();document.querySelector('.overlay .inner').classList.remove('game-mode');overlay.classList.remove('open');document.body.style.overflow='';document.documentElement.style.overflow='';document.body.style.touchAction='';}
  var jackBtns=document.querySelectorAll('[data-jackin]');
  for(var j=0;j<jackBtns.length;j++)jackBtns[j].addEventListener('click',openJackIn);
  document.getElementById('abortBtn').addEventListener('click',closeOverlay);
  document.getElementById('panicBtn').addEventListener('click',function(){endDive(false,'Disconnected.','');});
  document.getElementById('againBtn').addEventListener('click',retryGame);
  var act2B=document.getElementById('act2Btn');if(act2B)act2B.addEventListener('click',goAct2);
  /* Act 2 gate (D.L.): Board 2 unlocks only by completing Board 1.
     Freed players have by definition. Locked button says so. */
  function refreshBoard2Gate(){
    var b=document.getElementById('board2Btn');if(!b)return;
    var dev=window.XtrixDevTest&&XtrixDevTest.active()?window.XtrixDevTest:null;
    var done=dev&&dev.boardDone(1)!=null?dev.boardDone(1):
      !!((window.JackSave&&JackSave.boardDone&&JackSave.boardDone(1))||
      (window.XtrixFreed&&XtrixFreed.isFreed&&XtrixFreed.isFreed())||
      (window.JackSave&&JackSave.best&&JackSave.best(4)));
    b.disabled=!done;b.classList.toggle('locked',!done);
    b.classList.toggle('hidden',!done); /* major-brand start: no locked levels listed */
    b.innerHTML='THE SHIP — THE CHAIR';
  }
  function refreshBoard3Gate(){
    var b=document.getElementById('board3Btn');if(!b)return;
    var dev=window.XtrixDevTest&&XtrixDevTest.active()?window.XtrixDevTest:null;
    var chair=dev?dev.chairDone():null,chairDone=false;
    if(chair)chairDone=!!chair.length;
    else try{var cp=JSON.parse(localStorage.getItem('xtrix-board2-v1')||'{}');
      chairDone=!!(cp.done&&cp.done.length);}catch(e){}
    /* A test preset tells the whole story: real best/Freed must
       not leak into a fresh player being checked. */
    var done=dev&&(chair||dev.boardDone(2)!=null)?
      !!(chairDone||dev.boardDone(2)):
      chairDone||!!((window.JackSave&&JackSave.boardDone&&JackSave.boardDone(2))||
      (window.XtrixFreed&&XtrixFreed.isFreed&&XtrixFreed.isFreed()));
    b.disabled=!done;b.classList.toggle('locked',!done);
    b.classList.toggle('hidden',!done);
    b.innerHTML='BOARD 3 — THE SWITCHBOARD';
  }
  window.refreshBoard2Gate=refreshBoard2Gate;
  /* Board 4 real gate (v177, D.L. completed Board 3 and Board 4
     never loaded): Board 3 complete - guest local save or signed-in
     cloud-merged save, or the finished line chain as proof -
     unlocks the Server Vault door on the start screen, in the
     Chair and on the Board 3 finish screen. No locked board is
     listed before then. Art/code lazy-loads on first entry. */
  function board4Unlocked(){
    var dev=window.XtrixDevTest&&XtrixDevTest.active()?window.XtrixDevTest:null;
    if(dev&&dev.boardDone&&dev.boardDone(3)!=null)return !!dev.boardDone(3);
    if(window.JackSave&&JackSave.boardDone&&JackSave.boardDone(3))return true;
    try{var lines=JSON.parse(localStorage.getItem('xtrix-board3-lines')||'[]');
      if([1,2,3,4].every(function(n){return lines.indexOf(n)>=0;})){
        /* trusted proof: record the clear the save missed */
        if(!dev&&window.JackSave&&JackSave.completeBoard)JackSave.completeBoard(3);
        return true;}
    }catch(e){}
    return false;
  }
  var BOARD4_ART=['js/fight-art.js?v=316',
    'assets/board4-sprites/sprites-data.js?v=226',
    'assets/board4-background/board4-server-floor-bg-data.js?v=226',
    'assets/board4-story/story-images-data.js?v=226',
    'js/cycle-fight.js?v=226','js/flow-art.js?v=295','js/wire-fu-art.js?v=316','js/dev-fight.js?v=348'];
  var board4Loading=null;
  function loadBoard4(){
    if(window.XtrixDevFight&&window.XtrixFightArt)return Promise.resolve(true);
    if(board4Loading)return board4Loading;
    board4Loading=BOARD4_ART.reduce(function(p,src){
      return p.then(function(){return new Promise(function(res){
        var sc=document.createElement('script');sc.src=src;
        sc.onload=function(){res(true);};
        /* Art packs are optional (fallback sprites paint); only
           the fight engine itself is required to open a board. */
        sc.onerror=function(){res(src.indexOf('dev-fight')<0);};
        document.head.appendChild(sc);});});
    },Promise.resolve(true)).then(function(){
      var ok=!!window.XtrixDevFight;
      if(!ok)board4Loading=null;
      return ok;})
      .catch(function(){board4Loading=null;return false;});
    return board4Loading;
  }
  function openBoard4(){
    if(!board4Unlocked())return false;
    /* Guest gate (D.L. Dec 19): guests play through Board 3;
       Board 4/5 need Google sign-in, progress preserved. Admin
       dev-test presets (signed-in admin only) bypass. */
    var devTest=window.XtrixDevTest&&XtrixDevTest.active&&XtrixDevTest.active();
    if(!devTest&&window.XtrixFreed&&XtrixFreed.requireSignIn&&
       !XtrixFreed.requireSignIn('BOARD 4 — SERVER VAULT'))return false;
    if(window.XtrixDevTest&&XtrixDevTest.clearProtection&&
      !(window.XtrixDevTest.active&&XtrixDevTest.active()))
      XtrixDevTest.clearProtection();
    var enter=function(){loadBoard4().then(function(ok){
      var opened=false;
      try{opened=ok&&!!(window.XtrixDevFight&&XtrixDevFight.openBoard4());}
      catch(e){opened=false;}
      if(!opened){var b=document.getElementById('board4Btn');
        if(b)b.innerHTML='BOARD 4 — SERVER VAULT<small>Could not load — tap to retry</small>';}
    });};
    if(window.XtrixJackInTransition)window.XtrixJackInTransition(enter,{fast:true});
    else enter();
    return true;
  }
  function refreshBoard4Gate(){
    var b=document.getElementById('board4Btn');if(!b)return;
    var done=board4Unlocked();
    b.disabled=!done;b.classList.toggle('hidden',!done);
  }
  window.refreshBoard4Gate=refreshBoard4Gate;
  window.XtrixBoard4={unlocked:board4Unlocked,open:openBoard4,load:loadBoard4};
  var board4B=document.getElementById('board4Btn');
  if(board4B)board4B.addEventListener('click',openBoard4);
  /* ACT 5 (v178): Board 4 complete -> return to PG story, Chair
     choice, rooftop rescue. Door hidden until earned. */
  function refreshBoard5Gate(){
    var b=document.getElementById('board5Btn');if(!b)return;
    var done=!!(window.XtrixBoard5&&XtrixBoard5.unlocked());
    b.disabled=!done;b.classList.toggle('hidden',!done);
  }
  window.refreshBoard5Gate=refreshBoard5Gate;
  var board5B=document.getElementById('board5Btn');
  if(board5B)board5B.addEventListener('click',function(){
    if(window.XtrixBoard5)XtrixBoard5.rooftop();}); /* v191: Board 5 click = roof gameplay; PG story/demo/lesson belong to Board 4 completion */
  /* BOARD 6 (v355, Lock #4): isometric first room, earned after
     Board 5. Doors to next rooms read locked until built. */
  function refreshBoard6Gate(){
    var b=document.getElementById('board6Btn');if(!b)return;
    var done=!!(window.XtrixBoard6&&XtrixBoard6.unlocked());
    b.disabled=!done;b.classList.toggle('hidden',!done);
  }
  window.refreshBoard6Gate=refreshBoard6Gate;
  var board6B=document.getElementById('board6Btn');
  if(board6B)board6B.addEventListener('click',function(){
    var enter=function(){if(window.XtrixBoard6)XtrixBoard6.start();};
    if(window.XtrixJackInTransition)window.XtrixJackInTransition(enter,{fast:true});
    else enter();});
  /* BOARD 7 (v368): idle monitor sandbox, developer space TEST
     only — admin or Freed developer mode. Never listed for guests
     or players; not approved for the game yet (D.L. 25 Dec). */
  function refreshBoard7Gate(){
    var b=document.getElementById('board7Btn');if(!b)return;
    var ok=!!(window.XtrixBoard7&&XtrixBoard7.canOpen());
    b.disabled=!ok;b.classList.toggle('hidden',!ok);
  }
  window.refreshBoard7Gate=refreshBoard7Gate;
  var board7B=document.getElementById('board7Btn');
  if(board7B)board7B.addEventListener('click',function(){
    if(window.XtrixBoard7)XtrixBoard7.start();});
  /* Start-screen records: highest score + fastest time across
     existing save bests. Guest-safe NONE YET, no boards listed. */
  function refreshRecords(){
    var sc=document.getElementById('recordScore'),
        tm=document.getElementById('recordTime');
    if(!sc||!tm||!window.JackSave)return;
    var best=(JackSave.data()||{}).best||{},hi=null,fast=null;
    Object.keys(best).forEach(function(k){
      var b=best[k];if(!b)return;
      if(isFinite(b.score))hi=hi==null?b.score:Math.max(hi,b.score);
      if(isFinite(b.time)&&b.time>0)fast=fast==null?b.time:Math.min(fast,b.time);});
    sc.textContent=hi==null?'NONE YET':String(Math.round(hi));
    tm.textContent=fast==null?'NONE YET':JackSave.fmtTime(fast);
  }
  window.refreshRecords=refreshRecords;refreshRecords();
  window.addEventListener('xtrix-save',refreshRecords);
  setInterval(refreshRecords,3000);
  refreshBoard2Gate();refreshBoard3Gate();refreshBoard4Gate();refreshBoard5Gate();refreshBoard6Gate();refreshBoard7Gate();
  /* Floor select is developer-only (D.L.): Freed players only */
  function refreshDevSelect(){
    var d=document.getElementById('devFloorSelect');if(!d)return;
    var dev=!!(window.XtrixFreed&&XtrixFreed.isFreed&&XtrixFreed.isFreed());
    d.classList.toggle('hidden',!dev);
  }
  refreshDevSelect();setInterval(refreshDevSelect,3000);
  setInterval(function(){refreshBoard2Gate();refreshBoard3Gate();refreshBoard4Gate();refreshBoard5Gate();refreshBoard6Gate();refreshBoard7Gate();},3000);
  var rsB=document.getElementById('restartBtn');if(rsB)rsB.addEventListener('click',retryGame);
  document.getElementById('closeBtn').addEventListener('click',closeOverlay);
  document.addEventListener('keydown',function(e){
    if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return; /* elevator typing */
    if(!overlay.classList.contains('open'))return;
    if(e.key==='Escape'||e.code==='KeyP'){
      if(window.JackPause&&JackPause.paused)JackPause.resume();
      else if(gameRunning&&!phaseIn.classList.contains('hidden')&&window.JackPause)JackPause.pause();
      else if(e.key==='Escape')closeOverlay();
    }
    else if(e.code==='KeyR'&&!e.repeat&&(gameRunning||!phaseEnd.classList.contains('hidden'))){if(window.JackPause)JackPause.resume();retryGame();}
  });

/* --- boot loader progress --- */
(function(){
  if(window.XtrixIntro)return; /* theatrical intro owns the loader; this is only a fallback */
  var bar=document.getElementById('bootBar'),pct=document.getElementById('bootPct'),box=document.getElementById('bootLoader');
  if(!box)return;
  var p=0,done=false;
  var iv=setInterval(function(){ if(p<88){p+=Math.max(1,Math.round((88-p)*0.14));paint();} },110);
  function paint(){ if(bar)bar.style.width=p+'%'; if(pct)pct.textContent='ESTABLISHING LINK\u2026 '+p+'%'; }
  function finish(){ if(done)return; done=true; clearInterval(iv); p=100; paint();
    setTimeout(function(){ box.classList.add('done'); setTimeout(function(){ if(box.parentNode)box.parentNode.removeChild(box); },520); },180); }
  if(document.readyState==='complete')finish();
  else window.addEventListener('load',finish);
  setTimeout(finish,6000); /* never trap the player behind the loader */
  paint();
})();
/* --- PWA service worker --- */
if('serviceWorker' in navigator){
  /* v200: check for a new SW every load and reload once when it
     takes control, so phones never run a mixed old/new build. */
  var swReloaded=false;
  try{swReloaded=sessionStorage.getItem('xtrix-sw-reloaded')==='1';}catch(e){}
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    if(swReloaded)return;
    /* v227 (D.L.): reloading mid-entry replayed logo+intro, and a
       reload mid-game would drop the dive. Only reload while entry
       overlays are up, and flag skip-entry so the fresh page lands
       on the start page (gate still applies if code never entered)
       instead of repeating the logo. Past entry, the new SW simply
       controls the next load. */
    /* v336 (D.L. video still skipping): the v227 entry reload is
       the root cause. Every version bump makes a new SW; it
       installs (precache burst) and activates with skipWaiting+
       clients.claim during the 10s Informatius splash, this
       handler then reloaded the page and set skip-entry, so the
       video was cut/skipped on exactly the loads where a new
       build arrived. Never reload while any entry overlay is up:
       code is network-first in sw.js, so the fresh build is
       already what loaded; the new SW simply controls the next
       load. Past entry we already did not reload. */
    var inEntry=document.getElementById('companySplash')||
      document.getElementById('bootLoader')||document.getElementById('xtrixGate');
    if(inEntry)return;
    return; /* v336: no auto-reload at all; next load is fresh */
    swReloaded=true;
    try{sessionStorage.setItem('xtrix-sw-reloaded','1');
      sessionStorage.setItem('xtrix-skip-entry','1');}catch(e){}
    window.location.reload();
  });
  window.addEventListener('load',function(){
    /* v327: first install precaches the whole game; starting that
       during the Informatius intro starved video decode on first
       play (smooth after refresh, when all was cached). Register
       only once the company splash is gone, then on idle. */
    (function waitSplash(){
      if(document.getElementById('companySplash')){setTimeout(waitSplash,250);return;}
      var go=function(){registerSW();};
      if(window.requestIdleCallback)requestIdleCallback(go,{timeout:2000});else setTimeout(go,1200);
    })();
  });
  function registerSW(){
    /* updateViaCache none: sw.js itself never served stale, so a
       new build is seen on next load without clearing data. */
    navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){
      if(!r)return;
      var check=function(){try{r.update();}catch(e){}};
      check();
      document.addEventListener('visibilitychange',function(){
        if(document.visibilityState==='visible')check();
      });
      /* Update found while past entry: do not yank the dive.
         It controls next load; entry reload above is the safe path. */
      r.addEventListener('updatefound',function(){});
    }).catch(function(){});
  }
}
