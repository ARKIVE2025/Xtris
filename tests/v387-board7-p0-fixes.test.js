const fs=require('fs'),assert=require('assert');
const B=require('../js/board7.js');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
assert(ver.includes("XTRIX_VERSION='v387'"),'version v387');

/* ---------- P0-2 GUIDE no-ring: honest progress, no extraction ---------- */
function guideSetup(){let s=B.fresh();B.ensureSwitch(s);
  s.switch.screens[0].lines[0]={health:90,state:'running'};return s;}
let s=guideSetup();let d0=s.data,prog0=s.npc[0].prog;
let g=B.switchAction(s,0,'guide',[]);
assert(g.ok,'guide onward works on a GOOD line');
assert.strictEqual(g.reward,0,'no-ring guide pays nothing');
assert.strictEqual(g.guided,true,'flagged as guide-onward, not extraction');
assert.strictEqual(s.data,d0,'DATA unchanged by no-ring guide');
assert.strictEqual(s.switch.screens[0].extracts,0,'extracts NOT incremented');
assert.strictEqual(s.totalFreed,0,'nobody freed');
assert(s.npc[0].prog>prog0||s.npc[0].goal>0,'person still moves closer (progress kept)');
assert(s.log[0].includes('guided onward'),'log says guided onward');
assert(s.log[0].includes('moved closer'),'log says moved closer');
assert(!/extracted/i.test(s.log[0]),'log never says extracted without a ring');
// guide with a live ring still answers/extraction unchanged
s=guideSetup();s.ringTaught=true;s.npc[0].goal=4;s.npc[0].prog=.99;
B.startRing(s,0,[]);
let ex0=s.switch.screens[0].extracts;
g=B.switchAction(s,0,'guide',[]);
assert(g.ok&&g.reward>0,'ring guide = answer, pays');
assert.strictEqual(s.switch.screens[0].extracts,ex0+1,'ring answer counts the extract');
assert.strictEqual(s.totalFreed,1,'ring answer frees the person');
// automation guide-onward also honest (autoSwitchStep uses same verb)
s=guideSetup();
s.switch.screens[0].lines[1]={health:80,state:'running'};
s.switch.screens[0].lines[2]={health:80,state:'running'};
let ev=[];
let r=B.autoSwitchStep(s,0,ev);
assert(r&&r.ok&&r.guided,'auto guide-onward honest too');
assert.strictEqual(s.switch.screens[0].extracts,0);
// wording surfaces: NEXT / manual button / guide box no longer promise a ring
assert(src.includes("guide:'GUIDE PERSON ONWARD (no ring yet)'"),'NEXT label honest');
assert(src.includes('4 · GUIDE PERSON ONWARD (moves them closer)'),'manual button honest');
assert(!src.includes('GUIDE TO RINGING PHONE'),'old lying label gone');
assert(!src.includes('guided to the ringing phone — extracted'),'old lying log gone');
assert(src.includes('GUIDED ONWARD — CLOSER TO PHONE'),'pop honest');

/* ---------- P0-4 auto-answer only in the last 3s ---------- */
assert.strictEqual(B.RING_AUTO_LEFT,3,'auto answers at 3s left');
assert.strictEqual(B.RING_AUTO_S,undefined,'old 6s constant gone');
function ringSetup(first){let s=B.fresh();s.monitors=1;B.ensureSwitch(s);
  s.switch.screens[0].lines[0]={health:90,state:'running'};
  s.switch.screens[0].autoOn=true;
  s.ringTaught=!first;s.npc[0].goal=4;s.npc[0].prog=.99;
  B.startRing(s,0,[]);return s;}
