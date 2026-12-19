const fs=require('fs'),assert=require('assert');
const df=fs.readFileSync('js/dev-fight.js','utf8'),idx=fs.readFileSync('index.html','utf8'),
sw=fs.readFileSync('sw.js','utf8'),bg=fs.readFileSync('assets/board5-background/bg-data.js','utf8');
let n=0;const t=(c,m)=>{assert(c,m);n++};
t(bg.includes('sky:')&&bg.includes('deck:')&&bg.includes('facade:'),'3 painted layers');
t((bg.match(/data:image\/webp/g)||[]).length===3,'webp layers');
t(bg.length<450000,'lazy art bounded '+bg.length);
t(df.includes('deckTop:320,deckBot:452'),'deck geometry lip/facade');
t(df.includes('U.roofBg.deck')&&df.includes('U.roofBg.facade'),'deck+facade wired');
t(df.includes('348+(o.y-348)*.62'),'visual lane compression');
t(df.includes('thick front lip'),'thick lip');
t(df.includes("bg-data.js?v=201"),'bg lazy v201');
t(idx.includes('>v201<')&&!idx.includes('?v=200'),'index v201');
t(sw.includes('jack-in-v201'),'sw v201');
t(df.includes('gaps:[180,220,260,300,340]'),'gaps preserved');
console.log('v201 board5 background',n+'/'+n);
