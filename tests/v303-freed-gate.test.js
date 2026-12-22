/* v303 Freed gate: sign-in captures score; Freed only after ALL
   levels (Boards 1-5), never Board 1 alone. Plain node. */
"use strict";
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..')+'/';
const lib=require(R+'backend/functions/lib.js');
let pass=0;const fail=[];
function T(name,cond){cond?pass++:fail.push(name);}
const ALL={1:true,2:true,3:true,4:true,5:true};

/* sign-in score capture: local guest score/progress unions into
   account; cloud best is never lowered by a weaker device. */
const captured=lib.mergeSave({unlocked:[1],best:{},boards:{},settings:{}},
  {unlocked:[1,2],best:{4:{time:300,score:1234},5:{time:400,score:777}},
   boards:{1:true},flags:{elevatorFeedbackAsked:true},settings:{}});
T('sign-in captures local score',captured.best[4].score===1234&&captured.best[5].score===777);
T('sign-in captures progress',captured.boards[1]===true&&captured.unlocked.includes(2));
T('sign-in keeps flags',captured.flags.elevatorFeedbackAsked===true);
const restored=lib.mergeSave(captured,{unlocked:[1],best:{4:{time:500,score:10}},boards:{},settings:{}});
T('restore never lowers score',restored.best[4].score===1234&&restored.best[4].time===300);
T('wipe tombstone not resurrected',lib.mergeSave(
  {best:{4:{time:1,score:9}},boards:ALL,wipedAt:2000,settings:{}},
  {best:{},boards:{},wipedAt:1000,settings:{}}).boards[1]===true&&
  lib.mergeSave({best:{},boards:{},wipedAt:3000,settings:{}},
  {best:{4:{time:1,score:9}},boards:ALL,wipedAt:1000,settings:{}}).boards[1]===undefined);

/* Freed gate */
T('Board 1 only not all levels',!lib.allBoardsDone({boards:{1:true}}));
T('Boards 1-4 not all levels',!lib.allBoardsDone({boards:{1:true,2:true,3:true,4:true}}));
T('Boards 1-5 all levels',lib.allBoardsDone({boards:ALL}));
T('claim Board 1 rejected',lib.validateFreedClaim({boards:{1:true}})==='not_all_levels');
T('claim all levels accepted',lib.validateFreedClaim({boards:ALL})===null);
T('wrongly-granted Board-1 freed repaired (not effective)',
  !lib.effectiveFreed({freed:true,freedName:'X',save:{boards:{1:true}}},false));
T('legit all-levels freed effective',
  lib.effectiveFreed({freed:true,save:{boards:ALL}},false));
T('admin unchanged',lib.effectiveFreed({freed:true,save:{boards:{1:true}}},true));
T('admin stats count only effective freed',lib.adminStats([
  {freed:true,save:{boards:{1:true},best:{}}},
  {freed:true,save:{boards:ALL,best:{}}}],Date.now()).freed===1);

/* client: load real save.js + freed.js in a stub VM */
const store={};
const sandbox={console,Math,JSON,Date,Promise,
  Event:class{constructor(t){this.type=t;}},
  setTimeout,clearTimeout,setInterval:()=>0,
  localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v),
    removeItem:k=>delete store[k]},
  document:{readyState:'loading',addEventListener(){},getElementById:()=>null,
    querySelector:()=>null,querySelectorAll:()=>[]}};
sandbox.window=sandbox;sandbox.window.addEventListener=()=>{};
sandbox.window.dispatchEvent=()=>true;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(R+'js/save.js','utf8')+'\n;'+
  fs.readFileSync(R+'js/freed.js','utf8'),sandbox);
const F=sandbox.XtrixFreed;
T('client allBoardsDone Board1 false',!F.allBoardsDone({boards:{1:true}}));
T('client allBoardsDone all true',F.allBoardsDone({boards:ALL}));
T('client effectiveFreed Board1 false',!F.effectiveFreed(true,{boards:{1:true}},false));
T('client effectiveFreed all true',F.effectiveFreed(true,{boards:ALL},false));
T('client effectiveFreed admin true',F.effectiveFreed(true,{boards:{1:true}},true));
const merged=F.mergeSave({unlocked:[1],best:{4:{time:300,score:1234}},boards:{1:true},settings:{}},
  {unlocked:[1],best:{},boards:{},settings:{}});
T('client sign-in merge captures score',merged.best[4].score===1234&&merged.boards[1]===true);

/* wiring: Board 1 win syncs score, never claims; backend grants
   only on all-done sync and repairs old flag; SAVE NAME panel is
   inside the effective-Freed branch only. */
const freedSrc=fs.readFileSync(R+'js/freed.js','utf8');
const idxSrc=fs.readFileSync(R+'backend/functions/index.js','utf8');
T('onWin never claimFreed',!/claimFreed/.test(freedSrc));
T('onWin captures score wording',/Score captured to your account/.test(freedSrc));
T('terminal lock says all levels',/COMPLETE ALL LEVELS \(BOARDS 1-5\)/.test(freedSrc));
T('no clear-Board-1-to-be-Freed copy',!/CLEAR BOARD 1 REGISTERED TO BECOME FREED/.test(freedSrc));
T('backend sync grants only allDone',/const allDone=L\.allBoardsDone\(merged\)/.test(idxSrc)&&
  /if\(allDone&&!\(data&&data\.freed\)\)/.test(idxSrc));
T('backend sync repairs old Board-1 freed',/patch\.freed=false/.test(idxSrc));
T('backend admin never demoted',/!allDone&&data&&data\.freed&&!isAdmin/.test(idxSrc));
T('setFreedName effective-gated',/setFreedName[\s\S]{0,200}effectiveFreed\(data,isAdmin\)/.test(idxSrc));
T('version v303 markers',/VERSION v303/.test(fs.readFileSync(R+'index.html','utf8'))&&
  /jack-in-v303/.test(fs.readFileSync(R+'sw.js','utf8'))&&
  /js\/freed\.js\?v=303/.test(fs.readFileSync(R+'index.html','utf8')));

console.log(pass+' passed, '+fail.length+' failed');
fail.forEach(f=>console.log('FAIL',f));
process.exit(fail.length?1:0);
