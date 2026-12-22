/* XTRIX (D.L., Dec 15 2026: more NPCs on lvl 3): Board 3 gets TEN
   unique people a floor - Concierge, Bellhop, Guest 01-05,
   Housekeeping 01/02, Maintenance, no clones, role-only labels,
   and peopleOnFloor so patrol cannot thin the hotel out. Respaced
   slots on 3900 with small per-floor offsets and +-60 jitter, one
   lane, host >520, real intercept/re-possession candidates. Chase
   297, Trace, sprint heat/intercept, grates, decoys, switchboard
   and Capability unchanged. Real js/board3.js in a fake DOM plus
   the shared engine; missing new art fails by key name only. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const code=fs.readFileSync(R+'js/capabilities.js','utf8')+'\n;\n'+fs.readFileSync(R+'js/runner-engine.js','utf8')+'\n;\n'+fs.readFileSync(R+'js/board3.js','utf8');
let pass=0;const fail=[];let TEXTS=[];
const T=(n,c)=>{c?pass++:fail.push(n);};
const near=(a,b,e)=>Math.abs(a-b)<=(e||0.6);
function ctx2d(){return new Proxy({},{get:(t,k)=>k in t?t[k]:
  k==='fillText'?t=>TEXTS.push(String(t)):
  k==='measureText'?()=>({width:80}):
  (String(k).startsWith('create')?()=>({addColorStop(){}}):()=>{}),
  set:(t,k,v)=>{t[k]=v;return true}})}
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
 getContext(){return ctx2d()} getBoundingClientRect(){return {width:900,height:380,left:0,top:0}}
 setPointerCapture(){}
 querySelector(s){return this._q[s]||(this._q[s]=new El(s.includes('run')?'canvas':'div'))}
 querySelectorAll(){return []}}
function all(e,out){out=out||[];(e.children||[]).forEach(c=>{out.push(c);all(c,out)});return out}
function click(e){(e.listeners.click||[]).forEach(f=>f({preventDefault(){}}))}

function game(lines,floorId){
  let now=0,rafId=0;const rafs=new Map(),timers=[],completed=[];
  const store={'xtrix-board3-lines':JSON.stringify(lines||[]),
    'xtrix-board2-v1':JSON.stringify({v:1,done:['build'],signal:null,cleared:false}),
    'xtrix-capabilities-v1':JSON.stringify({v:1,throwPlus:true,pointBlank:false,claimed:{1:'throwPlus'}})};
  const docListeners={};
  const body=new El('body');
  const sb={console,Math,JSON,Date,Promise,navigator:{},
    performance:{now:()=>now},
    setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length},
    clearTimeout(){},setInterval:()=>1,clearInterval(){},
    requestAnimationFrame:fn=>{rafs.set(++rafId,fn);return rafId},
    cancelAnimationFrame:id=>rafs.delete(id),
    Image:class{constructor(){this.complete=false;this.naturalWidth=0}},
    localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v)},
    JackSave:{boardDone:()=>true,completeBoard:id=>completed.push(id)},
    document:{readyState:'complete',hidden:false,body,documentElement:new El('html'),
      getElementById:()=>null,createElement:t=>new El(t),
      createElementNS:(ns,t)=>new El(t),
      addEventListener:(e,f)=>{(docListeners[e]=docListeners[e]||[]).push(f)}}};
  sb.window=sb;sb.globalThis=sb;
  vm.createContext(sb);vm.runInContext(code,sb);
  sb.XtrixBoard3.open();
  const box=body.children[0];
  const g={sb,box,completed,store,timers,
    run:()=>sb.XtrixBoard3._run(),state:()=>sb.XtrixBoard3._state(),
    step(n){for(let i=0;i<(n||1);i++){now+=50;
      const cbs=[...rafs.values()];rafs.clear();cbs.forEach(f=>f(now));}},
    key(codeName,down,repeat){const e={code:codeName,repeat:!!repeat,
        target:{tagName:'BODY'},preventDefault(){}};
      (docListeners[down===false?'keyup':'keydown']||[]).forEach(f=>f(e));},
    tap(c){g.key(c);g.key(c,false)},
    buttons:()=>all(box).filter(e=>e.tagName==='BUTTON'),
    runTimers(){timers.splice(0).forEach(t=>t.fn())}};
  if(floorId){
    const b=g.buttons().find(e=>e.textContent.includes('FLOOR '+floorId+' —'));
    if(!b||b.disabled)throw new Error('floor '+floorId+' not openable');
    click(b);
  }
  return g;
}
function agent(g,x,opts){const r=g.run(),a=r.agent;
  Object.assign(a,{x,dir:1,state:'host',transformed:false,bypass:null,
    checkbackT:0,lostT:0,cycle:0,target:x,lastSeen:x},opts||{});
  a.host.x=x;return a;}


const read=p=>fs.readFileSync(R+p,'utf8');
const b3src=read('js/board3.js'),idx=read('index.html'),sw=read('sw.js');
const data={console,Math};data.window=data;data.globalThis=data;
vm.createContext(data);
vm.runInContext(read('js/runner-engine.js'),data);
vm.runInContext(read('js/npc-sprites.js'),data);
const E=data.XtrixRunner,SPR=data.XtrixNpcSprites||{};
const PROPS=game([],1).sb.XtrixBoard3._props;
const LAY=PROPS.layouts,CAST=PROPS.cast;
const gaps=a=>a.slice(1).map((x,i)=>x-a[i]);
const SLOTS={1:[420,780,1130,1490,1840,2200,2550,2910,3260,3620],
             2:[450,800,1170,1510,1880,2220,2590,2930,3300,3650],
             3:[440,780,1150,1490,1860,2200,2570,2910,3280,3620],
             4:[460,810,1160,1520,1870,2230,2580,2940,3290,3630]};

/* --- the cast: ten unique people, role-only labels --- */
T('ten people in the cast',CAST.length===10);
T('unique internal ids',
  CAST.map(c=>c.id).join()===
  'concierge,bellhop,guest01,guest02,guest03,guest04,guest05,housekeeping01,housekeeping02,maintenance01'&&
  new Set(CAST.map(c=>c.id)).size===10);
