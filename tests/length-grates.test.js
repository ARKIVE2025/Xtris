/* XTRIX v96 (D.L., Dec 14 2026): Boards 1 and 3 were too short,
   Board 3 had no regular doors, decoys must restore with each floor.
   1.5x respaced floors, unmarked floor-grate hide spots in the hotel
   (regular doors stay dressing; the Operator informs, finding them
   is the player's detection work), full decoys every floor load.
   Real level data, shared engine and js/board3.js in a fake DOM. */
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
const b3src=read('js/board3.js'),gamesrc=read('js/game.js'),
      idx=read('index.html'),sw=read('sw.js');
const data={console,Math};data.window=data;data.globalThis=data;
vm.createContext(data);
vm.runInContext(read('js/runner-engine.js'),data);
[1,2,3,4].forEach(i=>vm.runInContext(read('levels/level'+i+'.js'),data));
vm.runInContext(read('js/board3-grates.js'),data);
const E=data.XtrixRunner,LEVELS=[data.LEVEL1,data.LEVEL2,data.LEVEL3,data.LEVEL4];
const LAY=game([],1).sb.XtrixBoard3._props.layouts;
const ui=g=>g.box.children[0]._q;
const gaps=a=>a.slice(1).map((x,i)=>x-a[i]);
const inBounds=(xs,w)=>xs.every(x=>x>=40&&x<=w-40);

/* --- exact approved 1.5x widths --- */
T('Board 1 widths 4140/4350/4350/3900',
  LEVELS.map(L=>L.world).join()==='4140,4350,4350,3900'&&
  LEVELS.every((L,i)=>L.world===[2760,2900,2900,2600][i]*1.5));
T('Board 3 3900 every floor',
  [1,2,3,4].every(i=>LAY[i].world===3900&&LAY[i].world===2600*1.5));

/* --- Board 1 respaced, reachable, people unchanged --- */
LEVELS.forEach(L=>{
  const exit=L.elevatorX||L.finalPhoneX,hides=L.hides.map(h=>h.x);
  T('B1 F'+L.id+' layout in bounds',inBounds([L.startX,L.escapeX,exit,
    ...L.rooms.map(r=>r[0]),...L.spots.map(s=>s.x),...hides,
    ...L.terminals.map(t=>t.x),...L.cameras.map(c=>c.x)],L.world));
  T('B1 F'+L.id+' start/escape/exit honest',
    L.startX===220&&L.escapeX===64&&exit>L.world-120&&exit-L.startX>3500);
  T('B1 F'+L.id+' 5-6 hides, spacing kept',hides.length>=5&&hides.length<=6&&
    gaps(hides).every(g=>g>=450&&g<=850)&&hides[0]-L.startX<=600&&exit-hides[hides.length-1]<=500);
  T('B1 F'+L.id+' 10 people, no duplicates added',L.workers===10);
});
T('B1 cameras/terminals scaled so Trace is not easier',
  LEVELS.map(L=>L.terminals.length+'/'+L.cameras.length).join(' ')==='4/3 4/4 4/3 3/3');
T('Security still hack 3 of 4, spread out',
  LEVELS[1].requiredHacks===3&&LEVELS[1].terminals[3].x-LEVELS[1].terminals[0].x===2800);
[LEVELS[0],LEVELS[2]].forEach(L=>T('B1 F'+L.id+' search needs real travel',
  L.spots[0].x-L.startX>=380&&L.spots[L.spots.length-1].x-L.spots[0].x>3000&&
  L.spots.length===(L.id===1?9:7)));

/* --- Board 3: own layout per floor, opposed phone leg --- */
T('B3 four different layouts',
  new Set([1,2,3,4].map(i=>JSON.stringify(LAY[i]))).size===4);
[1,2,3,4].forEach(i=>{const L=LAY[i];
  T('B3 F'+i+' layout in bounds',inBounds([120,L.doorX,L.phoneX,...L.grates,
    ...L.terms,...L.cams.map(c=>c.x),...L.slots],L.world));
  T('B3 F'+i+' 5 grates, spacing kept',L.grates.length===5&&
    gaps(L.grates).every(g=>g>=600&&g<=850)&&L.grates[0]-120<=600&&
    L.phoneX-L.grates[4]<=550);
  T('B3 F'+i+' 3 terminals, 3 cameras, 10 people',
    L.terms.length===3&&L.cams.length===3&&L.slots.length===10);
  T('B3 F'+i+' grates clear of terminals/cameras/door/phone',
    L.grates.every(x=>L.terms.every(t=>Math.abs(x-t)>=200)&&
      L.cams.every(c=>Math.abs(x-c.x)>=200)&&Math.abs(x-L.doorX)>=250&&
      Math.abs(x-L.phoneX)>=250));
  /* earned last stretch is the final ~590px (target final-170 must
     still be 420 ahead); the old 550px leg sat wholly inside it */
  T('B3 F'+i+' door-to-phone is a real run ('+(L.phoneX-L.doorX)+'px)',
    L.phoneX-L.doorX>=1300&&L.phoneX-L.doorX>590*2);
});
T('grate variants by floor',
  [1,2,3,4].map(i=>LAY[i].grate).join()==='stone,guest,stone,roof');

