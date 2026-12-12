/* XTRIX Agent anti-camp tests: node tests/agent-camp.test.js */
"use strict";
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const lib=require(R+'backend/functions/lib.js');
let pass=0;const fail=[];
function ctx2d(){return new Proxy({},{get:(t,k)=>k in t?t[k]:
  (String(k).startsWith('create')?()=>({addColorStop(){}}):()=>{}),
  set:(t,k,v)=>{t[k]=v;return true}})}
class El{constructor(id){this.id=id||'';this.style={};this.children=[];this._cls=new Set();
  this.listeners={};this.textContent='';this.innerHTML='';this.value='';this.parentElement=this;
  this.classList={add:(...c)=>c.forEach(x=>this._cls.add(x)),
   remove:(...c)=>c.forEach(x=>this._cls.delete(x)),contains:c=>this._cls.has(c),
   toggle:(c,f)=>{f===undefined?(this._cls.has(c)?this._cls.delete(c):this._cls.add(c)):
     (f?this._cls.add(c):this._cls.delete(c))}};}
 get className(){return [...this._cls].join(' ')}
 set className(v){this._cls=new Set(String(v).split(/\s+/).filter(Boolean))}
 addEventListener(e,f){(this.listeners[e]=this.listeners[e]||[]).push(f)}
 appendChild(c){this.children.push(c);c.parentNode=this;return c}
 insertBefore(c){this.children.push(c);return c}
 setAttribute(k,v){this[k]=v} getAttribute(k){return this[k]}
 getContext(){return ctx2d()} getBoundingClientRect(){return {width:900,height:380}}
 setPointerCapture(){} querySelector(){return null} querySelectorAll(){return []}}

function makeSandbox(opts){
  opts=opts||{};
  const els={},store={},timers=[];
  const sandbox={console,Math,JSON,Date,Promise,Event:class{constructor(t){this.type=t}},
    performance:{now:()=>0},
    setTimeout:(fn,ms)=>{timers.push({fn,ms:ms||0});return timers.length},
    clearTimeout(){},setInterval:()=>0,clearInterval(){},
    requestAnimationFrame:()=>0,cancelAnimationFrame(){},navigator:{},screen:{},
    localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v)},
    XTRIX_FIREBASE_CONFIG:{projectId:'test'},
    XTRIX_FREED_ENDPOINT:'https://example.invalid/xtrixFreed',
    fetch:opts.fetch||(()=>Promise.reject(new Error('offline'))),
    document:{readyState:'complete',hidden:false,body:new El('body'),
      documentElement:new El('html'),
      getElementById:id=>els[id]||(els[id]=new El(id)),
      createElement:()=>new El(),
      querySelector:sel=>els['q:'+sel]||(els['q:'+sel]=new El(sel)),
      querySelectorAll:()=>[],addEventListener(){}}};
  sandbox.window=sandbox;sandbox.window.addEventListener=()=>{};
  sandbox.window.devicePixelRatio=1;
  sandbox.window.getComputedStyle=()=>({display:'none'});
  sandbox.__els=els;sandbox.__timers=timers;
  sandbox.__runTimers=max=>{const due=timers.filter(t=>t.ms<=max);
    due.forEach(t=>{timers.splice(timers.indexOf(t),1);t.fn();});};
  if(opts.firebase)sandbox.firebase=opts.firebase;
  vm.createContext(sandbox);
  const files=['js/save.js','js/freed.js','js/characters.js','js/phone.js',
    'levels/level1.js','levels/level2.js','levels/level3.js','levels/level4.js',
    'js/overlay.js','js/game.js','js/controls.js','js/pause.js',
    'js/levelselect.js','js/main.js'];
  sandbox.__code=files.map(f=>fs.readFileSync(R+f,'utf8')).join('\n;\n');
  return sandbox;
}
const PRELUDE=`
let __pass=0,__fail=[];
function T(name,cond){cond?__pass++:__fail.push(name)}
let __parked=false;
function park(){__parked=true;if(A){A.x=P.x>1500?200:WORLD-200;A.dir=P.x>A.x?-1:1;
  A.state='host';A.transformed=false;A.cycle=0;trace=Math.min(trace,20);syncHost()}}
function step(n,dt){dt=dt||0.05;for(let i=0;i<n;i++){
  if(__parked&&!transition&&caughtT<0&&A){A.x=P.x>1400?150:WORLD-150;
    A.dir=P.x>A.x?-1:1;A.state='host';A.transformed=false;A.cycle=0;
    trace=Math.min(trace,20);syncHost()}
  updateGame(dt)}}
function clearFloor1(){park();P.x=spots[objIdx].x;keys={KeyE:true};step(60);keys={};}
`;
function run(sandbox,testCode){
  const code=sandbox.__code+PRELUDE+
    `window.__done=(async()=>{ ${testCode} ;return {pass:__pass,fail:__fail}; })();`;
  vm.runInContext(code,sandbox);
  return sandbox.__done;
}
function collect(label,r){pass+=r.pass;r.fail.forEach(f=>fail.push(label+': '+f));}

