"use strict";
/* v340 Board 5 rain: rain freezes mid-air at FLOW/time moments,
   rooftop edges dissolve into code at gap caps. Viewing only;
   gameplay/jump/movement/locks untouched, Luna backend lane
   untouched. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
const T=(n,c)=>c?pass++:fail.push(n);
global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>'runnerM'};
const F=require(path.join(R,'js/dev-fight.js'));
const src=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');

function roofState(){const S=F.create({rooftop:true,roofWave:1});
  S.attackGap=99;return S;}
{const S=roofState();
 T('rooftop state',S.rooftop===true&&S.roof.phase==='fight');
 T('rain falls in normal fight',F.rainFreezeTarget(S)===0);
 S.hitstopT=.05;T('freeze on impact hitstop',F.rainFreezeTarget(S)===1);
 S.hitstopT=0;S.player.mode='armCatch';S.player.armCatchT=.3;
 T('freeze on arm-catch',F.rainFreezeTarget(S)===1);
 S.player.mode='takedown';S.player.armCatchT=0;
 T('freeze on takedown',F.rainFreezeTarget(S)===1);
 S.player.mode='free';S.player.flowPose='parry';S.player.flowPoseT=.3;
 T('near-freeze on FLOW parry',F.rainFreezeTarget(S)===.85);
 S.player.flowPoseT=0;S.roof.phase='run';S.player.mode='air';
 T('freeze airborne over gap',F.rainFreezeTarget(S)===1);
 S.player.mode='free';
 T('rain resumes running on deck',F.rainFreezeTarget(S)===0);}
{const S=F.create({auto:false});S.hitstopT=.05;
 T('no rain freeze off Board 5',F.rainFreezeTarget(S)===0);
 T('null state safe',F.rainFreezeTarget(null)===0);}
/* freeze easing: phase stops while frozen, resumes after */
{let st={phase:0,freeze:0};
 for(let i=0;i<60;i++)F.rainStep(st,1/60,0);
 const p1=st.phase;T('phase advances falling',p1>.9&&st.freeze===0);
 for(let i=0;i<30;i++)F.rainStep(st,1/60,1);
 T('freeze eases to full',st.freeze===1);
 const p2=st.phase;
 for(let i=0;i<60;i++)F.rainStep(st,1/60,1);
 T('phase held frozen mid-air',Math.abs(st.phase-p2)<1e-9);
 for(let i=0;i<120;i++)F.rainStep(st,1/60,0);
 T('freeze releases, rain resumes',st.freeze===0&&st.phase>p2+.5);
 T('dt clamped',F.rainStep({phase:0,freeze:0},5,0).phase<=.05);}
/* edge code: deterministic, bounded, drifts into gap */
{const a=F.edgeCode(1700,320,452,3.5,-1,0);
 const b=F.edgeCode(1700,320,452,3.5,-1,0);
 T('edge glyphs deterministic',JSON.stringify(a)===JSON.stringify(b));
 T('glyph count capped phone-cheap',a.length===16);
 T('takeoff glyphs drift into gap (right)',
   a.every(g=>g.x>=1700-2&&g.x<1700+60));
 const c=F.edgeCode(1880,320,452,3.5,1,1);
 T('landing glyphs drift into gap (left)',
   c.every(g=>g.x<=1880+2&&g.x>1880-60));
 T('glyphs rise above deck, fade bounded',
   a.every(g=>g.y<=452&&g.y>320-100&&g.a>=0&&g.a<=.55));
 T('glyphs from code set',
   a.every(g=>F.RAIN_FX.glyphs.includes(g.ch)));}
/* wiring + scope guards */
T('rain drawn rooftop only, reduced-motion off',
  /if\(S\.rooftop&&!U\.reduced\)drawRain\(g,U\)/.test(src));
T('edge code at gap caps, reduced-motion off',
  /edges dissolve into code at the gap caps/.test(src)&&
  /edgeCode\(ed\[0\]/.test(src));
T('drop cap phone performance',F.RAIN_FX.maxDrops<=110);
T('jump physics unchanged',F.ROOF.jumpVel===875&&
  JSON.stringify(F.ROOF.gaps)==='[180,220,260,300,340]'&&
  F.ROOF.runMax===340&&F.ROOF.gravity===1750);
{const S=roofState();S.roof.phase='run';S.enemies=[];
 const x0=S.player.x;
 for(let i=0;i<60;i++)F.step(S,1/60,{mx:1});
 T('run gameplay still moves',S.player.x>x0+100);}
T('version v340 single source',
  /XTRIX_VERSION='v340'/.test(fs.readFileSync(path.join(R,'js/version.js'),'utf8')));
T('dev-fight queries v340',
  /dev-fight\.js\?v=340/.test(fs.readFileSync(path.join(R,'js/main.js'),'utf8'))&&
  /dev-fight\.js\?v=340/.test(fs.readFileSync(path.join(R,'js/devtools.js'),'utf8')));

console.log(pass+' passed'+(fail.length?', FAIL: '+fail.join(' | '):''));
process.exit(fail.length?1:0);
