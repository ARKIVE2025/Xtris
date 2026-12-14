/* XTRIX Lobby intercept tests (level 4 only, D.L. Dec 12): node tests/lobby.test.js */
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
  collect('lobby',await run(s,`
    gameRunning=true;
    function fresh(tr,px,ax,id){resetGame(id||4);__parked=false;trace=tr;hunted=tr>=100;noise=null;proj=null;
      P.x=px==null?500:px;P.dir=1;P.hidden=false;P.sprinting=true;P.moving=true;P.searching=false;
      workers.forEach(function(w){w.x=100;w.target=100;});
      A.x=ax==null?220:ax;A.dir=1;A.transformed=true;A.state='chase';A.lastSeen=P.x;A.bypass=null;syncHost();}
    function sprint(sec){var hit=null;
      for(var i=0;i<sec*20&&!dead;i++){var before=A.x<=P.x+60;
        P.x=Math.min(2476,P.x+278*0.05);updateAgent(0.05);
        if(before&&A.x>P.x+60&&A.state==='glitch'&&!hit)hit={px:P.x,ax:A.x,gap:A.x-P.x,t:(i+1)*0.05,glitchT:A.glitchT};
        if(hit)break;}
      return hit;}
    // exploit: agent passed/behind, sprint for the phone
    fresh(10);var h=sprint(10);
    T('low trace still intercepts a full stroll/sprint',!!h&&!dead);
    fresh(30);var h30=sprint(10);
    fresh(60);var h60=sprint(10);
    fresh(100);var h100=sprint(10);
    T('trace 30 intercepts',!!h30);
    T('scaling: higher trace = sooner',h100.t<h60.t&&h60.t<h30.t);
    T('limits approx',Math.abs((1400-9.7*50)-915)<1&&Math.abs((1400-9.7*100)-430)<1);
    T('fair gap at least 420',h30.gap>=420&&h60.gap>=420&&h100.gap>=420);
    T('glitch tell ~1.1s',h60.glitchT>0.95&&h60.glitchT<=1.1);
    T('never instant touch',!dead);
    // re-possesses a real worker ahead when one is there
    fresh(80);var w3=workers.filter(function(w){return w!==A.host;})[0];w3.x=1700;h=sprint(5);
    T('re-possesses worker ahead',!!h&&A.host===w3&&h.gap>=420);
    // already ahead: no teleport, dash resets
    fresh(90,500,1200);lobbyDash=900;updateAgent(0.05);
    T('agent ahead exempt + reset',A.x>900&&lobbyDash===0);
    // too close to phone
    fresh(100,2150,1800);lobbyDash=900;updateAgent(0.05);
    T('last stretch earned',A.x<P.x);
    // hidden / bypass grace honoured, then system answers
    fresh(90,700,300);P.hidden=true;lobbyDash=900;updateAgent(0.05);
    T('hidden exempt',A.x<P.x+60||!!A.bypass);
    fresh(90,900,300);lobbyDash=900;
    A.bypass={hideX:700,dir:-1,t:1,graceT:2.8,targetX:140};A.state='bypass';
    updateAgent(0.05);T('bypass grace exempt',A.x<P.x);
    A.bypass=null;A.state='chase';updateAgent(0.05);
    T('answers after grace',A.x>P.x+420&&A.state==='glitch');
    // decoy honoured
    fresh(90,900,300);lobbyDash=900;A.state='decoy';noise={x:200,age:0,wait:0};
    updateAgent(0.05);T('live decoy exempt',A.x<P.x);
    // cooldown stops chains
    fresh(100,900,300);lobbyDash=900;lobbyCooldown=2.5;updateAgent(0.05);
    T('cooldown',A.x<P.x);
    // walking counts too (D.L.: strolling past him was too easy)
    fresh(90,900,300);P.sprinting=false;lobbyDash=0;
    for(var i=0;i<100;i++)updateLobbyIntercept(0.05);
    T('walk builds dash and intercepts',lobbyDash===0&&A.x>P.x);
    // v93: every floor now, not Lobby only (D.L. sprinted to the
    // elevator untouched once the Agent had passed)
    [1,2,3].forEach(function(id){fresh(100,900,300,id);lobbyDash=2000;updateLobbyIntercept(0.05);
      T('level '+id+' intercepts too',A.x>P.x+420&&A.state==='glitch');});
    // Freed developer exempt
    var realDev=XtrixFreed.developerMode;XtrixFreed.developerMode=function(){return true;};
    fresh(100,900,300);lobbyDash=2000;updateLobbyIntercept(0.05);
    T('freed exempt',A.x===300);XtrixFreed.developerMode=realDev;
    // winnable: high-trace intercept, hide, bypass, run again
    fresh(75,500,220);var won=false,intercepts=0;
    for(var round=0;round<6&&!dead&&!won;round++){
      h=sprint(12); if(h)intercepts++;
      if(P.x>=2476){won=true;break;}
      if(!h)break;
      // retreat at sprint speed to nearest door at or behind us, hide
      var door=[2200,1600,700].filter(function(d){return d<=P.x+40;})[0]||700;
      P.dir=-1;
      for(var i=0;i<400&&Math.abs(P.x-door)>8&&!dead;i++){
        P.x+=Math.sign(door-P.x)*Math.min(278*0.05,Math.abs(door-P.x));updateAgent(0.05);}
      P.x=door;P.hidden=true;P.sprinting=false;
      for(var j=0;j<600&&!dead;j++){updateAgent(0.05);if(j>20&&!A.bypass)break;}
      P.hidden=false;P.dir=1;P.sprinting=true;lobbyCooldown=0;
    }
    T('lobby winnable vs intercepts',won&&!dead&&intercepts>=1);
    // full board still winnable (parked agent, clean trace)
    resetGame(1);gameRunning=true;clearFloor1();
    P.x=LEVEL1.elevatorX;step(5);step(80);
    T('board floor2',LV.id===2);
    park();terms.slice(0,3).forEach(function(t){P.x=t.x;keys={KeyE:true};step(70);keys={};});
    P.x=LEVEL2.elevatorX;step(5);step(80);
    T('board floor3',LV.id===3);
    park();P.x=spots[objIdx].x;keys={KeyE:true};step(60);keys={};
    P.x=LEVEL3.elevatorX;step(5);step(80);
    T('board lobby',LV.id===4);
    park();P.x=2400;keys={ArrowRight:true,ShiftLeft:true};step(40);keys={};
    T('full board won',!gameRunning||P.x>2476);
  `));
  console.log(pass+' passed, '+fail.length+' failed');
  fail.forEach(f=>console.log('FAIL',f));
  process.exit(fail.length?1:0);
})();
