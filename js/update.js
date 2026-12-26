/* XTRIX forced latest update — Lock #6 (D.L., 25 Dec 2026).
   Every load checks the live version before the splash/intro.
   A newer build clears old game caches (saves/auth untouched)
   and reloads once. Found mid-play, it waits: UPDATE READY.
   Tapping it applies at the intro/title; active board gameplay
   waits, unless the player taps again to force it now (v383,
   D.L. explicit Lock #6 exception: player-chosen only, run may
   restart, saves/auth kept). Automatic update still never
   interrupts mid-game/intro. Offline plays the cached build.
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
  /* Tap decision: intro/title apply now; active board first tap
     warns/waits, second tap (forceArmed) forces update now. */
  function decideTap(o){
    if(!(o&&o.activeBoard))return 'apply';
    return o.forceArmed?'force':'wait';
  }
  var api={parseVersion:parseVersion,isNewer:isNewer,decide:decide,
    decideTap:decideTap,
    pending:null,ready:false};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(!root||!root.document||!root.fetch)return;
  root.XtrixUpdate=api;

  var current=root.XTRIX_VERSION||null;
  var entryDone=false,applying=false,wasUnsafe=false,banner=null,gateEl=null;
  var forceArmed=false,forceTimer=0;
  var readyWaiters=[];
  api.whenReady=function(fn){
    if(api.ready){fn();return;}
    readyWaiters.push(fn);
  };
  function setReady(){
    if(api.ready)return;api.ready=true;
    if(gateEl&&gateEl.parentNode)gateEl.parentNode.removeChild(gateEl);
    gateEl=null;
    readyWaiters.splice(0).forEach(function(fn){try{fn();}catch(e){}});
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
      'color:#9dffbe;display:flex;align-items:center;justify-content:center;'+
      'font-family:"Share Tech Mono",monospace;font-size:.78rem;letter-spacing:.28em;'+
      'text-align:center;padding:20px;box-sizing:border-box';
    gateEl.textContent=text;
    document.documentElement.appendChild(gateEl);
  }
  function showBanner(live){
    api.pending=live;
    if(banner){if(!forceArmed)
      banner.textContent='UPDATE READY — '+live+' · TAP TO UPDATE';return;}
    banner=document.createElement('button');
    banner.type='button';banner.id='xtrixUpdateReady';
    banner.textContent='UPDATE READY — '+live+' · TAP TO UPDATE';
    banner.style.cssText='position:fixed;left:50%;transform:translateX(-50%);'+
      'top:calc(env(safe-area-inset-top,0px) + 10px);z-index:250000;'+
      'background:rgba(0,20,8,.92);color:#46ff7a;border:1px solid rgba(70,255,122,.75);'+
      'border-radius:999px;padding:9px 16px;font-family:"Share Tech Mono",monospace;'+
      'font-size:.72rem;letter-spacing:.14em;cursor:pointer;max-width:92vw;'+'text-align:center;line-height:1.5';
    banner.addEventListener('click',function(ev){
      if(ev){ev.preventDefault();ev.stopPropagation();}
      var tap=decideTap({activeBoard:isActiveBoard(),forceArmed:forceArmed});
      if(tap==='wait'){
        /* first tap: explain + arm force for 8s, no reload */
        forceArmed=true;
        banner.textContent='UPDATE READY — FINISH THIS BOARD FIRST · '+
          'TAP AGAIN TO FORCE UPDATE NOW (run may restart, saves kept)';
        clearTimeout(forceTimer);
        forceTimer=setTimeout(function(){forceArmed=false;
          if(banner&&!applying)
            banner.textContent='UPDATE READY — '+live+' · TAP TO UPDATE';},8000);
        return;
      }
      /* title tap, or second tap forcing mid-board (player-chosen) */
      forceArmed=false;clearTimeout(forceTimer);
      applyUpdate(live);
    });
    (document.body||document.documentElement).appendChild(banner);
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
  /* Let the new service worker install/activate first (its
     precache bypasses HTTP cache), then drop old caches and
     reload once into the fresh build. Timeout falls back to
     clear + reload; the session guard stops any loop. */
  function applyUpdate(live){
    if(applying)return;applying=true;
    showGate('UPDATING TO '+live+'…');
    if(banner)banner.textContent='UPDATING TO '+live+'…';
    var keep='jack-in-'+live,done=false;
    function finish(){
      if(done)return;done=true;
      clearOldCaches(keep).then(function(){reloadBusted(live);});
    }
    var timer=setTimeout(finish,9000);
    function finishSoon(){clearTimeout(timer);setTimeout(finish,250);}
    if(!('serviceWorker' in navigator)){finishSoon();return;}
    navigator.serviceWorker.register('sw.js',{updateViaCache:'none'})
      .then(function(reg){
        if(!reg){finishSoon();return;}
        try{reg.update();}catch(e){}
        function watch(w){
          if(!w)return;
          w.addEventListener('statechange',function(){
            if(w.state==='activated')finishSoon();
          });
        }
        watch(reg.installing);watch(reg.waiting);
        reg.addEventListener('updatefound',function(){watch(reg.installing);});
        /* New cache present + nothing installing = new SW ready. */
        var polls=0;
        (function poll(){
          if(done)return;
          var hasCache=root.caches?caches.has(keep):Promise.resolve(false);
          hasCache.then(function(has){
            if(has&&!reg.installing&&!reg.waiting){finishSoon();return;}
            if(++polls<36)setTimeout(poll,250);
          }).catch(function(){if(++polls<36)setTimeout(poll,250);});
        })();
      }).catch(finishSoon);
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
