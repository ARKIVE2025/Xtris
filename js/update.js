/* XTRIX forced latest update — Lock #6 (D.L., 25 Dec 2026).
   Every load checks the live version before the splash/intro.
   A newer build clears old game caches (saves/auth untouched)
   and reloads once. Found mid-play, it waits: UPDATE READY.
   ONE tap on UPDATE READY anywhere (title, intro, mid-board)
   starts the update immediately with visible staged progress
   (v396, D.L. explicit demand replacing the v383 two-tap arm:
   he clicked 7 times with no visible effect). Mid-board, the
   progress state itself carries the warning line (run may
   restart, saves kept) — it never blocks on a second tap.
   Extra taps while updating are absorbed. A failed update
   (offline/timeout) shows UPDATE FAILED — TAP TO RETRY, never
   silence. Automatic update still never interrupts
   mid-game/intro on its own; only the player's tap forces.
   Offline plays the cached build.
   Do not remove or weaken without D.L. specifically demanding
   a change to Lock #6. */
(function(root){
  "use strict";
  var GUARD='xtrix-update-reloaded';
  function num(v){var m=/^v?(\d+)$/.exec(String(v||'').trim());return m?Number(m[1]):null;}
  function parseVersion(text){
    var m=/XTRIX_VERSION\s*=\s*['"](v\d+)['"]/.exec(String(text||''));
    return m?m[1]:null;
  }
  function isNewer(live,current){
    var a=num(live),b=num(current);
    return a!=null&&b!=null&&a>b;
  }
  /* Pure decision, unit-tested (tests/v366-forced-update.test.js).
     phase: 'entry' (before splash/intro) | 'play' (past entry).
     safe: no active board gameplay open (intro/title are safe). */
  function decide(o){
    if(!o||!o.live)return 'proceed';            /* offline / timeout / bad reply */
    if(!isNewer(o.live,o.current))return 'proceed';
    if(o.guard===o.live)return 'banner';        /* already reloaded once: no loop */
    if(o.phase==='entry')return 'apply';        /* before intro: update now */
    if(o.safe&&o.returnedToTitle)return 'apply';/* back at title after a board */
    return 'banner';                            /* mid-play, or title: tap to apply */
  }
  /* Tap decision (v396): ONE tap always applies, anywhere.
     The mid-board warning rides in the progress state, it is
     not a blocking arm step. No second tap is ever required. */
  function decideTap(o){
    return 'apply';
  }
  var api={parseVersion:parseVersion,isNewer:isNewer,decide:decide,
    decideTap:decideTap,
    pending:null,ready:false};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(!root||!root.document||!root.fetch)return;
  root.XtrixUpdate=api;

  var current=root.XTRIX_VERSION||null;
  var entryDone=false,applying=false,wasUnsafe=false,banner=null,gateEl=null;
  var bannerLive=null,updateFailed=false;
  var justUpdated=guardPeek()===current&&!!current;
  var readyWaiters=[];
  function guardPeek(){try{return root.sessionStorage.getItem(GUARD);}catch(e){return null;}}
  api.whenReady=function(fn){
    if(api.ready){fn();return;}
    readyWaiters.push(fn);
  };
  function setReady(){
    if(api.ready)return;api.ready=true;
    if(gateEl&&gateEl.parentNode)gateEl.parentNode.removeChild(gateEl);
    gateEl=null;
    if(justUpdated){justUpdated=false;showCompletePill();}
    readyWaiters.splice(0).forEach(function(fn){try{fn();}catch(e){}});
  }
  /* After the one guarded reload into the new build, confirm it. */
  function showCompletePill(){
    try{
      var pill=document.createElement('div');
      pill.id='xtrixUpdateComplete';
      pill.textContent='UPDATE COMPLETE ✓ '+current;
      pill.style.cssText='position:fixed;left:50%;transform:translateX(-50%);'+
        'top:calc(env(safe-area-inset-top,0px) + 10px);z-index:250000;'+
        'background:rgba(0,20,8,.92);color:#46ff7a;border:1px solid rgba(70,255,122,.75);'+
        'border-radius:999px;padding:9px 16px;font-family:"Share Tech Mono",monospace;'+
        'font-size:.72rem;letter-spacing:.14em;max-width:92vw;text-align:center;line-height:1.5';
      (document.body||document.documentElement).appendChild(pill);
      setTimeout(function(){if(pill.parentNode)pill.parentNode.removeChild(pill);},5000);
    }catch(e){}
  }
  function guardGet(){try{return root.sessionStorage.getItem(GUARD);}catch(e){return null;}}
  function guardSet(v){try{root.sessionStorage.setItem(GUARD,v);}catch(e){}}
  function guardClear(){try{root.sessionStorage.removeItem(GUARD);}catch(e){}}

  /* Gate cover: up before the splash script runs, so the intro
     video cannot start (or be cut, v336) while we check. */
  function showGate(text){
    if(gateEl){gateEl.textContent=text;return;}
    gateEl=document.createElement('div');
    gateEl.id='xtrixUpdateGate';
    gateEl.setAttribute('role','status');
    gateEl.style.cssText='position:fixed;inset:0;z-index:300000;background:#000;'+
      'color:#9dffbe;display:flex;flex-direction:column;align-items:center;justify-content:center;'+
      'font-family:"Share Tech Mono",monospace;font-size:.78rem;letter-spacing:.28em;'+
      'text-align:center;padding:20px;box-sizing:border-box';
    gateEl.textContent=text;
    document.documentElement.appendChild(gateEl);
  }
  function bannerText(){
    if(updateFailed)return 'UPDATE FAILED — TAP TO RETRY';
    return 'UPDATE READY — '+bannerLive+' · TAP TO UPDATE';
  }
  function showBanner(live){
    api.pending=live;bannerLive=live;
    if(banner){if(!applying)banner.textContent=bannerText();return;}
    banner=document.createElement('button');
    banner.type='button';banner.id='xtrixUpdateReady';
    banner.textContent=bannerText();
    banner.style.cssText='position:fixed;left:50%;transform:translateX(-50%);'+
      'top:calc(env(safe-area-inset-top,0px) + 10px);z-index:250000;'+
      'background:rgba(0,20,8,.92);color:#46ff7a;border:1px solid rgba(70,255,122,.75);'+
      'border-radius:999px;padding:9px 16px;font-family:"Share Tech Mono",monospace;'+
      'font-size:.72rem;letter-spacing:.14em;cursor:pointer;max-width:92vw;'+'text-align:center;line-height:1.5';
    banner.addEventListener('click',function(ev){
      if(ev){ev.preventDefault();ev.stopPropagation();}
      /* Extra taps while updating are absorbed: the one process
         keeps running and the progress state stays visible. */
      if(applying)return;
      /* ONE tap — title, intro or mid-board — starts the update
         now. Mid-board warning rides in the progress state. */
      applyUpdate(bannerLive,{activeBoard:isActiveBoard()});
    });
    (document.body||document.documentElement).appendChild(banner);
  }
  /* Visible staged progress (v396): CHECKING → DOWNLOADING →
     CLEARING OLD CACHES → RELOADING, with an animated bar. */
  var STAGES=['CHECKING…','DOWNLOADING NEW BUILD…','CLEARING OLD CACHES…','RELOADING…'];
  var STAGE_PCT=[12,55,85,100];
  var stageWarn=false;
  function ensureProgressStyle(){
    if(document.getElementById('xtrixUpdateStyle'))return;
    try{
      var st=document.createElement('style');
      st.id='xtrixUpdateStyle';
      st.textContent='@keyframes xtrixUpdPulse{0%,100%{opacity:1}50%{opacity:.45}}'+
        '#xtrixUpdateBar{animation:xtrixUpdPulse 1s ease-in-out infinite}';
      (document.head||document.documentElement).appendChild(st);
    }catch(e){}
  }
  function setStage(idx,live){
    var label='UPDATING… '+live+' — '+STAGES[idx];
    if(banner)banner.textContent=label;
    ensureProgressStyle();
    showGate(label); /* sets gate text, wipes children */
    if(!gateEl)return;
    gateEl.style.whiteSpace='pre-line';
    var lines=label;
    if(stageWarn)lines+='\nUpdating now — this run may restart, saves kept';
    gateEl.textContent=lines;
    try{
      var wrap=document.createElement('div');
      wrap.style.cssText='margin-top:18px;width:min(320px,70vw);height:8px;'+
        'border:1px solid rgba(70,255,122,.75);border-radius:99px;overflow:hidden';
      var bar=document.createElement('div');
      bar.id='xtrixUpdateBar';
      bar.style.cssText='height:100%;background:#46ff7a;transition:width .45s ease;'+
        'width:'+STAGE_PCT[idx]+'%';
      wrap.appendChild(bar);
      gateEl.appendChild(wrap);
    }catch(e){}
  }
  /* Failure is never silent: release the gate so the cached
     build plays, and the pill offers a one-tap retry. */
  function failUpdate(live){
    applying=false;updateFailed=true;stageWarn=false;
    if(gateEl&&gateEl.parentNode)gateEl.parentNode.removeChild(gateEl);
    gateEl=null;
    if(!api.ready)setReady(); /* entry proceeds on the cached build */
    if(!banner)showBanner(live);
    if(banner)banner.textContent=bannerText();
  }
  function visible(el){
    if(!el||el.classList.contains('hidden'))return false;
    if(el.style&&el.style.display==='none')return false;
    try{
      var cs=root.getComputedStyle?root.getComputedStyle(el):null;
      if(cs&&(cs.display==='none'||cs.visibility==='hidden'))return false;
      var r=el.getBoundingClientRect?el.getBoundingClientRect():null;
      if(r&&r.width===0&&r.height===0)return false;
    }catch(e){}
    return true;
  }
  /* Only active board gameplay blocks a tap. Intro splash,
     boot/title and the access gate are safe to update from:
     their elements stay in the DOM after entry, so mere
     existence must never read as "in a board" (v375 bug). */
  function isActiveBoard(){
    var d=document;
    if(visible(d.querySelector('.overlay.open')))return true; /* Board 1 */
    if(visible(d.getElementById('board2'))||
       visible(d.getElementById('board3')))return true;       /* Ship / Board 3 */
    if(visible(d.querySelector('.df-board4')))return true;    /* Boards 4/5 */
    if(root.XtrixBoard6&&root.XtrixBoard6.isOpen&&
       root.XtrixBoard6.isOpen())return true;                 /* Board 6 */
    if(visible(d.getElementById('board7Root')))return true;   /* Board 7 */
    if(visible(d.getElementById('xtrixModal')))return true;
    if(visible(d.querySelector('.xtrix-story')))return true;
    return false;
  }
  function isSafe(){return !isActiveBoard();}
  function clearOldCaches(keep){
    if(!root.caches||!caches.keys)return Promise.resolve();
    return caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){
        return (k.indexOf('jack-in-')===0&&k!==keep)?caches.delete(k):null;
      }));
    }).catch(function(){});
  }
  function reloadBusted(live){
    guardSet(live);
    try{
      var u=new URL(root.location.href);
      u.searchParams.set('xtrix-update',live);
      root.location.replace(u.toString());
    }catch(e){root.location.reload();}
  }
  /* Staged update (v396): CHECKING (re-verify the live build is
     reachable) → DOWNLOADING (new service worker installs /
     new cache appears) → CLEARING OLD CACHES → RELOADING once
     (session-guarded). Progress is visible from the first tap.
     If the build cannot be fetched or never lands, failUpdate
     offers TAP TO RETRY instead of reloading blind or hanging. */
  function applyUpdate(live,opts){
    if(applying)return;applying=true;updateFailed=false;
    stageWarn=!!(opts&&opts.activeBoard);
    bannerLive=live;
    setStage(0,live);
    fetchLive().then(function(fresh){
      if(!applying)return;
      if(!fresh||!isNewer(fresh,current)){failUpdate(live);return;}
      live=fresh;bannerLive=live;api.pending=live;
      setStage(1,live);
      downloadThenFinish(live);
    });
  }
  function downloadThenFinish(live){
    var keep='jack-in-'+live,done=false,newReady=false;
    var regRef=null,baseline=null; /* the SW active when we started */
    function finish(){
      if(done)return;done=true;
      setStage(2,live);
      clearOldCaches(keep).then(function(){
        setStage(3,live);reloadBusted(live);
      });
    }
    function finishSoon(){clearTimeout(timer);setTimeout(finish,250);}
    function activeIsNew(){
      return !!(regRef&&regRef.active&&baseline&&regRef.active!==baseline);
    }
    function ready(){if(!newReady){newReady=true;}finishSoon();}
    /* Hard timeout: land only on proof (below); otherwise fail
       loud with TAP TO RETRY — never a blind reload. */
    var timer=setTimeout(function(){
      if(done)return;
      var hasCache=root.caches?caches.has(keep):Promise.resolve(false);
      hasCache.then(function(has){
        if(newReady||(has&&activeIsNew())){finishSoon();return;}
        if(has&&regRef&&!regRef.installing&&!regRef.waiting){finishSoon();return;}
        failUpdate(live);
      }).catch(function(){failUpdate(live);});
    },15000);
    if(!('serviceWorker' in navigator)){finishSoon();return;}
    navigator.serviceWorker.register('sw.js',{updateViaCache:'none'})
      .then(function(reg){
        if(!reg){finishSoon();return;}
        regRef=reg;baseline=reg.active||null;
        try{reg.update();}catch(e){}
        /* READINESS GATE (v397): a tap used to be able to finish
           on cache presence alone while the new SW was still
           installing — the reload then landed back on the old
           build (intermittent first-tap failure, reproduced
           v394→v395). Now the reload waits for PROOF: a worker
           that is not the baseline active worker reaching
           'activated', or the registration's active worker
           changing identity with the live cache present. The
           UPDATING… progress state stays up while it waits. */
        function watch(w){
          if(!w)return;
          w.addEventListener('statechange',function(){
            if(w.state==='activated'&&w!==baseline)ready();
          });
        }
        watch(reg.installing);watch(reg.waiting);
        reg.addEventListener('updatefound',function(){watch(reg.installing);});
        var polls=0;
        (function poll(){
          if(done||!applying)return;
          var hasCache=root.caches?caches.has(keep):Promise.resolve(false);
          hasCache.then(function(has){
            polls++;
            if(has&&activeIsNew()&&!regRef.installing&&!regRef.waiting){
              ready();return;}
            /* No new worker is coming (none installing/waiting
               after ~3s of polls) yet the live cache is present:
               the already-active SW precached this build on a
               previous attempt — safe to land. */
            if(has&&!regRef.installing&&!regRef.waiting&&polls>=12){
              ready();return;}
            if(polls<56)setTimeout(poll,250);
          }).catch(function(){if(++polls<56)setTimeout(poll,250);});
        })();
      }).catch(function(){
        if(done)return;
        var hasCache=root.caches?caches.has(keep):Promise.resolve(false);
        hasCache.then(function(has){if(has)finishSoon();else failUpdate(live);})
          .catch(function(){failUpdate(live);});
      });
  }
  function fetchLive(){
    var ctl=root.AbortController?new AbortController():null;
    var timer=ctl?setTimeout(function(){try{ctl.abort();}catch(e){}},2500):null;
    return fetch('js/version.js?xtrix-live-check='+Date.now(),{
      cache:'no-store',credentials:'same-origin',
      signal:ctl?ctl.signal:undefined
    }).then(function(r){
      if(timer)clearTimeout(timer);
      if(!r.ok)throw new Error(r.status);
      return r.text();
    }).then(parseVersion).catch(function(){
      if(timer)clearTimeout(timer);
      return null; /* offline/timeout: cached build plays */
    });
  }
  function check(phase){
    /* Banner may show over intro/title; tap applies there.
       Auto-apply still never interrupts a board (decide). */
    return fetchLive().then(function(live){
      if(live&&!isNewer(live,current))guardClear();
      var action=decide({live:live,current:current,guard:guardGet(),
        phase:phase,safe:isSafe(),returnedToTitle:false});
      if(action==='apply'){applyUpdate(live);return live;}
      if(action==='banner')showBanner(live);
      return live;
    });
  }
  /* Entry gate: splash/intro start only after this resolves. */
  showGate('CHECKING FOR UPDATE…');
  check('entry').then(function(live){
    if(applying)return; /* reloading into the new build */
    entryDone=true;setReady();
    /* Past entry: recheck periodically + on return to the tab.
       Mid-play only banners; applying waits for the title. */
    setInterval(function(){if(!applying)check('play');},60000);
    document.addEventListener('visibilitychange',function(){
      if(document.visibilityState==='visible'&&!applying)check('play');
    });
    root.addEventListener('online',function(){if(!applying)check('play');});
    /* Returned to title with an update pending: apply then,
       never mid-board. Already-at-title keeps the tap banner. */
    setInterval(function(){
      if(applying||!api.pending)return;
      var safe=isSafe();
      if(!safe){wasUnsafe=true;return;}
      if(wasUnsafe){
        var action=decide({live:api.pending,current:current,
          guard:guardGet(),phase:'play',safe:true,returnedToTitle:true});
        if(action==='apply')applyUpdate(api.pending);
      }
    },1000);
  });
})(typeof window!=='undefined'?window:null);
