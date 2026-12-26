const assert=require('assert'),fs=require('fs');
const B=require('../js/board7.js');
let n=0;const t=(name,fn)=>{fn();n++;console.log('ok',name);};
t('five moments exact order',()=>assert.deepStrictEqual(B.SCREEN1_MOMENTS.map(m=>m.id),
 ['spot','clear','scramble','phone','extract']));
t('wrong assist penalized, no advance',()=>{let s=B.fresh();
 let r=B.screen1Assist(s,'extract');assert.strictEqual(r.ok,false);
 assert.strictEqual(s.screen1.moment,0);assert.ok(s.trace[0]>0);});
t('full run in order extracts + rewards + goal progress',()=>{let s=B.fresh();
 ['spot','clear','scramble','phone'].forEach(a=>assert.ok(B.screen1Assist(s,a).ok));
 let r=B.screen1Assist(s,'extract');assert.ok(r.done);
 assert.strictEqual(s.screen1.runs,1);assert.strictEqual(s.screen1.moment,0);
 assert.strictEqual(s.data,75);assert.ok(s.npc[0].prog>0);});
t('scramble pushes Agent back + trace down',()=>{let s=B.fresh();s.screen1.moment=2;
 s.screen1.agent=0.8;s.trace[0]=60;B.screen1Assist(s,'scramble');
 assert.ok(s.screen1.agent<0.4);assert.ok(s.trace[0]<=25);});
t('agent pressure rises, caught resets run',()=>{let s=B.fresh();s.screen1.moment=1;s.screen1.agent=0.999;
 let ev=B.tick(s,1);assert.ok(ev.some(e=>e.type==='screen1caught'));
 assert.strictEqual(s.screen1.caught,1);assert.strictEqual(s.screen1.moment,0);});
t('after phone moment agent recedes',()=>{let s=B.fresh();s.screen1.moment=3;
 s.screen1.agent=0.5;B.tick(s,1);assert.ok(s.screen1.agent<0.5);});
t('sanitize + prestige keep screen1',()=>{let s=B.sanitize({screen1:{moment:9,agent:5,runs:3}});
 assert.strictEqual(s.screen1.moment,4);assert.strictEqual(s.screen1.agent,1);
 s.freed=40;assert.ok(B.prestige(s));assert.strictEqual(s.screen1.runs,3);});
t('exact five goals untouched',()=>assert.deepStrictEqual(B.NPC_GOALS.map(g=>g.label),
 ['1 · ESCAPE THE SYSTEM','2 · LEARN REAL SKILLS','3 · EARN WRITE ACCESS',
  '4 · CUT THE SYSTEM POWER GRID','5 · FREE PG / BECOME DEVELOPER']));
const js=fs.readFileSync('js/board7.js','utf8'),art=fs.readFileSync('js/board7-art.js','utf8'),
 idx=fs.readFileSync('index.html','utf8'),ver=fs.readFileSync('js/version.js','utf8');
t('background layer + cut sprites wired',()=>{assert.ok(art.includes('"screen1"'));
 assert.ok(js.includes("artImg('screen1')"));assert.ok(js.includes('drawScreen1'));
 assert.ok(js.includes("drawArt(fr,rx"));});
t('action bar + panel + howto',()=>{assert.ok(js.includes('b7Actions'));
 assert.ok(js.includes('SCREEN 1 ASSIST'));assert.ok(js.includes('SPOT, CLEAR PATH'));});
t('gate + version v373, last monitor not built',()=>{assert.ok(js.includes('canOpen'));
 assert.ok(ver.includes('v373'));assert.ok(idx.includes('board7.js?v=373'));
 assert.ok(!js.includes('maintainSystem'));});
console.log(n+'/'+n+' passed');
