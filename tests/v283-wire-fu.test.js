/* v283 WIRE FU arena test mechanic (D.L.): flip dodge over the
   enforcer, air kick mid-flip, wall redirect to the other lane,
   soft landing, stamina gate/regen. Arena only - Board 4/5 refuse. */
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
    hp:100,maxHp:100});
  S.attackGap=99;S.events.length=0;return{S,p,e};
}
function run(S,sec){let l=sec;while(l>0){const d=Math.min(l,1/60);
  F.step(S,d,{});l-=d;}}
/* flip: spend, arc, pass over, i-frames, soft landing */
let d=duel();
T('wirefu starts',F.action(d.S,'wirefu',{dir:1})===true);
T('stamina spent 25',d.p.wireStamina===75);
T('airborne flip state',d.p.mode==='air'&&d.p.wireFu===true);
run(d.S,.25);
T('arc height over enforcer',d.p.z>50);
T('i-frames through pass',d.p.invuln>0);
run(d.S,.6);
T('passed the enforcer',d.p.x>d.e.x);
T('soft landing free, no lag',d.p.mode==='free'&&d.p.z===0&&
  d.p.wireFu===false);
/* air kick mid-flip connects */
d=duel();F.action(d.S,'wirefu',{dir:1});run(d.S,.18);
T('kick mid-flip starts air attack',
  F.action(d.S,'kick')===true&&!!d.p.attack);
run(d.S,.25);
T('air kick connected',d.e.hp<100||d.e.mode==='hurt'||
  d.e.mode==='air'||d.e.mode==='down');
run(d.S,.6);
T('air-kick landing still soft',d.p.mode==='free');
/* wall redirect: flip into the wall, come back other lane */
d=duel();d.p.x=1140;d.p.y=438;d.e.x=400;
F.action(d.S,'wirefu',{dir:1});run(d.S,.3);
T('wall redirect flips direction',d.p.wireDir===-1&&d.p.face===-1);
T('wall redirect other lane',d.p.y===372);
T('wall redirect spent 15 more',d.p.wireStamina===60);
run(d.S,1);
T('redirect lands free',d.p.mode==='free');
/* exhausted: plain refusal, no flip */
d=duel();d.p.wireStamina=10;
T('exhausted refuses',F.action(d.S,'wirefu',{dir:1})===false&&
  d.p.mode==='free');
T('exhausted banner says stamina',/STAMINA/.test(d.S.banner));
/* regen on the ground */
d=duel();d.p.wireStamina=50;d.p.wireRegenT=0;run(d.S,1);
T('stamina regens grounded',d.p.wireStamina>60);
/* arena only: Board 4 / rooftop refuse */
const b4=F.create({board4:true});
T('board4 state exists',!!b4);
if(b4)T('board4 wirefu refused',
  F.action(b4,'wirefu',{dir:1})===false&&b4.player.mode!=='air');
const roof=F.create({rooftop:true});
T('rooftop state exists',!!roof);
if(roof)T('rooftop wirefu refused',
  F.action(roof,'wirefu',{dir:1})===false);
/* constants + markers together */
T('wire constants',F.WIRE_FU&&F.WIRE_FU.cost===25&&
  F.WIRE_FU.wallCost===15&&F.WIRE_FU.max===100);
const idx=read('index.html'),sw=read('sw.js');
T('markers v283',idx.includes('VERSION v283')&&
  idx.includes('id="titleVersion">v283')&&
  sw.includes("jack-in-v283")&&
  read('js/main.js').includes('js/dev-fight.js?v=283')&&
  read('js/devtools.js').includes('js/dev-fight.js?v=283'));
T('wire button + bar wired',read('js/dev-fight.js')
  .includes('WIRE FU')&&read('js/dev-fight.js').includes('df-wire'));
console.log('v283-wire-fu: '+pass+' pass, '+fail.length+' fail');
fail.forEach(f=>console.log('FAIL',f));
process.exit(fail.length?1:0);
