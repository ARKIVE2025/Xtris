/* v397 — UPDATE readiness gate. Follow-up evidence (26 Dec):
   a first tap on UPDATE READY (v394→v395) reloaded back to v394
   with the prompt still up, while a later tap worked — the tap
   could finish before the new service worker was actually
   ready, so the reload landed on the old build. v397: the
   reload waits for PROOF of the new worker (a non-baseline
   worker reaching 'activated', or the registration's active
   worker changing identity with the live cache present); the
   UPDATING… progress state stays visible while it waits.
   Builds on v396 (one-tap, staged progress, SW no-store). */
const fs=require('fs'),assert=require('assert');
const U=require(__dirname+'/../js/update.js');
const src=fs.readFileSync(__dirname+'/../js/update.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};

ok(ver.includes("XTRIX_VERSION='v397'"),'version v397');
/* one-tap decisions still hold */
ok(U.decideTap({activeBoard:true})==='apply','mid-board tap applies');
ok(U.decideTap({activeBoard:false})==='apply','title tap applies');
const D=o=>U.decide(Object.assign({current:'v396',guard:null,
  phase:'entry',safe:false,returnedToTitle:false},o));
ok(D({live:'v397',phase:'play',safe:false})==='banner','auto never interrupts mid-board');
ok(D({live:'v397',guard:'v397'})==='banner','guard -> no loop');
ok(D({live:null})==='proceed','offline -> cached plays');
/* readiness gate present in source */
for(const s of ['READINESS GATE','activeIsNew','w!==baseline',
  'regRef.active!==baseline','polls>=12'])
  ok(src.includes(s),'update.js gate: '+s);
ok(src.includes('UPDATE FAILED — TAP TO RETRY'),'failure retry kept');
ok(!/localStorage\.(clear|removeItem)/.test(src),'saves/auth untouched');

/* ---- simulated clients (harness mirrors v396 suite) ---- */
function makeEl(reg){
  const el={style:{},children:[],textContent:'',id:'',type:'',
    _l:{},parentNode:null,classList:{contains:()=>false},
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
  const doc={documentElement:makeEl(reg),body:makeEl(reg),head:makeEl(reg),
    visibilityState:'visible',
    createElement:()=>makeEl(reg),
    getElementById:(id)=>reg.find(e=>e.id===id)||null,
    querySelector:()=>null,querySelectorAll:()=>[],
    addEventListener:(t,f)=>{docListeners[t]=f;}};
  const mode={kind:o.fetchKind};
  const fetchStub=function(){
    if(mode.kind==='reject')return Promise.reject(new Error('offline'));
    if(mode.kind==='garbage')return Promise.resolve(
      {ok:true,text:()=>Promise.resolve('not a version file')});
    return Promise.resolve({ok:true,
      text:()=>Promise.resolve("g.XTRIX_VERSION='"+o.live+"';")});
  };
  const cachesStub={keys:()=>Promise.resolve(['jack-in-'+o.current]),
    delete:()=>Promise.resolve(true),
    has:()=>Promise.resolve(!!o.cachePresent)};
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
  /* Client G: post-update load — prompt gone, completion pill */
  const G=makeClient({current:'v397',live:'v397',fetchKind:'live',
    guard:'v397'});
  loadClient(G);await sleep(200);
  ok(!G.banner(),'G: no UPDATE READY on the new build');
  ok(G.pill()&&G.pill().textContent==='UPDATE COMPLETE ✓ v397',
    'G: UPDATE COMPLETE ✓ v397');
  ok(G.reloads.length===0,'G: no reload loop');

  /* Client F: THE RACE — live cache present from the first
     instant, but the new SW worker activates late. The tap
     must WAIT (progress visible, no reload) until activation
     proof, then land exactly one reload. */
  const baseline={state:'activated'};
  const worker={state:'installing',_l:{},
    addEventListener(t,f){this._l[t]=f;}};
  const regStub={active:baseline,installing:worker,waiting:null,
    update(){},addEventListener(){}};
  Object.defineProperty(globalThis,'navigator',{configurable:true,
    value:{serviceWorker:{register:()=>Promise.resolve(regStub)}}});
  const F=makeClient({current:'v396',live:'v397',fetchKind:'garbage',
    cachePresent:true});
  loadClient(F);await sleep(120);
  F.mode.kind='live';F.docListeners.visibilitychange();await sleep(120);
  ok(F.banner(),'F: UPDATE READY shown');
  F.banner()._l.click(EV);                      /* the first tap */
  await sleep(700);
  ok(F.gate()&&/DOWNLOADING NEW BUILD/.test(F.gate().textContent),
    'F: UPDATING progress visible while waiting for activation');
  ok(F.reloads.length===0,
    'F: NO reload before the new worker activated (cache alone is not proof)');
  /* new worker finishes installing and activates */
  worker.state='activated';regStub.active=worker;regStub.installing=null;
  worker._l.statechange&&worker._l.statechange();
  await sleep(800);
  ok(F.reloads.length===1,'F: exactly one reload after activation proof');
  ok(F.reloads[0].includes('xtrix-update=v397'),'F: reload targets v397');
  ok(F.store['xtrix-update-reloaded']==='v397','F: session guard set');

  console.log('v397 update readiness gate PASS ('+n+' checks)');
  process.exit(0);
})().catch(function(e){console.error(e);process.exit(1);});
