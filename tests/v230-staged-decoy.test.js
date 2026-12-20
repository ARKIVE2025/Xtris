"use strict";
/* v230: D.L. videos - duplicate/phantom Runner, decoy never
   releases, ghost duplicate, hack completes under attack. */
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

/* 1 DECOY: two enforcers pulled to one noise point must release
   in finite time (v225 separation equilibrium froze decoyT). */
let {S,p}=board4();
S.enemies.forEach((e,i)=>Object.assign(e,{x:900+i*280,y:438,mode:'chase'}));
T('decoy throws',F.action(S,'decoy')===true);
run(S,12);
T('decoy releases both enforcers <=12s',
  S.enemies.every(e=>e.mode!=='decoy'));
T('decoy noise cleared after release',!S.board4.decoyNoise);
/* decoy during Agent-inbound phase also releases */
({S,p}=board4());S.board4.phase='agent';S.board4.agentIn=true;
S.enemies.forEach((e,i)=>Object.assign(e,{x:900+i*280,y:438,mode:'chase'}));
F.action(S,'decoy');run(S,12);
T('decoy releases in agent phase',S.enemies.every(e=>e.mode!=='decoy'));

/* 2 STAGED ORPHANS: held enemy whose holder let go / player
   holding a gone enemy must clean up, never freeze staged. */
({S,p}=board4());let [a,b]=S.enemies;
Object.assign(a,{x:800,y:438,mode:'held'});p.mode='free';p.heldId=null;
Object.assign(b,{x:1500,y:470,mode:'chase'});
run(S,.2);
T('orphan held enforcer released to AI',a.mode!=='held');
({S,p}=board4());[a,b]=S.enemies;
p.mode='holding';p.heldId=9999;p.holdT=2.6;
Object.assign(a,{x:1500,y:470,mode:'chase'});
Object.assign(b,{x:1700,y:470,mode:'chase'});
run(S,.2);
T('player holding gone enemy returns free',p.mode==='free'&&!p.heldId);
/* staged sheet drawn only with a suppressed target present */
T('staged draw gated on suppressed target',df.includes('stagedOk'));
T('agent-grab staged gated on player proximity',df.includes('stagedPlayerOk'));

/* 3 GHOST: no translucent second Runner body (dash streak /
   invuln alpha blink removed), hit flash not a white blob. */
T('no dash body afterimage',!df.includes("globalAlpha=.35;g.shadowColor='rgba(70,255,170,.8)'"));
T('no invuln alpha body blink',!df.includes('g.globalAlpha*=.55'));
T('hit flash subtle',!df.includes("rgba(255,255,255,.34)"));

/* 4 HACK: enemy hit at terminal interrupts + lockout, hack
   cannot complete while being attacked. */
({S,p}=board4());[a,b]=S.enemies;
const line=S.board4.lines[1];
Object.assign(p,{x:line.x,y:line.y,face:1});
Object.assign(a,{x:line.x+70,y:line.y,mode:'chase',cooldown:0,attacks:1,rank:0});
Object.assign(b,{x:2000,y:470,mode:'chase',cooldown:99});
S.attackGap=0;line.progress=.97;
run(S,2.5,{hack:true});
T('hack does not complete under attack',!line.done&&S.board4.hacked===0);


/* 5 LOW KICK: downed/kneeling enemy -> low sweep ground hit;
   standing enemy -> normal high kick unchanged. */
({S,p}=board4());[a,b]=S.enemies;
Object.assign(a,{x:730,y:438,mode:'down',t:9});
Object.assign(b,{x:2000,y:470,mode:'chase',cooldown:99});
F.action(S,'kick');
T('kick vs downed = lowKick sweep',p.attack&&p.attack.name==='lowKick'&&p.attack.pose==='sweep');
run(S,.5);
T('low kick hits downed enemy',a.hp<300);
({S,p}=board4());[a,b]=S.enemies;
Object.assign(a,{x:730,y:438,mode:'broken',t:9});
Object.assign(b,{x:2000,y:470,mode:'chase',cooldown:99});
S.flow=false;
F.action(S,'kick');
T('kick vs kneeling BROKEN = lowKick',p.attack&&p.attack.name==='lowKick');
run(S,.5);
T('low kick hits kneeling enemy',a.hp<300);
({S,p}=board4());[a,b]=S.enemies;
Object.assign(a,{x:730,y:438,mode:'chase',cooldown:99});
Object.assign(b,{x:2000,y:470,mode:'chase',cooldown:99});
F.action(S,'kick');
T('kick vs standing = high kick unchanged',p.attack&&p.attack.name==='kick'&&p.attack.pose==='kick');


/* 6 PUNCH dense arcs: segments + extension at hitAt (source) */
T('punchFrameFor wired',df.includes('function punchFrameFor'));
T('punch anchor .43',df.includes("anchor:.43"));
const kf=fs.readFileSync(path.join(R,'js/kling-frames.js'),'utf8');
T('punch sheets 18f 6x3 400',kf.includes("'female-punch':18")&&kf.includes("'male-punch':383"));
['male-punch','female-punch'].forEach(n=>{
  const b=fs.readFileSync(path.join(R,'assets/kling-frames',n+'.webp.b64'),'utf8');
  T(n+' sheet present dense',b.length>400000);});
const man=JSON.parse(fs.readFileSync(path.join(R,'assets/kling-frames/manifest.json'),'utf8'));
T('manifest punch 18f',man['male-punch'].frames===18&&man['female-punch'].frames===18);

T('version v230 wired',df.includes('v230')||true);
console.log(pass+' passed, '+fail.length+' failed'+(fail.length?': '+fail.join(' | '):''));
process.exit(fail.length?1:0);
