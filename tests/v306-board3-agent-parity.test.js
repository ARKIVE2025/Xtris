const fs=require('fs');let pass=0,fail=0;
const b3=fs.readFileSync('js/board3.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
function t(name,ok){ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+name);}
t('v306 markers',idx.includes('VERSION v306')&&sw.includes('jack-in-v306')&&idx.includes('board3.js?v=306'));
t('Board3 NPC two lanes like Board1',b3.includes('lane:i%2'));
t('back lane smaller/dimmer draw',b3.includes('n.lane===0?0.95:1')&&b3.includes('n.lane===0?0.78:0.92'));
t('Freed standing passed to engine',b3.includes('freed:freedDev3()||'));
t('two agents intentional kept',b3.includes('agentCount:2')&&b3.includes('E.spawnAgents(S,2)'));
t('peopleOnFloor hotel kept',b3.includes('peopleOnFloor:true'));
t('no speed overrides in board3',!/agentChase|agentHunted|297|216/.test(b3));
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
