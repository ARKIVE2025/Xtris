const fs=require('fs'),assert=require('assert');
const B=require('../js/board7.js');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
// meters: 0 freed = PG 0 / System 100; more freed = PG up, System down
let s=B.fresh();
assert.strictEqual(B.pgEnergy(s),0);assert.strictEqual(B.systemStrength(s),100);
s.totalFreed=10;const pg10=B.pgEnergy(s);
s.totalFreed=140;const pg140=B.pgEnergy(s);
s.totalFreed=10000;assert.strictEqual(B.pgEnergy(s),100); /* v409: PG caps at the 10,000 goal */
assert.strictEqual(B.systemStrength(s),0);
assert(pg10>0&&pg140>pg10,'PG rises with FREED');
// effects scale
let a=B.fresh();a.gens.terminal=5;
let b=B.fresh();b.gens.terminal=5;b.totalFreed=140;
assert(B.dps(b)>B.dps(a),'DATA bonus from PG energy');
assert(B.mult(b)>B.mult(a),'hack/cycle DATA bonus');
assert(B.npcRate(b,0)>B.npcRate(a,0),'goals faster');
assert(B.workerPool(b)>B.workerPool(a),'more workers');
const fx=B.energyFx(b);
assert(fx.dataBonus>0&&fx.goalBonus>0&&fx.traceSlow>0&&fx.workerBonus>=1);
assert.strictEqual(fx.pg+fx.system,100);
// danger rises slower when System weak
let c=B.fresh();c.monitors=1;B.tick(c,1);
let d=B.fresh();d.monitors=1;d.totalFreed=400;B.tick(d,1);
assert(d.trace[0]<c.trace[0],'Trace rises slower, System weaker');
// freeing a person raises PG / lowers System + milestone log
let e=B.fresh();e.totalFreed=48;const before=B.pgEnergy(e);
B.advanceNpc(e,0,5,null);
assert.strictEqual(e.totalFreed,49);
assert(B.pgEnergy(e)>=before&&B.systemStrength(e)<=100-before);
assert(e.log.some(m=>/PG ENERGY \d+% — Xtrix System down to \d+%/.test(m)),'milestone log');
// prestige keeps totalFreed so energy stays
let f=B.fresh();f.freed=40;f.totalFreed=140;const pgF=B.pgEnergy(f);
assert(B.prestige(f));assert.strictEqual(B.pgEnergy(f),pgF,'energy kept on prestige');
// simple words + meters + glossary present (v377 simple kept)
assert(src.includes('DATA = points you earn helping people'));
assert(src.includes('Every person FREED makes PG energy stronger and the Xtrix System weaker'));
assert(src.includes("'PG energy'")&&src.includes("'Xtrix System'")&&src.includes("'Energy bonus'"));
assert(src.includes('ENERGY — FREED PEOPLE POWER PG'));
assert(src.includes("chip('PG '+pgEnergy(state)"));
console.log('v378 freed-energy PASS');
