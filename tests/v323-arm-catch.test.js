"use strict";const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
const T=(n,c)=>c?pass++:fail.push(n);
let selected='runnerM';global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>selected};
const F=require(path.join(R,'js/dev-fight.js'));
function duel(kind,runner){
 selected=runner;const S=F.create({}),p=S.player,e=S.enemies[0];
 S.enemies=[e];S.flow=true;S.attackGap=99;
 Object.assign(p,{x:640,y:438,face:1,blocking:true,parryT:0,structure:0,focus:0});
 Object.assign(e,{kind:kind,x:720,y:438,mode:'attack',attackName:'punch1',tell:'HIGH',didHit:false,hp:100,structure:0,cooldown:99,armCatchCd:0,face:-1});
 return{S,p,e};
}
function hit(S){ // drive enemyHit via step: attack mode timer
 const e=S.enemies[0];e.mode='windup';e.t=.01;e.modeDur=.4;e.didHit=false;
 for(let i=0;i<20&&S.player.mode!=='armCatch';i++)F.step(S,.02,{block:true});
}
for(const runner of ['runnerM','runnerF'])for(const kind of ['enforcer1','enforcer2']){
 let{S,p,e}=duel(kind,runner);hit(S);
 T(runner+' '+kind+' held catch',p.mode==='armCatch'&&e.mode==='armcaught'&&p.structure===12);
 T(runner+' prompt',/PUNCH \/ KICK \/ GRAB COUNTER/.test(S.banner));
 F.action(S,'punch');for(let i=0;i<8;i++)F.step(S,.02,{block:true});
 T(runner+' '+kind+' punch counter auto',e.hp===92&&e.structure===18&&p.mode==='free');
}
{let{S,p,e}=duel('enforcer1','runnerM');p.parryT=.2;hit(S);
 T('perfect catch structure+focus',e.structure===24&&p.focus===12&&p.structure===0);
 F.action(S,'kick');for(let i=0;i<8;i++)F.step(S,.02,{});
 T('kick counter',e.hp===90&&e.structure===46);}
{let{S,p,e}=duel('enforcer2','runnerF');F.action(S,'grab'); // pre-buffer while blocking
 T('prebuffer stored',p.counterBuffer==='grab');hit(S);
 for(let i=0;i<8;i++)F.step(S,.02,{block:true});
 T('grab counter throw',e.hp===88&&e.mode==='thrown');}
{let{S,p,e}=duel('enforcer1','runnerM');hit(S);for(let i=0;i<25;i++)F.step(S,.02,{block:true});
 T('timeout release',p.mode==='free'&&e.mode==='recover'&&e.hp===100&&e.armCatchCd>0);}
for(const [name,mod] of [['LOW',{tell:'LOW',attackName:'kick'}],
 ['GRAB tell',{tell:'GRAB',attackName:'grab'}],
 ['agent',{kind:'agent'}],['immunity',{armCatchCd:1}]]){
 let{S,p,e}=duel('enforcer1','runnerM');Object.assign(e,mod);hit(S);
 T('exclude '+name,p.mode!=='armCatch');}
{let{S,p,e}=duel('enforcer1','runnerM');p.face=-1;hit(S);
 T('exclude behind',p.mode!=='armCatch'&&p.hp<100);}
{let{S,p,e}=duel('enforcer1','runnerM');p.structure=95;hit(S);
 T('exclude guardbreak',p.mode!=='armCatch');}
const df=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');
const kf=fs.readFileSync(path.join(R,'js/kling-frames.js'),'utf8');
T('male staged sheet wired',df.includes("'male-arm-catch'")&&kf.includes("'male-arm-catch':538"));
T('enforcer2 gate fallback',df.includes("stagedKind==='enforcer2'&&o.mode==='armCatch'"));
T('sheet asset exists',fs.existsSync(path.join(R,'assets/kling-frames/male-arm-catch.webp.b64')));
T('version v323',fs.readFileSync(path.join(R,'js/version.js'),'utf8').includes('v323'));
console.log(pass+'/'+(pass+fail.length),fail);
if(fail.length)process.exit(1);