/* --- intercept at the new lengths (shared engine, game order) --- */
function makeState(o){
  const S={world:o.world,floor:o.floor,
    player:{x:o.start,dir:1,hidden:false,moving:true,sprinting:true,phase:0},
    people:o.slots.map(x=>({x,dir:1,phase:0,target:x,pauseT:99,speed:50,moving:false,host:false})),
    hides:o.hides,trace:o.trace,hunted:o.trace>=100,noise:null,proj:null,throws:2,
    code:{on:false,charge:100},working:false,freed:false,upgraded:false,
    pointBlank:false,trap:o.trap||'door',margin:28,intercept:{finalX:o.finalX},
    dash:0,cooldown:0,sprintT:0,events:[],onEvent:n=>S.events.push(n)};
  E.possess(S,S.people[0]);
  Object.assign(S.agent,{x:o.agentX,dir:-1,transformed:true,state:'seek',
    seekPhase:'go',lastSeen:o.agentX,bypass:null});
  return S;
}
function sprint(o){
  const S=makeState(o);let hit=null;
  for(let i=0;i<60*25&&!S.caught;i++){
    E.movePlayer(S,1,true,1/60);
    if(S.player.x>o.exitX)break;
    E.updateTrace(S,1/60,{});
    const b=S.events.length;E.updateAgent(S,1/60);
    if(S.events.slice(b).includes('intercept')){
      hit={px:S.player.x,gap:S.agent.x-S.player.x,state:S.agent.state};break;}
  }
  return {S,hit,reached:S.player.x>o.exitX};
}
LEVELS.forEach(L=>{const exit=L.elevatorX||L.finalPhoneX;
  [0,85].forEach(tr=>{const r=sprint({floor:L.id,world:L.world,start:L.startX,
      agentX:100,finalX:exit,exitX:exit-44,hides:L.hides,trace:tr,
      slots:[0,1,2,3,4,5,6].map(i=>420+(L.world-700)*i/6)});
    T('B1 F'+L.id+' trace '+tr+' full sprint intercepted fair',
      !!r.hit&&!r.reached&&r.hit.gap>=420&&r.hit.state==='glitch');});});
[1,2,3,4].forEach(i=>{const L=LAY[i];
  const a=sprint({floor:i,world:L.world,start:120,agentX:60,finalX:L.phoneX,
    exitX:L.doorX-70,hides:L.grates.map(x=>({x})),trace:0,slots:L.slots,trap:'place'});
  T('B3 F'+i+' door run intercepted at low Trace',!!a.hit&&!a.reached&&a.hit.gap>=420);
  const b=sprint({floor:i,world:L.world,start:L.doorX,agentX:L.doorX-300,
    finalX:L.phoneX,exitX:L.phoneX-70,hides:L.grates.map(x=>({x})),trace:85,
    slots:L.slots,trap:'place'});
  T('B3 F'+i+' phone leg opposed at high Trace',!!b.hit&&!b.reached&&b.hit.gap>=420);});
{const S=makeState({floor:4,world:3900,start:3400,agentX:3000,finalX:3820,
    hides:LEVELS[3].hides,trace:100,slots:[500,1200,2000,3000]});
 S.dash=2000;E.updateIntercept(S,1/60);
 T('Lobby earned last stretch kept',S.agent.x===3000&&!S.events.includes('intercept'));}

/* --- grate art: three variants, closed/open, wired, fallback --- */
T('six true-alpha WebP grate sprites',
  ['stone','stone-open','guest','guest-open','roof','roof-open'].every(k=>{
    const v=data.XTRIX_BOARD3_GRATES[k];
    return typeof v==='string'&&v.startsWith('data:image/webp;base64,')&&v.length>5000;}));
T('grate art loaded before Board 3 and precached',
  idx.indexOf('board3-grates.js')<idx.indexOf('js/board3.js')&&
  sw.includes("'js/board3-grates.js'"));
