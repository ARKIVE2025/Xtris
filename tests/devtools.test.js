/* XTRIX admin developer options (D.L., Dec 15 2026: "As developer,
   I need the ability to check every aspect of the game. Create me
   these options for my admin developer account").

   Runtime wherever it is feasible: the real save, capabilities,
   devtools, characters, levels, overlay, shared runner engine,
   Board 1, controls, pause, level select, main dive flow, the
   Board 2 illusion, Board 2, Board 3 and story all run against a
   fake DOM with a hand-driven clock. Admin itself is also run for
   real in js/freed.js: a stubbed Google session plus a stubbed
   backend profile, so isAdmin only ever arrives the way the server
   sends it. Floors are jumped to and played, rides are ridden to
   the end, a lesson and a switchboard are completed by clicking
   the real buttons, the illusion is completed through the
   Operator card (its clock nudged to the trigger), and the real
   localStorage is compared byte for byte after test actions.

   Static only where runtime is unreasonable: phone CSS, the v133
   version/cache/precache, script order, and "no new backend
   action or player list". The splash gate is the gate-load
   suite's job and is not touched here. No real browser, phone,
   Firebase or backend is involved, so phone feel and a live admin
   session still need D.L.'s phone. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
function eq(a,b){return JSON.stringify(a)===JSON.stringify(b)}
const read=f=>fs.readFileSync(path.join(R,f),'utf8');
const flush=async()=>{for(let i=0;i<8;i++)await new Promise(r=>setImmediate(r))};

/* ---------- fake DOM: elements, classes, listeners, innerHTML ids ---------- */
function ctx2d(){return new Proxy({},{get:(t,k)=>k in t?t[k]:
    k==='measureText'?()=>({width:80}):
    String(k).startsWith('create')?()=>({addColorStop(){}}):()=>{},
  set:(t,k,v)=>{t[k]=v;return true}})}
function matches(e,sel){
  sel=String(sel).trim().split(/\s+/).pop();
  const attr=sel.match(/\[([^\]=]+)(?:="([^"]*)")?\]/);
  if(attr&&(e.attrs[attr[1]]==null||(attr[2]!=null&&e.attrs[attr[1]]!==attr[2])))return false;
  sel=sel.replace(/\[[^\]]+\]/,'');
  const id=(sel.match(/#([\w-]+)/)||[])[1];
  if(id&&e.id!==id)return false;
  const cls=[...sel.matchAll(/\.([\w-]+)/g)].map(m=>m[1]);
  if(!cls.every(c=>e._cls.has(c)))return false;
  const tag=(sel.match(/^[a-zA-Z][\w-]*/) ||[])[0];
  return !tag||e.tagName===tag.toUpperCase();
}
class El{
  constructor(tag){this.tagName=String(tag||'div').toUpperCase();
    this.style={setProperty(k,v){this[k]=v}};this.children=[];this.parentNode=null;
    this._cls=new Set();this.listeners={};this.attrs={};this._text='';this._html='';
    this.id='';this.disabled=false;this.width=1100;this.height=420;this.value=''}
  get className(){return [...this._cls].join(' ')}
  set className(v){this._cls=new Set(String(v||'').split(/\s+/).filter(Boolean))}
  get classList(){const s=this._cls;return{add:(...c)=>c.forEach(x=>s.add(x)),
    remove:(...c)=>c.forEach(x=>s.delete(x)),contains:c=>s.has(c),
    toggle:(c,f)=>{(f===undefined?!s.has(c):f)?s.add(c):s.delete(c)}}}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
  set textContent(v){this._text=String(v==null?'':v);this.children=[]}
  get innerHTML(){return this._html}
  set innerHTML(v){this._html=String(v||'');this.children=[];this._text='';
    /* enough of a parser for the ids/classes the game then looks up
       (Freed panel and terminal, story CONTINUE, Board 3 jacks) */
    for(const m of this._html.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*)>/g)){
      const e=new El(m[1]);
      for(const a of m[2].matchAll(/([\w-]+)="([^"]*)"/g))e.setAttribute(a[1],a[2]);
      this.appendChild(e)}}
  get firstChild(){return this.children[0]||null}
  get parentElement(){return this.parentNode}
  appendChild(c){if(c.parentNode)c.remove();c.parentNode=this;this.children.push(c);return c}
  insertBefore(c,ref){if(c.parentNode)c.remove();c.parentNode=this;
    const i=this.children.indexOf(ref);i<0?this.children.push(c):this.children.splice(i,0,c);return c}
  removeChild(c){this.children=this.children.filter(x=>x!==c);c.parentNode=null;return c}
  remove(){if(this.parentNode)this.parentNode.removeChild(this)}
  setAttribute(k,v){this.attrs[k]=String(v);if(k==='id')this.id=String(v);
    if(k==='class')this.className=v}
  getAttribute(k){return k==='id'?this.id:(this.attrs[k]!=null?this.attrs[k]:null)}
  removeAttribute(k){delete this.attrs[k];if(k==='id')this.id=''}
  addEventListener(n,f){(this.listeners[n]=this.listeners[n]||[]).push(f)}
  removeEventListener(n,f){this.listeners[n]=(this.listeners[n]||[]).filter(x=>x!==f)}
  getContext(){return this._ctx||(this._ctx=ctx2d())}
  getBoundingClientRect(){return {width:900,height:380,left:0,top:0}}
  setPointerCapture(){} focus(){}
  querySelectorAll(s){return walk(this).filter(e=>e!==this&&matches(e,s))}
  querySelector(s){return this.querySelectorAll(s)[0]||null}
}
function walk(e,out=[]){if(!e)return out;out.push(e);
  (e.children||[]).forEach(c=>walk(c,out));return out}
function all(e){return walk(e).slice(1)}
function deep(e){return e?e._text+' '+e._html+' '+e.children.map(deep).join(' '):''}
function click(e){if(!e)throw new Error('click: no such button');
  if(e.disabled)return false;
  (e.listeners.click||[]).slice().forEach(f=>f({preventDefault(){},target:e,clientX:600}));
  return true}

/* ---------- one whole game, fresh session ---------- */
const SEED=()=>({
  'jackin-save-v1':JSON.stringify({v:1,unlocked:[1],best:{},boards:{},settings:{music:true}}),
  'xtrix-board2-v1':JSON.stringify({v:1,done:['files'],signal:null,cleared:false}),
  'xtrix-chair-visit':JSON.stringify({choice:'terminal'}),
  'xtrix-capabilities-v1':JSON.stringify({v:1,throwPlus:true,pointBlank:false,claimed:{1:'throwPlus'}}),
  'xtrix-board3-lines':JSON.stringify([1]),
  'xtrix-board2-illusion-v1':'1',
  'xtrix-story':JSON.stringify({freed:2,boards:{1:1,3:1}})});
