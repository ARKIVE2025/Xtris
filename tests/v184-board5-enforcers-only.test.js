/* v184 D.L.: Board 5 has the wrong NPCs - enforcers only,
   no witness/civilian NPCs on any roof. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');let n=0,f=0;
const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const df=read('js/dev-fight.js'),idx=read('index.html'),sw=read('sw.js');
const sb={console,Math};sb.window=sb;sb.globalThis=sb;
sb.XtrixDevTest={active:()=>true,canUse:()=>true};
vm.createContext(sb);vm.runInContext(df,sb);
const F=sb.XtrixDevFight;
ok(!F.roofNpcs,'witness spawner removed');
ok(!F.ROOF.npcKeys,'witness sprite roster removed');
ok(!df.includes('XtrixNpc.draw'),'witness draw removed');
for(let w=1;w<=5;w++){
  const S=F.create({rooftop:true,flow:true,roofWave:w});
  ok(S.npcs.length===0,'roof '+w+' no witness NPCs');
  ok(S.enemies.length>0&&S.enemies.every(e=>/^enforcer/.test(e.kind)),
    'roof '+w+' enemies are enforcers only');
  for(let i=0;i<30;i++)F.step(S,1/60,{});
  ok(S.npcs.length===0,'roof '+w+' stays enforcers only');
}
ok(sw.includes('jack-in-v185'),'sw cache v185');
ok(idx.includes('VERSION v185')&&idx.includes('?v=185'),'version v185');
console.log(`v184 ${n-f}/${n}`);process.exit(f?1:0);
