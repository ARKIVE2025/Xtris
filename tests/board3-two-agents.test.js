/* XTRIX v171 Board 3 two Agents (D.L. Dec 18 2026): two secret
   hosts from floor start, opposite approaches, same Agent profile.
   Engine-level simulations; Board 1 default stays one Agent. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const sb={console,Math,JSON};sb.window=sb;sb.globalThis=sb;
vm.createContext(sb);
vm.runInContext(fs.readFileSync(R+'js/runner-engine.js','utf8'),sb);
const E=sb.XtrixRunner;
let pass=0;const fail=[];
const T=(n,c)=>{c?pass++:fail.push(n);};
const near=(a,b,e)=>Math.abs(a-b)<=(e||0.6);
function people(){return [420,780,1130,1490,1840,2200,2550,2910,3260,3620]
  .map(x=>({x,dir:1,phase:0,target:x,pauseT:0,speed:50,moving:false,host:false}));}
function state(px,opts){
  const S=Object.assign({world:3900,floor:1,
    player:{x:px==null?120:px,dir:1,hidden:false,moving:false,sprinting:false},
    people:people(),hides:[650,1350,2000,2750,3400].map(x=>({x})),
    trace:0,hunted:false,noise:null,proj:null,throws:2,
    code:{on:false,charge:100},working:false,freed:false,
    upgraded:true,pointBlank:false,trap:'place',margin:40,
    peopleOnFloor:true,intercept:{finalX:3780},dash:0,cooldown:0,
    sprintT:0,caught:false,events:[],
    onEvent:(n,s,A)=>S.events.push(n)},opts||{});
  return S;
}
function step(S,n,dt){for(let i=0;i<(n||1);i++)E.updateAgent(S,dt||0.05);}

/* spawn: opposite, distinct, safe — at edge and mid-floor */
{const S=state(120);E.spawnAgents(S,2);
 T('edge spawn: two distinct hosts, both >520, split >=1200',
   S.agents.length===2&&S.agents[0].host!==S.agents[1].host&&
   S.agents.every(a=>Math.abs(a.x-120)>520&&a.state==='host'&&!a.transformed)&&
   Math.abs(S.agents[0].x-S.agents[1].x)>=1200);
 T('CODE host flags mark exactly both hosts',
   S.people.filter(p=>p.host).length===2);}
{const S=state(1950);E.spawnAgents(S,2);
 T('mid-floor spawn: one host each side of the player',
   S.agents[0].x<1950&&S.agents[1].x>1950&&
   S.agents.every(a=>Math.abs(a.x-1950)>520));}
{const S=state(120);E.spawnAgents(S,1);
 T('Board 1 default: exactly one Agent',S.agents.length===1&&S.agent===S.agents[0]);}

/* independent transform/chase: pincer from both sides, 297 each */
{const S=state(1950);E.spawnAgents(S,2);
 const[a,b]=S.agents;
 Object.assign(a,{x:1650,dir:1,state:'chase',transformed:true,lastSeen:1950});
 Object.assign(b,{x:2250,dir:-1,state:'chase',transformed:true,lastSeen:1950});
 step(S,1);
 T('both chase at 297 toward the player (pincer)',
   near(a.x,1650+297*0.05,0.1)&&near(b.x,2250-297*0.05,0.1));}
{const S=state(1950);E.spawnAgents(S,2);
 const[a,b]=S.agents;
 Object.assign(a,{x:1700,dir:1,cycle:4}); /* sees player */
 Object.assign(b,{x:2600,dir:1,cycle:4}); /* facing away, far */
 step(S,1);
 T('independent transform: only the seeing host glitches',
   a.state==='glitch'&&b.state==='host');}

/* HIDE vs both: both bypass, one Trace cut, no touch, exit grace */
{const S=state(2000);E.spawnAgents(S,2);S.trace=60;
 const[a,b]=S.agents;
 Object.assign(a,{x:1700,dir:1,state:'chase',transformed:true,lastSeen:2000});
 Object.assign(b,{x:2300,dir:-1,state:'chase',transformed:true,lastSeen:2000});
 E.hideAt(S,2000);step(S,1);
 T('hidden: both bypass, Trace -35 once only',
   !!a.bypass&&!!b.bypass&&near(S.trace,25,0.2)&&!S.caught);
 let n=0;while((a.bypass||b.bypass)&&n++<400)step(S,1);
 T('both walk past and leave: no camp, no capture',
   !a.bypass&&!b.bypass&&!S.caught&&S.player.hidden);}