(async()=>{
  const s=makeSandbox();
  collect('camp',await run(s,`
    gameRunning=true;
    function fresh(ax){resetGame(1);__parked=false;trace=10;hunted=false;noise=null;
      P.x=1490;P.hidden=true;P.searching=false;P.sprinting=false;
      A.x=ax;A.target=ax;A.state='host';A.transformed=false;A.cycle=0;A.sawHide=false;A.hideX=null;syncHost();}
    function sim(sec){var max=0,stillNear=0,far=0;
      for(var i=0;i<sec*20;i++){updateAgent(0.05);var d=Math.abs(A.x-P.x);
        max=Math.max(max,d);if(d>320)far++;if(d<200&&!A.moving)stillNear++;}
      return {max:max,stillNear:stillNear,far:far};}
    // exact screenshot bug: host parked on the hidden player
    fresh(1490);var r=sim(12);
    T('host on closet leaves',r.max>320&&r.stillNear===0&&!dead);
    fresh(900);r=sim(30);
    T('host from left never camps',r.max>320&&r.stillNear===0&&!dead);
    fresh(2100);r=sim(30);
    T('host from right never camps',r.max>320&&r.stillNear===0&&!dead);
    fresh(1490);trace=90;r=sim(120);
    T('long hidden: windows, no park, no trace transform',r.far>200&&r.stillNear===0&&A.state==='host'&&!dead);
    // visible behaviour unchanged
    fresh(1200);P.hidden=false;A.dir=1;updateAgent(0.05);
    T('visible sight still glitches',A.state==='glitch');
    // glitch finishing while hidden learns no exact x
    fresh(900);A.state='glitch';A.glitchT=0.01;A.lastSeen=700;updateAgent(0.05);
    T('hidden glitch keeps stale lastSeen',A.transformed&&A.state==='seek'&&A.lastSeen===700);
    // transformed seek at the closet gives up and leaves
    fresh(900);A.transformed=true;A.state='chase';A.lastSeen=1490;r=sim(40);
    T('transformed seek exits',r.max>320&&!dead);
    // saw you enter: fairness kept, staying gets you found
    fresh(1000);A.transformed=true;A.state='chase';A.sawHide=true;A.hideX=1490;A.lastSeen=1490;
    sim(20);T('sawHide still found',dead===true);
    // decoy breaks off and does not camp the closet
    fresh(900);A.transformed=true;A.state='chase';A.lastSeen=1490;
    noise={x:2400,age:0,wait:0};var sawDecoy=false;
    for(var i=0;i<600;i++){updateAgent(0.05);if(A.state==='decoy')sawDecoy=true;}
    T('decoy taken then released',sawDecoy&&A.state!=='decoy'&&!dead);
    // Freed developer cannot be touched, even seen hiding
    var realDev=XtrixFreed.developerMode;XtrixFreed.developerMode=function(){return true;};
    fresh(1470);P.hidden=false;A.transformed=true;A.state='chase';A.lastSeen=1490;updateAgent(0.05);
    T('freed untouched visible',!dead&&Math.abs(A.x-P.x)>=46);
    fresh(1000);A.transformed=true;A.state='chase';A.sawHide=true;A.hideX=1490;A.lastSeen=1490;sim(20);
    T('freed untouched sawHide',!dead);
    XtrixFreed.developerMode=realDev;
  `));
  console.log(pass+' passed, '+fail.length+' failed');
  fail.forEach(f=>console.log('FAIL',f));
  process.exit(fail.length?1:0);
})();
