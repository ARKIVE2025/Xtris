/* v183 Cliff arena layout + D.L. Board5 scale + wave->jump roofs */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');let n=0,f=0;
const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const df=read('js/dev-fight.js'),b5=read('js/board5.js'),css=read('css/main.css');
const sb={console,Math};sb.window=sb;sb.globalThis=sb;
sb.XtrixDevTest={active:()=>true,canUse:()=>true};
vm.createContext(sb);vm.runInContext(df,sb);
const F=sb.XtrixDevFight;
/* gesture guard */
ok(F.dashGesture([{t:0,x:0,y:0},{t:120,x:90,y:8}]).dir===1,'flick right dash');
ok(F.dashGesture([{t:0,x:0,y:0},{t:120,x:-90,y:8}]).dir===-1,'flick left dash');
ok(F.dashGesture([{t:0,x:0,y:0},{t:120,x:6,y:-90}]).dy===-1,'flick up lane dodge');
ok(!F.dashGesture([{t:0,x:0,y:0},{t:600,x:90,y:0}]),'slow walk drag no dash');
ok(!F.dashGesture([{t:0,x:0,y:0},{t:120,x:30,y:0}]),'small move no dash');
ok(!F.dashGesture([{t:0,x:0,y:0},{t:120,x:70,y:70}]),'diagonal no dash');
/* lane dash sim */
const A=F.create({});A.player.y=438;
ok(F.action(A,'dash',{dy:1})&&A.player.y===484,'lane dodge down');
/* arena layout static */
ok(df.includes("[contextBtn,tapBtn,blockBtn,grabBtn,punchBtn,kickBtn]"),'arena 4 big + context/tap');
ok(!df.includes("[autoBtn,tapBtn,grabBtn,burstBtn,takedownBtn,blockBtn,dashBtn"),'no dash/jump buttons arena');
ok(df.includes("anyBroken?'TAKEDOWN!':'GRAB'"),'grab becomes takedown');
ok(df.includes("autoBtn.style.display=U.paused?'':'none'"),'mode toggle pause only');
ok(df.includes('ctxReady'),'context only when relevant');
ok(css.includes('.df-arena .df-acts{grid-template-columns:repeat(2,88px)'),'big button grid');
ok(df.includes('S.auto'),'AUTO preserved');
/* board4 layout untouched */
ok(df.includes('[hackBtn,blockBtn,dashBtn,grabBtn,decoyBtn'),'board4 layout unchanged');
/* scale */
ok(df.includes('isPlayer?228:o.kind'), 'roof human scale');
ok(df.includes('202*depthScale(npc.y)'),'npc scale up');
ok(!df.includes('npc.y+34,npc.dir,150'),'old npc scale gone');
/* wave -> jump roofs */
for(let w=1;w<=5;w++){
  const S=F.create({rooftop:true,flow:true,roofWave:w});
  ok(S.wave===w&&S.maxWave===w&&S.roofWave===w,'roof '+w+' single wave');
  ok(S.enemies.length===F.ROOF_WAVES[w-1].length,'roof '+w+' wave size');
  ok(S.npcs.length===Math.min(10,w*2),'roof '+w+' witnesses');
  S.enemies.forEach(e=>e.mode='dead');F.step(S,1/60,{});
  ok(S.status==='won','roof '+w+' clear wins roof');
}
ok(b5.includes('onWin:function(){jump(n);}'),'wave clear -> jump');
ok(b5.includes('roof(roofNo+1)'),'land -> next roof');
ok(b5.includes('THE JUMP')&&b5.includes('finalJump'),'jump progress/final');
ok(b5.includes('completeBoard(5)'),'final jump completes board5');
console.log(`v183 ${n-f}/${n}`);process.exit(f?1:0);
