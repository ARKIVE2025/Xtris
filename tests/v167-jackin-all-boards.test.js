const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const main=fs.readFileSync('js/main.js','utf8'),b2=fs.readFileSync('js/board2.js','utf8'),
b3=fs.readFileSync('js/board3.js','utf8'),dev=fs.readFileSync('js/devtools.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(main.includes('XtrixJackInTransition'),'shared transition exposed');
ok(main.includes('prefers-reduced-motion'),'reduced motion');
ok(main.includes('fail-safe'),'failsafe');
ok(main.includes("overlay.addEventListener('click',finish,true)"),'tap skip');
ok(b2.includes('XtrixJackInTransition'),'board2 entry');
ok(b3.includes('XtrixJackInTransition'),'board3 entry');
ok(dev.includes('XtrixJackInTransition(enter,{fast:true})'),'dev/board4 fast');
ok(main.includes('jackInTransition(open2)'),'act2 entry');
ok(sw.includes('jack-in-v167')&&idx.includes('v=167'),'version v167');
console.log(`v167-jackin ${n-f}/${n}`);process.exit(f?1:0);
