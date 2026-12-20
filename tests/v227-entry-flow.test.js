"use strict";
/* v227 entry flow (D.L. phone bug): logo/intro repeats after logo;
   2nd skip tap starts game instead of landing on start page when
   code already entered once.
   Contract: intro once; either skip -> start page if code entered
   before, else passcode gate then start; PLAY only starts game. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const intro=fs.readFileSync(path.join(R,'js/intro.js'),'utf8');
const main=fs.readFileSync(path.join(R,'js/main.js'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
/* click-through: fading skip overlays must keep intercepting the
   tap's click until removed, or it lands on PLAY underneath */
T('boot done keeps pointer events',!/#bootLoader\.done\{[^}]*pointer-events:none/.test(idx));
T('company out keeps pointer events',!/#companySplash\.out\{[^}]*pointer-events:none/.test(idx));
T('intro skip stops propagation',/stopPropagation/.test(intro));
T('intro skip prevents click',/preventDefault/.test(intro));
/* no repeat: single execution, no self re-injection */
T('intro no re-inject script',!/createElement\('script'\)/.test(intro));
T('intro one-shot guard',/__xtrixIntroStarted/.test(intro));
T('intro waits gate',/xtrixGate/.test(intro));
/* code entered once is remembered beyond the session */
T('gate remembered localStorage',/localStorage\.getItem\('xtrix-gate'\)/.test(idx));
T('gate stores localStorage',/localStorage\.setItem\('xtrix-gate'/.test(idx));
/* SW update reload must not replay logo/intro */
T('sw reload sets skip-entry',/xtrix-skip-entry/.test(main));
T('intro honors skip-entry',/xtrix-skip-entry/.test(intro));
T('company honors skip-entry',/xtrix-skip-entry/.test(idx));
/* version consistent */
T('version v227',idx.includes('VERSION v227')&&idx.includes('>v227<')&&sw.includes("jack-in-v227"));
T('intro/main query v227',idx.includes('js/intro.js?v=227')&&idx.includes('js/main.js?v=227'));
/* --- behavioral: run intro.js in a fake DOM --- */
function el(id){return{id,children:[],style:{},parentNode:null,
  classList:{_s:new Set(),add(c){this._s.add(c)},contains(c){return this._s.has(c)}},
  _l:{},addEventListener(t,f){(this._l[t]=this._l[t]||[]).push(f)},
  removeEventListener(t,f){this._l[t]=(this._l[t]||[]).filter(x=>x!==f)},
  fire(t,e){(this._l[t]||[]).slice().forEach(f=>f(e||{}))},
  remove(){this.parentNode&&this.parentNode.removeChild(this)},appendChild(c){return c},
  getContext(){return null},querySelector(){return null}}}
function scenario(opts){
  const els={};['bootLoader','introRain','bootPct','bootBar'].forEach(id=>els[id]=el(id));
  if(opts.splash)els.companySplash=el('companySplash');
  if(opts.gate)els.xtrixGate=el('xtrixGate');
  const body=el('body');body.removeChild=c=>{delete els[c.id];c.parentNode=null};
  Object.values(els).forEach(e=>e.parentNode=body);
  const store=Object.assign({},opts.store||{});
  const timers=[];let now=0;
  const win={matchMedia:()=>({matches:true}),scrollTo(){},addEventListener(){},removeEventListener(){},
    sessionStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]}};
  const sandbox={window:win,document:{getElementById:id=>els[id]||null,head:el('head'),createElement:()=>el('x')},
    sessionStorage:win.sessionStorage,localStorage:win.sessionStorage,
    setTimeout:(f,ms)=>{timers.push({f,at:now+ms});return timers.length},
    clearTimeout:()=>{},setInterval:(f,ms)=>{timers.push({f,at:now+ms,iv:ms});return 99},
    clearInterval:id=>{timers.forEach(t=>{if(t.iv)t.at=1e18})},
    requestAnimationFrame:()=>0,cancelAnimationFrame:()=>{},Date:{now:()=>now},console};
  sandbox.window.document=sandbox.document;
  vm.createContext(sandbox);
  const run=()=>vm.runInContext(intro,sandbox);
  const tick=ms=>{const end=now+ms;let guard=0;
    while(guard++<500){const due=timers.filter(t=>t.at<=end).sort((a,b)=>a.at-b.at)[0];
      if(!due)break;now=due.at;if(due.iv)due.at+=due.iv;else due.at=1e18;due.f();}
    now=end;};
  return{els,run,tick,win,store,body};
}
/* remembered: intro starts once, skip finishes, click swallowed */
let s=scenario({});s.run();s.run(); /* double execution */
T('double run one intro',!!s.win.XtrixIntro);
let stopped=0,prevented=0;
s.els.bootLoader.fire('pointerdown',{stopPropagation:()=>stopped++,preventDefault:()=>prevented++});
T('skip stops+prevents',stopped>0&&prevented>0);
T('skip marks done',s.els.bootLoader.classList.contains('done'));
s.tick(1000);
T('boot overlay removed',!s.els.bootLoader);
/* fresh: gate present -> intro must not play/finish behind gate */
s=scenario({gate:true});s.run();s.tick(5000);
T('intro waits behind gate',!!s.els.bootLoader&&!s.els.bootLoader.classList.contains('done'));
delete s.els.xtrixGate;s.tick(300);
T('intro starts after gate',!!s.els.bootLoader&&s.els.bootLoader.classList.contains('signal'));
/* splash present: intro waits, then plays once */
s=scenario({splash:true});s.run();s.tick(500);
T('intro waits splash',!!s.els.bootLoader&&!s.els.bootLoader.classList.contains('signal'));
delete s.els.companySplash;s.tick(300);
T('intro after splash',!!s.els.bootLoader&&s.els.bootLoader.classList.contains('signal'));
/* SW reload: skip-entry -> straight to start page, no replay */
s=scenario({store:{'xtrix-skip-entry':'1'}});s.run();
T('skip-entry removes boot',!s.els.bootLoader);
T('skip-entry flag cleared',!s.store['xtrix-skip-entry']);
console.log(pass+' passed'+(fail.length?', FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
