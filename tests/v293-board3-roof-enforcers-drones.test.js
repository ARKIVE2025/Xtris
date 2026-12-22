/* v293: Board 3 roof enforcers only + drone lock/follow/break. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
let pass=0,fail=0;const t=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
const read=p=>fs.readFileSync(R+p,'utf8');
class El{constructor(tag){this.tagName=String(tag||'div').toUpperCase();this.style={};
  this.children=[];this._cls=new Set();this.listeners={};this.textContent='';
  this._html='';this._q={};this.disabled=false;this.width=1100;this.height=420;
  this.classList={add:(...c)=>c.forEach(x=>this._cls.add(x)),
   remove:(...c)=>c.forEach(x=>this._cls.delete(x)),contains:c=>this._cls.has(c),
   toggle:(c,f)=>{f===undefined?(this._cls.has(c)?this._cls.delete(c):this._cls.add(c)):
     (f?this._cls.add(c):this._cls.delete(c))}};}
 get className(){return [...this._cls].join(' ')}
 set className(v){this._cls=new Set(String(v).split(/\s+/).filter(Boolean))}
 get innerHTML(){return this._html}
 set innerHTML(v){this._html=v;if(v==='')this.children=[]}
 addEventListener(e,f){(this.listeners[e]=this.listeners[e]||[]).push(f)}
 appendChild(c){this.children.push(c);c.parentNode=this;return c}
 setAttribute(k,v){this[k]=v} getAttribute(k){return this[k]}
 getContext(){return new Proxy({},{get:(o,k)=>k in o?o[k]:
   k==='measureText'?()=>({width:80}):
   (String(k).startsWith('create')?()=>({addColorStop(){}}):()=>{}),
   set:(o,k,v)=>{o[k]=v;return true}})}
 getBoundingClientRect(){return {width:900,height:380,left:0,top:0}}
 setPointerCapture(){}
 querySelector(s){return this._q[s]||(this._q[s]=new El(s.includes('run')?'canvas':'div'))}
 querySelectorAll(){return []}}
const body=new El('body');
const sb={console,Math,JSON,Date,Promise,navigator:{},
  performance:{now:()=>0},setTimeout:()=>1,clearTimeout(){},
  setInterval:()=>1,clearInterval(){},
  requestAnimationFrame:()=>1,cancelAnimationFrame(){},
  Image:class{constructor(){this.complete=false;this.naturalWidth=0}},
  localStorage:{getItem:()=>null,setItem(){}},
  document:{readyState:'complete',hidden:false,body,
    documentElement:new El('html'),getElementById:()=>null,
    createElement:t2=>new El(t2),addEventListener(){}}};
sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
vm.runInContext(read('js/capabilities.js')+'\n'+read('js/runner-engine.js')+'\n'+read('js/board3.js'),sb);
const B=sb.XtrixBoard3,P=B._props,src=read('js/board3.js');
/* roof cast */
t('roof cast 10',P.roofCast.length===10);
t('roof all enforcers',P.roofCast.every(c=>c.role==='ENFORCER'));
t('roof no hotel roles',!P.roofCast.some(c=>/GUEST|BELLHOP|HOUSEKEEPING|CONCIERGE|MAINTENANCE/.test(c.role)));
t('roof enforcer art+h184',P.roofCast.every(c=>c.art==='security01'&&c.h===184));
t('roof ids unique',new Set(P.roofCast.map(c=>c.id)).size===10);
t('floor4 cast is roof',P.castForFloor(4)===P.roofCast);
t('floors1-3 hotel cast',[1,2,3].every(id=>P.castForFloor(id)===P.cast));
t('spawn uses castForFloor',src.includes('castForFloor(run.floor.id).map'));
t('cast h wins draw (184 not 114)',src.includes('var hotelArt=[n.art,n.h||(spr&&spr.h)||180]'));
/* drone constants: walk cannot shake, sprint can */
const C=P.droneConsts;
t('lock 3s',C.lock===3);t('cone 72',C.cone===72);
t('follow beats walk 182',C.follow>182);
t('sprint 296 beats follow',296>C.follow);
function drone(){return {x:1100,ph:0,cx:null,dir:1,mode:'patrol',lockT:0,coolT:0,returnX:null}}
const dt=1/60;
/* spot + follow a walking player, trace cone held */
let d=drone(),px=P.droneX(d,0),ev=P.stepDrone(d,{x:px,hidden:false,scrambleT:0},dt,0);
t('spots in cone',ev==='spot'&&d.mode==='lock'&&d.lockT===3);
let held=0;for(let i=0;i<120;i++){px+=182*dt;
  P.stepDrone(d,{x:px,hidden:false,scrambleT:0},dt,i*dt);
  if(Math.abs(px-P.droneX(d,i*dt))<72)held++;}
