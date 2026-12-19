/* v181: capability demonstrations show once, manual replay */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let n=0,f=0;
const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const b2=read('js/board2.js'),idx=read('index.html'),sw=read('sw.js');
ok(b2.includes("localStorage.getItem('xtrix-cap-demo')==='seen'"),
  'capability demo seen flag persisted');
ok(b2.includes("localStorage.setItem('xtrix-cap-demo','seen')"),
  'seen flag written');
ok(b2.includes('else if(capDemoSeen(st))'),'seen = no auto-start teach');
ok(b2.includes('st.claimed[1]'),'claimed capability counts as seen');
ok(b2.includes('capDemoMarkSeen(); /* watched or skipped'),
  'finish/skip marks seen');
ok(b2.includes('REPLAY DEMONSTRATION'),'manual replay available');
ok(b2.includes('REPLAY XTRIX ARTS DEMO'),'manual Arts replay after Board 4');
ok(b2.includes("localStorage.getItem('xtrix-arts-demo')==='seen'"),
  'Arts demo seen flag persisted');
ok(b2.includes('session.capReplay'),'replay returns to summary');
ok(idx.includes('VERSION v191')&&sw.includes('jack-in-v191'),'v181 wired');
console.log((n-f)+'/'+n+' v181 demo-once');
process.exit(f?1:0);
