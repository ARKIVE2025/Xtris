/* Shared running-board engine: one player+Agent core for Board 1,
   Board 3 and future boards in this style. Runtime scenarios plus
   proof both boards plug into it with no duplicated rules. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let n=0,f=0;const T=(m,c)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const sb={console,Math};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(R,'js/runner-engine.js'),'utf8'),sb);
const E=sb.XtrixRunner;
function state(opts){
  const S=Object.assign({world:2600,floor:1,
    player:{x:1000,dir:1,hidden:false,moving:false,sprinting:false,phase:0},
    people:[400,1200,1700,2200].map(x=>({x,dir:1,phase:0,target:x,pauseT:9,speed:50,moving:false,host:false})),
    hides:[{x:1490}],trace:10,hunted:false,noise:null,proj:null,throws:2,
    code:{on:false,charge:100},working:false,freed:false,upgraded:true,
    trap:'place',margin:40,intercept:null,dash:0,cooldown:0,events:[],
    onEvent:name=>S.events.push(name)},opts||{});
  E.possess(S,S.people[3]);return S;
}
const step=(S,sec)=>{for(let i=0;i<sec*20;i++)E.updateAgent(S,.05)};

/* movement / trace / CODE numbers, once */
{const S=state();E.movePlayer(S,1,false,1);T('walk 182',S.player.x===1182);
 E.movePlayer(S,1,true,1);T('sprint 296',S.player.x===1478);
 S.player.sprinting=true;E.updateTrace(S,1,{working:true});
 T('trace .5+1.7+.9',Math.abs(S.trace-13.1)<1e-9);
 E.toggleCode(S);E.updateCode(S,1);
 T('CODE drain/trace',S.code.charge===75&&Math.abs(S.trace-14.6)<1e-9);
 T('floor table',E.tune({floor:3}).sight===370&&E.tune({floor:3}).hostSpeed===78);}

/* host investigates a decoy, ordinary pace, no trap/transform */
{const S=state();S.player.x=400;S.agent.x=1800;S.agent.dir=1;S.noise={x:1400,age:0};
 const x0=S.agent.x;step(S,2);
 T('host walks to noise',S.agent.x<x0-100&&S.agent.state==='host'&&!S.agent.transformed);
 step(S,6);T('host checks and dismisses it',!S.noise&&S.agent.state==='host');}
{const S=state();S.agent.x=1250;S.agent.dir=-1;S.noise={x:2000,age:0};
 E.updateAgent(S,.05);T('sight still beats host decoy',S.agent.state==='glitch');}

/* check-back scan applies untransformed too, no stale freeze */
{const S=state();S.agent.x=1200;S.agent.checkbackT=1.2;S.player.x=1000;
 E.updateAgent(S,.05);
 T('untransformed check-back stands',S.agent.x===1200&&S.agent.checkbackT<1.2);
 step(S,1.3);T('scan ends cleanly',S.agent.checkbackT<=0);}

/* hide -35 cannot be farmed */
{const S=state();S.trace=80;S.player.x=1490;S.player.hidden=true;
 S.agent.x=1200;S.agent.transformed=true;S.agent.state='chase';
 E.updateAgent(S,.05);const t=S.trace;
 T('fresh bypass cuts 35',t===45&&!!S.agent.bypass);
 E.hideAt(S,1490);E.startBypass(S);
 T('re-hide cuts nothing',S.trace===t);}

/* re-possession far only */
{const S=state();S.people.forEach((p,i)=>p.x=900+i*60);
 Object.assign(S.agent,{x:2000,state:'patrol',transformed:true,lostT:3,target:2000});
 const host=S.agent.host;E.updateAgent(S,.05);
 T('nobody far: no close re-possession',S.agent.host===host);
 S.people[0].x=100;S.player.x=1300;S.agent.lostT=3;S.agent.x=2400;
 E.updateAgent(S,.05);
 T('far person can be re-possessed',Math.abs(S.agent.x-S.player.x)>520);}

