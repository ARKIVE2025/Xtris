/* v354 (D.L. Dec 25 2026): Board 3 jack-in straight to gameplay,
   no floor-select hub; Operator elevator = serious-runner report
   channel, three reports, skip kept, no walkthrough lines. */
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
let pass=0,fail=0;
function ok(c,n){if(c)pass++;else{fail++;console.log('FAIL',n);}}
const b3=fs.readFileSync(path.join(root,'js/board3.js'),'utf8');
const fr=fs.readFileSync(path.join(root,'js/freed.js'),'utf8');
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ver=fs.readFileSync(path.join(root,'js/version.js'),'utf8');

/* Board 3: no hub anywhere, entry straight to door(entryFloor()) */
ok(!b3.includes('function hub('),'hub function removed');
ok(!b3.includes('hub()'),'no hub callers');
ok(!b3.includes('The lines are damaged.'),'floor-select screen gone');
ok(!b3.includes('BACK TO FLOORS'),'no back-to-floors');
ok(b3.includes('showBox();door(entryFloor());'),'jack-in straight to gameplay');
ok((b3.match(/door\(entryFloor\(\)\)/g)||[]).length===2,'story + plain entry both straight in');
ok(b3.includes("q('#b3ExitBtn').addEventListener('click',close);"),'EXIT closes board');
ok(b3.includes("q('#b3PauseQuit').addEventListener('click',close);"),'pause quit closes board');

/* entryFloor picks next unconnected floor, all-done replays 1 */
function entryFor(lines){
  const store={'xtrix-board3-lines':JSON.stringify(lines)};
  const doc={readyState:'complete',createElement:()=>({classList:{add(){},remove(){}},style:{},appendChild(){}}),
    getElementById:()=>null,addEventListener(){},body:{style:{}},documentElement:{style:{}}};
  const ctx={console,document:doc,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},
    navigator:{},performance:{now:()=>0},requestAnimationFrame:()=>0,cancelAnimationFrame(){},
    setInterval:()=>0,clearInterval(){},setTimeout:()=>0,Image:function(){}};
  ctx.self=ctx;ctx.window=ctx;vm.createContext(ctx);
  vm.runInContext(b3,ctx);
  return ctx.XtrixBoard3._props.entryFloor().id;
}
ok(entryFor([])===1,'fresh entry floor 1');
ok(entryFor([1])===2,'lines 1 done -> floor 2');
ok(entryFor([1,2,3])===4,'lines 1-3 done -> floor 4');
ok(entryFor([1,2,3,4])===1,'all connected replays floor 1');

/* Operator: serious-runner report, 3 questions, skip, no walkthrough */
const qBlock=fr.slice(fr.indexOf('var GUIDED_QUESTIONS=['),fr.indexOf('function feedbackAsked()'));
ok((qBlock.match(/topic:/g)||[]).length===3,'three reports only');
ok(!fr.includes('Six questions')&&!fr.includes('six questions'),'six-question walkthrough gone');
ok(fr.includes('RUNNER REPORT')&&fr.includes('serious runners only'),'serious-runner framing');
ok(fr.includes('THIS LINE IS FOR RUNNERS WHO MEAN IT.'),'in-story serious gate line');
ok(fr.includes('THREE REPORTS. NO SMALL TALK. SKIP RIDES ON.'),'concise + skip stated');
ok(fr.includes("el('freedSkip').textContent='SKIP — RIDE ON';"),'skip button kept');
ok(fr.includes('markFeedbackAsked()'),'asked once flag kept');
ok(fr.includes('Runner report — serious players'),'summary titled runner report');

/* version wiring */
ok(ver.includes("XTRIX_VERSION='v354'"),'version v354');
ok(idx.includes('js/board3.js?v=354')&&idx.includes('js/freed.js?v=354')&&
   idx.includes('js/version.js?v=354'),'index queries v354');

console.log(pass+'/'+(pass+fail));
process.exit(fail?1:0);