T('120x30 at the feet, code-drawn fallback, mirrored tiles kept',
  b3src.includes('hx-60,H-104,120,30')&&b3src.includes("rgba(170,140,90,.65)")&&
  b3src.includes('mirrored tiles (no seams)')&&b3src.includes('g.scale(-1,1)'));

/* --- detection work: unmarked, prompt only on one, Operator tells --- */
{const g=game([],1),r=g.run();agent(g,3000);r.x=1000;
 TEXTS=[];g.step(1);
 T('no HIDE prompt or button light off a grate',
   !TEXTS.includes('↓ HIDE')&&!ui(g)['#b3H']._cls.has('ready'));
 T('Operator informs on floor 1, no locations',
   /floor grates can hide you/.test(ui(g)['.b3-phoneBody'].textContent)&&
   !/\d{3,}/.test(ui(g)['.b3-phoneBody'].textContent));
 r.x=650;TEXTS=[];g.step(1);
 T('prompt and button only standing on a grate',
   TEXTS.includes('↓ HIDE')&&ui(g)['#b3H']._cls.has('ready'));
 r.x=800;r.codeOn=true;TEXTS=[];g.step(1);
 T('CODE VISION does not reveal grates',!TEXTS.some(t=>/GRATE/i.test(t)));}
{const codeBlock=b3src.slice(b3src.indexOf('if(run.codeOn){'),
   b3src.indexOf('/* prompts'));
 T('no grate node in CODE, no marker/glow/label drawn',
   !/grate/i.test(codeBlock)&&!b3src.includes("'GRATE'")&&
   !/shadowBlur/.test(b3src.slice(b3src.indexOf('run.grates.forEach'),
     b3src.indexOf('/* Level 1 terminals'))));
 T('How to Play grate line, regular doors stay dressing',
   idx.includes('floor grates can hide you — they are not marked')&&
   !b3src.includes('hideDoor'));}

/* --- grate hide in a chase: protection on the press --- */
{const g=game([],1),r=g.run();r.x=650;r.trace=60;
 const a=agent(g,620,{dir:1,state:'chase',transformed:true,lastSeen:650});
 g.tap('ArrowDown');g.step(1);
 T('press hides at once, 0.35s drop is only the read',
   r.hidden&&r.grateAnim&&r.grateAnim.kind==='enter'&&r.caughtT<0&&!!a.bypass);
 T('shared bypass 560 and fresh Trace -35',
   a.bypass.targetX===1210&&r.trace<27);
 g.step(7);
 T('grate closed, still hidden, no touch',r.hidden&&!r.grateAnim&&r.caughtT<0);
 let n=0;while(a.bypass&&n++<300)g.step(1);
 T('he bypasses the grate and leaves',!a.bypass&&a.x>1150&&r.hidden&&r.caughtT<0);}
/* exit: hidden through the climb, then shared grace; movement too */
{const g=game([],1),r=g.run();r.x=650;r.hidden=true;
 const a=agent(g,620,{dir:1,state:'chase',transformed:true,lastSeen:650});
 g.step(1);g.tap('ArrowDown');g.step(1);
 T('exit starts protected',r.hidden&&r.grateAnim&&r.grateAnim.kind==='exit');
 g.step(3);
 T('no capture mid-exit',r.hidden&&!!r.grateAnim&&r.caughtT<0);
 g.step(5);
 T('climb ends into exit grace',!r.hidden&&!r.grateAnim&&r.caughtT<0&&
   (!a.bypass||a.bypass.graceT>2.5));}
{const g=game([],1),r=g.run();r.x=650;r.hidden=true;agent(g,3000);
 g.key('ArrowRight');g.step(3);
 T('movement climbs out, no pop-out',r.hidden&&!!r.grateAnim&&r.x===650);
 g.step(10);g.key('ArrowRight',false);
 T('held movement runs after the climb',!r.hidden&&r.x>650);}

/* --- maintenance door is the objective only --- */
{const g=game([],1),r=g.run();r.x=r.doorX;agent(g,400);
 g.tap('ArrowDown');g.step(1);
 T('no hiding at the maintenance door',!r.hidden&&r.msg==='NO HIDING HERE');
 TEXTS=[];g.step(1);
 T('no prompt conflict at the door',
   TEXTS.includes('ENTER — PATCH LINES')&&!TEXTS.includes('↓ HIDE'));
 r.decoys=1;g.key('KeyE');g.step(1);g.key('KeyE',false);
 T('maintenance objective still opens the switchboard',!!g.state()&&!g.run());
 let guard=0;
 while(g.state()&&g.state().idx!=null&&!g.run()&&guard++<20){
   const st=g.state(),want=st.calls[st.idx][1];
   click(g.buttons().find(e=>e.className.includes('b3-jack')&&
     e.innerHTML.includes('>'+want+'<')));}
 const r2=g.run();
 T('switchboard return: same floor door, spent decoys kept',
   !!r2&&r2.patched&&r2.x===LAY[1].doorX&&r2.decoys===1);}

