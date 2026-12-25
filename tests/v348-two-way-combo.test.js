"use strict";
/* v348 Simplified combo fight controls + Two-Way Directional
   Combat (D.L. Dec 24): direction chooses side, TAP TAP TAP /
   TAP TAP KICK finisher, direction+attack routes, readable
   combo prompt, block/counter both directions incl grab
   counter, no hit behind, fewer bigger buttons, remap kept,
   movement untouched. Arena + Board 4 + Board 5, both Runners. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
const T=(n,c)=>c?pass++:fail.push(n);
let sel='runnerM';
global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>sel};
const F=require(path.join(R,'js/dev-fight.js'));
const src=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');
const css=fs.readFileSync(path.join(R,'css/main.css'),'utf8');
const ver=fs.readFileSync(path.join(R,'js/version.js'),'utf8');

function arena(runner){sel=runner;
  const S=F.create({flow:true,runner});S.enemies=S.enemies.slice(0,2);
  const p=S.player;p.x=640;p.y=438;p.face=1;p.hp=100;
  S.enemies.forEach((e,i)=>{e.kind=i?'enforcer2':'enforcer1';
    e.mode='chase';e.y=438;e.z=0;e.hp=200;e.maxHp=200;
    e.cooldown=99;e.structure=0;});
  S.enemies[0].x=560;S.enemies[1].x=720;return S;}
function steps(S,n,input){for(let i=0;i<n;i++)F.step(S,1/60,input||{});}

for(const runner of ['runnerM','runnerF']){
  /* direction chooses side: punch left hits left only */
  {const S=arena(runner),[l,r]=S.enemies;
   F.action(S,'punch',{side:-1});
   T(runner+' aim left turns left',S.player.face===-1);
   steps(S,20);
   T(runner+' left punch hits left',l.hp<200);
   T(runner+' no hit behind (right untouched)',r.hp===200);}
  /* kick right hits right only */
  {const S=arena(runner),[l,r]=S.enemies;S.player.face=-1;
   F.action(S,'kick',{side:1});
   T(runner+' aim right turns right',S.player.face===1);
   steps(S,30);
   T(runner+' right kick hits right',r.hp<200);
   T(runner+' left untouched',l.hp===200);}
  /* no direction: auto-face nearest threat behind */
  {const S=arena(runner),[l,r]=S.enemies;
   l.mode='windup';l.t=9;l.x=545;r.x=700; /* threat left, man right closer */
   F.action(S,'punch',{});
   T(runner+' auto-face threat behind',S.player.face===-1);}
  /* TAP TAP KICK finisher sequence */
  {const S=arena(runner);S.enemies=S.enemies.slice(0,1);
   const e=S.enemies[0];e.x=720;
   F.action(S,'punch',{side:1});steps(S,14);
   F.action(S,'punch',{side:1});steps(S,14);
   const hpBefore=e.hp;
   F.action(S,'kick',{side:1});steps(S,12);
   T(runner+' TAP TAP KICK finisher move',
     S.player.attack&&S.player.attack.knockdown===true&&
     S.player.attack.dmg>=16);
   steps(S,30);
   T(runner+' finisher connects',e.hp<hpBefore);}
  /* combo prompt readable states */
  {const S=arena(runner);
   T(runner+' prompt aim',/AIM \+ TAP TAP TAP/.test(F.comboPrompt(S)));
   S.player.combo=1;S.player.comboT=.5;
   T(runner+' prompt tap2',/TAP ▸ TAP ▸ KICK/.test(F.comboPrompt(S)));
   S.player.combo=2;
   T(runner+' prompt finisher',/KICK = FINISHER/.test(F.comboPrompt(S)));}
  /* block both directions + grab counter from behind */
  {const S=arena(runner),[l]=S.enemies;S.enemies=[l];
   l.x=560;l.face=1;l.mode='attack';l.attackName='punch1';
   l.tell='HIGH';l.didHit=false;l.modeDur=.30;l.t=.20;
   S.player.face=1; /* facing away from attacker */
   steps(S,12,{block:true});
   T(runner+' block behind: no damage',S.player.hp===100);
   T(runner+' block turns to attacker',S.player.face===-1);
   T(runner+' arm-catch from behind',S.player.mode==='armCatch');
   T(runner+' counter prompt',/COUNTER/.test(F.comboPrompt(S)));
   const hp=l.hp;F.action(S,'grab');
   steps(S,20,{});
   T(runner+' grab counter connects',l.hp<hp||l.mode==='thrown'||
     l.mode==='down'||l.mode==='broken');}
  /* grab direction picks side */
  {const S=arena(runner),[l,r]=S.enemies;l.x=580;r.x=700;
   F.action(S,'grab',{side:-1});
   T(runner+' grab left holds left man',
     S.player.mode==='holding'&&S.player.heldId===l.id);}
}

/* Board 4 + Board 5: side aim + finisher + prompt */
for(const opts of [{board4:true,flowLearned:true},
                   {rooftop:true,roofWave:1,flowLearned:true}]){
  sel='runnerF';const S=F.create(opts);const p=S.player;
  S.flow=true;p.face=1;
  S.enemies=S.enemies.slice(0,1);const e=S.enemies[0];
  e.mode='chase';e.x=p.x-80;e.y=p.y;e.hp=200;e.cooldown=99;
  F.action(S,'punch',{side:-1});
  T((opts.board4?'board4':'board5')+' aim left turns',p.face===-1);
  steps(S,20);
  T((opts.board4?'board4':'board5')+' left punch hits',e.hp<200);
  T((opts.board4?'board4':'board5')+' prompt present',
    F.comboPrompt(S).length>0);
}

/* UI: fewer buttons, bigger diamond, remap preserved */
T('tap-to-fight pill removed from shoulders',
  !/\[blockBtn,wireBtn,tapBtn\]/.test(src));
T('combo pill in UI',/df-combo/.test(src)&&/comboPrompt\(S\)/.test(src));
T('diamond bigger 72px',/repeat\(3,72px\)/.test(css));
T('arena diamond 76px',/repeat\(3,76px\)/.test(css));
T('remap diamond attrs kept',/data-fight-diamond/.test(src)&&
  /XtrixFightButtonMap\.apply/.test(src));
T('movement joystick untouched',/df-joyzone/.test(src));
T('version v348',/v348/.test(ver));
T('wire fu arena only kept',/Wire Fu arena only/.test(src));

console.log(pass+' passed'+(fail.length?'\nFAIL: '+fail.join('\nFAIL: '):''));
process.exit(fail.length?1:0);
