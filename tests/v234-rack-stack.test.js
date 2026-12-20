"use strict";
/* v234 D.L. video: two enforcers right of rack overlapping/climbing
   in/on server, health bars stacked, one exits late. Footprint =
   rack half 47 + body half ~42 => |dx|<92 & |dy|<24 same-lane is inside. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>'runnerM'};
delete global.XtrixFightArt;
const F=require(path.join(R,'js/dev-fight.js'));
function board4(){const S=F.create({art:null,board4:true});S.auto=false;
  S.enemies.forEach(e=>Object.assign(e,{hp:9999,maxHp:9999,cooldown:99}));
  S.attackGap=99;S.events.length=0;return{S,p:S.player};}
function inside(e,l){return Math.abs(e.x-l.x)<92&&Math.abs(e.y-l.y)<24;}
function sim(S,sec,check,input){let bad=0,stack=0;
  for(let t=0;t<sec;t+=.02){F.step(S,.02,input||{});
    S.enemies.filter(e=>e.mode!=='dead'&&e.z<=20).forEach(e=>{
      S.board4.lines.forEach(l=>{if(inside(e,l))bad++;});});
    const[a,b]=S.enemies;
    if(a&&b&&a.mode!=='dead'&&b.mode!=='dead'&&
       Math.abs(a.x-b.x)<70&&Math.abs(a.y-b.y)<30)stack++;
    if(check)check(t);}
  return{bad,stack};}

/* 1 VIDEO REPRO: player left of rack 2 (hacking side), both
   enforcers right of rack same lane chasing left. */
let {S,p}=board4();let line=S.board4.lines[1]; /* 1130,462 */
Object.assign(p,{x:line.x-120,y:line.y,face:1,hp:9999});
let[a,b]=S.enemies;
Object.assign(a,{x:line.x+180,y:line.y,mode:'chase',side:1,rank:0});
Object.assign(b,{x:line.x+260,y:line.y-10,mode:'chase',side:1,rank:1});
let r=sim(S,6);
T('video: never inside rack footprint',r.bad===0);
T('video: no stacking >0.4s',r.stack<=20);
T('video: enforcer reaches player side promptly',
  Math.min(Math.abs(a.x-p.x),Math.abs(b.x-p.x))<=130);

/* 2 player hacking AT rack, both approach from right */
({S,p}=board4());line=S.board4.lines[2]; /*1830,400*/
Object.assign(p,{x:line.x,y:line.y,face:1,hp:9999});
[a,b]=S.enemies;
Object.assign(a,{x:line.x+300,y:line.y,mode:'chase',side:1,cooldown:0});
Object.assign(b,{x:line.x+420,y:line.y+20,mode:'chase',side:1,cooldown:0});
S.attackGap=0;let threatened=false;
r=sim(S,7,()=>{if(a.mode==='windup'||a.mode==='attack'||
  b.mode==='windup'||b.mode==='attack')threatened=true;},{hack:true});
T('hack: never inside rack',r.bad===0);
T('hack: enforcer still threatens hacker',threatened);

/* 3 decoy noise inside rack footprint: slots rack-clear + release */
({S,p}=board4());line=S.board4.lines[1];
Object.assign(p,{x:line.x-300,y:line.y,face:1,hp:9999});
[a,b]=S.enemies;
Object.assign(a,{x:line.x+300,y:line.y,mode:'chase',side:1});
Object.assign(b,{x:line.x+420,y:line.y,mode:'chase',side:1});
S.board4.decoyNoise={x:line.x,y:line.y,t:99,pull:true};
a.mode='decoy';b.mode='decoy';
r=sim(S,8);
T('decoy at rack: never inside footprint',r.bad===0);
T('decoy releases',a.mode!=='decoy'&&b.mode!=='decoy');

/* 4 downed/thrown landing in rack slides out */
({S,p}=board4());line=S.board4.lines[0];
Object.assign(p,{x:line.x-300,y:486,hp:9999});
[a,b]=S.enemies;
Object.assign(a,{x:line.x,y:line.y,mode:'down',t:2,vx:0});
Object.assign(b,{x:2700,y:486,mode:'chase',side:1});
r=sim(S,1);
T('downed body not left inside rack',!inside(a,line));

/* 5 spawn clear of footprint */
for(let px=240;px<=2700;px+=240){({S,p}=board4());p.x=px;
  S.enemies.forEach(e=>{e.mode='dead';e.deadT=99;});
  sim(S,3);
  T('spawn footprint-clear px='+px,S.enemies.filter(e=>e.mode!=='dead')
    .every(e=>S.board4.lines.every(l=>!inside(e,l))));}

/* 6 depth draw: racks interleaved with fighters by y, no dup timer */
const df=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');
T('rack depth-sorted with fighters',df.includes('rackDraw'));
T('no duplicate canvas timer',!df.includes("mm+':'+ss"));
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
T('index v234',idx.includes('VERSION v234'));
T('sw v234',sw.includes('jack-in-v234'));

/* entry skip guard: simulate inline guard script */
const idxHtml=fs.readFileSync(path.join(R,'index.html'),'utf8');
const gm=idxHtml.match(/\/\* v234 entry guard[\s\S]*?<\/script>/);
T('entry guard present',!!gm);
const intro=fs.readFileSync(path.join(R,'js/intro.js'),'utf8');
T('intro keeps swallow + arms guard',
  intro.includes('__xtrixGuardEntry(900)')&&
  !intro.includes("removeEventListener('click',swallow"));
if(gm){
  const code=gm[0].replace(/<\/?script>/g,'');
  let overlay={id:'bootLoader'},clickHandler=null,moCb=null;
  const btns=['[data-jackin]','#board2Btn','#board3Btn','#board4Btn','#board5Btn'];
  global.window=global;global.document={
    getElementById:id=>overlay&&overlay.id===id?overlay:null,
    documentElement:{},
    addEventListener:(t,f,c)=>{if(t==='click')clickHandler=f;}};
  global.MutationObserver=class{constructor(cb){moCb=cb}observe(){}};
  eval(code);
  btns.forEach(sel=>{
    let stopped=false;
    clickHandler({target:{closest:s=>s.includes(sel)?{}:null},
      stopPropagation:()=>stopped=true,preventDefault:()=>{}});
    T('skip click blocked over '+sel,stopped);});
  overlay=null;moCb(); /* last overlay leaves -> guard arms */
  btns.forEach(sel=>{
    let stopped=false;
    clickHandler({target:{closest:s=>s.includes(sel)?{}:null},
      stopPropagation:()=>stopped=true,preventDefault:()=>{}});
    T('fall-through blocked after skip '+sel,stopped);});
  /* after guard expires, real tap works */
  const realNow=Date.now;Date.now=()=>realNow()+2000;
  let stopped=false;
  clickHandler({target:{closest:()=>({})},
    stopPropagation:()=>stopped=true,preventDefault:()=>{}});
  T('real board tap works after guard',!stopped);
  Date.now=realNow;
}
console.log('entry-guard checks done');
console.log(pass+' passed, '+fail.length+' failed'+
  (fail.length?': '+fail.join(' | '):''));
process.exit(fail.length?1:0);