function make(opts={}){
  let now=0,rafId=0,seed=1234567;const rafs=new Map(),docL={},winL={};
  const store=Object.assign(SEED(),opts.store||{});
  Object.keys(store).forEach(k=>{if(store[k]==null)delete store[k]});
  const before={...store};
  const flags={admin:!!opts.admin,freed:false,devMode:false,confirm:true,
    onWin:0,terminal:0,terminalCtx:null,terminalResume:null,comic:0,reloads:0,
    saveEvents:0,fetch:[],authCb:null};
  const body=new El('body'),head=new El('head');
  const mk=(tag,id,cls,parent,text)=>{const e=new El(tag);if(id)e.id=id;
    if(cls)e.className=cls;if(text!=null)e._text=text;(parent||body).appendChild(e);return e};
  mk('span','titleVersion',null,body,'v161');
  ['runnerSelect','levelSelect'].forEach(id=>mk('div',id));
  ['board2Btn','board3Btn'].forEach(id=>mk('button',id));
  mk('div','devFloorSelect','hidden');
  if(!opts.realFreed)mk('div','freedDevTools'); /* the slot freed.js renders for an admin */
  const overlay=mk('div','overlay','overlay'),inner=mk('div',null,'inner',overlay);
  mk('canvas','rain',null,overlay);
  const seat=mk('div','phaseSeat','hidden',inner);
  ['seatStatus','seatTitle','seatText','seatBar','seatPct'].forEach(id=>mk('div',id,null,seat));
  mk('button','abortBtn',null,seat);
  const pin=mk('div','phaseIn','hidden',inner);
  ['hudLevel','objText','objList','gameMsg','tracePct','traceBar','codeBar',
   'searchLabel','searchBar','termLog','termBar'].forEach(id=>mk('div',id,null,pin));
  ['searchWrap','termHud','rotateHint','pauseMenu'].forEach(id=>mk('div',id,'hidden',pin));
  ['pauseBtn','restartBtn','panicBtn','pauseResume','pauseRestart','pauseQuit',
   'tL','tR','tC','tSpr','tS','tH','tT'].forEach(id=>mk('button',id,null,pin));
  const wrap=mk('div',null,'game-wrap',pin);mk('canvas','game',null,wrap);
  const end=mk('div','phaseEnd','hidden',inner);
  ['endStatus','endTitle','endText'].forEach(id=>mk('div',id,null,end));
  ['act2Btn','againBtn','closeBtn'].forEach(id=>mk('button',id,null,end));
  const document={readyState:'complete',hidden:false,body,head,
    documentElement:new El('html'),createElement:t=>new El(t),
    createElementNS:(ns,t)=>new El(t),
    getElementById:id=>walk(body).concat(walk(head)).find(e=>e.id===id)||null,
    querySelector:s=>s==='.start-links'?null:body.querySelector(s),
    querySelectorAll:s=>s==='[data-jackin]'?[]:body.querySelectorAll(s),
    addEventListener:(n,f)=>{(docL[n]=docL[n]||[]).push(f)},
    removeEventListener:(n,f)=>{docL[n]=(docL[n]||[]).filter(x=>x!==f)}};
  const math=Object.create(Math);
  math.random=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
  const sb={console,Math:math,JSON,Date,Promise,document,
    innerWidth:900,innerHeight:400,devicePixelRatio:2,
    navigator:{serviceWorker:{controller:{},register:async()=>({})},vibrate(){}},
    Event:class{constructor(t){this.type=t}},
    performance:{now:()=>now},setTimeout:()=>1,clearTimeout(){},
    setInterval:()=>1,clearInterval(){},
    requestAnimationFrame:fn=>{rafs.set(++rafId,fn);return rafId},
    cancelAnimationFrame:id=>rafs.delete(id),
    Image:class{constructor(){this.complete=false;this.naturalWidth=0}},
    matchMedia:()=>({matches:false}),getComputedStyle:()=>({display:'none'}),
    addEventListener:(n,f)=>{(winL[n]=winL[n]||[]).push(f)},
    removeEventListener:(n,f)=>{winL[n]=(winL[n]||[]).filter(x=>x!==f)},
    dispatchEvent:e=>{if(e.type==='xtrix-save')flags.saveEvents++;
      (winL[e.type]||[]).slice().forEach(f=>f(e));return true},
    confirm:()=>flags.confirm,location:{reload:()=>flags.reloads++},
    caches:{keys:async()=>['jack-in-v168']},
    localStorage:{getItem:k=>k in store?store[k]:null,
      setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]},
    XtrixIntro:{},XtrixBoard2Art:{},
    XtrixComic:{play:done=>{flags.comic++;if(done)done()}}};
  if(opts.realFreed){
    sb.XTRIX_FIREBASE_CONFIG={};sb.XTRIX_FREED_ENDPOINT='https://example.invalid/freed';
    sb.firebase={apps:[{}],auth:()=>({onAuthStateChanged:cb=>{flags.authCb=cb}})};
    sb.fetch=async(url,o)=>{const a=JSON.parse(o.body).action;flags.fetch.push(a);
      const reply={syncSave:{isAdmin:!!opts.admin,freed:!!opts.profileFreed,freedBoard:1},
        adminStats:{signedIn:3,freed:1,active24h:1,active7d:2,pendingSuggestions:0},
        listEarlyAccess:{requests:[]},listSuggestions:{suggestions:[]}}[a]||{};
      return {ok:true,json:async()=>reply}};
  }else sb.XtrixFreed={
    isAdmin:()=>flags.admin,isFreed:()=>flags.freed,developerMode:()=>flags.devMode,
    frozen:()=>false,closeElevator(){},refreshHud(){},codeLines:()=>[],
    terminalLockReason:()=>flags.devMode?null:'DEVELOPER TERMINAL DARK',
    openElevator:(ctx,resume)=>{flags.terminal++;flags.terminalCtx=ctx;
      flags.terminalResume=resume},
    onWin:async()=>{flags.onWin++;return 'note'},syncSave:async()=>null};
  sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
  ['js/save.js','js/capabilities.js',...(opts.realFreed?['js/freed.js']:[]),
   'js/devtools.js','js/characters.js','levels/level1.js','levels/level2.js',
   'levels/level3.js','levels/level4.js','js/overlay.js','js/runner-engine.js',
   'js/game.js','js/controls.js','js/pause.js','js/levelselect.js','js/main.js',
   'js/board2-illusion.js','js/board2.js','js/board3.js','js/story.js']
    .forEach(f=>vm.runInContext(read(f),sb,{filename:f}));
  const sorted=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));
  return {sb,store,before,body,flags,doc:document,
    id:x=>document.getElementById(x),
    box2:()=>body.children.find(e=>e.id==='board2'),
    box3:()=>body.children.find(e=>e.id==='board3'),
    dev:()=>sb.XtrixDevTools._overlay(),
    step(n){for(let i=0;i<(n||1);i++){now+=50;const c=[...rafs.values()];
      rafs.clear();c.forEach(f=>f(now))}},
    btn:(box,txt)=>all(box).find(e=>e.tagName==='BUTTON'&&deep(e).includes(txt)),
    exact:(box,txt)=>all(box).find(e=>e.tagName==='BUTTON'&&e._text===txt),
    unchanged:()=>sorted(store)===sorted(before)};
}

