/* v253 NPC sticking root fix (D.L. after v252: "We still have
   NPCs sticking"). Reproduced first on v252 with long sims:
   trying-to-move-but-not-displacing up to 176s, idle up to
   277s, Board 3 pair merged up to 45s, NPC on player 113s.
   Roots: head-on separation push cancelled movement exactly
   (equilibrium face-to-face), cross-lane push chained a frozen
   row, anti-train wait had no cap (queue deadlock), re-entry
   teleported beyond its own trigger (frozen offscreen), host
   exempt as blocker, player no blocker, edge targets re-picked
   on the spot (idle loop), illusion had no separation.
   Lock #1 preserved: scatter 230/0.75s + sidestep, speeds
   297/216/296, pass props, same-lane separation 36. */
const fs=require('fs');let p=0,f=0;
const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const e=fs.readFileSync('js/runner-engine.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),
ill=fs.readFileSync('js/board2-illusion.js','utf8');
ok(idx.includes('VERSION v253')&&sw.includes('jack-in-v253'),'version v253');
ok(idx.includes('js/runner-engine.js?v=253')&&
   idx.includes('js/board2-illusion.js?v=253'),'queries v253');
ok(ill.includes('separatePeople'),'illusion separates people');
require('../js/runner-engine.js');const E=globalThis.XtrixRunner;
ok(E.RULES.agentChase===297&&E.RULES.agentHunted===216&&
   E.RULES.sprint===296,'Lock #1 speeds kept');
let seed=42;Math.random=()=>{seed=(seed*1103515245+12345)&0x7fffffff;
  return seed/0x7fffffff;};
function person(id,x,o){return Object.assign({id,x,dir:1,target:x,pauseT:0,
  speed:55,phase:0,lane:1,moving:false},o||{});}
function state(people,o){return Object.assign({world:3900,floor:1,trace:0,
  hunted:false,noise:null,proj:null,hides:[],freed:false,throws:2,
  code:{on:false,charge:100},caught:false,
  player:{x:200,dir:1,hidden:false,laneY:13,moving:false,sprinting:false},
  people,agents:[],agent:null},o||{});}
const dt=1/60;
/* head-on pair passes instead of sticking face to face */
{
  const a=person('a',1000,{target:3000}),b=person('b',1600,{dir:-1,target:400});
  const S=state([a,b]);let overlap=0,maxOverlap=0;
  for(let t=0;t<40;t+=dt){E.updatePeople(S,dt);
    if(Math.abs(a.x-b.x)<34){overlap+=dt;maxOverlap=Math.max(maxOverlap,overlap);}
    else overlap=0;}
  ok(a.x>2900&&b.x<500,'head-on both arrive a='+a.x.toFixed(0)+' b='+b.x.toFixed(0));
  ok(maxOverlap<1,'head-on overlap <1s max='+maxOverlap.toFixed(2));
}
/* mover passes a stationary person without shoving them */
{
  const a=person('a',1000,{target:3000,speed:60});
  const b=person('b',1500,{target:1500,pauseT:999});
  const S=state([a,b]);let maxA=0;
  for(let t=0;t<45;t+=dt){E.updatePeople(S,dt);maxA=Math.max(maxA,a.x);}
  ok(maxA>2900,'mover passes stationary maxA='+maxA.toFixed(0));
  ok(Math.abs(b.x-1500)<40,'stationary not shoved b='+b.x.toFixed(0));
}
/* wait queue drains: three in a lane, leader paused long */
{
  const a=person('a',1000,{target:3400,speed:60});
  const b=person('b',1080,{target:3400,speed:55});
  const c=person('c',1160,{target:1160,pauseT:6});
  const S=state([a,b,c]);let maxA=0,maxB=0;
  for(let t=0;t<60;t+=dt){E.updatePeople(S,dt);
    maxA=Math.max(maxA,a.x);maxB=Math.max(maxB,b.x);}
  ok(maxA>2000&&maxB>2000,'queue drains past paused leader maxA='+
     maxA.toFixed(0)+' maxB='+maxB.toFixed(0));
}
/* re-entry: walked-off person comes back and keeps walking;
   a re-entering person is never re-teleported */
{
  const a=person('a',-70,{target:-120,speed:60});
  const S=state([a]);S.player.x=3000;
  let entered=false;
  for(let t=0;t<30;t+=dt){E.updatePeople(S,dt);
    if(a.x>200&&a.x<3700)entered=true;}
  ok(entered,'walked-off re-enters and walks in x='+a.x.toFixed(0));
  const b=person('b',-40,{target:1500,speed:60});
  const S2=state([b]);
  for(let t=0;t<30;t+=dt)E.updatePeople(S2,dt);
  ok(b.x>1000,'re-entering walks in, no teleport loop x='+b.x.toFixed(0));
}
/* follower behind a staring host does not stick to him */
{
  const host=person('host',1500,{target:1500,pauseT:0});
  const a=person('a',1380,{target:3400,speed:60});
  const S=state([host,a]);E.possess(S,host,0);
  S.agent.state='host';S.player.x=300; /* host stares/drifts far side */
  let contact=0,maxContact=0,maxA=0;
  for(let t=0;t<40;t+=dt){E.updatePeople(S,dt);E.updateAgent(S,dt);
    maxA=Math.max(maxA,a.x);
    if(Math.abs(a.x-host.x)<34){contact+=dt;maxContact=Math.max(maxContact,contact);}
    else contact=0;}
  ok(maxA>2200,'follower gets past host maxA='+maxA.toFixed(0));
  ok(maxContact<2,'host contact bounded max='+maxContact.toFixed(2));
}
/* NPC does not stick on a stationary player */
{
  const a=person('a',1000,{target:3400,speed:60});
  const S=state([a]);S.player.x=1500;
  let contact=0,maxContact=0,maxA=0;
  for(let t=0;t<45;t+=dt){E.updatePeople(S,dt);maxA=Math.max(maxA,a.x);
    if(Math.abs(a.x-S.player.x)<30){contact+=dt;maxContact=Math.max(maxContact,contact);}
    else contact=0;}
  ok(maxA>3000,'npc passes stationary player maxA='+maxA.toFixed(0));
  ok(maxContact<2,'player contact bounded max='+maxContact.toFixed(2));
}
/* scatter at a floor edge flips instead of pinning to the wall */
{
  const host=person('host',240,{target:240});
  const a=person('a',120,{target:2000,pauseT:5});
  const S=state([host,a],{peopleOnFloor:true});
  E.possess(S,host,0);const A=S.agent;
  A.transformed=true;A.state='chase';A.dir=-1;A.moving=true;A.laneY=13;
  S.player.x=80;A.lastSeen=80;
  E.updatePeople(S,dt);
  ok(a.scatterT>0&&a.scatterDir===1,'edge scatter flips past agent');
}
/* long sims: no trying-stuck >1s, no idle-forever, no merged-
   still pair >1s, Agent contact <1s. Passing/scatter overlap
   while both displace is bounded separately. */
function longSim(name,world,seed0,opts){
  seed=seed0;const people=[];
  for(let i=0;i<10;i++){
    const x=Math.max(360,Math.min(world-140,
      420+(world-700)*(i/9)+(Math.random()*120-60)));
    const w=person('n'+i,x,{dir:Math.random()<.5?-1:1,
      phase:Math.random()*6,pauseT:Math.random()*2,
      speed:42+Math.random()*26});
    if(opts.lanes)w.lane=i%2;else delete w.lane;
    people.push(w);}
  const S=state(people,{world,peopleOnFloor:!!opts.onFloor,
    intercept:{finalX:world-200},dash:0,cooldown:0,sprintT:0});
  S.player.x=220;E.spawnAgents(S,opts.agents||1);
  const idle=people.map(()=>0),tryT=people.map(()=>0),
        prev=people.map(w=>w.x),pairStill={},agentT={};
  let idleMax=0,tryMax=0,pairStillMax=0,agentMax=0,pairMax=0;
  const pairT={};
  for(let t=0;t<(opts.T||240);t+=dt){
    const cyc=(t%60)/60;
    E.movePlayer(S,cyc<.5?1:-1,t%17<3,dt,0);
    if(S.caught){S.caught=false;S.trace=40;S.hunted=false;
      E.spawnAgents(S,opts.agents||1);}
    E.updatePeople(S,dt);E.updateAgent(S,dt);
    if(S.caught)S.caught=false;
    people.forEach((w,i)=>{
      const host=E.agentsOf(S).some(A=>A.host===w);
      if(!host&&!w.moving){idle[i]+=dt;idleMax=Math.max(idleMax,idle[i]);}
      else idle[i]=0;
      const disp=Math.abs(w.x-prev[i])/dt;
      if(!host&&w.pauseT<=0&&!(w.scatterT>0)&&
         Math.abs(w.target-w.x)>60&&disp<8){
        tryT[i]+=dt;tryMax=Math.max(tryMax,tryT[i]);}
      else tryT[i]=0;
      prev[i]=w.x;
      E.agentsOf(S).forEach((A,ai)=>{
        if(A.host===w)return;const k=i+'a'+ai;
        const npcDepth=(w.lane===0?-13:13)+(w.yOff||0);
        if(A.transformed&&Math.abs(w.x-A.x)<40&&
           Math.abs(npcDepth-(A.laneY||0))<10){
          agentT[k]=(agentT[k]||0)+dt;
          agentMax=Math.max(agentMax,agentT[k]);}
        else agentT[k]=0;});
    });
    for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){
      const a=people[i],b=people[j],k=i+'-'+j;
      const same=a.lane==null||b.lane==null||a.lane===b.lane;
      if(same&&Math.abs(a.x-b.x)<34){
        pairT[k]=(pairT[k]||0)+dt;pairMax=Math.max(pairMax,pairT[k]);
        const aDepth=(a.lane===0?-13:13)+(a.yOff||0);
        const bDepth=(b.lane===0?-13:13)+(b.yOff||0);
        if(!a.moving&&!b.moving&&Math.abs(aDepth-bDepth)<10){
          pairStill[k]=(pairStill[k]||0)+dt;
          pairStillMax=Math.max(pairStillMax,pairStill[k]);}
        else pairStill[k]=0;
      }else{pairT[k]=0;pairStill[k]=0;}
    }
  }
  console.log(name,'tryMax='+tryMax.toFixed(2),'idleMax='+idleMax.toFixed(2),
    'pairStillMax='+pairStillMax.toFixed(2),'pairMax='+pairMax.toFixed(2),
    'agentMax='+agentMax.toFixed(2));
  ok(tryMax<1,name+' no trying-stuck >1s');
  ok(idleMax<6.5,name+' no idle-forever');
  ok(pairStillMax<1,name+' no merged-still pair >1s');
  ok(agentMax<1,name+' agent contact <1s');
  ok(pairMax<4.5,name+' passing overlap bounded');
}
[4140,4350,4350,3900].forEach((w,i)=>
  longSim('B1 floor'+(i+1),w,2000+i*777,{lanes:true,T:240}));
longSim('B3',3900,4000,{onFloor:true,agents:2,T:360});
longSim('B3 seed2',3900,59555,{onFloor:true,agents:2,T:360});
console.log(`v253 ${p}/${p+f}`);process.exit(f?1:0);
