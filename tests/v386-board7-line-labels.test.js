const fs=require('fs'),assert=require('assert');
const B=require('../js/board7.js');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
assert(ver.includes("XTRIX_VERSION='v386'"),'version v386');
// thresholds unchanged from existing wear mechanic
assert.strictEqual(B.LINE_GOOD_MIN,60);assert.strictEqual(B.LINE_WEAK_MIN,30);
assert.strictEqual(B.lineStateFor(100),'running');
assert.strictEqual(B.lineStateFor(60),'running','60 = GOOD boundary');
assert.strictEqual(B.lineStateFor(59),'weak');
assert.strictEqual(B.lineStateFor(30),'weak','30 = WEAK boundary');
assert.strictEqual(B.lineStateFor(29),'broken');
assert.strictEqual(B.lineStateFor(0),'broken');
// plain per-line labels with % health
assert.strictEqual(B.lineLabel({state:'running',health:85}),
  'GOOD · RUNNING · 85% · can ring the phone');
assert(B.lineLabel({state:'weak',health:48}).startsWith('WEAK · 48%'));
assert(B.lineLabel({state:'weak',health:48}).includes('ignored, it breaks'));
assert(B.lineLabel({state:'broken',health:16}).startsWith('BROKEN · 16%'));
assert(B.lineLabel({state:'broken',health:16}).includes('cannot ring'));
assert(B.lineLabel({state:'unknown',health:85}).includes('NOT FOUND'));
assert(B.lineLabel({state:'found',health:48}).includes('NOT TESTED'));
// header summaries a novice can read without the panel
const sq=(r,w,b,u,f)=>({running:r,weak:w,broken:b,unknown:u||0,found:f||0});
assert.strictEqual(B.lineSummaryLabel(sq(3,0,0)),'3/3 lines · GOOD');
assert.strictEqual(B.lineSummaryLabel(sq(2,1,0)),'2/3 lines · 1 WEAK');
assert.strictEqual(B.lineSummaryLabel(sq(0,0,1)),'0/3 lines · BROKEN');
assert.strictEqual(B.lineSummaryLabel(sq(0,0,3)),'0/3 lines · 3 BROKEN');
assert.strictEqual(B.lineSummaryLabel(sq(1,1,1)),'1/3 lines · WEAK+BROKEN');
assert.strictEqual(B.lineSummaryLabel(sq(0,0,0,3)),'0/3 lines · NOT TESTED');
assert.strictEqual(B.lineSummaryLabel(sq(1,1,1),true),'1/3 WEAK+BROKEN','SE compact');
assert.strictEqual(B.lineSummaryLabel(sq(0,0,3),true),'0/3 BROKEN','SE compact broken');
// summary from a real seeded screen: good + weak + broken
let s=B.fresh();B.ensureSwitch(s);
s.switch.screens[0].lines=[{health:85,state:'running'},
  {health:48,state:'weak'},{health:16,state:'broken'}];
assert.strictEqual(B.lineSummaryLabel(B.switchSummary(s,0)),
  '1/3 lines · WEAK+BROKEN');
// no mechanic change: weak/broken still cannot guide, repair restores GOOD
let g=B.switchAction(s,0,'guide',null); // running line exists -> guides, wears it
assert(g.ok,'guide still works on GOOD line');
s.switch.screens[0].lines.forEach(L=>{L.state='weak';L.health=40;});
let g2=B.switchAction(s,0,'guide',null);
assert(!g2.ok&&g2.reason.includes('WEAK/BROKEN'),'weak cannot ring, plain reason');
s.data=50;let r=B.switchAction(s,0,'repair',null);
assert(r.ok&&s.switch.screens[0].lines[r.line].state==='running','repair -> GOOD');
assert(s.log[0].includes('GOOD · RUNNING · 100%'),'repair log plain');
// surfaces wired: header chip, panel rows colored, NEXT names state,
// guide/howto/glossary same words, zoom chip
assert(src.includes("chip('☎ '+lineSummaryLabel(sq,q[2]<140)"),'header chip summary');
assert(src.includes("row.style.color=lineColor(L.state)"),'panel rows colored');
assert(src.includes("'REPAIR '+repairWord(state.focus)+' LINE"),'NEXT names WEAK/BROKEN');
assert(src.includes('GOOD → WEAK (30-59%'),'howto thresholds');
assert(src.includes("['WEAK line'")&&src.includes("['BROKEN line'")&&
  src.includes("['GOOD line'"),'glossary entries');
assert(src.includes('WEAK breaks if ignored; BROKEN cannot ring'),'guide words');
assert(src.includes('lineSummaryLabel(switchSummary(state,state.focus))'),'zoom chip');
// code view default ON preserved (v385)
assert.strictEqual(B.fresh().codeVision,true,'code view default on kept');
console.log('v386 board7 line labels PASS');
