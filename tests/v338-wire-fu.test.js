"use strict";
/* v338 Wire Fu clarity pass: live step prompts, KICK-only dive,
   facing-first default target, honest no-target, close-range
   dive without overshoot, charge/anti-air readability.
   Arena only; Boards 4/5 refuse; movement/locks untouched. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
const T=(n,c)=>c?pass++:fail.push(n);
let sel='runnerM';global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>sel};
const F=require(path.join(R,'js/dev-fight.js'));
function setup(runner,ex,ey,px,face){
  sel=runner||'runnerM';
  const S=F.create({auto:false});S.enemies=[S.enemies[0]];
  S.attackGap=99;const p=S.player,e=S.enemies[0];
  Object.assign(p,{x:px==null?640:px,y:438,face:face||1});
  Object.assign(e,{x:ex==null?820:ex,y:ey==null?438:ey,
    mode:'chase',hp:200,maxHp:200,structure:0,cooldown:99,face:-1});
  return{S,p,e};}
function run(S,sec,input){for(let t=0;t<sec;t+=1/60)
  F.step(S,1/60,input||{});}

for(const runner of ['runnerM','runnerF']){
  let{S,p,e}=setup(runner);
  T(runner+' ready prompt',/TAP WIRE FU/.test(F.wirePrompt(S)));
  T(runner+' start',F.action(S,'wirefu')===true&&p.wireFu);
  T(runner+' vault prompt',/FLIPPING/.test(F.wirePrompt(S)));
  run(S,.6);
  T(runner+' hang',p.wirePhase==='hang'&&p.z>80);
  T(runner+' hang prompt live dmg',
    /HANGING/.test(F.wirePrompt(S))&&/KICK = DIVE \d+ DMG/
      .test(F.wirePrompt(S)));
  const hp0=e.hp;F.action(S,'kick');run(S,1);
  T(runner+' kick dive hits + lands free',
    e.hp<hp0&&p.mode==='free'&&!p.wireFu);
  T(runner+' meter spent, recharge prompt',
    p.wireStamina<100&&/RECHARGING/.test(F.wirePrompt(S)));
}
/* punch no longer dives undocumented */
{let{S,p,e}=setup();F.action(S,'wirefu');run(S,.6);
 F.action(S,'punch');
 T('punch in hang does not dive',
   p.wirePhase==='hang'&&/KICK = DIVE/.test(S.banner));
 F.action(S,'kick');T('kick then dives',p.wirePhase==='dive');}
/* early kick during vault = instant 18, as prompted */
{let{S,p,e}=setup();F.action(S,'wirefu');run(S,.1);
 F.action(S,'kick');
 T('early kick instant dive',p.wirePhase==='dive'&&
   /18 DMG/.test(S.banner));run(S,1);
 T('early kick connects',e.hp===182);}
/* facing-first default target: man behind + man ahead */
{let{S,p,e}=setup('runnerM',820);
 const behind=Object.assign({},e,{id:999,x:500,y:438});
 S.enemies.push(behind);
 const pv=F.wirePreview(S,1);
 T('default target ahead, not behind',pv.targetId===e.id);
 const pvL=F.wirePreview(S,-1);
 T('flip left targets man behind',pvL.targetId===999);}
/* no target: honest banner + prompt, meter still spent by choice */
{let{S,p,e}=setup('runnerM',1250);e.mode='down';e.t=99;
 F.action(S,'wirefu');
 T('no-target banner honest',/NO TARGET/.test(S.banner)&&
   p.wireTargetId==null);
 run(S,.6);
 T('no-target hang prompt',/NO TARGET/.test(F.wirePrompt(S)));
 F.action(S,'kick');run(S,1.2);
 T('no-target kick lands, no hit',p.mode==='free'&&e.hp===200);}
/* close-range dive: no forced overshoot past the man */
{let{S,p,e}=setup('runnerM',700);e.mode='recover';
 F.action(S,'wirefu');run(S,.6);
 const dx=e.x-p.x;F.action(S,'kick');
 T('close dive speed scaled to distance',
   Math.abs(p.vx)<=Math.max(120,Math.abs(dx)/.32+1));
 run(S,1);T('close dive connects',e.hp<200);}
/* select cycle + stick latch still work */
{let{S,p,e}=setup('runnerM',820);
 const e2=Object.assign({},e,{id:998,x:950,y:470});
 S.enemies.push(e2);F.action(S,'wirefu');run(S,.6);
 const first=p.wireTargetId;
 F.action(S,'wireSelect',{dir:1});
 T('cycle selects other man',p.wireTargetId!==first&&
   p.wireTargetId!=null);
 F.action(S,'wirefu');
 T('wire button in hang cycles target',p.wirePhase==='hang');}
/* wall rebound prompt + kick out of it */
{let{S,p,e}=setup('runnerM',700,438,1120,1);
 F.action(S,'wirefu');run(S,.25);
 T('wall rebound reached',p.wirePhase==='rebound'&&
   /WALL REBOUND/.test(F.wirePrompt(S)));
 F.action(S,'kick');T('kick dives from rebound',
   p.wirePhase==='dive');run(S,1.2);
 T('rebound dive lands free',p.mode==='free');}
/* anti-air: prompt warns, overstay punished */
{let{S,p,e}=setup();F.action(S,'wirefu');run(S,.3);
 e.mode='down';e.t=99;run(S,1.05);
 T('anti-air prompt at 1s',/ANTI-AIR/.test(F.wirePrompt(S))||
   /ANTI-AIR/.test(S.banner));
 run(S,1.2);
 T('overstay hit out or landed',!p.wireFu);}
/* recharge ~6s grounded, ready again */
{let{S,p,e}=setup();F.action(S,'wirefu');run(S,.6);
 F.action(S,'kick');run(S,1);
 const left=F.wireRechargeLeft(p);
 T('recharge left sane',left>3&&left<6.5);
 run(S,7);
 T('meter full again',p.wireStamina>=100&&
   /READY/.test(F.wirePrompt(S)));}
/* Boards 4/5 refuse */
{const S=F.create({board4:true});
 T('board4 refuses wire fu',!!S&&
   F.action(S,'wirefu')===false&&/ARENA TEST ONLY/.test(S.banner));}
const df=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');
T('kick dive label + ready pulse wired',
  df.includes("'KICK — DIVE '+chNow.dmg")&&
  df.includes('U.kickBtn=kickBtn'));
T('target-next label',df.includes("'TARGET \\u25b8 NEXT'"));
T('charge bar anti-air ticks',df.includes('ANTI-AIR')&&
  df.includes('WIRE_FU.antiAirAt/WIRE_FU.hang'));
T('kick fires on press in wire',df.includes(
  "name==='kick'&&U.S.player.wireFu"));
T('version v338',fs.readFileSync(path.join(R,'js/version.js'),
  'utf8').includes("'v338'"));
T('dev-fight queries v338',
  fs.readFileSync(path.join(R,'js/main.js'),'utf8')
    .includes('dev-fight.js?v=338')&&
  fs.readFileSync(path.join(R,'js/devtools.js'),'utf8')
    .includes('dev-fight.js?v=338'));
console.log('v338-wire-fu '+pass+'/'+(pass+fail.length),fail);
if(fail.length)process.exit(1);
