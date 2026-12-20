const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const e=fs.readFileSync('js/runner-engine.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(e.includes('v245 Agent scatter'),'scatter in engine');
ok(idx.includes('VERSION v255')&&sw.includes('jack-in-v255'),'version v245');
ok(idx.includes('js/runner-engine.js?v=255'),'engine query v245');
require('../js/runner-engine.js');const E=globalThis.XtrixRunner;
ok(E.RULES.agentChase===297&&E.RULES.agentHunted===216,'speeds 297/216 kept');
// Agent chases through a crowd, both directions: never sticks,
// NPCs scatter in depth, then resume patrol toward targets.
function run(dir){
  const px=dir>0?2300:1600, ax=dir>0?600:3300;
  const host={id:'host',x:ax,dir:dir,target:ax,pauseT:0,speed:58,phase:0,lane:1,moving:true};
  const crowd=Array.from({length:6},(_,i)=>({id:'n'+i,
    x:ax+dir*(180+i*55),dir:-dir,target:ax+dir*(180+i*55),
    pauseT:2,speed:50+i*3,phase:i,lane:1,moving:false}));
  const S={world:3900,floor:1,trace:100,hunted:false,noise:null,proj:null,
    hides:[],freed:false,peopleOnFloor:true,
    player:{x:px,hidden:false,laneY:13,moving:false},
    people:[host,...crowd],agents:[],agent:null,caught:false};
  E.possess(S,host,0);const A=S.agent;
  A.transformed=true;A.state='chase';A.dir=dir;A.moving=true;A.lastSeen=px;A.laneY=13;
  let stuck=0,maxStuck=0,prev=A.x,scattered=0,minDepthGap=0;
  for(let i=0;i<60*16&&!S.caught;i++){
    E.updatePeople(S,1/60);E.updateAgent(S,1/60);
    const v=Math.abs(A.x-prev)*60;prev=A.x;
    if(A.state==='chase'&&v<100){stuck+=1/60;maxStuck=Math.max(maxStuck,stuck);}
    else stuck=0;
    crowd.forEach(w=>{if(w.scatterT>0)scattered=Math.max(scattered,1);
      if(Math.abs(w.x-A.x)<40)
        minDepthGap=Math.max(minDepthGap,Math.abs((w.yOff||0)));});
    if(dir>0?A.x>px-120:A.x<px+120)break;
  }
  const reached=dir>0?A.x>px-200:A.x<px+200;const endX=A.x;
  // resume: after scatter ends NPCs move toward patrol targets
  crowd.forEach(w=>{w.target=w.x+dir*400;w.pauseT=0;});
  const before=crowd.map(w=>w.x);
  A.state='patrol';A.transformed=false;A.moving=false;A.x=dir>0?100:3800;host.x=A.x;
  for(let i=0;i<180;i++)E.updatePeople(S,1/60);
  const resumed=crowd.filter((w,i)=>(w.x-before[i])*dir>20).length;
  return {reached,maxStuck,scattered,resumed,minDepthGap,ax:endX};
}
let r=run(1);
ok(r.reached,'agent reaches player L->R x='+r.ax.toFixed(0));
ok(r.maxStuck<0.5,'no stuck >0.5s L->R max='+r.maxStuck.toFixed(2));
ok(r.scattered===1,'npcs scattered L->R');
ok(r.resumed>=5,'npcs resume patrol L->R '+r.resumed+'/6');
r=run(-1);
ok(r.reached,'agent reaches player R->L x='+r.ax.toFixed(0));
ok(r.maxStuck<0.5,'no stuck >0.5s R->L max='+r.maxStuck.toFixed(2));
ok(r.scattered===1,'npcs scattered R->L');
ok(r.resumed>=5,'npcs resume patrol R->L '+r.resumed+'/6');
console.log(`v245 ${p}/${p+f}`);process.exit(f?1:0);
