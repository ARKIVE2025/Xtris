/* v174: sprint never past Agent, Board 3 CODE = Board 1, Board 3 walking (D.L. Dec 18) */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const vm=require('vm');const sb={console,Math};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
vm.runInContext(read('js/runner-engine.js'),sb);const E=sb.XtrixRunner;
ok(E.RULES.sprint===296&&E.RULES.agentChase===297&&E.RULES.sprint<E.RULES.agentChase,'sprint under Agent chase');
ok(!('fasterSprint' in E.RULES),'no faster sprint rule');
const move=(faster,sprint)=>{const s={world:4000,margin:28,floor:1,fasterRun:faster,
  player:{x:200,dir:1,hidden:false,phase:0}};E.movePlayer(s,1,sprint,1);return s.player.x-200;};
ok(move(true,true)===296&&move(false,true)===296,'Faster Run sprint still 296');
ok(move(true,false)===198&&move(false,false)===182,'Faster Run walk 198 vs 182');
const heat=faster=>{const s={fasterRun:faster,sprintT:0,trace:0,hunted:false,
  player:{sprinting:true,hidden:false}};
  for(let i=0;i<60;i++)E.updateTrace(s,0.1,{});return s.sprintHeat;};
ok(Math.abs(heat(false)-Math.min(38,(6-1.5)*8.5))<0.01,'base heat 6s capped formula');
ok(Math.abs(heat(true)-(6-3.0)*5.5)<0.01&&heat(true)<heat(false),'Faster Run heat grace 3s rate 5.5');
const idx=read('index.html'),b2=read('js/board2.js'),cap=read('js/capabilities.js');
ok(!/302|Outrun him|Sprint past him|sprint opens distance/.test(idx+b2+cap),'no 302/outrun copy anywhere player-facing');
ok(idx.includes('Never faster than him'),'ladder says never faster');
const b3=read('js/board3.js'),game=read('js/game.js');
ok(b3.includes('drawCodeField3')&&b3.includes("g.fillStyle='#000402'"),'Board 3 code field replaces world');
ok(b3.includes('B3_CODE_GLYPHS')&&game.includes('CODE_GLYPHS')&&
  b3.includes('01アイウエオカキクケコサシスセソZ*+=<>'),'same glyph set as Board 1');
ok(!b3.includes('rgba(55,224,255,.08)'),'old cyan wash overlay gone');
ok(b3.includes('if(run.codeOn)drawCodeField3')&&b3.includes('!reduced&&!run.codeOn'),'hotel art + foreground off in CODE');
ok(b3.includes("'rgba(55,224,255,.88)'")&&b3.includes("'rgba(255,70,50,.92)'"),'Runner cyan / Agent red tint in CODE');
ok(b3.includes("node(run.doorX")&&b3.includes("node(run.phoneX")&&b3.includes("'BURNED':'TERMINAL'"),'nodes: door/phone/terminals Board 1 labels');
ok(b3.includes('run.sprinting?15:10.5'),'stride rate eases walk/sprint Board 1 standard');
ok(!b3.includes('run.step+=dt*9'),'fixed dt*9 stride gone');
ok(b3.includes('run.dt||1/60'),'anim update uses real dt');
ok(b3.includes('XtrixCycles.phase'),'NPC cycle frame phase-locked');
const cyc=read('js/cycle-sprites.js');
ok(cyc.includes("ph!=null&&pose==='walk'"),'cycle pick honours phase');
ok(read('sw.js').includes('jack-in-v176')&&idx.includes('VERSION v176'),'version v175');
console.log(`v174-sprint-code-walk ${n-f}/${n}`);process.exit(f?1:0);
