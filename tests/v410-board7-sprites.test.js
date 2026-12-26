/* v410 Board 7 sprites: pack integrity + integration wiring +
   CODE exception + Lock #5 female-hack rejection. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
let pass=0,fail=0;
function ok(cond,label){if(cond){pass++;}else{fail++;console.log('FAIL',label);}}
const pack=read('js/board7-sprites.js');
const b7=read('js/board7.js');
const idx=read('index.html');
const ver=read('js/version.js');
ok(ver.includes("XTRIX_VERSION='v410'"),'version v410');
ok(idx.includes('js/board7.js?v=410'),'index board7 query v410');
ok(pack.includes('window.XtrixBoard7Sprites='),'pack global');
const m=pack.match(/window\.XtrixBoard7Sprites=(\{.*\});/s);
ok(!!m,'pack JSON parseable');
const sprites=m?JSON.parse(m[1]):{};
const names=Object.keys(sprites);
ok(names.length>=70,'sprite count >=70 ('+names.length+')');
['rm-idle','rm-walk0','rm-hack','rm-crouch','rf-idle','rf-walk0','rf-kick','rf-block',
 'npc-office-m','npc-hotel-f','npc-vault-m','npc-builder','agent-walk0','agent-glitch',
 'enf-walk','enf-punch','enf-down','prop-desk','prop-counter','prop-rotary','prop-arch',
 'prop-servers','prop-camera','prop-antenna','prop-watertower','prop-core','prop-locker',
 'prop-crate','prop-wallterm','prop-hologram','prop-switchboard'].forEach(n=>
  ok(typeof sprites[n]==='string'&&sprites[n].startsWith('data:image/webp;base64,'),'sprite '+n));
ok(!('rf-hack' in sprites),'Lock #5: female hack crop rejected, not packed');
ok(pack.length<700000,'pack lazy size bounded ('+pack.length+')');
ok(b7.includes("sc.src='js/board7-sprites.js?v=410'"),'lazy pack load v410');
ok(b7.includes('loadArt();loadSprites();loadLunaFeed();'),'sprites load on Board 7 open only');
ok(!idx.includes('board7-sprites'),'pack not in index/precache path');
ok(b7.includes('function drawB7(')&&b7.includes('maskOf(im,maskColor)'),'CODE mask silhouette path');
ok(b7.includes("sex==='f'?null:[p+'hack',0.74]"),'female hack falls back to existing sprite');
ok(b7.includes('B7_NPC=')&&b7.includes('B7_PROPS='),'per-board cast/props tables');
ok(b7.includes("'npc-hotel-f'")&&b7.includes("'enf-walk'")&&b7.includes("'prop-core'"),'design-match cast/props');
ok(b7.includes('drawB7Runner('),'runner poses wired');
ok((b7.match(/drawB7\(/g)||[]).length>=12,'sheet sprites across sims+actors');
ok(b7.includes('monitorLabel('),'labels untouched');
console.log('v410-board7-sprites: '+pass+' PASS, '+fail+' FAIL');
process.exit(fail?1:0);