/* decoy vs both: eligible pull distracts both, pass-by safe,
   THROW+ traps each on arrival, noise spent only when both done */
{const S=state(1000);E.spawnAgents(S,2);
 const[a,b]=S.agents;
 Object.assign(a,{x:700,dir:1,state:'chase',transformed:true,lastSeen:1000});
 Object.assign(b,{x:1600,dir:-1,state:'chase',transformed:true,lastSeen:1000});
 S.player.dir=1;
 T('eligible throw latches with two Agents',E.throwDecoy(S)&&S.proj.pull);
 for(let i=0;i<10;i++){E.updateDecoy(S,0.05);step(S,1);}
 T('both turn to the noise',a.state==='decoy'&&b.state==='decoy');
 /* walk straight past the nearer Agent during the distraction */
 S.player.x=a.x;step(S,2);
 T('pass-by: no touch from either while distracted',!S.caught);
 let n=0;while(!(a.state==='trapped'&&b.state==='trapped')&&n++<300){
   E.updateDecoy(S,0.05);step(S,1);}
 T('THROW+ traps both Agents',a.state==='trapped'&&b.state==='trapped'&&!S.caught);}
{const S=state(1000);E.spawnAgents(S,2);
 const[a,b]=S.agents;
 Object.assign(a,{x:900,dir:1,state:'chase',transformed:true,lastSeen:1000});
 Object.assign(b,{x:2400,dir:-1,state:'host'});
 T('either Agent right on you makes the throw too close',
   E.decoyPull(S)===false);}

/* capture once, whoever grabs */
{const S=state(1000);E.spawnAgents(S,2);
 const[a,b]=S.agents;
 Object.assign(a,{x:990,dir:1,state:'chase',transformed:true,lastSeen:1000});
 Object.assign(b,{x:1010,dir:-1,state:'chase',transformed:true,lastSeen:1000});
 step(S,1);
 T('double grab = one caught event',
   S.caught&&S.events.filter(e=>e==='caught').length===1);}

/* re-possession: distinct people, never the other host, side kept */
{const S=state(1950);E.spawnAgents(S,2);
 const[a,b]=S.agents;
 Object.assign(a,{x:300,dir:1,state:'patrol',transformed:true,lostT:3,target:200});
 Object.assign(b,{x:3300,dir:-1,state:'host'});
 step(S,1);
 const a2=S.agents[0];
 T('re-possess: new distinct host, not the other Agent host',
   a2.host!==a.host&&a2.host!==b.host&&
   S.people.filter(p=>p.host).length===2);}

/* intercept fairness: Agent ahead in band = no teleport;
   both behind + sustained sprint = cut-in >=420 ahead */
{const S=state(1000);E.spawnAgents(S,2);
 const[a,b]=S.agents;
 Object.assign(a,{x:700,dir:1,state:'chase',transformed:true,lastSeen:1000});
 Object.assign(b,{x:1500,dir:-1,state:'host'});
 S.player.moving=true;S.player.sprinting=true;S.player.dir=1;S.dash=5000;
 step(S,1);
 T('second Agent ahead: intercept does not teleport anyone',
   !S.events.includes('intercept')&&b.x>1400);}
{const S=state(1000);E.spawnAgents(S,2);
 const[a,b]=S.agents;
 Object.assign(a,{x:600,dir:1,state:'chase',transformed:true,lastSeen:1000});
 Object.assign(b,{x:400,dir:1,state:'host'});
 S.player.moving=true;S.player.sprinting=true;S.player.dir=1;
 S.dash=5000;S.trace=0;
 step(S,1);
 T('both behind: intercept cuts in >=420 ahead with tell',
   S.events.includes('intercept')&&
   S.agents.some(X=>X.state==='glitch'&&X.x>=1420)&&
   S.people.filter(p=>p.host).length===2);}

/* Freed/dev immunity applies to both */
{const S=state(1000,{freed:true});E.spawnAgents(S,2);
 const[a,b]=S.agents;
 Object.assign(a,{x:990,dir:1,state:'chase',transformed:true});
 Object.assign(b,{x:1010,dir:-1,state:'chase',transformed:true});
 step(S,5);
 T('freed/invulnerable: neither Agent can touch',!S.caught);}

console.log('board3-two-agents '+pass+'/'+(pass+fail.length)+
  (fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
