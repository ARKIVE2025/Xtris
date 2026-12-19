"use strict";
/* v220: D.L. gameplay video Board 4 — enforcer hurt/juggle
   giant, kneeling small vs female Runner. Frame audit:
   e1 hurt-broken kneel f2-5 close-up crops (cell kneel height
   267-292, head/torso ~1.25x) were scale 1 in v219 and hurt/
   air/thrown used kneel f3; broken played 0-9 to standing;
   down/dead standing f9 x.85. e2 kneel f4-7 true scale
   178-193 tall read small. Fix: e1 kneel x.80 (~0.67 standing
   height), e2 kneel x1.15-1.18 (~0.64), hurt/air recoil pose,
   broken kneel hold, down kneel-collapse, x.85 player only.
   Same drawFighter path: arena / Board 4 (234) / Board 5 (168). */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const K=require(R+'js/kling-frames.js');
/* kneel drawn height fraction of standing player height:
   cellHeight*scale/340 must land 0.60-0.72 for both enforcers */
const e1k=[267,286,292,284],e2k=[178,182,193,189];
e1k.forEach((h,i)=>{const fr=h*K.scaleFor('enforcer1-hurt-broken',i+2)/340;
  ok(fr>0.60&&fr<0.72,'e1 kneel f'+(i+2)+' frac '+fr.toFixed(2));});
e2k.forEach((h,i)=>{const fr=h*K.scaleFor('enforcer2-hurt-broken',i+4)/340;
  ok(fr>0.60&&fr<0.72,'e2 kneel f'+(i+4)+' frac '+fr.toFixed(2));});
/* hurt recoil frames corrected, not giant */
ok(K.scaleFor('enforcer1-hurt-broken',1)<0.8,'e1 hurt recoil scaled down');
ok(K.scaleFor('enforcer2-hurt-broken',3)===1,'e2 hurt true scale');
ok(K.scaleFor('enforcer2-hurt-broken',2)===1,'e2 air true scale');
/* contact corrections from v219 kept */
for(let i=0;i<5;i++){
  ok(K.scaleFor('enforcer1-punch-kick',i)<0.8,'e1 punch f'+i);
  ok(K.scaleFor('enforcer2-punch-kick',i)<0.85,'e2 punch f'+i);}
for(let i=5;i<10;i++){
  ok(K.scaleFor('enforcer1-punch-kick',i)>1.05,'e1 kick f'+i);
  ok(K.scaleFor('enforcer2-punch-kick',i)>1.05,'e2 kick f'+i);}
/* frame selection + down factor in dev-fight (arena/4/5 shared) */
const df=read('js/dev-fight.js'),idx=read('index.html'),
  sw=read('sw.js'),kf=read('js/kling-frames.js');
ok(df.includes("ff(clamp(1-o.t/2.2,0,1),4,7)"),'e2 broken kneel hold');
ok(df.includes("ff(clamp(1-o.t/2.2,0,1),2,5)"),'e1 broken kneel hold');
ok(df.includes("frame:e==='enforcer2'?5:4"),'down kneel-collapse');
ok(df.includes("frame:e==='enforcer2'?(o.mode==='air'?2:3):1"),
  'hurt/air recoil not kneel');
ok(df.includes("(isPlayer&&(o.mode==='down'||o.mode==='dead'))?.85:1"),
  'x.85 down factor player only');
ok(df.includes('(S.rooftop?168:234)*ds'),
  'one human height arena/Board4 234 Board5 168');
ok(!df.includes('?v=216')&&df.includes('?v=220'),'lazy queries v220');
ok(idx.includes('VERSION v220')&&idx.includes('>v220<')&&
  idx.includes('?v=220')&&!idx.includes('?v=219'),'version v220 together');
ok(sw.includes('jack-in-v220'),'SW cache v220');
ok(kf.includes('?v=220'),'kling fetch v220');
console.log(`v220-hurt-kneel-scale ${n-f}/${n}`);
process.exit(f?1:0);