// normal 12s ring: NOT auto-answered at 6s (old behavior), still ringing at 4s left
s=ringSetup(false);ev=[];
for(let k=0;k<6;k++)B.ringTick(s,1,ev);
assert(B.ringOf(s,0).left>0,'ring still live after 6s — player window is the full 12s');
assert(!ev.some(e=>e.type==='answered'),'no auto answer at 6s anymore');
for(let k=0;k<3;k++)B.ringTick(s,1,ev);
assert.strictEqual(B.ringOf(s,0).left,3,'at exactly 3s left, not yet auto-answered');
assert(!ev.some(e=>e.type==='answered'),'no auto answer before the last-3s window');
B.ringTick(s,1,ev);
assert(ev.some(e=>e.type==='answered'&&e.byAuto&&e.bonus===0),
  'automation answers inside the last 3s, base only');
assert.strictEqual(s.totalFreed,1,'auto answer still extracts');
// player answering at 6s elapsed keeps a real fast bonus (window honest)
s=ringSetup(false);for(let k=0;k<6;k++)B.ringTick(s,1,[]);
let ans=B.answerRing(s,0,false,[]);
assert(ans.ok&&ans.bonus>0,'player at halfway still earns fast bonus');
// first ring: 20s teach window, auto only in its last 3s too
s=ringSetup(true);assert.strictEqual(B.ringOf(s,0).left,B.RING_FIRST_S,'first ring 20s');
ev=[];for(let k=0;k<16;k++)B.ringTick(s,1,ev);
assert(B.ringOf(s,0).left>0&&!ev.some(e=>e.type==='answered'),
  'first ring not auto-answered before its last 3s');
for(let k=0;k<4;k++)B.ringTick(s,1,ev);
assert(ev.some(e=>e.type==='answered'&&e.byAuto),'first ring auto-answers in last 3s');
// auto OFF: ring can still ring out (missed call path intact)
s=ringSetup(false);s.switch.screens[0].autoOn=false;ev=[];
for(let k=0;k<14;k++)B.ringTick(s,1,ev);
assert(ev.some(e=>e.type==='missed'),'auto off -> missed call, unchanged');
// copy: chip + help say it plainly
assert(src.includes('AUTO ANSWERS IN '),'monitor chip warns auto answer time');
assert(src.includes('automation only answers in the last'),'panel ring box honest');
assert(src.includes('automation answers only in the last 3s'),'howto/glossary honest');

/* ---------- P0-3 RESET SAVE two-tap arm ---------- */
assert(src.includes('TAP AGAIN TO ERASE EVERYTHING'),'reset button arms');
assert(src.includes('resetArmUntil=Date.now()+8000'),'arm expires in 8s');
assert(src.includes("if(resetArm&&Date.now()<resetArmUntil)"),'second tap inside window confirms');
assert(src.includes('RESET SAVE wipes ALL Board 7 progress'),'first tap explains plainly');
assert(!src.includes("rb.onclick=function(){state=fresh();"),'one-tap wipe gone');

/* ---------- P0-1 panel scroll: in-place live updates ---------- */
assert(src.includes('function livePanelTick()'),'live tick exists');
assert(src.includes("setAttribute('data-b7live'"),'live spans tagged');
assert(src.includes('p.scrollTop=keepScroll'),'renderPanel preserves scroll');
assert(src.includes('if(panelOpen)livePanelTick();'),'timed refresh is in-place, not rebuild');
assert(!src.includes('if(panelOpen)renderPanel();}}\n  else lastRingSec=-1;'),
  'ring-second full rebuild gone');
assert(!src.includes('save();if(panelOpen)renderPanel();'),'2s full rebuild gone');
assert(src.includes('panelSig()'),'rebuild only on real state change');

/* ---------- preserved: v385 code view + v386 line labels ---------- */
assert.strictEqual(B.fresh().codeVision,true,'code view default ON kept');
assert.strictEqual(B.lineStateFor(85),'running');
assert.strictEqual(B.lineStateFor(48),'weak');
assert.strictEqual(B.lineStateFor(16),'broken');
assert(B.lineLabel({state:'weak',health:48}).includes('ignored, it breaks'));
console.log('v387 board7 P0 fixes PASS');
