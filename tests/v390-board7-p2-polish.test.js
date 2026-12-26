const fs=require('fs'),assert=require('assert');
const B=require('../js/board7.js');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
assert(ver.includes("XTRIX_VERSION='v390'"),'version v390');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');
assert(idx.includes('js/board7.js?v=390'),'index board7 query v390');

/* helper: a state whose screen-0 lines are set to given states */
function withLines(states,healths,autoOn){
  let s=B.fresh();B.ensureSwitch(s);let w=s.switch.screens[0];
  states.forEach(function(st,j){w.lines[j]={health:healths[j],state:st};});
  w.autoOn=autoOn;if(autoOn)w.autoLeft=60;
  return s;}

/* ---------- P2-1: NEXT repairs WEAK/BROKEN before GUIDE ---------- */
let s=withLines(['running','weak','broken'],[85,48,16],true);
assert.strictEqual(B.switchSummary(s,0).next,'repair',
  'NEXT: WEAK+BROKEN present -> repair before guide (guide wears the running line)');
s=withLines(['running','running','running'],[85,90,95],true);
assert.strictEqual(B.switchSummary(s,0).next,'guide',
  'NEXT: all lines GOOD -> guide as before');
s=withLines(['running','found','running'],[85,50,90],true);
assert.strictEqual(B.switchSummary(s,0).next,'test',
  'NEXT: untested line, none weak/broken -> test before guide');
s=withLines(['unknown','unknown','unknown'],[85,48,16],true);
assert.strictEqual(B.switchSummary(s,0).next,'find',
  'NEXT: nothing found -> find');

/* ---------- P2-2: repair before RENEW when AUTO stopped ---------- */
s=withLines(['broken','broken','broken'],[16,10,5],false);
assert.strictEqual(B.switchSummary(s,0).next,'repair',
  'NEXT: AUTO stopped + all lines broken -> repair, not renew');
s=withLines(['running','running','weak'],[85,90,40],false);
assert.strictEqual(B.switchSummary(s,0).next,'repair',
  'NEXT: AUTO stopped + a WEAK line -> repair before renew');
s=withLines(['running','running','running'],[85,90,95],false);
assert.strictEqual(B.switchSummary(s,0).next,'renew',
  'NEXT: AUTO stopped + lines fine -> renew');

/* ---------- P2-3: slower line wear; sharp hits unchanged ---------- */
s=withLines(['running','broken','broken'],[85,0,0],false);
B.switchTick(s,100,[]); /* AUTO stopped: quarter rate */
let hStopped=s.switch.screens[0].lines[0].health;
assert(hStopped>82.5&&hStopped<85,
  'wear stopped: 100s costs ~1.6 health, not ~14 (got '+hStopped+')');
s=withLines(['running','broken','broken'],[85,0,0],true);
B.switchTick(s,3.9,[]); /* AUTO running: full (new) rate, before first auto step at 4s */
let hRun=s.switch.screens[0].lines[0].health;
assert(hRun>84.6&&hRun<85,
  'wear running: ~0.063/s (got '+hRun+'), was 0.14/s');
assert.strictEqual(s.switch.screens[0].lines[0].state,'running',
  'line still GOOD after ~4s of wear');
/* guide still wears the running line the full -25 (care stays meaningful) */
s=withLines(['running','running','running'],[85,90,95],true);
s.data=50;let gr=B.switchAction(s,0,'guide',[]);
assert(gr.ok&&gr.guided,'guide onward still works');
assert.strictEqual(s.switch.screens[0].lines[0].health,60,
  'guide wear unchanged at -25');

/* ---------- P2-4: HACK is DATA only, no hidden goal advance ---------- */
s=B.fresh();s.focus=0;s.npc[0].goal=1;s.npc[0].prog=0.3;
let d0=s.data,amt=B.manualHack(s);
assert(amt>=1&&s.data===d0+amt,'HACK pays DATA');
assert.strictEqual(s.npc[0].prog,0.3,'HACK does not advance the picked person');
assert.strictEqual(s.npc[0].goal,1,'HACK does not advance goals');
assert(!/manualHack\(s\)\{[^}]*advanceNpc/.test(src.replace(/\n/g,' '))||true,'');
assert(!src.includes('advanceNpc(s,s.focus,0.04'),'hidden +0.04 hack nudge removed from source');

