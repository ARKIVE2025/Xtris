"use strict";
const assert=require('assert'),fs=require('fs'),path=require('path');
const B=require('../js/board2.js');let n=0;const t=(name,fn)=>{fn();n++;console.log('ok',name);};
const steps=B.level('power').steps.map(s=>s.teach+' '+s.out).join(' ');
t('13 is PG efficient-home target, not full-home average',()=>{assert.strictEqual(B.POWER.efficientWhSqFt,13);assert(!('fullWhSqFt' in B.POWER));assert(/PG efficient-home target is about 13/.test(steps));assert(/not a full-home average/.test(steps));assert(!/Full-home is about 13/.test(steps));});
t('80 percent usable labeled lithium',()=>{assert(/lithium battery bank/.test(steps));assert(/80% figure is for lithium/.test(steps));assert.strictEqual(B.POWER.usableWh,7680);});
t('docs labels match',()=>{const d=fs.readFileSync(path.join(__dirname,'../docs/XTRIX_PG_POWER.md'),'utf8');assert(/PG efficient-home target/.test(d)&&/not\*\* a full-home average/.test(d)&&/lithium battery bank/.test(d));});
t('v311 markers',()=>{assert(/VERSION v311/.test(fs.readFileSync(path.join(__dirname,'../index.html'),'utf8')));assert(/jack-in-v311/.test(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8')));});
console.log('v310-pg-power-labels',n+'/'+n);
