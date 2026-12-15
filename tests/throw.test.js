/* XTRIX THROW skill tests: node tests/throw.test.js
   Real js/game.js in a fake DOM: basic noise on a fresh level 1,
   the trap after level 1 is passed, full duration, Lobby, replay. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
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
 setAttribute(k,v){this[k]=v} getAttribute(k){return this[k]}
 getContext(){return ctx2d()} getBoundingClientRect(){return {width:900,height:380}}
 querySelector(){return null} querySelectorAll(){return []}}
const els={},store={};
const sb={console,Math,JSON,Date,Promise,Event:class{constructor(t){this.type=t}},
  performance:{now:()=>0},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},
  requestAnimationFrame:()=>0,cancelAnimationFrame(){},navigator:{},screen:{},
  localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v)},
  document:{readyState:'complete',hidden:false,body:new El('body'),documentElement:new El('html'),
    getElementById:id=>els[id]||(els[id]=new El(id)),createElement:()=>new El(),
    querySelector:s=>els['q:'+s]||(els['q:'+s]=new El(s)),querySelectorAll:()=>[],addEventListener(){}}};
sb.window=sb;sb.window.addEventListener=()=>{};sb.window.devicePixelRatio=1;
sb.window.getComputedStyle=()=>({display:'none'});sb.__els=els;
vm.createContext(sb);
const files=['js/save.js','js/capabilities.js','js/phone.js','levels/level1.js','levels/level2.js',
  'levels/level3.js','levels/level4.js','js/overlay.js','js/runner-engine.js','js/game.js'];
vm.runInContext(files.map(f=>fs.readFileSync(R+f,'utf8')).join('\n;\n')+`
let __p=0,__f=[];function T(n,c){c?__p++:__f.push(n)}
function agentAt(x,px){A.x=x;A.dir=px>x?-1:1;A.state='patrol';A.transformed=true;
  A.bypass=null;A.target=x;A.lostT=0;P.x=px;P.hidden=false;trace=10;hunted=false;syncHost();}
/* Fresh level 1: basic THROW really throws */
JackSave.reset();resetGame(1);gameRunning=true;
T('fresh L1 is basic',!throwUpgraded()&&document.getElementById('tT').textContent==='THROW');
P.x=1000;P.dir=1;A.x=200;A.state='host';A.transformed=false;syncHost();
throwDecoy();
T('L1 throw decrements and flies facing',throwsLeft===1&&!!proj&&proj.x1===1300);
for(let i=0;i<12;i++)updateGame(0.05);
T('L1 puck becomes live noise',!proj&&!!noise&&noise.x===1300);
/* Basic contact: investigates, no trap */
resetGame(1);gameRunning=true;agentAt(1300,600);noise={x:1300,age:0,wait:0};
updateAgent(0.05);
T('basic pull holds at the noise (v92)',A.state==='decoy'&&!!noise);
for(var bi=0;bi<30;bi++)updateAgent(0.05);
T('basic bait is a search, not a trap',A.state==='seek'&&!noise&&A.lastSeen===1300);
/* Passing level 1: elevator cue + save progression */
resetGame(1);gameRunning=true;beginTransition('elevator',2);
for(let i=0;i<80&&transition;i++)updateTransition(0.05);
T('elevator passes L1, trap still locked (v80)',LV.id===2&&JackSave.isUnlocked(2)&&!throwUpgraded());
/* The chosen capability is what earns the trap: the Capability
   program being done alone is not THROW+ ownership (v95). */
localStorage.setItem('xtrix-board2-v1',JSON.stringify({v:1,done:['build'],signal:null,cleared:false}));
T('build done alone is not THROW+',!throwUpgraded());
localStorage.setItem('xtrix-capabilities-v1',JSON.stringify({v:1,throwPlus:true,pointBlank:false,claimed:{1:'throwPlus'}}));
resetGame(2);gameRunning=true;
T('chosen THROW+ earns the trap',throwUpgraded()&&
  document.getElementById('tT').textContent==='THROW+');
/* Level 2 trap: full 4.5s despite sight and close presence */
resetGame(2);gameRunning=true;agentAt(1300,500);noise={x:1300,age:0,wait:0};
updateAgent(0.05);
T('L2 contact traps behind a door',A.state==='trapped'&&A.trapT===4.5&&
  hides.some(h=>h.x===A.x));
var doorX=A.x;P.x=A.x+20;P.hidden=false;A.dir=1;hunted=true;trace=100;
for(let i=0;i<88;i++)updateAgent(0.05); /* 4.4s in his face */
T('sight/close cannot cancel or capture',A.state==='trapped'&&A.x===doorX&&!dead&&caughtT<0);
P.x=200;hunted=false;trace=10; /* step away: after the trap he is dangerous again */
for(let i=0;i<4;i++)updateAgent(0.05);
T('he forces out after 4.5s',A.state==='patrol');
/* Lobby intercept cannot teleport him out of the trap */
resetGame(4);gameRunning=true;agentAt(900,1200);A.state='trapped';A.trapT=3;
P.moving=true;P.dir=1;lobbyDash=99999;lobbyCooldown=0;
updateAgent(0.05);
T('Lobby trap holds, no re-possess',A.state==='trapped'&&A.x===900&&!dead);
/* Replay level 1 keeps the upgrade */
resetGame(1);gameRunning=true;
T('L1 replay is THROW+',throwUpgraded()&&document.getElementById('tT').textContent==='THROW+');
agentAt(1300,600);noise={x:1300,age:0,wait:0};updateAgent(0.05);
T('L1 replay traps',A.state==='trapped'&&A.trapT===4.5);
/* Freed (normal play) has it even on a fresh save */
JackSave.reset();
window.XtrixFreed={developerMode:()=>false,isFreed:()=>true,frozen:()=>false,closeElevator:()=>{},refreshHud:()=>{}};
resetGame(1);gameRunning=true;
T('Freed upgraded from the start',throwUpgraded());
agentAt(1300,600);noise={x:1300,age:0,wait:0};updateAgent(0.05);
T('Freed trap works',A.state==='trapped');
delete window.XtrixFreed;
/* Count/rules unchanged */
JackSave.reset();resetGame(1);gameRunning=true;P.x=1000;P.dir=-1;
throwDecoy();T('2 a floor, facing throw left too',throwsLeft===1&&proj.x1===700);
window.__r={pass:__p,fail:__f};
`,sb);
const r=sb.__r;
console.log('throw '+r.pass+'/'+(r.pass+r.fail.length)+(r.fail.length?' FAIL: '+r.fail.join('; '):''));
process.exit(r.fail.length?1:0);