T('unique art keys, no clones',
  CAST.map(c=>c.art).join()===
  'concierge,bellhop,guest,guest02,guest03,guest04,guest05,housekeeping,housekeeping02,maintenance'&&
  new Set(CAST.map(c=>c.art)).size===10);
T('roles: concierge, bellhop, 5 guests, 2 housekeeping, maintenance',
  CAST.map(c=>c.role).join()===
  'CONCIERGE,BELLHOP,GUEST,GUEST,GUEST,GUEST,GUEST,HOUSEKEEPING,HOUSEKEEPING,MAINTENANCE');
T('visible label is the role only, never the id',
  b3src.includes("run.codeOn?(n.host?'HOST':'CODE') : n.role")&&
  !/fillText\([^)]*n\.id/.test(b3src)&&!/fillText\([^)]*n\.art/.test(b3src));
T('one lane kept, no fairness change',
  !/lane/.test(b3src.slice(b3src.indexOf('var B3_CAST'),
    b3src.indexOf('function updateNpcs')))&&
  b3src.includes('speed:42+Math.random()*26'));

/* --- art contract: fails by key name until the art is embedded --- */
CAST.forEach(c=>{
  const s=SPR[c.art];
  T('ART MISSING: '+c.art+' idle+walk WebP at honest scale',
    !!s&&s.h>=168&&s.h<=192&&['idle','walk'].every(p=>s[p]&&
      /^data:image\/webp;base64,/.test(s[p].src)&&
      s[p].ay>430&&s[p].ay<455&&typeof s[p].ax==='number'));
});
T('no clone sprites among hotel people present',
  (()=>{const ks=CAST.map(c=>c.art).filter(k=>SPR[k]);
    return new Set(ks.map(k=>SPR[k].idle.src)).size===ks.length&&
           new Set(ks.map(k=>SPR[k].walk.src)).size===ks.length;})());
T('draw uses each person own sprite and height, flat fallback kept',
  b3src.includes('var hotelArt=[n.art,n.h||(spr&&spr.h)||180]')&&
  b3src.includes('XtrixNpc.draw(g,hotelArt[0]')&&
  b3src.includes("n.role==='HOUSEKEEPING'?'#274b63'"));

