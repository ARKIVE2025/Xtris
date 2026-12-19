"use strict";
/* v213: D.L. decoy purpose fix - technical weapon, trace scrambler
   in all areas. Landing cuts Trace, breaks Agent lock onto false
   signal, scramble window suppresses Trace gain; THROW+ bigger;
   too-close partial; fighting pulse builds structure, not Agent. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
require(R+'js/runner-engine.js');
const E=globalThis.XtrixRunner;
function state(o){return Object.assign({world:2600,floor:1,margin:28,
 player:{x:500,dir:1,hidden:false,moving:false,sprinting:false,phase:0},
 people:[{x:1500,dir:1,phase:0,speed:50,target:1500}],
 agent:null,agents:[],hides:[],trace:90,hunted:false,noise:null,proj:null,
 throws:2,code:{on:false,charge:50},working:false,freed:false,
 upgraded:false,pointBlank:false,fasterRun:false,trap:'place',
 intercept:null,dash:0,cooldown:0,sprintT:0,caught:false,events:[],
 onEvent:function(name){this.events.push(name);}},o||{});}
function land(S){E.throwDecoy(S);for(let i=0;i<20&&S.proj;i++)E.updateDecoy(S,0.05);}
/* basic: Trace cut 18, scramble window, lock to false signal */
let S=state();E.spawnAgents(S,1);S.agent.transformed=true;S.agent.state='chase';
S.trace=100;S.hunted=true;land(S);
ok(S.trace===82,'basic cut 18: '+S.trace);
ok(!S.hunted,'hunted cleared under 100');
ok(S.scrambleT>3&&S.scrambleT<=3.5,'scramble window 3.5: '+S.scrambleT);
ok(S.agent.lastSeen===S.noise.x,'lock broken to false signal');
ok(S.events.includes('scrambled'),'scrambled event');
/* Trace cannot rise while scrambled: base/work/camera/code */
let t0=S.trace;S.player.sprinting=true;S.sprintT=5;
E.updateTrace(S,1,{working:true,onCam:true});
ok(S.trace===t0,'no trace gain scrambled (sprint/work/cam)');
S.code.on=true;E.updateCode(S,1);ok(S.trace===t0,'no code trace scrambled');
/* window expires, Trace rises again */
for(let i=0;i<80;i++)E.updateDecoy(S,0.05);
ok(S.scrambleT===0,'scramble expires');
S.player.sprinting=false;E.updateTrace(S,1,{});ok(S.trace>t0,'trace rises after');
/* THROW+: cut 28, 4.5 window */
S=state({upgraded:true});E.spawnAgents(S,1);land(S);
ok(S.trace===62,'THROW+ cut 28: '+S.trace);
ok(S.scrambleT>4&&S.scrambleT<=4.5,'THROW+ window 4.5');
/* too close: partial cut 6, no lock break pull */
S=state();E.spawnAgents(S,1);S.agent.x=560;S.agent.transformed=true;
S.agent.state='chase';S.agent.dir=-1;land(S);
ok(S.noise&&!S.noise.pull,'too-close no pull');
ok(S.trace===84,'partial cut 6: '+S.trace);
ok(S.events.includes('scrambleWeak'),'weak event');
/* point-blank: full strength close */
S=state({pointBlank:true});E.spawnAgents(S,1);S.agent.x=560;
S.agent.transformed=true;S.agent.state='chase';land(S);
ok(S.noise.pull&&S.trace===72,'point-blank full cut close');
/* balance: sprint never faster than Agent */
ok(E.RULES.sprint===296&&E.RULES.agentChase===297,'sprint 296 < chase 297');
ok(E.RULES.decoysPerFloor===2&&E.RULES.decoyGate===150,'2/floor, 150 gate kept');
/* fighting boards pulse + copy everywhere */
const df=read('js/dev-fight.js');
ok(/addStructure\(S,e,b\.throwPlus\?30:18\)/.test(df),'fight pulse structure 18/30');
ok(df.includes('TRACE SCRAMBLED')&&df.includes('SCRAMBLE ×'),'fight copy scrambler');
ok(!df.includes('to the noise'),'no noise-lure copy fight');
for(const file of ['js/game.js','js/board3.js','js/board2.js','js/board2-illusion.js','js/phone.js','js/comic.js','index.html']){
 const s=read(file);
 ok(/scrambl/i.test(s),file+' scrambler copy');
 ok(!/noise only|basic noise|checks the noise|Noise pulls|noise decoy/i.test(s),file+' no noise-lure copy');
}
ok(read('js/board2.js').includes('TRACE −18'),'Chair teaches cut');
ok(read('index.html').includes('technical weapon'),'howto technical weapon');
/* adapters persist scrambleT */
ok(read('js/game.js').includes('scrambleT=S.scrambleT'),'board1 sync scrambleT');
ok(read('js/board3.js').includes('run.scrambleT=S.scrambleT'),'board3 sync scrambleT');
/* version sync */
const idx=read('index.html'),sw=read('sw.js');
ok(idx.includes('VERSION v214')&&idx.includes('>v214<'),'displays v214');
ok(sw.includes('jack-in-v214'),'SW cache v214');
ok(!idx.includes('?v=213'),'no stale ?v=213');
/* Act 3 start: story comic + XTRIX LOADING, no level hints */
const comic=read('js/comic.js'),b3=read('js/board3.js');
ok(comic.includes('playAct3')&&comic.includes('XTRIX LOADING'),'act3 comic + loading');
const act3=comic.slice(comic.indexOf('var ACT3'),comic.indexOf('];',comic.indexOf('var ACT3')));
ok(!/hint\s*:/.test(act3),'act3 panels carry no hints');
ok((act3.match(/line:/g)||[]).length>=6,'act3 story panels >=6');
ok(b3.includes('playAct3'),'board3 entry plays act3 strip');
ok(!b3.includes('Two of the people on every floor are Agents, closing'),'hub level hints removed');
ok(!b3.includes('connect Floor'),'hub chain hint removed');
ok(b3.includes('Two signals')&&b3.includes('both ends of this floor are hunting you'),'operator two-signals start rewritten');
ok(b3.includes('They learned the shape of you'),'operator two-signals through floors');
ok(b3.includes('two signals followed you up'),'operator two-signals roof');
ok(!b3.includes('Two signals in this hotel — two of these people are Agents'),'old statement gone');
ok(comic.includes('Two signals, Runner'),'comic two-signals line');
console.log(`v213-trace-scrambler ${n-f}/${n}`);
process.exit(f?1:0);
