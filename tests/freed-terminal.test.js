/* XTRIX Freed elevator terminal regression (Dec 13: "No. Haven't seen
   it open"). Real-play states the mocked V1 suite never covered:
   objective not done, L1-L4 buttons, pre-v35 profile, offline/backend
   down with a server-confirmed cache, guest, registered non-Freed,
   mode off, wrong board. node tests/freed-terminal.test.js */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
let pass=0;const fail=[];
function T(name,cond){cond?pass++:fail.push(name);}
let sandbox_store=null;
/* ---- VM harness ---- */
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
  const els={},store=Object.assign({},opts.store||{}),timers=[]; sandbox_store=store;
  const sandbox={console,Math,JSON,Date,Promise,Event:class{constructor(t){this.type=t}},
    performance:{now:()=>0},
    setTimeout:(fn,ms)=>{timers.push({fn,ms:ms||0});return timers.length},
    clearTimeout(){},setInterval:()=>0,clearInterval(){},
    requestAnimationFrame:()=>0,cancelAnimationFrame(){},navigator:{},screen:{},
    localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]},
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

function authMock(uid){
  let cb=null;const user={uid:uid||'u1',getIdToken:()=>Promise.resolve('tok')};
  const a={onAuthStateChanged:f=>{cb=f;},signInWithPopup:()=>{cb(user);return Promise.resolve({user});},signOut:()=>Promise.resolve()};
  return {apps:[1],initializeApp(){},auth:Object.assign(()=>a,{GoogleAuthProvider:function(){}})};
}
function backend(profile){
  return (url,init)=>{const b=JSON.parse(init.body);
    const r=(ok,d)=>Promise.resolve({ok,json:()=>Promise.resolve(d)});
    if(b.action==='syncSave')return r(true,Object.assign({save:{v:1,unlocked:[1,2,3,4],best:{},settings:{}}},profile));
    if(b.action==='listSuggestions')return r(true,{suggestions:[]});
    return r(false,{error:'unknown_action'});};
}
const WAIT=`await new Promise(r=>{let n=0;const i=()=>{n++>60?r():Promise.resolve().then(i)};i();});`;
const OPEN=`!document.getElementById('freedTerminal').classList.contains('hidden')`;
(async()=>{
  // 1 pre-v35: freed:true, freedBoard missing; objective NOT done
  {const s=makeSandbox({firebase:authMock(),fetch:backend({freed:true,freedName:'DL'}),store:{'xtrix-freed-mode-v2':'on'}});
   collect('pre-v35',await run(s,`
     await XtrixFreed.signIn();${WAIT}
     T('dev mode',XtrixFreed.developerMode());
     T('normalize 0/missing',XtrixFreed.normalizeFreedBoard(0)===1&&XtrixFreed.normalizeFreedBoard(undefined)===1&&XtrixFreed.normalizeFreedBoard(2)===2);
     gameRunning=true;resetGame(1);park();
     T('objective not done',!objectiveDone());
     P.x=LV.elevatorX;step(1);
     T('lift still rides for Freed',transition&&transition.devRide);
     step(30);T('terminal opens from game loop',${OPEN});
     document.getElementById('freedSkip').listeners.click[0]();step(30);
     T('skip arrives floor2',!transition&&LV.id===2);
     // L-button route
     T('goFloor is a ride',XtrixFreedGame.goFloor(4)&&transition.devRide);
     step(30);T('terminal on L-button ride',${OPEN});
     document.getElementById('freedSkip').listeners.click[0]();step(30);
     T('arrives lobby',LV.id===4);
     // per-board intent preserved
     window.XTRIX_BOARD=2;T('no Board2 powers',!XtrixFreed.developerMode()&&/BOARD 1/.test(XtrixFreed.terminalLockReason()));
     window.XTRIX_BOARD=1;T('Board1 back',XtrixFreed.developerMode()&&XtrixFreed.terminalLockReason()===null);
   `));}
  // 2 freedBoard:0 stray
  {const s=makeSandbox({firebase:authMock(),fetch:backend({freed:true,freedBoard:0}),store:{'xtrix-freed-mode-v2':'on'}});
   collect('board0',await run(s,`await XtrixFreed.signIn();${WAIT}
     T('0 does not lock Board1',XtrixFreed.developerMode());`));}
  // 3 offline/backend down, server-confirmed cache for same uid
  {const s=makeSandbox({firebase:authMock('u9'),
     store:{'xtrix-freed-mode-v2':'on','xtrix-freed-profile':JSON.stringify({uid:'u9',freed:true,freedBoard:1,freedName:'DL'})}});
   collect('offline',await run(s,`
     await XtrixFreed.signIn();${WAIT}
     T('cached Freed survives backend down',XtrixFreed.developerMode());
     gameRunning=true;resetGame(1);park();P.x=LV.elevatorX;step(31);
     T('terminal opens offline',${OPEN});
     ${WAIT}
     T('offline said gracefully',/unreachable/.test(document.getElementById('freedFormMsg').textContent));
     document.getElementById('freedSkip').listeners.click[0]();step(30);
     T('offline skip works',!transition&&LV.id===2);`));}
  // 4 guest: 3s ride, reason, locked lift without objective
  {const s=makeSandbox();
   collect('guest',await run(s,`
     T('guest reason',/JACK IN WITH GOOGLE/.test(XtrixFreed.terminalLockReason()));
     gameRunning=true;resetGame(1);park();P.x=LV.elevatorX;step(5);
     T('guest lift still objective-locked',!transition);
     clearFloor1();park();P.x=LV.elevatorX;step(1);
     T('guest old 3s ride',transition&&transition.dur===3.0&&!transition.devRide);
     __runTimers(950);
     T('dark panel says why',/JACK IN WITH GOOGLE/.test(document.getElementById('gameMsg').textContent));
     step(80);T('guest arrives',LV.id===2);`));}
  // 5 registered non-Freed + mode-off Freed reasons
  {const s=makeSandbox({firebase:authMock(),fetch:backend({freed:false})});
   collect('nonfreed',await run(s,`await XtrixFreed.signIn();${WAIT}
     T('not freed',!XtrixFreed.developerMode()&&/CLEAR BOARD 1/.test(XtrixFreed.terminalLockReason()));`));}
  {const s=makeSandbox({firebase:authMock(),fetch:backend({freed:true,freedBoard:1}),
     store:{'xtrix-freed-mode':'on'}});
   collect('modeoff',await run(s,`await XtrixFreed.signIn();${WAIT}
     T('v133 default off, old key ignored',!XtrixFreed.developerMode()&&/DEVELOPER MODE IS OFF/.test(XtrixFreed.terminalLockReason()));`));}
  // 6 wrong-uid cache grants nothing
  {const s=makeSandbox({firebase:authMock('other'),
     store:{'xtrix-freed-profile':JSON.stringify({uid:'u9',freed:true,freedBoard:1})}});
   collect('uid',await run(s,`await XtrixFreed.signIn();${WAIT}
     T('other uid cache ignored',!XtrixFreed.isFreed());`));}
  // 7 D.L. Dec 18: guest feedback ride into Board 1 Level 4
  {const calls=[];
   const fetchMock=(url,init)=>{const b=JSON.parse(init.body);calls.push({url,b});
     const r=(ok,d)=>Promise.resolve({ok,json:()=>Promise.resolve(d)});
     if(String(url).includes('xtrixOperator'))return r(true,{text:'Talk to me. What felt wrong in there?'});
     if(b.action==='submitElevatorFeedback')
       return r(true,{suggestion:{id:'g1',status:'pending',title:b.title,details:b.details}});
     return r(false,{error:'unknown_action'});};
   const s=makeSandbox({fetch:fetchMock});
   collect('guest-l4-feedback',await run(s,`
     setInterval=(fn)=>{for(let i=0;i<300;i++)fn();return 0;};
     gameRunning=true;resetGame(3);park();
     P.x=spots[objIdx].x;keys={KeyE:true};step(60);keys={};
     T('drive found, objective done',objectiveDone());
     park();P.x=LV.elevatorX;step(1);
     T('feedback ride holds the car',transition&&transition.devRide&&transition.feedbackRide);
     step(30);T('feedback terminal opens for guest',${OPEN});
     T('ctx is SERVERS ride',transition.ctx.feedback&&transition.ctx.floorId===3&&transition.ctx.floorNo===5);
     T('guided Q1 controls asked',/First: controls/.test(document.getElementById('freedCli').textContent));
     T('asked flag set on open',JackSave.flag('elevatorFeedbackAsked'));
     document.getElementById('freedTitle').value='Agent too fast';
     document.getElementById('freedDetails').value='Sprint heat bites before I can hide.';
     document.getElementById('freedSubmit').listeners.click[0]();${WAIT}
     T('guest feedback PENDING',/PENDING/.test(document.getElementById('freedFormMsg').textContent));
     document.getElementById('freedSkip').listeners.click[0]();step(30);
     T('skip arrives Lobby L4',!transition&&LV.id===4);
     resetGame(3);park();beginTransition('elevator',4);
     T('replay ride never asks again',transition&&!transition.feedbackRide&&!transition.devRide);
   `));
   const op=calls.find(c=>String(c.url).includes('xtrixOperator'));
   T('guided opening is client-led, no open elevator event',!op||op.b.event!=='elevator');
   const fb=calls.find(c=>c.b.action==='submitElevatorFeedback');
   T('guest submit queued via feedback action',!!fb&&fb.b.context.floorId===3&&fb.b.context.feedbackElevator===true);
  }
  console.log(pass+' passed, '+fail.length+' failed');
  fail.forEach(f=>console.log('FAIL',f));process.exit(fail.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
