/* v185 D.L.: Board 5 in developer admin. DEV jumps for PG flow,
   rooftop waves, final jump; Board 4 cleared preset session-only.
   Cliff v184 review (Option A jump + rooftop sprites) preserved. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let n=0,f=0;
const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const dt=read('js/devtools.js'),b5=read('js/board5.js'),b2=read('js/board2.js');
const idx=read('index.html'),sw=read('sw.js'),cn=read('CHANGE_NOTES.md'),bn=read('BRUNO_GROQ_NOTES.md');
ok(dt.includes("board4:{boards:{1:true,3:true,4:true}"),'board4 preset');
ok(dt.includes("'BOARD 4 CLEARED','board4'"),'board4 cleared preset button');
ok(dt.includes("group('BOARD 5 — RETURN TO PG')"),'board5 dev group');
ok(dt.includes("'ACT 5 PG FLOW'")&&dt.includes('XtrixBoard5.start()'),'pg flow jump');
ok(dt.includes("'ROOFTOP WAVES'")&&dt.includes('XtrixBoard5.rooftop()'),'rooftop jump');
ok(dt.includes("'FINAL JUMP'")&&dt.includes('XtrixBoard5.jump(5)'),'final jump');
ok((dt.match(/setPreset\('board4'\)/g)||[]).length>=3,'jumps load preset session-only');
ok(b5.includes('function devActive()'),'board5 dev guard');
ok(b5.includes('lessonPending()&&!devActive()'),'roof ready in test mode');
ok(b5.includes("if(!devActive())try{root.localStorage.setItem('xtrix-pg-choice'"),'pg choice not written in test');
ok(b2.includes('function pgSetLesson(v){\n    if(devTest())return;'),'lesson flag not written in test');
ok(!b2.includes("if(devTest()){devOpen('build');return;}"),'arts demo runs in test mode');
ok(cn.includes('Board 5 jump Option A'),'cliff jump note preserved');
ok(cn.includes('rooftop sprite set delivered'),'cliff sprite note preserved');
ok(bn.includes('Option A integrated run-jump'),'cliff spec preserved');
ok(sw.includes('jack-in-v185'),'sw cache v185');
ok(idx.includes('VERSION v185')&&idx.includes('?v=185'),'version v185');
console.log(`v185 ${n-f}/${n}`);process.exit(f?1:0);
