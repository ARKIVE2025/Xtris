"use strict";
/* v295 D.L.: Xtrix Arts obtained sizes too large — audit all
   FLOW poses, scale match player. Measured visible body
   (alpha bbox top above feet, arena drawn scale): standing
   Runner 230/231, enforcer 214 (.92). Flow uprights drew up
   to 257 (runnerM guardbreak +12%). Per-pose scale targets
   upright .97x standing, leaning .92x, crouch .78x, low
   .60x, never upscale. Enforcer2 flow set is shared male
   art — gated off her entirely. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const df=read('js/dev-fight.js'),idx=read('index.html'),
  sw=read('sw.js'),main=read('js/main.js');

global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>'runnerM'};
global.XtrixFlowArt={
  runnerM:{dodge:{ax:1,ay:2,src:'flow-dodge'}},
  enforcer:{guard:{ax:1,ay:2,src:'flow-guard'}},
  enforcer2:{guard:{ax:1,ay:2,src:'flow-male-shared'}}};
const F=require(R+'js/dev-fight.js');
const art={runnerM:{idle:{ax:1,ay:264,src:'idle'}},
  enforcer:{idle:{ax:1,ay:273,src:'idle'}},
  enforcer2:{idle:{ax:1,ay:266,src:'e2-idle'}}};
let a=F.artPose(art,'runnerM','dodge');
ok(a&&a.flow===true&&a.entry.src==='flow-dodge','flow pose marked flow');
a=F.artPose(art,'enforcer2','guard');
ok(a&&!a.flow&&a.entry.src==='e2-idle','enforcer2 never male flow art');
a=F.artPose(art,'enforcer','guard');
ok(a&&a.flow===true,'enforcer flow pose kept');

/* measured tops -> corrected tops within pose-type band */
const TOPS={
 runnerM:{parry:237,palm:242,elbow:233,sweep:136,dodge:177,
   takedown:190,guardbreak:257,flowstep:244},
 runnerF:{parry:237,palm:232,elbow:225,sweep:152,dodge:200,
   takedown:182,guardbreak:231,flowstep:232},
 enforcer:{guard:217,strike:215,broken:198,kneel:139,
   stagger:210,windupLow:151,parried:200,chase:206}};
const STAND={runnerM:230,runnerF:231,enforcer:214};
const KIND={parry:.97,palm:.97,elbow:.97,guardbreak:.97,
  flowstep:.97,guard:.97,strike:.97,stagger:.97,chase:.97,
  broken:.92,parried:.92,dodge:.78,takedown:.78,sweep:.60,
  kneel:.60,windupLow:.60};
for(const who in TOPS)for(const pose in TOPS[who]){
  const sc=F.flowPoseScale(who,pose);
  ok(sc<=1&&sc>=.85,who+' '+pose+' scale sane '+sc);
  const drawn=TOPS[who][pose]*sc,target=STAND[who]*KIND[pose];
  ok(Math.abs(drawn-target)<=7,
    who+' '+pose+' drawn '+drawn.toFixed(0)+' vs target '+target.toFixed(0));
  ok(drawn<=STAND[who]+2,who+' '+pose+' never over standing');
}
ok(F.flowPoseScale('enforcer2','guard')===1,'no enforcer2 flow scale (gated)');
ok(df.includes('art.flow?flowPoseScale(art.who,art.pose):1'),
  'draw applies flow pose scale');
/* grab scale from v294 survives alongside */
ok(df.includes("grabSc=S.artRunner==='runnerF'?.98:1.08"),'v294 grab scale intact');
ok(df.includes("stagedKind==='enforcer2'"),'v294 staged gate intact');

ok(idx.includes('VERSION v295')&&idx.includes('>v295<'),'index v295');
ok(sw.includes('jack-in-v295'),'SW v295');
ok(main.includes('js/dev-fight.js?v=295'),'dev-fight query v295');
ok(main.includes('js/flow-art.js?v=295'),'flow-art query v295');
console.log(`v295-xtrix-arts-pose-scale ${n-f}/${n}`);
process.exit(f?1:0);
