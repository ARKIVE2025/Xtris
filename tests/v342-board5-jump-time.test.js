"use strict";
/* v342 Board 5 jump time: denser frozen code rain during gap
   jumps, slow time edge-to-edge, camera zoom ONLY 3rd jump.
   Landing math unchanged in sim time; movement/locks untouched. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
const T=(n,c)=>c?pass++:fail.push(n);
global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>'runnerM'};
const F=require(path.join(R,'js/dev-fight.js'));
const src=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');

function jumpState(roofWave,opts){
  const S=F.create(Object.assign({rooftop:true,roofWave:roofWave,
    runPhase:true},opts||{}));
  const seg=roofWave-1,edge=F.ROOF.starts[seg]+F.ROOF.roofW;
  S.player.x=edge;S.player.mode='air';S.player.z=1;
  S.player.vx=F.ROOF.runMax;S.player.vz=F.ROOF.jumpVel;
  S.enemies=[];return S;}
/* jump numbering + zoom only on 3rd */
for(let w=1;w<=5;w++){
  const fx=F.roofJumpFx(jumpState(w));
  T('jump '+w+' counted',fx.active&&fx.jumpNo===w);
  T('jump '+w+' slow edge-to-edge',
    fx.slowActive&&fx.timeScale===F.JUMP_FX.slow);
  T('jump '+w+(w===3?' zooms':' no zoom'),
    fx.zoom===(w===3?F.JUMP_FX.zoom:1));
  T('jump '+w+' rain boosted',fx.rainBoost===1);}
/* not airborne / not run phase / reduced motion */
{const S=jumpState(3);S.player.mode='free';
 T('grounded no slow/zoom',F.roofJumpFx(S).timeScale===1&&
   F.roofJumpFx(S).zoom===1);
 S.player.mode='air';S.roof.phase='fight';
 T('fight air no slow/zoom',F.roofJumpFx(S).active===false);
 const R3=jumpState(3,{reduced:true});
 T('reduced motion no slow/zoom/boost',
   F.roofJumpFx(R3).timeScale===1&&F.roofJumpFx(R3).zoom===1&&
   F.roofJumpFx(R3).rainBoost===0);
 T('null safe',F.roofJumpFx(null).timeScale===1);}
/* rain density much more noticeable, still capped */
T('jump drops >2x normal cap',
  F.JUMP_FX.jumpDrops>=2*F.RAIN_FX.maxDrops);
T('jump glyph layer capped',F.JUMP_FX.jumpGlyphs<=96);
T('edge code denser in jump',
  F.edgeCode(1700,320,452,3.5,-1,0,34).length===34&&
  F.edgeCode(1700,320,452,3.5,-1,0).length===16);
T('glyph rain wired in drawRain',
  /frozen code glyphs hang in the jump air/.test(src));
T('zoom eased + restored in loop',
  /U\.jumpZoom/.test(src)&&/jzT=U\.reduced\?1:jfx\.zoom/.test(src));
/* slow time: same trajectory, longer real airtime, lands fair */
function fly(roofWave){
  const S=jumpState(roofWave);let frames=0;
  while(S.player.mode==='air'&&frames<600){
    F.step(S,1/60,{mx:1});frames++;}
  return {S:S,frames:frames};}
for(const w of [1,2,3]){
  const r=fly(w);
  T('jump '+w+' lands next roof',r.S.roof.seg===w&&
    r.S.roof.phase==='fight');
  T('jump '+w+' no ledge retry',r.S.roof.attempts===1);
  T('jump '+w+' slowed airtime >1.6s real',r.frames>96);
  T('jump '+w+' zoom off after landing',
    F.roofJumpFx(r.S).zoom===1&&F.roofJumpFx(r.S).timeScale===1);}
/* displacement in 0.5 real seconds is slow-scaled */
{const S=jumpState(1);const x0=S.player.x;
 for(let i=0;i<30;i++)F.step(S,1/60,{});
 const dx=S.player.x-x0;
 T('slow displacement ~0.4x',dx>55&&dx<85);}
/* physics constants + version wiring */
T('jump physics unchanged',F.ROOF.jumpVel===875&&
  JSON.stringify(F.ROOF.gaps)==='[180,220,260,300,340]'&&
  F.ROOF.gravity===1750&&F.ROOF.runMax===340);
T('version v342 single source',
  /XTRIX_VERSION='v342'/.test(
    fs.readFileSync(path.join(R,'js/version.js'),'utf8')));
T('dev-fight queries v342',
  /dev-fight\.js\?v=342/.test(
    fs.readFileSync(path.join(R,'js/main.js'),'utf8'))&&
  /dev-fight\.js\?v=342/.test(
    fs.readFileSync(path.join(R,'js/devtools.js'),'utf8')));

console.log(pass+' passed'+(fail.length?', FAIL: '+fail.join(' | '):''));
process.exit(fail.length?1:0);
