/* v353 Trace-scaled Agents (D.L. Dec 25 2026).
   Board 1 base 1, +1 at Trace 50, +1 at 75, cap 3.
   Board 3 base 2, +1 at 75, cap 3. Far spawn + glitch tell,
   release when Trace drops, decoy/hide per Agent, locked
   speeds 297/216/296 unchanged. */
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const ctx={console};ctx.self=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'js/runner-engine.js'),'utf8'),ctx);
const E=ctx.XtrixRunner;
let pass=0,fail=0;
function ok(c,n){if(c){pass++;}else{fail++;console.log('FAIL',n);}}
function mk(base,th,trace){
  const people=[];
  for(let i=0;i<10;i++)people.push({x:600+i*360,dir:1,phase:0,lane:i%2,
    target:600+i*360,pauseT:0,speed:50,moving:false});
  const S={world:4200,floor:1,trace:trace||0,hunted:false,caught:false,
    player:{x:200,dir:1,hidden:false,moving:false,sprinting:false,laneY:13},
    people:people,hides:[{x:900}],noise:null,proj:null,throws:2,scrambleT:0,
    code:{on:false,charge:100},agentCount:base,traceAgents:th,events:[],
    onEvent:function(n){S.events.push(n);}};
  E.spawnAgents(S,base);
  return S;
}
/* Board 1 thresholds */
let S=mk(1,[50,75],0);
ok(S.agents.length===1,'B1 base 1');
S.trace=49;E.updateTraceAgents(S);
ok(S.agents.length===1,'B1 49 still 1');
S.trace=50;E.updateTraceAgents(S);
ok(S.agents.length===2,'B1 50 -> 2');
let extra=S.agents[1];
ok(Math.abs(extra.x-S.player.x)>520,'extra spawns far >520');
ok(extra.state==='glitch'&&extra.glitchT>0,'extra glitch tell');
ok(S.events.includes('agentSpawn'),'agentSpawn event');
S.trace=74;E.updateTraceAgents(S);
ok(S.agents.length===2,'B1 74 still 2');
S.trace=75;E.updateTraceAgents(S);
ok(S.agents.length===3,'B1 75 -> 3');
S.trace=100;S.hunted=true;E.updateTraceAgents(S);
ok(S.agents.length===3,'B1 100 cap 3');
/* release when Trace drops (5 hysteresis) */
S.trace=71;E.updateTraceAgents(S);
ok(S.agents.length===3,'hysteresis holds at 71');
S.trace=69;E.updateTraceAgents(S);
ok(S.agents.length===2,'drop under 70 releases third');
S.trace=44;E.updateTraceAgents(S);
ok(S.agents.length===1,'drop under 45 back to base 1');
ok(S.agent===S.agents[0],'primary agent kept');
ok(S.events.includes('agentGone'),'agentGone event');
/* Board 3 thresholds */
S=mk(2,[75],0);
ok(S.agents.length===2,'B3 base 2');
S.trace=74;E.updateTraceAgents(S);
ok(S.agents.length===2,'B3 74 still 2');
S.trace=75;E.updateTraceAgents(S);
ok(S.agents.length===3,'B3 75 -> 3');
S.trace=100;E.updateTraceAgents(S);
ok(S.agents.length===3,'B3 cap 3');
S.trace=60;E.updateTraceAgents(S);
ok(S.agents.length===2,'B3 drop releases to 2');
/* no scaling config = old behavior */
S=mk(1,null,100);E.updateTraceAgents(S);
ok(S.agents.length===1,'no config no scaling');
/* decoy distracts every Agent; hide bypass per Agent */
S=mk(1,[50,75],80);E.updateTraceAgents(S);
S.agents.forEach(A=>{A.transformed=true;A.state='chase';});
S.noise={x:1500,age:0,wait:0,pull:true};
ok(S.agents.every(A=>E.decoyDistractedFor(S,A)),'decoy distracts all 3');
S.player.hidden=true;
E.updateAgent(S,0.016);
ok(S.agents.every(A=>A.bypass||A.state!=='chase'),'hide: no Agent keeps chase');
ok(!S.caught,'hide: not caught');
/* locked speeds unchanged */
ok(E.RULES.agentChase===297,'chase 297 locked');
ok(E.RULES.agentHunted===216,'hunted 216 locked');
ok(E.RULES.sprint===296,'sprint cap 296 locked');
/* wiring */
const game=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
const b3=fs.readFileSync(path.join(root,'js/board3.js'),'utf8');
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ver=fs.readFileSync(path.join(root,'js/version.js'),'utf8');
ok(game.includes('traceAgents:[50,75]'),'B1 config 50/75');
ok(b3.includes('traceAgents:[75]'),'B3 config 75');
ok(game.includes('agents.forEach(function(X)'),'B1 draws all Agents');
ok(ver.includes("'v353'"),'version v353');
ok(idx.includes('runner-engine.js?v=353')&&idx.includes('game.js?v=353')&&
   idx.includes('board3.js?v=353'),'queries v353');
console.log(`v353-trace-agents ${pass}/${pass+fail}`);
process.exit(fail?1:0);
