/* v396 — UPDATE one-tap with visible progress + Lock #6 takeover
   root-cause fix. D.L. directed: he clicked UPDATE 7 times with
   no effect; a reproduced tap on v394 with v395 live reloaded to
   the splash and landed back on v394, prompt still showing.
   Root cause: SW network-first fetch used the default HTTP cache
   mode; Pages serves js with max-age=600 under a fixed ?v= query,
   so the update reload was answered the OLD version.js from HTTP
   cache. Fix: SW code/pages fetch uses cache:'no-store', and the
   banner is one-tap with staged progress + failure retry
   (replacing the v383 two-tap arm, D.L. explicit demand). */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const U=require(__dirname+'/../js/update.js');
const src=fs.readFileSync(__dirname+'/../js/update.js','utf8');
const swsrc=fs.readFileSync(__dirname+'/../sw.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
const lock=fs.readFileSync(__dirname+'/../docs/LOCK_LIST.md','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};

/* version + docs */
ok(ver.includes("XTRIX_VERSION='v396'"),'version v396');
ok(lock.includes('One-tap update (v396'),'Lock #6 doc carries one-tap');
ok(!lock.includes('tapping again forces'),'Lock #6 doc: two-tap arm gone');

/* one tap always applies — no arm, no wait, anywhere */
ok(U.decideTap({activeBoard:true})==='apply','mid-board tap applies');
ok(U.decideTap({activeBoard:true,forceArmed:true})==='apply','no arm state');
ok(U.decideTap({activeBoard:true,forceArmed:false})==='apply','first tap applies');
ok(U.decideTap({activeBoard:false})==='apply','title tap applies');
ok(U.decideTap({})==='apply','bare tap applies');

/* automatic behavior unchanged (Lock #6 core) */
const D=o=>U.decide(Object.assign({current:'v395',guard:null,
  phase:'entry',safe:false,returnedToTitle:false},o));
ok(D({live:'v396'})==='apply','entry newer -> auto apply');
ok(D({live:'v396',phase:'play',safe:false})==='banner','mid-board auto -> banner only');
ok(D({live:'v396',phase:'play',safe:true})==='banner','title auto -> banner, tap applies');
ok(D({live:'v396',phase:'play',safe:true,returnedToTitle:true})==='apply','return to title -> apply');
ok(D({live:'v396',guard:'v396'})==='banner','guard -> no reload loop');
ok(D({live:null})==='proceed','offline -> cached plays');

/* source: progress + failure + no two-tap remnants */
for(const s of ['UPDATING…','CHECKING…','DOWNLOADING NEW BUILD…',
  'CLEARING OLD CACHES…','RELOADING…','UPDATE FAILED — TAP TO RETRY',
  'UPDATE COMPLETE ✓','Updating now — this run may restart, saves kept',
  'xtrixUpdateBar'])
  ok(src.includes(s),'update.js has: '+s);
ok(!src.includes('forceArmed'),'no forceArmed arm state');
ok(!src.includes('FINISH THIS BOARD FIRST'),'no finish-board arm text');
ok(!src.includes('TAP AGAIN TO FORCE'),'no second-tap text');
ok(!/localStorage\.(clear|removeItem)/.test(src),'saves/auth untouched');
ok(src.includes("k.indexOf('jack-in-')===0"),'old game caches only');
ok(src.includes('guardSet(live)'),'one guarded reload');

/* root-cause fix present in the service worker */
const fetchHandler=swsrc.slice(swsrc.indexOf("addEventListener('fetch'"));
ok(fetchHandler.includes("fetch(e.request,{cache:'no-store'})"),
  'SW network-first fetch bypasses HTTP cache (no-store)');
ok(swsrc.includes('skipWaiting')&&swsrc.includes('clients.claim'),
  'SW still skipWaiting + claim');

/* ---- SW simulation: the HTTP-cache stale-version loop ----
   Model: HTTP cache holds v395's version.js under the fixed
   ?v=379 URL (Pages max-age=600). A default-mode fetch answers
   stale; a no-store fetch answers fresh from the network. */
function runSW(){
  return new Promise(function(resolve){
    const HTTP_CACHE={'https://arkive2025.github.io/Xtris/js/version.js?v=379':
      'STALE v395'};
    const listeners={};
    const cacheStore={match:()=>Promise.resolve(null),
      put:()=>Promise.resolve(),add:()=>Promise.resolve()};
    const sandbox={
      XTRIX_VERSION:null,URL:URL,Request:Request,
      importScripts:function(){sandbox.XTRIX_VERSION='v396';},
      location:{origin:'https://arkive2025.github.io'},
      caches:{open:()=>Promise.resolve(cacheStore),
        keys:()=>Promise.resolve([]),delete:()=>Promise.resolve(true)},
      addEventListener:function(t,f){listeners[t]=f;},
      fetch:function(req,init){
        const url=typeof req==='string'?req:req.url;
        const body=(init&&init.cache==='no-store')?'FRESH v396':
          (HTTP_CACHE[url]||'FRESH v396');
        return Promise.resolve({ok:true,status:200,
          clone:function(){return this;},
          text:()=>Promise.resolve(body)});
      }
    };
    sandbox.self=sandbox;
    vm.createContext(sandbox);
    vm.runInContext(swsrc,sandbox);
    const ev={request:{method:'GET',
      url:'https://arkive2025.github.io/Xtris/js/version.js?v=379'},
      _p:null,respondWith:function(p){this._p=p;}};
    listeners.fetch(ev);
    ev._p.then(function(res){return res.text();}).then(function(body){
      resolve(body);
    });
  });
}

/* ---- update.js simulated clients ---- */
function makeEl(reg){
  const el={style:{},children:[],textContent:'',id:'',type:'',
    _l:{},parentNode:null,
    classList:{contains:()=>false},
    setAttribute(){},
    appendChild(c){c.parentNode=el;el.children.push(c);return c;},
    removeChild(c){c.parentNode=null;
      el.children=el.children.filter(x=>x!==c);return c;},
    addEventListener(t,f){el._l[t]=f;},
    getBoundingClientRect:()=>({width:100,height:100})};
  reg.push(el);return el;
}
function makeClient(o){
  const reg=[],reloads=[],docListeners={};
  const store={};if(o.guard)store['xtrix-update-reloaded']=o.guard;
  const visEl=makeEl(reg); /* visible board overlay when boardVisible */
  const doc={documentElement:makeEl(reg),body:makeEl(reg),head:makeEl(reg),
    visibilityState:'visible',
    createElement:()=>makeEl(reg),
    getElementById:(id)=>reg.find(e=>e.id===id)||null,
    querySelector:(sel)=>{
      if(sel==='.overlay.open')return o.boardVisible?visEl:null;
      return null;},
    querySelectorAll:()=>[],
    addEventListener:(t,f)=>{docListeners[t]=f;}};
  const mode={kind:o.fetchKind}; /* 'live' | 'garbage' | 'reject' */
  const fetchStub=function(){
    if(mode.kind==='reject')return Promise.reject(new Error('offline'));
    if(mode.kind==='garbage')return Promise.resolve(
      {ok:true,text:()=>Promise.resolve('not a version file')});
    return Promise.resolve({ok:true,
      text:()=>Promise.resolve("g.XTRIX_VERSION='"+o.live+"';")});
  };
  const cachesStub={keys:()=>Promise.resolve(['jack-in-'+o.current]),
    delete:()=>Promise.resolve(true),has:()=>Promise.resolve(false)};
  const win={document:doc,fetch:fetchStub,XTRIX_VERSION:o.current,
    sessionStorage:{getItem:k=>store[k]||null,
      setItem:(k,v)=>{store[k]=v;},removeItem:k=>{delete store[k];}},
    location:{href:'https://arkive2025.github.io/Xtris/index.html',
      replace:u=>{reloads.push(u);},reload:()=>{reloads.push('reload');}},
    caches:cachesStub,addEventListener:()=>{},
    getComputedStyle:()=>({display:'block',visibility:'visible'}),
    AbortController:AbortController};
  return {win,reg,reloads,docListeners,mode,store,
    banner:()=>reg.find(e=>e.id==='xtrixUpdateReady')||null,
    gate:()=>reg.filter(e=>e.id==='xtrixUpdateGate').pop()||null,
    pill:()=>reg.find(e=>e.id==='xtrixUpdateComplete')||null};
}
function loadClient(c){
  global.window=c.win;global.document=c.win.document;
  global.fetch=c.win.fetch;global.caches=c.win.caches;
  const p=__dirname+'/../js/update.js';
  delete require.cache[require.resolve(p)];
  return require(p);
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const EV={preventDefault(){},stopPropagation(){}};

(async function(){
  /* SW root cause: version.js request must come back FRESH */
  const body=await runSW();
  ok(body==='FRESH v396','SW serves fresh version.js, not HTTP-cache stale');

  /* Client A: v395 at title, v396 live — ONE tap lands the update */
  const A=makeClient({current:'v395',live:'v396',fetchKind:'garbage'});
  loadClient(A);await sleep(120);            /* entry: offline -> proceed */
  A.mode.kind='live';
  A.docListeners.visibilitychange();          /* recheck -> banner */
  await sleep(120);
  ok(A.banner(),'A: UPDATE READY banner shown');
  ok(A.reloads.length===0,'A: auto update did not fire at title');
  A.banner()._l.click(EV);                    /* ONE tap */
  await sleep(150);
  ok(A.gate()&&/UPDATING… v396/.test(A.gate().textContent),
    'A: progress state visible from the first tap');
  await sleep(700);
  ok(A.reloads.length===1,'A: exactly one reload after one tap');
  ok(A.reloads[0].includes('xtrix-update=v396'),'A: reload targets v396');
  ok(A.store['xtrix-update-reloaded']==='v396','A: session guard set');

  /* Client A2: the reloaded client IS v396 — prompt gone, pill shown */
  const A2=makeClient({current:'v396',live:'v396',fetchKind:'live',
    guard:'v396'});
  loadClient(A2);await sleep(200);
  ok(!A2.banner(),'A2: no UPDATE READY prompt on the new build');
  ok(A2.pill()&&A2.pill().textContent==='UPDATE COMPLETE ✓ v396',
    'A2: UPDATE COMPLETE ✓ v396 shown after reload');
  ok(A2.reloads.length===0,'A2: no further reload (no loop)');

  /* Client B: mid-board — 7 rapid taps = ONE update, warning shown */
  const B=makeClient({current:'v395',live:'v396',fetchKind:'garbage',
    boardVisible:true});
  loadClient(B);await sleep(120);
  B.mode.kind='live';B.docListeners.visibilitychange();await sleep(120);
  ok(B.banner(),'B: banner shown mid-board');
  ok(B.reloads.length===0,'B: auto update never interrupts mid-board');
  for(let i=0;i<7;i++)B.banner()._l.click(EV);   /* his 7 clicks */
  await sleep(150);
  ok(B.gate()&&B.gate().textContent.includes(
    'Updating now — this run may restart, saves kept'),
    'B: mid-board warning rides in the progress state');
  await sleep(700);
  ok(B.reloads.length===1,'B: 7 taps absorbed into ONE update process');

  /* Client C: failure is loud and retry works */
  const C=makeClient({current:'v395',live:'v396',fetchKind:'garbage'});
  loadClient(C);await sleep(120);
  C.mode.kind='live';C.docListeners.visibilitychange();await sleep(120);
  C.mode.kind='reject';                          /* connection drops */
  C.banner()._l.click(EV);await sleep(400);
  ok(C.banner()&&C.banner().textContent==='UPDATE FAILED — TAP TO RETRY',
    'C: failure shows UPDATE FAILED — TAP TO RETRY');
  ok(C.reloads.length===0,'C: no blind reload on failure');
  C.mode.kind='live';
  C.banner()._l.click(EV);await sleep(850);      /* retry tap */
  ok(C.reloads.length===1,'C: retry tap completes the update');

  console.log('v396 update one-tap + takeover fix PASS ('+n+' checks)');
  process.exit(0);
})().catch(function(e){console.error(e);process.exit(1);});
