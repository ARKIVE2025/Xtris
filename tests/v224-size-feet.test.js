"use strict";
/* v224: D.L. video size/feet still off — anatomical scale per
   action + contact anchor (rotation lift, shadow on line). */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const K=require(R+'js/kling-frames.js');
const df=read('js/dev-fight.js');
/* measured bbox heights (alpha, cell px) from sheet audit */
const BBOX={'enforcer1-hurt-broken':[332,346,267,286,292,284,320,340,336,331],
 'enforcer2-hurt-broken':[340,306,297,293,178,181,193,189,297,346],
 'enforcer1-punch-kick':[354,340,340,339,339,336,333,293,302,299],
 'enforcer1-flow-punch':[340,337,331,334,331,328,328,330,332,341]};
const drawn=(name,fr)=>BBOX[name][K.safeFrame(name,fr)]*
  K.scaleFor(name,fr)*.92; /* cell-equiv vs Runner 340 */
/* e1 hurt/air never the shin-cropped giant frame 6 */
for(let fr=0;fr<10;fr++)ok(K.safeFrame('enforcer1-hurt-broken',fr)!==6,
  'e1 hurt frame '+fr+' not cropped 6');
ok(df.includes("{name:'enforcer1-punch-kick',anchor:.5,frame:6}"),
  'e1 hurt/air = full-body guard 6');
/* kneel drawn height ~0.5-0.62 Runner, not giant torso */
for(const fr of [2,3,4,5]){
  const r=drawn('enforcer1-hurt-broken',fr)/340;
  ok(r>.48&&r<.62,'e1 kneel '+fr+' ratio '+r.toFixed(2));
  const r2=drawn('enforcer2-hurt-broken',fr+2>7?7:fr+2)/340;
  ok(r2>.48&&r2<.68,'e2 kneel ratio '+r2.toFixed(2));}
/* standing actions under Runner, near one human height */
for(const fr of [5,6]){const r=drawn('enforcer1-punch-kick',fr)/340;
  ok(r>.85&&r<.97,'e1 guard ratio '+r.toFixed(2));}
for(let fr=0;fr<10;fr++){const r=drawn('enforcer1-flow-punch',fr)/340;
  ok(r>.88&&r<.99,'flow punch '+fr+' ratio '+r.toFixed(2));}
/* kick anatomical scale down, not up */
ok(K.scaleFor('enforcer1-punch-kick',7)<1,'e1 kick scaled down');
ok(K.scaleFor('enforcer2-hurt-broken',3)>1,'e2 hurt scaled up');
/* contact: rotation lift + shadow/ring on floor line */
ok(df.includes('Math.abs(Math.sin(kp.rot))*h*.38'),'kling rotation lift');
ok(df.includes('Math.abs(Math.sin(ap2.rot))*h*.38'),'fallback rotation lift');
ok(df.includes('g.ellipse(o.x,vy+2,(o.pose'),'shadow on contact line');
ok(!df.includes('g.ellipse(o.x,vy+6,rp'),'broken ring not below floor');
/* depth scale same formula Runner/enforcer; back-kick still out */
ok(df.includes('var ds=depthScale(o.y,S.rooftop)'),'shared depth scale');
ok(!/back-kick'/.test(df),'back-kick never selected');
/* version consistent */
ok(read('index.html').includes('VERSION v224'),'index v224');
ok(read('sw.js').includes('jack-in-v224'),'sw v224');
ok(read('js/kling-frames.js').includes('?v=224'),'kling query v224');
ok(read('js/main.js').includes('dev-fight.js?v=224'),'main query v224');
console.log(`v224-size-feet ${n-f}/${n}`);process.exit(f?1:0);
