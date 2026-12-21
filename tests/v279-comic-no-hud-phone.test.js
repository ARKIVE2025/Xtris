const fs=require('fs');let n=0,f=0;const T=(d,c)=>{n++;if(!c){f++;console.log('FAIL',d)}};
const comic=fs.readFileSync('js/comic.js','utf8'),cap=fs.readFileSync('js/capability-hud.js','utf8'),
css=fs.readFileSync('css/main.css','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
T('original line1',comic.includes("Easy. You're not fully in yet."));
T('original line2',comic.includes("Signal's locking in. Listen to me before it does."));
T('original line7',comic.includes('Hide. Throw a decoy.'));
T('no changed line1',!comic.includes('I am your Operator. I stay outside'));
T('comic no OperatorHud',!comic.includes('OperatorHud.html'));
T('comic bar plain',comic.includes('<div id="comicBar">'));
T('css no comic op-hud',!css.includes('#comicBar.op-hud'));
T('phone hides comic/story',cap.includes('#comicIntro.open,.xtrix-story,.xtrix-board5'));
T('phone no offsetParent gate',!cap.includes('offsetParent!==null')&&cap.includes('getComputedStyle'));
T('surfaces boards',cap.includes("'#phaseIn','#board3','#xtrixDevFight','.b2-illusion'"));
T('phone z above fight',css.includes('#capHud{position:fixed;right:8px;top:52px;z-index:9700'));
T('markers',idx.includes('VERSION v279')&&sw.includes('jack-in-v279'));
console.log(`v279 ${n-f}/${n}`);process.exit(f?1:0);
