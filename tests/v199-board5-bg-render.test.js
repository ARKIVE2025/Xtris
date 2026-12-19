const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const s=fs.readFileSync('js/dev-fight.js','utf8');
['drawArena','drawVault','drawFighter','drawRooftop'].forEach(fn=>
  ok(s.includes('function '+fn+'('),fn+' defined'));
ok(s.includes('var V={deckTop:332'),'roof geometry V defined');
ok(s.includes("assets/board5-background/bg-data.js?v=199"),'bg lazy v199');
ok(s.includes('U.roofBgImg'),'bg image stored');
ok(!/\?v=19[0-8]/.test(s+fs.readFileSync('js/main.js','utf8')+fs.readFileSync('js/devtools.js','utf8')),'no stale lazy versions');
const sw=fs.readFileSync('sw.js','utf8');
ok(sw.includes('jack-in-v199'),'sw v199');
ok(sw.includes('board5-background'),'sw knows bg asset');
ok(sw.includes('if(isAsset&&hit)return hit;'),'dev code network-first');
const idx=fs.readFileSync('index.html','utf8');
ok(idx.includes('VERSION v199')&&idx.includes('>v199<'),'version displays v199');
ok(!idx.includes('v198'),'no v198 left in index');
console.log(`v199 ${n-f}/${n}`);process.exit(f?1:0);
