/* XTRIX — Freed Developer V1 (client).
   Play free as a guest, always: if Firebase, the network or this file's
   backend fails for any reason, the board still plays and local save
   still works. Registering (Google) is jacking in — it saves progress
   per user. Sign-in captures the local score/progress into the
   account (union merge, never a wipe). A player is NOT Freed for
   clearing Board 1: Freed/developer comes only after completing
   ALL levels (Boards 1-5), whose suggestions
   are REVIEWED by a human. Nothing a player submits ever changes the
   game by itself; the elevator terminal only feels like it might.
   Freed players see each other's suggestions — that stream IS the code.
   Dec 18 (D.L.): the elevator ride into Board 1 Level 4 opens the
   Operator feedback CLI for every player who reaches it; feedback
   queues PENDING for the same human admin review.
   No email is stored or shown anywhere in here. */
"use strict";
window.XtrixFreed=(function(){
  var SDK='https://www.gstatic.com/firebasejs/10.14.1/';
  var state={user:null,freed:false,freedBoard:1,freedName:null,isAdmin:false,
    mode:false,frozen:false,suggestions:[],message:'',busy:false,cloudOk:null,streamOk:null,
    publicScores:null,publicStatus:'idle'};
  /* v133 sprint-through root fix (D.L. phone Dec 17): developer
     mode used to default ON for every Freed account, so a normal
     Board 1 dive silently ran immune - no intercept, no touch,
     elevator open - and read as sprinting through untouched.
     Developer mode is now explicit opt-in under a new key;
     the old default-on key is ignored. Normal play is normal
     until the player turns developer mode on themselves. */
  try{state.mode=localStorage.getItem('xtrix-freed-mode-v2')==='on';}catch(e){state.mode=false;}
  var auth=null,built=false,applyingCloud=false,syncTimer=null,elevatorCtx=null,elevatorResume=null,chatHistory=[],chatBusy=false,chatPending='',guided=null;

  /* ---------- pure helpers (unit-tested) ---------- */
  function escapeHtml(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function mergeSave(local,cloud){
    local=local||{};cloud=cloud||{};
    /* v235 wipe tombstone: newer wipe wins outright, union merge
       must never resurrect wiped progress (either direction). */
    var lw=+local.wipedAt||0,cw=+cloud.wipedAt||0;
    if(lw>cw)return Object.assign({v:1,unlocked:[1],best:{},scores:{},boards:{},flags:{},profile:{gamertag:'',showGamertag:false,updatedAt:0},progress:{board:1,level:1,highestCompleted:0},settings:{}},local,{wipedAt:lw});
    if(cw>lw)return Object.assign({v:1,unlocked:[1],best:{},scores:{},boards:{},flags:{},profile:{gamertag:'',showGamertag:false,updatedAt:0},progress:{board:1,level:1,highestCompleted:0},settings:{}},cloud,{wipedAt:cw});
    var unlocked=[1];
    [local.unlocked,cloud.unlocked].forEach(function(list){
      (Array.isArray(list)?list:[]).forEach(function(n){
        if(n>=1&&n<=4&&unlocked.indexOf(n)<0)unlocked.push(n);});});
    var best={},ids={};
    [local.best,cloud.best].forEach(function(b){if(b)Object.keys(b).forEach(function(k){ids[k]=1;});});
    Object.keys(ids).forEach(function(id){
      var a=local.best&&local.best[id],b=cloud.best&&cloud.best[id];
      best[id]=!a?b:!b?a:{time:Math.min(a.time,b.time),score:Math.max(a.score,b.score)};});
    var boards={};
    [local.boards,cloud.boards].forEach(function(b){
      if(b&&typeof b==='object')Object.keys(b).forEach(function(k){
        var n=Number(k);
        if(Number.isInteger(n)&&n>=1&&n<=20&&b[k]===true)boards[n]=true;});});
    var scores={};
    [local,cloud].forEach(function(sv){
      var sc=window.JackSave&&JackSave.cleanScores?JackSave.cleanScores(sv):(sv&&sv.scores)||{};
      Object.keys(sc).forEach(function(k){
        var a=scores[k],b=sc[k];
        scores[k]=!a?b:{time:Math.min(a.time,b.time),score:Math.max(a.score,b.score)};});});
    var lp=window.JackSave&&JackSave.cleanProfile?JackSave.cleanProfile(local.profile):(local.profile||{});
    var cp=window.JackSave&&JackSave.cleanProfile?JackSave.cleanProfile(cloud.profile):(cloud.profile||{});
    var profile=(+lp.updatedAt||0)>=(+cp.updatedAt||0)?lp:cp;
    var flags={};
    [local.flags,cloud.flags].forEach(function(f){
      if(f&&typeof f==='object')Object.keys(f).forEach(function(k){
        if(/^[a-zA-Z0-9_-]{1,48}$/.test(k)&&f[k]===true)flags[k]=true;});});
    var progress=window.JackSave&&JackSave.cleanProgress?JackSave.cleanProgress(
      {boards:boards,scores:scores,unlocked:unlocked,
       progress:((local.progress&&cloud.progress)?
         ((local.progress.board*100+local.progress.level)>=(cloud.progress.board*100+cloud.progress.level)?local.progress:cloud.progress)
         :(local.progress||cloud.progress))})
      :(local.progress||cloud.progress||{board:1,level:1,highestCompleted:0});
    return {v:1,unlocked:unlocked.sort(),best:best,scores:scores,boards:boards,flags:flags,profile:profile,progress:progress,
      wipedAt:Math.max(lw,cw),
      settings:Object.assign({},cloud.settings||{},local.settings||{})};
  }
  var ALL_BOARDS=[1,2,3,4,5];
  function allBoardsDone(save){
    var b=save&&save.boards;
    return !!(b&&ALL_BOARDS.every(function(n){return b[n]===true||b[String(n)]===true;}));}
  function localAllBoardsDone(){
    return allBoardsDone(window.JackSave&&JackSave.data?JackSave.data():null);}
  /* Effective Freed: server flag alone is not enough. Accounts
     granted Freed for Board 1 under the old rule are repaired
     here (and server-side on sync) until every board is done.
     Server-verified admin keeps developer access regardless. */
  function effectiveFreed(flag,save,isAdmin){
    return !!(flag&&(isAdmin||allBoardsDone(save)));}
  function codeLineFor(s){
    return '// ['+String(s.status||'pending').toUpperCase()+'] '+
      String(s.freedName||'FREED')+': '+String(s.title||'').slice(0,64);
  }
  function suggestionStreamHTML(items){
    if(!items||!items.length)
      return '<p class="freed-dim">// the code is quiet. nobody has written here yet.</p>';
    return items.map(function(s){
      var c=s.context||{};
      return '<div class="freed-sug'+(s.mine?' mine':'')+'">'+
        '<div class="freed-sug-head"><span class="freed-status st-'+escapeHtml(s.status)+'">'+
        escapeHtml(String(s.status||'pending').toUpperCase())+'</span> '+
        '<b>'+escapeHtml(s.freedName||'FREED')+'</b>'+(s.mine?' <span class="freed-dim">(you)</span>':'')+
        ' <span class="freed-dim">'+escapeHtml(s.category||'')+
        (c.floorName?' · '+escapeHtml(c.floorName):'')+(c.room?' · '+escapeHtml(c.room):'')+'</span></div>'+
        '<div class="freed-sug-title">'+escapeHtml(s.title)+'</div>'+
        '<div class="freed-sug-body">'+escapeHtml(s.details)+'</div></div>';
    }).join('');
  }

  /* ---------- state the engine asks about ---------- */
  function isFreed(){return !!state.freed;}
  function developerMode(){
    /* Freed is per-board (D.L. Dec 12): freed on this board only.
       Board 2 recycles — it must be cleared to become Freed there. */
    var board=(window.XTRIX_BOARD||1);
    return !!(state.freed&&state.mode&&(state.isAdmin||localAllBoardsDone())&&state.freedBoard===board);}
  function normalizeFreedBoard(v){
    /* Pre-v35 profiles have freed:true with freedBoard missing (and a
       stray 0 must never lock Board 1 out): that Freed WAS Board 1. */
    return (Number.isInteger(v)&&v>=1)?v:1;}
  function terminalLockReason(){
    if(developerMode())return null;
    if(!state.user)return 'DEVELOPER TERMINAL DARK — JACK IN WITH GOOGLE';
    if(!state.freed)return 'DEVELOPER TERMINAL DARK — COMPLETE ALL LEVELS (BOARDS 1-5) TO BECOME FREED';
    if(!state.mode)return 'DEVELOPER TERMINAL DARK — DEVELOPER MODE IS OFF (TITLE SCREEN)';
    return 'DEVELOPER TERMINAL DARK — YOU ARE FREED ON BOARD '+state.freedBoard+', NOT THIS BOARD';}
  function frozen(){return !!(developerMode()&&state.frozen);}
  function codeLines(){
    if(!developerMode())return [];
    return state.suggestions.slice(0,6).map(codeLineFor);
  }

  /* ---------- backend ---------- */
  function api(action,payload){
    if(!state.user)return Promise.reject(new Error('sign_in_required'));
    return state.user.getIdToken().then(function(tok){
      var ctl=(typeof AbortController!=='undefined')?new AbortController():null;
      var timer=ctl?setTimeout(function(){ctl.abort();},9000):null;
      return fetch(window.XTRIX_FREED_ENDPOINT,{method:'POST',
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},
        body:JSON.stringify(Object.assign({action:action},payload||{})),
        signal:ctl?ctl.signal:undefined
      }).then(function(r){
        if(timer)clearTimeout(timer);
        return r.json().catch(function(){return {};}).then(function(d){
          if(!r.ok)throw new Error(d.error||('http_'+r.status));
          return d;});
      });
    });
  }
  /* ---------- public high-score list (v305) ----------
     D.L.: guest scores also on the public list. One entry per
     player: gamertag only when set + SHOW opted in, otherwise
     GUEST; highest board completed; BOARD x - LEVEL y reached;
     best score + per-board completed scores. Stable anonymous
     device id dedupes guests; signing in merges the guest row
     into the account row server-side. Backend unavailable =
     queued on device and shown PENDING, never claimed saved.
     Scores grant no Freed/developer. */
  var publicTimer=null,publicSig='';
  function guestId(){
    try{
      var id=localStorage.getItem('xtrix-guest-id-v1');
      if(!id||!/^[A-Za-z0-9_-]{16,64}$/.test(id)){
        id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID().replace(/-/g,'')
          :'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,14);
        localStorage.setItem('xtrix-guest-id-v1',id);}
      return id;
    }catch(e){return 'guest-device-unknown';}
  }
  function deriveProgress(save){
    save=save||(window.JackSave?JackSave.data():{});
    var p=window.JackSave&&JackSave.cleanProgress?JackSave.cleanProgress(save)
      :(save.progress||{board:1,level:1,highestCompleted:0});
    /* Level inside the current board from each board's own
       persisted progress, where it exists. */
    try{
      if(p.board===2){
        var chair=JSON.parse(localStorage.getItem('xtrix-board2-v1')||'{}');
        var done=Array.isArray(chair.done)?chair.done.length:0;
        p={board:2,level:Math.max(p.level,Math.min(4,done+1)),highestCompleted:p.highestCompleted};}
      if(p.board===3){
        var lines=JSON.parse(localStorage.getItem('xtrix-board3-lines')||'[]');
        var next=1;while(next<=4&&lines.indexOf(next)>=0)next++;
        p={board:3,level:Math.max(p.level,Math.min(4,next)),highestCompleted:p.highestCompleted};}
    }catch(e){}
    return p;
  }
  function publicPayloadFor(save){
    save=save||(window.JackSave?JackSave.data():{});
    var progress=deriveProgress(save);
    return {playerId:guestId(),save:{scores:save.scores||{},boards:save.boards||{},
      best:save.best||{},unlocked:save.unlocked||[1],profile:save.profile||{},
      progress:progress}};
  }
  function hasPublicProgress(payload){
    var sv=payload.save,p=sv.progress;
    return !!(Object.keys(sv.scores||{}).length||Object.keys(sv.boards||{}).length||
      p.highestCompleted>0||p.board>1||p.level>1);
  }
  function publicApi(action,payload){
    var send=function(tok){
      var ctl=(typeof AbortController!=='undefined')?new AbortController():null;
      var timer=ctl?setTimeout(function(){ctl.abort();},9000):null;
      var headers={'Content-Type':'application/json'};
      if(tok)headers.Authorization='Bearer '+tok;
      return fetch(window.XTRIX_FREED_ENDPOINT,{method:'POST',headers:headers,
        body:JSON.stringify(Object.assign({action:action},payload||{})),
        signal:ctl?ctl.signal:undefined}).then(function(r){
        if(timer)clearTimeout(timer);
        return r.json().catch(function(){return {};}).then(function(d){
          if(!r.ok)throw new Error(d.error||('http_'+r.status));return d;});});
    };
    if(state.user&&state.user.getIdToken)
      return state.user.getIdToken().then(send);
    return send(null);
  }
  function loadPublicScores(){
    return publicApi('listPublicScores',{playerId:guestId()}).then(function(d){
      state.publicScores=Array.isArray(d.scores)?d.scores:[];
      if(state.publicStatus!=='pending')state.publicStatus='saved';
      renderPanel();return state.publicScores;
    }).catch(function(){
      if(state.publicScores==null)state.publicScores=[];
      renderPanel();return state.publicScores;});
  }
  function submitPublicScore(force){
    if(window.XtrixDevTest&&XtrixDevTest.active())return Promise.resolve(null);
    if(developerMode())return Promise.resolve(null);
    var payload=publicPayloadFor();
    if(!hasPublicProgress(payload))return loadPublicScores();
    var sig=JSON.stringify(payload.save)+(state.user?'|signed':'|guest');
    if(!force&&sig===publicSig&&state.publicStatus==='saved')
      return Promise.resolve(null);
    return publicApi('submitPublicScore',payload).then(function(d){
      publicSig=sig;state.publicStatus='saved';
      try{localStorage.removeItem('xtrix-public-score-pending');}catch(e){}
      return loadPublicScores().then(function(){return d;});
    }).catch(function(){
      /* Queue/retry: shown PENDING, never claimed public-saved. */
      state.publicStatus='pending';
      try{localStorage.setItem('xtrix-public-score-pending',
        JSON.stringify({payload:payload,queuedAt:Date.now()}));}catch(e){}
      renderPanel();return null;});
  }
  function retryPublicScore(){
    var pending=null;
    try{pending=JSON.parse(localStorage.getItem('xtrix-public-score-pending')||'null');}catch(e){}
    if(pending&&pending.payload){state.publicStatus='pending';return submitPublicScore(true);}
    return submitPublicScore(false);
  }
  function publicScoresHTML(list,status){
    list=Array.isArray(list)?list:state.publicScores;
    var head='<section class="freed-section freed-scores" aria-label="Public high scores">'+
      '<h3>PUBLIC HIGH SCORES</h3>'+
      '<p class="freed-dim">Guests and signed-in players. Gamertag shows only if the player '+
      'turned SHOW on — otherwise GUEST. Highest board completed, level reached, best score.</p>';
    if(status==='pending'||state.publicStatus==='pending')
      head+='<p class="freed-dim"><b>Your score is PENDING</b> — saved on this device, '+
        'it will post to the public list when the ship is reachable.</p>';
    if(!list)return head+'<p class="freed-dim">Loading the public list…</p></section>';
    if(!list.length)return head+'<p class="freed-dim">No public scores yet — clear a level and be first.</p></section>';
    var rows=list.map(function(e,i){
      var chips=(Array.isArray(e.completed)?e.completed:[]).map(function(n){
        var sc=e.scores&&(e.scores[n]||e.scores[String(n)]);
        return 'B'+n+(sc&&isFinite(sc.score)?' · '+Math.round(sc.score):' CLEARED');}).join(' &nbsp; ');
      return '<div class="freed-score-row"><span><b>#'+(i+1)+' '+escapeHtml(e.name||'GUEST')+'</b>'+
        (e.mine?' <span class="freed-dim">(you)</span>':'')+'</span>'+
        '<span>'+(e.highestCompleted>0?'HIGHEST COMPLETED <b>BOARD '+e.highestCompleted+'</b>'
          :'<span class="freed-dim">no board completed yet</span>')+'</span>'+
        '<span>BOARD <b>'+e.board+'</b> · LEVEL <b>'+e.level+'</b></span>'+
        '<span><b>'+Math.round(e.topScore||0)+'</b> <span class="freed-dim">best score</span></span>'+
        (chips?'<span class="freed-dim">'+chips+'</span>':'')+'</div>';
    }).join('');
    return head+rows+'</section>';
  }
  function applyProfile(d){
    if(!d)return;
    if(typeof d.isAdmin==='boolean')state.isAdmin=d.isAdmin;
    state.freedBoard=normalizeFreedBoard(d.freedBoard);
    var merged=null;
    if(d.save&&window.JackSave){
      merged=mergeSave(JackSave.data(),d.save);
      applyingCloud=true;
      try{JackSave.replace(merged);}catch(e){}
      applyingCloud=false;
      if(window.JackLevels)JackLevels.refresh();
      if(window.XtrixCharacters)XtrixCharacters.refresh();
    }
    var saveForGate=merged||(window.JackSave&&JackSave.data?JackSave.data():d.save);
    if(typeof d.freed==='boolean')
      state.freed=effectiveFreed(d.freed,saveForGate,state.isAdmin);
    /* Wrongly-granted Board-1 Freed: no developer panel, no SAVE
       NAME, mode forced off. Name stays stored server-side and
       returns when the player legitimately completes all levels. */
    if(d.freed===true&&!state.freed){
      state.mode=false;state.frozen=false;
      try{localStorage.setItem('xtrix-freed-mode-v2','off');}catch(e){}}
    state.freedName=state.freed&&('freedName' in d)?d.freedName:null;
    /* Remember the last SERVER-confirmed profile for this uid, so a
       cold/slow/offline backend on the next load cannot silently
       demote a Freed player for the whole session (Dec 13 bug: the
       terminal simply never opened). Submissions are still checked
       server-side; this cache grants nothing on the backend. */
    if(state.user&&state.user.uid){try{
      if(state.freed)localStorage.setItem('xtrix-freed-profile',JSON.stringify(
        {uid:state.user.uid,freed:true,freedBoard:state.freedBoard,freedName:state.freedName,
         isAdmin:!!state.isAdmin,allBoards:localAllBoardsDone()}));
      else localStorage.removeItem('xtrix-freed-profile');
    }catch(e){}}
    renderPanel();refreshHud();
  }
  function restoreCachedProfile(user){
    try{var d=JSON.parse(localStorage.getItem('xtrix-freed-profile')||'null');
      if(d&&user&&d.uid===user.uid&&d.freed===true&&
         (d.isAdmin===true||localAllBoardsDone())){
        state.freed=true;state.freedBoard=normalizeFreedBoard(d.freedBoard);
        state.freedName=d.freedName||null;
        if(d.isAdmin===true)state.isAdmin=true;}
      else if(d&&user&&d.uid===user.uid&&d.freed===true){
        /* stale Board-1 Freed cache: repair, never restore it */
        state.freed=false;state.freedName=null;state.mode=false;
        try{localStorage.removeItem('xtrix-freed-profile');
          localStorage.setItem('xtrix-freed-mode-v2','off');}catch(e){}}
    }catch(e){}}
  function syncSave(){
    /* Admin test mode is session-only: fake progression never
       reaches cloud save (js/devtools.js). */
    if(window.XtrixDevTest&&XtrixDevTest.active())return Promise.resolve(null);
    if(!state.user||!window.JackSave)return Promise.resolve(null);
    return api('syncSave',{save:JackSave.data()}).then(function(d){
      state.cloudOk=true;applyProfile(d);return d;
    }).catch(function(){state.cloudOk=false;renderPanel();return null;});
    /* offline / backend not deployed yet: local save already has it */
  }
  function loadSuggestions(){
    if(!state.freed&&!state.isAdmin)return Promise.resolve([]);
    return api('listSuggestions').then(function(d){
      state.suggestions=d.suggestions||[];state.streamOk=true;return state.suggestions;
    }).catch(function(){state.streamOk=false;return state.suggestions;});
  }
  function onUser(user){
    state.user=user||null;
    if(!user){state.freed=false;state.freedName=null;state.isAdmin=false;
      state.suggestions=[];state.frozen=false;renderPanel();refreshHud();loadPublicScores();return;}
    restoreCachedProfile(user);renderPanel();refreshHud();
    checkApprovedAccess();
    syncSave().then(function(d){
        if(!d)setTimeout(function(){if(state.user===user)syncSave().then(loadSuggestions);},4000);
        submitPublicScore(true);
        return loadSuggestions();})
      .then(function(){renderPanel();refreshHud();});
  }

  /* ---------- auth (lazy, failure = guest) ---------- */
  function loadScript(src){
    return new Promise(function(resolve,reject){
      var s=document.createElement('script');s.src=src;s.async=true;
      s.onload=resolve;s.onerror=reject;
      setTimeout(reject,8000);document.head.appendChild(s);});
  }
  function ensureAuth(){
    if(auth)return Promise.resolve(auth);
    var ready=(window.firebase&&window.firebase.auth)?Promise.resolve()
      :loadScript(SDK+'firebase-app-compat.js')
        .then(function(){return loadScript(SDK+'firebase-auth-compat.js');});
    return ready.then(function(){
      if(!window.firebase||!window.XTRIX_FIREBASE_CONFIG)throw new Error('no_firebase');
      if(!firebase.apps||!firebase.apps.length)firebase.initializeApp(window.XTRIX_FIREBASE_CONFIG);
      auth=firebase.auth();
      auth.onAuthStateChanged(onUser);
      return auth;
    });
  }
  function signIn(){
    state.message='Opening Google sign-in…';renderPanel();
    return ensureAuth().then(function(a){
      return a.signInWithPopup(new firebase.auth.GoogleAuthProvider());
    }).then(function(){state.message='';renderPanel();})
    .catch(function(e){
      var code=(e&&e.code)||'';
      state.message=(code==='auth/operation-not-allowed'||code==='auth/configuration-not-found')
        ? 'Google sign-in is not switched on yet in Firebase (Authentication → Sign-in method → Google). Guest play still works.'
        : code==='auth/unauthorized-domain'
        ? 'This domain is not authorized in Firebase Authentication settings yet. Guest play still works.'
        : code==='auth/popup-closed-by-user' ? ''
        : 'Sign-in did not go through. Guest play still works — try again when you are online.';
      renderPanel();
    });
  }
  function signOut(){
    if(auth)auth.signOut().catch(function(){});
    onUser(null);
  }
  function isSignedIn(){return !!state.user;}
  /* Approved early-access players bypass the splash code (D.L.
     Dec 19): server checks the verified Google email against
     approved requests and returns a boolean only — the code is
     never sent to or shown by the client. */
  function checkApprovedAccess(){
    if(!state.user||typeof document==='undefined')return;
    if(!document.getElementById('xtrixGate'))return;
    api('checkEarlyAccess').then(function(d){
      if(d&&d.approved){
        try{localStorage.setItem('xtrix-gate','1');
          sessionStorage.setItem('xtrix-gate','1');}catch(e){}
        ['xtrixGate','xtrixGateRain','xtrixGateBg'].forEach(function(id){
          var el=document.getElementById(id);if(el)el.remove();});
      }else{
        var m=document.getElementById('xtrixGateMsg');
        if(m)m.textContent='That Google account is not on the approved list yet.';
      }
    }).catch(function(){});
  }
  /* Guest gate (D.L. Dec 19): Boards 4/5 need a Google sign-in.
     Clear prompt, progress preserved: the local save union-merges
     into the account on sign-in (mergeSave), nothing is wiped. */
  function requireSignIn(boardLabel){
    if(isSignedIn())return true;
    if(typeof document==='undefined')return false;
    var old=document.getElementById('xtrixSignInGate');
    if(old)old.remove();
    var ov=document.createElement('div');
    ov.id='xtrixSignInGate';ov.setAttribute('role','dialog');
    ov.setAttribute('aria-label','Sign in required');
    ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(2,8,6,.92);display:flex;align-items:center;justify-content:center;padding:20px';
    ov.innerHTML='<div style="max-width:420px;text-align:center;color:#d6ffe0;'+
      'border:1px solid rgba(70,255,122,.5);border-radius:14px;padding:26px;background:#04120a">'+
      '<h2 style="margin:0 0 10px;letter-spacing:.12em">'+escapeHtml(boardLabel||'THIS BOARD')+
      ' NEEDS A JACK-IN</h2>'+
      '<p>Guests can play through Board 3. From here on, XTRIX tracks your '+
      'progress to your account — sign in with Google to continue.</p>'+
      '<p style="opacity:.8">Your progress so far is saved on this device and '+
      'carries into your account. Nothing is lost.</p>'+
      '<button type="button" id="xtrixGateSignIn" style="display:block;width:100%;'+
      'padding:14px;margin:16px 0 10px;font:inherit;letter-spacing:.1em;cursor:pointer;'+
      'background:rgba(70,255,122,.16);color:#d6ffe0;border:1px solid rgba(70,255,122,.7);'+
      'border-radius:10px">JACK IN WITH GOOGLE</button>'+
      '<button type="button" id="xtrixGateLater" style="display:block;width:100%;'+
      'padding:12px;font:inherit;cursor:pointer;background:transparent;color:#9dffbe;'+
      'border:1px solid rgba(157,255,190,.4);border-radius:10px">NOT NOW</button></div>';
    document.body.appendChild(ov);
    document.getElementById('xtrixGateLater').addEventListener('click',function(){ov.remove();});
    document.getElementById('xtrixGateSignIn').addEventListener('click',function(){
      ov.remove();signIn();
    });
    return false;
  }

  /* ---------- win / freed ---------- */
  function onWin(run){
    if(window.XtrixDevTest&&XtrixDevTest.active())
      return Promise.resolve('Developer test dive — unscored. Nothing claimed, nothing synced.');
    if(developerMode())
      return Promise.resolve('Developer dive — unscored. The Agents could not touch you.');
    if(!state.user)
      return submitPublicScore(true).then(function(d){
        return d?'Guest score posted to the public high-score list. Jack in with Google to also capture it to your account. Freed comes only after completing all levels (Boards 1-5).'
          :'Guest score saved on this device — public list PENDING until the ship is reachable. Freed comes only after completing all levels (Boards 1-5).';});
    /* Board 1 clear captures score/progress to the account. It
       never claims Freed/developer/SAVE NAME by itself. syncSave
       grants Freed server-side only when Boards 1-5 are all done. */
    return syncSave().then(function(d){
      submitPublicScore(true);
      if(state.freed)return 'YOU ARE FREED. All levels complete — you are a developer of XTRIX now. A human reviews every suggestion; nothing changes by itself.';
      return d?'Score captured to your account. Freed comes only after completing all levels (Boards 1-5).'
        :'Score saved on this device. Sign-in sync could not reach the ship — it will capture on the next sync. Freed comes only after completing all levels (Boards 1-5).';
    });
  }

  /* Guided elevator feedback (D.L. Dec 18): asked ONCE, only on the
     Board 1 Level 3 -> Level 4 Lobby ride. The Operator leads a
     structured sequence; the user answers each, short answers get
     one follow-up, and one summary saves PENDING. Not open-ended.
     The Freed developer terminal (any elevator, developer mode)
     stays separate and open-ended. */
  var FEEDBACK_FLAG='elevatorFeedbackAsked';
  var GUIDED_QUESTIONS=[
    {topic:'controls',label:'Controls',
     q:'First: controls. Movement, sprint, buttons — what felt right, what fought you?',
     follow:'Where did the controls bite hardest — which floor, which moment?'},
    {topic:'agent',label:'Agent pressure',
     q:'The Agent. Pressure fair, or did he find you too easy — or too late?',
     follow:'Tell me the moment he felt unfair, or too slow to matter.'},
    {topic:'clarity',label:'Objective clarity',
     q:'Objectives. Did you always know what the floor wanted from you?',
     follow:'Which objective left you guessing, and what did you try first?'},
    {topic:'difficulty',label:'Difficulty',
     q:'Difficulty so far — too soft, too hard, or pitched right?',
     follow:'What made it feel that way — deaths, Trace, time?'},
    {topic:'bugs',label:'Bugs',
     q:'Anything break? Glitches, stuck spots, buttons that did nothing?',
     follow:'Where exactly — floor and spot, so we can find it.'},
    {topic:'improvement',label:'One improvement',
     q:'Last one. One change that would make this game better. Just one.',
     follow:'Why that one above the rest?'}];
  function feedbackAsked(){
    return !!(window.JackSave&&JackSave.flag&&JackSave.flag(FEEDBACK_FLAG));}
  function markFeedbackAsked(){
    if(window.JackSave&&JackSave.setFlag)JackSave.setFlag(FEEDBACK_FLAG);}
  function guidedSummary(answers){
    var lines=GUIDED_QUESTIONS.filter(function(q){
      return answers&&answers[q.topic];}).map(function(q){
      return q.label+': '+String(answers[q.topic]).replace(/\s+/g,' ').trim().slice(0,110);});
    return {category:'other',
      title:'Elevator feedback — guided (Board 1 L3 to L4 Lobby)',
      details:lines.join('\n').slice(0,800)};
  }
  function guidedAnswered(){
    return !!(guided&&Object.keys(guided.answers).length);}

  /* ---------- elevator terminal ---------- */
  function el(id){return document.getElementById(id);}
  function closeElevator(resume){
    /* Skipping mid-sequence still saves the answers given, once. */
    if(resume&&guided&&!guided.saved&&guidedAnswered()){
      guided.saved=true;
      try{saveSuggestionPayload(guidedSummary(guided.answers)).catch(function(){});}catch(e){}
    }
    var box=el('freedTerminal');if(box)box.classList.add('hidden');
    var r=elevatorResume;elevatorResume=null;elevatorCtx=null;
    if(resume&&r)r();
  }
  function openElevator(ctx,resume){
    elevatorCtx=ctx||{};elevatorResume=resume||null;
    if(!el('freedTerminal')){built=false;buildUI();}
    var box=el('freedTerminal');
    if(!box){closeElevator(true);return;} /* never trap the player in the car */
    box.classList.remove('hidden');
    var c=elevatorCtx;
    el('freedCtx').textContent='// '+(c.floorName||'')+(c.room?' · '+c.room:'')+
      (c.spot?' · near '+c.spot:'')+'  →  '+(c.toFloorName||'');
    var head=document.querySelector('.freed-term-head');
    if(head)head.innerHTML=c.feedback
      ?'🔴 OPERATOR UPLINK // ELEVATOR FEEDBACK <span class="freed-dim">before the Lobby. six questions, once. skip anytime.</span>'
      :'🔴 RED PILL // DEVELOPER TERMINAL <span class="freed-dim">the car is moving. so is the code.</span>';
    el('freedStream').innerHTML=c.feedback&&!state.freed
      ?'<p class="freed-dim">// your words go to a human, PENDING review. nothing changes by itself.</p>'
      :suggestionStreamHTML(state.suggestions);
    el('freedFormMsg').textContent=(!c.feedback&&(state.cloudOk===false||state.streamOk===false))
      ?'// ship unreachable — the terminal is open, but suggestions cannot load or send right now. SKIP still rides on.':'';
    el('freedTitle').value='';el('freedDetails').value='';
    chatHistory=[];chatBusy=false;chatPending='';
    /* Asked once (D.L.): flag persists in save (cloud-merged), so
       replays, other elevators and reloads never ask again, whether
       the player answers, skips, or closes the car. */
    guided=c.feedback?{step:0,answers:{},followed:false,done:false,saved:false}:null;
    if(c.feedback)markFeedbackAsked();
    if(el('freedChatInput'))el('freedChatInput').value='';
    setElevatorMode('chat');
    elevatorCli(c);
    el('freedSubmit').disabled=false;el('freedSkip').textContent='SKIP — RIDE ON';
    loadSuggestions().then(function(){
      if(el('freedTerminal')&&!el('freedTerminal').classList.contains('hidden')&&
         !(elevatorCtx&&elevatorCtx.feedback&&!state.freed)){
        el('freedStream').innerHTML=suggestionStreamHTML(state.suggestions);
        if(state.streamOk===false&&!el('freedFormMsg').textContent)
          el('freedFormMsg').textContent='// ship unreachable — suggestions cannot load or send right now. SKIP still rides on.';}
    });
  }
  /* Cinematic Operator CLI in the car (D.L.): Groq is the Operator,
     typing line by line, asking for feedback. Scripted fallback. */
  function elevatorCli(c){
    var cli=el('freedCli');if(!cli)return;
    var lines=[c.feedback?'> ELEVATOR UPLINK ESTABLISHED. LOBBY NEXT.'
                         :'> RED PILL TAKEN. ELEVATOR UPLINK ESTABLISHED',
               '> OPERATOR ON THE LINE. I WATCH THE BOARDS FROM OUTSIDE.',
               '> I TALK RUNNERS OUT. NOW I NEED YOUR EYES ON THE GAME.'];
    cli.textContent='';
    var li=0;
    function typeLine(text,done){
      var i=0;var iv=setInterval(function(){
        cli.textContent+=text[i++]||'';
        if(i>=text.length){clearInterval(iv);cli.textContent+='\n';done();}
      },18);
    }
    function next(){
      if(li<lines.length)typeLine(lines[li++],next);
      else ask();
    }
    function ask(){
      if(c.feedback&&guided){
        typeLine('> Six questions, Runner. Plain answers. Then the Lobby.',function(){
          var q=GUIDED_QUESTIONS[0];
          appendCli('> Operator [1/'+GUIDED_QUESTIONS.length+']: '+q.q);
          chatHistory.push({role:'operator',text:q.q});
          var inp=el('freedChatInput');if(inp&&inp.focus)inp.focus();
        });
        return;
      }
      var fallback='> Talk to me, Runner. What felt wrong in there? Write it below.';
      var done=false;
      var timer=setTimeout(function(){if(!done){done=true;typeLine(fallback,function(){});}},2500);
      try{
        fetch('https://us-central1-modals-270fa.cloudfunctions.net/xtrixOperator',{
          method:'POST',headers:{'Content-Type':'application/json'},
          /* floorNo/floorName must match the backend allowlist pair
             (14 OFFICE / 9 SECURITY / 5 SERVERS / 1 LOBBY) or Groq
             is never reached and only the scripted fallback speaks. */
          body:JSON.stringify({event:'elevator',runner:c.runner||'runnerM',
            floorNo:c.floorNo||5,floorName:c.floorName||'SERVERS',
            objective:'escape',trace:0})
        }).then(function(r){return r.json();}).then(function(d){
          if(done)return;done=true;clearTimeout(timer);
          typeLine('> '+(d.text||fallback.slice(2)),function(){});
        }).catch(function(){if(!done){done=true;clearTimeout(timer);typeLine(fallback,function(){});}});
      }catch(e){if(!done){done=true;clearTimeout(timer);typeLine(fallback,function(){});}}
    }
    next();
  }

  /* Matrix CLI chat is primary (D.L. Dec 18): talk to the Operator,
     chat suggestions save PENDING; structured form is fallback. */
  function setElevatorMode(mode){
    var form=el('freedForm'),chat=el('freedChatRow'),btn=el('freedFormToggle');
    if(form)form.classList.toggle('hidden',mode!=='form');
    if(chat)chat.classList.toggle('hidden',mode==='form');
    if(btn)btn.textContent=mode==='form'?'⌨ CHAT':'▤ FORM';
    var stream=el('freedStream');
    if(stream)stream.classList.toggle('hidden',mode!=='form'&&!!(elevatorCtx&&elevatorCtx.feedback&&!state.freed));
  }
  function appendCli(text){
    var cli=el('freedCli');if(!cli)return;
    cli.textContent+=text+'\n';cli.scrollTop=cli.scrollHeight;
  }
  function chatSuggestion(text){
    var clean=String(text||'').replace(/\s+/g,' ').trim();
    return {category:'other',title:clean.slice(0,80),
      details:clean.slice(0,800)};
  }
  function saveSuggestionPayload(payload){
    var c=elevatorCtx||{};
    payload.context={floorId:c.floorId,room:c.room,spot:c.spot,runner:c.runner,
      feedbackElevator:!!c.feedback};
    var send=c.feedback&&!state.user?guestFeedback(payload)
      :api('submitSuggestion',payload).catch(function(e){
        if(c.feedback&&(e.message==='not_freed'||e.message==='sign_in_required'))
          return guestFeedback(payload);
        throw e;});
    return send.then(function(d){
      if(d.suggestion)state.suggestions.unshift(d.suggestion);
      return d;});
  }
  function operatorChatReply(){
    var c=elevatorCtx||{};
    return fetch('https://us-central1-modals-270fa.cloudfunctions.net/xtrixOperator',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({kind:'elevatorChat',runner:c.runner||'runnerM',
        guided:guided?{step:Math.min(guided.step+1,GUIDED_QUESTIONS.length),
          topic:(GUIDED_QUESTIONS[Math.min(guided.step,GUIDED_QUESTIONS.length-1)]||{}).topic,
          total:GUIDED_QUESTIONS.length}:undefined,
        messages:chatHistory.slice(-8)})
    }).then(function(r){return r.json();}).then(function(d){
      if(!d||!d.text)throw new Error('operator_unavailable');return d.text;});
  }
  function sendGuided(text,input){
    var q=GUIDED_QUESTIONS[guided.step];
    appendCli('runner> '+text);
    chatHistory.push({role:'user',text:text.slice(0,500)});
    guided.answers[q.topic]=guided.answers[q.topic]
      ?guided.answers[q.topic]+' / '+text:text;
    var finish=function(){chatBusy=false;if(input.focus)input.focus();};
    /* Short answer: one sharp follow-up, then move on. */
    if(text.length<15&&!guided.followed){
      guided.followed=true;
      appendCli('> Operator: '+q.follow);
      chatHistory.push({role:'operator',text:q.follow});
      finish();return;
    }
    guided.step++;guided.followed=false;
    if(guided.step<GUIDED_QUESTIONS.length){
      var nextQ=GUIDED_QUESTIONS[guided.step];
      var askNext=function(ack){
        if(ack)appendCli('> Operator: '+ack);
        appendCli('> Operator ['+(guided.step+1)+'/'+GUIDED_QUESTIONS.length+']: '+nextQ.q);
        chatHistory.push({role:'operator',text:nextQ.q});
        finish();};
      /* Groq acknowledges/follows up in tone; the client always
         leads the next structured question. Scripted ack if down. */
      var acked=false;
      var timer=setTimeout(function(){if(!acked){acked=true;askNext('Copy that.');}},3500);
      operatorChatReply().then(function(reply){
        if(acked)return;acked=true;clearTimeout(timer);
        chatHistory.push({role:'operator',text:reply});askNext(reply);
      }).catch(function(){
        if(acked)return;acked=true;clearTimeout(timer);askNext('Copy that.');});
      return;
    }
    /* Sequence complete: show the summary, save it once PENDING. */
    guided.done=true;
    var summary=guidedSummary(guided.answers);
    appendCli('> Operator: That is the whole picture. Logging it:');
    summary.details.split('\n').forEach(function(line){appendCli('>   '+line);});
    guided.saved=true;
    saveSuggestionPayload(summary).then(function(){
      appendCli('> [summary saved PENDING for human review]');
      appendCli('> Operator: Lobby next, Runner. Run.');
      el('freedSkip').textContent='CONTINUE RIDE ▶';
      el('freedSkipChat').textContent='CONTINUE RIDE ▶';
    }).catch(function(){
      guided.saved=false;
      appendCli('> [could not save — ship unreachable. Tap FORM, or ride on.]');
    }).then(finish,finish);
  }
  function sendChat(){
    if(chatBusy)return;
    var input=el('freedChatInput');if(!input)return;
    var text=input.value.replace(/\s+/g,' ').trim();if(!text)return;
    input.value='';chatBusy=true;
    if(guided&&elevatorCtx&&elevatorCtx.feedback&&!guided.done){
      sendGuided(text,input);return;}
    appendCli('runner> '+text);
    chatHistory.push({role:'user',text:text.slice(0,500)});
    chatPending=chatPending?chatPending+' '+text:text;
    var finish=function(){chatBusy=false;if(input.focus)input.focus();};
    if(chatPending.length<10){
      appendCli('> Operator: Say a little more — what should change, and why?');
      chatHistory.push({role:'operator',text:'Say a little more — what should change, and why?'});
      finish();return;
    }
    var toSave=chatPending;chatPending='';
    saveSuggestionPayload(chatSuggestion(toSave)).then(function(){
      appendCli('> [saved PENDING for human review]');
      el('freedSkip').textContent='CONTINUE RIDE ▶';
      return operatorChatReply().then(function(reply){
        appendCli('> Operator: '+reply);
        chatHistory.push({role:'operator',text:reply});
      }).catch(function(){
        var reply='Heard, Runner. Logged. A human reviews it — nothing changes by itself.';
        appendCli('> Operator: '+reply);
        chatHistory.push({role:'operator',text:reply});
      });
    }).catch(function(e){
      chatPending=toSave;
      appendCli('> [could not save — '+(e&&e.message==='no_emails'?'no email addresses, please':'ship unreachable')+'. Try again, or tap FORM.]');
    }).then(finish,finish);
  }
  function guestFeedback(payload){
    /* Guests have no auth token: the backend's submitElevatorFeedback
       action validates and queues PENDING for admin review, exactly
       like early-access requests. No email, no identity stored. */
    return fetch(window.XTRIX_FREED_ENDPOINT,{method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(Object.assign({action:'submitElevatorFeedback'},payload))
    }).then(function(r){return r.json().catch(function(){return {};}).then(function(d){
      if(!r.ok)throw new Error(d.error||('http_'+r.status));return d;});});
  }
  function submitSuggestion(){
    var msg=el('freedFormMsg'),btn=el('freedSubmit');
    btn.disabled=true;msg.textContent='Writing into the code…';
    var c=elevatorCtx||{};
    var payload={
      category:el('freedCategory').value,
      title:el('freedTitle').value,details:el('freedDetails').value,
      context:{floorId:c.floorId,room:c.room,spot:c.spot,runner:c.runner,
        feedbackElevator:!!c.feedback}};
    return saveSuggestionPayload(payload).then(function(d){
      if(guided)guided.saved=true;
      el('freedStream').innerHTML=suggestionStreamHTML(state.suggestions);
      msg.textContent=c.feedback
        ?'Heard. PENDING — a human reviews it before anything changes. Lobby next. Run.'
        :'In the code, PENDING. A human reviews it — the game does not change by itself, even if the car feels like it did.';
      el('freedSkip').textContent='CONTINUE RIDE ▶';
    }).catch(function(e){
      btn.disabled=false;
      var m=e&&e.message;
      msg.textContent=m==='daily_limit'?'Daily limit reached (6). Ride on — write tomorrow.'
        :m==='too_fast'?'Too fast. Give the code a few seconds.'
        :m==='no_emails'?'No email addresses in the code, please.'
        :m==='details_too_short'?'Say a little more — what should change, and why?'
        :m==='title_too_short'?'Give it a short title.'
        :'Could not reach the ship (offline?). Your words are still in the box — try again, or ride on.';
    });
  }

  /* ---------- UI ---------- */
  /* Admin shows for the verified admin whether Freed or not
     (D.L. 2026-12-13). The server decides isAdmin; until the
     backend is deployed with the admin account configured, this
     simply never renders. Counts are aggregate only. */
  /* Signed-in scores (D.L. Dec 18): best score/time per board,
     persisted to the player's account via cloud save (syncSave
     carries save.best per uid) and shown back to that player.
     Guests keep local-only records on the front screen. */
  function playerScoresHTML(save){
    var names={1:'BOARD 1 \u00b7 MERIDIAN OFFICE',2:'BOARD 2 \u00b7 THE CHAIR',
      3:'BOARD 3 \u00b7 THE SWITCHBOARD',4:'BOARD 4 \u00b7 SERVER VAULT',
      5:'BOARD 5 \u00b7 ROOFTOP RESCUE'};
    var isSave=save&&(save.best||save.boards||save.scores||save.profile);
    var best=isSave?(save.best||{}):(save||{});
    var boards=isSave?(save.boards||{}):{};
    var scores=isSave&&window.JackSave&&JackSave.cleanScores?JackSave.cleanScores(save)
      :(isSave?(save.scores||{}):{});
    var profile=isSave?(save.profile||{}):{};
    var showTag=!!(profile.showGamertag&&profile.gamertag);
    var rows=[1,2,3,4,5].map(function(n){
      var b=scores[n]||scores[String(n)];
      var cleared=!!(boards[n]||boards[String(n)]||b);
      var ok=b&&isFinite(b.score)&&isFinite(b.time)&&b.time>0;
      return '<div class="freed-score-row"><span>'+names[n]+'</span>'+
        (cleared?'<b>CLEARED</b>':'')+
        (ok?'<b>'+Math.round(b.score)+'</b><span class="freed-dim">best score</span>'+
            '<b>'+(window.JackSave?JackSave.fmtTime(b.time):Math.round(b.time)+'s')+'</b>'+
            '<span class="freed-dim">fastest</span>'
           :cleared?'<span class="freed-dim">score syncs on next clear</span>'
           :'<span class="freed-dim">no clear tracked yet</span>')+'</div>';
    }).join('');
    return '<section class="freed-section freed-scores" aria-label="Your tracked scores">'+
      '<h3>YOUR SCORES'+(showTag?' \u2014 '+escapeHtml(profile.gamertag):'')+'</h3>'+
      '<p class="freed-dim">Completed levels and best score per board'+
      (showTag?', shown with your gamertag <b>'+escapeHtml(profile.gamertag)+'</b>.'
              :'. Your gamertag stays private unless you choose to show it.')+
      '</p>'+rows+'</section>';
  }
  function ownScoresHTML(){
    return playerScoresHTML(window.JackSave?JackSave.data():{});
  }
  /* Gamertag (v304, D.L.): optional. Set/edit + choose whether it
     is shown with completed levels and score. Default private.
     Never grants Freed/developer. */
  function gamertagHTML(){
    var p=(window.JackSave&&JackSave.data().profile)||{};
    return '<section class="freed-section" aria-label="Gamertag"><h3>GAMERTAG</h3>'+
      '<p class="freed-dim">Optional. Shown with your completed levels and score only if you turn it on.</p>'+
      '<label class="freed-dim">Gamertag '+
      '<input id="gamertagInput" maxlength="24" autocomplete="off" value="'+escapeHtml(p.gamertag||'')+'" /></label> '+
      '<label class="freed-toggle"><input type="checkbox" id="gamertagShow"'+
      (p.showGamertag?' checked':'')+' /> SHOW MY GAMERTAG WITH MY COMPLETED LEVELS + SCORE</label> '+
      '<button type="button" class="btn" id="gamertagSave">SAVE GAMERTAG</button></section>';
  }
  /* Admin areas are separate roomy sections (D.L. Dec 18): overview,
     suggestion review and player approval no longer bunch together. */
  function adminHTML(){
    return state.isAdmin?'<div class="freed-admin">'+
      '<section class="freed-section" aria-label="Admin overview"><h3>ADMIN</h3>'+
      '<div id="freedDevTools"></div>'+
      '<div id="freedAdminStats"><p class="freed-dim">Counting signals…</p></div></section>'+
      '<section class="freed-section" aria-label="Suggestion review"><h3>SUGGESTION REVIEW</h3>'+
      '<p class="freed-dim">Pending Freed suggestions. Approve or reject — nothing ships by itself.</p>'+
      '<div id="freedAdminList"><p class="freed-dim">Loading…</p></div></section>'+
      '<section class="freed-section" aria-label="Player approval"><h3>PLAYER APPROVAL</h3>'+
      '<p class="freed-dim">Early access requests. Approve or reject each player.</p>'+
      '<div id="freedEarlyList"><p class="freed-dim">Loading…</p></div></section></div>':'';
  }
  function adminStatsHTML(d){
    function n(v){return Number.isFinite(Number(v))?Math.max(0,Math.round(Number(v))):0;}
    var h='<p><b>'+n(d&&d.signedIn)+'</b> SIGNED IN · <b>'+n(d&&d.freed)+
      '</b> FREED · <b>'+n(d&&d.active24h)+'</b> ACTIVE 24H · <b>'+
      n(d&&d.active7d)+'</b> ACTIVE 7D · <b>'+n(d&&d.pendingSuggestions)+
      '</b> PENDING</p>';
    if(d&&typeof d.playersWithScores==='number')
      h+='<p><b>'+n(d.playersWithScores)+'</b> PLAYERS WITH TRACKED SCORES · '+
        '<b>'+n(d.highestScore)+'</b> HIGHEST SCORE'+
        (d.fastestTime?' · <b>'+(window.JackSave?JackSave.fmtTime(d.fastestTime):n(d.fastestTime)+'s')+'</b> FASTEST CLEAR':'')+'</p>';
    if(d&&typeof d.active30d==='number')
      h+='<p><b>'+n(d.active30d)+'</b> ACTIVE 30D · <b>'+n(d.new7d)+
        '</b> NEW 7D · <b>'+n(d.new24h)+'</b> NEW 24H · <b>'+n(d.freed7d)+
        '</b> FREED 7D</p>';
    if(d&&Array.isArray(d.trend))
      h+='<p class="freed-dim">Last seen by day (today → 6d ago): '+
        d.trend.map(n).join(' · ')+'</p>';
    if(d&&d.boards){
      var names={1:'B1 OFFICE',2:'B2 CHAIR',3:'B3 SWITCHBOARD',4:'B4 VAULT',5:'B5 ROOF'};
      h+=[1,2,3,4,5].map(function(id){
        var b=d.boards[id]||d.boards[String(id)]||{};
        return '<p>'+names[id]+' — <b>'+n(b.completed)+'</b> completed · <b>'+
          n(b.players)+'</b> tracked · top <b>'+n(b.highestScore)+'</b> · avg <b>'+
          n(b.avgScore)+'</b>'+
          (b.fastestTime?' · fastest <b>'+(window.JackSave?JackSave.fmtTime(b.fastestTime):n(b.fastestTime)+'s')+'</b>':'')+'</p>';
      }).join('');
    }
    if(d&&d.pending){
      var p=d.pending,parts=[];
      Object.keys(p.bySource||{}).forEach(function(k){parts.push(n(p.bySource[k])+' '+escapeHtml(k));});
      Object.keys(p.byCategory||{}).forEach(function(k){parts.push(n(p.byCategory[k])+' '+escapeHtml(k));});
      h+='<p><b>'+n(p.pending)+'</b> PENDING REVIEW'+
        (parts.length?' — '+parts.join(' · '):'')+
        (p.earlyAccess?' · early access <b>'+n(p.earlyAccess.pending)+
          '</b> pending / <b>'+n(p.earlyAccess.approved)+'</b> approved / <b>'+
          n(p.earlyAccess.rejected)+'</b> rejected':'')+'</p>';
      if(p.oldestPendingAt)
        h+='<p class="freed-dim">Oldest pending: '+
          escapeHtml(new Date(p.oldestPendingAt).toLocaleDateString())+'</p>';
    }
    if(d&&d.accuracy&&(d.accuracy.invalidScores||d.accuracy.noActivityStamp))
      h+='<p class="freed-dim">Data check: '+n(d.accuracy.invalidScores)+
        ' invalid score entries excluded · '+n(d.accuracy.noActivityStamp)+
        ' accounts with no activity stamp.</p>';
    return h+'<p class="freed-dim">Signed in = jacked in with Google at least once. '+
      'Guests are not counted. Aggregate counts only — no player list, names or emails.</p>';
  }
  function renderPanel(){
    var box=el('freedPanel');if(!box)return;
    var h='';
    if(!state.user){
      h='<p class="freed-dim">Playing as a guest — free. Your completed-level scores post to the public list as GUEST unless you show a gamertag.</p>'+
        '<button type="button" class="btn" id="freedSignIn">JACK IN WITH GOOGLE — SAVE MY PROGRESS</button>'+
        '<p class="freed-dim">Complete all levels (Boards 1-5) registered and you become Freed: an actual developer of XTRIX.</p>'+
        ownScoresHTML()+gamertagHTML()+publicScoresHTML();
    }else if(!state.freed){
      h='<p>Jacked in.'+(state.cloudOk===false?
        ' Cloud save is not reachable yet — playing on local save.':
        ' Progress saves to your account.')+'</p>'+
        '<p class="freed-dim">Your score and progress are captured to this account. Complete all levels (Boards 1-5) to become Freed.</p>'+
        ownScoresHTML()+gamertagHTML()+publicScoresHTML()+adminHTML()+
        '<button type="button" class="btn" id="freedSignOut">SIGN OUT</button>';
    }else{
      h='<p><b>FREED'+(state.freedName?' — '+escapeHtml(state.freedName):'')+'</b> · developer of XTRIX</p>';
      if(!state.freedName)
        h+='<label class="freed-dim">Your Freed name (shown in the code, never your email) '+
           '<input id="freedNameInput" maxlength="24" autocomplete="off" /></label> '+
           '<button type="button" class="btn" id="freedNameSave">SAVE NAME</button>';
      h+='<label class="freed-toggle"><input type="checkbox" id="freedModeBox"'+
         (state.mode?' checked':'')+' /> DEVELOPER MODE — Agents cannot touch you, unlimited CODE, freeze, any floor, elevator terminal. Developer dives are unscored.</label>'+
         '<p class="freed-dim">Terminal: in Board 1 developer mode, ride any elevator (far right, objective or not) or tap an L1-L4 floor button — the coding terminal opens in the car.</p>'+
         ownScoresHTML()+gamertagHTML()+publicScoresHTML()+adminHTML()+
         '<button type="button" class="btn" id="freedSignOut">SIGN OUT</button>';
    }
    if(state.message)h+='<p class="freed-msg">'+escapeHtml(state.message)+'</p>';
    box.innerHTML=h;
    var si=el('freedSignIn');if(si)si.addEventListener('click',signIn);
    var so=el('freedSignOut');if(so)so.addEventListener('click',signOut);
    var mb=el('freedModeBox');
    if(mb)mb.addEventListener('change',function(){
      state.mode=mb.checked;state.frozen=false;
      try{localStorage.setItem('xtrix-freed-mode-v2',state.mode?'on':'off');}catch(e){}
      refreshHud();});
    if(state.isAdmin)renderAdmin();
    if(window.XtrixDevTools)XtrixDevTools.mount(); /* admin only; hides itself otherwise */
    var gs=el('gamertagSave');
    if(gs)gs.addEventListener('click',function(){
      var name=el('gamertagInput').value,show=el('gamertagShow').checked;
      if(window.JackSave&&JackSave.setGamertag){
        var p=JackSave.setGamertag(name,show);
        state.message=p.gamertag?(p.showGamertag?'Gamertag shown with your completed levels + score.':'Gamertag saved — private, not shown.')
          :'Gamertag cleared — 2-24 letters, numbers, spaces, _ or -.';
      }
      renderPanel();
      submitPublicScore(true);
      if(state.user)syncSave();
    });
    var ns=el('freedNameSave');
    if(ns)ns.addEventListener('click',function(){
      api('setFreedName',{freedName:el('freedNameInput').value})
        .then(applyProfile)
        .catch(function(){state.message='That name did not save — 2-24 letters, numbers, spaces.';renderPanel();});
    });
  }
  function renderAdmin(){
    var box=el('freedAdminList');if(!box)return;
    var stats=el('freedAdminStats');
    if(stats)api('adminStats').then(function(d){
      if(el('freedAdminStats')===stats)stats.innerHTML=adminStatsHTML(d);
    }).catch(function(){ if(el('freedAdminStats')===stats)
      stats.innerHTML='<p class="freed-dim">Counts arrive with the next backend deploy.</p>'; });
    api('listEarlyAccess').then(function(d){
      var eb=el('freedEarlyList');if(!eb)return;
      var reqs=d.requests||[];
      eb.innerHTML=reqs.length?reqs.map(function(x){
        return '<div class="freed-admin-item"><div class="freed-admin-main"><b>'+
        escapeHtml(x.email)+'</b><span class="freed-dim">'+escapeHtml(x.status)+'</span></div>'+
        '<div class="freed-admin-actions">'+
        '<button type="button" class="btn" data-early-approve="'+escapeHtml(x.id)+'">APPROVE</button>'+
        '<button type="button" class="btn" data-early-reject="'+escapeHtml(x.id)+'">REJECT</button></div></div>';
      }).join(''):'<p class="freed-dim">No early access requests yet.</p>';
      eb.querySelectorAll('[data-early-approve]').forEach(function(b){
        b.addEventListener('click',function(){api('reviewEarlyAccess',{id:b.getAttribute('data-early-approve'),status:'approved'}).then(renderAdmin);});});
      eb.querySelectorAll('[data-early-reject]').forEach(function(b){
        b.addEventListener('click',function(){api('reviewEarlyAccess',{id:b.getAttribute('data-early-reject'),status:'rejected'}).then(renderAdmin);});});
    }).catch(function(){var eb=el('freedEarlyList');if(eb)eb.innerHTML='<p class="freed-dim">Arrives with the next backend deploy.</p>';});
    api('listSuggestions').then(function(d){
      var items=(d.suggestions||[]).filter(function(x){return x.status==='pending';});
      if(!items.length){box.innerHTML='<p class="freed-dim">No pending suggestions.</p>';return;}
      box.innerHTML=items.map(function(x){
        return '<div class="freed-admin-item"><div class="freed-admin-main">'+
          '<b>'+escapeHtml(x.title)+'</b>'+
          '<span class="freed-dim">'+escapeHtml(x.category||'')+' · by '+
          escapeHtml(x.freedName||'FREED')+
          ((x.context&&(x.context.floorId||x.context.room))?
            ' · '+escapeHtml(x.context.floorId||'')+' '+escapeHtml(x.context.room||''):'')+
          '</span><p>'+escapeHtml(x.details)+'</p></div>'+
          '<div class="freed-admin-actions">'+
          '<button type="button" class="btn" data-review="approved" data-id="'+x.id+'">APPROVE</button>'+
          '<button type="button" class="btn" data-review="rejected" data-id="'+x.id+'">REJECT</button></div></div>';
      }).join('');
      box.querySelectorAll('[data-review]').forEach(function(b){
        b.addEventListener('click',function(){
          api('reviewSuggestion',{id:b.getAttribute('data-id'),
            status:b.getAttribute('data-review')})
            .then(renderAdmin)
            .catch(function(){state.message='Review failed — admin only.';renderPanel();});
        });
      });
    }).catch(function(){
      box.innerHTML='<p class="freed-dim">Could not load suggestions.</p>';});
  }
  function refreshHud(){
    var hud=el('freedHud');if(!hud)return;
    hud.classList.toggle('hidden',!developerMode());
    var f=el('freedFreeze');
    if(f){f.textContent=state.frozen?'▶ UNFREEZE':'❄ FREEZE';f.classList.toggle('held',state.frozen);}
  }
  function buildUI(){
    if(!document.body||built)return; if(!document.querySelector('.game-wrap'))return; built=true;
    var panel=document.createElement('div');
    panel.id='freedPanel';panel.className='freed-panel';
    panel.setAttribute('aria-label','Account and Freed developer status');
    var links=document.querySelector('.start-links');
    if(links&&links.parentNode)links.parentNode.insertBefore(panel,links);
    else document.body.appendChild(panel);

    var wrap=document.querySelector('.game-wrap');
    if(wrap){
      var hud=document.createElement('div');
      hud.id='freedHud';hud.className='freed-hud hidden';
      hud.innerHTML='<span class="freed-tag">FREED · UNSCORED</span>'+
        '<button type="button" id="freedFreeze">❄ FREEZE</button>'+
        [1,2,3,4].map(function(n){
          return '<button type="button" data-freed-floor="'+n+'" aria-label="Go to floor '+n+'">L'+n+'</button>';}).join('');
      wrap.appendChild(hud);
      el('freedFreeze').addEventListener('click',function(){
        state.frozen=!state.frozen;refreshHud();});
      hud.querySelectorAll('[data-freed-floor]').forEach(function(b){
        b.addEventListener('click',function(){
          if(developerMode()&&window.XtrixFreedGame)
            XtrixFreedGame.goFloor(Number(b.getAttribute('data-freed-floor')));});
      });
      var term=document.createElement('div');
      term.id='freedTerminal';term.className='freed-terminal hidden';
      term.setAttribute('role','dialog');
      term.setAttribute('aria-label','Elevator developer terminal');
      term.innerHTML=
        '<div class="freed-term-head">🔴 RED PILL // DEVELOPER TERMINAL <span class="freed-dim">the car is moving. so is the code.</span></div>'+
        '<div id="freedCtx" class="freed-dim"></div>'+
        '<pre id="freedCli" class="freed-cli" aria-live="polite"></pre>'+
        '<div id="freedStream" class="freed-stream" aria-label="Suggestions from Freed players — the code"></div>'+
        '<div id="freedChatRow" class="freed-chat-row">'+
        '<span class="freed-prompt" aria-hidden="true">runner&gt;</span>'+
        '<input id="freedChatInput" maxlength="500" autocomplete="off" '+
        'placeholder="talk to the Operator — your suggestion saves PENDING" aria-label="Chat with the Operator" />'+
        '<button type="button" class="btn primary" id="freedChatSend">SEND</button></div>'+
        '<div class="freed-btns freed-mode-btns">'+
        '<button type="button" class="btn" id="freedFormToggle">▤ FORM</button>'+
        '<button type="button" class="btn" id="freedSkipChat">SKIP — RIDE ON</button></div>'+
        '<div id="freedForm" class="freed-form hidden">'+
        '<label>WHAT <select id="freedCategory">'+
        ['bug','floor','agent','ability','story','controls','sound','other'].map(function(c){
          return '<option value="'+c+'">'+c.toUpperCase()+'</option>';}).join('')+
        '</select></label>'+
        '<label>TITLE <input id="freedTitle" maxlength="80" autocomplete="off" placeholder="one line, like code" /></label>'+
        '<label>DETAILS <textarea id="freedDetails" maxlength="800" rows="3" placeholder="What should change here, and why? A human reviews this. Nothing ships by itself."></textarea></label>'+
        '<p id="freedFormMsg" class="freed-msg" aria-live="polite"></p>'+
        '<div class="freed-btns"><button type="button" class="btn primary" id="freedSubmit">WRITE IT INTO THE CODE</button>'+
        '<button type="button" class="btn" id="freedSkip">SKIP — RIDE ON</button></div></div>';
      wrap.appendChild(term);
      el('freedSubmit').addEventListener('click',submitSuggestion);
      el('freedSkip').addEventListener('click',function(){closeElevator(true);});
      el('freedSkipChat').addEventListener('click',function(){closeElevator(true);});
      el('freedChatSend').addEventListener('click',sendChat);
      el('freedChatInput').addEventListener('keydown',function(e){
        if(e.key==='Enter'){e.preventDefault();sendChat();}});
      el('freedFormToggle').addEventListener('click',function(){
        var form=el('freedForm');
        setElevatorMode(form&&form.classList.contains('hidden')?'form':'chat');});
      /* typing must never drive the Runner */
      ['keydown','keyup'].forEach(function(t){
        term.addEventListener(t,function(e){e.stopPropagation();});});
    }
    renderPanel();refreshHud();
  }
  function init(){
    buildUI();
    var gateBtn=document.getElementById('xtrixGateGoogle');
    if(gateBtn)gateBtn.addEventListener('click',function(){
      if(state.user)checkApprovedAccess();else signIn();});
    /* Returning registered players get their session back quietly;
       any failure simply leaves a working guest game. */
    ensureAuth().catch(function(){});
    loadPublicScores().then(function(){retryPublicScore();});
    if(window.addEventListener)window.addEventListener('online',function(){retryPublicScore();});
  }
  if(typeof window!=='undefined'&&window.addEventListener)
    window.addEventListener('xtrix-save',function(){
      if(!applyingCloud)renderPanel();
      if(applyingCloud)return;
      clearTimeout(publicTimer);publicTimer=setTimeout(function(){submitPublicScore(false);},1800);
      if(!state.user)return;
      clearTimeout(syncTimer);syncTimer=setTimeout(syncSave,1500);});
  if(typeof document!=='undefined'){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
    else init();
  }
  return {isFreed:isFreed,developerMode:developerMode,frozen:frozen,
    /* server-decided only: set in applyProfile, never by the client */
    isAdmin:function(){return !!state.isAdmin;},
    /* Really eligible for the Board 1 terminal, whichever board is
       up right now (developerMode() is per-board). */
    terminalEligible:function(){
      return !!(state.freed&&state.mode&&(state.isAdmin||localAllBoardsDone())&&state.freedBoard===1);},
    isSignedIn:isSignedIn,requireSignIn:requireSignIn,
    codeLines:codeLines,onWin:onWin,openElevator:openElevator,
    closeElevator:closeElevator,refreshHud:refreshHud,signIn:signIn,terminalLockReason:terminalLockReason,
    signOut:signOut,syncSave:syncSave,
    /* pure helpers, exported for the runtime tests */
    mergeSave:mergeSave,allBoardsDone:allBoardsDone,effectiveFreed:effectiveFreed,escapeHtml:escapeHtml,codeLineFor:codeLineFor,
    suggestionStreamHTML:suggestionStreamHTML,normalizeFreedBoard:normalizeFreedBoard,
    adminStatsHTML:adminStatsHTML,playerScoresHTML:playerScoresHTML,gamertagHTML:gamertagHTML,chatSuggestion:chatSuggestion,
    publicScoresHTML:publicScoresHTML,publicPayloadFor:publicPayloadFor,deriveProgress:deriveProgress,submitPublicScore:submitPublicScore,loadPublicScores:loadPublicScores,guestId:guestId,
    guidedSummary:guidedSummary,GUIDED_QUESTIONS:GUIDED_QUESTIONS,feedbackAsked:feedbackAsked};
})();
