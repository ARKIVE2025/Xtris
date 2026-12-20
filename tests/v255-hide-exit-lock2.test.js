const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const e=fs.readFileSync('js/runner-engine.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),
lock=fs.readFileSync('docs/LOCK_LIST.md','utf8');
ok(idx.includes('VERSION v255')&&sw.includes('jack-in-v255'),'version v255');
ok(idx.includes('js/runner-engine.js?v=255'),'engine query v255');
require('../js/runner-engine.js');const E=globalThis.XtrixRunner;
ok(E.RULES.hideExitHearDist===85,'hear 170->85');
ok(E.RULES.hideExitFollowDist===160,'follow 320->160');
// Hide-exit checkback boundaries: Agent bypassing rightward,
// player exits behind him.
function exitCase(dist,moving,dir){
  const host={id:'host',x:2000,dir:1,target:2000,pauseT:0,speed:58,phase:0,lane:1,moving:true};
  const S={world:3900,floor:1,trace:10,hunted:false,noise:null,hides:[],freed:false,
    peopleOnFloor:true,player:{x:2000-dist,hidden:false,laneY:13,moving:moving,dir:dir},
    people:[host],agents:[],agent:null,caught:false,events:[]};
  S.onEvent=n=>S.events.push(n);
  E.possess(S,host,0);const A=S.agent;
  A.transformed=true;A.state='bypass';A.dir=1;A.laneY=13;
  A.bypass={hideX:2000-dist,dir:1,t:1,graceT:2.8,targetX:2560};
  E.updateBypass(S,1/60,A);
  return {heard:S.events.includes('heard'),bypass:!!A.bypass,checkback:A.checkbackT};
}
ok(exitCase(84,false,1).heard,'exit 84 behind: heard (danger kept)');
ok(!exitCase(86,false,1).heard,'exit 86 behind: not recognised');
ok(!exitCase(120,false,1).heard,'exit 120 behind: safe (was heard at 170)');
ok(exitCase(159,true,1).heard,'following 159: heard');
ok(!exitCase(161,true,1).heard,'following 161: not recognised');
ok(!exitCase(200,true,1).heard,'following 200: safe (was heard at 320)');
ok(exitCase(84,true,-1).heard,'exit right beside him moving away still heard');
// Lock #2: Agents walk through ends, nothing blocks.
ok(lock.includes('Lock #2')||lock.includes('| 2 |'),'lock list has Lock #2');
ok(!/A\.x=onFloorX|A\.lastSeen=onFloorX|peopleOnFloor\)a\.x=onFloorX/.test(e),'no Agent floor-end clamp in engine');
function patrolThroughEnd(side){
  const ax=side<0?100:3800;
  const host={id:'host',x:ax,dir:side,target:side<0?-120:4020,pauseT:0,speed:58,phase:0,lane:1,moving:true};
  const near=Array.from({length:3},(_,i)=>({id:'n'+i,x:1900+i*60,dir:1,target:1900+i*60,pauseT:9,speed:50,phase:i,lane:1,moving:false}));
  const S={world:3900,floor:1,trace:10,hunted:false,noise:null,hides:[],freed:false,
    peopleOnFloor:true,player:{x:2000,hidden:false,laneY:13,moving:false,dir:1},
    people:[host,...near],agents:[],agent:null,caught:false};
  E.possess(S,host,0);const A=S.agent;
  A.transformed=true;A.state='patrol';A.dir=side;A.laneY=13;A.lostT=0;A.target=host.target;
  let crossed=false,minX=A.x,maxX=A.x;
  for(let i=0;i<60*6;i++){E.updateAgent(S,1/60);minX=Math.min(minX,A.x);maxX=Math.max(maxX,A.x);
    if(side<0?A.x<0:A.x>S.world)crossed=true;
    if(A.host!==host)break;}
  return {crossed,minX,maxX};
}
const L=patrolThroughEnd(-1),R=patrolThroughEnd(1);
ok(L.crossed&&L.minX<0,'Board3 patrol Agent walks through left end '+L.minX.toFixed(0));
ok(R.crossed&&R.maxX>3900,'Board3 patrol Agent walks through right end '+R.maxX.toFixed(0));
// Bypass carries him through the end too.
(function(){
  const host={id:'host',x:3750,dir:1,target:3750,pauseT:0,speed:58,phase:0,lane:1,moving:true};
  const S={world:3900,floor:1,trace:10,hunted:false,noise:null,hides:[],freed:false,
    peopleOnFloor:true,player:{x:3800,hidden:true,laneY:13,moving:false,dir:1},
    people:[host],agents:[],agent:null,caught:false};
  E.possess(S,host,0);const A=S.agent;A.transformed=true;A.state='chase';A.dir=1;
  E.startBypass(S,A);
  ok(A.bypass.targetX>3900,'bypass target past right end '+A.bypass.targetX);
  for(let i=0;i<60*5&&A.bypass;i++)E.updateBypass(S,1/60,A);
  ok(A.x>3900,'bypass walked Agent through right end '+A.x.toFixed(0));
})();
// Ordinary NPCs still stay on floor (Board 3 populated).
(function(){
  const host={id:'host',x:2000,dir:1,target:2000,pauseT:0,speed:58,phase:0,lane:1,moving:false};
  const w={id:'w',x:60,dir:-1,target:-120,pauseT:0,speed:60,phase:0,lane:1,moving:true};
  const S={world:3900,floor:1,trace:10,hunted:false,noise:null,hides:[],freed:false,
    peopleOnFloor:true,player:{x:2000,hidden:false,laneY:13,moving:false,dir:1},
    people:[host,w],agents:[],agent:null,caught:false};
  E.possess(S,host,0);
  for(let i=0;i<300;i++)E.updatePeople(S,1/60);
  ok(w.x>=40&&w.x<=3860,'ordinary NPC stays on floor '+w.x.toFixed(0));
})();
console.log(`v255-hide-exit-lock2 ${p}/${p+f}`);process.exit(f?1:0);
