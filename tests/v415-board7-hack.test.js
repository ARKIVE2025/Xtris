/* v415 Board 7 HACK cost + cooldown (Cliff b39c5b8, D.L. push).
   The hand HACK is no longer free/instant: danger +HACK_TRACE_COST
   on the hacked screen only, then a HACK_COOLDOWN_S per-screen
   cooldown. DATA payout keeps the v390 scaling. AUTO-HACK
   (manualHack) is untouched: DATA only, no danger, no cooldown.
   The readout states target / cost / cooldown / effect in plain
   words, with "no change" said out loud for person + lines. */
const fs=require('fs');
const path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../js/board7.js'),'utf8');
const P=require('../js/board7.js');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}

/* constants: named, exported, sane */
ck('HACK_TRACE_COST exported = 4',P.HACK_TRACE_COST===4);
ck('HACK_COOLDOWN_S exported = 5',P.HACK_COOLDOWN_S===5);
ck('hackGain on a fresh state pays 1',P.hackGain(P.fresh())===1);

/* a hand hack: pays DATA, charges danger on THAT screen only,
   starts that screen's cooldown only */
var s=P.fresh();
var r=P.doManualHack(s,0);
ck('hand hack succeeds',r.ok===true&&r.amt===1);
ck('DATA paid',s.data===1);
ck('danger charged on the hacked screen',s.trace[0]===P.HACK_TRACE_COST);
ck('no danger on other screens',s.trace.slice(1).every(function(t){return t===0;}));
ck('cooldown started on the hacked screen',s.hackCd[0]===P.HACK_COOLDOWN_S);
ck('no cooldown on other screens',s.hackCd.slice(1).every(function(c){return c===0;}));
ck('log confirms what happened',/hacked by hand/.test(s.log[0])&&
  /person: no change/.test(s.log[0])&&/lines: no change/.test(s.log[0]));

/* cooldown blocks a re-hack until it lapses */
var dBefore=s.data,tBefore=s.trace[0];
var r2=P.doManualHack(s,0);
ck('second hack refused during cooldown',r2.ok===false&&r2.cdLeft>0);
ck('refusal pays nothing and charges nothing',s.data===dBefore&&s.trace[0]===tBefore);
ck('refusal names the wait',/cooling down/.test(r2.reason)&&/wait \d+s/.test(r2.reason));

/* another OPEN screen can still be hacked during the cooldown */
s.monitors=2;
var r3=P.doManualHack(s,1);
ck('other screen hackable during cooldown',r3.ok===true);
ck('its danger is its own',s.trace[1]===P.HACK_TRACE_COST&&s.trace[0]===tBefore);

/* a locked screen refuses, plainly */
var r4=P.doManualHack(s,3);
ck('locked screen refused',r4.ok===false&&/not open yet/.test(r4.reason));

/* a rebooting (static) screen refuses and pays nothing */
var s2=P.fresh();s2.staticS[0]=8;dBefore=s2.data;
var r5=P.doManualHack(s2,0);
ck('static screen refused',r5.ok===false&&/rebooting/.test(r5.reason)&&s2.data===dBefore);

/* cooldown lapses in tick time (accelerated clock) */
var s3=P.fresh();P.doManualHack(s3,0);
P.tick(s3,3);P.tick(s3,3);
ck('cooldown lapsed after 6s of ticks',s3.hackCd[0]===0);
ck('hack works again after the lapse',P.doManualHack(s3,0).ok===true);

/* AUTO-HACK path (manualHack) is unchanged: DATA only */
var s4=P.fresh();var a=P.manualHack(s4);
ck('manualHack pays DATA',a===1&&s4.data===1);
ck('manualHack adds NO danger and NO cooldown',
  s4.trace.every(function(t){return t===0;})&&s4.hackCd.every(function(c){return c===0;}));

/* the readout: target / cost / ready / effect, no-change said */
var s5=P.fresh();var ro=P.hackReadout(s5,0);
ck('readout names the target',ro.indexOf('TARGET: BOARD 1 · OFFICE')===0);
ck('readout states READY',/READY/.test(ro));
ck('readout states the danger cost',ro.indexOf('danger +4')>=0);
ck('readout says person: no change',/person: no change/.test(ro));
ck('readout says phone lines: no change',/phone lines: no change/.test(ro));
ck('readout states the cooldown',ro.indexOf('cool down')>=0);
P.doManualHack(s5,0);
var ro2=P.hackReadout(s5,0);
ck('readout shows COOLING DOWN + wait after a hack',
  /COOLING DOWN/.test(ro2)&&/wait 5s/.test(ro2));
var ro3=P.hackReadout(P.fresh(),4);
ck('readout for a locked screen says not open',/not open yet/.test(ro3));

/* sanitize clamps a stored cooldown to at most the maximum */
var s6=P.sanitize({hackCd:[99,-3,'x',2]});
ck('sanitize clamps hackCd',s6.hackCd[0]===P.HACK_COOLDOWN_S&&s6.hackCd[1]===0&&
  s6.hackCd[2]===0&&s6.hackCd[3]===2);

/* UI wiring: the button + tile go through doManualHack, the bar
   shows WAIT + disables, tips and guide carry the new rules */
ck('doHack uses doManualHack',/function doHack\(\)\{[^}]*doManualHack\(state,state\.focus\)/.test(src));
ck('bar shows HACK WAIT Ns',src.includes("hb.textContent=hi.cdLeft>0?('HACK WAIT '+Math.ceil(hi.cdLeft)+'s')"));
ck('bar disables during cooldown',src.includes('hb.disabled=hi.cdLeft>0;'));
ck('bar shows the payout when ready',src.includes("('HACK +'+hi.gain+' DATA')"));
ck('bar tooltip states cost + cooldown',P.B7_TIPS.b7HackBtn.indexOf('danger +4')>=0&&
  P.B7_TIPS.b7HackBtn.indexOf('cool down')>=0);
ck('canvas HACK tip is dynamic (hackInfo)',src.includes('chi.cdLeft>0'));
ck('guide step 4 states the noise rule',src.includes('hacking is noisy: danger +4 on that screen'));
ck('panel HACK section exists with summary + readout',
  src.includes("sec(p,'hack','HACK — BY HAND'")&&src.includes("hackReadout(state,state.focus),'hackread'"));
ck('panel separates AUTO-HACK in plain words',src.includes('AUTO-HACK (in AUTO HELP below) is different'));

console.log(fails?('v415 board7 hack: '+fails+' FAIL'):('v415 board7 hack: ALL PASS'));
process.exit(fails?1:0);
