const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const g=fs.readFileSync('js/game.js','utf8'),e=fs.readFileSync('js/runner-engine.js','utf8'),
npc=fs.readFileSync('js/npc-sprites.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
// clones: every Board1 cast slot unique painted person, no nulls
const cast=npc.match(/CAST=\{([\s\S]*?)\};/)[1];
for(let fl=1;fl<=4;fl++){
  const row=cast.match(new RegExp(fl+':\\[([^\\]]+)\\]'))[1];
  const keys=[...row.matchAll(/'([a-z0-9]+)'/g)].map(m=>m[1]);
  ok(keys.length===10&&new Set(keys).size===10,'floor '+fl+' 10 unique cast '+keys.join(','));
  ok(!row.includes('null'),'floor '+fl+' no null clone slot');
  keys.forEach(k=>ok(npc.includes('"'+k+'":{'),'art exists '+k));
}
ok(!g.includes("XtrixKling.draw(gx,'npc-walk'"),'no shared Kling npc-walk clone fallback');
ok(e.includes('patrolTargetFor')&&e.includes('anti-train'),'anti-bunch in engine');
ok(idx.includes('VERSION v248')&&sw.includes('jack-in-v248'),'version v248');
ok(idx.includes('js/game.js?v=248')&&idx.includes('js/runner-engine.js?v=248')&&idx.includes('js/npc-sprites.js?v=248'),'queries v248');
require('../js/runner-engine.js');const E=globalThis.XtrixRunner;
ok(E.RULES.agentChase===297&&E.RULES.agentHunted===216,'Lock#1 speeds kept');
// long sim: no bunched march (>=4 same-dir moving within 300px) sustained
let worst=0;
for(let trial=0;trial<4;trial++){
  const people=Array.from({length:10},(_,i)=>({id:'n'+i,x:420+3440*i/9,dir:1,
    target:420+3440*i/9,pauseT:(i%5)*0.4,speed:42+((i*29)%26),phase:i*1.3,lane:i%2,moving:false}));
  const S={world:4140,player:{x:200},people,agents:[],agent:null};
  let bunch=0;const frames=60*180;
  for(let t=0;t<frames;t++){E.updatePeople(S,1/60);
    const xs=people.filter(w=>w.moving);
    let hit=false;
    for(const a of xs){const grp=xs.filter(w=>w.dir===a.dir&&Math.abs(w.x-a.x)<300).length;
      if(grp>=4){hit=true;break;}}
    if(hit)bunch++;}
  worst=Math.max(worst,bunch/frames);
  console.log('trial',trial,'bunch%',(100*bunch/frames).toFixed(2));
}
ok(worst<0.05,'bunched-march time <5% worst='+(100*worst).toFixed(2)+'%');
// cross-lane pair separates (visual bunch across 13px lanes)
const a={id:'a',x:1000,dir:1,target:1000,pauseT:5,speed:55,phase:0,lane:0,moving:false};
const c={id:'c',x:1010,dir:1,target:1010,pauseT:5,speed:55,phase:2,lane:1,moving:false};
const S2={world:4140,player:{x:200},people:[a,c],agents:[],agent:null};
for(let i=0;i<60;i++)E.updatePeople(S2,1/60);
ok(Math.abs(a.x-c.x)>=48,'cross-lane separation '+Math.abs(a.x-c.x).toFixed(1));
console.log(`v248 ${p}/${p+f}`);process.exit(f?1:0);
