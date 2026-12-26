const fs=require('fs'),assert=require('assert');
const B=require('../js/board7.js');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
assert(ver.includes("XTRIX_VERSION='v382'"));
function ready(){let s=B.fresh();s.monitors=2;
 s.switch.screens[0].lines[0]={health:90,state:'running'};
 s.switch.screens[1].lines[0]={health:90,state:'running'};
 s.npc[0].goal=4;s.npc[0].prog=.9;return s;}
// final goal rings instead of auto-freeing
let s=ready(),ev=[];B.advanceNpc(s,0,.2,ev);
assert.strictEqual(B.ringOf(s,0).left,B.RING_S);
assert.strictEqual(s.totalFreed,0);assert(ev.some(e=>e.type==='ring'));
// success: fast answer extracts + bonus
let d=s.data,r=B.tapPhone(s,0,[]);
assert(r.ok&&r.bonus===B.RING_BONUS&&s.data-d===B.RING_BASE+B.RING_BONUS);
assert.strictEqual(s.totalFreed,1);assert.strictEqual(s.npc[0].goal,0);
// wrong phone: danger up, ring shorter, nobody freed
s=ready();B.advanceNpc(s,0,.2,[]);let tr=s.trace[1];
r=B.tapPhone(s,1,[]);
assert(!r.ok&&r.wrong&&s.trace[1]===tr+8);
assert.strictEqual(B.ringOf(s,0).left,B.RING_S-3);
assert.strictEqual(s.totalFreed,0);
// late: missed call, NPC stays, Agent closer (trace up), retry path
s=ready();s.switch.screens[0].autoOn=false;B.advanceNpc(s,0,.2,[]);
tr=s.trace[0];ev=[];for(let k=0;k<14;k++)B.ringTick(s,1,ev);
assert(ev.some(e=>e.type==='missed'));
assert.strictEqual(s.totalFreed,0);assert.strictEqual(s.npc[0].goal,4);
assert(s.npc[0].prog<0.99&&s.trace[0]>=tr+10);
// idle automation answers slow, base only, no bonus
s=ready();B.advanceNpc(s,0,.2,[]);d=s.data;ev=[];
for(let k=0;k<B.RING_AUTO_S;k++)B.ringTick(s,1,ev);
assert(ev.some(e=>e.type==='answered'&&e.byAuto&&e.bonus===0));
assert.strictEqual(s.totalFreed,1);
assert(s.data-d>=B.RING_BASE&&s.data-d<B.RING_BASE+B.RING_BONUS);
// away/offline: no ring, frees at base path
s=ready();s.lastSeen=Date.now()-3600*1000;
let rep=B.offline(s,Date.now());
assert(rep&&B.anyRing(s)===-1,'offline never rings');
// no running line: person waits, repair then ring starts on tick
s=ready();s.switch.screens[0].lines.forEach(L=>{L.state='broken';L.health=10;});
B.advanceNpc(s,0,.2,[]);assert.strictEqual(B.ringOf(s,0).left,0);
assert.strictEqual(s.npc[0].prog,0.99);
s.switch.screens[0].lines[0]={health:100,state:'running'};
B.ringTick(s,.1,[]);assert(B.ringOf(s,0).left>0);
// UI: flashing phone, countdown, tap, sound, teach, panel answer
['drawPhone','TAP PHONE','ringBeep','ANSWER THE RINGING PHONE',
 'First ringing phone','tapPhone(state,spots[si][0]','TEST / NOT APPROVED']
 .forEach(t=>assert(src.includes(t),t));
console.log('v382 ringing phone PASS');
