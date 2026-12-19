/* v177: Board 4 real gate after Board 3 (D.L. Dec 18) + roof drones v176 */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
function loadFight(opts){
  const sb={console,Math,localStorage:{getItem:k=>opts.lines&&k==='xtrix-board3-lines'?JSON.stringify(opts.lines):null,setItem(){}}};
  sb.window=sb;sb.globalThis=sb;
  sb.XtrixDevTest={canUse:()=>!!opts.admin,active:()=>false};
  if(opts.saveDone!=null)sb.JackSave={boardDone:id=>id===3&&opts.saveDone};
  vm.createContext(sb);vm.runInContext(read('js/dev-fight.js'),sb);
  return sb.XtrixDevFight;
}
/* guest, Board 3 not done: no Board 4, no arena */
let F=loadFight({});
ok(F.board4Unlocked()===false,'guest no B3: locked');
ok(F.create({board4:true})===null,'guest no B3: board4 create refuses');
ok(F.create()===null,'guest: arena refuses');
/* guest, finished line chain is proof */
F=loadFight({lines:[1,2,3,4]});
ok(F.board4Unlocked()===true,'guest lines complete: unlocked');
const S=F.create({board4:true});
ok(!!S&&S.mode==='board4'&&S.board4.lines.length===4,'guest board4 creates');
ok(F.create()===null,'guest lines complete: arena still admin-only');
/* partial lines do not unlock */
F=loadFight({lines:[1,2,3]});
ok(F.board4Unlocked()===false,'partial lines locked');
/* signed-in cloud-merged save */
F=loadFight({saveDone:true});
ok(F.board4Unlocked()===true&&!!F.create({board4:true}),'signed save B3 done: unlocked');
F=loadFight({saveDone:false});
ok(F.board4Unlocked()===false,'signed save B3 not done: locked');
/* admin unchanged */
F=loadFight({admin:true});
ok(F.board4Unlocked()===true&&!!F.create()&&!!F.create({board4:true}),'admin arena+board4');
/* doors wired */
const idx=read('index.html'),main=read('js/main.js'),b3=read('js/board3.js'),b2=read('js/board2.js');
ok(idx.includes('id="board4Btn"')&&idx.includes('BOARD 4 — SERVER VAULT'),'start screen Board 4 button');
ok(main.includes('XtrixBoard4={unlocked:board4Unlocked,open:openBoard4'),'gate exposed');
ok(main.includes("classList.toggle('hidden',!done)")&&main.includes('refreshBoard4Gate();refreshBoard5Gate();},3000)'),'button hidden until unlocked, refreshed');
ok(main.includes('JackSave.completeBoard(3)'),'lines proof records missing clear');
ok(main.includes('dev-fight.js?v=183'),'lazy load current version');
ok(b3.includes('ACT 4 — SERVER VAULT')&&b3.includes('XtrixBoard4.open()'),'finish screen Act 4 door');
ok(b3.includes('nextFloorNeeded()===0)completeBoard3()'),'completion on all lines, not floor 3');
ok(!b3.includes('state.floor.id===3)completeBoard3'),'old floor-3 completion gone');
ok(b2.includes('BOARD 4 — SERVER VAULT')&&b2.includes('XtrixBoard4.unlocked()'),'Chair hub Board 4 door');
const sw=read('sw.js');
ok(sw.includes('jack-in-v183')&&idx.includes('VERSION v183')&&idx.includes('board3.js?v=183'),'version v183');
console.log(`v177-board4-gate ${n-f}/${n}`);process.exit(f?1:0);