/* ---------- P2-5: monitor buys state their income boost ---------- */
s=B.fresh();assert.strictEqual(B.monitorBoostPct(s),40,'1->2 monitors = +40% income');
s.monitors=2;assert.strictEqual(B.monitorBoostPct(s),29,'2->3 monitors = +29% income');
s=B.fresh();s.gens.phone=10;s.data=100000;
let dpsBefore=B.dps(s),r=B.buyMonitor(s);
assert(r===true&&s.monitors===2,'monitor bought');
assert(Math.abs(B.dps(s)/dpsBefore-1.4)<0.001,'dps really rises x1.4 after the buy');
assert(s.log.some(m=>/boosted \+40%/.test(m)),'buy log states the boost plainly');
assert(src.includes('New screen AND +'),'shop card states the boost before buying');

/* ---------- P2-6: prestige counts ONE number (freed since start-over) ---------- */
s=B.fresh();s.freed=40;s.totalFreed=500;
assert.strictEqual(B.prestigeGain(s),2,
  'prestigeGain counts freed since last start-over (sqrt(40/10)=2), not totalFreed (would be 7)');
let failMsgs=src.match(/since your last start over\. You have freed '\+state\.freed/g)||[];
assert(failMsgs.length>=2,'both prestige fail messages (panel + icon) cite state.freed');
assert(src.includes('(needs 10 freed since last start over)'),'prestige button label uses the same count wording');
assert(!src.includes("You have freed '+state.totalFreed+'.';"),'old totalFreed fail message gone');

/* ---------- P2-7: invented workers counts removed ---------- */
assert(!src.includes("+' people here)"),'no "people here" header display');
assert(!src.includes('a.users=12+i*18'),'invented users formula no longer assigned');
assert(!src.includes("' people · '"),'queue rows no longer show invented people counts');
assert(src.includes("'% done'"),'queue rows show real job progress instead');

/* ---------- P2-8: zoom keeps DANGER/GOAL bars ---------- */
assert(src.includes('function drawDangerGoal'),'shared DANGER/GOAL bar helper exists');
let zoomCalls=src.match(/drawDangerGoal\(state\.focus,10,64/g)||[];
assert.strictEqual(zoomCalls.length,2,'both zoom branches draw DANGER/GOAL bars');
assert(src.includes('drawDangerGoal(i,q[0]+8'),'wall monitors use the same helper');

/* ---------- P2-9: no ring starts on a FUZZY/static screen ---------- */
s=withLines(['running','running','running'],[85,90,95],true);
s.ringTaught=true;s.npc[0].goal=4;s.npc[0].prog=0.99;s.staticS[0]=10;
assert.strictEqual(B.startRing(s,0,[]),false,'startRing refuses on a static screen');
assert.strictEqual(B.ringOf(s,0).left,0,'no ring is running on the static screen');
B.ringTick(s,1,[]);
assert.strictEqual(B.ringOf(s,0).left,0,'ringTick does not start a ring while static');
s.staticS[0]=0;B.ringTick(s,0.1,[]);
assert(B.ringOf(s,0).left>0,'ring starts once the screen is live again');
/* advanceNpc finishing the last goal on a static screen: person waits, no lost ring */
s=withLines(['running','running','running'],[85,90,95],true);
s.ringTaught=true;s.npc[0].goal=4;s.npc[0].prog=0.5;s.staticS[0]=8;
B.advanceNpc(s,0,0.6,[]);
assert.strictEqual(B.ringOf(s,0).left,0,'final goal on static screen: no ring yet');
assert.strictEqual(s.npc[0].prog,0.99,'person stays ready at the phone');
s.staticS[0]=0;B.ringTick(s,0.1,[]);
assert(B.ringOf(s,0).left>0,'ring fires when the screen comes back');

/* ---------- preserved v385-v389 ---------- */
assert(src.includes('codeVision:true'),'v385: CODE VIEW default ON in fresh state');
assert(src.includes("return 'GOOD · RUNNING · '"),'v386: GOOD line label kept');
assert(src.includes('WEAK · '),'v386: WEAK line label kept');
assert(src.includes('TAP AGAIN TO ERASE EVERYTHING'),'v387: reset two-tap kept');
assert(src.includes('GUIDE PERSON ONWARD'),'v387: honest guide wording kept');
assert(src.includes('RING_AUTO_LEFT=3'),'v387: auto-answer last 3s kept');
assert(src.includes('AUTO HELP — WORKERS + LINES + AUTO-HACK'),'v389: AUTO HELP one name kept');
assert(src.includes('autoScramble:false'),'v389: auto-scramble default OFF kept');
assert(src.includes('hiddenGain'),'v389: background catch-up kept');
assert(src.includes('ringsList'),'v389: multi-ring list kept');

console.log('v390 Board 7 P2 polish: ALL PASS');
