"use strict";
/* v294 D.L.: grabbing the female enforcer briefly turned her
   male + grab size. Cause: grab-throw/takedown staged Kling
   sheets bake in the MALE enforcer1 opponent; stagedSkip
   suppressed enforcer2's real body. Fix: staged sheets gated
   to enforcer1 targets; enforcer2 uses single-body fallback
   (Runner grab + her held pose). Sizes measured alpha-bbox:
   staged holding Runner 220/208, baked opponent 234 arena
   (+9% over enforcer standing 215=.92x234); staged sheets
   x.96, fallback grab pair scaled to Runner ~218/214,
   held ~214. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const df=read('js/dev-fight.js'),idx=read('index.html'),
  sw=read('sw.js'),main=read('js/main.js');
const K=require(R+'js/kling-frames.js');

/* staged-sheet gender gate */
ok(df.includes("stagedKind==='enforcer2'"),'gate on enforcer2 target');
ok(df.includes("o.mode==='holding'||o.mode==='throw'"),'gate covers holding+throw');
ok(df.includes("o.mode==='takedown'))return null"),'gate covers takedown, fallback');
ok(df.includes('p.throwKind=e.kind'),'throw remembers target kind');
ok(df.includes('p.takedownKind=e.kind'),'takedown remembers target kind');
ok(df.includes("flow&&p.takedownKind!=='enforcer2'"),'takedown fallback pose grab');
/* held body = own held pose, never walk guard / male sheet */
ok(df.includes("if(o.mode==='held')return null"),'held falls to fight-art held pose');
/* fallback grab-pair measured scale */
ok(df.includes("grabSc=S.artRunner==='runnerF'?.98:1.08"),'runner grab scale measured');
ok(df.includes("else if(!isPlayer&&o.mode==='held')grabSc=1.07"),'held scale to standing height');
ok(df.includes('var sc=h/base*grabSc'),'fallback draw applies grab scale');
/* staged sheets compromise scale: opponent 234->~225 arena */
for(const name of ['male-grab-throw','female-grab-throw',
  'male-takedown','female-takedown'])
  for(let i=0;i<10;i++)
    ok(K.scaleFor(name,i)===.96,name+' f'+i+' x.96');
/* visible-body math vs player 234 / enforcer 215 arena */
const stagedOpp=340*.96*234/340;
ok(stagedOpp>215&&stagedOpp<230,'staged opponent ~225, was 234');
const heldVis=247*(234*.92)/266*1.07; /* e2 held bbox/idle ay */
ok(Math.abs(heldVis-214)<3,'held female visible ~214 = standing');
const grabM=228*234/264*1.08,grabF=245*234/263*.98;
ok(Math.abs(grabM-218)<3&&Math.abs(grabF-214)<3,'runner grab visible ~218/214');

/* functional: grab + throw the female enforcer for real */
global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>'runnerM'};
const F=require(R+'js/dev-fight.js');
const S=F.create({}),p=S.player,e=S.enemies[0];
S.enemies=[e];p.x=640;p.y=438;p.face=1;
Object.assign(e,{kind:'enforcer2',x:700,y:438,mode:'chase',
  cooldown:99,hp:100,maxHp:100});
ok(F.action(S,'grab')===true,'grab female enforcer connects');
ok(p.mode==='holding'&&e.mode==='held','holding/held state');
ok(p.pose==='grab'&&e.pose==='held','grab/held poses, same bodies');
ok(F.action(S,'grab')===true,'second grab throws');
ok(p.mode==='throw'&&p.throwKind==='enforcer2','throw kind = enforcer2 (gate holds)');
ok(e.mode==='thrown','she is thrown, not swapped');

/* markers together; v287 icon still unmixed */
ok(idx.includes('VERSION v294')&&idx.includes('>v294<'),'index v294');
ok(sw.includes('jack-in-v294'),'SW v294');
ok(main.includes('js/dev-fight.js?v=294'),'dev-fight query v294');
ok(idx.includes('js/kling-frames.js?v=294'),'kling query v294');
console.log(`v294-female-enforcer-grab ${n-f}/${n}`);
process.exit(f?1:0);
