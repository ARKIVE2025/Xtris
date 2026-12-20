const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const g=fs.readFileSync('js/game.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(g.includes("drawServerSprite('normal',0,2,118)"),'server118');
ok(g.includes('FLOOR+18,126,76'),'door126');
ok(g.includes('bg-data.js?v=239'),'city bust');
ok(g.includes('loadFloor(id){loadCitySky();'),'city preload');
ok(g.includes('workers never walk through hide doors'),'npc doors');
ok(idx.includes('v239')&&idx.includes('game.js?v=239')&&sw.includes('jack-in-v239'),'version');
console.log(`v239 ${p}/${p+f}`);process.exit(f?1:0);
