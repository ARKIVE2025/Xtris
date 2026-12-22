const fs=require('fs');let pass=0,fail=0;
const b3=fs.readFileSync('js/board3.js','utf8'),g=fs.readFileSync('js/game.js','utf8'),
il=fs.readFileSync('js/board2-illusion.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
function t(n,ok){ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+n);}
// feet math (yOff=0): player ground vs NPC both lanes
const H=420,playerB3=H-90;
t('B3 player feet H-90',playerB3===330);
t('B3 NPC laneBase pinned 13 (feet H-90 both lanes)',b3.includes('var laneBase=13;')&&b3.includes('H-90+laneBase-13+(n.yOff||0)'));
t('B3 no lane feet offset -13/+13',!b3.includes('n.lane===0?-13:13'));
t('B3 Agent feet H-90 both draws',(b3.match(/translate\(ax,H-90\)/g)||[]).length===2);
t('B3 depth scale/alpha kept',b3.includes('n.lane===0?0.95:1')&&b3.includes('n.lane===0?0.78:0.92'));
const FLOOR=300,GROUND=FLOOR+18;
t('B1 BACK_GROUND=GROUND',g.includes('BACK_GROUND=GROUND')&&GROUND===318);
t('B1 Agent aGround=GROUND',g.includes('var aGround=GROUND;'));
t('B1 depth scale/alpha kept',g.includes('w.lane===0?0.95:1')&&g.includes('w.lane===0?0.78:0.92'));
t('Illusion BACK=GROUND',il.includes('BACK=GROUND'));
t('Illusion Agent feet GROUND',!il.includes('GROUND+((w.laneY'));
t('yOff scatter preserved B1/B3/illusion',g.includes('(w.yOff||0)')&&b3.includes('(n.yOff||0)')&&il.includes('(w.yOff||0)'));
t('v307 markers',idx.includes('VERSION v307')&&sw.includes('jack-in-v307')&&idx.includes('board3.js?v=307')&&idx.includes('game.js?v=307')&&idx.includes('board2-illusion.js?v=307'));
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
