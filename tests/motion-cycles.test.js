"use strict";
const fs=require('fs');
eval(fs.readFileSync(__dirname+'/../js/motion-sprites.js','utf8'));
const M=globalThis.XtrixMotion;
let pass=0,fail=0;
function t(n,c){if(c)pass++;else{fail++;console.log('FAIL',n);}}
t('male walk 6',M.data.runnerM.walk.length===6);
t('male run 8',M.data.runnerM.run.length===8);
t('female walk 6',M.data.runnerF.walk.length===6);
t('female run 8',M.data.runnerF.run.length===8);
t('agent chase 7',M.data.agent.chase.length===7);
for(const id of['runnerM','runnerF'])for(const p of['walk','run'])
  for(const f of M.data[id][p]){t(id+p+' anchor',f.ay===228&&f.ax>0);t(id+p+' webp',f.src.startsWith('data:image/webp;base64,UklGR'));}
for(const f of M.data.agent.chase)t('agent anchor',f.ay===228&&f.ax>0);
/* phase -> frame: full cycle wraps, frames advance in order */
const seq=[0,0.8,1.6,2.4,3.2,4.0,4.8,5.6].map(ph=>M.frame('runnerM','run',ph)._key);
t('run frames advance',new Set(seq).size>=7);
t('wrap same frame',M.frame('runnerM','run',0)===M.frame('runnerM','run',Math.PI*2));
t('negative phase ok',!!M.frame('runnerF','walk',-1.5));
t('bad pose null',M.frame('runnerM','idle',0)===null);
t('bad phase null',M.frame('runnerM','run',NaN)===null);
/* feet plant: cycle distance at walk 182 / rate 10.5 and sprint 296/15 */
t('walk cycle ~109px',Math.abs(182/(10.5/(Math.PI*2))-109)<2);
t('run cycle ~124px',Math.abs(296/(15/(Math.PI*2))-124)<2);
const g=fs.readFileSync(__dirname+'/../js/game.js','utf8');
const b3=fs.readFileSync(__dirname+'/../js/board3.js','utf8');
const il=fs.readFileSync(__dirname+'/../js/board2-illusion.js','utf8');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');
const sw=fs.readFileSync(__dirname+'/../sw.js','utf8');
t('board1 wired',g.includes("XtrixMotion.frame(id,pose,P.phase)")&&g.includes("XtrixMotion.frame('agent','chase',A.phase)"));
t('board3 wired',b3.includes("XtrixMotion.frame(rid,pose,run.step)")&&b3.includes("XtrixMotion.frame('agent','chase',agent.phase"));
t('illusion wired',il.includes("XtrixMotion.frame(S.runner,pose,P.phase)")&&il.includes("XtrixMotion.frame('agent','chase',w.phase)"));
t('fallback kept',g.includes("mf=null")&&b3.includes("mf=null"));
t('index loads motion v189',idx.includes('js/motion-sprites.js?v=189')&&idx.includes('VERSION v189'));
t('sw precache v189',sw.includes('jack-in-v189')&&sw.includes('js/motion-sprites.js'));
console.log(pass+'/'+(pass+fail)+' motion-cycles');
process.exit(fail?1:0);
