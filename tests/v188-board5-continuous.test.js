/* v188 D.L.: no break after a wave to move to jump - Board 5 is
   one continuous gaming board. Cliff verdict: wire all 5 gaps. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const R=path.join(__dirname,'..');let n=0;
const t=(c,m)=>{assert(c,m);n++;};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const df=read('js/dev-fight.js'),b5=read('js/board5.js'),
  idx=read('index.html'),sw=read('sw.js');
const sb={console,Math};sb.window=sb;sb.globalThis=sb;
sb.XtrixDevTest={active:()=>true,canUse:()=>true};
vm.createContext(sb);vm.runInContext(df,sb);
const F=sb.XtrixDevFight,ROOF=F.ROOF;
t(JSON.stringify(ROOF.gaps)==='[180,220,260,300,340]','cliff gaps all 5');
t(ROOF.starts.length===6&&ROOF.phoneX>ROOF.starts[5],'one world, phone roof');
t(!b5.includes('legacyJump')&&!b5.includes('integratedJump'),
  'no separate jump screen');
t(b5.includes('runPhase:!!runPhase')&&b5.includes('onWin:complete'),
  'dev jump + completion in same board');
/* wave clear: no win, no break - phase run in same state */
let S=F.create({rooftop:true,flow:true,roofWave:1});
S.enemies.forEach(e=>{e.mode='dead';e.hp=0;});
F.step(S,1/60,{});
t(S.status==='fighting'&&S.roof.phase==='run','wave clear keeps playing');
/* every gap: full run, jump at edge, land into next fight/phone */
for(let roof=1;roof<=5;roof++){
  S=F.create({rooftop:true,flow:true,roofWave:roof,runPhase:true});
  const edge=ROOF.starts[roof-1]+ROOF.roofW;let jumped=false;
  for(let i=0;i<60*15;i++){
    if(!jumped&&S.player.x>=edge-6&&S.player.mode==='free'){
      F.action(S,'jump');jumped=true;}
    F.step(S,1/60,{right:true,mx:1});
    if((roof<5&&S.roof.seg>=roof)||S.status==='won')break;
  }
  t(S.roof.seg===roof,'gap '+roof+' crossed');
  if(roof<5)t(S.roof.phase==='fight'&&S.wave===roof+1&&
    S.enemies.length>0&&S.enemies.every(e=>/^enforcer/.test(e.kind)),
    'land roof '+(roof+1)+' straight into enforcer wave');
  else t(S.status==='won','final jump + phone wins board');
}
/* miss = ledge retry, no death, no wave repeat */
S=F.create({rooftop:true,flow:true,roofWave:1,runPhase:true});
for(let i=0;i<60*8&&S.roof.attempts<2;i++)
  F.step(S,1/60,{right:true,mx:1});
t(S.roof.attempts===2&&S.status==='fighting'&&S.roof.phase==='run',
  'miss ledge-retries in same board');
t(idx.includes('VERSION v188')&&sw.includes('jack-in-v188'),'v188 bump');
t(df.includes('sprites-data.js?v=188')&&
  df.includes('building-facade-windows'),'cliff sprites wired');
console.log('v188-board5-continuous',n+'/'+n);