/* --- slots: ten respaced on 3900, clamp can never bite --- */
[1,2,3,4].forEach(i=>{const L=LAY[i];
  T('B3 F'+i+' exact 10 slots',L.slots.join()===SLOTS[i].join());
  T('B3 F'+i+' 340-370 apart, small per-floor offsets',
    gaps(L.slots).every(g=>g>=340&&g<=370)&&
    L.slots[0]>=420&&L.slots[0]<=460&&L.slots[9]>=3620&&L.slots[9]<=3650);
  T('B3 F'+i+' no sparse screen: every 1100px window holds 2+, most 3+',
    (()=>{let three=0,all=0;
      for(let cam=0;cam<=L.world-1100;cam+=50){all++;
        const k=L.slots.filter(x=>x>=cam&&x<cam+1100).length;
        if(k<2)return false;if(k>=3)three++;}
      return three/all>=0.8;})());
  T('B3 F'+i+' slot +-60 inside the 360..world-140 clamp',
    L.slots.every(x=>x-60>=360&&x+60<=L.world-140));
  T('B3 F'+i+' worst jitter still keeps neighbours apart',
    Math.min(...gaps(L.slots))-120>=220);
  T('B3 F'+i+' host candidates >520 at start and at the door',
    [120,L.doorX].every(px=>
      L.slots.filter(x=>Math.abs(x-px)>520+60).length>=3));
  T('B3 F'+i+' far people exist wherever you stand',
    (()=>{for(let px=40;px<=3860;px+=40)
      if(L.slots.filter(x=>Math.abs(x-px)>520).length<5)return false;
      return true;})());
});
T('four floors, four slot sets',
  new Set([1,2,3,4].map(i=>LAY[i].slots.join())).size===4);
T('jitter is Board 1 +-60, spots shuffled',
  b3src.includes('slots[i]+(Math.random()*120-60)')&&
  b3src.includes('shuffle(b3Layout(run.floor.id).slots.slice())'));

/* --- runtime spawns: unique, spaced, host far, roles shuffled --- */
[1,2,3,4].forEach(i=>{
  let okAll=true,hostFar=true,spaced=true,ordinary=true;
  const conciergeSlots=new Set(),hosts=new Set();
  for(let k=0;k<16;k++){
    const r=game([1,2,3].slice(0,i-1),i).run();
    okAll=okAll&&r.npcs.length===10&&
      new Set(r.npcs.map(n=>n.id)).size===10&&
      (i===4?r.npcs.every(n=>n.role==='ENFORCER'&&n.art==='security01'):new Set(r.npcs.map(n=>n.art)).size===10)&&
      r.npcs.filter(n=>n.host).length===1&&r.agent.state==='host'&&
      !r.agent.transformed;
    hostFar=hostFar&&Math.abs(r.agent.x-r.x)>520;
    hosts.add(r.agent.host.id);
    const xs=r.npcs.map(n=>n.x).sort((a,b)=>a-b);
    /* one person per slot, each within the +-60 jitter of it */
    spaced=spaced&&xs.every((x,j)=>Math.abs(x-SLOTS[i][j])<=60)&&
      gaps(xs).every(g=>g>=219.5)&&xs[0]>=360&&xs[9]<=3900-140;
    ordinary=ordinary&&r.npcs.every(n=>n.speed>=42&&n.speed<=68&&
      n.target===n.x&&n.pauseT>=0&&n.pauseT<=2);
    const c=r.npcs.find(n=>n.id===(i===4?'enforcer01':'concierge'));
    conciergeSlots.add(SLOTS[i].findIndex(s=>Math.abs(c.x-s)<=60));
  }
  T('B3 F'+i+' 16 spawns: 10 unique, one ordinary host',okAll);
  T('B3 F'+i+' host >520 from the start every spawn',hostFar);
  T('B3 F'+i+' one per slot, spacing never collapses',spaced);
  T('B3 F'+i+' ordinary patrol speeds, no tell',ordinary);
  T('B3 F'+i+' roles shuffled, host not one learnable person',
    conciergeSlots.size>=3&&hosts.size>=3);
});

