/* v93: sprint-through-the-board (D.L. phone report, Dec 14 2026:
   "I was just able to sprint to the elevator untouched once agent
   passed"). Reproduced first: the intercept was Lobby-only, Board 3
   had none, and neither adapter saved sprintT between frames, so
   sprint heat never built in the live game. Floors 1-3 (2760/2900/
   2900) and the hotel (2600) were crossed untouched at Trace 0, 50
   and 85. Now the shared intercept runs on every running floor. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let n=0,f=0;const T=(m,c)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const sb={console,Math};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
vm.runInContext(read('js/runner-engine.js'),sb);
[1,2,3,4].forEach(i=>vm.runInContext(read('levels/level'+i+'.js'),sb));
const E=sb.XtrixRunner,DT=1/60;
function make(o){
  const S={world:o.world,floor:o.floor,
    player:{x:o.start,dir:1,hidden:false,moving:true,sprinting:true,phase:0},
    people:[500,900,1300,1700,2100,2400,2600].filter(x=>x<o.world-60)
      .map(x=>({x,dir:1,phase:0,target:x,pauseT:99,speed:50,moving:false,host:false})),
    hides:o.hides||[],trace:o.trace,hunted:o.trace>=100,noise:null,proj:null,throws:2,
    code:{on:false,charge:100},working:false,freed:!!o.freed,upgraded:false,
    pointBlank:false,trap:o.trap||'door',margin:28,
    intercept:{finalX:o.finalX},dash:0,cooldown:0,sprintT:0,events:[],
    onEvent:name=>S.events.push(name)};
  E.possess(S,S.people[0]);
  Object.assign(S.agent,{x:o.agentX,dir:-1,transformed:true,state:'seek',
    seekPhase:'go',lastSeen:o.agentX,bypass:null});
  return S;
}
/* one continuous sprint, exits checked before the Agent (game order) */
function sprint(o,sec){
  const S=make(o);let t=0,hit=null;
  while(t<(sec||20)&&!S.caught){
    E.movePlayer(S,1,true,DT);t+=DT;
    if(S.player.x>o.exitX)break;
    E.updateTrace(S,DT,{});
    const before=S.events.length;E.updateAgent(S,DT);
    if(!hit&&S.events.slice(before).includes('intercept')){
      hit={t,px:S.player.x,ax:S.agent.x,gap:S.agent.x-S.player.x,
        trace:S.trace,glitchT:S.agent.glitchT,state:S.agent.state};break;}
  }
  return {S,t,hit,reached:S.player.x>o.exitX};
}
const LEVELS=[sb.LEVEL1,sb.LEVEL2,sb.LEVEL3,sb.LEVEL4];

/* exact tolerance: unopposed px the system allows at a Trace */
[[0,1400],[25,1157.5],[50,915],[75,672.5],[100,430]].forEach(([tr,px])=>
  T('dashLimit trace '+tr+' = '+px,Math.abs(E.dashLimit({trace:tr})-px)<0.01));
T('speeds D.L. set stay',E.RULES.agentChase===297&&E.RULES.agentHunted===216&&
  E.RULES.sprint===296&&E.RULES.walk===182);

/* every Board 1 floor, low/mid/high Trace: he cuts in ahead, the
   elevator/phone is never reached untouched, never an instant touch */
[0,50,85].forEach(tr=>LEVELS.forEach(L=>{
  const r=sprint({floor:L.id,world:L.world,start:L.startX,agentX:100,
    finalX:L.elevatorX||L.finalPhoneX,
    exitX:L.elevatorX?L.elevatorX-48:L.finalPhoneX-44,hides:L.hides,trace:tr});
  T('B1 F'+L.id+' trace '+tr+' intercepted ahead, fair',
    !!r.hit&&!r.reached&&!r.S.caught&&r.hit.gap>=420&&
    r.hit.state==='glitch'&&r.hit.glitchT>0.95&&r.hit.glitchT<=1.1);
}));
/* higher Trace cuts in sooner (floor 1) */
{const d=[0,50,85].map(tr=>sprint({floor:1,world:4140,start:220,agentX:100,
    finalX:4070,exitX:4022,hides:sb.LEVEL1.hides,trace:tr}).hit.px-220);
 T('trace scaling '+d.map(Math.round).join('/'),d[2]<d[1]&&d[1]<d[0]&&d[0]<1300);}

/* Board 3, every floor, 1.5x hotel: door run and phone run */
[1,2,3,4].forEach(fl=>[0,85].forEach(tr=>{
  const r=sprint({floor:fl,world:3900,start:120,agentX:60,finalX:3780,
    exitX:2280,hides:[650,1350,2000,2750,3400].map(x=>({x})),trace:tr,trap:'place'});
  T('B3 F'+fl+' trace '+tr+' door run intercepted',
    !!r.hit&&!r.reached&&r.hit.gap>=420);
}));
/* re-possesses a real person ahead when one is in the fair band */
{const r=sprint({floor:1,world:4140,start:220,agentX:100,finalX:4070,
    exitX:4022,hides:sb.LEVEL1.hides,trace:85});
 T('real person ahead re-possessed',r.S.people.includes(r.S.agent.host)&&
   r.S.agent.host.x===r.S.agent.x);}

