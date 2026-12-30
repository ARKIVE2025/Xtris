const assert=require('assert');const B=require('../js/board6.js');let n=0;function ok(c,m){assert(c,m);n++;}
function foe(S,x,y,hp){const f={kind:'enforcer',variant:'enforcer',x,y,hp:hp||100,maxHp:100,structure:0,state:'idle',t:0,face:-1,faceY:0,down:false,windup:0,cool:9,flash:0,poiseUntil:0,slot:0,downT:0};S.foes.push(f);return f;}
// contact SFX player + foe
let S=B.newState('runnerM',{arts:{on:true,owned:true}});S.player.x=7;S.player.y=5;S.player.face=1;S.player.faceY=0;let f=foe(S,7.8,5);
B.playerTap(S,{x:1,y:0});ok(B.drainSfx(S).includes('punchHit'),'tap contact sfx');
S.player.attackT=0;B.playerKick(S,{x:1,y:0});ok(B.drainSfx(S).includes('kickHit'),'kick contact sfx');
// trace cooler: 3 hacks worth channel+station+14 hits from start <75
S=B.newState('runnerM',{arts:{on:true,owned:true}});let tr=S.trace;
for(let i=0;i<3;i++){S.hack={};B.stepTrace(S,2.7,true);S.hack=null;tr+=4;}
tr+=14;ok(tr<75,'trace by station3 '+tr);
let before=S.trace;S.hack={};B.stepTrace(S,1,false);ok(Math.abs((S.trace-before)-2.5)<1e-9,'hack trace 2.5/s');
// anti-mash guard on 4th landed TAP
S=B.newState('runnerM',{arts:{on:true,owned:true}});S.player.x=7;S.player.y=5;f=foe(S,7.8,5,100);
for(let i=0;i<4;i++){S.player.attackT=0;S.player.combo=0;S.time+=0.35;f.state='idle';f.windup=0;B.playerTap(S,{x:1,y:0});}
ok(/GUARDED/.test(S.message),'mash guarded '+S.message);ok(f.state==='windup','guard counter windup');ok(S.player.combo===0,'no combo credit');
// USE/BLOCK priority
S=B.newState('runnerM',{arts:{on:true,owned:true}});const near={kind:'station',item:{}};
ok(B.contextUseVisible(S,near)===true,'USE when clear');
foe(S,S.player.x+1,S.player.y);ok(B.contextUseVisible(S,near)===false,'BLOCK priority in fight');
S.foes=[];S.hack={};ok(B.contextUseVisible(S,near)===false,'BLOCK cancels hack');
// player getup once, then down
S=B.newState('runnerM',{arts:{on:true,owned:true}});S.player.hp=5;B.playerDown(S);
ok(!S.over&&S.player.downT>0,'first down getup pending');
B.stepFoes(S,1.3);ok(S.player.hp===35&&S.player.getupT>0,'got up 35hp');
ok(B.animState(S).kind==='getup','getup anim');
B.stepFoes(S,0.5);B.playerDown(S);ok(S.over,'second down over');
// enforcer broken getup once
S=B.newState('runnerM',{arts:{on:true,owned:true}});S.player.x=7;S.player.y=5;f=foe(S,7.8,5,80);f.structure=99;
B.hitFoe(S,f,8,14,false,false,'tap');ok(f.down&&f.canGetup,'broken down can getup');
B.stepFoes(S,2.3);ok(!f.down&&f.state==='getup'&&f.structure===40,'enforcer got up');
B.stepFoes(S,0.5);ok(f.state==='idle','getup ends idle');
// foe contact sfx on player
S=B.newState('runnerM',{arts:{on:false,owned:false}});f=foe(S,S.player.x+0.8,S.player.y);f.windup=0.01;f.tell='HIGH';f.state='windup';
B.stepFoes(S,0.02);ok(B.drainSfx(S).includes('punchHit'),'foe contact sfx');
console.log('v437 PASS',n);
