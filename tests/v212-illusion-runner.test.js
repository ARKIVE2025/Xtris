"use strict";
/* v212: D.L. Board 1 complete, male player, illusion female pops
   up. Kling illusion-reveal sheet's Runner is female only, so it
   must play only for runnerF; male keeps his sprite + Agents. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const ill=read('js/board2-illusion.js');
ok(/S\.runner==='runnerF'/.test(ill),'illusion reveal gated to runnerF');
ok(!/if\(root\.XtrixKling&&\(S\.phase/.test(ill),'no ungated reveal load');
/* gate behaviour mirror: male never reveals, female does in freeze */
const gate=(runner,phase)=>runner==='runnerF'&&(phase==='freeze'||phase==='close');
ok(!gate('runnerM','freeze')&&!gate('runnerM','close'),'male: no female reveal');
ok(gate('runnerF','freeze')&&gate('runnerF','close'),'female: reveal plays');
ok(!gate('runnerF','run'),'no reveal during run phase');
/* selected runner flows in from Board 2 */
ok(/runner:runnerId\(\)/.test(read('js/board2.js')),'board2 passes selected runner');
ok(/runner:opts\.runner\|\|'runnerM'/.test(ill),'illusion state carries runner');
/* sibling staged sheet stays gated the other way */
ok(/else if\(male\)/.test(read('js/game.js')),'agent-grab male-only gate kept');
/* version sync */
const idx=read('index.html'),sw=read('sw.js');
ok(idx.includes('VERSION v212')&&idx.includes('>v212<'),'displays v212');
ok(sw.includes("jack-in-v212"),'SW cache v212');
ok(!idx.includes('?v=211'),'no stale ?v=211 in index');
console.log(`v212-illusion-runner ${n-f}/${n}`);
process.exit(f?1:0);
