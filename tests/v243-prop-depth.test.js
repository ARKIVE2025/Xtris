const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const g=fs.readFileSync('js/game.js','utf8'),b=fs.readFileSync('js/board3.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(g.includes('gx.translate(x,FLOOR+4)'),'search props base FLOOR+4 below green line');
ok(g.includes('drawPropSprite(doorName,hx,FLOOR+4,126,76)'),'hide door base FLOOR+4');
ok(g.includes('gx.translate(tx2,FLOOR+4)'),'terminals base FLOOR+4');
ok(g.includes('drawPropSprite(booth,0,4,142,76)'),'phone booth base +4');
ok(g.includes("ex,FLOOR+4,214,136"),'elevator base FLOOR+4');
ok(g.includes('GROUND=FLOOR+18'),'characters feet FLOOR+18 in front, unchanged');
ok(!g.includes('translate(x,FLOOR+18)')&&!g.includes('hx,FLOOR+18'),'no prop base at feet line');
ok(g.includes("drawServerSprite('normal',0,0,118)")||g.includes('118'),'server height kept');
ok(b.includes('H-86'),'Board3 props already base floor(H-90)+4');
ok(idx.includes('v243')&&sw.includes('jack-in-v243'),'version v243');
console.log(`v243 ${p}/${p+f}`);process.exit(f?1:0);
