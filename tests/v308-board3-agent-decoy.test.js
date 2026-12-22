/* v308 Board 3 Agent/decoy (D.L. video Dec 22): transformed Agent
   went passive after decoy — player ran through, hid at his feet,
   Trace 0. Root: noise.pull stayed latched until BOTH Board 3
   Agents checked it; the far host never did, so decoyDistracted
   blocked capture/sight for the transformed Agent forever.
   Fix: distraction is per-Agent; a checked/released Agent hunts
   again. Board 1 single-Agent behaviour unchanged. */
const fs=require('fs'),path=require('path');
eval(fs.readFileSync(path.join(__dirname,'..','js','runner-engine.js'),'utf8'));
const E=globalThis.XtrixRunner;let pass=0,fail=0;
function ok(c,n){if(c){pass++;console.log('ok',n);}else{fail++;console.log('FAIL',n);}}
function mk(opts={}){
 const people=Array.from({length:10},(_,i)=>({x:420+i*340,dir:1,id:'p'+i,lane:i%2,phase:0,target:420+i*340,pauseT:0,speed:50,moving:false}));
 const S={world:3900,floor:4,player:{x:1000,dir:1,hidden:false,moving:false,sprinting:false,phase:0,laneY:13},
  people,hides:[{x:1100},{x:1800}],trace:8,hunted:false,noise:null,proj:null,throws:2,scrambleT:0,
  code:{on:false,charge:100},working:false,freed:false,upgraded:false,pointBlank:false,fasterRun:false,
  trap:'door',margin:28,peopleOnFloor:true,intercept:{finalX:3700},dash:0,cooldown:0,sprintT:0,caught:false,
  events:[],onEvent:n=>S.events.push(n)};
 const nAgents=opts.agents||2;delete opts.agents;E.spawnAgents(S,nAgents);Object.assign(S,opts);return S;
}
function run(S,secs,step){for(let t=0;t<secs;t+=1/60){if(step)step(t,S);
 E.updateDecoy(S,1/60);E.updateAgent(S,1/60);E.updatePeople(S,1/60);if(S.caught)break;}}
function chaseSetup(S){const A=S.agents[0];A.x=1500;A.host.x=1500;A.dir=-1;
 A.transformed=true;A.state='chase';A.lastSeen=1000;
 if(S.agents[1]){S.agents[1].x=3200;S.agents[1].host.x=3200;}return A;}

/* 1 video sequence: decoy pulls transformed Agent, he checks it,
   releases, hunts again and captures a camping player */
let S=mk(),A=chaseSetup(S);S.player.dir=-1;
ok(E.throwDecoy(S),'decoy thrown');
let minDistToNoise=1e9;
run(S,3,()=>{if(S.noise)minDistToNoise=Math.min(minDistToNoise,Math.abs(A.x-S.noise.x));});
ok(S.events.includes('pulled')||A.state==='decoy'||minDistToNoise<200,'Agent pulled to false signal');
run(S,5);
ok(S.caught,'released Agent captures camping player (not passive forever)');

/* 2 sprint through transformed Agent, no decoy: capture */
S=mk();A=chaseSetup(S);A.x=1300;A.host.x=1300;S.player.sprinting=true;S.player.moving=true;
run(S,3,()=>{S.player.x+=296/60;});
ok(S.caught,'sprint through Agent captured');

/* 3 transform -> chase 297 */
S=mk();A=S.agents[0];A.x=1400;A.host.x=1400;A.dir=-1;S.agents[1].x=3200;S.agents[1].host.x=3200;
run(S,6);ok(A.transformed&&S.caught,'host transforms and chases to capture');
ok(E.RULES.agentChase===297&&E.RULES.agentHunted===216,'chase 297 / hunted 216 locked speeds');

/* 4 hide at Agent feet after decoy release: bypass then exit
   beside him is recognised (not ignored forever) */
S=mk();A=chaseSetup(S);S.player.dir=-1;E.throwDecoy(S);run(S,4);
E.hideAt(S,A.x+20);run(S,1);
ok(!S.caught,'hidden player not grabbed in grate');
E.unhide(S);S.player.moving=true;S.player.dir=1;
run(S,4,()=>{S.player.x+=60/60;});
ok(S.caught||A.state==='chase'||A.state==='seek','exit beside Agent recognised');

/* 5 Board 1 parity: single Agent decoy pull + release + capture */
S=mk({agents:1});A=chaseSetup(S);S.player.dir=-1;E.throwDecoy(S);run(S,8);
ok(S.caught,'Board 1 single-Agent decoy release captures');

/* 6 Freed still untouched (only actually Freed) */
S=mk({freed:true});A=S.agents[0];A.x=1400;A.host.x=1400;A.dir=-1;run(S,4);
ok(!S.caught&&!A.transformed,'Freed player not hunted/touched');

/* 7 far host does not trek across floor for decoy / block release */
S=mk();A=chaseSetup(S);S.player.dir=-1;E.throwDecoy(S);run(S,8);
ok(!S.noise||S.noise.checked&&S.noise.checked[0],'noise spent after transformed Agent checks');

console.log(`\n${pass}/${pass+fail}`);process.exit(fail?1:0);
