/* v433 Board 6 (D.L. Dec 28 video): DOWN stuck read, enforcers
   frozen, buttons/joystick dead, TRACE top-right like other
   boards. Root causes: S.over locked everything with only a
   small pill, no player HP bar, no hurt i-frames, joystick
   base offset by zone height + stranded after lift, EXIT
   threw on joyDetach() (object, not function). */
'use strict';
const fs=require('fs'),path=require('path');
const L=require('../js/board6.js');
let pass=0,fail=0;
function ok(c,m){if(c){pass++;}else{fail++;console.log('FAIL',m);}}
const src=fs.readFileSync(path.join(__dirname,'..','js','board6.js'),'utf8');
const fc=fs.readFileSync(path.join(__dirname,'..','js','fight-controls.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'..','css','main.css'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'..','js','version.js'),'utf8');
/* v434 supersession (Luna, D.L. "Fix" on the v433 re-review):
   the version + board6 index pin moved to v434; fight-controls
   and css pins below stay at their v433 loads (unchanged in
   v434). All v433 behaviour assertions in this file stand. */
ok(ver.includes("'v434'"),'version v434 (was v433)');
ok(idx.includes('js/board6.js?v=434'),'index board6 v434 (was v433)');
ok(idx.includes('js/fight-controls.js?v=433'),'index fight-controls v433');
ok(idx.includes('css/main.css?v=433'),'index css v433');

/* TRACE top-right in HUD, other-board read */
ok(src.includes("el('div','trace-wrap b6-trace-wrap')"),'trace-wrap like other boards');
ok(src.includes('hud.appendChild(traceWrap)'),'TRACE in HUD row (top-right)');
ok(!src.includes("el('div','b6-trace')"),'old top-center trace pill gone');
ok(src.includes('tracePct.textContent'),'TRACE % shown');
ok(css.includes('.b6-trace-wrap{margin:0 0 0 auto'),'TRACE pushed right in HUD');

/* player HP visible */
ok(src.includes("el('div','df-health b6-hp')"),'Runner HP bar in HUD');
ok(src.includes('hpFill.style.width'),'HP bar driven by player hp');

/* hurt i-frames: chain hits cannot melt 100 -> DOWN */
let S=L.newState('runnerM');S.firstWaveDone=true;
L.queueEnforcers(S,2,0);S.time=20;
for(let t=0;t<4;t+=0.05){S.time+=0.05;L.stepFoes(S,0.05);}
ok(S.foes.length===2,'two enforcers in');
S.player.x=7.6;S.player.y=5.9;
S.foes.forEach((f,i)=>{f.x=S.player.x+(i?0.9:-0.9);f.y=S.player.y;
  f.state='idle';f.cool=0;f.windup=0;});
let minHp=100;
for(let t=0;t<3;t+=0.05){S.time+=0.05;L.stepFoes(S,0.05);
  minHp=Math.min(minHp,S.player.hp);}
ok(!S.over,'standing 3s between 2 enforcers is not instant DOWN (hp '+S.player.hp+')');
ok(S.player.hp<100,'enforcers do land hits (hp '+S.player.hp+')');
ok(S.player.hp>=55,'i-frames cap chain damage in 3s (hp '+S.player.hp+')');

/* DOWN state: enforcers stand down, overlay wired, restartable */
S.player.hp=5;S.player.invuln=0;
const f0=S.foes[0];f0.x=S.player.x+0.9;f0.y=S.player.y;
f0.state='idle';f0.cool=0;f0.windup=0.01;f0.tell='HIGH';
S.player.blocking=false;
for(let t=0;t<1&&!S.over;t+=0.05){S.time+=0.05;L.stepFoes(S,0.05);}
ok(S.over&&S.player.hp===0,'lethal hit -> DOWN');
f0.windup=0.4;f0.state='windup';
L.stepFoes(S,0.05);
ok(f0.state==='idle'&&f0.windup===0,'enforcers stand down when over (not frozen mid-pose)');
ok(src.includes("el('div','b6-down hidden')"),'DOWN end box exists');
ok(src.includes('downRestart'),'big RESTART in DOWN box');
ok(src.includes('downBox.style.display=S.over'),'DOWN box shows when over');
ok(src.includes('keepTrace'),'restart preserves rank Agent threshold');
ok(src.includes('move.x=0;move.y=0;blockHeld=false'),'restart clears stuck input');

/* joystick base zone-relative + home restore */
ok(fc.includes('zone.getBoundingClientRect()'),'joystick uses zone rect');
ok(fc.includes("(joyCx-zr.left)+'px'"),'base left zone-relative');
ok(fc.includes("base.style.left='';base.style.top=''"),'base returns home on lift');

/* EXIT detach fix */
ok(src.includes('joyDetach.detach()'),'EXIT calls detach() on returned object');
ok(!/^\s*joyDetach\(\);/m.test(src),'no bare joyDetach() call');

/* movement + buttons still live in a fresh run */
let M=L.newState('runnerF');M.firstWaveDone=true;
ok(L.playerTap(M,{x:1,y:0})==='tap1','TAP fires in fresh run');
ok(!M.over&&M.player.hp===100,'fresh run not over, full HP');

console.log('v433-board6 '+pass+'/'+(pass+fail)+' PASS');
process.exit(fail?1:0);
