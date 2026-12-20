const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const g=fs.readFileSync('js/game.js','utf8'),b=fs.readFileSync('js/board3.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
// Board 1: no contact-shadow ellipses under people/props
['ellipse(0,6,27,7','ellipse(0,6,30*tr.shadow','ellipse(0,6,29,7','ellipse(0,3,40,7',
 'ellipse(hx,FLOOR+19','ellipse(0,2,26,5','ellipse(w.x-cam','ellipse(0,20,36,7',
 'ellipse(ex,FLOOR+22'].forEach(s=>ok(!g.includes(s),'B1 shadow gone '+s));
// bases/height preserved
ok(g.includes('translate(x,FLOOR+18)'),'prop base GROUND kept');
ok(g.includes("drawServerSprite('normal',0,0,118)"),'server height 118 kept');
ok(g.includes('translate(tx2,FLOOR+18)'),'terminal grounded kept');
// Board 3: no contact shadows / prop shadowBlur
['ellipse(tx,H-86','ellipse(dx3,H-86','ellipse(dx,H-86','ellipse(rx,ry+4',
 "shadowColor='rgba(255,59,48,.85)'","shadowColor=run.patched?'rgba(70,255,122,.55)'",
 "shadowColor='rgba(70,255,122,.9)'"].forEach(s=>ok(!b.includes(s),'B3 shadow gone '+s));
ok(b.includes('drawServer(g,tm.hacked'),'B3 terminal kept');
ok(b.includes('doorY=H-90-doorH'),'B3 door grounded kept');
ok(idx.includes('v241')&&idx.includes('game.js?v=241')&&idx.includes('board3.js?v=241')&&sw.includes('jack-in-v241'),'version v241');
console.log(`v241 ${p}/${p+f}`);process.exit(f?1:0);
