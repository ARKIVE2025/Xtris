const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const npc=fs.readFileSync('js/npc-sprites.js','utf8'),g=fs.readFileSync('js/game.js','utf8'),
il=fs.readFileSync('js/board2-illusion.js','utf8'),b3=fs.readFileSync('js/board3.js','utf8'),
cy=fs.readFileSync('js/cycle-sprites.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
// cast table parsed from source (no base64 eval needed for heights/anchors)
const castBlock=npc.slice(npc.indexOf('var CAST='),npc.indexOf('};',npc.indexOf('var CAST=')));
const floors=[...castBlock.matchAll(/(\d):\[([^\]]+)\]/g)].map(m=>[m[1],m[2].split(',').map(s=>s.trim().replace(/'/g,''))]);
ok(floors.length===4,'4 Board1 floors in cast');
for(const [fl,cast] of floors){
  ok(cast.length===10,'floor '+fl+' 10 slots');
  ok(new Set(cast).size===10,'floor '+fl+' unique no clones: '+cast.join(','));
  ok(!cast.includes('guest'),'floor '+fl+' no shorts tourist guest');
  ok(!cast.some(k=>['bellhop','concierge','housekeeping','housekeeping02'].includes(k)),'floor '+fl+' no hotel uniforms');
}
// BOARD1 height vs Runner human 118, within 10% (back lane 0.95x too)
const bh=+((npc.match(/BOARD1_H:(\d+)/)||[])[1]);
ok(bh===114,'BOARD1_H 114');
ok(Math.abs(bh-118)/118<=0.10,'front height within 10% of Runner 118: '+bh);
ok(Math.abs(bh*0.95-118)/118<=0.10,'back-lane height within 10%: '+(bh*0.95).toFixed(1));
// callers must not use sprite h on Board1/illusion (hotel h=184 was the giant)
ok(g.includes('XtrixNpc.BOARD1_H')&&!g.includes('XtrixNpcSprites[npcKey].h'),'game.js office height');
ok(il.includes('XtrixNpc.BOARD1_H')&&!il.includes('XtrixNpcSprites[key].h'),'illusion office height');
// every cast sprite exists with sole anchor ay~442 (feet on ground line in draw)
for(const k of new Set(floors.flatMap(x=>x[1]))){
  const m=npc.match(new RegExp('"'+k+'":\\{"h":(\\d+),"idle":\\{"ax":[\\d.]+,"ay":([\\d.]+)'));
  ok(!!m,k+' sprite exists');
  if(m)ok(Math.abs(+m[2]-442)<=0.5,k+' idle sole anchor ay='+m[2]);
}
// Board3: hotel cast h=184 vs Runner ~187 within 10%, unique art keys
const b3cast=[...b3.matchAll(/\{id:'(\w+)',role:'\w+',art:'(\w+)',h:(\d+)\}/g)];
ok(b3cast.length===10,'Board3 10 cast');
ok(new Set(b3cast.map(m=>m[2])).size===10,'Board3 unique art');
ok(b3cast.every(m=>Math.abs(+m[3]-187)/187<=0.10),'Board3 heights within 10% of 187');
// no cycle alias clones
ok(!cy.includes('install(root.XtrixNpcSprites.guest05'),'guest05 not guest02 alias');
ok(!cy.includes('install(root.XtrixNpcSprites.housekeeping02'),'housekeeping02 not housekeeping alias');
// version
ok(idx.includes('VERSION v252')&&sw.includes('jack-in-v252'),'version v252');
ok(idx.includes('js/npc-sprites.js?v=252')&&idx.includes('js/game.js?v=252')&&
   idx.includes('js/board2-illusion.js?v=252')&&idx.includes('js/cycle-sprites.js?v=252'),'queries v252');
console.log(`v252 ${p}/${p+f}`);process.exit(f?1:0);
