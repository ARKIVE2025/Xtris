/* v404 Board 7: tapping the RINGING PHONE answers it directly —
   wall AND zoom, normal view AND CODE VIEW (D.L.: "there is an
   issue with clicking the phone when ringing without going to
   menu"). Root cause: the v394 CODE VIEW pick-only gate wrapped
   the phone-answer block too, and CODE VIEW is ON by default
   (v385), so the tap silently did nothing for most players —
   even though drawPhone paints the phone flashing ON TOP of the
   rain with a "TAP PHONE" chip. A ringing phone is a visible,
   announced target, not a hidden one. The v394 rule stays for
   the hidden fault tags (repairs still pick-only in CODE VIEW).
   Preserved: per-ring answering, 12s window (20s first teach
   ring), auto-answer only in the last 3s, fast-answer bonus,
   missed-call danger, bar ANSWER + panel paths. */
const fs=require('fs');
const path=require('path');
const P=require('../js/board7.js');
const src=fs.readFileSync(path.join(__dirname,'../js/board7.js'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}
function fresh(){const s=P.sanitize(null);s.monitors=4;s.b1.faultRate=0;
  P.ensureSwitch(s);return s;}

/* 1. version */
ck('version v404',ver.includes("XTRIX_VERSION='v404'"));
ck('index board7 query v404',idx.includes('js/board7.js?v=404'));

/* 2. the handler: phone block ungated, fault block still gated */
ck('phone-answer block runs in BOTH views (no codeVision gate)',
  src.includes('if(ringI>=0){')&&
  !src.includes('if(ringI>=0&&!state.codeVision){'));
ck('v394 fault rule intact: fault repairs still gated in CODE VIEW',
  src.includes('if(fq&&!state.codeVision){var fspots=b1FaultSpots(fq);'));
ck('v404 rationale documented at the handler',
  src.includes('v404 D.L.: "issue with clicking the phone when ringing"'));
ck('pick message no longer claims the phone is hidden',
  !src.includes('the rain hides the phone and fault tags')&&
  src.includes('a ringing phone flashes on top of the rain'));

/* 3. the phone really is drawn visible in CODE VIEW (announced) */
{const wall=src.slice(src.indexOf('function drawMonitorOverlay'),
    src.indexOf('function frame('));
 ck('wall: phone painted after the code-rain branch',
   wall.indexOf('drawPhone(i,q,t,false)')>wall.indexOf('drawCodeVision(q,t,i)'));
 const zoom=src.slice(src.indexOf('}else if(state.zoom){'),
   src.indexOf('}else{\n    for(var i=0;i<6;i++)drawMonitorOverlay'));
 ck('zoom: phone painted after code rain too',
   zoom.indexOf('drawPhone(state.focus')>zoom.indexOf('drawCodeVision([0,0,r.width,r.height]'));
 ck('ringing phone carries its own TAP PHONE chip',
   src.includes('TAP PHONE'));}

/* 3b. second half of the bug: in Screens 1-2 zoom the phone
   spot sat at 90% of the FULL canvas height — underneath the
   DOM bottom bar / open panel — so real taps hit bar buttons.
   Draw + hit-test now share zoomPhoneRect (visible sim window). */
/* v415 pin update (directed): zoomPhoneRect now delegates to the
   ONE shared zoomRect, which also reserves the zoom action band.
   The v404 rule is unchanged and stronger — draw + hit-test share
   the rect; the phone can never sit under the bar OR the new
   action row. (The old body pin was already stale since v411.) */
ck('zoomPhoneRect helper defined (visible sim window for Screens 1-2)',
  src.includes('function zoomPhoneRect(w,h){return zoomRect(w,h);}')&&
  src.includes('return[0,54,w,h-54-B7_BAR_H-B7_ZOOMBAR_H-16];'));
ck('tap hit-test uses zoomPhoneRect',
  src.includes('phoneSpot(zoomPhoneRect(r.width,r.height),true,state.focus)'));
ck('sim zoom draws the phone into the same window (zq)',
  src.includes('drawPhone(state.focus,zq,t,true);'));
ck('generic zoom phone lives in the shared zoomRect (v415: above the action band)',
  src.includes('drawPhone(state.focus,zoomRect(r.width,r.height),t,true);'));

/* 4. tap answers THAT screen — in either view state */
for(const cv of [false,true]){
  const s=fresh();s.codeVision=cv;
  ck('ring starts (view '+(cv?'CODE':'normal')+')',P.startRing(s,2,null)===true);
  const before=s.totalFreed;
  const r=P.tapPhone(s,2,null);
  ck('tap on ringing phone answers it (view '+(cv?'CODE':'normal')+')',
    r.ok===true&&P.ringOf(s,2).left===0&&P.ringOf(s,2).answered===1&&
    s.totalFreed===before+1);
  ck('fast answer pays base + bonus',r.reward>=P.RING_BASE&&r.bonus>0);}

/* 5. non-ringing phone tap does not answer */
{const s=fresh();const f0=s.totalFreed,t0=s.trace[3];
 const r=P.tapPhone(s,3,null);
 ck('no rings anywhere: phone tap is a no-op',
   r.ok===false&&/No phone is ringing/.test(r.reason)&&
   s.totalFreed===f0&&s.trace[3]===t0&&P.ringOf(s,3).answered===0);}

/* 6. two rings: tapping one answers only that one */
{const s=fresh();P.startRing(s,2,null);P.startRing(s,3,null);
 const f0=s.totalFreed;
 const r=P.tapPhone(s,2,null);
 ck('tapped ring answered',r.ok===true&&P.ringOf(s,2).left===0);
 ck('other ring keeps ringing',P.ringOf(s,3).left>0&&
   P.ringOf(s,3).answered===0);
 ck('exactly one person freed',s.totalFreed===f0+1);}

/* 7. wrong phone still refused the v389 way (no answer, ring shorter) */
{const s=fresh();P.startRing(s,3,null);
 const left0=P.ringOf(s,3).left,f0=s.totalFreed;
 const r=P.tapPhone(s,2,null);
 ck('wrong phone does not answer',r.ok===false&&r.wrong===true&&
   s.totalFreed===f0&&P.ringOf(s,3).answered===0);
 ck('real ring is 3s shorter (danger rule kept)',
   Math.abs(P.ringOf(s,3).left-(left0-3))<1e-9);}

/* 8. ring timing rules preserved */
ck('ring windows: 12s, first teach ring 20s',
  P.RING_S===12&&P.RING_FIRST_S===20);
ck('auto-answer threshold still last 3s only',P.RING_AUTO_LEFT===3);
{const s=fresh();P.startRing(s,2,null);
 s.switch.screens[2].autoOn=true;
 P.ringOf(s,2).left=5; /* outside the last 3s */
 P.ringTick(s,0.1,null);
 ck('automation does NOT answer early',P.ringOf(s,2).left>0&&
   P.ringOf(s,2).answered===0);
 P.ringOf(s,2).left=2; /* inside the last 3s */
 P.ringTick(s,0.1,null);
 ck('automation answers in the last 3s (slow, base only)',
   P.ringOf(s,2).answered===1&&P.ringOf(s,2).left===0);}
{const s=fresh();P.startRing(s,2,null);
 s.switch.screens[2].autoOn=false; /* automation stopped: nobody answers */
 const t0=s.trace[2];
 P.ringOf(s,2).left=0.05;
 P.ringTick(s,0.1,null);
 ck('missed call: counted, danger +10, person stays',
   P.ringOf(s,2).missed===1&&s.trace[2]===Math.min(100,t0+10));}

/* 9. bar ANSWER + panel paths untouched */
ck('bar ANSWER still routes through answerFromBar/anyRing',
  src.includes("if(ri>=0)answerFromBar(ri);")&&
  src.includes('function answerFromBar(ri){var r=answerRing(state,ri,false,null);'));
ck('panel per-ring answer buttons intact (v389)',
  src.includes('ringsList(state)')&&src.includes('answerRing(state,'));

console.log(fails?('\n'+fails+' FAILURES'):'\nALL PASS');
process.exit(fails?1:0);
