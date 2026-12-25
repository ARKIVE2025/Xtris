"use strict";
/* v347 Remove Wire Fu jumping (D.L. Dec 24): Board 5 Level 2
   gaps are normal running jumps, no capability/select gate.
   Board 5 story clarity kept; arena Wire Fu combat kept.
   Movement/locks untouched. */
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
const cap=fs.readFileSync(path.join(R,'js/capabilities.js'),'utf8');

/* story kept */
{const S=F.create({rooftop:true,roofWave:1});
 T('roof1 objective signal',/SIGNAL TRAPPED/.test(F.roofObjective(S)));
 T('banner carry signal',/CARRY THE SIGNAL/.test(S.banner));
 S.roof.phase='phone';
 T('phone objective transmit',/TRANSMIT THE SIGNAL/.test(F.roofObjective(S)));
 S.status='won';
 T('won objective PG route',/PG HAS THE POWER ROUTE/.test(F.roofObjective(S)));
 T('panels connect 1-4',/escaped the office/.test(b5)&&
   /rations PG/.test(b5)&&/stop the transmission/.test(b5));
 T('relay + phone labels',/PG SIGNAL — TRAPPED IN RELAY/.test(src)&&
   /PHONE — TRANSMIT/.test(src));}

/* L2 gaps wider than L1 except final cap, all normal-jumpable */
T('L2 gaps wider/equal',F.ROOF_L2_GAPS.every((g,i)=>g>=F.ROOF.gaps[i]));
T('L2 max within proven L1 max',
  Math.max(...F.ROOF_L2_GAPS)<=Math.max(...F.ROOF.gaps));
T('L1 geo unchanged',F.roofGeo(1).gaps.join()===F.ROOF.gaps.join());

function cross(runner,wave,level){
  sel=runner;
  const S=F.create({rooftop:true,roofWave:wave,runPhase:true,
    roofLevel:level,runner:runner});
  S.enemies=[];const p=S.player,seg=wave-1;
  const edge=F.roofGeo(level).starts[seg]+F.ROOF.roofW;
  let jumped=false;
  for(let t=0;t<14;t+=1/60){
    if(!jumped&&p.mode==='free'&&p.x>=edge-30){
      F.action(S,'jump');jumped=true;}
    F.step(S,1/60,{right:true});
    if(S.roof.seg>seg)return{S,p,ok:true};
    if(p.mode==='free'&&jumped&&p.x<edge-400&&t>2)
      return{S,p,ok:false};
  }
  return{S,p,ok:S.roof.seg>seg};}

for(const runner of ['runnerM','runnerF']){
  for(let w=1;w<=5;w++){
    const r=cross(runner,w,2);
    T(runner+' L2 gap '+w+' normal jump crosses, no wire',
      r.ok&&!r.p.wireFu);}
  const l1=cross(runner,5,1);
  T(runner+' L1 widest normal jump crosses',l1.ok);
}

/* Wire Fu refused on Board 5 both levels/phases, arena kept */
{sel='runnerM';
 for(const level of [1,2]){
   const S=F.create({rooftop:true,roofWave:1,runPhase:true,roofLevel:level});
   S.enemies=[];S.player.mode='air';S.player.z=120;
   T('Board5 L'+level+' wirefu refused',
     F.action(S,'wirefu')===false&&!S.player.wireFu&&
     /ARENA TEST ONLY/.test(S.banner));}
 const SF=F.create({rooftop:true,roofWave:1,roofLevel:2});
 T('Board5 fight wirefu refused',F.action(SF,'wirefu')===false);
 const A=F.create({});
 T('arena wirefu still starts',F.action(A,'wirefu')===true&&
   A.player.wireFu===true);}

/* slow/zoom: uniform slow, zoom 3rd only, both levels */
for(const level of [1,2])for(let w=1;w<=5;w++){
  const S=F.create({rooftop:true,roofWave:w,runPhase:true,roofLevel:level});
  const edge=F.roofGeo(level).starts[w-1]+F.ROOF.roofW;
  Object.assign(S.player,{x:edge+40,mode:'air',z:150,vx:340,vz:0});
  const fx=F.roofJumpFx(S);
  T('L'+level+' jump '+w+' slow .40',fx.timeScale===.40);
  T('L'+level+' jump '+w+(w===3?' zooms':' no zoom'),
    fx.zoom===(w===3?F.JUMP_FX.zoom:1));}

/* no capability/select gate for jumps */
T('ALL has no wireFu capability',!C.ALL.some(a=>a.id==='wireFu'));
T('no claimWireFu',C.claimWireFu===undefined&&!/claimWireFu/.test(cap));
{const mem={};const st={getItem:k=>mem[k]??null,
   setItem:(k,v)=>{mem[k]=v;},removeItem:k=>{delete mem[k];}};
 const s=C.status({5:true},st);
 T('status no canClaimWireFu',s.canClaimWireFu===undefined);}
T('board5 no select prompt',!/SELECT WIRE FU/.test(b5)&&
  /LEVEL 2 — WIDER GAPS/.test(b5));
T('no traversal hooks',!/roofWireFu|roofHang|roofDive|wireFuOwned/.test(src+b5));
T('no wire jump prompts',
  !/WIRE FU GAP|THEN WIRE FU|JUMP, WIRE FU|WIRE FU — HANG/.test(src+b5));
T('complete records score+progress',
  /recordBoardScore\(5/.test(b5)&&/recordProgress\(5/.test(b5));
T('version v347',
  /XTRIX_VERSION='v347'/.test(fs.readFileSync(
    path.join(R,'js/version.js'),'utf8')));

console.log(pass+' passed'+(fail.length?'\nFAIL: '+fail.join('\nFAIL: '):''));
process.exit(fail.length?1:0);
