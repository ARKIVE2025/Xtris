/* v92: decoy pull in a 297 chase (D.L. phone report, Dec 14 2026:
   "Once the chase starts, in 3 tries, agent has bypassed").
   Cause reproduced here: the 150px/sight gate was re-checked every
   frame, so flight time could carry a good throw inside the gate
   and sight flipped him back to chase on his way to the noise. */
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
function chase(opts,dist,ahead){
  const S=state(opts);
  Object.assign(S.agent,{x:S.player.x+(ahead?dist:-dist),dir:ahead?-1:1,
    transformed:true,state:'chase',lastSeen:S.player.x});
  return S;
}
function run(S,sec,move){
  const states=[];
  for(let i=0;i<Math.round(sec*60)&&!S.caught;i++){
    if(move)move(S,i/60);
    E.updateDecoy(S,DT);E.updateAgent(S,DT);
    if(states[states.length-1]!==S.agent.state)states.push(S.agent.state);
  }
  return states;
}
const sprint=S=>E.movePlayer(S,1,true,DT);
const walk=S=>E.movePlayer(S,1,false,DT);

/* numbers D.L. set stay put */
T('chase 297 hunted 216 sprint 296',E.RULES.agentChase===297&&
  E.RULES.agentHunted===216&&E.RULES.sprint===296&&E.RULES.walk===182);
T('gate is 150',E.RULES.decoyGate===150);

/* basic, sprinting away: every throw from 150px out breaks the chase */
[151,200,300].forEach(d=>{
  const S=chase({},d);E.throwDecoy(S);const st=run(S,5,sprint);
  T('basic d'+d+' pulls, bait, no catch',st.includes('decoy')&&
    S.events.includes('pulled')&&S.events.includes('bait')&&!S.caught);
});
/* flight time no longer spoils a good throw: 200px out, then the
   player only walks - by landing he is at the gate, pull is latched */
{const S=chase({},200);E.throwDecoy(S);const st=run(S,5,walk);
 T('walk after throw still pulls',st.includes('decoy')&&S.events.includes('bait')&&!S.caught);}
/* sight cannot cancel the pull: eligible noise behind him, player
   in plain sight and closing inside 150px on the way there */
{const S=chase({},200);S.noise={x:1100,age:0,wait:0,pull:true};
 const st=run(S,3,sprint);
 T('turns back to noise he ran past',st[0]==='decoy'&&S.events.includes('bait')&&
   Math.abs(S.agent.x-1100)<60&&!S.caught);}
/* agent ahead, closing hard: throw from 400px latches even though
   the gap is inside 150px by landing (he stops at the noise) */
{const S=chase({},400,true);E.throwDecoy(S);
 let atLand=null;
 for(let i=0;i<60&&!S.caught;i++){sprint(S);E.updateDecoy(S,DT);
   if(S.noise&&atLand===null)atLand={d:Math.abs(S.player.x-S.agent.x),pull:S.noise.pull};
   E.updateAgent(S,DT);if(S.noise)break;}
 T('closing throw latched inside gate',atLand&&atLand.pull&&atLand.d<150&&
   S.agent.state==='decoy');}
/* inside the gate: no silent failure, Point-Blank step kept */
[80,120].forEach(d=>{
  const S=chase({},d);E.throwDecoy(S);
  T('basic d'+d+' says too close',S.events.includes('tooClose')&&!S.proj.pull);
  const st=run(S,2,sprint);
  T('basic d'+d+' does not pull',!st.includes('decoy'));
});
{const S=chase({upgraded:true},80);E.throwDecoy(S);
 T('THROW+ without Point-Blank still gated',S.events.includes('tooClose'));}
/* THROW+ : full 3s trap, Board 3 place and Board 1 door configs */
{const S=chase({upgraded:true,trap:'place'},200);E.throwDecoy(S);run(S,4,sprint);
 T('Board 3 trap in place',S.agent.state==='trapped'&&S.events.includes('trapped'));}
{const S=chase({upgraded:true,trap:'door'},200);E.throwDecoy(S);run(S,4,sprint);
 T('Board 1 trap behind door',S.agent.state==='trapped'&&S.agent.x===1800);}
/* POINT-BLANK: any distance */
[80,120,200].forEach(d=>{
  const S=chase({upgraded:true,pointBlank:true},d);E.throwDecoy(S);
  const st=run(S,4,sprint);
  T('Point-Blank d'+d+' traps',st.includes('decoy')&&S.agent.state==='trapped'&&
    !S.events.includes('tooClose'));
});
/* hunted chase breaks too */
{const S=chase({hunted:true,trace:100},200);E.throwDecoy(S);const st=run(S,5,sprint);
 T('hunted decoy pulls',st.includes('decoy')&&S.events.includes('bait'));}
/* host still ordinary: investigates, no trap, no speed tell */
{const S=state();Object.assign(S.agent,{x:900,dir:-1,state:'host',transformed:false});
 S.noise={x:700,age:0,wait:0,pull:true};S.player.x=2400;
 run(S,1,null);T('host checks noise at a person pace',S.agent.x<900&&S.agent.x>790&&!S.agent.transformed);}
/* both boards show the feedback */
const game=read('js/game.js'),b3=read('js/board3.js'),idx=read('index.html'),sw=read('sw.js');
T('Board 1 feedback',game.includes('HE TURNS TO THE NOISE')&&game.includes('TOO CLOSE'));
T('Board 3 feedback',b3.includes('HE TURNS TO THE NOISE')&&b3.includes('TOO CLOSE — DECOY NEEDS 150'));
T('v120 version/cache',idx.includes('VERSION v120')&&sw.includes('jack-in-v120'));

console.log('decoy-chase '+(n-f)+'/'+n);
process.exit(f?1:0);
