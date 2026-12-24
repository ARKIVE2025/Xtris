"use strict";
/* v345 Wire Fu animation fix (D.L. video Dec 24): fluid flip/
   hang/dive/land motion both Runners, baton removed for good,
   concise prompts, arena only, movement/locks untouched. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
const T=(n,c)=>c?pass++:fail.push(n);
let sel='runnerM';global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>sel};
const F=require(path.join(R,'js/dev-fight.js'));
function setup(runner,ex,px,face){
  sel=runner||'runnerM';
  const S=F.create({auto:false});S.enemies=[S.enemies[0]];
  S.attackGap=99;const p=S.player,e=S.enemies[0];
  Object.assign(p,{x:px==null?640:px,y:438,face:face||1});
  Object.assign(e,{x:ex==null?820:ex,y:438,mode:'chase',hp:200,
    maxHp:200,structure:0,cooldown:99,face:-1});
  return{S,p,e};}
function run(S,sec){for(let t=0;t<sec;t+=1/60)F.step(S,1/60,{});}

for(const runner of ['runnerM','runnerF']){
  let{S,p,e}=setup(runner);
  T(runner+' no baton props spawn',S.props.length===0&&!p.weapon);
  T(runner+' ready prompt short',F.wirePrompt(S)==='WIRE FU READY');
  F.action(S,'wirefu');
  T(runner+' vault no banner stack',S.banner===''&&p.wirePhase==='vault');
  /* flip spin progresses, crossfades launch->hang */
  p.wireT=.05;const a1=F.wireAnim(S,p);
  p.wireT=.18;const a2=F.wireAnim(S,p);
  p.wireT=.29;const a3=F.wireAnim(S,p);
  T(runner+' flip spins + blends',a2.rot>a1.rot+1&&a3.rot>a2.rot&&
    a1.blend==='launch'&&a3.blend==='hang'&&a2.ghost>0);
  run(S,.6);
  T(runner+' hang reached',p.wirePhase==='hang'&&p.z>80);
  T(runner+' hang prompt concise',
    F.wirePrompt(S)==='◀▶ SELECT · KICK = DIVE');
  /* hang sway/bob actually move over time (not static) */
  const rots=[],bobs=[];
  for(let t=0;t<1;t+=.1){p.wireT=t;const a=F.wireAnim(S,p);
    rots.push(a.rot);bobs.push(a.bob);}
  T(runner+' hang sways + bobs',
    Math.max(...rots)-Math.min(...rots)>.15&&
    Math.max(...bobs)-Math.min(...bobs)>6);
  p.wireT=.05;T(runner+' hang entry crossfade',
    F.wireAnim(S,p).blend==='flip');
  p.wireT=1.1;T(runner+' anti-air prompt short',
    /ANTI-AIR — KICK NOW/.test(F.wirePrompt(S)));
  p.wireT=.5;const hp0=e.hp;F.action(S,'kick');
  T(runner+' dive starts, timer reset',
    p.wirePhase==='dive'&&p.wireDiveT===0);
  p.wireDiveT=.05;const d1=F.wireAnim(S,p);
  p.wireDiveT=.34;const d2=F.wireAnim(S,p);
  T(runner+' dive spin->extend + stretch + ghost',
    d1.blend==='hang'&&Math.abs(d2.rot-d1.rot)>.5&&d2.scaleX>1.05&&d2.ghost===3);
  run(S,1);
  T(runner+' dive hits + lands',e.hp<hp0&&p.mode==='free'&&!p.wireFu);
  /* landing squash */
  p.wireLandT=.32;const l1=F.wireAnim(S,p);
  p.wireLandT=.02;const l2=F.wireAnim(S,p);
  T(runner+' landing squash recovers',
    l1.scaleY<.92&&l1.scaleX>1.05&&l2.scaleY>l1.scaleY);
  T(runner+' recharge prompt short',
    /^RECHARGE [\d.]+s$/.test(F.wirePrompt(S)));
}
/* baton cannot come back through any verb */
{let{S,p,e}=setup();const px=p.x;
 F.action(S,'grab');run(S,.2);
 T('grab near old baton spot picks nothing',!p.weapon&&S.props.length===0);
 const df=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');
 T('no BATON text anywhere',!/BATON/.test(df));
 T('context button burst only',df.includes(
   "U.contextBtn.textContent='BURST! ('+Math.floor(p.focus)+')'"));
 T('pickup/throw inert',df.includes(
   'function pickupWeapon(S){return false;}')&&
   df.includes('function throwWeapon(S){return false;}'));}
/* punch still does not dive; kick does */
{let{S,p}=setup();F.action(S,'wirefu');run(S,.6);
 F.action(S,'punch');
 T('punch no dive, short banner',p.wirePhase==='hang'&&
   S.banner==='KICK = DIVE');
 F.action(S,'kick');T('kick dives',p.wirePhase==='dive');}
/* wall rebound anim + kick out */
{let{S,p}=setup('runnerM',700,1120,1);F.action(S,'wirefu');run(S,.25);
 T('rebound reached',p.wirePhase==='rebound');
 p.wireT=.05;const r1=F.wireAnim(S,p);p.wireT=.38;
 const r2=F.wireAnim(S,p);
 T('rebound push-off motion',r1.blend==='flip'&&Math.abs(r2.rot-r1.rot)>.4);
 F.action(S,'kick');run(S,1.2);
 T('rebound dive lands free',p.mode==='free');}
/* Boards 4/5 refuse, anim inert there */
{const S=F.create({board4:true});
 T('board4 refuses',F.action(S,'wirefu')===false);
 const a=F.wireAnim(S,S.player);
 T('board4 anim inert',a.rot===0&&a.ghost===0&&!a.blend);}
/* draw wiring: crossfade, ghosts, centre rotation, reduced */
const df=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');
T('draw uses wireAnim + ghosts + blend',
  df.includes('wa=U.reduced?')&&df.includes('drawWire(wa.blend')&&
  df.includes('wa.ghost'));
T('hint hides on wire use',df.includes(
  "if(U.hint&&p.wireFu)U.hint.classList.add('hidden')"));
T('arena banner smaller',df.includes('S.arenaCombat?32:46'));
T('version v345',fs.readFileSync(path.join(R,'js/version.js'),
  'utf8').includes("'v345'"));
T('dev-fight queries v345',
  fs.readFileSync(path.join(R,'js/main.js'),'utf8')
    .includes('dev-fight.js?v=345')&&
  fs.readFileSync(path.join(R,'js/devtools.js'),'utf8')
    .includes('dev-fight.js?v=345'));
console.log('v345-wire-fu-anim '+pass+'/'+(pass+fail.length),fail);
if(fail.length)process.exit(1);
