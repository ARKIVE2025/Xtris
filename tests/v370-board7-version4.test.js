/* v370 Board 7 version-4 console + version-1 sprites + NPC sheets. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
let pass=0,fail=0;
function ok(c,name){if(c){pass++;}else{fail++;console.log('FAIL',name);}}
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const b7=read('js/board7.js'),art=read('js/board7-art.js'),idx=read('index.html'),sw=read('sw.js');
ok(read('js/version.js').includes("'v370'"),'version v370 single source');
ok(idx.includes('js/board7.js?v=370'),'board7 query v370');
ok(!idx.includes('board7-art'),'art lazy not in index');
ok(!sw.includes('board7-art'),'art never precached');
ok(b7.includes("sc.src='js/board7-art.js?v=370'"),'lazy load v370');
ok(b7.includes('TEST / NOT APPROVED'),'TEST label kept');
ok(b7.includes('canOpen'),'gate kept');
ok(b7.includes('computeLayout'),'contained layout');
ok(b7.includes('MON_RECT')&&b7.includes('LUNA_RECT')&&b7.includes('HACK_RECT')&&b7.includes('ICON_RECT'),'pictured rects');
ok(b7.includes('npcM')&&b7.includes('npcF'),'NPC sheets in monitors');
ok(b7.includes('never Runners (Lock #5)'),'NPC not Runner note');
ok(b7.includes('XtrixRunnerSprites'),'existing Runners other monitors');
ok(b7.includes("sprite-hack")&&b7.includes("'sprite'+(Math.floor(t*7)%8)"),'v1 sprite strip animates');
ok(b7.includes('renderPanel')&&b7.includes('panelOpen'),'words in Luna panel');
ok(!b7.includes('b7-head')&&!b7.includes('b7-side'),'old clipped header/side gone');
const keys=['console','office','hotel','vault','roof','grid','modal','luna','hack',
 'sprite0','sprite7','sprite-hack','npcM0','npcM3','npcF0','npcF3'];
const pack=JSON.parse(art.slice(art.indexOf('=')+1).replace(/;\s*$/,''));
keys.forEach(k=>{ok(!!pack[k],'art '+k);
 const buf=Buffer.from(pack[k].split(',')[1],'base64');
 ok(buf.slice(0,4).toString()==='RIFF'&&buf.slice(8,12).toString()==='WEBP','webp '+k);});
ok(art.length<900000,'lazy pack <900KB ('+art.length+')');
/* layout: identical image contained whole, all rects on screen */
global.window=global;
const src=b7.replace("if(typeof module!=='undefined'&&module.exports){module.exports=Pure;return;}","");
eval(src);
[[844,390],[932,430],[667,375]].forEach(([w,h])=>{
 const L=XtrixBoard7._layout(w,h);
 ok(L.x>=-0.5&&L.y>=-0.5&&L.x+L.w<=w+0.5&&L.y+L.h<=h+0.5,'contained '+w+'x'+h);
 ok(Math.abs(L.w/L.h-1672/941)<0.01,'identical aspect '+w);
 XtrixBoard7._rects.MON_RECT.concat([XtrixBoard7._rects.LUNA_RECT,XtrixBoard7._rects.HACK_RECT])
  .forEach((r,i)=>ok(L.x+r[2]*L.s<=w+0.5&&L.y+r[3]*L.s<=h+0.5,'rect on screen '+w+' #'+i));
});
/* economy fully playable */
const B=require(path.join(root,'js/board7.js'));
let s=B.fresh();s.data=10000;
ok(B.manualHack(s)>=1,'hack earns');
ok(B.buyGen(s,'phone')&&B.buyGen(s,'terminal'),'upgrades buy');
ok(B.buyMonitor(s)&&s.monitors===2,'monitor buy');
ok(B.dps(s)>0,'idle dps');
let ev=B.tick(s,2);ok(Array.isArray(ev),'tick events');
ok(B.emergency(s,'scramble'),'scramble');
s.freed=20;ok(B.prestigeGain(s)>=1&&B.prestige(s)&&s.writeAccess>=1,'prestige');
ok(B.WIN_FREED===10000,'10,000 test win only (v409)');
console.log('v370 board7 version4: '+pass+'/'+(pass+fail));
process.exit(fail?1:0);
