"use strict";
/* v206 Kling character package wiring: loader mapping, lazy
   per-action fetch, staged-sheet opponent suppression, known-flaw
   workarounds, no precache, version displays together. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};

const K=require(R+'js/kling-frames.js');
ok(Object.keys(K.widths).length===25,'25 sheets in loader manifest');
ok(K.frameFor(0)===0&&K.frameFor(1)===9&&K.frameFor(.5)===5,'frameFor full range');
ok(K.frameFor(0,5,9)===5&&K.frameFor(1,5,9)===9,'frameFor subrange (enforcer2 kick)');
ok(K.frameFor(0,2,9)===2,'frameFor skips smoke frames');
ok(K.ready('male-punch')===false,'not ready before decode (fallback art)');
let drew=[];
const g={save(){},restore(){},translate(){},scale(){},
  drawImage(...a){drew.push(a)}};
ok(K.draw(g,'male-punch',0,0,0,180,1)===false,'draw false until decoded');

const df=read('js/dev-fight.js');
ok(df.includes("root.XtrixKling.preload(klist)"),'fight boards preload selected Runner+enforcers');
ok(df.includes("kg+'-takedown'")&&df.includes("kg+'-grab-throw'"),'takedown/grab sheets wired');
ok(df.includes('staged:true')&&df.includes('U.stagedSkip'),'staged sheets suppress opponent');
ok(df.includes("e==='enforcer2'"),'enforcer2 kick-frames workaround');
ok(df.includes('landing-roll')&&df.includes('p.landT'),'landing roll on rooftop land');
ok(df.includes('hurt-broken'),'BROKEN knee-drop sheet');
ok(!/baton/i.test(df.split('klingFor')[1].split('drawFighter')[0]),'no baton in kling path');

const game=read('js/game.js');
ok(game.includes("XtrixKling.load('agent-transform')"),'Agent transform wired');
ok(game.includes("XtrixKling.load('agent-grab')")&&game.includes('__klingStaged'),
  'Agent grab staged, player suppressed');
ok(game.includes("XtrixKling.load('npc-walk')"),'NPC walk fallback wired');

const ill=read('js/board2-illusion.js');
ok(ill.includes("load('illusion-reveal')")&&ill.includes('klingReveal'),
  'illusion reveal staged sheet');
ok(ill.includes('if(klingReveal)return'),'illusion agents suppressed during reveal');

const sw=read('sw.js');
ok(sw.includes("jack-in-v206"),'SW cache v206');
ok(sw.includes("'js/kling-frames.js'"),'loader precached (small)');
ok(!sw.includes('kling-frames/')||sw.includes('kling-frames|')||sw.includes('|kling-frames'),
  'sheets not in precache list');
ok(/kling-frames/.test(sw.split('isBoardArt')[1]),'kling assets network-first');

const idx=read('index.html');
ok(idx.includes('VERSION v206')&&idx.includes('>v206<'),'version displays v206');
ok(idx.includes('js/kling-frames.js?v=206'),'loader script v206');
ok(!idx.includes('?v=205'),'no stale asset queries');

console.log(`v206-kling ${n-f}/${n}`);
process.exit(f?1:0);
