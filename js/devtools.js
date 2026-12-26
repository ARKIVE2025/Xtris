/* XTRIX admin developer options (D.L., Dec 15 2026).

   "As developer, I need the ability to check every aspect of the
   game. Create me these options for my admin developer account"

   The SERVER decides who this is for: XtrixFreed.isAdmin() is only
   ever set from the backend profile, so guests, ordinary players
   and Freed players never see a button and every action here
   refuses them. There is no new backend data or action, no player
   list, and no way around the server Freed/admin checks - the
   Freed elevator terminal below only opens for an account that is
   really eligible for it.

   Test state is SESSION ONLY, in memory on this device: presets,
   capability picks, Runner, Trace and protections vanish on
   reload, and while test mode is on the boards write their
   progress to this memory instead of the real save, so a test jump
   cannot mint a reward, claim Freed, submit anything or push fake
   progression to cloud save. The only things that touch the real
   local save are the individual, confirmed resets at the bottom,
   each preceded by a restorable local backup. */
"use strict";
(function(root){
  var BACKUP_KEY='xtrix-dev-backup-v1';
  /* Real local game keys a reset may touch - game progress only,
     never account, auth or gate state. */
  var RESETS=[
    {id:'save',label:'MAIN SAVE (BOARDS / BEST / SETTINGS)',keys:['jackin-save-v1']},
    {id:'chair',label:'CHAIR PROGRESS',keys:['xtrix-board2-v1']},
    {id:'visit',label:'CHAIR VISIT LOCK',keys:['xtrix-chair-visit']},
    {id:'caps',label:'CAPABILITIES',keys:['xtrix-capabilities-v1','xtrix-cap-pointblank']},
    {id:'illusion',label:'ILLUSION SEEN FLAG',keys:['xtrix-board2-illusion-v1']},
    {id:'lines',label:'BOARD 3 LINES + STORY SEEN',keys:['xtrix-board3-lines','xtrix-board3-story-v1']},
    {id:'story',label:'PEOPLE FREED COUNT',keys:['xtrix-story']}
  ];
  var PRESETS={
    fresh:{boards:{},chair:[],lines:[]},
    board1:{boards:{1:true},chair:[],lines:[]},
    lesson:{boards:{1:true},chair:['files'],lines:[]},
    board3:{boards:{1:true,3:true},chair:['files'],lines:[1,2,3,4]},
    board4:{boards:{1:true,3:true,4:true},chair:['files'],lines:[1,2,3,4]}
  };
  var CAPS={
    none:{throwPlus:false,pointBlank:false,faster:false,flow:false,claimed:{},selected:{}},
    throwPlus:{throwPlus:true,pointBlank:false,faster:false,flow:false,claimed:{1:'throwPlus'},selected:{throwPlus:true}},
    pointBlank:{throwPlus:false,pointBlank:true,faster:false,flow:false,claimed:{1:'pointBlank'},selected:{pointBlank:true}},
    both:{throwPlus:true,pointBlank:true,faster:false,flow:false,claimed:{1:'throwPlus',3:'pointBlank'},selected:{throwPlus:true,pointBlank:true}}
  };
  function copy(o){return o==null?o:JSON.parse(JSON.stringify(o));}
  var S={active:false,preset:null,boards:null,chair:null,lines:null,
    visit:{},caps:null,capName:null,runner:null,trace:null,
    invulnerable:false,frozen:false};

  function canUse(){
    return !!(root.XtrixFreed&&root.XtrixFreed.isAdmin&&root.XtrixFreed.isAdmin());
  }
  function active(){return !!(S.active&&canUse());}
  function activate(){if(!canUse())return false;S.active=true;paintFab();return true;}
  function deactivate(){
    S={active:false,preset:null,boards:null,chair:null,lines:null,visit:{},
      caps:null,capName:null,runner:null,trace:null,invulnerable:false,frozen:false};
    paintFab();
  }
  function setPreset(name){
    if(!activate()||!PRESETS[name])return false;
    S.preset=name;S.boards=copy(PRESETS[name].boards);
    S.chair=PRESETS[name].chair.slice();S.lines=PRESETS[name].lines.slice();
    S.visit={};return true;
  }
  function setCaps(name){
    if(!activate()||!CAPS[name])return false;
    S.capName=name;S.caps=copy(CAPS[name]);return true;
  }
  var test={
    canUse:canUse,active:active,activate:activate,deactivate:deactivate,
    setPreset:setPreset,setCaps:setCaps,PRESETS:PRESETS,CAPS:CAPS,RESETS:RESETS,
    BACKUP_KEY:BACKUP_KEY,
    state:function(){return {active:active(),preset:S.preset,boards:copy(S.boards),
      chair:copy(S.chair),lines:copy(S.lines),capabilities:S.capName,
      runner:S.runner,trace:S.trace,invulnerable:S.invulnerable,frozen:S.frozen};},
    /* null = no override, read the real save */
    boardDone:function(n){return active()&&S.boards?!!S.boards[n]:null;},
    noteBoardDone:function(n,real){
      if(!active())return;
      if(!S.boards)S.boards=copy(real||{});
      S.boards[n]=true;},
    chairDone:function(){return active()&&S.chair?S.chair.slice():null;},
    setChairDone:function(a){if(active())S.chair=(a||[]).slice();},
    visit:function(){return active()?copy(S.visit):null;},
    setVisit:function(v){if(active())S.visit=copy(v||{});},
    lines:function(){return active()&&S.lines?S.lines.slice():null;},
    setLines:function(a){if(active())S.lines=(a||[]).slice();},
    capability:function(){return active()&&S.caps?copy(S.caps):null;},
    noteCapability:function(p){if(!active()||!p)return;
      S.caps={throwPlus:!!p.throwPlus,pointBlank:!!p.pointBlank,
        faster:!!p.faster,flow:!!p.flow,
        claimed:copy(p.claimed||{}),selected:copy(p.selected||{})};
      S.capName=S.caps.throwPlus&&S.caps.pointBlank?'both':
        S.caps.throwPlus?'throwPlus':S.caps.pointBlank?'pointBlank':'none';},
    runnerId:function(){return active()?S.runner:null;},
    setRunner:function(id){if(activate()&&(id==='runnerM'||id==='runnerF'))S.runner=id;},
    traceValue:function(){return active()?S.trace:null;},
    setTraceValue:function(n){if(activate())S.trace=n;},
    invulnerable:function(){return !!(active()&&S.invulnerable);},
    frozen:function(){return !!(active()&&S.frozen);},
    toggle:function(k){if(activate()&&(k==='invulnerable'||k==='frozen'))S[k]=!S[k];return S[k];},
    /* v133: a normal PLAY dive never inherits DEV protection.
       Presets/capabilities stay for testing; invulnerable/frozen
       only apply inside DEV jumps until turned on again there. */
    clearProtection:function(){S.invulnerable=false;S.frozen=false;}
  };
  root.XtrixDevTest=test;

  /* ---------- backup / individual resets (pure, storage injected) ---------- */
  function readBackup(storage){
    try{var d=JSON.parse(storage.getItem(BACKUP_KEY)||'null');
      return d&&d.keys?d:{keys:{}};}catch(e){return {keys:{}};}
  }
  function backupKeys(keys,storage){
    if(!canUse())return null;
    var b=readBackup(storage);
    keys.forEach(function(k){b.keys[k]=storage.getItem(k);});
    b.at=new Date().toISOString();
    storage.setItem(BACKUP_KEY,JSON.stringify(b));
    return b;
  }
  function resetOne(id,storage){
    if(!canUse())return false;
    var r=RESETS.filter(function(x){return x.id===id;})[0];
    if(!r)return false;
    backupKeys(r.keys,storage); /* always first, never a silent wipe */
    r.keys.forEach(function(k){storage.removeItem(k);});
    return true;
  }
  function restoreBackup(storage){
    if(!canUse())return 0;
    var b=readBackup(storage),n=0;
    Object.keys(b.keys).forEach(function(k){
      if(b.keys[k]==null)storage.removeItem(k);else storage.setItem(k,b.keys[k]);
      n++;});
    return n;
  }
  test.readBackup=readBackup;test.backupKeys=backupKeys;
  test.resetOne=resetOne;test.restoreBackup=restoreBackup;
  if(typeof module!=='undefined'&&module.exports)module.exports=test;
  if(!root.document)return;

  /* ---------- phone UI ---------- */
  var doc=root.document,overlay=null,fab=null,msgEl=null,diagEl=null,statusEl=null;
  function el(tag,cls,text){var e=doc.createElement(tag);if(cls)e.className=cls;
    if(text!=null)e.textContent=text;return e;}
  function say(t){if(msgEl)msgEl.textContent=t||'';paintStatus();}
  function paintFab(){
    if(!fab)return;
    fab.classList.toggle('hidden',!canUse());
    fab.textContent=active()?'DEV · TEST':'DEV';
    fab.classList.toggle('dev-on',active());
  }
  function closeAll(){
    try{if(root.XtrixBoard2)XtrixBoard2.close();}catch(e){}
    try{if(root.XtrixBoard3)XtrixBoard3.close();}catch(e){}
    try{if(root.XtrixDevBoard1)XtrixDevBoard1.close();}catch(e){}
    try{if(root.XtrixDevFight)XtrixDevFight.close();}catch(e){}
  }
  function go(fn,label){
    if(!activate())return;
    closeOverlay();closeAll();
    var ok=false;
    try{ok=fn()!==false;}catch(e){ok=false;}
    if(!ok){openOverlay();say(label+' could not open.');}
  }

  /* Lazy-load DEV-only fight/Board4 art+code (~3.2MiB) on first
     DEV fight open instead of every player downloading it.
     Sequential so art globals exist before dev-fight reads them. */
  var DEV_ART=['js/fight-art.js?v=226',
    'assets/board4-sprites/sprites-data.js?v=226',
    'assets/board4-background/board4-server-floor-bg-data.js?v=226',
    'assets/board4-story/story-images-data.js?v=226',
    'js/cycle-fight.js?v=226','js/flow-art.js?v=226','js/wire-fu-art.js?v=285','js/dev-fight.js?v=347'];
  var devArtLoading=null;
  function loadDevArt(){
    if(root.XtrixDevFight&&root.XtrixFightArt)return Promise.resolve(true);
    if(devArtLoading)return devArtLoading;
    devArtLoading=DEV_ART.reduce(function(p,src){
      return p.then(function(){return new Promise(function(res,rej){
        var sc=root.document.createElement('script');
        sc.src=src;sc.onload=function(){res(true);};
        sc.onerror=function(){rej(new Error(src));};
        root.document.head.appendChild(sc);});});
    },Promise.resolve(true)).then(function(){return true;})
      .catch(function(){devArtLoading=null;return false;});
    return devArtLoading;
  }
  function goFight(board4,label){
    if(!activate())return;
    closeOverlay();closeAll();
    var enter=function(){loadDevArt().then(function(ok){
      var opened=false;
      try{opened=ok&&!!(root.XtrixDevFight&&
        (board4?XtrixDevFight.openBoard4():XtrixDevFight.open()));}
      catch(e){opened=false;}
      if(!opened){openOverlay();say(label+' could not open.');}
    });};
    if(root.XtrixJackInTransition)root.XtrixJackInTransition(enter,{fast:true});else enter();
  }
  function group(title){
    var g=el('div','dev-group');g.appendChild(el('h3','',title));
    var row=el('div','dev-row');g.appendChild(row);g._row=row;return g;
  }
  function btn(row,label,fn,cls){
    var b=el('button','dev-btn '+(cls||''),label);b.type='button';
    b.addEventListener('click',function(){if(canUse())fn(b);});
    row.appendChild(b);return b;
  }
  function paintStatus(){
    if(!statusEl)return;
    var s=test.state();
    statusEl.textContent=!s.active?
      'TEST MODE OFF — real save, real gates. Any jump or preset turns it on for this session only.':
      'TEST MODE ON (this device, this session) · preset '+(s.preset||'real progression')+
      ' · capabilities '+(s.capabilities||'real')+' · Runner '+(s.runner||'real')+
      (s.trace!=null?' · Trace '+s.trace:'')+
      (s.invulnerable?' · AGENTS CANNOT TOUCH YOU':'')+(s.frozen?' · FROZEN':'')+
      '. Nothing here mints, claims or cloud-syncs.';
  }
  function realFlags(){
    var d=(root.JackSave&&JackSave.data())||{},out=[];
    [1,2,3].forEach(function(n){
      out.push('Board '+n+' '+((d.boards&&d.boards[n])?'complete':'not complete'));});
    try{
      var c=JSON.parse(localStorage.getItem('xtrix-board2-v1')||'{}');
      out.push('Chair done: '+((c.done||[]).join(', ')||'none'));
      var p=JSON.parse(localStorage.getItem('xtrix-capabilities-v1')||'{}');
      out.push('Capabilities: '+([p.throwPlus?'THROW+':null,p.pointBlank?'POINT-BLANK':null]
        .filter(Boolean).join(' + ')||'none')+' · FASTER RUN '+(p.faster?'yours':'Chair after Board 3'));
      out.push('Illusion '+(localStorage.getItem('xtrix-board2-illusion-v1')?'seen':'not seen'));
      out.push('Board 3 lines: '+(localStorage.getItem('xtrix-board3-lines')||'[]'));
    }catch(e){}
    return out;
  }
  function paintDiag(){
    if(!diagEl)return;
    var v=doc.getElementById('titleVersion');
    var lines=['Version '+(v?v.textContent:'?')+' · Board '+(root.XTRIX_BOARD||1),
      'Screen '+root.innerWidth+'×'+root.innerHeight+' · DPR '+(root.devicePixelRatio||1)+
      ' · '+(root.innerWidth>=root.innerHeight?'landscape':'portrait'),
      'Service worker: '+((root.navigator&&navigator.serviceWorker&&
        navigator.serviceWorker.controller)?'controlling this page':'not controlling')];
    diagEl.textContent=lines.concat(realFlags()).join('\n');
    try{
      if(root.caches&&caches.keys)caches.keys().then(function(k){
        if(diagEl)diagEl.textContent+='\nCache: '+(k.join(', ')||'none');});
    }catch(e){}
  }
  function applyTrace(n){
    test.setTraceValue(n);
    var done=false;
    try{if(root.XtrixDevBoard1)done=XtrixDevBoard1.setTrace(n)||done;}catch(e){}
    try{if(root.XtrixBoard3&&XtrixBoard3.devSetTrace)done=XtrixBoard3.devSetTrace(n)||done;}catch(e){}
    say(done?'Trace set to '+n+'.':'Trace '+n+' will apply to the next running board you jump to.');
  }
  function build(){
    if(overlay)return overlay;
    overlay=el('div','dev-overlay hidden');overlay.id='xtrixDevTools';
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-label','Admin developer options');
    var head=el('div','dev-head');
    head.appendChild(el('b','','DEVELOPER — ADMIN ONLY'));
    var x=el('button','dev-btn dev-close','CLOSE');x.type='button';
    x.addEventListener('click',closeOverlay);head.appendChild(x);
    overlay.appendChild(head);
    statusEl=el('p','dev-status');overlay.appendChild(statusEl);
    msgEl=el('p','dev-msg');msgEl.setAttribute('aria-live','polite');
    overlay.appendChild(msgEl);
    var body=el('div','dev-body');overlay.appendChild(body);

    var g=group('BOARD 1 — MERIDIAN');body.appendChild(g);
    [['FLOOR 14 · OFFICE',1],['FLOOR 9 · SECURITY',2],
     ['FLOOR 5 · SERVERS',3],['FLOOR 1 · LOBBY',4]].forEach(function(f){
      btn(g._row,f[0],function(){go(function(){
        return root.XtrixDevBoard1&&XtrixDevBoard1.openFloor(f[1]);},f[0]);});
    });

    g=group('BOARD 2 — THE CHAIR');body.appendChild(g);
    btn(g._row,'CHAIR HUB',function(){go(function(){
      return XtrixBoard2.devOpen('hub');},'Chair hub');});
    [['FILES','files'],['TERMINAL','terminal'],['CODE','code'],
     ['CAPABILITY','build']].forEach(function(p){
      btn(g._row,p[0],function(){go(function(){
        return XtrixBoard2.devOpen(p[1]);},p[0]);});
    });

    g=group('BOARD 3 — THE SWITCHBOARD');body.appendChild(g);
    [1,2,3,4].forEach(function(n){
      btn(g._row,'FLOOR '+n,function(){go(function(){
        return XtrixBoard3.devOpenFloor(n);},'Board 3 floor '+n);});
    });
    [1,2,3,4].forEach(function(n){
      btn(g._row,'SWITCHBOARD '+n,function(){go(function(){
        return XtrixBoard3.devSwitchboard(n);},'Switchboard '+n);});
    });

    g=group('FIGHTING TEST');body.appendChild(g);
    btn(g._row,'TEST FIGHT — TRAINING SIM',function(){goFight(false,'Test fight');});
    g.appendChild(el('p','dev-note','Small admin-only test: your selected Runner, lanes, punch combo, kick, jump kick, block, grab and throw against two waves of training enforcers. Session only — nothing is saved, rewarded or synced. EXIT comes back here.'));
    g=group('BOARD 4 — WRITE ACCESS');body.appendChild(g);
    btn(g._row,'BOARD 4 — WRITE ACCESS TEST',function(){goFight(true,'Board 4 test');});
    g.appendChild(el('p','dev-note','Admin-only Board 4 test: hold HACK at four terminals against the clock, knockdowns add +1s (max +12s total), timer out brings the Agent — get to the ringing phone. Session only — nothing is saved, rewarded or synced. EXIT comes back here.'));

    g=group('BOARD 5 — RETURN TO PG');body.appendChild(g);
    btn(g._row,'ACT 5 PG FLOW',function(){setPreset('board4');go(function(){
      return root.XtrixBoard5&&XtrixBoard5.start();},'Act 5 PG flow');});
    btn(g._row,'ROOFTOP WAVES',function(){setPreset('board4');go(function(){
      return root.XtrixBoard5&&XtrixBoard5.rooftop();},'Rooftop waves');});
    btn(g._row,'TEST ROOF RUN-JUMP',function(){setPreset('board4');go(function(){
      return root.XtrixBoard5&&XtrixBoard5.jump(1);},'Test roof run-jump');});
    btn(g._row,'FINAL JUMP',function(){setPreset('board4');go(function(){
      return root.XtrixBoard5&&XtrixBoard5.jump(5);},'Final jump');});
    g.appendChild(el('p','dev-note','Admin-only Board 5 test: loads the Board 4 cleared preset for this session, then the PG story, rooftop waves (wave, jump, repeat across 5 roofs) or the final jump. Session only — nothing is saved, rewarded or synced.'));

    g=group('BOARD 6 — FIRST ROOM');body.appendChild(g);
    btn(g._row,'BOARD 6 — FIRST ROOM',function(){go(function(){
      return root.XtrixBoard6&&XtrixBoard6.start();},'Board 6 first room');});
    g.appendChild(el('p','dev-note','Admin-only Board 6 test (Lock #4 isometric): first room, five interactive stations, north/east/south-east doors locked until next rooms are built, combo fight controls. Session only — nothing is saved, rewarded or synced.'));

    g=group('BOARD 7 — IDLE MONITOR SANDBOX (TEST)');body.appendChild(g);
    btn(g._row,'BOARD 7 — TEST / NOT APPROVED',function(){go(function(){
      return root.XtrixBoard7&&XtrixBoard7.start();},'Board 7 test');});
    g.appendChild(el('p','dev-note','Developer-space test only, not approved for the game: idle monitor wall, NPC sandboxes earn DATA and free people where you can see it, Trace/Agent pressure, prestige WRITE ACCESS, 555 test win only — no progression or developer grant.'));

    g=group('SCENES');body.appendChild(g);
    btn(g._row,'BOARD 2 ILLUSION',function(){go(function(){
      return XtrixBoard2.devIllusion();},'Illusion');});
    btn(g._row,'COMIC INTRO',function(){go(function(){
      if(!root.XtrixComic)return false;
      XtrixComic.play(function(){});return true;},'Comic intro');});
    btn(g._row,'ACT 1 → 2 PANEL',function(){go(function(){
      if(!root.XtrixStory)return false;
      XtrixStory.transition(1,2,function(){});return true;},'Act panel');});
    btn(g._row,'ACT 2 → 3 PANEL',function(){go(function(){
      if(!root.XtrixStory)return false;
      XtrixStory.transition(2,3,function(){});return true;},'Act panel');});
    btn(g._row,'ELEVATOR RIDE',function(){go(function(){
      return root.XtrixDevBoard1&&XtrixDevBoard1.ride('elevator');},'Elevator');});
    btn(g._row,'CAUGHT RIDE',function(){go(function(){
      return root.XtrixDevBoard1&&XtrixDevBoard1.ride('caught');},'Caught ride');});
    btn(g._row,'ESCAPE PHONE RIDE',function(){go(function(){
      return root.XtrixDevBoard1&&XtrixDevBoard1.ride('escape');},'Escape ride');});
    var term=btn(g._row,'FREED ELEVATOR TERMINAL',function(){go(function(){
      return root.XtrixDevBoard1&&XtrixDevBoard1.ride('freed');},'Freed terminal');});
    g.appendChild(el('p','dev-note','The Freed terminal is not faked: it only opens when this account is really Freed on Board 1 with developer mode on.'));
    overlay._termBtn=term;

    g=group('CAPABILITY STATES');body.appendChild(g);
    [['TEACHING','teach',null],['CHOICE','choice',null],
     ['BOARD 3 CLAIM','claim','pointBlank'],
     ['TRY THROW+','try','throwPlus'],['TRY POINT-BLANK','try','pointBlank'],
     ['UPLOAD THROW+','unlock','throwPlus'],
     ['UPLOAD POINT-BLANK','unlock','pointBlank']].forEach(function(c){
      btn(g._row,c[0],function(){go(function(){
        return XtrixBoard2.devCapability(c[1],c[2]);},c[0]);});
    });

    g=group('TEST PROGRESSION (SESSION ONLY)');body.appendChild(g);
    [['FRESH PLAYER','fresh'],['BOARD 1 CLEARED','board1'],
     ['FIRST CHAIR LESSON DONE','lesson'],['BOARD 3 CLEARED','board3'],
     ['BOARD 4 CLEARED','board4']]
    .forEach(function(p){
      btn(g._row,p[0],function(){setPreset(p[1]);
        say(p[0]+' loaded for this session. Real save untouched.');});
    });

    g=group('TEST CAPABILITIES');body.appendChild(g);
    [['NONE','none'],['THROW+','throwPlus'],['POINT-BLANK','pointBlank'],
     ['BOTH','both']].forEach(function(p){
      btn(g._row,p[0],function(){setCaps(p[1]);
        try{if(root.XtrixDevBoard1&&XtrixDevBoard1.repaint)XtrixDevBoard1.repaint();}catch(e){}
        try{var tb=doc.getElementById('b3T');
          if(tb)tb.textContent=test.capability()&&test.capability().throwPlus?'THROW+':'THROW';}catch(e){}
        say('Capabilities: '+p[0]+'.');});
    });

    g=group('RUNNER · TRACE · PROTECTION');body.appendChild(g);
    btn(g._row,'MALE RUNNER',function(){test.setRunner('runnerM');
      if(root.XtrixCharacters)XtrixCharacters.refresh();say('Male Runner, this session.');});
    btn(g._row,'FEMALE RUNNER',function(){test.setRunner('runnerF');
      if(root.XtrixCharacters)XtrixCharacters.refresh();say('Female Runner, this session.');});
    btn(g._row,'TRACE LOW 10',function(){applyTrace(10);});
    btn(g._row,'TRACE HIGH 80',function(){applyTrace(80);});
    btn(g._row,'TRACE HUNTED 100',function(){applyTrace(100);});
    btn(g._row,'REFILL DECOYS',function(){
      activate();var done=false;
      try{if(root.XtrixDevBoard1)done=XtrixDevBoard1.refillDecoys()||done;}catch(e){}
      try{if(root.XtrixBoard3&&XtrixBoard3.devRefill)done=XtrixBoard3.devRefill()||done;}catch(e){}
      say(done?'Decoys refilled.':'No running board up — floors already start with full decoys.');});
    btn(g._row,'AGENTS CANNOT TOUCH ME',function(){
      say(test.toggle('invulnerable')?'Protection on, this session.':'Protection off.');});
    btn(g._row,'FREEZE PEOPLE / AGENT',function(){
      say(test.toggle('frozen')?'Frozen, this session.':'Unfrozen.');});
    btn(g._row,'TEST MODE OFF',function(){deactivate();
      if(root.XtrixCharacters)XtrixCharacters.refresh();
      say('Test mode off. Real save and gates are back.');},'dev-danger');

    g=group('DIAGNOSTICS');body.appendChild(g);
    diagEl=el('pre','dev-diag');g.appendChild(diagEl);
    btn(g._row,'REFRESH',function(){paintDiag();paintStatus();});

    g=group('REAL LOCAL SAVE — BACKUP / RESET');body.appendChild(g);
    g.appendChild(el('p','dev-note','Each reset backs that piece up first and asks you. Restore puts the backup back. Reload after a reset or restore so every board reads it fresh. Cloud save is not touched here.'));
    RESETS.forEach(function(r){
      btn(g._row,'RESET '+r.label,function(){
        if(!root.confirm||!root.confirm('Reset '+r.label+' on this device? A local backup is saved first.'))return;
        resetOne(r.id,localStorage);
        say(r.label+' reset. Backup saved — reload to read it fresh.');paintDiag();
      },'dev-danger');
    });
    btn(g._row,'RESTORE BACKUP',function(){
      if(!root.confirm||!root.confirm('Restore the local developer backup?'))return;
      var n=restoreBackup(localStorage);
      say(n?'Backup restored ('+n+' pieces). Reload to read it fresh.':'No backup saved yet.');
      paintDiag();});
    btn(g._row,'RELOAD GAME',function(){root.location.reload();});

    doc.body.appendChild(overlay);
    return overlay;
  }
  function openOverlay(){
    if(!canUse())return false;
    build();overlay.classList.remove('hidden');
    if(overlay._termBtn){
      var ok=!!(root.XtrixFreed&&((XtrixFreed.terminalEligible&&XtrixFreed.terminalEligible())||
        (XtrixFreed.developerMode&&XtrixFreed.developerMode())));
      overlay._termBtn.disabled=!ok;
      overlay._termBtn.textContent=ok?'FREED ELEVATOR TERMINAL':
        'FREED TERMINAL — NOT ELIGIBLE';
    }
    paintStatus();paintDiag();return true;
  }
  function closeOverlay(){if(overlay)overlay.classList.add('hidden');}
  /* Called by js/freed.js only when the server said isAdmin. */
  function mount(){
    if(!canUse()){if(fab)fab.classList.add('hidden');closeOverlay();return false;}
    var slot=doc.getElementById('freedDevTools');
    if(slot&&!slot._dev){
      slot._dev=true;
      slot.appendChild(el('p','',''));
      slot.firstChild.appendChild(el('b','','DEVELOPER'));
      slot.appendChild(el('p','freed-dim','Every board, floor, scene and test state, without replaying the game or clearing site data. Session-only test state; your real save and cloud save stay honest.'));
      var b=el('button','btn','OPEN DEVELOPER OPTIONS');b.type='button';
      b.addEventListener('click',openOverlay);slot.appendChild(b);
    }
    if(!fab){
      fab=el('button','dev-fab hidden','DEV');fab.type='button';fab.id='xtrixDevFab';
      fab.setAttribute('aria-label','Admin developer options');
      fab.addEventListener('click',function(){
        if(overlay&&!overlay.classList.contains('hidden'))closeOverlay();
        else openOverlay();});
      doc.body.appendChild(fab);
    }
    paintFab();return true;
  }
  root.XtrixDevTools={mount:mount,open:openOverlay,close:closeOverlay,
    _overlay:function(){return overlay;}};
})(typeof window!=='undefined'?window:globalThis);
