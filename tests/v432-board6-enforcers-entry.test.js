/* v432 Board 6 (D.L. Dec 28 screenshot): enforcers only, no
   NPCs, no cone placeholders, enforcers enter after a set
   time through doors, real fight sprites, other-board fight
   mechanics (buffered combo, landed-only combo, tells,
   separation), short prompt, labeled TRACE, visible joystick. */
'use strict';
const fs=require('fs'),path=require('path');
const L=require('../js/board6.js');
let pass=0,fail=0;
function ok(c,m){if(c){pass++;}else{fail++;console.log('FAIL',m);}}
const src=fs.readFileSync(path.join(__dirname,'..','js','board6.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'..','css','main.css'),'utf8');

/* enforcers only: no NPCs at start or ever */
let S=L.newState('runnerM');
ok(S.npcs.length===0,'no NPC workers in room');
ok(L.spawnNpcs().length===0,'spawnNpcs empty');
ok(!/drawNpc\(c/.test(src),'no NPC drawing');
ok(!/moveTo\(fq\.x-fh/.test(src),'no cone placeholder body');

/* none at start; enter after set time through a door */
ok(S.foes.length===0,'no enforcers standing in room at start');
for(let t=0;t<L.ENFORCER_FIRST_AT-0.1;t+=0.1){S.time+=0.1;L.stepFoes(S,0.1);}
ok(S.foes.length===0,'still none before entry time');
S.time+=0.2;L.stepFoes(S,0.1);
ok(S.foes.length>=1,'first enforcer enters at set time');
ok(S.foes[0].state==='enter','enters through door (enter state)');
const door=L.ENTRY_DOORS.some(d=>Math.hypot(S.foes[0].x-d.x,S.foes[0].y-d.y)<0.6);
ok(door,'entry point is a door');
for(let t=0;t<8;t+=0.1){S.time+=0.1;L.stepFoes(S,0.1);}
ok(S.foes.filter(f=>f.kind==='enforcer').length===2,'first wave = 2');
ok(S.foes.every(f=>f.state!=='enter'),'both finished entering');

/* real sprites wired */
ok(src.includes("js/fight-art.js?v=316"),'lazy-loads fight-art like Board 4');
ok(src.includes("js/flow-art.js?v=295"),'lazy-loads flow-art');
ok(src.includes('XtrixAgentSprites'),'Agent uses real Agent sprites');
ok(src.includes('foePose'),'enforcer pose picker from fight art');
ok(S.foes.some(f=>f.variant==='enforcer'||f.variant==='enforcer2'),
  'enforcer variants assigned');

/* fighting mechanics parity */
let F=L.newState('runnerM');F.firstWaveDone=true;
L.queueEnforcers(F,1,0);F.time=20;L.stepFoes(F,0.1);
for(let t=0;t<3;t+=0.1){F.time+=0.1;L.stepFoes(F,0.1);}
const foe=F.foes[0];foe.x=F.player.x+1;foe.y=F.player.y;foe.cool=9;
F.player.face=1;F.player.faceY=0;
const hp0=foe.hp;
ok(L.playerTap(F,{x:1,y:0})==='tap1'&&foe.hp<hp0,'TAP lands');
ok(F.player.combo===1,'combo counts landed hit');
ok(L.playerTap(F,{x:1,y:0})==='buffered','tap during attack buffers');
F.player.attackT=0.05;
ok(F.buffer&&F.buffer.kind==='tap','buffer held for next strike');
/* whiff does not build combo */
let W=L.newState('runnerM');W.player.face=1;W.player.faceY=0;
L.playerTap(W,{x:1,y:0});
ok(W.player.combo===0,'whiff builds no combo');
/* tells: GRAB unblockable, LOW block no catch, HIGH catch */
function tellHit(tell){
  const T=L.newState('runnerM');T.firstWaveDone=true;
  L.queueEnforcers(T,1,0);T.time=20;L.stepFoes(T,0.1);
  for(let t=0;t<3;t+=0.1){T.time+=0.1;L.stepFoes(T,0.1);}
  const e=T.foes[0];e.x=T.player.x+1;e.y=T.player.y;
  e.state='windup';e.windup=0.01;e.tell=tell;e.cool=9;
  T.player.blocking=true;const hp=T.player.hp;
  L.stepFoes(T,0.05);return {T,hp};}
let g=tellHit('GRAB');
ok(g.T.player.hp<g.hp,'GRAB tell unblockable');
let lo=tellHit('LOW');
ok(lo.T.player.hp===lo.hp&&lo.T.player.catchT===0,'LOW blocked, no catch');
let hi=tellHit('HIGH');
ok(hi.T.player.hp===hi.hp&&hi.T.player.catchT>0,'HIGH blocked = catch window');
/* separation: stacked enforcers split */
let D=L.newState('runnerM');D.firstWaveDone=true;
L.queueEnforcers(D,2,0);D.time=20;
for(let t=0;t<6;t+=0.1){D.time+=0.1;L.stepFoes(D,0.1);}
D.foes[0].x=D.foes[1].x=8;D.foes[0].y=D.foes[1].y=6;
D.foes.forEach(f=>{f.state='idle';f.cool=9;});
L.stepFoes(D,0.1);
ok(Math.hypot(D.foes[0].x-D.foes[1].x,D.foes[0].y-D.foes[1].y)>0.2,
  'enforcers separate, no stacking');
/* down body lingers then fades */
foe.hp=1;L.hitFoe(F,foe,99,0,false);
ok(foe.down&&foe.downT>0,'down enforcer body lingers');

/* text/UI */
const P=L.newState('runnerM');
ok(L.comboPrompt(P).length<44,'short prompt, no packed text bar');
ok(src.includes("'TRACE'"),'TRACE bar labeled');
ok(css.includes('.xtrix-board6 .df-joyzone{display:block!important}'),
  'joystick zone forced visible');
ok(/\.b6-trace-label/.test(css),'TRACE label styled');
ok(fs.readFileSync(path.join(__dirname,'..','js','version.js'),'utf8')
  .includes("'v432'"),'version v432');

console.log(`v432-board6 ${pass}/${pass+fail} PASS`);
process.exit(fail?1:0);
