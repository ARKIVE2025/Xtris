const fs=require('fs'),assert=require('assert');
const B=require('../js/board7.js');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
assert(ver.includes("XTRIX_VERSION='v380'"));
// panel open by default + START HERE guide + TAP A SCREEN
assert(src.includes('panelOpen=true;build()'),'panel open default');
assert(src.includes('START HERE — LUNA WILL WALK YOU THROUGH'));
assert(src.includes('TAP A SCREEN · TAP LUNA FOR HELP'));
assert(src.includes('GOT IT — HIDE THIS GUIDE'));
let s=B.fresh();assert.strictEqual(s.guideDone,false);
s.guideDone=true;let san=B.sanitize(JSON.parse(JSON.stringify(s)));
assert.strictEqual(san.guideDone,true,'guide flag saves');
// labeled icons cost+effect
['DANGER 25','PANEL','RESTART 10','HELP ','HACK = +DATA NOW']
 .forEach(t=>assert(src.includes(t),t));
// unaffordable / not-yet plain feedback, no dead disabled buy buttons
assert(src.includes('costs 25 DATA. You have'));
assert(src.includes('NEED 25 DATA'));
assert(src.includes('never dead-disabled'));
assert(!src.includes('b.disabled=state.data<c'),'buy not dead-disabled');
assert(!src.includes('mb.disabled=state.data<mc'));
assert(!src.includes('pb.disabled=pg<1'));
// info button clear of DATA chip (bottom-left)
assert(src.includes('.b7-info{position:absolute;bottom:8px;left:8px;'));
assert(!src.includes('.b7-info{position:absolute;top:8px'));
// NEXT text fits
assert(src.includes('white-space:normal;overflow-wrap:break-word'));
// HACK immediate visible feedback
assert(src.includes("text:'+'+a+' DATA'"));
assert(src.includes('HACK worked: +'));
let s2=B.fresh(),d0=s2.data,a=B.manualHack(s2);
assert(a>=1&&s2.data===d0+a,'hack earns now');
// pops stagger/cap
assert(src.includes('.slice(-6)'));assert(src.includes('lane=pi%3'));
// assist names Office only
assert(src.includes('ASSIST OFFICE: '));
assert(src.includes('Assist acts on OFFICE (Screen 1) only'));
assert(src.includes('state.focus=0;var r=screen1Assist'));
// plain auto chip, no ambiguous STOP alone
assert(src.includes("' lines · '"));assert(src.includes('AUTO STOPPED'));
assert(!src.includes("' · STOP'"));
// TEST gate + economy preserved
assert(src.includes('TEST / NOT APPROVED'));
assert.strictEqual(B.MONITOR_COST[1],150);
assert.strictEqual(B.REPAIR_COST,5);
console.log('v380 onboarding PASS');
