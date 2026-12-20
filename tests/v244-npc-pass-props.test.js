const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const g=fs.readFileSync('js/game.js','utf8'),b=fs.readFileSync('js/board3.js','utf8'),
e=fs.readFileSync('js/runner-engine.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(!g.includes('blockers.push')&&!b.includes('blockers.push'),'no prop blockers B1/B3');
ok(!g.includes('w.target=w.x+side*280')&&!b.includes('n.target=n.x+side*280'),'no prop-edge snap/turn');
ok(g.includes('NPCs PASS props')&&b.includes('NPCs pass props'),'pass-props rule noted');
ok(g.includes("id:'b1-'+LV.id+'-'+i"),'unique worker ids');
ok(e.includes('v244 separation'),'engine separation');
ok(idx.includes('VERSION v253')&&sw.includes('jack-in-v253'),'version v244');
ok(idx.includes('js/game.js?v=252')&&idx.includes('js/board3.js?v=253')&&idx.includes('js/runner-engine.js?v=253'),'queries v244');
// engine sim: NPC traverses full floor past every prop x, both directions
require('../js/runner-engine.js');const E=globalThis.XtrixRunner;
const props=[500,900,1300,1700,2100,2500,2900,3300];
function traverse(from,to){
  const w={id:'a',x:from,dir:Math.sign(to-from),target:to,pauseT:0,speed:60,phase:0,lane:1,moving:false};
  const S={world:3900,player:{x:200},people:[w],agents:[],agent:null};
  let crossed=new Set(),prev=w.x;
  for(let i=0;i<60*90&&Math.abs(w.x-to)>10;i++){E.updatePeople(S,1/60);
    props.forEach(px=>{if((prev-px)*(w.x-px)<=0&&prev!==w.x)crossed.add(px);});prev=w.x;}
  return {x:w.x,crossed:crossed.size};
}
let r=traverse(360,3600);ok(r.crossed===props.length&&r.x>3550,'traverses L->R past all props x='+r.x.toFixed(0));
r=traverse(3600,360);ok(r.crossed===props.length&&r.x<410,'traverses R->L past all props x='+r.x.toFixed(0));
// duplicate lockstep pair separates + desyncs
const a={id:'a',x:1000,dir:1,target:3000,pauseT:0,speed:55,phase:2,lane:1,moving:false};
const c={id:'c',x:1000,dir:1,target:3000,pauseT:0,speed:55,phase:2,lane:1,moving:false};
const S={world:3900,player:{x:200},people:[a,c],agents:[],agent:null};
for(let i=0;i<120;i++)E.updatePeople(S,1/60);
ok(Math.abs(a.x-c.x)>=30,'separation min dist='+Math.abs(a.x-c.x).toFixed(1));
ok(Math.abs(a.phase-c.phase)>0.05||a.speed!==c.speed,'phase/speed desynced');
ok(new Set(S.people.map(w=>w.id)).size===2,'unique ids');
// crowd: 10 same-lane, min separation after settle
const crowd=Array.from({length:10},(_,i)=>({id:'n'+i,x:1000+i*4,dir:1,target:3600,pauseT:0,speed:50+i,phase:i,lane:1,moving:false}));
const S2={world:3900,player:{x:200},people:crowd,agents:[],agent:null};
for(let i=0;i<300;i++)E.updatePeople(S2,1/60);
let minD=1e9;for(let i=0;i<10;i++)for(let j=i+1;j<10;j++)minD=Math.min(minD,Math.abs(crowd[i].x-crowd[j].x));
ok(minD>=25,'crowd min separation='+minD.toFixed(1));
console.log(`v244 ${p}/${p+f}`);process.exit(f?1:0);
