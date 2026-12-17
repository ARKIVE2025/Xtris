/* Regression: v69 collision dropped js/runner-engine.js from
   index.html/sw.js and the boards broke on the phone. Boards must
   stay visible, the shared engine must load before both running
   boards, and version/cache/queries must agree. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let n=0,f=0;const T=(m,c)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
const v=(sw.match(/jack-in-(v\d+)/)||[])[1];
const num=v&&v.slice(1);

T('SW cache version found',!!v);
T('version display matches SW',idx.includes('VERSION '+v)&&idx.includes('id="titleVersion">'+v+'<'));

/* board buttons present, not hidden in markup */
for(const [id,label] of [['board2Btn','BOARD 2'],['board3Btn','BOARD 3']]){
  const m=idx.match(new RegExp('<button[^>]*id="'+id+'"[^>]*>'));
  T(label+' button present',!!m&&idx.includes(label));
  T(label+' button not hidden',!!m&&!/\bhidden\b|display\s*:\s*none/.test(m[0]));
}
T('Board 1 PLAY present',/data-jackin/.test(idx)&&idx.includes('BOARD 1'));

/* shared engine loads before both running boards */
const at=s=>idx.indexOf(s);
T('engine script present',at('js/runner-engine.js?v='+num)>0);
T('engine before Board 1',at('js/runner-engine.js')<at('js/game.js'));
T('engine before Board 3',at('js/runner-engine.js')<at('js/board3.js'));
T('engine precached',sw.includes("'js/runner-engine.js'"));
T('boards depend on it',
  fs.readFileSync(path.join(R,'js/game.js'),'utf8').includes('XtrixRunner')&&
  fs.readFileSync(path.join(R,'js/board3.js'),'utf8').includes('XtrixRunner'));

/* Bruno story panels preserved */
T('story scripts present',at('js/story-art.js?v='+num)>0&&at('js/story.js?v='+num)>0);
T('story precached',sw.includes("'js/story.js'")&&sw.includes("'js/story-art.js'"));

/* cache queries for boards/css/main agree with the version */
for(const f2 of ['css/main.css','css/board2.css','css/board3.css','js/npc-sprites.js',
    'js/runner-engine.js','js/game.js','js/main.js','js/board2.js','js/board3.js',
    'js/story-art.js','js/story.js'])
  T(f2+' query v'+num,idx.includes(f2+'?v='+num));

/* engine actually loads without error and exposes the core */
{const sb={console,Math};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
 let err=null;
 try{vm.runInContext(fs.readFileSync(path.join(R,'js/runner-engine.js'),'utf8'),sb)}catch(e){err=e}
 T('engine loads clean',!err&&!!sb.XtrixRunner&&!!sb.XtrixRunner.RULES&&
   typeof sb.XtrixRunner.updateAgent==='function');}

/* v134 start-screen records; v135 moved under DEVELOPER credit */
T('records strip on start screen, guest-safe NONE YET',
  idx.includes('id="recordScore">NONE YET')&&
  idx.includes('id="recordTime">NONE YET')&&
  idx.includes('HIGHEST SCORE')&&idx.includes('FASTEST TIME'));
T('records sit under DEVELOPER HOMEY STARK, not under PLAY',
  idx.indexOf('HOMEY STARK')<idx.indexOf('class="start-records"')&&
  idx.indexOf('class="start-records"')<idx.indexOf('class="start-panel"'));
T('records read save bests, no boards listed',
  fs.readFileSync(path.join(R,'js/main.js'),'utf8').includes('refreshRecords')&&
  fs.readFileSync(path.join(R,'css/main.css'),'utf8').includes('.start-records'));

console.log('board-visibility '+(n-f)+'/'+n);
process.exit(f?1:0);
