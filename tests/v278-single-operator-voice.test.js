"use strict";
/* v278: D.L. "two voices playing, the 1st voice still operating".
   Only the current G voice may operate, elevator + ship only,
   boards text, and voices never stack or carry over. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
let pass=0,fail=0;
function ok(c,n){if(c){pass++;}else{fail++;console.log('FAIL',n);}}
const voice=read('js/op-voice.js'),game=read('js/game.js'),b2=read('js/board2.js'),idx=read('index.html');
ok(voice.includes("function allowed(key){return /^g[A-Z]/.test(key||'')"),'only G clips allowed');
ok(voice.includes('if(!enabled()||!allowed(key))return false;'),'old voice keys refused at the door');
ok(voice.includes('return k&&allowed(k)?k:null;'),'old text mappings refused');
ok(!voice.includes('queue.push')&&voice.includes('queued:function(){return 0;}'),'no voice queue to stack');
ok(voice.includes('stop(); /* a new line replaces'),'new line replaces old, never overlaps');
ok(voice.includes('gen++')&&voice.includes('myGen!==gen'),'pending clip cannot start after stop');
ok(!voice.includes('1.07'),'old hard-voice playback rate gone');
ok(game.includes("kind==='elevator')XtrixOpVoice.speak('gFloorClear');else XtrixOpVoice.stop();"),'elevator G voice, caught text-only + stop');
ok(!game.includes("'gotYou'")&&!game.includes("'elev'+LV.id"),'old elevator/caught clips not called');
ok(b2.includes("speak(progress.cleared?'gLessonDone':'gShipArrive')"),'ship greeting G voice');
ok(!/speak\('(b2intro|capIntro0|capChoose)'/.test(b2)&&!b2.includes("speak('b2intro'+"),'old ship clips not called');
ok((b2.match(/speak\('gCapability'/g)||[]).length>=3,'capability beats G voice');
ok(b2.includes('function close(){\n    if(root.XtrixOpVoice)root.XtrixOpVoice.stop();'),'ship voice stops on leaving ship');
ok(idx.includes('VERSION v278')&&idx.includes('op-voice.js?v=278')&&idx.includes('game.js?v=278')&&idx.includes('board2.js?v=278'),'index markers v278');
ok(read('sw.js').includes('jack-in-v278'),'sw v278');
console.log('v278 single-voice: '+pass+'/'+(pass+fail));
process.exit(fail?1:0);
