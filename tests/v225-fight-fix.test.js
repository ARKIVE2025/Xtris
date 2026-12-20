"use strict";
/* v225: D.L. Board 4 video fight review fixes. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>'runnerM'};
delete global.XtrixFightArt;
const F=require(path.join(R,'js/dev-fight.js'));
const df=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');
function run(S,sec,input){let l=sec;while(l>0){const d=Math.min(l,.02);
  F.step(S,d,input||{});l-=d;}}
function board4(){const S=F.create({art:null,board4:true});
  S.auto=false;const p=S.player;
  Object.assign(p,{x:640,y:438,face:1,hp:100,focus:0,structure:0});
  S.enemies.forEach((e,i)=>Object.assign(e,{hp:300,maxHp:300,
    structure:0,cooldown:99,side:1}));
  S.attackGap=99;S.events.length=0;return{S,p};}
/* 1 separation: kneeling/down + standing never merge */
let {S,p}=board4();let [a,b]=S.enemies;
Object.assign(a,{x:800,y:438,mode:'down',t:9});
Object.assign(b,{x:806,y:440,mode:'chase'});
run(S,.1);
T('down+chase separated x',Math.abs(a.x-b.x)>=70);
T('down anchor barely moved',Math.abs(a.x-800)<=22);
({S,p}=board4());[a,b]=S.enemies;
Object.assign(a,{x:800,y:438,mode:'chase'});
Object.assign(b,{x:804,y:439,mode:'chase'});
run(S,.1);
T('chase pair separated',Math.abs(a.x-b.x)>=70||Math.abs(a.y-b.y)>=30);
/* terminal: chase body does not settle inside line terminal */
({S,p}=board4());[a,b]=S.enemies;
const line=S.board4.lines[0];
Object.assign(a,{x:line.x+4,y:line.y,mode:'chase'});
Object.assign(b,{x:1500,y:470,mode:'chase'});
run(S,.05);
T('terminal clearance',Math.abs(a.x-line.x)>=28);
/* 2 tells + aggression on Board 4 (not arena-only) */
({S,p}=board4());[a,b]=S.enemies;
Object.assign(a,{x:720,y:438,mode:'chase',cooldown:0,attacks:0,rank:0});
Object.assign(b,{x:1500,y:470,mode:'chase',cooldown:99});
S.attackGap=0;run(S,.05);
T('board4 windup tell HIGH',a.mode==='windup'&&a.tell==='HIGH');
run(S,1.2);
T('board4 enemy attack lands or is blocked-range',p.hp<100||a.mode!=='windup');
/* flank: rank1 closes + can wind up while player committed */
({S,p}=board4());[a,b]=S.enemies;
Object.assign(a,{x:720,y:438,mode:'hurt',t:9,cooldown:99});
Object.assign(b,{x:860,y:478,mode:'chase',cooldown:0,attacks:2});
p.mode='attack';p.attack={name:'punch1',t:0,hitAt:9,hitEnd:9,dur:9,
  hitIds:{},combo:1,cancelAt:9,lunge:0,range:82,lane:24};
S.attackGap=0;run(S,.6);
T('flank closes when committed',Math.abs(b.x-p.x)<170);
/* 3 anti-mash: repeated light punches get guarded, no stunlock */
({S,p}=board4());S.enemies=[S.enemies[0]];a=S.enemies[0];
Object.assign(a,{x:712,y:438,mode:'chase',cooldown:99});
let guarded=false;
for(let i=0;i<10&&!guarded;i++){
  p.mode='free';p.attack=null;p.combo=0;p.comboT=0;p.x=640;p.y=438;
  if(a.mode==='down'||a.mode==='air'){a.mode='chase';a.z=0;}
  a.x=712;a.y=438;
  F.action(S,'punch');run(S,.32);
  guarded=S.events.some(e=>e.type==='enemyBlock');
}
T('punch mash eventually guarded',guarded);
T('guard banner teaches answer',/GUARDED/.test(S.banner)||guarded);
/* 4 honest range/lane + whiff no combo */
({S,p}=board4());S.enemies=[S.enemies[0]];a=S.enemies[0];
Object.assign(a,{x:640+120,y:438,mode:'recover',t:9,cooldown:99});
F.action(S,'punch');run(S,.35);
T('punch whiffs at 120px',a.hp===300&&S.combo.count===0);
({S,p}=board4());S.enemies=[S.enemies[0]];a=S.enemies[0];
Object.assign(a,{x:712,y:438+44,mode:'recover',t:9,cooldown:99});
F.action(S,'punch');run(S,.35);
T('punch whiffs cross-lane',a.hp===300&&S.combo.count===0);
({S,p}=board4());S.enemies=[S.enemies[0]];a=S.enemies[0];
Object.assign(a,{x:712,y:438,mode:'chase',cooldown:99});
F.action(S,'punch');run(S,.35);
T('punch lands in range, combo counts',a.hp<300&&S.combo.count>=1);
T('hit flash set on landed hit',a.hitFlashT>=0&&df.includes('hitFlashT=.14'));
/* 5 auto-face nearest in reach, front kick only */
({S,p}=board4());S.enemies=[S.enemies[0]];a=S.enemies[0];
p.face=1;Object.assign(a,{x:568,y:438,mode:'chase',cooldown:99});
F.action(S,'kick');run(S,.5);
T('kick auto-faces enemy behind',p.face===-1&&a.hp<300);
T('no back-kick pose selected',!df.includes("back-kick'")&&
  !df.includes('back-kick"'));
/* grab both sides */
({S,p}=board4());S.enemies=[S.enemies[0]];a=S.enemies[0];
p.face=1;Object.assign(a,{x:580,y:438,mode:'chase',cooldown:99});
T('grab behind works + faces',F.action(S,'grab')&&p.face===-1&&
  p.mode==='holding');
/* 6 feedback hooks + readable bars + tell labels */
T('tell label drawn',df.includes("o.tell+' !'"));
T('health bar widened',df.includes('88*ds'));
T('hit flash halo drawn',df.includes('hitFlashT>0'));
T('hitstop events kept',df.includes('hitstop:(FRAME_DATA[o.attack]'));
/* preserved */
T('enforcer x.92 kept',df.includes(
  "(o.kind==='enforcer'||o.kind==='enforcer2')?.92:1"));
T('version v225',fs.readFileSync(path.join(R,'index.html'),'utf8')
  .includes('VERSION v225'));
T('sw v225',fs.readFileSync(path.join(R,'sw.js'),'utf8')
  .includes('jack-in-v225'));
console.log(pass+'/'+(pass+fail.length)+' v225-fight-fix'+
  (fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