/* --- switchboard return: ten again, host far from the door --- */
{let okAll=true,hostFar=true;
 for(let k=0;k<6;k++){
  const g=game([],1),r=g.run();r.x=r.doorX;agent(g,400);
  g.key('KeyE');g.step(1);g.key('KeyE',false);
  let guard=0;
  while(g.state()&&g.state().idx!=null&&!g.run()&&guard++<20){
    const st=g.state(),want=st.calls[st.idx][1];
    click(g.buttons().find(e=>e.className.includes('b3-jack')&&
      e.innerHTML.includes('>'+want+'<')));}
  const r2=g.run();
  okAll=okAll&&!!r2&&r2.patched&&r2.npcs.length===10&&
    new Set(r2.npcs.map(n=>n.art)).size===10;
  hostFar=hostFar&&Math.abs(r2.agent.x-r2.doorX)>520;
 }
 T('post-patch respawn: ten unique people',okAll);
 T('post-patch host >520 from the maintenance door',hostFar);}

/* --- labels drawn: GUEST five times, no numbers --- */
{const g=game([],1),r=g.run();r.x=1000;r.patched=true; /* door label out of the way */
 r.npcs.forEach((n,i)=>{n.x=600+i*90;n.target=n.x;n.pauseT=9;n.moving=false;});
 Object.assign(r.agent,{x:r.agent.host.x,state:'trapped',trapT:3,transformed:false});
 TEXTS=[];g.step(1);
 T('role labels only on screen',
   TEXTS.filter(t=>t==='GUEST').length===5&&
   TEXTS.filter(t=>t==='HOUSEKEEPING').length===2&&
   TEXTS.filter(t=>t==='MAINTENANCE').length===1&&
   TEXTS.includes('CONCIERGE')&&TEXTS.includes('BELLHOP')&&
   !TEXTS.some(t=>/guest0|housekeeping0|maintenance0|GUEST 0|GUEST0/i.test(t)));}

/* --- intercept and re-possession have real people to take --- */
function makeState(i,px,agentX,opts){
  const L=LAY[i];
  const S={world:L.world,floor:i,
    player:{x:px,dir:1,hidden:false,moving:true,sprinting:true,phase:0},
    people:L.slots.map((x,j)=>({x,dir:1,id:CAST[j].id,art:CAST[j].art,
      role:CAST[j].role,phase:0,target:x,pauseT:99,speed:50,moving:false,host:false})),
    hides:L.grates.map(x=>({x})),trace:0,hunted:false,noise:null,proj:null,
    throws:2,code:{on:false,charge:100},working:false,freed:false,
    upgraded:false,pointBlank:false,trap:'place',margin:40,peopleOnFloor:true,
    intercept:{finalX:L.phoneX},dash:0,cooldown:0,sprintT:0,caught:false,
    events:[],onEvent:n=>S.events.push(n)};
  E.possess(S,S.people[0]);
  Object.assign(S.agent,{x:agentX,dir:1,transformed:true,state:'seek',
    seekPhase:'go',lastSeen:agentX,bypass:null},opts||{});
  S.agent.host.x=agentX;
  return S;
}
[1,2,3,4].forEach(i=>{
  /* a real person in the fair band (420..760 ahead) is re-possessed,
     never the old host, with the 1.1s glitch tell */
  const L=LAY[i],px=L.slots[3]-560; /* slot 4 person 560 ahead */
  const S=makeState(i,px,px-300);S.dash=2000;
  const old=S.agent.host;
  E.updateIntercept(S,1/60);
  T('B3 F'+i+' intercept re-possesses a real person ahead, fair',
    S.events.includes('intercept')&&S.agent.host!==old&&
    S.people.includes(S.agent.host)&&
    S.agent.x-px>=420&&S.agent.x-px<=760&&
    S.agent.state==='glitch'&&Math.abs(S.agent.glitchT-1.1)<1e-9&&
    S.cooldown===2.5&&S.people.filter(n=>n.host).length===1);
  /* nobody in the band: he glitches in ahead, still never closer
     than 420 - ten people make this the rare case, not the rule */
  const S2=makeState(i,L.slots[2]+80,L.slots[2]-220);
  S2.people.forEach((n,j)=>{if(j>0)n.x=3600;});S2.dash=2000;
  E.updateIntercept(S2,1/60);
  T('B3 F'+i+' no candidate: fair glitch-in kept',
    S2.events.includes('intercept')&&S2.agent.x-S2.player.x>=420);
  /* candidate coverage at spawn: most of the floor has a real
     person in the intercept band */
  let hit=0,all=0;
  for(let x=120;x<L.phoneX-590;x+=20){all++;
    if(L.slots.some(s=>s>=x+420&&s<=x+760&&s<=L.phoneX-140))hit++;}
  T('B3 F'+i+' intercept band usually holds a real person ('+
    Math.round(100*hit/all)+'%)',hit/all>=0.9);
  /* patrol re-possession: lost and far, he becomes someone far */
  const S3=makeState(i,1200,300,{state:'patrol',dir:-1,lostT:3,target:300});
  S3.player.moving=false;S3.player.sprinting=false;
  const was=S3.agent.host;
  E.updateAgent(S3,1/60);
  T('B3 F'+i+' patrol re-possession takes a far person',
    S3.agent.host!==was&&Math.abs(S3.agent.x-1200)>520&&
    S3.agent.state==='host'&&S3.people.filter(n=>n.host).length===1);
});

