/* v394 Board 7 Screen 1 CAMERA view + code-click fixes (D.L.
   screenshot of the real Board 1 L1):
   - v392 squeezed the whole 4,140-wide level into the monitor
     (~4x shrink). Screen 1 now shows a 960-unit camera section at
     real Board 1 proportions, following the Runner, clamped at
     the level ends. L1 layout drawn like the real board: glass
     escape booth at the start (left in the opening view), big
     city-glass panes, hide doors, elevator at the far right,
     distinct props (desk/copier/cabinet/safe/plant/server/
     locker/shelf) at real positions - no generic boxes.
   - "code view was clickable": Board 7 CODE VIEW canvas taps no
     longer repair faults hidden under the rain (pick only;
     NEXT/panel still work). [v404: phone answering under the
     rain was restored by D.L. direction — the ringing phone is
     drawn flashing on top of the rain, an announced target.]
     Real Board 1: the
     CODE meter stays display-only (pointer-events:none) and the
     OPERATOR // HOW TO PLAY pill moved to the top-right, clear of
     the CODE bar / Operator HUD / objective text cluster. */
const fs=require('fs');
const path=require('path');
const P=require('../js/board7.js');
const src=fs.readFileSync(path.join(__dirname,'../js/board7.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'../css/main.css'),'utf8');
const css2=fs.readFileSync(path.join(__dirname,'../css/board2.css'),'utf8');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}
function freshSim(){const s=P.sanitize(null);s.b1.faultRate=0;
  P.ensureSwitch(s);return s;}

/* 1. camera math: 960-unit viewport, follows Runner, clamped */
{ck('viewport is the real Board 1 width 960',P.B1_VW===960);
 const s=freshSim(),b=s.b1,LV=P.B1_LEVELS[0];
 ck('opening camera at level start (booth view)',P.b1CamX(b,LV)===0);
 b.x=0.5;ck('camera centres on the Runner mid-level',
   Math.abs(P.b1CamX(b,LV)-(0.5*4140-480))<1);
 b.x=1;ck('camera clamps at the far end (elevator view)',
   P.b1CamX(b,LV)===4140-960);
 b.phase='ride';ck('camera rides to the elevator',P.b1CamX(b,LV)===4140-960);
 const v=P.b1View(freshSim());
 ck('b1View exposes camX + viewW',v.viewW===960&&v.camX===0);
 const L4=P.B1_LEVELS[3];const s4=freshSim();s4.b1.floor=4;s4.b1.x=1;
 ck('L4 camera clamps to its own world',P.b1CamX(s4.b1,L4)===3900-960);}

/* 2. real level data: escape booth + hide doors + prop kinds */
for(let f=1;f<=4;f++){
  const lv=fs.readFileSync(path.join(__dirname,'../levels/level'+f+'.js'),'utf8');
  const B=P.B1_LEVELS[f-1];
  const esc=lv.match(/escapeX:(\d+)/);
  if(esc)ck('L'+f+' escapeX matches level file',B.escapeX===+esc[1]);
  const hides=[...lv.match(/hides:\[(.*?)\]/)[1].matchAll(/x:(\d+)/g)].map(m=>+m[1]);
  ck('L'+f+' hide doors match level file',JSON.stringify(B.hides)===JSON.stringify(hides));
  const kinds=[...lv.matchAll(/kind:'(\w+)'/g)].map(m=>m[1]);
  const simKinds=B.spots.map(sp=>sp[1]);
  ck('L'+f+' spot kinds match level file',JSON.stringify(simKinds)===JSON.stringify(kinds));}

/* 3. draw: camera transform + real L1 layout pieces */
{const draw=src.slice(src.indexOf('function drawScreen1'),src.indexOf('function drawCodeVision'));
 ck('draw uses the camera transform',/var u=h\*\(1\/420\)/.test(draw)&&/b1CamX\(b,LV\)/.test(draw)&&/function SX\(wx\)/.test(draw));
 ck('no whole-level squeeze left',!/x\+w\*\(sp2\[0\]\/LV\.world\)/.test(draw)&&!/x\+w\*b\.x/.test(draw));
 ck('glass escape booth drawn at escapeX',/booth\(LV\.escapeX,'ESCAPE'/.test(draw));
 ck('Lobby phone booth drawn on L4',/booth\(LV\.phoneX,'PHONE'/.test(draw));
 ck('city panes at the real 380 rhythm with skyline',/wstep=atr\?460:380/.test(draw)&&/code skyline inside the pane/.test(draw));
 ck('atrium columns on L4',/marble columns/.test(draw));
 ck('elevator drawn at real x, floors 1-3 only',/if\(b\.floor<4\)\{var ex=SX\(LV\.elevatorX\)/.test(draw));
 ck('hide doors drawn from real hide spots',/\(LV\.hides\|\|\[\]\)\.forEach/.test(draw));
 ck('distinct prop shapes per kind',
   ['desk','copier','cabinet','safe','plant','server','locker'].every(k=>draw.includes("kind==='"+k+"'")));
 ck('terminals drawn as post + screen',/terminals: post \+ screen/.test(draw)||/terminals drawn as post/.test(draw)||draw.includes('post + screen'));
 ck('cast still at real proportions',/B1_GROUND/.test(draw)&&/B1_RUNNER_H/.test(draw));
 ck('fault spots use the same camera transform + edge clamp',
   /function b1FaultSpots[\s\S]{0,700}b1CamX\(b,LV\)/.test(src)&&
   /function b1FaultSpots[\s\S]{0,900}Math\.max\(q\[0\]\+18/.test(src));}

/* 4. Board 7 CODE VIEW: canvas taps pick only, no hidden triggers.
   v404 (D.L.: "issue with clicking the phone when ringing"): the
   PHONE half of this rule was superseded — the ringing phone is
   drawn flashing ON TOP of the rain with a TAP PHONE chip, so it
   is an announced target and its tap answers in both views. The
   FAULT half below still holds exactly as v394 built it. */
{ck('v404: phone tap no longer gated by code view',
   !src.includes('if(ringI>=0&&!state.codeVision){')&&src.includes('if(ringI>=0){'));
 ck('fault repairs blocked under code rain',src.includes('if(fq&&!state.codeVision){var fspots=b1FaultSpots(fq);'));
 ck('player told fault tags hide in code view',
   src.includes('CODE VIEW is on - the rain hides the fault tags'));
 ck('rule documented at the handler',src.includes('"code view was clickable"'));}

/* 5. Real Board 1 HUD cluster (CSS) */
{ck('CODE meter stays display-only',/#codeWrap[^{]*\{[^}]*pointer-events:none/.test(css));
 ck('meter documented display-only, toggle is #tC / C / V only',
   css.includes('"code view was clickable"')&&css.includes('#tC'));
 ck('HOW TO PLAY pill moved top-right, out of the CODE cluster',
   /#howtoBtn\{position:absolute;top:54px;left:auto;right:/.test(css));
 ck('illusion pill moved the same way',
   /\.b2i-howtoBtn\{position:absolute;top:54px;left:auto;right:/.test(css2));
 ck('Operator HUD keeps a clear gap from the CODE bar (left:112px)',
   css.includes('left:112px;width:min(272px,44vw)'));}

/* 6. v393 preserved: locked-chip buy path intact */
{ck('v393 shared buy path intact',src.includes('function buyNextMonitor(fromChip)')&&
   src.includes('lockedChipHit(px,py,state.monitors)'));
 const s=freshSim();s.data=4400;s.monitors=1;
 ck('v393 Hotel regression still holds',P.buyMonitor(s)===true&&s.data===4250);}

console.log(fails?('\n'+fails+' FAILURES'):'\nALL PASS');
process.exit(fails?1:0);
