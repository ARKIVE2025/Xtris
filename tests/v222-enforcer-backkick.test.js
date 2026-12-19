"use strict";
/* v222: D.L. v221 verdict — enforcer still slightly too big;
   player back-kick sprite removed from action (never worked). */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const K=require(R+'js/kling-frames.js');
const df=read('js/dev-fight.js');
/* enforcer height factor in drawFighter, both kinds */
ok(df.includes("(o.kind==='enforcer'||o.kind==='enforcer2')?.92:1"),
  'enforcer 0.92 height factor');
const H={'enforcer1-punch-kick':{5:336,6:333,7:293,8:302,9:299},
 'enforcer2-punch-kick':{5:300,6:291,7:289,8:295,9:305}};
for(const name in H)for(const fr in H[name]){
  const frac=H[name][fr]*K.scaleFor(name,+fr)*.92/340;
  ok(frac<0.97&&frac>0.78,name+' f'+fr+' under Runner '+frac.toFixed(2));
}
/* kneel contact still readable, under standing */
[267,286,292,284].forEach((h,i)=>{
  const fr=h*K.scaleFor('enforcer1-hurt-broken',i+2)*.92/340;
  ok(fr>0.55&&fr<0.72,'e1 kneel frac '+fr.toFixed(2));});
/* cropped frames still never drawn */
const CROPPED={'enforcer1-punch-kick':[0,1,2,3,4],
 'enforcer2-punch-kick':[0,1,2,3,4],
 'enforcer1-hurt-broken':[0,1,7,8,9]};
for(const name in CROPPED)for(let fr=0;fr<10;fr++)
  ok(!CROPPED[name].includes(K.safeFrame(name,fr)),
    name+' f'+fr+' not cropped');
/* back-kick never selected anywhere in fight draw */
ok(!df.includes("'back-kick'")&&!df.includes('"back-kick"'),
  'no back-kick sprite selection');
ok(!df.includes('behind?'),'no behind kick branch');
ok(df.includes("close?'knee':'high-kick'"),'front kick fallback kept');
ok(df.includes("'sweep'"),'sweep kept');
/* kick damage/range/timing untouched markers */
ok(df.includes("m.name='knee'"),'knee route kept');
ok(df.includes("m.name='sweep'"),'sweep route kept');
ok(read('index.html').includes('VERSION v222'),'index v222');
ok(read('sw.js').includes('jack-in-v222'),'sw v222');
ok(read('js/kling-frames.js').includes('?v=222'),'kling lazy v222');
ok(read('js/main.js').includes('dev-fight.js?v=222'),'main lazy v222');
ok(read('js/devtools.js').includes('dev-fight.js?v=222'),'devtools lazy v222');
console.log((n-f)+'/'+n+' v222-enforcer-backkick');
process.exit(f?1:0);
