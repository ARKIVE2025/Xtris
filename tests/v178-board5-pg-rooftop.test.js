/* v178: Act 5 return to PG, Chair choice, rooftop 5 waves, jump */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');let n=0,f=0;
const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
function loadFight(board4Done){
  const sb={console,Math,localStorage:{getItem:()=>null,setItem(){}}};
  sb.window=sb;sb.globalThis=sb;
  sb.XtrixDevTest={canUse:()=>false,active:()=>false};
  sb.JackSave={boardDone:id=>id===4&&board4Done};
  vm.createContext(sb);vm.runInContext(read('js/dev-fight.js'),sb);
  return sb.XtrixDevFight;
}
let F=loadFight(false);
ok(F.rooftopUnlocked()===false,'roof locked before Board 4');
ok(F.create({rooftop:true})===null,'roof create refuses before Board 4');
F=loadFight(true);
ok(F.rooftopUnlocked()===true,'Board 4 done unlocks roof');
ok(F.ROOF_WAVES.length===5,'five waves defined');
const S=F.create({rooftop:true,flow:true,flowLearned:true});
ok(!!S&&S.rooftop&&S.maxWave===5&&S.wave===1,'roof creates wave 1/5');
ok(S.flow===true&&S.auto===false,'Xtrix Arts on, AUTO off on roof');
ok(S.enemies.length===2,'wave 1 has 2 enforcers');
/* clear waves 1-4 -> intermission -> next wave, heal applied */
for(let w=1;w<=4;w++){
  S.player.hp=50;
  S.enemies.forEach(e=>{e.mode='dead';e.deadT=0;});
  F.step(S,0.05,{});
  ok(S.intermission>0,'wave '+w+' clear starts intermission');
  F.step(S,1.5,{});
  ok(S.wave===w+1,'wave '+(w+1)+' spawns');
  ok(S.player.hp>50,'heal between waves');
  ok(S.enemies.some(e=>e.mode!=='dead'),'wave '+(w+1)+' enforcers alive');
}
ok(S.enemies.length===4,'wave 5 has 4 enforcers');
S.enemies.forEach(e=>{e.mode='dead';e.deadT=0;});
F.step(S,0.05,{});
ok(S.status==='won'&&S.banner==='ROOF CLEAR','wave 5 clear wins roof');
/* basic fight when Xtrix Arts not learned; no AUTO minting */
const S2=F.create({rooftop:true,flow:false,flowLearned:false});
ok(S2.flow===false,'basic fight without Xtrix Arts');
F.action(S2,'autoToggle');ok(S2.auto===false&&S2.flow===false,'AUTO cannot mint on roof');
F.action(S2,'tap');ok(S2.auto===false,'tap cannot mint AUTO on roof');
F.action(S2,'flowToggle');ok(S2.flow===false,'Xtrix Arts cannot mint unlearned');
/* Board 5 module: story, demo, chair choice gate */
function loadBoard5(caps,snap){
  const sb={console,Math,document:null,
    localStorage:{getItem:k=>k==='xtrix-pg-choice'?JSON.stringify(snap):null,
      setItem(){},removeItem(){}}};
  sb.window=sb;sb.globalThis=sb;
  sb.JackSave={boardDone:id=>id===4};
  sb.XtrixCapabilities={status:()=>caps};
  vm.createContext(sb);vm.runInContext(read('js/board5.js'),sb);
  return sb.XtrixBoard5;
}
const capsPending={throwPlus:true,pointBlank:true,faster:true,flow:false,
  canClaimFlow:true,canClaimFaster:false,canChoose:false,canClaimBoard3:false};
let B=loadBoard5(capsPending,3);
ok(B.unlocked()===true,'PG unlocked after Board 4');
ok(B.PANELS.length===3&&/PLEASANT GROVE|Pleasant Grove/.test(JSON.stringify(B.PANELS)),'PG story panels');
ok(B.DEMO.some(d=>d[0]==='XTRIX ARTS'),'Xtrix Arts demonstrated like other skills');
ok(B.chairDoor().ready===false,'chair door waits for choice');
const capsChosen=Object.assign({},capsPending,{flow:true,canClaimFlow:false});
B=loadBoard5(capsChosen,3);
ok(B.chairDoor().ready===true,'chair door opens after choosing unlock');
B=loadBoard5(capsPending,null);
ok(B.chairDoor().ready===false,'no snapshot + claimable = choose first');
/* art + wiring */
const art=read('js/board5-art.js');
ok(/"jump": \{"runnerM": \["data:image\/webp/.test(art),'jump sprite frames per Runner embedded');
ok((art.match(/data:image\/webp/g)||[]).length>=6,'ship+roof+jump art embedded');
const idx=read('index.html'),main=read('js/main.js'),b2=read('js/board2.js'),
  df=read('js/dev-fight.js'),b5=read('js/board5.js'),sw=read('sw.js');
ok(idx.includes('id="board5Btn"')&&idx.includes('ACT 5 — RETURN TO PG'),'start door Act 5');
ok(idx.includes('js/board5.js?v=179')&&idx.includes('VERSION v179'),'v179 wired');
ok(main.includes('refreshBoard5Gate')&&main.includes('load:loadBoard4'),'main gate + loader');
ok(b2.includes('XtrixBoard5.chairDoor'),'Chair door integrated');
ok(df.includes('RETURN TO PG')&&df.includes('THE JUMP')&&df.includes('openRooftop'),'Board4->PG, roof->jump doors');
ok(b5.includes('HOLD — BELIEVE')&&b5.includes('completeBoard(5)'),'believe jump completes Board 5');
ok(b5.includes('returnToChair(4)'),'story returns to Board 2 Chair');
ok(sw.includes('jack-in-v179')&&sw.includes('js/board5.js'),'SW v179');
console.log((n-f)+'/'+n+' v178 board5');
process.exit(f?1:0);
