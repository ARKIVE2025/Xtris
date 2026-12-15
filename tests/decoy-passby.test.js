/* v94: decoy pass-by (D.L., Dec 14 2026: "Once decoy is thrown,
   and agent is distracted, player should be able to walk/run by
   agent"). Reproduced first: a 250px eligible throw in a 297
   chase was touch-caught inside the 0.45s flight; travelling to
   the noise and checking it caught you crossing him; the trap
   itself was safe but its expiry beside him was an instant
   catch; the host transformed on sight instead of staying on
   the noise. Protection now runs from the latched eligible
   throw through flight/travel/check/trap, plus a clear-out
   grace (90px or 1.0s, whichever first) if you are still beside
   him when it ends. Too-close throws grant nothing. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let n=0,f=0;const T=(m,c)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const sb={console,Math};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
vm.runInContext(read('js/runner-engine.js'),sb);
const E=sb.XtrixRunner,DT=1/60;
function state(opts){
  const S=Object.assign({world:4000,floor:1,
    player:{x:1500,dir:1,hidden:false,moving:true,sprinting:true,phase:0},
    people:[300,2200,2800,3400].map(x=>({x,dir:1,phase:0,target:x,pauseT:9,speed:50,moving:false,host:false})),
    hides:[{x:1800}],trace:10,hunted:false,noise:null,proj:null,throws:3,
    code:{on:false,charge:100},working:false,freed:false,upgraded:false,pointBlank:false,
    trap:'place',margin:40,intercept:null,dash:0,cooldown:0,events:[],
    onEvent:name=>S.events.push(name)},opts||{});
  E.possess(S,S.people[3]);return S;
}
function run(S,sec,move){
  let crossed=false,prev=S.player.x-S.agent.x;
  for(let i=0;i<Math.round(sec*60)&&!S.caught;i++){
    if(move)move(S,i/60);
    E.updateDecoy(S,DT);E.updateAgent(S,DT);
    const d=S.player.x-S.agent.x;
    if(prev!==0&&d!==0&&(prev<0)!==(d<0))crossed=true;
    if(d!==0)prev=d;
  }
  return crossed;
}
const sprint=S=>E.movePlayer(S,1,true,DT), walk=S=>E.movePlayer(S,1,false,DT);
const sprintL=S=>E.movePlayer(S,-1,true,DT), walkL=S=>E.movePlayer(S,-1,false,DT);
function agent(S,x,extra){Object.assign(S.agent,
  {x,dir:1,transformed:true,state:'chase',lastSeen:S.player.x},extra||{});return S;}

/* numbers D.L. set stay put */
T('chase 297 hunted 216 walk 182 sprint 296 gate 150',
  E.RULES.agentChase===297&&E.RULES.agentHunted===216&&E.RULES.walk===182&&
  E.RULES.sprint===296&&E.RULES.decoyGate===150&&E.RULES.trapTime===4.5);
T('grace 90px / 1.0s',E.RULES.decoyPassClear===90&&E.RULES.decoyPassGrace===1.0);

/* flight window: eligible throw, immediately by him - protection
   starts at the latched throw, not at landing */
{const S=agent(state(),1750,{dir:-1});E.throwDecoy(S);
 T('250px throw eligible',S.proj.pull===true);
 const c=run(S,0.45,sprint);
 T('sprint by during flight, no catch',c&&!S.caught);
 run(S,1.5,sprint);
 T('then he is on the noise',!S.caught&&S.agent.state==='decoy');}
{const S=agent(state(),1700,{dir:-1});E.throwDecoy(S);
 const c=run(S,0.6,walk);
 T('walk by during flight, no catch',c&&!S.caught);}

/* every phase, both board configs (Board 1 door / Board 3 place) */
[{name:'Board 1',trap:'door',world:4140},{name:'Board 3',trap:'place',world:3900}]
.forEach(b=>{
  {const S=state({trap:b.trap,world:b.world});S.player.x=1100;agent(S,1300);
   S.noise={x:1700,age:0,wait:0,pull:true};
   const c=run(S,2,sprint);
   T(b.name+' travelling: sprint through him',c&&!S.caught);}
  {const S=state({trap:b.trap,world:b.world});S.player.x=1200;
   agent(S,1300,{state:'decoy'});S.noise={x:1300,age:0,wait:0,pull:true};
   const c=run(S,1,walk);
   T(b.name+' checking: walk through him',c&&!S.caught);}
  {const S=state({trap:b.trap,world:b.world});S.player.x=1400;S.player.dir=-1;
   agent(S,1300,{state:'decoy'});S.noise={x:1300,age:0,wait:0,pull:true};
   const c=run(S,1,sprintL);
   T(b.name+' checking: sprint by the other way',c&&!S.caught);}
  {const S=state({trap:b.trap,world:b.world,upgraded:true});S.player.x=1200;
   agent(S,1300,{state:'trapped',trapT:3});
   const c=run(S,1,walk);
   T(b.name+' trapped: walk through him',c&&!S.caught&&S.agent.state==='trapped');}
  /* a real THROW+ end to end, then pass him in the trap */
  {const S=state({trap:b.trap,world:b.world,upgraded:true});S.player.x=1000;
   agent(S,1250,{dir:-1});E.throwDecoy(S);run(S,3,null);
   T(b.name+' THROW+ traps',S.agent.state==='trapped'&&!S.caught);
   S.player.x=S.agent.x-120;const c=run(S,1,sprint);
   T(b.name+' pass him in his own trap',c&&!S.caught);}
});

