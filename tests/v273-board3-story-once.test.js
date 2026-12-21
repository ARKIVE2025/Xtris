const fs=require('fs'),assert=require('assert');
const b3=fs.readFileSync('js/board3.js','utf8'),
 wipe=fs.readFileSync('js/settings-sfx.js','utf8'),
 dev=fs.readFileSync('js/devtools.js','utf8'),
 idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
let n=0;const t=(name,fn)=>{fn();n++;console.log('ok',name)};
t('persistent seen key',()=>assert(b3.includes("ACT3_SEEN_KEY='xtrix-board3-story-v1'")));
t('only prior lvl1, unseen',()=>assert(b3.includes('!act3Seen()&&nextFloorNeeded()===1')));
t('seen marked on finish/skip callback',()=>assert(b3.includes('markAct3Seen();showBox();hub();')));
t('no session-only flag',()=>assert(!b3.includes('act3Shown')));
t('wipe clears xtrix-* except gate',()=>assert(wipe.includes("/^(xtrix-|jackin-)/")&&wipe.includes("k!=='xtrix-gate'")));
t('dev lines reset clears story seen',()=>assert(dev.includes("'xtrix-board3-lines','xtrix-board3-story-v1'")));
t('markers v273',()=>{assert(idx.includes('board3.js?v=273'));assert(idx.includes('devtools.js?v=273'));assert(sw.includes('jack-in-v273'));});
console.log(n+'/'+n);
