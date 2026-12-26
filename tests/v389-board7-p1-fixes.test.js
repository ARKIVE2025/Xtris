const fs=require('fs'),assert=require('assert');
const B=require('../js/board7.js');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
assert(ver.includes("XTRIX_VERSION='v389'"),'version v389');

/* ---------- P1-1: one AUTO HELP timer, plainly named ---------- */
assert(src.includes('AUTO HELP — WORKERS + LINES + AUTO-HACK'),'panel section names the one system');
assert(src.includes('ONE timer runs ALL auto help on a screen'),'panel explains the shared gate plainly');
assert(src.includes('function autoHelpText'),'autoHelpText helper exists');
assert(src.includes('function autoHelpLine'),'autoHelpLine helper exists');
assert(!src.includes("'AUTO '+sum.autoLeft+'s left'"),'old unexplained AUTO chip wording gone');
// mechanics unchanged: workers + auto-HACK still gate on the same per-screen switch timer
assert(src.includes('!s.switch.screens[i].autoOn)continue;'),'workers gate on switch autoOn (v387 behavior)');
assert(src.includes('s.auto.autoHack&&s.switch.screens[s.focus].autoOn'),'auto-HACK gates on same timer (v387 behavior)');

/* ---------- P1-2: auto-scramble default OFF, never silent ---------- */
let s=B.fresh();B.ensureAuto(s);
assert.strictEqual(s.auto.autoScramble,false,'fresh save: auto-scramble OFF');
assert.strictEqual(s.auto.autoHack,true,'fresh save: auto-HACK still ON');
// old save (pre-v389, auto-scramble stored ON, no migration flag) -> turned OFF once
let old=B.sanitize({auto:{screens:[],autoScramble:true,autoHack:true,autoBuy:false}});
assert.strictEqual(old.auto.autoScramble,false,'pre-v389 save migrates auto-scramble OFF');
// player who turned it ON after v389 keeps the choice across save/load
let onSave=JSON.parse(JSON.stringify(B.fresh()));
onSave.auto.autoScramble=true; /* fresh() carries autoScrambleV389:true */
let kept=B.sanitize(onSave);
assert.strictEqual(kept.auto.autoScramble,true,'post-v389 explicit ON is respected');
// OFF: automationTick never spends at high trace
s=B.fresh();s.monitors=1;s.data=100;s.trace[0]=90;B.ensureSwitch(s);
s.switch.screens[0].autoOn=true;
B.automationTick(s,1,[]);
assert.strictEqual(s.data,100,'auto-scramble OFF spends nothing');
// ON: spends exactly SCRAMBLE_COST and logs the spend
s=B.fresh();s.monitors=1;s.data=100;s.trace[0]=90;B.ensureSwitch(s);
s.switch.screens[0].autoOn=true;s.auto.autoScramble=true;
let ev=[];B.automationTick(s,1,ev);
assert.strictEqual(s.data,100-B.SCRAMBLE_COST,'auto-scramble ON spends exactly the cost');
assert(ev.some(e=>e.type==='autoscramble'),'autoscramble event fires');
assert(s.log.some(m=>/auto-scramble fired — spent 25 DATA/.test(m)),'spend is logged in plain words');
assert(src.includes('spends 25 DATA of YOUR DATA'),'panel toggle states the cost plainly');
assert(src.includes('AUTO-SCRAMBLE −25 DATA'),'pop shows the spend');

/* ---------- P1-3: background-tab catch-up, capped, no double count ---------- */
s=B.fresh();s.monitors=2;s.gens.phone=5;s.data=0;
s.lastSeen=Date.now()-10*60*1000; /* 10 min hidden */
let hg=B.hiddenGain(s,Date.now());
assert(hg,'hiddenGain returns a report for a 10-min gap');
assert(hg.data>0,'background interval earns DATA at half rate');
assert(hg.cappedS<=B.OFFLINE_CAP_S,'background gain capped at the offline cap');
// short gap: nothing (rAF dt already covers it — no double count)
s=B.fresh();s.lastSeen=Date.now()-10*1000;
assert.strictEqual(B.hiddenGain(s,Date.now()),null,'gap under 30s earns nothing extra');
// huge gap capped same as offline
s=B.fresh();s.monitors=2;s.gens.phone=5;s.lastSeen=Date.now()-24*3600*1000;
hg=B.hiddenGain(s,Date.now());
assert.strictEqual(hg.cappedS,B.OFFLINE_CAP_S,'24h gap capped to 8h like offline');
assert(src.includes('hiddenGain(state,Date.now())'),'frame() runs catch-up on return');
assert(src.includes('(ts-lastT)/1000>2.5'),'catch-up triggers on the rAF gap');

/* ---------- P1-4: tap targets ---------- */
assert(src.includes('var HIT_PAD=14;'),'screen-pixel hit padding exists');
assert(src.includes('sp[2]+HIT_PAD'),'phone hit radius padded (wall phone >= 27px radius = 54px across)');
assert(src.includes('function pickMonitor'),'padded monitor picking with nearest center');
assert(src.includes("chip(lt,q[0]+6,q[1]+q[3]/2-10,'#ffb340',false,q[2]-12)"),
  'v388 locked OPEN chip stays fit-to-cell inside its monitor (Screen 6 price not clipped)');

