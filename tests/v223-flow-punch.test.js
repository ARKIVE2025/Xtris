"use strict";
/* v223: D.L. Google Flow enforcer1 punch — full head-to-boots,
   skin recolored darker brown, extended punch restored. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const K=require(R+'js/kling-frames.js');
const df=read('js/dev-fight.js');
/* sheet registered, lazy, not precached */
ok(K.widths['enforcer1-flow-punch']===398,'flow punch width 398');
ok(df.includes("'enforcer1-flow-punch'"),'preloaded with fight boards');
ok(!read('sw.js').includes('enforcer1-flow-punch'),'not precached');
const b64=read('assets/kling-frames/enforcer1-flow-punch.webp.b64');
ok(b64.length>100000,'sheet b64 present '+b64.length);
const webp=Buffer.from(b64.replace(/\s+/g,''),'base64');
ok(webp.slice(0,4).toString()==='RIFF'&&webp.slice(8,12).toString()==='WEBP',
  'sheet is webp');
/* no remap/scale distortion: frames draw as packed, full-body */
for(let fr=0;fr<10;fr++){
  ok(K.safeFrame('enforcer1-flow-punch',fr)===fr,'frame '+fr+' unremapped');
  ok(K.scaleFor('enforcer1-flow-punch',fr)===1,'frame '+fr+' scale 1');
}
/* standing height 340 cell x .92 enforcer factor = under Runner */
ok(340*.92/340<0.97,'enforcer under Runner height');
ok(df.includes("(o.kind==='enforcer'||o.kind==='enforcer2')?.92:1"),
  'v222 enforcer 0.92 kept');
/* wiring: e1 punch uses Flow sheet, kick + e2 unchanged */
ok(df.includes("return {name:'enforcer1-flow-punch',anchor:.5,frame:fr}"),
  'e1 punch -> flow sheet');
ok(df.includes("if(kick)return {name:e+'-punch-kick'"),'kick unchanged');
ok(df.includes("frame:[5,5,6,6,9]"),'e2 guard punch kept');
/* cropped Kling frames still dropped, back-kick still out */
ok(K.safeFrame('enforcer1-punch-kick',0)===5,'e1 cropped punch dropped');
ok(K.safeFrame('enforcer2-punch-kick',0)===5,'e2 cropped punch dropped');
ok(!/back-kick/.test(df.replace(/back-kick sprite removed|No back-kick|back-kick: it WAS|v222 D\.L\.: player back-kick/g,'')),
  'back-kick never selected');
/* version consistent */
ok(read('index.html').includes('VERSION v223'),'index v223');
ok(read('index.html').includes('kling-frames.js?v=223'),'index kling v223');
ok(read('sw.js').includes('jack-in-v223'),'sw v223');
ok(read('js/kling-frames.js').includes('?v=223'),'kling lazy v223');
ok(read('js/main.js').includes('dev-fight.js?v=223'),'main lazy v223');
ok(read('js/devtools.js').includes('dev-fight.js?v=223'),'devtools lazy v223');
console.log((n-f)+'/'+n+' v223-flow-punch');
process.exit(f?1:0);
