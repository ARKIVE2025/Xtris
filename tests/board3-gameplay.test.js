/* XTRIX Board 3 gameplay parity (D.L., Dec 13: "Ensure it operates
   like board 1"): real js/board3.js in a fake DOM, frames driven by
   hand. Host vision/transform, chase-to-last-seen, search/give-up,
   hide bypass/grace/check-back, CODE charge, THROW+ trap, capture,
   wrong-jack lock, EXIT loop, end exit every floor (v170). */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const code=fs.readFileSync(R+'js/capabilities.js','utf8')+'\n;\n'+fs.readFileSync(R+'js/runner-engine.js','utf8')+'\n;\n'+fs.readFileSync(R+'js/board3.js','utf8');
let pass=0;const fail=[];
const T=(n,c)=>{c?pass++:fail.push(n);};
const near=(a,b,e)=>Math.abs(a-b)<=(e||0.6);
function ctx2d(){return new Proxy({},{get:(t,k)=>k in t?t[k]:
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
  a.host.x=x;
  /* park the second host far away unless a test drives it itself */
  const b=r.agents&&r.agents[1];
  if(b&&!(opts&&opts.keepSecond)){
    const px=[350,1950,3650].sort((u,v)=>
      Math.min(Math.abs(v-r.x),Math.abs(v-x))-
      Math.min(Math.abs(u-r.x),Math.abs(u-x)))[0];
    Object.assign(b,{x:px,dir:px<r.x?-1:1,state:'host',transformed:false,
      bypass:null,checkbackT:0,lostT:0,cycle:4,target:px,lastSeen:px});
    b.host.x=px;}
  return a;}

/* --- spawn + Trace pace: no Trace-55 omniscient chaser --- */
{const g=game([],1),r=g.run();
 T('two secret hosts from floor start, distinct, far, ordinary',
   r.npcs.filter(n=>n.host).length===2&&r.agents.length===2&&
   r.agents[0].host!==r.agents[1].host&&
   r.agents.every(a=>a.state==='host'&&!a.transformed&&
     Math.abs(a.x-r.x)>520)&&
   Math.abs(r.agents[0].x-r.agents[1].x)>=1200);
 agent(g,2400);g.step(20);
 T('Trace is Board 1 base 0.5/s, nobody summoned',
   near(r.trace,0.5,0.05)&&r.agent.state==='host');
 r.trace=54;g.step(4);
 T('Trace 55 alone transforms nobody',r.agent.state==='host');}

/* --- vision: facing only, point-blank, Trace 75, hidden exempt --- */
{const g=game([],1),r=g.run();r.x=1000;
 const a=agent(g,1300,{dir:1,cycle:4});g.step(1);
 T('host facing away at 300px does not see you',a.state==='host');
 a.dir=-1;g.step(1);
 T('facing sight (320) glitches, 1.0s on Floor 1',
   a.state==='glitch'&&near(a.glitchT,1.0,0.01));
 g.step(21);
 T('transform finishes into a chase',a.transformed&&a.state==='chase');}
{const g=game([],1),r=g.run();r.x=1000;const a=agent(g,1050,{dir:1});g.step(1);
 T('point-blank <72 any direction',a.state==='glitch');}
{const g=game([],1),r=g.run();r.trace=75;const a=agent(g,2400);g.step(1);
 T('Trace >=75 transforms the host',a.state==='glitch');}
{const g=game([],1),r=g.run();r.x=2000;r.hidden=true;r.trace=90;
 const a=agent(g,400);g.step(10);
 T('hidden: high Trace waits, no summon, no bypass',
   a.state==='host'&&!a.bypass&&r.caughtT<0);}
{const g=game([1,2],3),r=g.run();r.x=1000;
 const a=agent(g,1350,{dir:-1});g.step(1);
 T('Floor 3 table: sight 370, transform 0.65s',
   a.state==='glitch'&&near(a.glitchT,0.65,0.01));}

/* --- chase to last-seen, hunted live, search and give up --- */
{const g=game([],1),r=g.run();r.x=1200;
 const a=agent(g,1000,{dir:1,state:'chase',transformed:true,lastSeen:1200});
 g.step(1);
 T('chase 297 (v91)',near(a.x,1014.85,0.1));
 r.x=400; /* gone, behind him: he searches 1200, not your address */
 const x0=a.x;g.step(10);
 T('unseen breaks chase to a search of last-seen',
   a.state==='seek'&&a.x>x0&&a.lastSeen===1200);}
{const g=game([],1),r=g.run();r.x=1200;r.trace=100;r.hunted=true;
 const a=agent(g,1000,{dir:1,state:'chase',transformed:true,lastSeen:1200});
 g.step(1);T('hunted chase 216 live (v90)',near(a.x,1010.8,0.1));}
{const g=game([],1),r=g.run();r.x=2600;r.trace=50;
 const a=agent(g,1000,{dir:-1,state:'chase',transformed:true,lastSeen:1000});
 let n=0;while(a.state!=='patrol'&&n++<200)g.step(1);
 T('search: go/look/check/look, then give up far, Trace -35',
   a.state==='patrol'&&a.target===200&&r.trace<25&&n>40&&r.caughtT<0);}

/* --- hide: bypass, grace, check-back, no camp, no farm --- */
{const g=game([],1),r=g.run();r.x=2000;r.hidden=true;r.trace=60;
 const a=agent(g,1700,{dir:1,state:'chase',transformed:true,lastSeen:2000});
 g.step(1);
 T('bypass 560 beyond the grate, fresh Trace -35',
   !!a.bypass&&a.bypass.targetX===2560&&near(r.trace,25,0.2));
 let n=0;while(a.bypass&&n++<300)g.step(1);
 T('he walks past the grate and leaves: no camp, no touch',
   !a.bypass&&a.x>2500&&a.state==='patrol'&&r.caughtT<0&&r.hidden);}
{const g=game([],1),r=g.run();r.x=2000;r.hidden=true;
 const a=agent(g,1700,{dir:1,state:'chase',transformed:true,lastSeen:2000});
 g.step(4);g.tap('ArrowDown');g.step(9);
 T('leaving during bypass guarantees 2.8s grace',
   !r.hidden&&!!a.bypass&&a.bypass.graceT>2.5);
 r.trace=50;g.tap('ArrowDown');g.step(1);
 T('re-hiding restarts the bypass but cannot farm -35',
   r.hidden&&!!a.bypass&&r.trace>49);}
{const g=game([],1),r=g.run();r.x=2050;
 const a=agent(g,2200,{dir:1,state:'bypass',transformed:true});
 a.bypass={hideX:2000,dir:1,t:1,graceT:2,targetX:2560};g.step(1);
 T('following him out: check-back, 1.2s stand, then seek',
   !a.bypass&&a.state==='seek'&&near(a.checkbackT,1.2,0.01));
 const x0=a.x;g.step(10);
 T('check-back stand cannot touch or move',a.x===x0&&r.caughtT<0);}
{const g=game([],1),r=g.run();r.x=2000;r.hidden=true;agent(g,400);
 g.key('ArrowRight');g.step(12);g.key('ArrowRight',false);
 T('movement unhides (no running while hidden)',!r.hidden&&r.x>2000);}

/* --- CODE charge --- */
{const g=game([],1),r=g.run();agent(g,2400);
 g.tap('KeyC');g.step(20);
 T('CODE drains 25/s and adds Trace',r.codeOn&&r.codeCharge>73&&
   r.codeCharge<78&&r.trace>1.5);
 g.tap('KeyC');g.step(1);const c0=r.codeCharge;g.step(20);
 T('CODE recharges 8/s while off',!r.codeOn&&near(r.codeCharge-c0,8,0.6));
 r.codeCharge=20;g.tap('KeyC');g.step(1);
 T('CODE needs 25 to start',!r.codeOn);
 r.codeCharge=25;g.tap('KeyC');g.step(1);
 T('CODE starts at 25',r.codeOn);}

/* --- THROW+: flight, clamp, sight beats noise, full 4.5s trap --- */
{const g=game([],1),r=g.run();r.x=1000;r.face=1;agent(g,2400);
 g.tap('KeyF');g.step(1);
 T('throw 300px facing, 2 a floor, in flight',
   r.decoys===1&&!!r.proj&&r.proj.x1===1300&&!r.decoy);
 g.step(10);
 T('0.45s flight becomes noise',!r.proj&&!!r.decoy&&r.decoy.x===1300);
 r.decoy.age=10;g.step(1);
 T('noise expires at 10s',!r.decoy);
 r.x=3800;g.tap('KeyF');g.step(1);
 T('throw clamped to the floor',r.proj.x1===3860);}
{const g=game([],1),r=g.run();r.x=1080;r.decoy={x:700,age:0};
 const a=agent(g,1000,{dir:1,state:'patrol',transformed:true});g.step(1);
 T('point-blank sight (<150) beats the decoy',a.state==='chase');}
{const g=game([],1),r=g.run();r.x=600;r.decoy={x:1300,age:0};
 const a=agent(g,1700,{dir:1,state:'chase',transformed:true,lastSeen:600});
 g.step(1);
 T('decoy from 150+ breaks the chase, investigate 156',
   a.state==='decoy'&&near(a.x,1700-7.8,0.1));
 let n=0;while(a.state!=='trapped'&&n++<200)g.step(1);
 T('contact traps him',a.state==='trapped'&&near(a.trapT,4.5,0.01));
 r.x=a.x+10;r.trace=100;r.hunted=true;g.step(88); /* 4.4s in his face */
 T('full 4.5s: sight/close/hunted cannot cancel or capture',
   a.state==='trapped'&&r.caughtT<0);
 r.x=300;r.hunted=false;r.trace=10;g.step(4);
 T('expiry patrols far, not instant chase',a.state==='patrol');}
{const g=game([],1),r=g.run();r.x=120;r.decoy={x:1300,age:0};
 const a=agent(g,1310);g.step(5);
 T('untransformed host never investigates or traps',a.state==='host');}

/* --- capture: grab freeze, back a floor, real +30s --- */
{const g=game([1],2),r=g.run();r.x=1000;r.clock=10;
 agent(g,1020,{dir:-1,state:'chase',transformed:true,lastSeen:1000});
 g.step(1);
 T('touch <30 grabs, no instant teleport',
   g.run().caughtT>=0&&g.run().floor.id===2);
 g.step(20);
 T('grab freeze holds ~1.7s',g.run().floor.id===2);
 let n=0;while(g.run().floor.id===2&&n++<60)g.step(1);
 const r2=g.run();
 T('caught: back a floor, Trace 40, +30s real, decoys full, host far',
   r2.floor.id===1&&r2.trace===40&&r2.clock>=41.5&&r2.clock<43&&
   r2.decoys===2&&r2.agents.every(a=>Math.abs(a.x-r2.x)>520)&&r2.caught===1);}
{const g=game([],1),r=g.run();r.x=1000;r.terms[0].hacked=true;r.decoy={x:500,age:0};
 agent(g,1020,{dir:-1,state:'chase',transformed:true,lastSeen:1000});
 g.step(1);let n=0;while(g.run()===r&&n++<80)g.step(1);
 const r2=g.run();
 T('Floor 1 capture fully reloads the floor',
   r2!==r&&r2.floor.id===1&&r2.x===120&&!r2.terms[0].hacked&&
   !r2.decoy&&r2.trace===40);}

/* --- switchboard: wrong-jack lock/generation, Trace persists --- */
function board(g){
  const r=g.run();r.x=2350;r.trace=60;r.clock=5;r.decoys=1;
  r.terms[0].hacked=true;agent(g,400);
  g.key('KeyE');g.step(1);g.key('KeyE',false);
  return g.state();
}
function jack(g,dest){return g.buttons().find(e=>
  e.className.includes('b3-jack')&&e.innerHTML.includes('>'+dest+'<'))}
{const g=game([],1);let st=board(g);
 T('ENTER at the door opens the switchboard',!!st&&!g.run());
 const want=st.calls[st.idx][1];
 const wrong=st.dests.find(d=>d!==want);
 const t0=st.time;click(jack(g,wrong));
 T('wrong jack: -4s and input locked',st.time===t0-4&&st.locked);
 click(jack(g,want));
 T('locked board cannot double-patch',st.idx===0);
 g.runTimers();
 T('spark ends, board live again',!g.state().locked);
 st=g.state();click(jack(g,st.calls[st.idx][1]));
 T('correct jack patches',g.state().idx===1);
 /* finish the board */
 let guard=0;
 while(g.state()&&g.state().idx!=null&&!g.run()&&guard++<20){
   st=g.state();click(jack(g,st.calls[st.idx][1]));}
 const r=g.run();
 T('Trace persists through patching (-15), clock/decoys/terminals carry',
   !!r&&r.patched&&r.x===2350&&near(r.trace,45,0.2)&&r.clock>=5&&
   r.decoys===1&&r.terms[0].hacked&&r.agents.every(a=>Math.abs(a.x-r.x)>520)&&r.agents[0].x<r.x&&r.agents[1].x>r.x);
 T('phone silent until every line matches',!r.rings);}
{const g=game([],1);const st=board(g);
 const wrong=st.dests.find(d=>d!==st.calls[st.idx][1]);
 click(jack(g,wrong));
 click(g.buttons().find(e=>e.textContent==='EXIT'));
 g.runTimers(); /* the 450ms redraw must not resurrect the board */
 T('EXIT during the spark: no softlock, hub stays',
   !g.state()&&!g.run()&&g.buttons().some(e=>e.textContent.includes('FLOOR 1')));}

/* --- EXIT loop, keyboard, Floor 4 phone --- */
{const g=game([],1);const wrap=g.box.children[0];
 click(wrap.querySelector('#b3ExitBtn'));
 g.step(20);
 T('EXIT stops the run loop for good',!g.run());}
{const g=game([],1),r=g.run();r.x=900;agent(g,2400);
 g.key('ShiftLeft');g.key('KeyE');g.step(5);
 T('Shift+E still hacks (e.code, not e.key)',r.hackP>0);
 g.key('KeyE',false);g.key('ShiftLeft',false);
 g.key('KeyF',true,true);g.step(1);g.key('KeyF',false);
 T('key repeat does not re-throw',r.decoys===2&&!r.proj);
 r.x=400;g.key('ShiftLeft');g.key('ArrowRight');g.step(20);
 T('sprint 296',near(r.x,400+296,1));
 g.key('ArrowRight',false);g.key('ShiftLeft',false);}
{const g=game([1,2,3],4),r=g.run();
 r.patched=true;r.rings=true;r.x=3780;
 agent(g,3795,{dir:-1,state:'chase',transformed:true,lastSeen:3780});
 g.step(1);
 T('ringing Floor 4 phone beats the grab, Act 3 complete',
   !g.run()&&g.completed.includes(3));}
/* --- end exit (v170, D.L. phone test): patched floor exits at the
   end phone on EVERY floor; unpatched explains, never skips --- */
for(let fl=1;fl<=4;fl++){
  const lines=[1,2,3,4].slice(0,fl); /* this floor + earlier patched */
  const g=game(lines,fl),r=g.run();
  T('floor '+fl+' entered patched from saved lines',r.patched===true);
  r.x=r.phoneX;agent(g,400);
  g.key('KeyE');g.step(1);g.key('KeyE',false);
  if(fl<4)T('floor '+fl+' patched end ENTER exits to floor '+(fl+1),
    !!g.run()&&g.run().floor.id===fl+1&&g.completed.length===0);
  else T('floor 4 patched end ENTER jacks out, complete once',
    !g.run()&&g.completed.length===1&&g.completed[0]===3);
  g.step(3);
  T('floor '+fl+' exit does not double-complete',g.completed.length===(fl<4?0:1));
}
{const g=game([],1),r=g.run();r.x=r.phoneX;agent(g,400);
 g.key('KeyE');g.step(1);g.key('KeyE',false);
 T('unpatched end ENTER: patch-first feedback, no skip',
   !!g.run()&&g.run().floor.id===1&&/patch this floor/i.test(r.msg)&&
   g.completed.length===0);}
/* touch ENTER at the end (pointerdown on the real button) */
{const g=game([1],1),r=g.run();r.x=r.phoneX;agent(g,400);
 const wrap=g.box.children[0],btn=wrap.querySelector('#b3S');
 (btn.listeners.pointerdown||[]).forEach(f=>f({preventDefault(){},pointerId:1}));
 g.step(1);
 T('touch ENTER exits patched floor 1 to floor 2',
   !!g.run()&&g.run().floor.id===2);}
/* out-of-order patched floor exits to the floor still needed */
{const g=game([2],2),r=g.run();r.x=r.phoneX;agent(g,400);
 g.key('Enter');g.step(1);g.key('Enter',false);
 T('patched floor 2 with floor 1 missing exits to floor 1, no skip',
   !!g.run()&&g.run().floor.id===1);}

/* --- hack reward (D.L. Dec 18): 1-in-3 +1 decoy, cap 4, once --- */
function hackOnce(g,roll){
  const r=g.run(),real=Math.random;
  r.x=r.terms[0].x;r.terms[0].hacked=false;agent(g,3400);
  Math.random=()=>roll;
  try{g.key('KeyE');g.step(60);g.key('KeyE',false);}finally{Math.random=real;}
  return r;}
{const g=game([],1),r=g.run();r.decoys=2;
 hackOnce(g,0.1);
 T('successful hack roll <1/3 earns +1 decoy with feedback',
   r.decoys===3&&/\+1 SCRAMBLER/.test(r.msg));
 const d=r.decoys;g.key('KeyE');g.step(60);g.key('KeyE',false);
 T('same completed terminal never re-rolls',r.decoys===d);}
{const g=game([],1),r=g.run();r.decoys=2;
 hackOnce(g,0.9);
 T('failed roll: no decoy, no misleading feedback',
   r.decoys===2&&!/\+1 SCRAMBLER/.test(r.msg)&&r.terms[0].hacked);}
{const g=game([],1),r=g.run();r.decoys=4;
 hackOnce(g,0.1);
 T('cap 4 held: winning roll at cap adds nothing, no +1 claim',
   r.decoys===4&&!/\+1 SCRAMBLER/.test(r.msg));}

/* --- hotel objective + art wiring untouched --- */
['xtrix-board3-lines','world:3900,doorX:2350,phoneX:3780','time:75,need:6',
 'time:65,need:10','time:60,need:8','dests:shuffle(f.dests)','completeBoard(3)',
 'XtrixAgentSprites','XTRIX_BOARD3_DOOR','terminalHacked','cameraCeiling',
 '>THROW+</button>'].forEach(t=>T('kept: '+t,code.includes(t)));
T('no Trace-55 chaser / cooldown / unlimited CODE left',
  !code.includes('trace>=55')&&!code.includes('agentCooldown')&&
  !code.includes('run.code=run.code>0?0:4'));

console.log('board3-gameplay '+pass+'/'+(pass+fail.length)+
  (fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
