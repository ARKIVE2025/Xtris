/* v250 arena-only frame data: table derivation, hit-confirm
   cancels, whiff lag, sim hitstop, jump kick, enemy table,
   dash i-frames/end-lag, advantage; Board 4 numbers unchanged. */
"use strict";
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>'runnerM'};
const F=require(path.join(R,'js/dev-fight.js'));
function run(S,sec,input){let l=sec;while(l>0){const d=Math.min(l,1/60);
  F.step(S,d,input||{});l-=d;}return S;}
function duel(enemy){
  const S=F.create({flow:false,auto:false}),p=S.player,e=S.enemies[0];
  S.enemies=[e];p.x=640;p.y=438;p.face=1;
  Object.assign(e,{x:720,y:438,side:1,mode:'chase',cooldown:99,
    hp:200,maxHp:200},enemy||{});
  S.attackGap=99;S.events.length=0;return{S,p,e};
}
const near=(a,b)=>Math.abs(a-b)<1e-9;

/* table is frames, derivation exact, mismatches fixed */
const A=F.ARENA_FRAME_DATA;
T('elbow recovery 10f (table, not .13 typo)',A.elbow.recovery===10);
T('heavyPunch total 34f',A.heavyPunch.startup+A.heavyPunch.active+
  A.heavyPunch.recovery===34);
T('heavyKick total 41f',A.heavyKick.startup+A.heavyKick.active+
  A.heavyKick.recovery===41);
T('knee recovery 10f',A.knee.recovery===10);
T('sweep total 27f exact',A.sweep.startup+A.sweep.active+
  A.sweep.recovery===27);
for(const n of Object.keys(A)){
  const f=A[n],m=F.arenaMove({name:n,cancelAt:99});
  if(n==='jumpKick')continue;
  T(n+' dur=sum/60',near(m.dur,(f.startup+f.active+f.recovery)/60));
  T(n+' hitAt/hitEnd derived',near(m.hitAt,f.startup/60)&&
    near(m.hitEnd,(f.startup+f.active)/60));
}
console.log('advantage:',Object.keys(A).map(n=>
  n+' '+(F.advantage(n)>=0?'+':'')+F.advantage(n)).join(' '));
T('jab advantage +6..+12',F.advantage('punch1')>=6&&
  F.advantage('punch1')<=12&&F.advantage('punch2')>=6&&
  F.advantage('punch2')<=12);
T('kick advantage +3',F.advantage('kick')===3);
T('heavies advantage +2',F.advantage('heavyPunch')===2&&
  F.advantage('heavyKick')===2);
T('hitstop table',A.punch1.hitstop===2&&A.punch3.hitstop===4&&
  A.kick.hitstop===3&&A.heavyPunch.hitstop===4&&
  A.heavyKick.hitstop===5&&A.takedown.hitstop===7&&
  F.ARENA_HITSTOP.launch===4&&F.ARENA_HITSTOP.knockdown===5&&
  F.ARENA_HITSTOP.burst===6&&F.ARENA_HITSTOP.groundBounce===3);

/* hit-confirm: connected jab cancels after active */
{const d=duel();F.action(d.S,'punch');run(d.S,.16);
 T('jab connected',d.e.hp===193);
 F.action(d.S,'punch');run(d.S,.12);
 T('hit jab cancels into punch2',d.p.attack&&
   d.p.attack.name==='punch2');}
/* whiff jab: no cancel, full 18f */
{const d=duel({x:900});F.action(d.S,'punch');run(d.S,.16);
 F.action(d.S,'punch');run(d.S,.10);
 T('whiff jab does not cancel',!d.p.attack||d.p.attack.name==='punch1');
 run(d.S,.2);T('whiff jab ends at full dur',d.p.mode==='free');}
/* whiff kick +4f lag */
{const d=duel({x:1000});F.action(d.S,'kick');
 T('arena kick dur 30f',near(d.p.attack.dur,30/60));
 run(d.S,20/60);
 T('whiff kick dur +4f',near(d.p.attack.dur,34/60));}
{const d=duel();F.action(d.S,'kick');run(d.S,20/60);
 T('hit kick no whiff lag',d.e.hp<200&&
   (!d.p.attack||near(d.p.attack.dur,30/60)));}
/* heavy route durations from table */
{const d=duel({x:1000});
 F.action(d.S,'punch',{held:true});
 T('heavyPunch dur 34f',near(d.p.attack.dur,34/60));}
{const d=duel({x:1000});
 F.action(d.S,'kick',{held:true});
 T('heavyKick dur 41f',near(d.p.attack.dur,41/60));}
/* stomp/lowKick arena timing 18f */
{const d=duel({mode:'down',t:99});F.action(d.S,'kick');
 T('arena lowKick uses stomp 5/6/7',d.p.attack.name==='lowKick'&&
   near(d.p.attack.dur,18/60)&&near(d.p.attack.hitAt,5/60));}

/* sim hitstop freezes arena, then resumes */
{const d=duel();F.action(d.S,'punch');run(d.S,6/60);
 T('hitstop set on jab hit',d.S.hitstopT>0&&d.e.hp===193);
 const t0=d.S.time,x0=d.p.x;F.step(d.S,1/60,{});
 T('sim frozen during hitstop',d.S.time===t0&&d.p.x===x0);
 run(d.S,.3);T('sim resumes after hitstop',d.S.time>t0);}
