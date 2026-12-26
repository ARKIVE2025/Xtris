const assert=require('assert');const fs=require('fs');
const B=require('../js/board7.js');const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
// distinct scenes + info + click automation wiring
['elevator bank','switchboard wall','laser grid','antenna + relay','Board 6 room doors','the Chair + orbiting'].forEach(x=>assert(src.includes(x),x));
assert(src.includes("b7InfoBtn")&&src.includes('WHAT IS THIS?'));
['HACK (big green button)','Shield icon','Chip icon','A monitor screen'].forEach(x=>assert(src.includes(x),x));
assert(src.includes('click screen = its idle automation'));
assert(src.includes('IDLE AUTOMATION — '));
// tasks game-specific per level
assert.strictEqual(B.SCREEN_TASKS.length,6);
assert(B.SCREEN_TASKS[0].includes('EXTRACT'));
assert(B.SCREEN_TASKS[4].includes('CUT THE MAIN'));
assert(B.SCREEN_TASKS[5].includes('SHIP THE CHANGE'));
// queue generation + workers complete assists, data + goal progress
let s=B.fresh();s.monitors=6;let ev=[];
for(let t=0;t<40;t++)ev=ev.concat(B.tick(s,1));
const au=s.auto.screens[0];
assert(au.done>0,'workers completed assists '+au.done);
assert(s.data>0);assert(ev.some(e=>e.type==='auto'));
assert(au.users>=12);
// workers pool limits
s=B.fresh();const pool=B.workerPool(s);
let added=0;while(B.assignWorker(s,0,1))added++;
assert.strictEqual(B.workersUsed(s),pool);
assert.strictEqual(B.assignWorker(s,1,1),false);
assert(B.assignWorker(s,0,-1));
// priority cycles + sorts
s=B.fresh();s.monitors=6;for(let t=0;t<8;t++)B.tick(s,1);
assert.strictEqual(B.cyclePriority(s,0),'goals');
assert.strictEqual(B.cyclePriority(s,0),'trace');
// auto-scramble rule
s=B.fresh();s.data=100;s.trace[0]=90;ev=B.tick(s,0.1);
assert(s.trace[0]<90&&ev.some(e=>e.type==='autoscramble'));
// automation off stops queue work
s=B.fresh();s.auto.screens[0].on=false;
for(let t=0;t<20;t++)B.tick(s,1);
assert.strictEqual(s.auto.screens[0].done,0);
// sanitize round-trip
s=B.fresh();s.auto.screens[2].workers=3;s.auto.screens[2].priority='data';s.auto.autoBuy=true;
const r=B.sanitize(JSON.parse(JSON.stringify(s)));
assert.strictEqual(r.auto.screens[2].workers,3);
assert.strictEqual(r.auto.screens[2].priority,'data');
assert.strictEqual(r.auto.autoBuy,true);
// prestige keeps automation
s=B.fresh();s.freed=40;s.auto.screens[0].done=7;assert(B.prestige(s));
assert.strictEqual(s.auto.screens[0].done,7);
console.log('v375-board7-automation PASS');
