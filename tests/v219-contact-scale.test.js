"use strict";
/* v219: NPC size on contact hits (D.L.) + all-board/action
   size audit. Measured all 25 Kling sheets: standing sheets
   ~340px true; enforcer punch halves + male block are close-up
   crops (~1.35x body scale, knees at cell bottom), kick halves
   full-body ~0.88x, enforcer1 hurt rise close-up / kneel true.
   Per-frame scaleFor correction in kling-frames draw(). */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const K=require(R+'js/kling-frames.js');
ok(typeof K.scaleFor==='function','scaleFor exported');
/* contact frames corrected down, kick frames up */
for(let i=0;i<5;i++){
  ok(K.scaleFor('enforcer1-punch-kick',i)<0.8,'e1 punch f'+i+' scaled down');
  ok(K.scaleFor('enforcer2-punch-kick',i)<0.85,'e2 punch f'+i+' scaled down');
  ok(K.scaleFor('male-block-parry',i)<0.8,'male block f'+i+' scaled down');
}
for(let i=5;i<10;i++){
  ok(K.scaleFor('enforcer1-punch-kick',i)>1.05,'e1 kick f'+i+' scaled up');
  ok(K.scaleFor('enforcer2-punch-kick',i)>1.05,'e2 kick f'+i+' scaled up');
}
ok(K.scaleFor('enforcer1-hurt-broken',3)===1,'e1 kneel true scale');
ok(K.scaleFor('enforcer1-hurt-broken',7)<0.8,'e1 hurt rise scaled down');
ok(K.scaleFor('enforcer1-hurt-broken',0)<0.8,'e1 hurt contact scaled down');
ok(K.scaleFor('enforcer2-hurt-broken',3)>1.05,'e2 hurt contact scaled up');
/* standing/staged sheets already match player: untouched */
['male-punch','female-punch','male-kick','female-kick',
 'male-takedown','female-takedown','male-grab-throw',
 'female-grab-throw','female-block-parry','male-hurt-reaction',
 'enforcer1-walk','enforcer2-walk','npc-walk','agent-transform',
 'agent-grab','illusion-reveal','male-hurt-down-getup',
 'female-hurt-down-getup','male-landing-roll',
 'female-landing-roll'].forEach(name=>{
  for(let i=0;i<10;i++)
    if(K.scaleFor(name,i)!==1){ok(false,name+' f'+i+' untouched');return;}
  ok(true,name+' untouched');
});
/* one human height per board in code (audit) */
const df=read('js/dev-fight.js'),game=read('js/game.js'),
  b3=read('js/board3.js'),idx=read('index.html'),sw=read('sw.js'),
  kf=read('js/kling-frames.js');
ok(df.includes('(S.rooftop?168:234)*ds'),'fight Board5 168 / Board4+arena 234 one height');
ok(game.includes('114*(w.lane===0?0.95:1)'),'Board1 NPC 114 = player');
ok((b3.match(/h:184/g)||[]).length>=10,'Board3 NPCs 184 = player');
ok(kf.includes('scaleFor(name,f)'),'draw applies per-frame scale');
ok(idx.includes('VERSION v219')&&idx.includes('>v219<')&&
  idx.includes('?v=219')&&!idx.includes('?v=218'),'version v219 together');
ok(sw.includes('jack-in-v219'),'SW cache v219');
console.log(`v219-contact-scale ${n-f}/${n}`);
process.exit(f?1:0);