/* short sprints and normal stealth still work: sprint a spot-to-spot
   leg, search (dash decays while you work), repeat - no intercept */
{const S=make({floor:1,world:4140,start:220,agentX:100,finalX:4070,
    hides:sb.LEVEL1.hides,trace:10});
 for(let leg=0;leg<5;leg++){
   for(let i=0;i<65;i++){E.movePlayer(S,1,true,DT);E.updateTrace(S,DT,{});E.updateAgent(S,DT);}
   S.player.moving=false;S.player.sprinting=false;S.working=true;
   for(let i=0;i<126;i++){E.updateTrace(S,DT,{working:true});E.updateIntercept(S,DT);}
   S.working=false;S.agent.x=100;S.agent.state='seek';S.agent.dir=-1;}
 T('spot-to-spot stealth never intercepted',!S.events.includes('intercept')&&S.player.x>1700);}
/* a 2s burst alone is cheap (v138: ~4 Trace) */
{const r=sprint({floor:1,world:4140,start:220,agentX:100,finalX:4070,
    exitX:4022,hides:sb.LEVEL1.hides,trace:0},2);
 T('2s burst free',!r.hit&&!r.S.caught);}

/* exemptions, dash already over the limit */
function loaded(mut){
  const S=make({floor:1,world:4140,start:900,agentX:300,finalX:4070,
    hides:sb.LEVEL1.hides,trace:90});
  S.dash=2000;if(mut)mut(S);E.updateIntercept(S,DT);return S;
}
T('hidden exempt',loaded(S=>S.player.hidden=true).agent.x===300);
T('bypass exempt',loaded(S=>{S.agent.bypass={hideX:700,dir:-1,t:1,graceT:2.8,targetX:140};
  S.agent.state='bypass';}).agent.x===300);
T('trapped exempt',loaded(S=>S.agent.state='trapped').agent.x===300);
T('latched decoy exempt (v92 kept)',loaded(S=>S.noise={x:200,age:0,wait:0,pull:true}).agent.x===300);
T('freed exempt',loaded(S=>S.freed=true).agent.x===300);
T('cooldown stops chains',loaded(S=>S.cooldown=2.5).agent.x===300);
{const S=loaded(S=>S.agent.x=1400);
 T('already ahead exempt + dash resets',S.agent.x===1400&&S.dash===0);}
T('earned last stretch',loaded(S=>{S.player.x=3680;}).agent.x===300);
T('answers once exemption ends',loaded().agent.x>1320);

/* sprint heat actually builds when sprintT persists (the live bug) */
{const S=make({floor:1,world:4140,start:220,agentX:100,finalX:4070,trace:0});
 for(let i=0;i<360;i++){S.player.sprinting=true;E.updateTrace(S,DT,{});}
 T('6s sprint heat ~95 trace (v138 earlier bite)',S.trace>88&&S.trace<100);}

/* adapters: every floor opted in, state persisted, tell shown */
const game=read('js/game.js'),b3=read('js/board3.js'),
      idx=read('index.html'),sw=read('sw.js');
T('Board 1 every floor',game.includes('intercept:{finalX:LV.elevatorX||LV.finalPhoneX}')&&
  !game.includes('LV.id===4?{finalX'));
T('Board 1 sprintT persisted',game.includes('sprintT:sprintT')&&
  game.includes('sprintT=S.sprintT||0'));
T('Board 3 every floor',b3.includes('intercept:{finalX:run.phoneX}'));
T('Board 3 dash/cooldown/sprintT persisted',
  b3.includes('dash:run.dash||0,cooldown:run.cooldown||0,sprintT:run.sprintT||0')&&
  b3.includes('run.dash=S.dash;run.cooldown=S.cooldown;run.sprintT=S.sprintT||0'));
T("Board 3 tell",b3.includes("HE'S AHEAD"));
T('v133 version/cache',idx.includes('VERSION v160')&&sw.includes('jack-in-v160'));
/* v133 root cause: Freed developer mode defaulted ON, so D.L.'s
   normal Board 1 dive ran immune. Opt-in only now, and normal
   PLAY entry clears DEV protection on Boards 1 and 3. */
T('v133 Freed developer mode is opt-in, old key ignored',
  read('js/freed.js').includes("getItem('xtrix-freed-mode-v2')==='on'")&&
  !read('js/freed.js').includes("getItem('xtrix-freed-mode')!=='off'"));
T('v133 normal entry clears DEV protection',
  read('js/devtools.js').includes('clearProtection')&&
  read('js/main.js').includes('XtrixDevTest.clearProtection()')&&
  b3.includes('XtrixDevTest.clearProtection()'));

console.log('sprint-intercept '+(n-f)+'/'+n);
process.exit(f?1:0);
