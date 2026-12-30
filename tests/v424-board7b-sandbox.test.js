/* v424 Board 7B sandbox world — D.L. Dec 27: "board created where
   the NPCs can walk around it, like a sandbox world", video perfect. */
const assert=require('assert');const fs=require('fs');
const B=require('../js/board7b.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
const W=B.WORLD;
// world fits phone landscape, stations/labels in safe area
ok(W.w===844&&W.h===390,'world 844x390');
for(const c of B.CREWS){
  ok(c.at[0]>60&&c.at[0]<790&&c.at[1]>100&&c.at[1]<260,c.id+' station in world');
  ok(c.tag[1]>=W.topBar&&c.tag[1]<W.h-W.bottomBar,c.id+' label clear of bars');
  ok(B.onWalkable(c.at[0],c.at[1]),c.id+' station floor walkable');
  ok(c.crops.length>=4,c.id+' work poses');
}
// graph: every node reachable from dock, stations need stairs
for(const node of Object.keys(W.nodes)){
  const p=B.findPath('dL',node);ok(p.length>0&&p[p.length-1]===node,'reachable '+node);
}
const toPower=B.findPath('dL','aPow');
ok(toPower.includes('bStairDock1')&&toPower.includes('aS1'),'dock->power uses both stairs: '+toPower);
// blocked: water, walls, air are not walkable
ok(!B.onWalkable(422,360),'water blocked');
ok(!B.onWalkable(140,80),'inside power equipment blocked');
ok(!B.onWalkable(422,180),'air between levels blocked');
ok(B.onWalkable(422,318)&&B.onWalkable(298,182),'dock + stair walkable');
// agents travel, never teleport, stay on walkable ground
let seed=42;const rng=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
const agents=[];
B.CREWS.forEach((c,ci)=>{for(let k=0;k<6;k++){
  const a=B.makeAgent('crew',c.id,k,W.homes[(ci+k)%W.homes.length],ci*10+k);
  B.sendToWork(a);agents.push(a);}});
for(let k=0;k<12;k++){const a=B.makeAgent('civilian',null,k,W.homes[k%W.homes.length],k*7);
  B.sendWander(a,rng);agents.push(a);}
for(let k=0;k<6;k++){const a=B.makeAgent('wander',null,k,'dMid',k*5);
  B.sendWander(a,rng);agents.push(a);}
let maxStep=0,prev=agents.map(a=>[a.x,a.y]);
for(let t=0;t<600;t++){B.stepAgents(agents,0.1,rng);
  agents.forEach((a,i)=>{const d=Math.hypot(a.x-prev[i][0],a.y-prev[i][1]);
    if(d>maxStep)maxStep=d;prev[i]=[a.x,a.y];
    assert(B.onWalkable(a.x,a.y),'agent off walkable ground '+a.kind+' '+a.x+','+a.y);
    assert(a.x>=20&&a.x<=824&&a.y>=120&&a.y<=330,'agent inside city');});}
ok(maxStep<9,'no teleporting, max step/0.1s='+maxStep.toFixed(2));
const working=agents.filter(a=>a.kind==='crew'&&a.mode==='work');
ok(working.length===30,'all 30 crew reps reached station and work, got '+working.length);
for(const c of B.CREWS)ok(working.filter(a=>a.crew===c.id).length===6,c.id+' 6 working');
// representative counts scale, performance safe
const d=B.desiredAgents({power:18,ship:18,security:18,builders:18,medics:18},326);
ok(d.power===6&&d.civilians===12&&d.wanderers===6,'reps at D.L. counts');
ok(B.repCount(0)===0&&B.repCount(1)===1&&B.repCount(1000)===14,'rep scaling caps'); /* v436 supersedes the v424 pin: rep cap 6 -> 14 for the big world */
// economy/assignment preserved
const s=B.fresh();B.autoAssign(s,416,B.capacity(8));
ok(B.assigned(s)===90&&B.rate(s)>0,'auto-assign + earn preserved');
ok(B.spriteCensus()>=60&&B.LIFE_CROPS.length>=17,'whole sprite sheet wired');
// source guards
const src=fs.readFileSync(__dirname+'/../js/board7b.js','utf8');
ok(src.includes('SANDBOX WORLD'),'sandbox world built');
ok(!src.includes('CITY_CROP'),'picture-background crop removed');
ok(src.includes('sendToWork')&&src.includes('stepAgents'),'NPCs travel to jobs');
ok(src.includes('.b7b-bar{position:absolute;left:0;right:0;bottom:0'),'bottom bar overlay');
ok(src.includes('TERMS')&&src.includes('AUTO-ASSIGN'),'terms + auto-assign');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
ok(ver.includes("'v424'"),'version v424');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');
ok(idx.includes('js/board7b.js?v=424'),'index query v424');
console.log('v424 board7b sandbox: '+n+' checks PASS');
