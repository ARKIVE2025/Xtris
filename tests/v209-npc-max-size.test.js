"use strict";
/* v209: NPCs at max human scale on every board. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const R=path.join(__dirname,'..')+'/';let n=0;
const ok=(c,m)=>{assert(c,m);n++;console.log('ok -',m)};
const read=f=>fs.readFileSync(R+f,'utf8');
const sb={console};sb.window=sb;vm.createContext(sb);
vm.runInContext(read('js/npc-sprites.js'),sb);
const npc=sb.XtrixNpcSprites;
for(const k of ['office01','office02','office03','office05','security01'])
  ok(npc[k].h===114,k+' max Board 1 height 114');
for(const k of ['bellhop','concierge','housekeeping','guest','guest02','guest03','housekeeping02','guest04','guest05','maintenance'])
  ok(npc[k].h===184,k+' max Board 3 height 184');
ok(read('js/game.js').includes('114*(w.lane===0?0.95:1)'),'Kling NPC max 114');
ok(read('js/game.js').includes('scale:w.lane===0?1.07:1.13'),'Board 1 fallback NPC max');
ok(read('js/board2-illusion.js').includes('scale:w.lane===0?1.07:1.13'),'illusion fallback NPC max');
ok((read('js/board3.js').match(/,h:184\}/g)||[]).length===10,'Board 3 cast all 184');
ok(read('js/board3.js').includes('g.scale(n.dir*1.44,1.44)'),'Board 3 fallback NPC max');
ok(read('js/dev-fight.js').includes('var h=(S.rooftop?180:234)*depthScale(o.y);'),
  'enforcers equal Runner max height fight boards');
ok(!/enforcer2'\?176:172|isPlayer\?234:228/.test(read('js/dev-fight.js')),
  'no undersized enforcer heights remain');
const css=read('css/board2.css');
ok(css.includes('.cap-agent{height:88%;'),'Ship Agent hologram max 88%');
ok(css.includes('.cap-arts-enforcer{position:absolute;left:72%;bottom:8%;height:88%;'),
  'Ship Arts enforcer max 88%');
ok(!css.includes('.cap-agent{height:76%}'),'portrait Agent not shrunk');
const idx=read('index.html'),sw=read('sw.js');
ok(idx.includes('VERSION v209')&&idx.includes('>v209<'),'displays v209');
ok(sw.includes("CACHE='jack-in-v209'"),'SW v209');
const all=idx+['js/main.js','js/devtools.js','js/dev-fight.js','js/board2.js','js/comic.js','js/intro.js','js/kling-frames.js'].map(read).join('');
ok(!/\?v=(?!209\b)\d+/.test(all),'every asset query v209');
console.log('\nv209 npc max '+n+'/'+n);
