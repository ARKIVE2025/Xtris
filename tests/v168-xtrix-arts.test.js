/* v168 Xtrix Arts + all capabilities always show (D.L. Dec 18) */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const C=require('../js/capabilities.js');
ok(C.NAMES.flow==='XTRIX ARTS','display name Xtrix Arts, id flow kept');
ok(C.ALL.length===5&&C.ALL.map(c=>c.name).join()===
  'THROW,THROW+,POINT-BLANK,FASTER RUN,XTRIX ARTS','all 5 always listed');
ok(C.ALL.every(c=>c.unlock&&c.no),'every capability shows unlock condition');
ok(C.ALL[4].unlock.includes('BOARD 4'),'arts unlock after Board 4');
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const b2=fs.readFileSync(path.join(R,'js/board2.js'),'utf8');
const df=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
ok(idx.includes('XTRIX ARTS')&&idx.includes('LEARN IN CHAIR · AFTER BOARD 4')&&
  idx.includes('data-cap="flow"'),'ladder shows Xtrix Arts locked from start');
ok((idx.match(/class="capcard"/g)||[]).length===5,'ladder lists all 5');
ok(b2.includes('cap-all-list')&&b2.includes('capAllRows')&&
  b2.includes('LEARN XTRIX ARTS'),'Chair summary lists all, learn renamed');
ok(b2.includes('cap-ability-locked')&&b2.includes("'XTRIX ARTS','The fighting style"),
  'choice shows locked Xtrix Arts option');
ok(df.includes("'XTRIX ARTS'")&&df.includes('XTRIX ARTS UNLOCKS AFTER BOARD 4'),
  'fight UI renamed');
ok(!/>FLOW<|'FLOW ON|'FLOW OFF/.test(idx+b2+df),'no player-facing FLOW label left');
/* save compat: old flow:true still owned */
const st={'xtrix-capabilities-v1':JSON.stringify({v:1,flow:true,claimed:{}})};
const mem={getItem:k=>st[k]||null,setItem:(k,v)=>st[k]=String(v)};
ok(C.has('flow',mem)&&C.status({4:true},mem).flow,'old save flow owned');
ok(sw.includes('jack-in-v173')&&idx.includes('VERSION v173'),'version v173 (was v168)');
console.log(`v168-xtrix-arts ${n-f}/${n}`);process.exit(f?1:0);
