const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const g=fs.readFileSync('js/game.js','utf8'),b3=fs.readFileSync('js/board3.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(g.includes("assets/board5-background/bg-data.js?v=221"),'lazy board5 sky');
ok(g.includes('cam*.22'),'city parallax .22');
ok(g.includes('gx.rect(x0,y0,w,h);gx.clip()'),'pane clip');
ok(!g.includes('code specks'),'no code specks');
ok(g.includes("drawServerSprite('normal',0,2,132)"),'server prop 132');
ok(g.includes("'core':'normal'),0,2,132)"),'terminal 132');
ok(!g.includes(',184)')&&!g.includes('0,2,152)'),'old heights gone');
ok(g.includes('drawPropSprite(doorName,hx,FLOOR+18,140,84)'),'door 140 grounded');
ok(g.includes('topH=s.kind'),'marker tied to prop top');
ok(g.includes("createLinearGradient(0,-70,0,0)"),'painted desk');
ok(g.includes("createLinearGradient(-24,0,24,0)"),'painted copier');
ok(b3.includes('tx,H-290'),'b3 marker tied');
ok(b3.includes('doorH=200'),'b3 door 200');
ok(idx.includes('v238')&&sw.includes('jack-in-v238'),'version v238');
ok(!sw.includes('board5-background'),'sky not precached');
console.log(`v238 ${p}/${p+f}`);process.exit(f?1:0);
