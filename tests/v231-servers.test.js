"use strict";
/* v231: D.L. - servers spread out, NPCs not frozen/caught by them.
   Repro: enforcer chasing across a hack terminal in the rack lane
   was pushed back to the rack edge every substep and froze there
   forever (terminal exclusion vs chase movement equilibrium). */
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
  S.enemies.forEach(e=>Object.assign(e,{hp:9999,maxHp:9999,
    structure:0,cooldown:99}));
  S.attackGap=99;S.events.length=0;return{S,p};}

/* 1 LAYOUT: terminals spread, clear gaps, phone clear of last rack */
let {S,p}=board4();
const xs=S.board4.lines.map(l=>l.x);
T('4 terminals',xs.length===4);
T('terminal spacing >=680',xs.every((x,i)=>i===0||x-xs[i-1]>=680));
T('first terminal clear of spawn',xs[0]>=400);
T('phone clear of last terminal >=200',
  S.board4.phone.x-xs[3]>=200);
T('world fits phone + margin',S.board4.phone.x<=2880-100);

/* 2 CHASE ACROSS RACK: enforcer left of terminal, player right,
   same lane as rack. Must route around and reach attack range,
   never freeze at rack edge. Track worst stall. */
for(let li=0;li<4;li++){
  ({S,p}=board4());
  const line=S.board4.lines[li];
  Object.assign(p,{x:line.x+230,y:line.y,face:-1,hp:9999});
  const [a,b]=S.enemies;
  Object.assign(a,{x:line.x-230,y:line.y,mode:'chase',side:-1,rank:0});
  Object.assign(b,{x:120,y:486,mode:'chase',side:-1,cooldown:99});
  let lastX=a.x,lastY=a.y,stall=0,worst=0,reached=false;
  for(let t=0;t<8;t+=.02){
    F.step(S,.02,{});
    if(Math.abs(a.x-lastX)+Math.abs(a.y-lastY)<.05){stall+=.02;
      worst=Math.max(worst,stall);}else stall=0;
    lastX=a.x;lastY=a.y;
    if(Math.abs(a.x-p.x)<=130&&Math.abs(a.y-p.y)<=40){reached=true;break;}
    if(a.mode==='windup'||a.mode==='attack'){reached=true;break;}
  }
  T('chase crosses rack line '+(li+1)+' reaches player',reached);
  T('no freeze >0.6s at rack line '+(li+1),worst<=0.6);
}
/* reverse direction */
({S,p}=board4());
let line=S.board4.lines[2];
Object.assign(p,{x:line.x-230,y:line.y,face:1,hp:9999});
let [a,b]=S.enemies;
Object.assign(a,{x:line.x+230,y:line.y,mode:'chase',side:1,rank:0});
Object.assign(b,{x:2700,y:486,mode:'chase',side:1,cooldown:99});
run(S,8);
T('chase crosses rack right-to-left',
  Math.abs(a.x-p.x)<=150||a.mode==='windup'||a.mode==='attack');

/* 3 TWO ENFORCERS + separation at a rack: both get through */
({S,p}=board4());line=S.board4.lines[1];
Object.assign(p,{x:line.x+260,y:line.y,face:-1,hp:9999});
[a,b]=S.enemies;
Object.assign(a,{x:line.x-260,y:line.y,mode:'chase',side:-1});
Object.assign(b,{x:line.x-340,y:line.y+30,mode:'chase',side:-1});
run(S,10);
T('both enforcers clear the rack',
  a.x>line.x+40&&b.x>line.x+10); /* b hovers rank-1 slot past rack */

/* 4 DECOY slot beyond a rack: enforcer reaches noise side + releases */
({S,p}=board4());line=S.board4.lines[1];
Object.assign(p,{x:line.x-160,y:line.y,face:1,hp:9999});
[a,b]=S.enemies;
Object.assign(a,{x:line.x-420,y:line.y,mode:'chase',side:-1});
Object.assign(b,{x:120,y:486,mode:'chase',side:-1,cooldown:99});
T('decoy throws across rack',F.action(S,'decoy')===true);
run(S,12);
T('decoy enforcer not frozen at rack',a.mode!=='decoy');
T('decoy noise cleared',!S.board4.decoyNoise);

/* 5 SPAWNS never inside a rack zone */
({S,p}=board4());
T('initial enforcers clear of racks',S.enemies.every(e=>
  S.board4.lines.every(l=>Math.abs(e.x-l.x)>=110)));
for(let px=240;px<=2700;px+=240){
  ({S,p}=board4());p.x=px;
  /* force pressure spawns via hacked count + cull */
  S.enemies.forEach(e=>{e.mode='dead';e.deadT=99;});
  run(S,3);
  const fresh=S.enemies.filter(e=>e.mode!=='dead');
  T('pressure spawn clear px='+px,fresh.every(e=>
    S.board4.lines.every(l=>Math.abs(e.x-l.x)>=54||
      Math.abs(e.y-l.y)>=44)));
}

/* 6 HACK still works at spread terminals; enforcer can reach hacker */
({S,p}=board4());line=S.board4.lines[0];
Object.assign(p,{x:line.x,y:line.y,face:1,hp:9999});
[a,b]=S.enemies;
Object.assign(a,{x:line.x-420,y:line.y,mode:'chase',side:-1,cooldown:0});
Object.assign(b,{x:2700,y:486,mode:'chase',side:1,cooldown:99});
S.attackGap=0;
let threatened=false;
for(let t=0;t<7;t+=.02){F.step(S,.02,{hack:true});
  if(a.mode==='windup'||a.mode==='attack'||Math.abs(a.x-p.x)<=130)
    threatened=true;}
T('enforcer reaches hacker at terminal',threatened);

/* 7 version + brief wired */
T('v231 in dev-fight',df.includes('v231'));
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
const main=fs.readFileSync(path.join(R,'js/main.js'),'utf8');
T('index v231',idx.includes('VERSION v231'));
T('sw v231',sw.includes('jack-in-v231'));
T('main loads dev-fight v231',main.includes('dev-fight.js?v=231'));
const md=fs.existsSync(path.join(R,'docs/XTRIX_BEST_SPRITES.md'))?
  fs.readFileSync(path.join(R,'docs/XTRIX_BEST_SPRITES.md'),'utf8'):'';
T('sprite MD present + locks',md.includes('head-to-boots')&&
  md.includes('magenta')&&md.includes('TEST FIRST'));

console.log(pass+' passed, '+fail.length+' failed'+
  (fail.length?': '+fail.join(' | '):''));
process.exit(fail.length?1:0);
