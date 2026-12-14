/* XTRIX SEARCH/HACK overlap tests (nearest target, Dec 12): node tests/overlap.test.js */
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
    'js/overlay.js','js/runner-engine.js','js/game.js','js/controls.js','js/pause.js',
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
  collect('overlap',await run(s,`
    gameRunning=true;
    var texts=[];
    gx.fillText=function(t){texts.push(String(t));};
    function setup(level,x){resetGame(level);__parked=false;trace=10;hunted=false;noise=null;
      P.x=x;P.hidden=false;keys={};touch.s=false;park();}
    function prompt(){texts=[];renderScene(0);
      return texts.filter(function(t){return t==='HOLD SEARCH'||t==='HOLD HACK';})[0]||null;}
    function button(){updateGame(0.016);return tSBtn.textContent;}
    // Security: terminal 1150, filing cabinet 1280
    setup(2,1150);
    T('security terminal center target',nearInteract().term&&nearInteract().term.x===1150&&!nearInteract().spot);
    T('security terminal center prompt',prompt()==='HOLD HACK');
    T('security terminal center button',button()==='HACK');
    setup(2,1280);
    T('security spot center target',nearInteract().spot&&nearInteract().spot.x===1280&&!nearInteract().term);
    T('security spot center prompt',prompt()==='HOLD SEARCH');
    T('security spot center button',button()==='SEARCH');
    setup(2,1215);
    T('security midpoint deterministic terminal',nearInteract().term&&nearInteract().term.x===1150);
    T('security just past midpoint spot',(P.x=1216,nearInteract().spot&&nearInteract().spot.x===1280));
    // Lobby: reception desk 2000, terminal 1820
    setup(4,1820);
    T('lobby terminal center target',nearInteract().term&&nearInteract().term.x===1820&&!nearInteract().spot);
    T('lobby terminal center prompt',prompt()==='HOLD HACK');
    T('lobby terminal center button',button()==='HACK');
    setup(4,2000);
    T('lobby spot center target',nearInteract().spot&&nearInteract().spot.x===2000&&!nearInteract().term);
    T('lobby spot center prompt',prompt()==='HOLD SEARCH');
    T('lobby spot center button',button()==='SEARCH');
    setup(4,1910);
    T('lobby gap between windows is empty',!nearInteract().term&&!nearInteract().spot);
    T('lobby spot window edge',(P.x=1930,nearInteract().spot&&nearInteract().spot.x===2000));
    // Hold completes the selected action only, feet planted (no flicker)
    setup(2,1150);keys={KeyE:true,ArrowRight:true};step(10);
    T('hack hold label+target+planted',P.searching&&P.term&&P.term.x===1150&&!P.spot&&
      searchLabel.textContent==='HACKING…'&&P.x===1150&&P.searchP>0);
    step(50);keys={};
    T('hack hold hacks terminal not spot',terms[1].hacked&&!spots[2].searched&&hacks===1);
    T('spot reachable after hack',(P.x=1280,nearInteract().spot&&nearInteract().spot.x===1280));
    setup(4,2000);keys={KeyE:true,ArrowRight:true};step(10);
    T('search hold label+target+planted',P.searching&&P.spot&&P.spot.x===2000&&!P.term&&
      searchLabel.textContent==='SEARCHING…'&&P.x===2000&&P.searchP>0);
    step(50);keys={};
    T('search hold searches spot not terminal',spots[3].searched&&!terms[1].hacked);
    T('terminal reachable after search',(P.x=1820,nearInteract().term&&nearInteract().term.x===1820));
    // Bruno search fixes preserved: 72px window, slow decay, searchable floors
    setup(2,1079);T('72px window kept',nearInteract().term&&nearInteract().term.x===1150);
    setup(2,1078);T('outside 72px nothing',!nearInteract().term&&!nearInteract().spot);
    setup(2,1280);keys={KeyE:true};step(10);var p0=P.searchP;keys={};step(20);
    T('slow decay kept',P.searchP>0&&Math.abs((p0-P.searchP)-0.18)<0.02);
    setup(1,300);P.hasObj=true; /* deterministic spot: objIdx/spots were previous floor's */
    T('spots searchable after item',!!nearInteract().spot);
  `));
  console.log(pass+' passed, '+fail.length+' failed');
  fail.forEach(f=>console.log('FAIL',f));
  process.exit(fail.length?1:0);
})();
