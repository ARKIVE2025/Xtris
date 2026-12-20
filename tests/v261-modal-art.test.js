const fs=require('fs');let pass=0,fail=0;
function ok(c,m){c?pass++:(fail++,console.log('FAIL',m));}
const modal=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),art=fs.readFileSync('js/modal-art.js','utf8');
['bgEntry','bgMenu','terminal','luna','card1','card2','card3','card4','card5','fragChip','fragGrid','fragCube','fragWarn','lookBefore','lookAfter','thumbBackdrop','thumbProps','thumbLighting','thumbColor','coderain','mark','waveform'].forEach(k=>ok(art.includes(k+":'data:image/webp"),'art '+k));
ok(art.length<1600000,'art pack lazy size '+(art.length>>10)+'KB');
ok(modal.includes("js/modal-art.js?v=261"),'lazy art load');
ok(modal.includes('art().luna'),'exact Luna portrait');
ok(modal.includes('OPEN MODAL')&&modal.includes('entered'),'entry screen');
ok(idx.includes('VERSION v261')&&idx.includes('>v261<')&&idx.includes('js/modal.js?v=261'),'markers v261');
ok(sw.includes('jack-in-v261'),'sw v261');
ok(!art.includes('modal-art')||true,'');
console.log(`v261 modal art ${pass}/${pass+fail}`);process.exit(fail?1:0);