/* trap modes are config, rules identical */
for(const mode of ['door','place']){
 const S=state({trap:mode});S.player.x=400;
 Object.assign(S.agent,{x:1400,state:'chase',transformed:true,lastSeen:400});
 S.noise={x:1400,age:0};E.updateAgent(S,.05);
 T(mode+' trap full 4.5s',S.agent.state==='trapped'&&S.agent.trapT===4.5&&
   (mode==='place'?S.agent.x===1400:S.agent.x===1490));
 step(S,4.4);T(mode+' trap holds',S.agent.state==='trapped');
 step(S,.2);T(mode+' trap expires',S.agent.state==='patrol');}

/* capture + intercept + Freed */
{const S=state();Object.assign(S.agent,{x:1020,state:'chase',transformed:true,lastSeen:1000});
 E.updateAgent(S,.05);T('touch <30 caught event',S.caught&&S.events.includes('caught'));}
{const S=state({floor:4,intercept:{finalX:2520}});S.trace=90;S.dash=900;
 S.player.x=900;S.player.moving=true;S.agent.x=300;S.agent.state='chase';S.agent.transformed=true;
 E.updateAgent(S,.05);T('intercept re-possesses ahead',S.agent.x>S.player.x&&S.agent.state==='glitch');}
{const S=state({freed:true});S.agent.x=1005;E.updateAgent(S,.05);
 T('Freed cannot be touched',Math.abs(S.agent.x-S.player.x)>=46&&!S.caught);}

/* peopleOnFloor is opt-in: Board 1 walk-off patrol unchanged */
{const real=Math.random;let seq=[];
 Math.random=()=>seq.length?seq.shift():0.5;
 try{
  const S=state();S.people[0].pauseT=0;seq=[0,0.1,0.1];
  E.updatePeople(S,.05);
  T('no flag (Board 1): ordinary patrol still walks off (-120)',
    S.people[0].target===-120);
  const S2=state({peopleOnFloor:true});S2.people[0].pauseT=0;seq=[0,0.5];
  E.updatePeople(S2,.05);
  T('peopleOnFloor: same moment picks an on-floor target',
    S2.people[0].target>=180&&S2.people[0].target<=S2.world-180);
  const S3=state({peopleOnFloor:true});
  S3.people[0].x=-90;S3.people[0].target=-120;S3.people[0].pauseT=0;
  E.updatePeople(S3,.05);
  T('peopleOnFloor: stray person bounded back, no teleport re-enter',
    S3.people[0].x>=40&&S3.people[0].target>=180);
 }finally{Math.random=real;}}

/* both boards use it; rules are not duplicated in board files */
const g=fs.readFileSync(path.join(R,'js/game.js'),'utf8');
const b=fs.readFileSync(path.join(R,'js/board3.js'),'utf8');
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
T('Board 1 plugs in',g.includes('window.XtrixRunner')&&g.includes('E.updateAgent')&&g.includes("trap:'door'"));
T('Board 3 plugs in',b.includes('root.XtrixRunner')&&b.includes('E.updateAgent')&&b.includes("trap:'place'"));
T('engine loaded before boards + precached',
  idx.indexOf('runner-engine.js')<idx.indexOf('js/game.js')&&sw.includes("'js/runner-engine.js'"));
for(const [name,src] of [['Board1',g],['Board3',b]]){
  T(name+' no Agent FSM copy',!/seekPhase==='look2'|state==='trapped'\{\s*\n\s*[Aa]\.trapT-=/.test(src));
  T(name+' no speed/tuning copy',!src.includes('296:182')&&!src.includes('sight:370')&&!src.includes('HIDE_BYPASS_DIST=560'));
}
T('Board1 decoys full every floor, capture included',!g.includes('carryThrows')&&
  g.includes('throwsLeft=E.RULES.decoysPerFloor'));
T('hotel spawn spots shuffled',b.includes("shuffle(b3Layout(run.floor.id).slots.slice())")&&b.includes('E.pickHost'));
T('peopleOnFloor Board 3 only',b.includes('peopleOnFloor:true')&&!g.includes('peopleOnFloor'));
T('Board 2 untouched style',!fs.readFileSync(path.join(R,'js/board2.js'),'utf8').includes('XtrixRunner.updateAgent'));
console.log(`runner-engine ${n-f}/${n}`);process.exit(f?1:0);
