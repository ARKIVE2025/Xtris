"use strict";
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let pass=0;const fail=[];function T(n,c){c?pass++:fail.push(n)}
const b2=fs.readFileSync(path.join(R,'js/board2.js'),'utf8');
const main=fs.readFileSync(path.join(R,'js/main.js'),'utf8');
const html=fs.readFileSync(path.join(R,'index.html'),'utf8');
const css=fs.readFileSync(path.join(R,'css/main.css'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
T('trusted clear bypasses silent gate',b2.includes('function open(message,trusted)')&&b2.includes('if(!done&&!trusted)return;'));
T('returnToChair trusted',b2.includes('else open(msg,true);'));
T('direct board2 button still gated',b2.includes("b.addEventListener('click',open)"));
T('act2 tap records completion',main.includes('JackSave.completeBoard(1,true)'));
T('act2 button type/touch',html.includes('id="act2Btn" type="button"')&&css.includes('#phaseEnd .btn{touch-action:manipulation'));
T('v164 cache+queries',sw.includes('jack-in-v164')&&html.includes('?v=164')&&!html.includes('?v=163'));
console.log('act2-chair '+pass+'/'+(pass+fail.length)+(fail.length?' FAIL '+fail.join('; '):''));
process.exit(fail.length?1:0);