/* --- peopleOnFloor: long patrol never thins the hotel --- */
[1,2,3,4].forEach(i=>{
  [['host',false],['patrol',true]].forEach(([st,tr])=>{
    const S=makeState(i,1950,LAY[i].slots[0],
      {state:st,transformed:tr,target:LAY[i].slots[0],lostT:0});
    S.player.hidden=true;S.player.moving=false;S.player.sprinting=false;
    S.people.forEach(n=>{n.pauseT=0;n.target=n.x;});
    let lo=1e9,hi=-1e9,travel=0,prev=S.people.map(n=>n.x);
    for(let k=0;k<12000;k++){ /* 10 minutes at dt .05 */
      E.updatePeople(S,.05);E.updateAgent(S,.05);
      S.people.forEach((n,j)=>{lo=Math.min(lo,n.x);hi=Math.max(hi,n.x);
        travel+=Math.abs(n.x-prev[j]);prev[j]=n.x;});
      lo=Math.min(lo,S.agent.x);hi=Math.max(hi,S.agent.x);
    }
    T('B3 F'+i+' 10min '+st+' patrol: all ten + Agent stay 40..3860 ('+
      Math.round(lo)+'..'+Math.round(hi)+'), still moving',
      lo>=40&&hi<=3860&&S.people.length===10&&travel>20000&&
      S.people.every(n=>n.target>=40&&n.target<=3860));
  });
});
T('Board 3 sets peopleOnFloor, Board 1 does not',
  b3src.includes('peopleOnFloor:true')&&
  !read('js/game.js').includes('peopleOnFloor'));
{const S=makeState(1,40,65,{state:'chase',transformed:true,lastSeen:40,dir:-1});
 S.player.moving=false;S.player.sprinting=false;E.updateAgent(S,.05);
 T('on-floor bound still lets him touch-catch at the edge',
   S.caught&&S.events.includes('caught'));}
T('grates exact and unchanged',
  [1,2,3,4].map(i=>LAY[i].grates.join()).join('|')===
  '650,1350,2000,2750,3400|600,1250,1850,2550,3250|700,1400,2050,2900,3500|600,1300,1950,2700,3400');

/* --- full sprint still opposed, rules untouched --- */
[1,2,3,4].forEach(i=>{const L=LAY[i];
  const S=makeState(i,120,60);let hit=null;
  for(let k=0;k<60*25&&!S.caught;k++){
    E.movePlayer(S,1,true,1/60);
    if(S.player.x>L.doorX-70)break;
    E.updateTrace(S,1/60,{});
    const b=S.events.length;E.updateAgent(S,1/60);
    if(S.events.slice(b).includes('intercept')){
      hit={gap:S.agent.x-S.player.x,state:S.agent.state};break;}
  }
  T('B3 F'+i+' door sprint intercepted fair with ten people',
    !!hit&&hit.gap>=420&&hit.state==='glitch');});
