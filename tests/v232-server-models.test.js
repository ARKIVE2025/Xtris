"use strict";
/* v232: D.L. server sheet game-wide. 4 states, no old rack art. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
const rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const data=rd('assets/server-sprites/server-data.js');
const game=rd('js/game.js'),b3=rd('js/board3.js'),df=rd('js/dev-fight.js');
const idx=rd('index.html'),sw=rd('sw.js'),main=rd('js/main.js');
['normal','core','hacked','damaged'].forEach(s=>
  T('state '+s,data.includes(s+":'data:image/webp;base64,")));
T('data size sane',data.length>50000&&data.length<400000);
T('index loads server-data defer',idx.includes('assets/server-sprites/server-data.js?v=232'));
T('not SW precached',!sw.includes('server-data'));
T('version v232',idx.includes('VERSION v232')&&sw.includes('jack-in-v232'));
T('dev-fight query v232',main.includes('js/dev-fight.js?v=232'));
/* no old rack/terminal art anywhere in gameplay code */
[game,b3,df].forEach((s,i)=>{
  T('no old terminal art '+i,!s.includes('terminalActive')&&!s.includes('terminalHacked'));
  T('no old rack art '+i,!s.includes('prop-server-rack'));});
/* Board 4 */
T('b4 states',df.includes("l.done?'hacked'")&&df.includes("?'core':")&&df.includes("?'damaged':'normal'"));
T('b4 rack 316 = 1.35x234',df.includes('var rh=316')&&Math.abs(316/234-1.35)<.01);
T('b4 base floor line',df.includes('l.y+6-rh'));
T('b4 label above rack',df.includes('g.fillRect(-44,-348,88,26)'));
T('b4 spread preserved',df.includes('700px apart')||df.includes('2880'));
/* Board 1 */
T('b1 terminal states',game.includes("terms[ti].hacked?'hacked'")&&game.includes("'core':'normal'"));
T('b1 terminal h230',game.includes("drawServerSprite(terms[ti].hacked?'hacked':(P.term===terms[ti]&&P.searchP>0?'core':'normal'),0,2,230)"));
T('b1 server search prop new model',game.includes("drawServerSprite('normal',0,2,190)"));
T('b1 bg rack row new models dimmed',game.includes("drawServerSprite('normal',rsx+59,FLOOR,FLOOR-44,.5)"));
/* Board 3 */
T('b3 terminal states',b3.includes("tm.hacked?'hacked'")&&b3.includes("'core':'normal'"));
T('b3 terminal h240',b3.includes('tx,H-86,240'));
console.log(`v232-server-models ${pass}/${pass+fail.length}`+(fail.length?' FAIL: '+fail.join(', '):''));
process.exit(fail.length?1:0);
