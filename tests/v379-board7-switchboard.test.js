const fs=require('fs'),assert=require('assert');
const B=require('../js/board7.js');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const art=fs.readFileSync(__dirname+'/../js/board7-art.js','utf8');
// find -> test -> guide earns DATA; guide blocked with no running line
let s=B.fresh();
assert.strictEqual(B.switchSummary(s,0).next,'find');
assert.strictEqual(B.switchAction(s,0,'guide').ok,false,'no running line, no ring');
assert(B.switchAction(s,0,'find').ok);
assert.strictEqual(B.switchSummary(s,0).next,'test');
let t=B.switchAction(s,0,'test');assert(t.ok&&t.state==='running');
let d0=s.data,g=B.switchAction(s,0,'guide');
assert(g.ok&&g.reward>0&&s.data>d0,'guide to ringing phone earns DATA');
assert.strictEqual(s.switch.screens[0].extracts,1);
assert(s.npc[0].prog>0||s.npc[0].goal>0,'extract moves goal');
// weak/broken must be repaired (costs DATA) before they can ring
s=B.fresh();s.data=20;
B.switchAction(s,0,'find');B.switchAction(s,0,'test'); // running 85
B.switchAction(s,0,'find');let t2=B.switchAction(s,0,'test');
assert.strictEqual(t2.state,'weak');
B.switchAction(s,0,'find');let t3=B.switchAction(s,0,'test');
assert.strictEqual(t3.state,'broken');
let d1=s.data;assert(B.switchAction(s,0,'repair').ok);
assert.strictEqual(s.data,d1-B.REPAIR_COST,'repair costs DATA');
assert.strictEqual(B.switchSummary(s,0).weak,0,'weak repaired first');
assert(B.switchAction(s,0,'repair').ok);
assert.strictEqual(B.switchSummary(s,0).broken,0,'then broken repaired');
// repair blocked without DATA, with plain reason
s=B.fresh();s.data=0;
B.switchAction(s,0,'find');B.switchAction(s,0,'test');
B.switchAction(s,0,'find');B.switchAction(s,0,'test');s.data=0;
let rr=B.switchAction(s,0,'repair');
assert.strictEqual(rr.ok,false);assert(/DATA/.test(rr.reason));
// lines wear down: running -> weak -> broken if not kept up
s=B.fresh();B.switchAction(s,0,'find');B.switchAction(s,0,'test');
s.switch.screens[0].lines[0].health=61;s.switch.screens[0].autoOn=false;
for(let k=0;k<30;k++)B.switchTick(s,1,null);
assert.strictEqual(s.switch.screens[0].lines[0].state,'weak','wears to weak');
// automation limited: runs, then stops; no auto work after stop
s=B.fresh();s.data=50;
for(let k=0;k<B.AUTO_RUN_S+5;k++)B.tick(s,1);
let sum=B.switchSummary(s,0);
assert.strictEqual(sum.autoOn,false,'automation stops after limited time');
assert.strictEqual(sum.next,'renew');
assert(s.switch.screens[0].expired>=1);
assert(s.log.some(m=>/automation stopped/.test(m)),'stop logged plain');
const extractsAtStop=s.switch.screens[0].extracts;
const foundAtStop=s.switch.screens[0].found;
for(let k=0;k<20;k++)B.tick(s,1);
assert.strictEqual(s.switch.screens[0].extracts,extractsAtStop,'no auto guide after stop');
assert.strictEqual(s.switch.screens[0].found,foundAtStop,'no auto find after stop');
// manual check + renew restarts it (and tests untested lines)
s=B.fresh();s.switch.screens[0].autoLeft=0;s.switch.screens[0].autoOn=false;
B.switchAction(s,0,'find');
let rn=B.switchAction(s,0,'renew');
assert(rn.ok&&rn.checked===1,'check tests untested line');
assert.strictEqual(B.switchSummary(s,0).autoOn,true);
assert.strictEqual(B.switchSummary(s,0).autoLeft,B.AUTO_RUN_S);
assert.strictEqual(s.switch.screens[0].checks,1);
// automation actually maintains lines while it runs
s=B.fresh();s.data=100;
for(let k=0;k<40;k++)B.tick(s,1);
assert(s.switch.screens[0].found>=1,'auto finds lines');
assert(s.switch.screens[0].tested>=1,'auto tests lines');
// offline: automation does not run while away, check needed
s=B.fresh();s.lastSeen=Date.now()-3600*1000;
let rep=B.offline(s,Date.now());
assert(rep&&rep.needCheck>=1,'offline needs line check');
assert.strictEqual(s.switch.screens[0].autoOn,false);
// sanitize / prestige keep switchboard
s=B.fresh();B.switchAction(s,0,'find');s.freed=40;
let keep=JSON.parse(JSON.stringify(s));
let san=B.sanitize(keep);
assert.strictEqual(san.switch.screens[0].lines[0].state,'found','save round-trip');
assert(B.prestige(s));assert(s.switch&&s.switch.screens.length===6,'prestige keeps board');
// simple words + ship/physical/not PG + graphic embedded
assert(src.includes('SHIP SWITCHBOARD'));
assert(src.includes('Physical board on the ship'));
assert(src.includes('not digital and not in the PG world'));
assert(src.includes('Only a RUNNING line can ring the phone'));
assert(src.includes('Automation helps for 60 seconds, then it STOPS'));
assert(src.includes('CHECK LINES + RENEW AUTO'));
assert(src.includes("artImg('switchboard')"));
assert(art.includes('"switchboard": "data:image/webp;base64,'));
assert(art.includes('POV physical switchboard on the ship'));
// combined v377 simple + v378 freed-energy still present
assert(src.includes('DATA = points you earn helping people'));
assert(src.includes('ENERGY — FREED PEOPLE POWER PG'));
console.log('v379 switchboard PASS');