/* POINT-BLANK eligible throw gets the pass-by at 80px */
{const S=agent(state({upgraded:true,pointBlank:true}),1580,{dir:-1});
 E.throwDecoy(S);const c=run(S,1,sprint);
 T('Point-Blank 80px: sprint by',c&&!S.caught&&!S.events.includes('tooClose'));}

/* too close grants nothing */
{const S=agent(state(),1580,{dir:-1});E.throwDecoy(S);
 T('basic 80px says too close',S.events.includes('tooClose')&&!S.proj.pull);
 run(S,1,sprint);T('basic 80px still caught',!!S.caught);}
{const S=agent(state({upgraded:true}),1580,{dir:-1});E.throwDecoy(S);
 run(S,1,sprint);
 T('THROW+ without Point-Blank still caught',!!S.caught&&S.events.includes('tooClose'));}

/* expiry beside him: clear-out grace, then normal rules */
{const S=state();S.player.x=1490;agent(S,1500,{state:'decoy'});
 S.noise={x:1500,age:0,wait:1.15,pull:true};run(S,0.6,walk);
 T('basic expiry beside: walk clear, no instant catch',!S.caught&&S.player.x>1560);}
{const S=state({upgraded:true});S.player.x=1490;
 agent(S,1500,{state:'trapped',trapT:0.05});run(S,0.6,walk);
 T('trap expiry beside: walk clear, no instant catch',
   !S.caught&&S.events.includes('out')&&S.player.x>1560);}
{const S=state({upgraded:true});S.player.x=1495;
 agent(S,1500,{state:'trapped',trapT:0.05});S.player.moving=false;
 run(S,0.7,null);
 T('grace holds while beside him',!S.caught);
 run(S,1.2,null);
 T('camping on him: caught when the 1.0s grace runs out',!!S.caught);}
{const S=state();S.player.x=1490;agent(S,1500,{state:'decoy'});
 S.noise={x:1500,age:0,wait:1.15,pull:true};run(S,0.8,walk);
 T('cleared the grace',!S.caught&&!(S.agent.passGraceT>0));
 run(S,3,sprintL);
 T('come back after clearing: normal capture',!!S.caught);}

/* host: sight and Trace cannot transform him off an eligible noise */
{const S=state({trace:90});S.player.x=1300;
 Object.assign(S.agent,{x:1500,dir:1,transformed:false,state:'host'});
 S.noise={x:1700,age:0,wait:0,pull:true};
 const c=run(S,2.5,walk);
 T('host investigating at Trace 90: walk by, no transform',
   c&&!S.caught&&!S.agent.transformed);}
{const S=state({trace:90});S.player.x=1400;
 Object.assign(S.agent,{x:1500,dir:1,transformed:false,state:'host',hostLookT:1.3});
 const c=run(S,1,sprint);
 T('host checking the noise: sprint by, no transform',
   c&&!S.caught&&!S.agent.transformed);}

/* check-back and the v93 intercept cannot cancel or grab mid-pass */
{const S=state();S.player.x=1300;agent(S,1500,{checkbackT:1.2});
 S.noise={x:1800,age:0,wait:0,pull:true};
 const c=run(S,2,sprint);
 T('check-back cleared by the decoy',c&&!S.caught&&S.agent.x>1500);}
{const S=state({intercept:{finalX:3900},trace:85});S.player.x=1300;
 agent(S,600);S.dash=2000;S.noise={x:700,age:0,wait:0,pull:true};
 E.updateAgent(S,DT);
 T('intercept cannot take him off the noise, dash reset',
   S.agent.x<800&&S.dash===0&&!S.events.includes('intercept'));}
{const S=state({intercept:{finalX:3900},trace:85});S.player.x=1300;
 agent(S,600);S.dash=2000;S.proj={x0:1300,x1:1600,t:0,pull:true};
 E.updateAgent(S,DT);
 T('intercept cannot cut in during flight either',
   !S.events.includes('intercept')&&S.dash===0);}

/* Freed unchanged: he patrols unaware, never touches you */
{const S=state({freed:true});S.player.x=1500;agent(S,1520);
 run(S,2,walk);T('Freed still untouchable',!S.caught);}

const idx=read('index.html'),sw=read('sw.js');
T('v117 version/cache',idx.includes('VERSION v117')&&sw.includes('jack-in-v117'));
T('shared engine owns it',read('js/runner-engine.js').includes('decoyDistracted')&&
  !read('js/game.js').includes('decoyPassClear')&&
  !read('js/board3.js').includes('decoyPassClear'));

console.log('decoy-passby '+(n-f)+'/'+n);
process.exit(f?1:0);