(async()=>{

/* ================= static: version, cache, CSS, backend ================= */
const idx=read('index.html'),sw=read('sw.js'),css=read('css/main.css'),
  devSrc=read('js/devtools.js'),freedSrc=read('js/freed.js');
T('v133 on title and intro',idx.includes('id="titleVersion">v168<')&&
  idx.includes('VERSION v168'));
T('v133 cache',sw.includes("var CACHE='jack-in-v168'"));
T('devtools precached',sw.includes("'js/devtools.js'"));
T('devtools v133 and loads after freed',
  idx.indexOf('js/freed.js?v=168')>=0&&
  idx.indexOf('js/freed.js?v=168')<idx.indexOf('js/devtools.js?v=168'));
T('changed boards v133',['game','main','board2','board2-illusion','board3',
  'save','capabilities','characters','story']
  .every(f=>idx.includes('js/'+f+'.js?v=168')));
T('phone buttons 46px, never under 44',/\.dev-btn\{min-height:46px/.test(css)&&
  /max-height:480px\)\{\.dev-btn\{min-height:44px/.test(css)&&
  /\.dev-fab\{[^}]*min-height:44px/.test(css));
T('grouped wrapping sheet, one scroller',css.includes('.dev-group{')&&
  /\.dev-row\{display:flex;flex-wrap:wrap/.test(css)&&
  /\.dev-body\{overflow:auto/.test(css)&&
  /\.dev-overlay\{position:fixed;inset:0/.test(css));
T('portrait and short-landscape rules',
  /orientation:portrait\)\{\.dev-btn\{flex:1 1 42%\}/.test(css)&&
  css.includes('@media (max-height:480px)')&&css.includes('safe-area-inset'));
T('devtools talks to no backend at all',
  !/fetch\(|XMLHttpRequest|firebase|XtrixFreed\.api|api\('/.test(devSrc));
T('no player list or account data in devtools',
  !/listSuggestions|adminStats|email|uid/.test(devSrc));
T('freed backend actions are exactly the known set',eq(
  [...new Set([...freedSrc.matchAll(/api\('([A-Za-z]+)'/g)].map(m=>m[1]))].sort(),
  ['adminStats','claimFreed','listEarlyAccess','listSuggestions',
   'reviewEarlyAccess','reviewSuggestion','setFreedName','submitSuggestion','syncSave']));
T('backend knows nothing about devtools',
  !/XtrixDevTest|devtools/.test(read('backend/functions/index.js')+read('backend/functions/lib.js')));
T('admin is set from the server profile only',
  (freedSrc.match(/state\.isAdmin=/g)||[]).length===2&&
  freedSrc.includes("if(typeof d.isAdmin==='boolean')state.isAdmin=d.isAdmin")&&
  freedSrc.includes('state.isAdmin=false'));
T('cloud sync guard comes before the user check',
  freedSrc.indexOf('XtrixDevTest.active())return Promise.resolve(null)')<
  freedSrc.indexOf('if(!state.user||!window.JackSave)'));

/* ================= guest / non-admin: nothing mounts, everything refuses ================= */
let g=make({admin:false});
let D=g.sb.XtrixDevTest,B1=g.sb.XtrixDevBoard1,B2=g.sb.XtrixBoard2,B3=g.sb.XtrixBoard3;
T('non-admin: no mount, no overlay, no DEV button',
  g.sb.XtrixDevTools.mount()===false&&g.sb.XtrixDevTools.open()===false&&
  !g.dev()&&!g.id('xtrixDevFab')&&g.id('freedDevTools').children.length===0);
T('non-admin: test state API refused',
  D.activate()===false&&D.setPreset('fresh')===false&&D.setCaps('both')===false&&
  (D.setRunner('runnerF'),D.runnerId()===null)&&
  (D.setTraceValue(100),D.traceValue()===null)&&
  !D.toggle('invulnerable')&&!D.toggle('frozen')&&
  (D.noteBoardDone(1,{}),D.boardDone(1)===null)&&!D.active());
T('non-admin: Board 1 API refused',
  B1.openFloor(1)===false&&B1.ride('elevator')===false&&B1.ride('caught')===false&&
  B1.ride('escape')===false&&B1.ride('freed')===false&&B1.setTrace(50)===false&&
  B1.refillDecoys()===false&&B1.current()===null&&B1.close()===false&&
  !g.id('overlay')._cls.has('open'));
T('non-admin: Board 2 API refused',
  B2.devOpen('hub')===false&&B2.devOpen('files')===false&&B2.devIllusion()===false&&
  B2.devCapability('choice',null)===false&&B2.devCapability('teach',null)===false);
T('non-admin: Board 3 API refused',
  B3.devOpenFloor(1)===false&&B3.devSwitchboard(1)===false&&
  B3.devSetTrace(10)===false&&B3.devRefill()===false);
{ /* a normal Board 3 floor, then ask the dev API about it */
  B3.open();click(g.btn(g.box3(),'FLOOR 1 — HOTEL'));
  T('non-admin: Board 3 devCurrent refused too',B3.devCurrent()===null);
  B3.close();
}
{ /* injected storage, so a failure here cannot hide in the real one */
  const s={m:{'jackin-save-v1':'REAL'},getItem(k){return k in this.m?this.m[k]:null},
    setItem(k,v){this.m[k]=String(v)},removeItem(k){delete this.m[k]}};
  T('non-admin: backup/reset/restore refused',
    D.resetOne('save',s)===false&&s.m['jackin-save-v1']==='REAL'&&
    !('xtrix-dev-backup-v1' in s.m)&&!D.restoreBackup(s));
}
T('non-admin: test mode never came on, save untouched',
  !D.active()&&g.unchanged()&&g.flags.saveEvents===0);
{ const h=make({admin:false});h.flags.freed=true;h.flags.devMode=true;
  T('a Freed developer who is not admin gets none of this either',
    h.sb.XtrixDevTools.mount()===false&&!h.id('xtrixDevFab')&&
    h.sb.XtrixDevBoard1.openFloor(4)===false&&
    h.sb.XtrixBoard2.devOpen('hub')===false&&
    h.sb.XtrixBoard3.devOpenFloor(4)===false&&
    !h.sb.XtrixDevTest.active()&&h.unchanged()); }

/* ---- the real freed.js: guest, then a server profile decides ---- */
for(const admin of [false,true]){
  const f=make({realFreed:true,admin});
  await flush();
  T('real freed.js guest: no admin, no DEV ('+admin+')',
    !f.sb.XtrixFreed.isAdmin()&&!f.id('xtrixDevFab')&&!f.id('freedDevTools'));
  f.flags.authCb({uid:'test-uid',getIdToken:async()=>'test-token'});
  await flush();
  if(!admin){
    T('server says not admin: no slot, no DEV, no test mode',
      !f.sb.XtrixFreed.isAdmin()&&!f.id('freedDevTools')&&!f.id('xtrixDevFab')&&
      f.sb.XtrixDevTest.activate()===false);
    continue;
  }
  T('server says admin: slot, section and DEV button mount',
    f.sb.XtrixFreed.isAdmin()&&!!f.id('freedDevTools')&&
    deep(f.id('freedDevTools')).includes('DEVELOPER')&&
    !!f.exact(f.id('freedDevTools'),'OPEN DEVELOPER OPTIONS')&&
    !!f.id('xtrixDevFab')&&!f.id('xtrixDevFab')._cls.has('hidden'));
  T('admin panel keeps counts and review, counts only',
    !!f.id('freedAdminStats')&&deep(f.id('freedAdminStats')).includes('Aggregate counts only'));
  /* cloud guards, with a signed-in user and a counting backend */
  f.sb.XtrixDevTest.setPreset('board3');
  const sent=f.flags.fetch.length;
  T('test mode: cloud sync sends nothing',
    (await f.sb.XtrixFreed.syncSave())===null&&f.flags.fetch.length===sent);
  const note=await f.sb.XtrixFreed.onWin({startFloor:1,visited:[1,2,3,4]});
  T('test mode: a win claims nothing and sends nothing',
    /test dive/i.test(note)&&f.flags.fetch.length===sent&&
    !f.flags.fetch.includes('claimFreed'));
  f.sb.XtrixDevTest.deactivate();
  await f.sb.XtrixFreed.syncSave();
  T('test mode off: cloud sync is real again',
    f.flags.fetch.slice(sent).includes('syncSave'));
  T('real freed.js run left the local save byte-identical',f.unchanged());
}
{ /* real per-board Freed: eligible on Board 1, asked from Board 3 */
  const f=make({realFreed:true,admin:true,profileFreed:true,store:{'xtrix-freed-mode-v2':'on'}});
  await flush();
  f.flags.authCb({uid:'test-uid',getIdToken:async()=>'test-token'});
  await flush();
  T('server Freed admin is in developer mode on Board 1',
    f.sb.XtrixFreed.isAdmin()&&f.sb.XtrixFreed.developerMode()===true);
  f.sb.XtrixBoard3.devOpenFloor(1);f.sb.XtrixDevTools.open();
  T('Freed terminal still offered when DEV is opened from Board 3',
    !!f.exact(f.dev(),'FREED ELEVATOR TERMINAL')&&
    !f.exact(f.dev(),'FREED ELEVATOR TERMINAL').disabled); }

/* ================= admin UI: every group and button ================= */
g=make({admin:true});D=g.sb.XtrixDevTest;B1=g.sb.XtrixDevBoard1;
B2=g.sb.XtrixBoard2;B3=g.sb.XtrixBoard3;
T('admin mount: section slot + DEV button',
  g.sb.XtrixDevTools.mount()===true&&
  !!g.exact(g.id('freedDevTools'),'OPEN DEVELOPER OPTIONS')&&
  g.id('xtrixDevFab')._text==='DEV');
click(g.exact(g.id('freedDevTools'),'OPEN DEVELOPER OPTIONS'));await flush();
T('overlay opens, test mode still off until a jump',
  !!g.dev()&&!g.dev()._cls.has('hidden')&&!D.active()&&
  deep(g.dev()).includes('TEST MODE OFF'));
T('overlay groups',eq(all(g.dev()).filter(e=>e.tagName==='H3').map(e=>e._text),
  ['BOARD 1 — MERIDIAN','BOARD 2 — THE CHAIR','BOARD 3 — THE SWITCHBOARD','FIGHTING TEST','BOARD 4 — WRITE ACCESS','BOARD 5 — RETURN TO PG','SCENES',
   'CAPABILITY STATES','TEST PROGRESSION (SESSION ONLY)','TEST CAPABILITIES',
   'RUNNER · TRACE · PROTECTION','DIAGNOSTICS','REAL LOCAL SAVE — BACKUP / RESET']));
{ const labels=all(g.dev()).filter(e=>e.tagName==='BUTTON').map(e=>e._text);
  const want=['FLOOR 14 · OFFICE','FLOOR 9 · SECURITY','FLOOR 5 · SERVERS','FLOOR 1 · LOBBY',
    'CHAIR HUB','FILES','TERMINAL','CODE','CAPABILITY',
    'FLOOR 1','FLOOR 2','FLOOR 3','FLOOR 4',
    'SWITCHBOARD 1','SWITCHBOARD 2','SWITCHBOARD 3','SWITCHBOARD 4',
    'TEST FIGHT — TRAINING SIM',
    'BOARD 2 ILLUSION','COMIC INTRO','ACT 1 → 2 PANEL','ACT 2 → 3 PANEL',
    'ELEVATOR RIDE','CAUGHT RIDE','ESCAPE PHONE RIDE','FREED TERMINAL — NOT ELIGIBLE',
    'TEACHING','CHOICE','BOARD 3 CLAIM','TRY THROW+','TRY POINT-BLANK',
    'UPLOAD THROW+','UPLOAD POINT-BLANK',
    'FRESH PLAYER','BOARD 1 CLEARED','FIRST CHAIR LESSON DONE','BOARD 3 CLEARED',
    'NONE','THROW+','POINT-BLANK','BOTH',
    'MALE RUNNER','FEMALE RUNNER','TRACE LOW 10','TRACE HIGH 80','TRACE HUNTED 100',
    'REFILL DECOYS','AGENTS CANNOT TOUCH ME','FREEZE PEOPLE / AGENT','TEST MODE OFF',
    'REFRESH','RESTORE BACKUP','RELOAD GAME','CLOSE'];
  T('every developer button is there',want.every(w=>labels.includes(w)));
  T('one reset button per real piece',
    labels.filter(l=>l.startsWith('RESET ')).length===D.RESETS.length&&
    D.RESETS.every(r=>labels.includes('RESET '+r.label)));
  T('Freed terminal button disabled when not eligible',
    g.exact(g.dev(),'FREED TERMINAL — NOT ELIGIBLE').disabled&&
    click(g.exact(g.dev(),'FREED TERMINAL — NOT ELIGIBLE'))===false&&g.flags.terminal===0);
}
{ const diag=all(g.dev()).find(e=>e._cls.has('dev-diag'))._text;
  T('diagnostics: version, board, screen, DPR, orientation, SW, cache',
    diag.includes('Version v161')&&diag.includes('Board 1')&&
    diag.includes('Screen 900×400')&&diag.includes('DPR 2')&&
    diag.includes('landscape')&&diag.includes('controlling this page')&&
    diag.includes('Cache: jack-in-v168'));
  T('diagnostics: real flags, FASTER RUN Chair after Board 3',
    diag.includes('Board 1 not complete')&&diag.includes('Chair done: files')&&
    diag.includes('THROW+')&&diag.includes('FASTER RUN Chair after Board 3')&&
    diag.includes('Illusion seen')&&diag.includes('Board 3 lines: [1]'));
  g.sb.innerWidth=400;g.sb.innerHeight=900;
  click(g.exact(g.dev(),'REFRESH'));await flush();
  T('diagnostics: portrait read live',
    all(g.dev()).find(e=>e._cls.has('dev-diag'))._text.includes('portrait'));
  g.sb.innerWidth=900;g.sb.innerHeight=400;
}
/* scene buttons that are not boards */
click(g.exact(g.dev(),'COMIC INTRO'));
T('comic intro button plays it, test mode on',g.flags.comic===1&&D.active()&&
  g.id('xtrixDevFab')._text==='DEV · TEST');
g.sb.XtrixDevTools.open();click(g.exact(g.dev(),'ACT 1 → 2 PANEL'));
{ const panel=all(g.body).find(e=>e._cls.has('xtrix-story'));
  T('act 1 to 2 panel, real count shown',!!panel&&
    deep(panel).includes('ACT 1 COMPLETE')&&deep(panel).includes('PEOPLE FREED: 2'));
  click(panel.querySelector('.xtrix-story-btn'));
  T('panel continues and leaves nothing behind',
    !all(g.body).some(e=>e._cls.has('xtrix-story'))); }
g.sb.XtrixDevTools.open();click(g.exact(g.dev(),'ACT 2 → 3 PANEL'));
{ const panel=all(g.body).find(e=>e._cls.has('xtrix-story'));
  T('act 2 to 3 panel',!!panel&&deep(panel).includes('ACT 2 COMPLETE'));
  click(panel.querySelector('.xtrix-story-btn')); }
T('scenes wrote nothing real',g.unchanged()&&g.flags.saveEvents===0);

/* ================= Board 1: real floors, rides, protection ================= */
g=make({admin:true});D=g.sb.XtrixDevTest;B1=g.sb.XtrixDevBoard1;
B2=g.sb.XtrixBoard2;B3=g.sb.XtrixBoard3;
T('Board 1 invalid jumps refused',
  B1.openFloor(0)===false&&B1.openFloor(5)===false&&B1.openFloor('2')===false&&
  B1.openFloor(2.5)===false&&B1.ride('nope')===false);
D.setPreset('fresh');D.setTraceValue(80);
for(const [n,tag] of [[1,'L1 · OFFICE'],[2,'L2 · SECURITY'],[3,'L3 · SERVERS'],[4,'L4 · LOBBY']]){
  const ok=B1.openFloor(n),c=B1.current();
  T('Board 1 floor '+n+' jump: trace applied, full decoys, in gameplay',
    ok&&c.running&&c.floor===n&&c.trace===80&&c.decoys===2&&
    g.id('hudLevel')._text===tag&&g.id('overlay')._cls.has('open')&&
    !g.id('phaseIn')._cls.has('hidden')&&g.id('tracePct')._text==='80%');
  g.step(4);
  T('Board 1 floor '+n+' actually runs and renders',
    g.sb.gameRunning&&g.sb.LV.id===n&&g.sb.workers.length===10&&!!g.sb.P&&!!g.sb.A);
}
T('fresh preset did not stop a lobby jump, real save untouched',
  g.unchanged()&&g.flags.saveEvents===0);
B1.openFloor(1);
T('setTrace low/high/hunted, clamped, HUD painted',
  B1.setTrace(10)&&B1.current().trace===10&&!g.sb.hunted&&
  B1.setTrace(80)&&B1.current().trace===80&&
  B1.setTrace(100)&&g.sb.hunted&&g.id('tracePct')._text.includes('⚠')&&
  B1.setTrace(999)&&B1.current().trace===100&&
  B1.setTrace(-5)&&B1.current().trace===0&&B1.setTrace('x')===false);
g.sb.throwsLeft=0;
T('refill decoys on a live floor',B1.refillDecoys()&&B1.current().decoys===2);
T('current reports the live floor',eq(Object.keys(B1.current()).sort(),
  ['decoys','floor','running','trace']));
/* frozen: people, Agent and Trace hold; the player still can walk */
B1.openFloor(1);B1.setTrace(40);D.toggle('frozen');
{ const xs=g.sb.workers.map(w=>w.x),ax=g.sb.A.x;g.step(30);
  T('Board 1 frozen: people, Agent and Trace hold still',
    eq(g.sb.workers.map(w=>w.x),xs)&&g.sb.A.x===ax&&g.sb.trace===40);
  D.toggle('frozen'); }
/* protection, with the unprotected capture as the control */
B1.openFloor(1);
Object.assign(g.sb.A,{x:g.sb.P.x,transformed:true,state:'chase'});
g.step(3);
T('control: an Agent on you catches you',g.sb.dead||g.sb.caughtT>=0);
B1.openFloor(1);D.toggle('invulnerable');
Object.assign(g.sb.A,{x:g.sb.P.x,transformed:true,state:'chase'});
g.step(30);
T('agents cannot touch you',!g.sb.dead&&g.sb.caughtT<0&&g.sb.gameRunning);
D.toggle('invulnerable');
/* capability preset is the whole THROW truth, Freed admin included */
g.flags.freed=true;g.flags.devMode=true;
for(const [cap,label,up,pb] of [['none','THROW',false,false],
    ['throwPlus','THROW+',true,false],['pointBlank','THROW',false,true],
    ['both','THROW+',true,true]]){
  D.setCaps(cap);B1.openFloor(1);
  const s=g.sb.engineState();
  T('preset '+cap+': button and engine agree, no Freed leak',
    g.id('tT')._text===label&&s.upgraded===up&&s.pointBlank===pb);
}
g.flags.freed=false;g.flags.devMode=false;D.setCaps('none');
/* rides, ridden to the end on the real clock */
D.setTraceValue(80);B1.openFloor(1);
T('elevator ride starts',B1.ride('elevator')===true&&g.sb.transition.kind==='elevator'&&
  !g.sb.transition.devRide);
g.step(70);
T('elevator ride: Office to Security, Trace breather, no terminal, no unlock',
  !g.sb.transition&&g.sb.LV.id===2&&g.sb.trace>=65&&g.sb.trace<70&&
  g.flags.terminal===0&&eq(g.sb.JackSave.data().unlocked,[1])&&g.unchanged());
D.setTraceValue(10);B1.openFloor(2);B1.ride('caught');g.step(30);
T('caught ride: back one floor at Trace 85',
  !g.sb.transition&&g.sb.LV.id===1&&g.sb.trace>=85&&g.sb.trace<90&&g.unchanged());
D.setTraceValue(80);B1.openFloor(2);B1.ride('escape');g.step(30);
T('escape phone ride: back one floor, Trace capped 60',
  !g.sb.transition&&g.sb.LV.id===1&&g.sb.trace>=60&&g.sb.trace<65&&g.unchanged());
B1.openFloor(4);
T('a car from the lobby finds a floor with an elevator',
  B1.ride('elevator')===true&&g.sb.LV.id===1&&g.sb.transition.toId===2);
g.step(70);
/* the Freed terminal is never faked */
g.flags.devMode=false;g.flags.freed=true;
T('Freed but developer mode off: terminal ride refused',
  B1.ride('freed')===false&&g.flags.terminal===0);
g.flags.freed=false;
T('admin but not Freed: terminal ride refused',
  B1.ride('freed')===false&&g.flags.terminal===0);
g.flags.freed=true;g.flags.devMode=true;
B1.openFloor(1);B1.ride('elevator');
T('normal car stays normal for a Freed developer',!g.sb.transition.devRide);
g.step(70);
T('normal car opened no terminal',g.flags.terminal===0&&g.sb.LV.id===2);
B1.openFloor(1);
T('terminal ride allowed only in real developer mode',
  B1.ride('freed')===true&&g.sb.transition.devRide===true);
g.step(20);
T('terminal wakes in the car with the real context',
  g.flags.terminal===1&&g.flags.terminalCtx.floorId===1&&
  g.flags.terminalCtx.floorName==='OFFICE');
g.flags.terminalResume();g.step(40);
T('skip/submit ends the terminal ride on the next floor',
  !g.sb.transition&&g.sb.LV.id===2&&g.unchanged());
g.flags.freed=false;g.flags.devMode=false;
/* a whole test dive finished: unscored, unclaimed, uncounted */
D.setTraceValue(null);B1.openFloor(4);
g.sb.runInfo={startId:1,visited:[1,2,3,4]};g.sb.P.x=g.sb.LV.finalPhoneX;g.step(2);
T('test dive out: developer text, Act 2 offered, nothing minted',
  !g.sb.gameRunning&&g.id('endStatus')._text==='OUT'&&
  g.id('endText')._text.includes('Developer dive')&&
  !g.id('act2Btn')._cls.has('hidden')&&g.flags.onWin===0&&
  g.sb.XtrixStory.freedCount()===2&&eq(g.sb.JackSave.data().boards,{})&&
  eq(g.sb.JackSave.data().best,{})&&g.unchanged()&&g.flags.saveEvents===0);
T('setTrace/refill refuse with no floor running',
  B1.setTrace(10)===false&&B1.refillDecoys()===false);
T('Board 1 close leaves no live floor',
  B1.close()===true&&!g.id('overlay')._cls.has('open')&&!g.sb.gameRunning);

/* ================= Board 2: hub, lessons, Capability, illusion ================= */
g=make({admin:true});D=g.sb.XtrixDevTest;B1=g.sb.XtrixDevBoard1;
B2=g.sb.XtrixBoard2;B3=g.sb.XtrixBoard3;
T('Board 2 invalid jumps refused',B2.devOpen('nope')===false&&
  B2.devCapability('nope')===false&&B2.devCapability('try','faster-run')===false&&
  B2.devCapability('unlock','nope')===false);
D.setPreset('fresh');
T('fresh preset: Chair reads test memory, not the real files lesson',
  B2.load().done.length===0);
T('chair hub jump bypasses the Act gate, nothing locked',
  B2.devOpen('hub')===true&&g.sb.XTRIX_BOARD===2&&
  deep(g.box2()).includes('THE CHAIR')&&
  all(g.box2()).filter(e=>e._cls.has('b2-program')).length===4&&
  all(g.box2()).filter(e=>e._cls.has('b2-program')).every(e=>!e.disabled));
for(const id of ['files','terminal','code','build'])
  T('Board 2 '+id+' jump',B2.devOpen(id)===true&&B2._state().session.id===id);
D.setVisit({choice:'terminal'});B2.start('files');
T('visit lock never blocks a developer',
  B2._state().session.id==='files'&&D.visit().choice==='files');
D.setVisit({choice:'code'});B2.devOpen('hub');
T('hub shows no visit lock in test mode',
  all(g.box2()).filter(e=>e._cls.has('b2-program')).every(e=>!e.disabled)&&
  !deep(g.box2()).includes('LOCKED THIS VISIT'));
B2.save({v:1,done:['code']});
T('Chair save lands in test memory only',
  eq(D.chairDone(),['code'])&&g.unchanged());
{ const ext={v:null,getItem(){return this.v},setItem(k,v){this.v=v}};
  B2.save({v:1,done:['terminal']},ext);
  T('explicit storage still works normally (unit tests)',
    JSON.parse(ext.v).done[0]==='terminal'&&B2.load(ext).done[0]==='terminal'); }
/* a whole lesson, answered on the real buttons */
D.setPreset('fresh');B2.devOpen('files');
for(const st of B2.LEVELS[0].steps){
  click(g.exact(g.box2(),st.answer));
  click(all(g.box2()).find(e=>e.tagName==='BUTTON'&&
    /CONTINUE|BACK TO THE CHAIR/.test(e._text)));}
T('lesson completion is test-only',eq(D.chairDone(),['files'])&&
  g.unchanged()&&g.flags.saveEvents===0);
/* Capability states, each seeded so the room and the check agree */
T('teaching state',B2.devCapability('teach',null)&&
  B2._state().session.capPhase==='teach'&&B2._state().session.capIntro===null&&
  deep(g.box2()).includes('FASTER RUN')&&
  deep(g.box2()).includes('AFTER BOARD 3'));
D.setChairDone(['files','terminal','code']);
T('choice state',B2.devCapability('choice',null)===true&&
  B2._state().session.capPhase==='choice'&&
  deep(g.box2()).includes('One capability. You choose.')&&
  D.boardDone(1)===true&&eq(D.capability().claimed,{}));
click(all(g.box2()).find(e=>e._cls.has('cap-ability-pointBlank')));
T('choice confirm phase',B2._state().session.capPhase==='confirm');
click(g.btn(g.box2(),'CONFIRM — POINT-BLANK'));
T('choice grants in test memory only',
  B2._state().session.capPhase==='try'&&D.capability().pointBlank&&
  !D.capability().throwPlus&&D.capability().claimed[1]==='pointBlank'&&
  g.unchanged());
T('Board 2 completion from the Chair is test-only',
  D.boardDone(2)===true&&eq(g.sb.JackSave.data().boards,{})&&g.unchanged());
T('Board 3 claim state',B2.devCapability('claim','pointBlank')===true&&
  B2._state().session.capPhase==='claim'&&
  B2._state().session.capPick==='pointBlank'&&
  deep(g.box2()).includes('Board 3 is done')&&D.boardDone(3)===true);
click(g.btn(g.box2(),'TAKE POINT-BLANK'));
click(g.btn(g.box2(),'CONFIRM — POINT-BLANK'));
T('claim grants the other one, test only',
  B2._state().session.capPhase==='try'&&D.capability().throwPlus&&
  D.capability().pointBlank&&D.capability().claimed[3]==='pointBlank'&&
  g.unchanged());
for(const id of ['throwPlus','pointBlank']){
  T('try '+id,B2.devCapability('try',id)&&B2._state().session.capPhase==='try'&&
    B2._state().session.capPick===id);
  T('upload '+id,B2.devCapability('unlock',id)&&
    B2._state().session.capPhase==='unlock'&&
    B2._state().session.capThrow.phase===(id==='throwPlus'?'trapped':'passby'));
}
T('upload says whose it is',deep(g.box2()).includes('POINT-BLANK — YOURS'));
T('every Capability state left the real save byte-identical',
  g.unchanged()&&g.flags.saveEvents===0);
/* the real illusion, completed through the Operator card. Only its
   clock is nudged to the trigger; the scene, freeze, code and card
   are the game's own (the illusion suite owns the 12 seconds). */
function completeIllusion(h,handle){
  if(!handle)return null;
  handle.state.t=h.sb.XtrixBoard2Illusion.TRIGGER-0.01;
  let card=null;
  for(let i=0;i<900&&!card;i++){h.step(1);
    card=all(h.box2()).find(e=>e._cls.has('b2-ill-operator'))}
  if(!card)return null;
  for(let i=0;i<20;i++){
    const b=all(card).find(e=>e.tagName==='BUTTON');
    if(!b||!card.parentNode)break;click(b)}
  return handle;
}
const playIllusion=h=>h.sb.XtrixBoard2.devIllusion()?
  completeIllusion(h,h.sb.XtrixBoard2Illusion._active()):null;
{ const h=playIllusion(g);
  T('illusion replay with the flag set completes into the Chair',
    !!h&&h.state.phase==='done'&&deep(g.box2()).includes('THE CHAIR'));
  T('illusion replay leaves the real seen flag exactly alone',
    g.store['xtrix-board2-illusion-v1']==='1'&&g.unchanged()); }
{ const u=make({admin:true,store:{'xtrix-board2-illusion-v1':null}});
  const h=playIllusion(u);
  T('illusion replay never writes a missing flag either',
    !!h&&!('xtrix-board2-illusion-v1' in u.store)&&u.unchanged());
  u.sb.XtrixDevTest.setPreset('board1');
  u.sb.XtrixBoard2.close();u.sb.XtrixBoard2.open();
  const first=completeIllusion(u,u.sb.XtrixBoard2Illusion._active());
  T('test-mode first entry completed also preserves the flag',
    !!first&&first.state.phase==='done'&&
    !('xtrix-board2-illusion-v1' in u.store)&&u.unchanged());
  u.sb.XtrixBoard2.close(); }

/* ================= Board 3: floors, switchboards, completion ================= */
g=make({admin:true});D=g.sb.XtrixDevTest;B1=g.sb.XtrixDevBoard1;
B2=g.sb.XtrixBoard2;B3=g.sb.XtrixBoard3;
T('Board 3 invalid jumps refused',B3.devOpenFloor(0)===false&&
  B3.devOpenFloor(9)===false&&B3.devSwitchboard(9)===false);
D.setPreset('fresh');D.setTraceValue(80);
T('fresh preset: Board 3 really is locked in normal terms',!B3.unlocked());
for(const n of [1,2,3,4]){
  T('Board 3 floor '+n+' jump, line order bypassed, trace and decoys',
    B3.devOpenFloor(n)===true&&B3.devCurrent().mode==='run'&&
    B3.devCurrent().floor===n&&B3.devCurrent().trace===80&&
    B3.devCurrent().decoys===2&&g.sb.XTRIX_BOARD===3);
  g.step(4);
  T('Board 3 floor '+n+' runs',!!B3._run()&&B3._run().floor.id===n);
}
let r=B3._run();r.decoys=0;
T('Board 3 refill and trace, clamped, hunted follows',
  B3.devRefill()&&r.decoys===2&&B3.devSetTrace(100)&&r.hunted&&
  B3.devSetTrace(10)&&!r.hunted&&B3.devSetTrace(999)&&r.trace===100&&
  B3.devSetTrace('x')===false);
B3.devSetTrace(10);D.toggle('frozen');
{ const xs=r.npcs.map(n=>n.x),ax=r.agent.x,tr=r.trace;g.step(20);
  T('Board 3 frozen: people, Agent and Trace hold',
    eq(r.npcs.map(n=>n.x),xs)&&r.agent.x===ax&&r.trace===tr);
  D.toggle('frozen'); }
D.toggle('invulnerable');
r.agent.x=r.x;r.agent.transformed=true;r.agent.state='chase';g.step(20);
T('Board 3 agents cannot touch you',r.caughtT<0&&!!B3._run());
D.toggle('invulnerable');
for(const n of [1,2,3,4])
  T('switchboard '+n+' jump with the test Trace',
    B3.devSwitchboard(n)===true&&B3.devCurrent().mode==='switchboard'&&
    B3.devCurrent().floor===n&&B3.devCurrent().trace===80&&!B3._run());
/* patch switchboard 2 on the real jacks, out of line order */
D.setPreset('fresh');D.setTraceValue(80);B3.devSwitchboard(2);
for(let i=0;i<20&&B3._state()&&B3._state().calls&&
    B3._state().idx<B3._state().floor.need;i++){
  const dest=B3._state().calls[B3._state().idx][1];
  click(all(g.box3()).find(e=>e._cls.has('b3-jack')&&e._html.includes('>'+dest+'<')));}
T('switchboard patched: run back, breather, lines in test memory only',
  !!B3._run()&&B3._run().patched&&B3._run().trace===65&&
  eq(D.lines(),[2])&&g.unchanged());
D.setTraceValue(null);B3.devOpenFloor(4);r=B3._run();
r.patched=true;r.rings=true;r.x=r.phoneX;g.step(1);
T('Board 3 completion is test-only',D.boardDone(3)===true&&
  B3.devCurrent().mode==='done'&&eq(g.sb.JackSave.data().boards,{})&&
  g.sb.XtrixStory.freedCount()===2&&g.unchanged()&&g.flags.saveEvents===0);
T('trace/refill refuse with no run up',
  B3.devSetTrace(10)===false&&B3.devRefill()===false);
click(g.btn(g.box3(),'RETURN TO THE CHAIR'));
T('test return to the Chair, no gate and no illusion',
  !g.box2()._cls.has('hidden')&&deep(g.box2()).includes('THE CHAIR')&&g.unchanged());
/* normal play still writes the real thing */
{ const n=make({admin:true});
  n.sb.XtrixBoard2.save({v:1,done:['code']});
  T('normal Chair save is real',
    JSON.parse(n.store['xtrix-board2-v1']).done[0]==='code');
  n.store['xtrix-board2-v1']=JSON.stringify({v:1,done:['build']});
  n.sb.XtrixBoard3.open();
  T('normal Board 3 hub still enforces line order',
    all(n.box3()).some(e=>e.tagName==='BUTTON'&&e.disabled));
  n.sb.JackSave.completeBoard(1);
  T('normal board completion is real and syncs',
    JSON.parse(n.store['jackin-save-v1']).boards[1]===true&&n.flags.saveEvents>0); }

/* ================= presets, capabilities, Runner, Trace, save guards ================= */
g=make({admin:true});D=g.sb.XtrixDevTest;B1=g.sb.XtrixDevBoard1;
B2=g.sb.XtrixBoard2;B3=g.sb.XtrixBoard3;
g.sb.XtrixDevTools.mount();g.sb.XtrixDevTools.open();
const devBtn=t=>g.exact(g.dev(),t);
for(const [label,boards,chair,lines] of [
    ['FRESH PLAYER',{},[],[]],
    ['BOARD 1 CLEARED',{1:true},[],[]],
    ['FIRST CHAIR LESSON DONE',{1:true},['files'],[]],
    ['BOARD 3 CLEARED',{1:true,3:true},['files'],[1,2,3,4]]]){
  click(devBtn(label));
  T('preset '+label+' through the button',
    eq(D.state().boards,boards)&&eq(D.chairDone(),chair)&&eq(D.lines(),lines)&&
    eq(B2.load().done,chair)&&
    [1,2,3].every(n=>g.sb.JackSave.boardDone(n)===!!boards[n])&&g.unchanged());
}
T('invalid preset and capability refused',
  D.setPreset('everything')===false&&D.setCaps('faster-run')===false);
D.setPreset('lesson');
T('lesson preset unlocks Board 3 in test terms',B3.unlocked()===true);
D.setPreset('fresh');
T('fresh preset locks it again',B3.unlocked()===false&&
  g.sb.JackSave.isUnlocked(4)===true); /* dev floors stay reachable */
for(const [label,tp,pb,claimed] of [
    ['NONE',false,false,{1:null,3:null}],
    ['THROW+',true,false,{1:'throwPlus',3:null}],
    ['POINT-BLANK',false,true,{1:'pointBlank',3:null}],
    ['BOTH',true,true,{1:'throwPlus',3:'pointBlank'}]]){
  click(devBtn(label));
  const s=g.sb.XtrixCapabilities.status();
  T('test capabilities '+label,s.throwPlus===tp&&s.pointBlank===pb&&
    eq(s.claimed,claimed)&&g.sb.XtrixCapabilities.has('throwPlus')===tp&&
    g.unchanged());
}
T('FASTER RUN own state, decoy pool unchanged (v173)',
  eq(g.sb.XtrixCapabilities.POOL,['throwPlus','pointBlank'])&&
  g.sb.XtrixCapabilities.status().faster===false&&
  B2.CAP_LOCKED[0].name==='FASTER RUN'&&B2.CAP_LOCKED[0].locked===true);
{ const E=g.sb.XtrixRunner;
  const run=sprint=>{const s={world:4000,margin:28,floor:1,
      player:{x:200,dir:1,hidden:false,phase:0}};
    E.movePlayer(s,1,sprint,1);return s.player.x-200};
  T('base speeds without Faster Run: walk 182, sprint 296',
    run(false)===182&&run(true)===296&&E.RULES.agentChase===297); }
/* Runner, session only */
click(devBtn('FEMALE RUNNER'));
T('female Runner override, select card follows',
  g.sb.XtrixCharacters.runnerId()==='runnerF'&&
  g.sb.XtrixCharacters.runner().look.longHair===true&&
  all(g.id('runnerSelect')).some(e=>e._cls.has('sel')&&deep(e).includes('FEMALE'))&&
  g.unchanged());
B1.openFloor(1);
T('the floor plays the test Runner',g.sb.phoneCtx().runner==='runnerF');
g.sb.XtrixDevTools.open();click(devBtn('MALE RUNNER'));
T('male Runner override',g.sb.XtrixCharacters.runnerId()==='runnerM'&&g.unchanged());
click(devBtn('NONE'));
T('capability button repaints a live floor THROW label',
  g.sb.gameRunning&&g.id('tT')._text==='THROW'&&g.sb.engineState().upgraded===false);
/* Trace buttons on a live floor, then protection and refill */
click(devBtn('TRACE LOW 10'));
T('TRACE LOW button hits the live floor',B1.current().trace===10&&D.traceValue()===10);
click(devBtn('TRACE HIGH 80'));
T('TRACE HIGH button',B1.current().trace===80);
click(devBtn('TRACE HUNTED 100'));
T('TRACE HUNTED button',B1.current().trace===100&&g.sb.hunted);
g.sb.throwsLeft=0;click(devBtn('REFILL DECOYS'));
T('REFILL DECOYS button',B1.current().decoys===2);
click(devBtn('AGENTS CANNOT TOUCH ME'));click(devBtn('FREEZE PEOPLE / AGENT'));
T('protection buttons, status says so',D.invulnerable()&&D.frozen()&&
  deep(g.dev()).includes('AGENTS CANNOT TOUCH YOU'));
click(devBtn('AGENTS CANNOT TOUCH ME'));click(devBtn('FREEZE PEOPLE / AGENT'));
/* every real write the game can attempt, in test mode */
{ const data=JSON.stringify(g.sb.JackSave.data()),sent=g.flags.saveEvents;
  const win=g.sb.JackSave.recordWin(4,60,9999);
  g.sb.JackSave.completeBoard(1);g.sb.JackSave.completeBoard(3);
  g.sb.JackSave.unlock(4);
  const count=g.sb.XtrixStory.freePeople(5,3);
  T('recordWin/completeBoard/unlock/story all guarded',
    win.newBest===false&&win.unlockedNext===false&&count===2&&
    D.boardDone(1)===true&&D.boardDone(3)===true&&
    JSON.stringify(g.sb.JackSave.data())===data&&
    g.flags.saveEvents===sent&&g.unchanged()); }
D.setPreset('board1');D.setCaps('none');
T('capability choose in test mode mints nothing real',
  !!g.sb.XtrixCapabilities.choose('throwPlus')&&
  D.capability().throwPlus&&g.unchanged());
D.setPreset('board3');D.setCaps('throwPlus');
T('Board 3 claim in test mode mints nothing real',
  !!g.sb.XtrixCapabilities.claimBoard3()&&D.capability().pointBlank&&g.unchanged());
/* test mode off puts the real save and gates back */
g.sb.XtrixDevTools.open();click(devBtn('TEST MODE OFF'));
T('test mode off: real progression, caps and Runner return',
  !D.active()&&g.sb.JackSave.boardDone(1)===false&&
  eq(B2.load().done,['files'])&&g.sb.XtrixCapabilities.has('throwPlus')===true&&
  !g.sb.XtrixCapabilities.has('pointBlank')&&
  g.sb.XtrixCharacters.runnerId()==='runnerM'&&
  g.id('xtrixDevFab')._text==='DEV'&&g.unchanged());
T('a reload is a clean session (nothing was persisted)',
  (()=>{const n=make({admin:true,store:{...g.store}});
    return !n.sb.XtrixDevTest.active()&&n.unchanged()})());
/* title gates must tell the same story as the preset */
{ const h=make({admin:true,store:{
    'jackin-save-v1':JSON.stringify({v:1,unlocked:[1,2,3,4],
      best:{4:{time:90,score:100}},boards:{1:true,2:true,3:true},settings:{music:true}})}});
  h.sb.XtrixDevTest.setPreset('fresh');
  h.sb.refreshBoard2Gate();h.sb.refreshBoard3Gate();
  T('fresh preset: title Board 2/3 gates look fresh too',
    h.id('board2Btn')._cls.has('hidden')&&h.id('board3Btn')._cls.has('hidden')); }

/* ================= real local save: backup, individual resets, restore ================= */
g=make({admin:true,store:{'xtrix-cap-pointblank':'1'}});
D=g.sb.XtrixDevTest;
g.sb.XtrixDevTools.mount();g.sb.XtrixDevTools.open();
T('resets cover game progress only, never account or gate state',
  D.RESETS.every(r=>r.keys.every(k=>!/freed|auth|gate|profile|mode/.test(k)))&&
  eq(D.RESETS.map(r=>r.id),['save','chair','visit','caps','illusion','lines','story']));
g.flags.confirm=false;
click(g.exact(g.dev(),'RESET CHAIR PROGRESS'));
T('a declined reset changes nothing and backs up nothing',
  g.unchanged()&&!(D.BACKUP_KEY in g.store));
g.flags.confirm=true;
click(g.exact(g.dev(),'RESET CHAIR PROGRESS'));
T('confirmed reset: that piece only, backup first',
  !('xtrix-board2-v1' in g.store)&&g.store['jackin-save-v1']===g.before['jackin-save-v1']&&
  JSON.parse(g.store[D.BACKUP_KEY]).keys['xtrix-board2-v1']===g.before['xtrix-board2-v1']&&
  !!JSON.parse(g.store[D.BACKUP_KEY]).at);
click(g.exact(g.dev(),'RESTORE BACKUP'));
T('restore button puts it back byte for byte',
  g.store['xtrix-board2-v1']===g.before['xtrix-board2-v1']);
delete g.store[D.BACKUP_KEY];
for(const reset of D.RESETS){
  const h=make({admin:true,store:{'xtrix-cap-pointblank':'1'}});
  const ok=h.sb.XtrixDevTest.resetOne(reset.id,h.sb.localStorage);
  const backup=JSON.parse(h.store[h.sb.XtrixDevTest.BACKUP_KEY]);
  T('reset '+reset.id+': only its keys, all backed up',
    ok&&reset.keys.every(k=>!(k in h.store)&&backup.keys[k]===h.before[k])&&
    Object.keys(h.before).filter(k=>!reset.keys.includes(k))
      .every(k=>h.store[k]===h.before[k]));
  const n=h.sb.XtrixDevTest.restoreBackup(h.sb.localStorage);
  delete h.store[h.sb.XtrixDevTest.BACKUP_KEY];
  T('restore '+reset.id+' is exact',n===reset.keys.length&&h.unchanged());
}
{ const h=make({admin:true,store:{'xtrix-board2-illusion-v1':null}});
  h.sb.XtrixDevTest.resetOne('illusion',h.sb.localStorage);
  h.store['xtrix-board2-illusion-v1']='1';
  h.sb.XtrixDevTest.restoreBackup(h.sb.localStorage);
  T('restoring an absent piece removes it again',
    !('xtrix-board2-illusion-v1' in h.store));
  h.sb.XtrixDevTest.resetOne('chair',h.sb.localStorage);
  h.sb.XtrixDevTest.resetOne('lines',h.sb.localStorage);
  h.sb.XtrixDevTest.restoreBackup(h.sb.localStorage);
  T('two resets share one backup and both come back',
    h.store['xtrix-board2-v1']===h.before['xtrix-board2-v1']&&
    h.store['xtrix-board3-lines']===h.before['xtrix-board3-lines']);
  T('unknown reset refused, corrupt backup is empty not a crash',
    h.sb.XtrixDevTest.resetOne('everything',h.sb.localStorage)===false&&
    eq(h.sb.XtrixDevTest.readBackup({getItem:()=>'not json'}),{keys:{}}));
  h.sb.XtrixDevTools.mount();h.sb.XtrixDevTools.open();
  click(h.exact(h.dev(),'RELOAD GAME'));
  T('reload button reloads',h.flags.reloads===1); }

/* ================= UI jumps end to end, then the byte check ================= */
g=make({admin:true});D=g.sb.XtrixDevTest;B1=g.sb.XtrixDevBoard1;
B2=g.sb.XtrixBoard2;B3=g.sb.XtrixBoard3;
g.sb.XtrixDevTools.mount();
const jump=t=>{g.sb.XtrixDevTools.open();return click(g.exact(g.dev(),t))};
jump('FRESH PLAYER');
jump('FLOOR 5 · SERVERS');
T('UI jump Board 1 Servers, overlay closed behind it',
  B1.current().floor===3&&g.dev()._cls.has('hidden')&&g.sb.gameRunning);
jump('CHAIR HUB');
T('UI jump Chair closes Board 1 first',
  !g.sb.gameRunning&&!g.box2()._cls.has('hidden')&&g.sb.XTRIX_BOARD===2);
jump('SWITCHBOARD 4');
T('UI jump switchboard 4 closes the Chair first',
  B3.devCurrent().floor===4&&g.box2()._cls.has('hidden')&&g.sb.XTRIX_BOARD===3);
jump('FLOOR 2');g.sb.XtrixDevTools.open();
click(g.exact(g.dev(),'TRACE HUNTED 100'));
T('Trace button hits a live Board 3 floor too',
  B3.devCurrent().trace===100&&B3.devCurrent().hunted===true);
g.sb.XtrixDevTest.setTraceValue(null);
jump('CHOICE');
T('UI jump Capability choice',B2._state().session.capPhase==='choice'&&
  g.box3()._cls.has('hidden'));
jump('ELEVATOR RIDE');g.step(70);
T('UI elevator ride lands on Security',g.sb.LV.id===2&&!g.sb.transition);
jump('CAUGHT RIDE');g.step(30);
T('UI caught ride',g.sb.LV.id===1&&g.sb.trace>=85);
jump('ESCAPE PHONE RIDE');g.step(30);
T('UI escape ride from floor 1 stays sane',g.sb.LV.id===1&&!g.sb.transition);
g.flags.freed=true;g.flags.devMode=true;g.sb.XtrixDevTools.open();
T('eligible account: terminal button live and named plainly',
  !!g.exact(g.dev(),'FREED ELEVATOR TERMINAL')&&
  !g.exact(g.dev(),'FREED ELEVATOR TERMINAL').disabled);
click(g.exact(g.dev(),'FREED ELEVATOR TERMINAL'));g.step(20);
T('UI terminal ride opens the real terminal door',g.flags.terminal===1);
g.flags.terminalResume();g.step(40);
T('a full developer session left localStorage byte-identical',
  g.unchanged()&&g.flags.saveEvents===0&&g.flags.onWin===0);

console.log('devtools '+pass+'/'+(pass+fail.length));
fail.forEach(f=>console.log('FAIL',f));
process.exit(fail.length?1:0);
})().catch(e=>{console.log('devtools ERROR',e&&e.stack||e);process.exit(1)});
