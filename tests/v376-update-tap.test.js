const fs=require('fs'),assert=require('assert');
const U=require(__dirname+'/../js/update.js');
const src=fs.readFileSync(__dirname+'/../js/update.js','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};

/* Tap: intro/title apply, only active board waits */
ok(U.decideTap({activeBoard:false})==='apply','intro tap applies');
ok(U.decideTap({activeBoard:false,title:true})==='apply','title tap applies');
ok(U.decideTap({activeBoard:true})==='wait','active board tap waits');
ok(U.decideTap({})==='apply','no board -> apply');

/* v375 bug: intro/title/gate existence must not block */
const active=src.slice(src.indexOf('function isActiveBoard'),
                       src.indexOf('function isSafe'));
ok(!active.includes('companySplash'),'splash does not block tap');
ok(!active.includes('bootLoader'),'boot/title does not block tap');
ok(!active.includes('xtrixGate'),'access gate does not block tap');
ok(!src.includes("phase==='play'&&(document.getElementById('companySplash')"),
   'recheck not suppressed by intro DOM');

/* Active boards still detected */
for(const sel of ['.overlay.open',"'board2'","'board3'",'.df-board4',
                  'XtrixBoard6.isOpen',"'board7Root'",'xtrixModal','.xtrix-story'])
  ok(active.includes(sel),'active board signal '+sel);
ok(src.includes('function isSafe(){return !isActiveBoard();}'),
   'safe = no active board');
ok(src.includes("decideTap({activeBoard:isActiveBoard()})==='wait'"),
   'banner click uses tap decision');
ok(src.includes('ev.stopPropagation()'),'tap does not skip intro');

/* Lock #6 decisions unchanged */
const D=o=>U.decide(Object.assign({current:'v375',guard:null,
  phase:'entry',safe:false,returnedToTitle:false},o));
ok(D({live:'v376'})==='apply','entry newer -> apply');
ok(D({live:'v376',phase:'play',safe:false})==='banner','mid-board -> banner');
ok(D({live:'v376',phase:'play',safe:true})==='banner','title -> tap banner');
ok(D({live:'v376',phase:'play',safe:true,returnedToTitle:true})==='apply',
   'return to title -> apply');
ok(D({live:'v376',guard:'v376'})==='banner','guard -> no loop');
ok(D({live:null})==='proceed','offline -> cached plays');
ok(!/localStorage\.(clear|removeItem)/.test(src),'saves/auth untouched');

console.log('v376-update-tap '+n+'/'+n);
