/* v434 Board 6 fight fixes (Luna, D.L. "Fix" on the v433
   re-review, 2026-12-29): the three confirmed gaps —
   (1) anti-stunlock poise, (2) combo step-in, (3) real
   Runner fight poses instead of run-cycle frames.
   Trace rates are NOT retuned here (Cliff's economy; the
   measured data + question went to BRUNO_GROQ_NOTES). */
'use strict';
const fs=require('fs'),path=require('path');
const L=require('../js/board6.js');
let pass=0,fail=0;
function ok(c,m){if(c){pass++;}else{fail++;console.log('FAIL',m);}}
const src=fs.readFileSync(path.join(__dirname,'..','js','board6.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'..','js','version.js'),'utf8');
ok(ver.includes("'v434'"),'version v434');
ok(idx.includes('js/board6.js?v=434'),'index board6 v434');

/* step loop replicated from board6.js step() (same as the
   v433 review harness): hitstop, buffer, attackT decay,
   movement lock, stepTrace, stepFoes */
const DT=1/60;let seq=0;
function foe(x,y){return{x:x,y:y,hp:60,maxHp:60,structure:0,state:'idle',
  t:0,face:-1,faceY:0,down:false,windup:0,cool:0,flash:0,kind:'enforcer',
  variant:'enforcer',tell:null,enterT:0,downT:0,slot:(seq++)%4,poiseUntil:0};}
function fresh(artsOn){
  const S=L.newState('runnerM',{arts:{on:artsOn,owned:artsOn,selected:artsOn}});
  S.firstWaveDone=true;S.nextWaveAt=1e9;S.entryQueue=0;return S;}
function step(S,move){
  let dt=DT;
  if(S.hitstop>0){S.hitstop-=dt;dt*=0.25;}
  S.time+=dt;const p=S.player;
  if(S.buffer){S.buffer.t-=dt;
    if(S.buffer.t<=0)S.buffer=null;
    else if(p.attackT<=0.12&&!S.hack&&!S.over){
      const b=S.buffer;S.buffer=null;
      if(b.kind==='tap')L.playerTap(S,b.move);
      else if(b.kind==='kick')L.playerKick(S,b.move);
      else L.playerGrab(S,b.move);}}
  p.attackT=Math.max(0,p.attackT-dt);
  p.comboT-=dt;if(p.comboT<=0)p.combo=0;
  p.catchT=Math.max(0,p.catchT-dt);
  p.flash=Math.max(0,p.flash-dt);p.moving=false;
  if(move&&p.attackT<=0.05&&!S.over){
    const m=Math.hypot(move.x,move.y)||1,sp=3.4;
    const t1={x:p.x+move.x/m*sp*dt,y:p.y};L.collide(t1,0.3);p.x=t1.x;
    const t2={x:p.x,y:p.y+move.y/m*sp*dt};L.collide(t2,0.3);p.y=t2.y;
    p.face=move.x/m;p.faceY=move.y/m;p.moving=true;}
  p.hidden=L.inHideSpot(p)&&!p.moving&&!S.hack;
  L.stepTrace(S,dt,!p.moving&&p.attackT<=0);
  L.stepFoes(S,dt);}

/* ---- 1. anti-stunlock: a tap-spammer gets hit back ---- */
function mash(artsOn,pressEvery,seconds){
  const S=fresh(artsOn);
  S.foes.push(foe(S.player.x+0.8,S.player.y));
  const p=S.player;let killT=null,struck=false;
  for(let t=0;t<seconds;t+=DT){
    if(Math.round(t/DT)%pressEvery===0)L.playerTap(S,null);
    step(S,null);
    if(p.hp<100)struck=true;
    if(killT===null&&S.foes[0].down)killT=S.time;
    if(S.over)break;}
  return {killT:killT,struck:struck,php:p.hp};}
const mHuman=mash(true,15,20);   /* 1 press / 0.25s */
ok(mHuman.struck,'human-rate TAP mash: enforcer lands a strike back (hp '+mHuman.php+')');
const mFrame=mash(true,1,20);    /* press every frame, buffered */
ok(mFrame.struck,'frame-rate TAP mash: enforcer still lands a strike (hp '+mFrame.php+')');
const mOff=mash(false,1,20);     /* Arts OFF, base moves */
ok(mOff.struck,'Arts OFF mash: enforcer lands a strike (hp '+mOff.php+')');
ok(mHuman.killT!==null,'a spammer still wins eventually (kill at '+mHuman.killT+')');
/* poise unit checks: second light hit inside the window does
   not re-stun; a mid-windup foe cannot be stunned out of it */
{
  const S=fresh(true);const f=foe(S.player.x+0.9,S.player.y);S.foes.push(f);
  L.hitFoe(S,f,8,14,false,false);
  ok(f.state==='hurt'&&Math.abs(f.t-0.4)<1e-9,'first light hit stuns 0.4s');
  const t1=f.t;S.time+=0.1;
  L.hitFoe(S,f,8,14,false,false);
  ok(f.state==='hurt'&&f.t===t1,'poise: light hit inside window does not re-stun');
  f.state='windup';f.windup=0.3;S.time+=1;  /* poise expired */
  L.hitFoe(S,f,8,14,false,false);
  ok(f.state==='windup'&&f.windup===0.3,'committed windup: light hit cannot stun out of the swing');
  L.hitFoe(S,f,11,18,false,true);
  ok(f.state==='windup','committed windup: even a heavy hit does not reset a started swing');
  f.state='idle';f.windup=0;S.time+=1;
  L.hitFoe(S,f,11,18,false,true);
  ok(f.state==='hurt'&&Math.abs(f.t-0.5)<1e-9,'heavy hit stuns 0.5s when foe is not winding up');
}

/* ---- 2. combo step-in: full combos land from mid-range ---- */
function comboFrom(d0,moves){
  const S=fresh(true);const f=foe(S.player.x+d0,S.player.y);S.foes.push(f);
  let landed=0;
  moves.forEach(function(mv){
    const hpBefore=f.hp;
    if(mv==='tap')L.playerTap(S,null);else L.playerKick(S,null);
    if(f.hp<hpBefore)landed++;
    for(let t=0;t<0.35;t+=DT)step(S,null);});
  return landed;}
ok(comboFrom(1.2,['tap','tap','tap'])===3,'TAP TAP TAP lands 3/3 from 1.2 tiles');
ok(comboFrom(1.5,['tap','tap','tap'])===3,'TAP TAP TAP lands 3/3 from 1.5 tiles');
ok(comboFrom(1.5,['tap','tap','kick'])===3,'TAP TAP KICK lands 3/3 from 1.5 tiles');
ok(comboFrom(0.9,['tap','tap','tap'])===3,'TAP TAP TAP lands 3/3 from 0.9 tiles');

/* ---- 3. poses: animState carries the move; runnerPose uses
   the real fight packs, run cycle is fallback only ---- */
{
  const S=fresh(true);
  L.playerTap(S,null);
  let a=L.animState(S);
  ok(a.kind==='fight'&&a.attackKind==='tap1','TAP animState carries attackKind tap1');
  S.player.attackT=0;L.playerTap(S,null);
  a=L.animState(S);
  ok(a.kind==='fight'&&a.attackKind==='tap1','combo state resets cleanly');
  S.player.attackT=0;S.player.combo=2;S.player.comboT=1;
  L.playerKick(S,null);
  a=L.animState(S);
  ok(a.kind==='fight'&&a.attackKind==='finisher','TAP TAP KICK animState = finisher');
  S.player.attackT=0;S.player.flash=0.25;
  ok(L.animState(S).kind==='hurt','hurt state exists (flash from a landed hit)');
  S.player.flash=0;S.over=true;
  ok(L.animState(S).kind==='down','down state exists when run is over');
  S.over=false;S.player.blocking=true;S.player.catchT=0.5;
  ok(L.animState(S).kind==='parry','parry state while holding a catch');
}
ok(src.includes("root.XtrixFightArt&&XtrixFightArt[id]"),'runnerPose reads XtrixFightArt for the Runner');
ok(src.includes("'punch1'")&&src.includes("'punch3'")&&src.includes("'takedown'"),
  'fight pose map covers punch1..3 / takedown');
ok(src.indexOf("fight[pn]")>0&&
   src.indexOf("fight[pn]")<src.indexOf("motion.run[anim.index%motion.run.length];"),
  'fight pack is tried BEFORE the run-cycle fallback');
ok(src.includes('flow.takedown')&&src.includes('flow.parry'),
  'takedown + parry come from XtrixFlowArt');
ok(src.includes('fight.hurt')&&src.includes('fight.down'),
  'hurt + down poses wired from XtrixFightArt');

/* Trace NOT retuned (Cliff's economy): +2 per landed hit */
{
  const S=fresh(true);const f=foe(S.player.x+0.9,S.player.y);S.foes.push(f);
  const t0=S.trace;L.hitFoe(S,f,8,14,false,false);
  ok(S.trace===t0+2,'Trace still +2 per landed hit (unchanged, Cliff question in notes)');
}

/* Lock #7 untouched: Board 6 still builds its controls from
   the shared fight-controls system, no private diamond */
ok(src.includes('XtrixFightControls.build'),'shared fight controls still used (Lock #7)');

console.log('v434-board6-fight-fixes '+pass+'/'+(pass+fail)+' PASS');
process.exit(fail?1:0);
