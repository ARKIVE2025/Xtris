"use strict";
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>'runnerM'};
delete global.XtrixFightArt;
const F=require(path.join(R,'js/dev-fight.js'));
function duel(){const S=F.create({art:null});S.auto=false;S.flow=true;
  const p=S.player,e=S.enemies[0];S.enemies=[e];
  Object.assign(p,{x:640,y:438,face:1,hp:100,focus:0,structure:0});
  Object.assign(e,{x:720,y:438,y:438,side:1,mode:'chase',cooldown:99,
    hp:200,maxHp:200,structure:0});S.attackGap=99;S.events.length=0;
  return{S,p,e};}
function run(S,sec,input){let l=sec;while(l>0){const d=Math.min(l,.02);
  F.step(S,d,input||{});l-=d;}}
/* frame data + variants + arena gate */
T('frame data table',F.frameData('punch1').startup===.09&&
  F.frameData('takedown').hitstop===.12&&F.FRAME_DATA.heavyKick);
let {S,p,e}=duel();
T('arena combat on, variants assigned',S.arenaCombat&&e.role==='blocker');
const S4=F.create({art:null,board4:true});
T('board4 no arena combat/props',!S4.arenaCombat&&S4.props.length===0);
const S5=F.create({art:null,rooftop:true});
T('board5 no arena combat/props',!S5.arenaCombat&&S5.props.length===0);
/* directional + held routes */
({S,p,e}=duel());F.action(S,'punch',{dir:1});
T('forward punch = palm route',p.attack.name==='palm'&&p.attack.range>98);
run(S,.5);const hp1=e.hp;
({S,p,e}=duel());F.action(S,'kick',{held:true});
T('held kick = heavy',p.attack.name==='heavyKick'&&p.attack.dmg===20);
run(S,.8);T('heavy kick lands',e.hp<200);
({S,p,e}=duel());F.action(S,'punch',{lane:1});
T('lane punch = sweep',p.attack.name==='sweep'&&p.attack.knockdown);
/* buffer/cancel punch->kick */
({S,p,e}=duel());F.action(S,'punch');run(S,.12);
T('buffer accepted',F.action(S,'kick')===true&&!!p.bufferAction);
run(S,.25);T('buffered kick cancels',p.attack&&p.attack.name==='kick');
/* tells + avoid vs parry */
({S,p,e}=duel());e.role='grabber';e.attacks=1;e.cooldown=0;
S.attackGap=0;e.x=720;run(S,.05);
T('grabber tell GRAB',e.mode==='windup'&&e.tell==='GRAB');
p.mode='dash';p.t=.9;p.invuln=.9;run(S,.75);
T('dash avoid GRAB rewards',S.flowStats.avoids===1&&p.focus>0&&p.hp===100);
({S,p,e}=duel());e.attacks=0;e.cooldown=0;S.attackGap=0;run(S,.05);
T('high tell',e.tell==='HIGH');
run(S,.5,{block:true});
T('parry HIGH still works',S.flowStats.parries>=1||p.hp===100);
/* blocker guard + armor soak */
({S,p,e}=duel());F.action(S,'punch');run(S,.4);
const afterFirst=e.hp;F.action(S,'punch');run(S,.4);
T('blocker chips second light',afterFirst-e.hp<=1&&
  S.events.some(x=>x.type==='enemyBlock'));
({S,p,e}=duel());e.role='armor';e.structureMax=150;
F.action(S,'kick');run(S,.6);
T('armor soaks kick',200-e.hp<=8);
/* weapon pickup/use/throw */
({S,p,e}=duel());p.x=430;p.y=464;e.x=900;
T('grab picks baton',F.action(S,'grab')&&p.weapon&&p.weapon.kind==='baton');
e.x=560;e.y=464;p.face=1;F.action(S,'punch');run(S,.4);
T('baton punch hits further',S.flowStats.weaponHits>=1&&e.hp<200);
run(S,.4);T('grab throws baton',F.action(S,'grab')&&!p.weapon&&
  S.flowStats.weaponThrows===1);
/* focus partial spend */
({S,p,e}=duel());p.focus=60;e.x=700;
T('burst at 50 spends 50',F.action(S,'burst')&&p.focus===10&&
  S.flowStats.focusSpends===1);
({S,p,e}=duel());p.focus=20;
T('burst short = feedback',F.action(S,'burst')===false&&
  /FOCUS 20\/50/.test(S.banner));
/* structure recovery */
({S,p,e}=duel());p.structure=60;p.structureT=1;run(S,1);
T('structure recovers not blocking',p.structure<45);
/* wall splat + ground bounce */
({S,p,e}=duel());p.x=1080;e.x=1150;e.mode='held';p.mode='holding';
p.heldId=e.id;F.action(S,'throw',{dir:1});run(S,.5);
T('wall splat',S.flowStats.wallHits>=1);
({S,p,e}=duel());e.mode='down';e.t=.9;e.x=700;
F.action(S,'kick');run(S,.3);
T('ground kick bounces',S.flowStats.groundHits>=1&&
  (e.mode==='air'||e.mode==='down'||e.z>0));
/* grab vs takedown distinct + state log */
({S,p,e}=duel());e.mode='broken';e.t=2;e.x=720;
T('takedown arena dur/banner',F.action(S,'takedown')&&
  p.mode==='takedown'&&p.t>.6&&S.banner==='TAKEDOWN'&&
  S.events.some(x=>x.type==='takedown'&&x.zoom>1));
T('state log transitions',S.stateLog.length>0);
run(S,.1);T('tutorial step advances',S.tutorialStep>=1);
/* every-tap feedback */
({S,p,e}=duel());e.x=1100;
T('grab whiff feedback',F.action(S,'grab')===false&&/GRAB NEEDS/.test(S.banner));
/* static: version, arena-only UI strings */
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
const df=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');
T('v194 version/cache',idx.includes('VERSION v194')&&
  sw.includes('jack-in-v194')&&idx.includes('?v=194'));
T('structure UI + tells drawn',df.includes('df-structure')&&
  df.includes("o.tell||'!'")&&df.includes('BATON — GRAB'));
console.log('v194 arena combat: '+pass+'/'+(pass+fail.length));
if(fail.length){console.log('FAIL:',fail.join(' | '));process.exit(1);}
