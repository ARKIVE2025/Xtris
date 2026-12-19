"use strict";
/* v221: D.L. phone video — size issue not fixed, legs cut off.
   Cropped close-up frames (knees/shins at cell bottom) dropped;
   draw remaps to full-body frames only. No cropped frame may
   ever be drawn; drawn heights match Runner standing ~340. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const K=require(R+'js/kling-frames.js');
const CROPPED={'enforcer1-punch-kick':[0,1,2,3,4],
 'enforcer2-punch-kick':[0,1,2,3,4],
 'enforcer1-hurt-broken':[0,1,7,8,9],'male-block-parry':[0,1,2,3,4,5]};
for(const name in CROPPED)for(let fr=0;fr<10;fr++){
  const safe=K.safeFrame(name,fr);
  ok(!CROPPED[name].includes(safe),name+' f'+fr+' -> cropped '+safe);
}
/* drawn height (cell body h * scale / 340) near 1 standing */
const H={'enforcer1-punch-kick':{5:336,6:333,7:293,8:302,9:299},
 'enforcer2-punch-kick':{5:300,6:291,7:289,8:295,9:305},
 'male-block-parry':{6:312,7:293,8:316,9:321}};
for(const name in H)for(const fr in H[name]){
  const frac=H[name][fr]*K.scaleFor(name,+fr)/340;
  ok(frac>0.85&&frac<1.08,name+' f'+fr+' height frac '+frac.toFixed(2));
}
/* kneel ~0.60-0.72 standing, both enforcers */
[267,286,292,284].forEach((h,i)=>{const fr=h*K.scaleFor('enforcer1-hurt-broken',i+2)/340;
  ok(fr>0.60&&fr<0.72,'e1 kneel frac '+fr.toFixed(2));});
[178,182,193,189].forEach((h,i)=>{const fr=h*K.scaleFor('enforcer2-hurt-broken',i+4)/340;
  ok(fr>0.60&&fr<0.72,'e2 kneel frac '+fr.toFixed(2));});
const df=read('js/dev-fight.js');
ok(df.includes("frame:[5,5,6,6,9]"),'enforcer punch full-body guard frames');
ok(!df.includes("frame:ff(pr2,kick?5:0,kick?9:4)"),'no cropped punch range');
ok(read('index.html').includes('VERSION v222'),'index v221');
ok(read('sw.js').includes("jack-in-v222"),'sw v221');
ok(read('js/kling-frames.js').includes('?v=222'),'kling lazy v221');
ok(read('js/main.js').includes('dev-fight.js?v=222'),'main lazy v221');
console.log((n-f)+'/'+n+' v221-size-legs');
process.exit(f?1:0);