T('chase/Trace/heat/intercept/decoy numbers unchanged',
  E.RULES.agentChase===297&&E.RULES.agentHunted===216&&E.RULES.sprint===296&&
  E.RULES.walk===182&&E.RULES.hostSpawnDist===520&&E.RULES.decoyGate===150&&
  E.RULES.trapTime===4.5&&E.RULES.decoysPerFloor===2&&
  E.RULES.hideBypassDist===560&&E.dashLimit({trace:0})===1400&&
  Math.abs(E.dashLimit({trace:100})-430)<0.01&&E.RULES.touchDist===30&&
  [1,2,3,4].map(i=>E.tune({floor:i}).sight).join()=== '320,340,370,350'&&
  E.RULES.traceBase===0.5&&E.RULES.traceSprint===0.9&&
  E.RULES.sprintGrace===1.5&&E.RULES.sprintHeatRate===8.5&&E.RULES.sprintHeatMax===38);
T('grates/switchboard/Capability wiring kept',
  b3src.includes("trap:'place'")&&b3src.includes('nearestGrate')&&
  b3src.includes("XtrixCapabilities.has('throwPlus')")&&
  b3src.includes('completeBoard(3)'));
T('v131 version/cache',idx.includes('VERSION v162')&&sw.includes('jack-in-v162')&&
  idx.includes('js/board3.js?v=162')&&idx.includes('js/npc-sprites.js?v=162'));


/* --- v131: NPC geometry after cycle install (D.L. Dec 16) --- */
{ const gdata={console,Math};gdata.window=gdata;gdata.globalThis=gdata;
  vm.createContext(gdata);
  vm.runInContext(read('js/npc-sprites.js'),gdata);
  vm.runInContext(read('js/cycle-sprites.js'),gdata);
  const SPR2=gdata.XtrixNpcSprites;
  const cycleKeys=['bellhop','guest02','guest03','guest04','guest05',
    'housekeeping','housekeeping02'];
  const baseKeys=['concierge','guest','maintenance'];
  T('v131 cycle NPC frames carry truthful ay=300 (300px frames)',
    cycleKeys.every(k=>['idle','walk'].every(pose=>
      SPR2[k][pose].ay===300&&!!SPR2[k][pose].src)));
  T('v131 base NPC frames keep ay~440',
    baseKeys.every(k=>['idle','walk'].every(pose=>
      SPR2[k][pose].ay>=437&&SPR2[k][pose].ay<=447)));
  /* drawn height = ay * (h/ay) = h, sole offset 0, for all ten */
  T('v131 all ten Board 3 people draw at cast height, soles on floor',
    CAST.every(c=>['idle','walk'].every(pose=>{
      const d=SPR2[c.art][pose],h=SPR2[c.art].h;
      const scale=h/(SPR2[c.art].idle.ay||440);
      return Math.abs(d.ay*scale-h)<2;})));
  const npcSrc=read('js/npc-sprites.js');
  T('v131 draw scales by frame anchor, image cache per frame',
    npcSrc.includes('var s=targetH/((p.idle&&p.idle.ay)||440);')&&
    npcSrc.includes('var k=d.src;')); }

