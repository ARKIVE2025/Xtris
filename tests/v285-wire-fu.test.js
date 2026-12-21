/* v285 Wire Fu D.L. graphics: targeted wire vault -> apex hang ->
   dive kick, rebound counter through a tell, wall rebound.
   Arena only; Board 4/5 refuse. */
"use strict";
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
const read=f=>fs.readFileSync(path.join(R,f),'utf8');
global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>'runnerM'};
delete global.XtrixFightArt;
const F=require(path.join(R,'js/dev-fight.js'));
function duel(opts){
  const S=F.create(opts||{}),p=S.player,e=S.enemies[0];
  S.enemies=[e];p.x=640;p.y=438;p.face=1;
  Object.assign(e,{x:760,y:438,side:1,mode:'chase',cooldown:99,
    hp:100,maxHp:100,structure:0});
  S.attackGap=99;S.events.length=0;return{S,p,e};
}
function run(S,sec,input){let l=sec;while(l>0){
  const d=Math.min(l,1/60);F.step(S,d,input||{});l-=d;}}
/* setup is readable before spending: target + landing preview */
let d=duel(),pv=F.wirePreview(d.S,1);
T('preview brackets target',pv&&pv.targetId===d.e.id);
T('preview landing past target',pv.landX===910&&pv.landY===438);
T('preview ready + cost',pv.ready&&pv.cost===25);
/* vault -> hang -> steer -> dive kick */
T('vault starts',F.action(d.S,'wirefu',{dir:1})===true);
T('vault phase + stamina',d.p.wirePhase==='vault'&&
  d.p.wireStamina===75);
run(d.S,.32);
T('apex hang',d.p.wirePhase==='hang'&&d.p.z>80);
T('hang pose',d.p.pose==='wireHang');
const y0=d.p.y;run(d.S,.18,{my:1});
T('hang steers lane',d.p.y>y0+15);
T('kick dives',F.action(d.S,'kick')===true&&
  d.p.wirePhase==='dive'&&d.p.attack.name==='wireKick');
run(d.S,.55);
T('dive kick connected',d.e.hp<100);
T('soft landing free',d.p.mode==='free'&&!d.p.wireFu);
T('stats hang+kick',d.S.flowStats.wireHangs===1&&
  d.S.flowStats.wireKicks===1);
/* no kick: hang expires, still lands past target */
d=duel();F.action(d.S,'wirefu',{dir:1});run(d.S,1.2);
T('hang expires to landing',d.p.mode==='free'&&d.p.x>d.e.x);
/* rebound counter: vault through a tell, kick pays bonus */
d=duel();Object.assign(d.e,{mode:'windup',tell:'HIGH',t:1,modeDur:1});
F.action(d.S,'wirefu',{dir:1});run(d.S,.34);
T('crossing tell opens rebound',d.p.wireCounterT>0);
T('rebound banner',/REBOUND/.test(d.S.banner));
F.action(d.S,'kick');run(d.S,.45);
T('rebound kick bonus damage',d.e.hp<=80);
T('counter stat',d.S.flowStats.wireCounters===1);
/* wall rebound: prompt window + second tap, other lane */
d=duel();d.p.x=1010;d.e.x=400;
F.action(d.S,'wirefu',{dir:1});run(d.S,.15);
T('wall rebound second tap',F.action(d.S,'wirefu',{dir:1})===true&&
  d.p.wireDir===-1&&d.p.wirePhase==='rebound');
T('wall rebound other lane + cost',d.p.y===372&&d.p.wireStamina===60);
run(d.S,1.1);T('rebound lands free',d.p.mode==='free');
/* exhausted + regen */
d=duel();d.p.wireStamina=10;
T('exhausted refuses',F.action(d.S,'wirefu',{dir:1})===false&&
  /WIRE STAMINA/.test(d.S.banner));
d.p.wireStamina=50;d.p.wireRegenT=0;run(d.S,1);
T('stamina regens grounded',d.p.wireStamina>60);
/* arena only */
const b4=F.create({board4:true});
T('board4 refused',F.action(b4,'wirefu',{dir:1})===false&&
  !b4.player.wireFu);
const roof=F.create({rooftop:true});
T('rooftop refused',F.action(roof,'wirefu',{dir:1})===false&&
  !roof.player.wireFu);
T('no preview off-arena',F.wirePreview(b4,1)===null&&
  F.wirePreview(roof,1)===null);
/* tutorial teaches the wire move in order */
d=duel();run(d.S,.05);
T('tutorial step1 vault',d.S.tutorialStep===1);
F.action(d.S,'wirefu',{dir:1});run(d.S,.36);
T('tutorial step2 hang kick',d.S.tutorialStep===2);
F.action(d.S,'kick');run(d.S,.6);
T('tutorial step3 rebound',d.S.tutorialStep===3);
d.S.flowStats.wireCounters=1;run(d.S,.05);
T('tutorial step4 wall',d.S.tutorialStep===4);
d.S.flowStats.wireWalls=1;run(d.S,.05);
T('tutorial step5 learned',d.S.tutorialStep===5);
/* graphics/UI wiring + markers */
const fight=read('js/dev-fight.js'),idx=read('index.html'),sw=read('sw.js');
T('twin wires + bracket + landing drawn',
  fight.includes('drawWireFu')&&fight.includes('WIRE VAULT')&&
  fight.includes('twin harness wires'));
T('button states',fight.includes('WIRE VAULT 25')&&
  fight.includes('KICK — REBOUND!')&&
  fight.includes('WIRE — REBOUND 15'));
T('markers v285',idx.includes('VERSION v285')&&
  idx.includes('id="titleVersion">v285')&&
  sw.includes('jack-in-v285')&&sw.includes('js/wire-fu-art.js')&&
  read('js/main.js').includes('js/wire-fu-art.js?v=285')&&
  read('js/main.js').includes('js/dev-fight.js?v=285')&&
  read('js/devtools.js').includes('js/wire-fu-art.js?v=285')&&
  read('js/devtools.js').includes('js/dev-fight.js?v=285'));
/* v285 D.L. sheets: both Runners, six poses + anchor, phase map */
const art=read('js/wire-fu-art.js');
['male','female'].forEach(sex=>['launch','flip','hang','kick','wall','land']
 .forEach(pose=>T('art '+sex+' '+pose,
   art.includes('"'+sex+'-'+pose+'"'))));
T('anchor art',art.includes('"anchor"')&&
  art.includes('drawAnchor')&&art.includes('drawPose'));
T('phase poses wired',fight.includes('wirePoseFor')&&
  fight.includes("return 'kick'")&&fight.includes("return 'hang'")&&
  fight.includes("return 'wall'")&&fight.includes("return 'land'")&&
  fight.includes("?'launch':'flip'"));
T('wires to hands/harness',fight.includes('drawAnchor(g,ax,ay,118')&&
  fight.includes('handOff'));
d=duel();F.action(d.S,'wirefu',{dir:1});run(d.S,1.0);
T('wire landing pose timer',d.p.wireLandT>0&&!d.p.wireFu);
console.log('v285-wire-fu: '+pass+' pass, '+fail.length+' fail');
fail.forEach(f=>console.log('FAIL',f));
process.exit(fail.length?1:0);
