const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
let pass=0,fail=0;const t=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
let seed=12345;Math.random=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
eval(read('js/runner-engine.js'));
const R=globalThis.XtrixRunner;
const src=read('js/runner-engine.js');
/* Lock #1 numbers untouched */
t('agent chase 297',R.RULES.agentChase===297);
t('sprint 296',R.RULES.sprint===296);
t('scatter flee 230 locked',/w\.x\+=w\.dir\*230\*dt/.test(src));
t('scatter 0.75s locked',/w\.scatterT=0\.75/.test(src));
t('one scatter per pass cooldown',/_scatterCoolT=2\.6/.test(src));
function run(o){
  const people=o.xs.map((x,i)=>({x,lane:i%2,speed:55+((i*13)%20),dir:1,target:x+800,homeX:x,phase:i*1.3,pauseT:0,moving:true,yOff:0,id:'n'+i}));
  const host={x:o.agentX,lane:1,speed:60,dir:o.agentDir,target:o.agentX,phase:0,pauseT:0,moving:true,yOff:0,id:'host'};people.push(host);
  let host2=null;if(o.agents2){host2={x:o.agents2.x,lane:0,speed:60,dir:o.agents2.dir,target:o.agents2.x,phase:2,pauseT:0,moving:true,yOff:0,id:'host2'};people.push(host2);}
  const S={world:3900,floor:1,people,peopleOnFloor:!!o.peopleOnFloor,
    player:{x:200,laneY:13,hidden:true,dir:1,moving:false},trace:0};
  const A={host,x:o.agentX,dir:o.agentDir,transformed:true,moving:true,state:'chase',laneY:13,phase:0};
  S.agent=A;S.agents=[A];
  if(host2)S.agents.push({host:host2,x:o.agents2.x,dir:o.agents2.dir,transformed:true,moving:true,state:'chase',laneY:-13,phase:0});
  const sc=people.map(()=>0),prev=people.map(()=>false);let max72same=0,dense=0;const dt=1/60;
  for(let tt=0;tt<6;tt+=dt){
    for(const ag of S.agents){ag.x+=ag.dir*297*dt;ag.host.x=ag.x;ag.host.dir=ag.dir;ag.host.moving=true;
      if(ag.x>S.world-60)ag.dir=-1;if(ag.x<60)ag.dir=1;}
    R.updatePeople(S,dt);
    people.forEach((w,i)=>{const s=w.scatterT>0;if(s&&!prev[i])sc[i]++;prev[i]=s;});
    const npcs=people.filter(w=>w!==host&&w!==host2);
    for(const lane of [0,1]){const xs=npcs.filter(w=>w.lane===lane).map(w=>w.x).sort((a,b)=>a-b);
      for(let i=0;i<xs.length;i++)max72same=Math.max(max72same,xs.filter(x=>x>=xs[i]&&x<xs[i]+72).length);}
    if(tt>1&&tt<3.5){const xs=npcs.map(w=>w.x).sort((a,b)=>a-b);let mx=0;
      for(let i=0;i<xs.length;i++)mx=Math.max(mx,xs.filter(x=>x>=xs[i]&&x<xs[i]+160).length);
      if(mx>=4)dense++;}
  }
  return {sc:sc.slice(0,o.xs.length),max72same,dense};
}
const fwd=run({xs:[1000,1070,1140,1210,1280,1350],agentX:820,agentDir:1});
t('fwd: one scatter per NPC per pass',fwd.sc.every(n=>n===1));
t('fwd: same-lane density capped',fwd.max72same<=2);
const rev=run({xs:[2900,2830,2760,2690,2620,2550],agentX:3080,agentDir:-1});
t('rev: one scatter per NPC per pass',rev.sc.every(n=>n===1));
const edge=run({xs:[3520,3590,3660,3730],agentX:3340,agentDir:1,peopleOnFloor:true});
t('edge: no snowplow retrigger',edge.sc.every(n=>n<=2));
const two=run({xs:[1500,1580,1660,1740,1820,1900],agentX:1320,agentDir:1,agents2:{x:2080,dir:-1},peopleOnFloor:true});
t('two agents: no ping-pong herd',two.sc.every(n=>n<=2));
const dense=run({xs:[1000,1050,1100,1150,1200,1250,1300,1350],agentX:820,agentDir:1});
t('dense: one scatter per NPC',dense.sc.every(n=>n===1));
t('dense: herd density bounded',dense.dense<120);
/* markers together */
const idx=read('index.html'),sw=read('sw.js');
t('intro v291',idx.includes('VERSION v291'));
t('title v291',idx.includes('id="titleVersion">v291'));
t('runner-engine query v291',idx.includes('js/runner-engine.js?v=291'));
t('sw cache v291',sw.includes("jack-in-v291"));
console.log(`v291-anti-herd-scatter ${pass}/${pass+fail}`);
process.exit(fail?1:0);