/* punch3 launch hitstop 4f */
{const d=duel();d.p.combo=2;d.p.comboT=1;
 F.action(d.S,'punch');run(d.S,8/60);
 T('punch3 launches with hitstop',d.e.mode==='air'&&d.S.hitstopT>0&&
   d.S.events.some(e=>e.type==='launch'&&near(e.hitstop,4/60)));}

/* jump kick startup/active + landing lag */
{const d=duel({x:1000});F.action(d.S,'jump');run(d.S,.1);
 F.action(d.S,'kick');
 T('jumpKick 5f startup 11f active',near(d.p.attack.hitAt,5/60)&&
   near(d.p.attack.hitEnd,16/60));
 let guard=0;while(d.p.mode!=='landlag'&&guard++<300)F.step(d.S,1/60,{});
 T('whiff jumpKick 12f landing lag',d.p.mode==='landlag'&&
   d.p.t<=12/60&&d.p.t>10/60);
 T('no attack during landing lag',F.action(d.S,'punch')===false);
 run(d.S,.3);T('landing lag ends free',d.p.mode==='free');}

/* enemy frame data + rusher floor + blockstun */
T('enemy table',F.ENEMY_FRAME_DATA.punch.windup===25&&
  F.ENEMY_FRAME_DATA.kick.windup===35&&
  F.ENEMY_FRAME_DATA.grab.windup===37&&
  F.ENEMY_FRAME_DATA.agentPunch.windup===11&&
  F.ENEMY_FRAME_DATA.agentKick.windup===16&&
  F.ENEMY_FRAME_DATA.punch.blockstun===11&&
  F.ENEMY_FRAME_DATA.kick.blockstun===13);
{const d=duel({x:720,cooldown:0});d.S.attackGap=0;
 run(d.S,.05);
 T('arena windup from table',d.e.mode==='windup'&&
   d.e.modeDur<=25/60&&d.e.modeDur>20/60);}

/* dash: 8f i-frames, end-lag, cd from end, avoid cancels lag */
T('arena dash table',near(F.ARENA_DASH.invuln,8/60)&&
  near(F.ARENA_DASH.endLag,6/60)&&F.ARENA_DASH.cd===.45);
{const d=duel({x:1000});F.action(d.S,'dash',{dir:1});
 T('dash i-frames 8f',near(d.p.dashIFrameT,8/60)&&
   near(d.p.invuln,8/60));
 run(d.S,.25);
 T('dash end-lag, cd from end',d.p.mode==='dashlag'&&d.p.dashCd>.35);
 T('no dash during end-lag',F.action(d.S,'dash',{dir:1})===false);
 run(d.S,.15,{block:true});
 T('block allowed in/after end-lag',d.p.mode==='free');}
{/* late dash: i-frames expired -> no avoid credit */
 const d=duel({x:720});d.e.mode='attack';d.e.attackName='punch1';
 d.e.tell='HIGH';d.e.didHit=false;d.e.face=-1;
 d.e.modeDur=.30;d.e.t=.30-4/60;
 F.action(d.S,'dash',{dir:1});d.p.dashIFrameT=0;d.p.invuln=0;
 run(d.S,.05);
 T('dash past i-frames gets no avoid',d.S.flowStats.avoids===0);}
{/* timed dash avoid cancels end-lag */
 const d=duel({x:720});d.e.mode='attack';d.e.attackName='punch1';
 d.e.tell='HIGH';d.e.didHit=false;d.e.face=-1;
 d.e.modeDur=.30;d.e.t=.30-4/60;
 F.action(d.S,'dash',{dir:1});run(d.S,.05);
 T('timed dash avoids',d.S.flowStats.avoids===1);
 run(d.S,.25);
 T('avoid cancels end-lag',d.p.mode==='free');}

/* Board 4 unchanged: shared numbers, no sim hitstop */
{const S=F.create({board4:true}),p=S.player;
 S.enemies=S.enemies.slice(0,1);const e=S.enemies[0];
 p.x=640;p.y=438;p.face=1;
 Object.assign(e,{x:720,y:438,mode:'chase',cooldown:99,hp:200,maxHp:200});
 S.attackGap=99;
 F.action(S,'punch');
 T('board4 punch1 dur/hitAt unchanged',near(p.attack.dur,.30)&&
   near(p.attack.hitAt,.09)&&near(p.attack.cancelAt,.21));
 run(S,.2);
 T('board4 hit, no sim hitstop',e.hp===193&&!S.hitstopT);
 F.action(S,'kick');run(S,.6);
 /* kick may need free mode first */
 if(!p.attack)F.action(S,'kick');
 T('board4 kick unchanged',!p.attack||near(p.attack.dur,.50));
 const S2=F.create({board4:true});
 F.action(S2,'dash',{dir:1});
 T('board4 dash unchanged',near(S2.player.invuln,.18)&&
   near(S2.player.dashCd,.50));}
{const S=F.create({rooftop:true}),p=S.player;
 F.action(S,'punch');
 T('board5 punch unchanged',near(p.attack.dur,.30));}

/* version markers */
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
T('version v250 markers',idx.includes('VERSION v250')&&
  idx.includes('>v250<')&&sw.includes("jack-in-v250"));

console.log(pass+' pass, '+fail.length+' fail');
fail.forEach(f=>console.log('FAIL',f));
process.exit(fail.length?1:0);
