const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>c?pass++:(fail++,console.log('FAIL',m));
const m=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(m.includes('brightness(.42)'),'bg darkened');ok(m.includes('m-shade'),'shade overlay');ok(m.includes('brightness(.68)'),'card art darkened');
ok(!m.includes('Copy the broken thing in'),'mock line gone');ok(!m.includes('Select a mode to run a test'),'mock menu line gone');ok(!m.includes('Look only — gameplay unchanged.'),'mock boardlook line gone');
['missionLine','statusLine','progress','boardDone','NEXT LIVE MISSION','PENDING REVIEW','LOOP PASSED'].forEach(k=>ok(m.includes(k),'dynamic '+k));
ok(idx.includes('VERSION v262')&&idx.includes('js/modal.js?v=262'),'markers');ok(sw.includes('jack-in-v262'),'sw');ok(m.includes('modal-art.js?v=262'),'art lazy v262');
console.log(`v262 modal dark/dynamic ${pass}/${pass+fail}`);process.exit(fail?1:0);