/* ---------- P1-5: every ringing screen answerable ---------- */
function ringSetup2(){let x=B.fresh();x.monitors=3;x.ringTaught=true;B.ensureSwitch(x);
  x.switch.screens.forEach(w=>{w.lines[0]={health:90,state:'running'};});
  x.npc[0].goal=4;x.npc[0].prog=.99;x.npc[2].goal=4;x.npc[2].prog=.99;
  B.startRing(x,0,[]);B.startRing(x,2,[]);
  x.switch.screens[0].ring.left=9;x.switch.screens[2].ring.left=4;
  return x;}
s=ringSetup2();
let rl=B.ringsList(s);
assert.deepStrictEqual(rl,[2,0],'ringsList: both rings, least time first');
assert.strictEqual(B.anyRing(s),2,'anyRing returns the most urgent ring');
// tapping the OTHER ringing phone answers THAT phone (not a wrong-phone penalty)
let tr=B.tapPhone(s,0,[]);
assert(tr.ok&&tr.reward>0,'second ringing phone answers itself');
assert.strictEqual(s.totalFreed,1,'that person was extracted');
assert.strictEqual(B.ringOf(s,2).left,4,'urgent ring untouched by answering the other');
// tapping a non-ringing phone still penalizes against the urgent ring
s=ringSetup2();tr=B.tapPhone(s,1,[]);
assert(tr.ok===false&&tr.wrong&&tr.ringing===2,'non-ringing tap = wrong phone vs urgent ring');
assert(src.includes("'ringbtn'+ringI2"),'panel renders one ANSWER button per ringing screen');
assert(src.includes('MORE RINGING'),'pinned bar names the extra rings');
assert(src.includes('more ringing'),'NEXT names the extra rings');

/* ---------- P1-6: zoom ASSIST works with CODE VIEW on ---------- */
assert(src.includes('var open=!!state.zoom;'),'assist bar no longer gated on codeVision');
assert(!src.includes('state.zoom&&!state.codeVision'),'old dead-code condition gone');

/* ---------- P1-7: actors tied to real progress ---------- */
assert(src.includes('var pfrac=(pn.goal+Math.min(1,pn.prog))/5;'),'Runner x comes from npc goal+prog');
assert(src.includes("x+w*(0.16+pfrac*0.64)"),'Runner walks left -> phone as progress rises');
assert(src.includes("'GOAL '+(pn.goal+1)"),'goal badge over the Runner shows panel numbers');
assert(!src.includes('0.5+Math.sin(t*0.7+i*1.7)*0.18),flip'),'old decorative sine Runner path gone');

/* ---------- P1-8: reduced motion + ring sound toggle ---------- */
assert(src.includes("matchMedia('(prefers-reduced-motion: reduce)')"),'reduced-motion is read');
assert(src.includes('if(reducedMotion)t=0;'),'code rain static under reduced motion');
assert(src.includes('Math.sin(t*3.2)'),'ring flash slowed from ~5Hz strobe to a gentle pulse');
assert(!src.includes('Math.sin(t*10)>0'),'old 5Hz ring strobe gone from monitor frame');
assert(src.includes("if(!soundOn)return;"),'ringBeep honors the SOUND toggle');
assert(src.includes('sec===5'),'beep only at ring start and 5s left, not every second');
assert(src.includes("localStorage.setItem('xtrix-board7-sound'"),'sound setting persisted on device');
assert(src.includes("'SOUND (ring beeps): '"),'SOUND toggle lives in the panel');

/* ---------- P1-9: sync throttled, local save is truth ---------- */
assert(src.includes('function save(major){'),'save takes a major-event flag');
assert(src.includes('if(!major)return;'),'plain saves never sync');
assert(src.includes('Math.pow(2,syncFails)'),'sync failures back off');
assert(src.includes('save(true); /* v389: open = sync point */'),'open is a sync point');
assert(src.includes('function close(){save(true);'),'close is a sync point');
assert(src.includes('saves on THIS device'),'panel says plainly the save is local');

/* ---------- preserved: v385 / v386 / v387 / v388 ---------- */
assert(src.includes('codeViewV385'),'v385 code view default ON migration kept');
assert(src.includes("return 'GOOD · RUNNING · '+pct+' · can ring the phone';"),'v386 line labels kept');
assert.strictEqual(B.RING_AUTO_LEFT,3,'v387 auto-answer last 3s kept');
assert(src.includes('GUIDE PERSON ONWARD'),'v387 honest GUIDE kept');
assert(src.includes('TAP AGAIN TO ERASE EVERYTHING'),'v387 reset two-tap kept');
assert(src.includes('p.scrollTop=keepScroll'),'v387 panel scroll preserved kept');
assert(src.includes('B7_TOP_H=34'),'v388 reserved top strip kept');
assert(src.includes('corrected ship'),'v388 header intact');
console.log('v389 Board7 P1 fixes: ALL PASS');
