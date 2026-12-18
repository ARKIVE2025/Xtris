/* XTRIX v170 Board 3 maintenance door (D.L. approved Dec 18 2026):
   walnut/brass hotel service door replaces the industrial/neon crop,
   orange box and floating label on every Board 3 floor. */
"use strict";
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const b3=fs.readFileSync(R+'js/board3.js','utf8');
const door=fs.readFileSync(R+'js/board3-door.js','utf8');
const idx=fs.readFileSync(R+'index.html','utf8');
const sw=fs.readFileSync(R+'sw.js','utf8');
let pass=0;const fail=[];
const T=(n,c)=>{c?pass++:fail.push(n);};
T('door art embedded webp data uri',/window\.XTRIX_BOARD3_DOOR='data:image\/webp;base64,/.test(door));
const b64=door.match(/base64,([A-Za-z0-9+/=]+)/)[1];
const buf=Buffer.from(b64,'base64');
T('webp magic',buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP');
T('lean art bytes <60KB',buf.length<60000);
T('board3 draws approved door',b3.includes("cachedImg('b3:maintDoor',root.XTRIX_BOARD3_DOOR)"));
T('hotel scale grounded',b3.includes('var doorH=224,doorW=108,doorY=H-90-doorH'));
T('old industrial crop gone',!b3.includes("b3Img('door')"));
T('orange box gone',!b3.includes("strokeRect(dx-64,112,128,H-202)"));
T('floating label gone',!b3.includes("'✓ LINES FIXED':'MAINTENANCE'"));
T('walnut fallback present',b3.includes("g.fillStyle='#2a1a10'"));
T('patched check kept',b3.includes("g.fillText('✓',dx,doorY+78)"));
T('objective prompt kept',b3.includes('ENTER — PATCH LINES'));
T('all four floors keep doorX',[2350,2150,2500,2250].every(x=>b3.includes('doorX:'+x)));
T('index loads door before board3',
  idx.indexOf('js/board3-door.js?v=170')>0&&
  idx.indexOf('js/board3-door.js?v=170')<idx.indexOf('js/board3.js?v=170'));
T('sw precaches door + v170 cache',sw.includes("'js/board3-door.js'")&&sw.includes('jack-in-v170'));
T('version v170 shown',idx.includes('VERSION v170'));
console.log('board3-door '+pass+'/'+(pass+fail.length)+
  (fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
