const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const main=fs.readFileSync('js/main.js','utf8'),b2=fs.readFileSync('js/board2.js','utf8'),
b5=fs.readFileSync('js/board5.js','utf8'),df=fs.readFileSync('js/dev-fight.js','utf8'),
b3=fs.readFileSync('js/board3.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
t('ship label',idx.includes('THE SHIP — THE CHAIR')&&b2.includes("topBar('THE SHIP — THE CHAIR'"));
t('gameplay button',b2.includes('BACK TO GAMEPLAY')&&b2.includes('backToGameplay'));
t('board5 click roof',main.includes('XtrixBoard5.rooftop()'));
t('no lesson gate',!b5.includes('FINISH A CHAIR LESSON FIRST'));
t('lesson ends gameplay',b2.includes('backToGameplay();\n      return;'));
t('transition scroll restore',main.includes("overlay.classList.remove('open');\n      document.body.style.overflow=''"));
t('fight dispose scroll',df.includes('backing out must never freeze page scroll'));
t('board3 close scroll',b3.includes("doc.body.style.touchAction=''"));
t('motion cycles fight',df.includes('XtrixMotion.frame(S.artRunner'));
t('version',sw.includes('jack-in-v191')&&idx.includes('?v=191'));
t('roof deck lane band',df.includes('deckTop=ARENA.minY-8')&&df.includes('building-facade-windows'));
t('roof deck lane band',df.includes('deckTop=ARENA.minY-8'));
console.log(`v191 ${p}/${p+f}`);process.exit(f?1:0);