/* --- THROW+ traps in place on Board 3, never to a grate --- */
{const g=game([],1),r=g.run();r.x=600;r.decoy={x:1300,age:0,wait:0,pull:true};
 const a=agent(g,1320,{dir:-1,state:'chase',transformed:true,lastSeen:600});
 g.step(2);
 T('THROW+ trap in place',a.state==='trapped'&&a.x===1320&&
   !LAY[1].grates.includes(a.x)&&b3src.includes("trap:'place'"));}

/* --- decoys: full every floor load, never infinite in one --- */
{const g=game([1],2),r=g.run();
 T('B3 floor start full',r.decoys===2);
 r.decoys=0;g.tap('KeyF');g.step(1);
 T('never infinite within a floor',r.decoys===0&&!r.proj&&r.msg==='NO DECOYS');
 g.tap('KeyR');
 T('B3 restart full',g.run().decoys===2&&g.run().floor.id===2);
 const r2=g.run();r2.decoys=0;r2.x=1000;r2.clock=10;
 agent(g,1020,{dir:-1,state:'chase',transformed:true,lastSeen:1000});
 g.step(1);let n=0;while(g.run().floor.id===2&&n++<80)g.step(1);
 const r3=g.run();
 T('B3 capture: back a floor, Trace 85, +30s, decoys full, host far',
   r3.floor.id===1&&r3.trace===85&&r3.clock>=41.5&&r3.decoys===2&&
   Math.abs(r3.agent.x-r3.x)>520);}
[1,2,3,4].forEach(i=>{
  const g=game([1,2,3].slice(0,i-1),i),r=g.run();
  T('B3 F'+i+' load: 3900, own door/phone/grates, decoys full',
    r.world===3900&&r.doorX===LAY[i].doorX&&r.phoneX===LAY[i].phoneX&&
    r.grates.map(h=>h.x).join()===LAY[i].grates.join()&&r.decoys===2&&
    r.npcs.length===10);});
T('Board 1 every load path goes through full-decoy loadFloor',
  !gamesrc.includes('carryThrows')&&
  gamesrc.includes('throwsLeft=E.RULES.decoysPerFloor')&&
  gamesrc.includes('loadFloor(transition.toId)')&&   /* elevator/escape/caught */
  gamesrc.includes('loadFloor(startId||1)')&&        /* reset/replay/restart */
  gamesrc.includes('if(id===LV.id){loadFloor(id)')&& /* Freed any-floor */
  gamesrc.includes("beginTransition('elevator',id)"));
T('Board 3 capture carries no decoy penalty; fresh doors default full',
  !b3src.includes('run.decoys-1')&&!b3src.includes('decoy lost')&&
  b3src.includes('carry.decoys!=null?carry.decoys:E.RULES.decoysPerFloor')&&
  b3src.includes('decoys:run.decoys')&&              /* switchboard snap only */
  b3src.includes('door(next)')&&b3src.includes('door(f);'));
T('capture price kept',E.RULES.caughtTrace===85&&E.RULES.caughtClock===30);

/* --- v92-v95 rules untouched --- */
T('speeds/gates/timings unchanged',
  E.RULES.agentChase===297&&E.RULES.agentHunted===216&&E.RULES.sprint===296&&
  E.RULES.walk===182&&E.RULES.decoyGate===150&&E.RULES.trapTime===4.5&&
  E.RULES.decoyPassClear===90&&E.RULES.decoyPassGrace===1.0&&
  E.RULES.hideBypassDist===560&&E.RULES.hideBypassMin===4.0&&
  E.RULES.hideExitGrace===2.8&&E.RULES.decoysPerFloor===2&&
  E.dashLimit({trace:0})===1400&&Math.abs(E.dashLimit({trace:100})-430)<0.01);
T('v95 capability choice source kept',
  b3src.includes("XtrixCapabilities.has('throwPlus')")&&
  b3src.includes("XtrixCapabilities.has('pointBlank')")&&
  idx.includes('VERSION v121')&&sw.includes('jack-in-v121'));

console.log('length-grates '+pass+'/'+(pass+fail.length)+
  (fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
