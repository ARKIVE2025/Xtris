const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const e=fs.readFileSync('js/runner-engine.js','utf8'),
g=fs.readFileSync('js/game.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),
ver=fs.readFileSync('js/version.js','utf8');
ok(ver.includes("XTRIX_VERSION='v412'"),'version v412');
ok(idx.includes('js/runner-engine.js?v=412'),'engine query v412');
ok(idx.includes('js/game.js?v=412'),'game query v412');
require('../js/runner-engine.js');const E=globalThis.XtrixRunner;
// Lock #1 speeds preserved.
ok(E.RULES.agentChase===297&&E.RULES.agentHunted===216&&E.RULES.sprint===296,'Lock #1 speeds 297/216/296');
// 1. Bypass pass: facing always equals travel direction, both ways,
//    even if dir was stale when the bypass started.
function bypassFacing(dir){
  const host={id:'host',x:2000-dir*200,dir:-dir,target:2000,pauseT:0,speed:58,phase:0,lane:1,moving:true};
  const S={world:3900,floor:1,trace:10,hunted:false,noise:null,hides:[],freed:false,
    player:{x:2000,hidden:true,laneY:13,moving:false,dir:1},
    people:[host],agents:[],agent:null,caught:false};
  E.possess(S,host,0);const A=S.agent;
  A.transformed=true;A.state='chase';A.dir=-dir;A.laneY=13;
  E.startBypass(S,A);
  let bad=0,passed=false;
  for(let i=0;i<60*4;i++){const px=A.x;E.updateBypass(S,1/60,A);
    if(A.moving&&Math.sign(A.x-px)!==A.dir)bad++;
    if((A.x-2000)*dir>40)passed=true;
    if(!A.bypass)break;}
  return {bad,passed,dir:A.dir,hostDir:host.dir};
}
const bfR=bypassFacing(1),bfL=bypassFacing(-1);
ok(bfR.passed&&bfR.bad===0&&bfR.dir===1&&bfR.hostDir===1,'bypass right: faces travel, passes door '+JSON.stringify(bfR));
ok(bfL.passed&&bfL.bad===0&&bfL.dir===-1&&bfL.hostDir===-1,'bypass left: faces travel, passes door '+JSON.stringify(bfL));
// 1b. Every Agent drawn with ITS OWN pose/dir/phase (trace extras
//     were drawn with the primary Agent's facing = backwards walk).
ok(/function agentPose\(X\)/.test(g)&&/function drawAgentSprite\(x,feet,X\)/.test(g),'drawAgentSprite takes the agent');
const drawBody=g.slice(g.indexOf('function drawAgentSprite'),g.indexOf('/* Prop sprites'));
ok(!/\bA\.(dir|phase|state|moving|glitchT)\b/.test(drawBody),'drawAgentSprite never reads primary A');
ok(drawBody.includes('X.dir'),'drawAgentSprite flips by X.dir');
ok(g.includes('drawAgentSprite(X.x-cam,aGround,X)'),'transformed draw passes X');
// 2a. Intercept never steals a close chasing Agent behind the player.
(function(){
  const host={id:'host',x:1850,dir:1,target:1850,pauseT:0,speed:58,phase:0,lane:1,moving:true};
  const ahead={id:'ahead',x:2600,dir:-1,target:2600,pauseT:0,speed:58,phase:0,lane:1,moving:true};
  const S={world:3900,floor:1,trace:80,hunted:false,noise:null,hides:[],freed:false,
    intercept:{finalX:3700},dash:5000,cooldown:0,
    player:{x:2000,hidden:false,laneY:13,moving:true,dir:1,sprinting:true},
    people:[host,ahead],agents:[],agent:null,caught:false,events:[]};
  S.onEvent=n=>S.events.push(n);
  E.possess(S,host,0);const A=S.agent;
  A.transformed=true;A.state='chase';A.dir=1;A.laneY=13;A.lastSeen=2000;
  E.updateAgent(S,1/60);
  ok(A.host===host&&A.transformed&&A.state==='chase','close chase behind: intercept does not repossess');
  ok(!S.events.includes('intercept'),'close chase behind: no intercept event');
})();
// 2b. Trace-extra release never turns a close chasing Agent back
//     into an NPC when Trace drops (e.g. hide cut).
(function(){
  const h1={id:'h1',x:600,dir:1,target:600,pauseT:0,speed:58,phase:0,lane:1,moving:true};
  const h2={id:'h2',x:1850,dir:1,target:1850,pauseT:0,speed:58,phase:0,lane:1,moving:true};
  const S={world:3900,floor:1,trace:40,hunted:false,noise:null,hides:[],freed:false,
    agentCount:1,traceAgents:[50,75],
    player:{x:2000,hidden:false,laneY:13,moving:true,dir:1,sprinting:true},
    people:[h1,h2],agents:[],agent:null,caught:false,events:[]};
  S.onEvent=n=>S.events.push(n);
  E.possess(S,h1,0);E.possess(S,h2,1);
  const X=S.agents[1];X.transformed=true;X.state='chase';X.dir=1;X.laneY=13;X.lastSeen=2000;
  E.updateAgent(S,1/60);
  ok(S.agents.length===2&&S.agents[1]===X&&X.transformed,'close extra chase: not released to NPC');
  ok(!S.events.includes('agentGone'),'close extra chase: no agentGone');
})();
// 3. Exit hidden fairly close behind him: he checks back, then
//    returns to chase. Far exit stays safe.
function exitCase(dist,moving,dir){
  const host={id:'host',x:2000,dir:1,target:2000,pauseT:0,speed:58,phase:0,lane:1,moving:true};
  const S={world:3900,floor:1,trace:10,hunted:false,noise:null,hides:[],freed:false,
    player:{x:2000-dist,hidden:false,laneY:13,moving:moving,dir:dir,sprinting:false},
    people:[host],agents:[],agent:null,caught:false,events:[]};
  S.onEvent=n=>S.events.push(n);
  E.possess(S,host,0);const A=S.agent;
  A.transformed=true;A.state='bypass';A.dir=1;A.laneY=13;
  A.bypass={hideX:2000-dist,dir:1,t:1,graceT:2.8,targetX:2560};
  E.updateBypass(S,1/60,A);
  return {S,A,heard:S.events.includes('heard')};
}
ok(exitCase(180,false,1).heard,'exit 180 behind: heard/checks back');
ok(exitCase(240,true,1).heard,'following 240: heard/checks back');
ok(!exitCase(320,false,1).heard,'exit 320 behind: safe, bypass continues');
(function(){
  const c=exitCase(180,false,1);
  for(let i=0;i<60*3;i++)E.updateAgent(c.S,1/60);
  ok(c.A.state==='chase','close exit: Agent returns to chase (state '+c.A.state+')');
})();
console.log(`v412-board1-agent-hide ${p}/${p+f}`);process.exit(f?1:0);
