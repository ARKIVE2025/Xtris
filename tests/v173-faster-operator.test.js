/* v173 Faster Run plain unlock + Operator identity/advice (D.L. Dec 18) */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const C=require('../js/capabilities.js');
const mem=()=>{const st={};return{getItem:k=>st[k]||null,setItem:(k,v)=>st[k]=String(v)};};
ok(C.ALL[3].unlock==='CHAIR · LEARN AFTER BOARD 3','plain unlock condition');
let m=mem();
ok(C.status({3:false},m).canClaimFaster===false&&C.claimFaster({3:false},m)===null,'no claim before Board 3');
ok(C.status({3:true},m).canClaimFaster===true,'claim opens after Board 3');
const after=C.claimFaster({3:true},m);
ok(after.faster===true&&C.has('faster',m)&&after.canClaimFaster===false,'learned in Chair, owned');
ok(after.missing.length===2,'decoy choice pool untouched by Faster Run');
const vm=require('vm');const sb={console,Math};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(R,'js/runner-engine.js'),'utf8'),sb);const E=sb.XtrixRunner;
const run=(faster,sprint)=>{const s={world:4000,margin:28,floor:1,fasterRun:faster,
  player:{x:200,dir:1,hidden:false,phase:0}};E.movePlayer(s,1,sprint,1);return s.player.x-200;};
ok(run(false,true)===296&&run(true,true)===296&&run(true,false)===198&&run(false,false)===182,'v174: sprint never past Agent, walk 182->198');
ok(E.RULES.agentChase===297&&E.RULES.sprintHeatRate===8.5&&E.RULES.sprintGrace===1.5,'Agent/heat unchanged, still threat');
const idx=read('index.html'),b2=read('js/board2.js'),game=read('js/game.js'),b3=read('js/board3.js');
ok(idx.includes('LEARN IN CHAIR · AFTER BOARD 3')&&!idx.includes('LOCKED UNTIL FURTHER NOTICE'),'ladder plain condition');
ok(b2.includes('LEARN FASTER RUN')&&b2.includes('claimFaster'),'Chair learn button wired');
ok(game.includes("has('faster')")&&b3.includes("has('faster')"),'Boards 1+3 read Faster Run');
const comic=read('js/comic.js'),phone=read('js/phone.js'),freed=read('js/freed.js');
ok(comic.includes('I am your Operator')&&comic.includes('watch every board'),'comic: Operator explains who he is');
ok(phone.includes('Operator here. I watch the board'),'phone dive-start identity');
ok(freed.includes('I WATCH THE BOARDS FROM OUTSIDE'),'elevator CLI identity');
for(const ev of ['adviceDecoy','adviceHide','adviceHeat','adviceTerminal','advicePhone'])
  ok(phone.includes(ev+':')&&game.includes("'"+ev+"'"),'advice wired '+ev);
ok(game.includes('elapsed-adviceAt<18')&&game.includes('elapsed-adviceSeen[event]<45'),'advice cooldowns, not spammy');
ok(phone.includes('Escape phone is far left if you need out'),'escape-phone line kept on verified Agent');
const live=read('js/operator-live.js'),be=read('backend/operator/functions/lib/operator.js');
ok(live.includes('adviceDecoy:1')&&be.includes('"adviceDecoy"'),'Groq calm advice events client+backend');
ok(be.includes('voice on the phone from outside the simulation'),'backend Operator identity prompt');
ok(!/matrix|morpheus|trinity/i.test(comic+phone),'no film names in new lines');
ok(/jack-in-v17[3-9]/.test(read('sw.js')),'version v173+');
console.log(`v173-faster-operator ${n-f}/${n}`);process.exit(f?1:0);
