/* v369 Board 7 concept graphics — art pack + wiring gates. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
let pass=0,fail=0;
function ok(c,name){if(c){pass++;}else{fail++;console.log('FAIL',name);}}
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const b7=read('js/board7.js'),art=read('js/board7-art.js'),idx=read('index.html'),sw=read('sw.js');

ok(read('js/version.js').includes("'v369'"),'version v369 single source');
ok(idx.includes('js/board7.js?v=369'),'board7 query v369');
ok(!idx.includes('board7-art'),'art pack not in index (lazy)');
ok(!sw.includes('board7-art'),'art pack never precached');
ok(b7.includes("sc.src='js/board7-art.js?v=369'"),'lazy load on TEST open');
ok(b7.includes('TEST / NOT APPROVED'),'still TEST labelled');
ok(b7.includes('canOpen'),'dev/admin gate kept');

const keys=['console','office','hotel','vault','roof','grid','modal','luna',
 'hack','hack-glow','sector','icon-phone','icon-terminal','icon-runner',
 'icon-chair','icon-modal','icon-write','icon-offline','icon-warn'];
keys.forEach(k=>ok(art.includes('"'+k+'": "data:image/webp;base64,'),'art '+k));
ok(art.length<600000,'art pack under 600KB ('+art.length+')');
/* every packed asset decodes as webp */
const pack=JSON.parse(art.slice(art.indexOf('=')+1).replace(/;\s*$/,''));
keys.forEach(k=>{const buf=Buffer.from(pack[k].split(',')[1],'base64');
  ok(buf.slice(0,4).toString()==='RIFF'&&buf.slice(8,12).toString()==='WEBP','webp '+k);});

/* wiring: interiors, bezel/glass, sprites, pops, warning, side panel */
['artImg(m.id)','roundRect','createLinearGradient','scanlines',
 'XtrixNpcSprites','XtrixRunnerSprites','XtrixAgentSprites',
 "pose=state.cycle[i]>0.72?'hack'",'icon-warn','shadowBlur',
 'b7-luna','hack-glow','icon-write','SECTOR MAP','artImg(\'console\')'
].forEach(t=>ok(b7.includes(t),'wired '+t));
/* cast keys exist in npc pack */
global.window=global;require(path.join(root,'js/npc-sprites.js'));
['office01','office02','office03','office05','security01','bellhop',
 'concierge','housekeeping','guest','guest02','guest03']
 .forEach(k=>ok(!!XtrixNpcSprites[k],'cast '+k));
/* economy untouched */
const B=require(path.join(root,'js/board7.js'));
let s=B.fresh();ok(B.manualHack(s)>=1,'hack still earns');
ok(B.WIN_FREED===10000,'10,000 test win only (v409)');
console.log('v369 board7 graphics: '+pass+'/'+(pass+fail));
process.exit(fail?1:0);
