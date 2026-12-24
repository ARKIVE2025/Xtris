"use strict";
/* v346 Board 5 story clarity + Level 2 Wire Fu jumps (D.L.
   Dec 24): carry PG power-route signal to phone, waves stop
   transmission; L2 longer gaps need selected Wire Fu hang+dive.
   Movement/locks untouched, no developer spoiler. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
const T=(n,c)=>c?pass++:fail.push(n);
let sel='runnerM';
global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>sel};
const F=require(path.join(R,'js/dev-fight.js'));
const C=require(path.join(R,'js/capabilities.js'));
const src=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');
const b5=fs.readFileSync(path.join(R,'js/board5.js'),'utf8');

/* story: objective connects boards, no spoiler */
{const S=F.create({rooftop:true,roofWave:1});
 T('roof1 objective signal',/SIGNAL TRAPPED/.test(F.roofObjective(S)));
 T('banner carry signal',/CARRY THE SIGNAL/.test(S.banner));
 S.roof.phase='phone';
 T('phone objective transmit',/TRANSMIT THE SIGNAL/.test(F.roofObjective(S)));
 S.status='won';
 T('won objective PG route',/PG HAS THE POWER ROUTE/.test(F.roofObjective(S)));
 T('story beats 5 roofs',F.ROOF_STORY.length===5);
 T('no developer spoiler in story',
   !/developer/i.test(F.ROOF_STORY.join(' ')+b5.split('PANELS')[1].split('DEMO')[0]));
 T('board5 panels connect 1-4',
   /escaped the office/.test(b5)&&/hacked the lines/.test(b5)&&
   /rations PG/.test(b5)&&/stop the transmission/.test(b5));
 T('relay + phone labels clear',
   /PG SIGNAL — TRAPPED IN RELAY/.test(src)&&/PHONE — TRANSMIT/.test(src));
 T('end payoff + L2 unlock line',
   /transmitted it from the phone/.test(src)&&
   /Level 2 unlocked/.test(src));}

/* geometry: L2 gaps longer, normal jump cannot cross */
T('L2 gaps all longer than L1',
  F.ROOF_L2_GAPS.every((g,i)=>g>F.ROOF.gaps[i]));
T('L2 world wider',F.roofGeo(2).worldW>F.roofGeo(1).worldW);
T('L1 geo unchanged',F.roofGeo(1).gaps.join()===F.ROOF.gaps.join());

function cross(runner,wave,level,wire){
  sel=runner;
  const S=F.create({rooftop:true,roofWave:wave,runPhase:true,
    roofLevel:level,wireFu:wire,runner:runner});
  S.enemies=[];const p=S.player,seg=wave-1;
  const edge=F.roofGeo(level).starts[seg]+F.ROOF.roofW;
  let jumped=false,wired=false,dived=false;
  for(let t=0;t<14;t+=1/60){
    if(!jumped&&p.mode==='free'&&p.x>=edge-30){
      F.action(S,'jump');jumped=true;}
    else if(wire&&jumped&&!wired&&p.mode==='air'&&p.vz<120&&p.x>edge){
      F.action(S,'wirefu');wired=p.wirePhase==='roofHang';}
    else if(wire&&wired&&!dived&&p.wirePhase==='roofHang'&&
      p.wireT>.25){F.action(S,'kick');dived=p.wirePhase==='roofDive';}
    F.step(S,1/60,{right:true});
    if(S.roof.seg>seg||S.roof.phase==='phone'&&seg===4&&p.x>edge)
      return{S,p,ok:S.roof.seg>seg,wired,dived};
    if(p.mode==='free'&&jumped&&p.x<edge-400&&t>2)
      return{S,p,ok:false,wired,dived}; /* ledge reset */
  }
  return{S,p,ok:S.roof.seg>seg,wired,dived};}

for(const runner of ['runnerM','runnerF']){
  const l1=cross(runner,1,1,false);
  T(runner+' L1 normal jump crosses',l1.ok);
  const noWire=cross(runner,5,2,false);
  T(runner+' L2 widest gap impossible normal',!noWire.ok);
  for(let w=1;w<=5;w++){
    const r=cross(runner,w,2,true);
    T(runner+' L2 gap '+w+' wire hang+dive crosses',
      r.ok&&r.wired&&r.dived);}
}
/* capability gate: unowned refused, L1/fight refused */
{sel='runnerM';
 const S=F.create({rooftop:true,roofWave:1,runPhase:true,roofLevel:2});
 S.enemies=[];S.player.mode='air';S.player.z=120;
 S.player.x=F.roofGeo(2).starts[0]+F.ROOF.roofW+60;
 T('unowned wireFu refused',F.action(S,'wirefu')===false&&
   /NOT SELECTED/.test(S.banner)&&!S.player.wireFu);
 const S1=F.create({rooftop:true,roofWave:1,runPhase:true,wireFu:true});
 S1.enemies=[];S1.player.mode='air';S1.player.z=120;
 T('L1 wire jump refused',F.action(S1,'wirefu')===false);
 const SF=F.create({rooftop:true,roofWave:1,roofLevel:2,wireFu:true});
 T('fight phase wire refused',F.action(SF,'wirefu')===false);}
/* slow/zoom adapt: L2 slower, zoom still 3rd only */
for(let w=1;w<=5;w++){
  const S=F.create({rooftop:true,roofWave:w,runPhase:true,roofLevel:2,wireFu:true});
  const edge=F.roofGeo(2).starts[w-1]+F.ROOF.roofW;
  Object.assign(S.player,{x:edge+40,mode:'air',z:150,vx:340,vz:0});
  const fx=F.roofJumpFx(S);
  T('L2 jump '+w+' slow .34',fx.timeScale===.34);
  T('L2 jump '+w+(w===3?' zooms':' no zoom'),
    fx.zoom===(w===3?F.JUMP_FX.zoom:1));}
/* capabilities: unlocked != owned */
{const mem={};const st={getItem:k=>mem[k]??null,
   setItem:(k,v)=>{mem[k]=v;},removeItem:k=>{delete mem[k];}};
 let s=C.status({5:false},st);
 T('wireFu locked before B5',!s.unlocked.wireFu&&!s.canClaimWireFu&&!s.wireFu);
 s=C.status({5:true},st);
 T('B5 clear unlocks not owns',s.unlocked.wireFu&&s.canClaimWireFu&&!s.wireFu);
 T('claim before unlock refused',C.claimWireFu({5:false},st)===null);
 s=C.claimWireFu({5:true},st);
 T('explicit select owns',s.wireFu===true&&s.selected.wireFu===true);
 T('ALL lists wireFu',C.ALL.some(a=>a.id==='wireFu'));}
/* progression/score wiring + UI */
T('complete records score+progress',
  /recordBoardScore\(5/.test(b5)&&/recordProgress\(5/.test(b5));
T('level select gated on select',
  /SELECT WIRE FU AT THE SHIP/.test(b5)&&/LEVEL 2 — WIRE FU GAPS/.test(b5));
T('wire button L2 traversal only',
  /roofLevel===2&&U\.wireBtn/.test(src)&&/WIRE FU — HANG/.test(src));
T('version v346',
  /XTRIX_VERSION='v346'/.test(fs.readFileSync(
    path.join(R,'js/version.js'),'utf8')));

console.log(pass+' passed'+(fail.length?'\nFAIL: '+fail.join('\nFAIL: '):''));
process.exit(fail.length?1:0);
