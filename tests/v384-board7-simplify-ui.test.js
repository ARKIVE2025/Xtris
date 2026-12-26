const fs=require('fs'),assert=require('assert');
const B=require('../js/board7.js');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
assert(ver.includes("XTRIX_VERSION='v384'"));
// clear-room default + one-time migration
assert.strictEqual(B.fresh().codeVision,false);
assert.strictEqual(B.sanitize({codeVision:true}).codeVision,false);
assert.strictEqual(B.sanitize({codeVision:true,uiSimple:true}).codeVision,true);
// first ring longer teach window, later rings normal
let s=B.fresh();s.monitors=1;s.switch.screens[0].lines[0]={health:90,state:'running'};
s.npc[0].goal=4;s.npc[0].prog=.99;B.startRing(s,0,[]);
assert.strictEqual(B.ringOf(s,0).left,B.RING_FIRST_S);
let r=B.answerRing(s,0,false,[]);assert(r.ok&&r.bonus===B.RING_BONUS);
s.ringTaught=true;B.startRing(s,0,[]);assert.strictEqual(B.ringOf(s,0).left,B.RING_S);
// pinned bar, drawer, collapsed sections, labels, one-tap pick
['b7Bar','b7NextBtn','b7AnswerBtn','b7HackBtn','NO RINGING PHONE',
 'GOAL: keep a phone line running','LINES FOR PICKED SCREEN',
 'GOALS + ENERGY','WORKERS + AUTO HELP','BUY HELP WITH DATA',
 'MANUAL LINE STEPS','EVENT HISTORY','Latest: ','WORKERS ',
 'DANGER','GOAL ','FUZZY — WAIT','PG our power','SYS enemy',
 'WRITE ACCESS ','permanent bonus','people finished this step',
 'tap screen = pick only','Assist follows the picked screen',
 'dormant: no graph','bottom:62px','availW','TEST / NOT APPROVED']
 .forEach(t=>assert(src.includes(t),t));
assert(!src.includes('⚙'),'gear chip labeled');
assert(!src.includes('diamond markers'),'blue graph removed');
assert(!src.includes("if(buyMonitor(state)){save();renderPanel();}\n        else{panelMsg='Opening"),'locked tap does not buy');
console.log('v384 simplify UI PASS');
