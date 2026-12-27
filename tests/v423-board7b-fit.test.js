/* v423 Board 7B fit fix — D.L. phone video Dec 27:
   city shrunk with black side bars, bottom clipped, sprites unused. */
const assert=require('assert');const fs=require('fs');
const B=require('../js/board7b.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
// cover fit fills 844x390 edge-to-edge, no side bars
const cov=B.coverRect(844,390);
ok(cov.x<=0&&cov.x+cov.w>=844,'city fills width');
ok(cov.y<=0&&cov.y+cov.h>=390,'city fills height');
// every station + marker inside visible screen
for(const c of B.CREWS){
  const mx=cov.x+c.tag[0]*cov.w,my=cov.y+c.tag[1]*cov.h;
  ok(mx>30&&mx<814&&my>44&&my<340,c.id+' marker on screen '+mx+','+my);
  const gx=cov.x+c.at[0]*cov.w,gy=cov.y+c.at[1]*cov.h;
  ok(gx>0&&gx<844&&gy>0&&gy<390,c.id+' crew ground on screen');
  ok(c.crops.length>=4,c.id+' has >=4 work poses');
}
ok(B.LIFE_CROPS.length>=17,'all city-life sprites wired');
ok(B.PROPS.length>=12,'props wired: solar/crane/boat/bridge/desks/medical');
ok(Object.keys(B.FX).length>=7,'effects wired');
ok(B.spriteCensus()>=60,'sprite census '+B.spriteCensus());
// assignment still works at D.L. counts
const s=B.fresh();B.autoAssign(s,416,B.capacity(8));
ok(B.assigned(s)===90,'auto-assign fills capacity 18x5 at PG8, got '+B.assigned(s));
ok(B.unassigned(s,416)===326,'unassigned remainder shown');
ok(B.rate(s)>0,'crews earn');
// source guards: overlay UI, no contain, terms, auto-assign on open
const src=fs.readFileSync(__dirname+'/../js/board7b.js','utf8');
ok(src.includes('.b7b-stage{position:absolute;inset:0'),'stage full screen');
ok(src.includes('.b7b-bar{position:absolute;left:0;right:0;bottom:0'),'bottom bar overlay visible');
ok(!src.includes('CONTAIN fit'),'contain fit removed');
ok(src.includes('TERMS'),'terms button');
ok(src.includes('assigned(state)===0'),'auto-assign on open');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
ok(ver.includes("'v423'"),'version v423');
console.log('v423 board7b fit: '+n+' checks PASS');
