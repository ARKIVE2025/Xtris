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
/* v184: wave -> jump -> next roof; one wave per roof */
let S=null;
for(let w=1;w<=5;w++){
  S=F.create({rooftop:true,flow:true,flowLearned:true,roofWave:w});
  ok(!!S&&S.rooftop&&S.wave===w&&S.maxWave===5,'roof '+w+' creates');
  if(w===1){ok(S.flow===true&&S.auto===false,'Xtrix Arts on, AUTO off on roof');
    ok(S.enemies.length===2,'wave 1 has 2 enforcers');}
  ok(S.player.hp===100,'heal between roofs (fresh roof)');
  ok(S.enemies.some(e=>e.mode!=='dead'),'wave '+w+' enforcers alive');
  S.enemies.forEach(e=>{e.mode='dead';e.deadT=0;});
  F.step(S,0.05,{});
  ok(S.status==='fighting'&&S.roof.phase==='run','wave '+w+' clear -> run, same board');
}
ok(S.enemies.length===4,'wave 5 has 4 enforcers');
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
ok(B.PANELS.length===2&&/PLEASANT GROVE|Pleasant Grove/.test(JSON.stringify(B.PANELS)),'PG story panels');
ok(B.DEMO.length===1&&B.DEMO[0][0]==='XTRIX ARTS','only Xtrix Arts demonstrated');
ok(B.chairDoor().ready===true,'no unlock-choice gate after demo+lesson');
const capsChosen=Object.assign({},capsPending,{flow:true,canClaimFlow:false});
B=loadBoard5(capsChosen,3);
ok(B.chairDoor().ready===true,'chair door opens, Arts loaded');
/* art + wiring */
const art=read('js/board5-art.js');
ok(/"jump": \{"runnerM": \["data:image\/webp/.test(art),'jump sprite frames per Runner embedded');
ok((art.match(/data:image\/webp/g)||[]).length>=6,'ship+roof+jump art embedded');
const idx=read('index.html'),main=read('js/main.js'),b2=read('js/board2.js'),
  df=read('js/dev-fight.js'),b5=read('js/board5.js'),sw=read('sw.js');
ok(idx.includes('id="board5Btn"')&&idx.includes('ACT 5 — RETURN TO PG'),'start door Act 5');
ok(idx.includes('js/board5.js?v=188')&&idx.includes('VERSION v188'),'v185 wired');
ok(main.includes('refreshBoard5Gate')&&main.includes('load:loadBoard4'),'main gate + loader');
ok(b2.includes('XtrixBoard5.chairDoor'),'Chair door integrated');
ok(df.includes('RETURN TO PG')&&df.includes('JUMP THE GAP')&&df.includes('openRooftop'),'Board4->PG, continuous roof board');
ok(!b5.includes('HOLD — BELIEVE')&&b5.includes('completeBoard(5)'),'continuous board completes Board 5 at phone');
ok(b5.includes('artsDemonstration'),'story auto-moves to demonstration');
ok(sw.includes('jack-in-v188')&&sw.includes('js/board5.js'),'SW v185');
console.log((n-f)+'/'+n+' v178 board5');
process.exit(f?1:0);