t('follows walker, cone held',held>110&&d.mode==='lock');
/* sprint breaks by running */
d=drone();px=P.droneX(d,0);P.stepDrone(d,{x:px,hidden:false,scrambleT:0},dt,0);
let broke=null,bt=0;for(let i=0;i<180&&!broke;i++){px+=296*dt;bt+=dt;
  broke=P.stepDrone(d,{x:px,hidden:false,scrambleT:0},dt,i*dt);}
t('sprint breaks lock',broke==='break-run'&&bt<3);
t('break sets cooldown',d.coolT>0&&d.mode==='return');
/* hide breaks */
d=drone();px=P.droneX(d,0);P.stepDrone(d,{x:px,hidden:false,scrambleT:0},dt,0);
t('hide breaks lock',P.stepDrone(d,{x:px,hidden:true,scrambleT:0},dt,dt)==='break-hide');
t('hidden never spots',(()=>{const d2=drone();
  return P.stepDrone(d2,{x:P.droneX(d2,0),hidden:true,scrambleT:0},dt,0)===null;})());
/* scrambler breaks + drone chases false signal */
d=drone();px=P.droneX(d,0);P.stepDrone(d,{x:px,hidden:false,scrambleT:0},dt,0);
t('scramble breaks lock',P.stepDrone(d,{x:px,hidden:false,scrambleT:3.5,noiseX:px+300},dt,dt)==='break-scramble');
t('drone heads to false signal',d.returnX===px+300);
t('scrambled never spots',(()=>{const d2=drone();
  return P.stepDrone(d2,{x:P.droneX(d2,0),hidden:false,scrambleT:3.5},dt,0)===null;})());
/* expiry after 3s standing in cone */
d=drone();px=P.droneX(d,0);P.stepDrone(d,{x:px,hidden:false,scrambleT:0},dt,0);
let exp=null,et=0;for(let i=0;i<240&&!exp;i++){et+=dt;
  exp=P.stepDrone(d,{x:px,hidden:false,scrambleT:0},dt,i*dt);}
t('lock expires ~3s',exp==='expire'&&et>2.9&&et<3.1);
/* cooldown blocks instant re-spot, then patrol resumes */
let respotted=false;for(let i=0;i<60;i++){
  if(P.stepDrone(d,{x:P.droneX(d,i*dt),hidden:false,scrambleT:0},dt,3+i*dt)==='spot')respotted=true;}
t('no instant re-lock in cooldown/return',!respotted);
/* wiring + copy */
t('updateDrones in run loop',src.includes('if(!frozen0)updateDrones(dt);'));
t('lock msg teaches breaks',src.includes('DRONE LOCK — RUN / HIDE / SCRAMBLE'));
t('operator roof enforcers line',src.includes('Enforcers and drones up here'));
t('trace uses cone boolean',src.includes('onCam:onCam||onDr'));
/* markers v293 */
const idx=read('index.html'),sw=read('sw.js');
t('intro v293',idx.includes('VERSION v293'));
t('title v293',idx.includes('id="titleVersion">v293'));
t('board3 query v293',idx.includes('js/board3.js?v=293'));
t('sw v293',sw.includes('jack-in-v293'));
console.log(`v293-board3-roof-enforcers-drones ${pass}/${pass+fail}`);
process.exit(fail?1:0);