/* --- v131: sprint exploit regressions, Boards 1 and 3 --- */
function sprintState(b3,agentX,opts){
  const n=b3?10:7,world=b3?3900:4140;
  const people=Array.from({length:n},(_,i)=>({x:500+i*400,dir:1,
    phase:0,target:500+i*400,pauseT:99,speed:50,moving:false,host:false}));
  const S={world,floor:1,
    player:{x:120,dir:1,hidden:false,moving:true,sprinting:true,phase:0},
    people,hides:[],trace:0,hunted:false,noise:null,proj:null,throws:2,
    code:{on:false,charge:100},working:false,freed:false,
    upgraded:false,pointBlank:false,trap:b3?'place':'door',
    margin:b3?40:28,peopleOnFloor:b3,
    intercept:{finalX:world-120},dash:0,cooldown:0,sprintT:0,
    caught:false,events:[],onEvent:nm=>S.events.push(nm)};
  E.possess(S,people[0]);
  Object.assign(S.agent,{x:agentX,dir:1,state:'host',
    transformed:false,bypass:null,checkbackT:0,target:agentX},opts||{});
  S.agent.host.x=agentX;
  return S;
}
[true,false].forEach(b3=>{
  const tag=b3?'B3':'B1';
  /* host far ahead: continuous sprint must be cut in by the
     intercept at designed tolerance, not 6s/~1776px unopposed */
  { const S=sprintState(b3,2400);let t=0,hit=null;
    for(;t<8&&!S.caught;t+=1/60){
      E.movePlayer(S,1,true,1/60);E.updateTrace(S,1/60,{});
      E.updatePeople(S,1/60);
      const b=S.events.length;E.updateAgent(S,1/60);
      if(S.events.slice(b).includes('intercept')){hit=t;break;}
    }
    T(tag+' far-ahead host: sprint intercepted before 6s (t='+
      (hit==null?'never':hit.toFixed(2))+'s, travelled '+
      Math.round(S.player.x-120)+'px)',
      hit!=null&&hit<6&&S.player.x-120<1776&&
      S.agent.x-S.player.x>=420); }
  /* sprint straight into the host: grab, never pass through */
  { const S=sprintState(b3,900);let t=0;
    for(;t<8&&!S.caught&&S.player.x<2000;t+=1/60){
      E.movePlayer(S,1,true,1/60);E.updateTrace(S,1/60,{});
      E.updatePeople(S,1/60);E.updateAgent(S,1/60);}
    T(tag+' sprint into host: caught, not through him',
      S.caught&&S.player.x<1100); }
  /* contact during glitch / check-back is a grab too */
  [['glitch',{state:'glitch',glitchT:1,transformed:false}],
   ['checkback',{state:'seek',transformed:true,checkbackT:1.2}],
   ['host',{state:'host',transformed:false}]].forEach(([nm,opts])=>{
    const S=sprintState(b3,600,opts);
    S.player.x=585;E.updateAgent(S,1/60);
    T(tag+' contact in '+nm+' state: caught',S.caught); });
  /* exemptions: hidden, eligible decoy, trapped, bypass grace */
  { const S=sprintState(b3,600,{state:'chase',transformed:true});
    S.player.x=585;S.player.hidden=true;E.updateAgent(S,1/60);
    T(tag+' hidden contact: no capture',!S.caught); }
  { const S=sprintState(b3,600,{state:'chase',transformed:true});
    S.player.x=585;S.noise={x:900,pull:true,age:0,wait:0};
    E.updateAgent(S,1/60);
    T(tag+' eligible decoy pass-by contact: no capture',!S.caught); }
  { const S=sprintState(b3,600,{state:'trapped',transformed:true,
      trapT:4.5});
    S.player.x=585;E.updateAgent(S,1/60);
    T(tag+' trapped contact: no capture',!S.caught); }
  { const S=sprintState(b3,600,{state:'bypass',transformed:true});
    S.agent.bypass={hideX:585,dir:1,t:1,graceT:2,targetX:1145};
    S.player.x=585;E.updateAgent(S,1/60);
    T(tag+' bypass-grace contact: no capture',!S.caught); }
  /* Freed/dev: sprint must not surf the host to the finish */
  { const S=sprintState(b3,900,{state:'host'});S.freed=true;
    let maxGap=-1e9;
    for(let t=0;t<20&&S.player.x<S.world-200;t+=1/60){
      E.movePlayer(S,1,true,1/60);E.updateTrace(S,1/60,{});
      E.updatePeople(S,1/60);E.updateAgent(S,1/60);
      maxGap=Math.max(maxGap,S.agent.x-S.player.x);}
    T(tag+' Freed sprint: host not pushed to finish (agent x='+
      Math.round(S.agent.x)+', player x='+Math.round(S.player.x)+')',
      !S.caught&&S.agent.x<S.world-400); }
});

console.log('board3-npcs '+pass+'/'+(pass+fail.length)+
  (fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
