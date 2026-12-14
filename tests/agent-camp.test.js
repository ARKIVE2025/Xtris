/* XTRIX Agent anti-camp + hide-bypass tests (hide is power, Dec 12): node tests/agent-camp.test.js */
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
  collect('camp',await run(s,`
    gameRunning=true;
    function fresh(ax){resetGame(1);__parked=false;trace=10;hunted=false;noise=null;
      P.x=1490;P.hidden=true;P.searching=false;P.sprinting=false;
      A.x=ax;A.target=ax;A.state='host';A.transformed=false;A.cycle=0;A.bypass=null;syncHost();}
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
    T('long hidden: windows, no park, no trace transform',r.far>200&&r.stillNear===0&&!A.transformed&&!dead);
    // visible behaviour unchanged
    fresh(1200);P.hidden=false;A.dir=1;updateAgent(0.05);
    T('visible sight still glitches',A.state==='glitch');
    // glitch finishing while hidden learns no exact x
    fresh(900);A.state='glitch';A.glitchT=0.01;A.lastSeen=700;updateAgent(0.05);
    T('hidden glitch transforms into bypass',A.transformed&&!!A.bypass&&A.state==='bypass');
    // transformed seek at the closet gives up and leaves
    fresh(900);A.transformed=true;A.state='chase';A.lastSeen=1490;r=sim(40);
    T('transformed seek exits',r.max>320&&!dead);
    // saw you enter: NO capture any more — he must bypass the door
    fresh(1000);P.hidden=false;P.x=1470;A.x=1300;A.dir=1;A.transformed=true;A.state='chase';A.lastSeen=1470;
    toggleHide();T('hide snaps behind door',P.hidden&&P.x===1490);
    var crossed=false;for(var i=0;i<400;i++){updateAgent(0.05);if(A.x>1490)crossed=true;}
    T('saw-enter bypasses, never found',crossed&&!dead);
    // decoy breaks off and does not camp the closet
    fresh(900);P.hidden=false;A.transformed=true;A.state='chase';A.lastSeen=1490;
    noise={x:300,age:0,wait:0};var sawDecoy=false;
    for(var i=0;i<200;i++){updateAgent(0.05);if(A.state==='decoy')sawDecoy=true;}
    T('decoy still taken when visible',sawDecoy&&!dead);
    fresh(1100);A.transformed=true;A.state='chase';A.lastSeen=1490;
    noise={x:300,age:0,wait:0};updateAgent(0.05);
    T('hide overrides decoy',!!A.bypass&&A.bypass.targetX===2050);

    /* ---- hide is power: bypass distance, time, edges, visual ---- */
    function track(sec){var o={crossedR:false,crossedL:false,max:0,stillNear:0};
      for(var i=0;i<sec*20;i++){updateAgent(0.05);
        if(A.x>P.x+10)o.crossedR=true;if(A.x<P.x-10)o.crossedL=true;
        o.max=Math.max(o.max,Math.abs(A.x-P.x));
        if(Math.abs(A.x-P.x)<200&&!A.moving)o.stillNear++;}
      return o;}
    fresh(1100);A.transformed=true;A.state='chase';A.lastSeen=1490;updateAgent(0.05);
    T('chase-left bypass target 560 past door',A.bypass&&A.bypass.targetX===2050&&A.bypass.dir===1);
    r=track(8);T('chase-left passes and clears',r.crossedR&&r.max>=540&&!dead);
    fresh(1900);A.transformed=true;A.state='chase';A.lastSeen=1490;updateAgent(0.05);
    T('chase-right bypass target 560 past door',A.bypass&&A.bypass.targetX===930&&A.bypass.dir===-1);
    r=track(8);T('chase-right passes and clears',r.crossedL&&r.max>=540&&!dead);
    fresh(1490);A.transformed=true;A.state='chase';r=track(30);
    T('agent on door cannot touch hidden',!dead&&r.max>320);
    fresh(1350);updateAgent(0.05);
    T('host near door bypasses',!!A.bypass&&!A.transformed);
    r=track(10);T('host passes, stays host',r.crossedR&&!dead&&!A.transformed);
    fresh(1200);A.state='glitch';A.glitchT=0.5;var wasAgent=false;r=(function(){var o={crossedR:false,max:0};for(var i=0;i<200;i++){updateAgent(0.05);if(A.transformed)wasAgent=true;if(A.x>P.x+10)o.crossedR=true;o.max=Math.max(o.max,Math.abs(A.x-P.x));}return o;})();
    T('glitch then bypass',wasAgent&&r.crossedR&&!dead);
    fresh(1200);A.transformed=true;A.state='chase';trace=100;hunted=true;updateAgent(0.05);
    T('hunted hide cuts trace',trace===65&&hunted===false&&!!A.bypass);
    // exit and follow him: he hears footsteps and checks back (D.L.)
    fresh(1100);A.transformed=true;A.state='chase';for(var i=0;i<60;i++)updateAgent(0.05);
    unhide();var checkedBack=false;
    for(var i=0;i<30;i++){P.x+=168*0.05;P.moving=true;P.dir=1;updateAgent(0.05);if(!A.bypass)checkedBack=true;}
    T('exit+follow triggers checkback, no instant catch',checkedBack&&!dead);
    // exit away from him keeps grace (once he is well past)
    fresh(1100);A.transformed=true;A.state='chase';for(var i=0;i<80;i++)updateAgent(0.05);
    unhide();var graceHeld=0;
    for(var i=0;i<40;i++){P.x-=168*0.05;P.moving=true;P.dir=-1;updateAgent(0.05);if(A.bypass)graceHeld++;}
    T('exit away keeps bypass grace',graceHeld>=38&&!dead);
    // exit right behind a just-passed Agent: proximity sense (D.L.)
    fresh(1100);A.transformed=true;A.state='chase';for(var i=0;i<55;i++)updateAgent(0.05);
    unhide();P.moving=false;var sensed=false;
    for(var i=0;i<20;i++){updateAgent(0.05);if(!A.bypass)sensed=true;}
    T('close exit behind him is sensed',sensed&&!dead);
    // wait for the full bypass, then leave: he is 560 away, facing away
    fresh(1100);A.transformed=true;A.state='chase';
    for(var i=0;i<400&&!(i>20&&!A.bypass);i++)updateAgent(0.05);
    T('full bypass head start',!A.bypass&&Math.abs(A.x-P.x)>=500&&!dead);
    // far unaware patrol is not summoned by hiding
    fresh(300);A.transformed=true;A.state='patrol';A.target=300;
    for(var i=0;i<10;i++)updateAgent(0.05);
    T('far patrol not summoned',!A.bypass&&!dead);
    // floor edges: right-edge and left-edge doors, no wall stall, no capture
    resetGame(3);__parked=false;trace=10;hunted=false;noise=null;
    P.x=2620;P.hidden=true;A.x=2300;A.transformed=true;A.state='chase';A.bypass=null;syncHost();
    updateAgent(0.05);T('right edge clamped target',A.bypass&&A.bypass.targetX===2820);
    r=track(30);T('right edge safe long hidden',!dead&&r.crossedR);
    resetGame(3);trace=10;hunted=false;noise=null;
    P.x=540;P.hidden=true;A.x=820;A.transformed=true;A.state='chase';A.bypass=null;syncHost();
    updateAgent(0.05);T('left edge clamped target',A.bypass&&A.bypass.targetX===80);
    r=track(30);T('left edge safe long hidden',!dead&&r.crossedL);
    // visual: hidden body is never drawn; HIDDEN cue is; exit restores sprite
    fresh(900);var bodyDraws=0,texts=[];
    var realSprite=drawRunnerSprite;drawRunnerSprite=function(){bodyDraws++;return true;};
    gx.fillText=function(t){texts.push(String(t));};
    codeVision.on=false;renderScene(0);
    T('hidden body not drawn',bodyDraws===0&&texts.indexOf('HIDDEN')>=0);
    codeVision.on=true;renderScene(0);
    T('code vision hidden is node not body',bodyDraws===0);
    codeVision.on=false;P.hidden=false;renderScene(0);
    T('exit restores sprite',bodyDraws===1);
    drawRunnerSprite=realSprite;
    // Freed developer cannot be touched, even seen hiding
    var realDev=XtrixFreed.developerMode;XtrixFreed.developerMode=function(){return true;};
    fresh(1470);P.hidden=false;A.transformed=true;A.state='chase';A.lastSeen=1490;updateAgent(0.05);
    T('freed untouched visible',!dead&&Math.abs(A.x-P.x)>=46);
    fresh(1000);A.transformed=true;A.state='chase';A.lastSeen=1490;sim(20);
    T('freed untouched hidden',!dead);
    XtrixFreed.developerMode=realDev;
  `));
  console.log(pass+' passed, '+fail.length+' failed');
  fail.forEach(f=>console.log('FAIL',f));
  process.exit(fail.length?1:0);
})();
