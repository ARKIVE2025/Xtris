const assert=require('assert');const fs=require('fs');
const B=require('../js/board6.js');let n=0;const ok=(c,m)=>{assert(c,m);n++;};
// per-station kinds + 2.5-3s durations
const kinds={leftDesk:'type',locker:'pull',crate:'kneel',rightDesk:'reroute',wallTerm:'cut'};
B.STATIONS.forEach(st=>{ok(st.hackKind===kinds[st.id],'kind '+st.id);
  ok(st.hackDur>=2.5&&st.hackDur<=3,'dur '+st.id+' '+st.hackDur);
  ok(st.hackAt&&st.hackAt[0]>0&&st.hackAt[0]<1&&st.hackAt[1]>0&&st.hackAt[1]<1,'at '+st.id);});
// channel: no instant completion, power interpolates, completes after
let S=B.newState('runnerM');
ok(B.startHack(S,'locker')==='wrong-order'&&!S.hack&&S.power===100,'wrong order refused');
ok(B.startHack(S,'leftDesk')==='start'&&S.hack&&S.power===100&&!S.checked.leftDesk,'channel starts, not done');
ok(B.startHack(S,'leftDesk')==='busy','busy');
ok(B.animState(S).kind==='hack'&&B.animState(S).hackKind==='type','hack anim');
ok(B.playerTap(S,{x:1,y:0})===null&&B.playerKick(S,{x:1,y:0})===null&&B.playerGrab(S,{x:1,y:0})===null,'fight locked');
let ticks=0;
for(let t=0;t<2.4;t+=0.1){ok(B.stepHack(S,0.1,{})==='working','working');
  if(S.hack&&S.hack.tickNow)ticks++;}
ok(S.hack.prog>0.85&&S.power===100,'still not complete at prog '+S.hack.prog);
ok(B.displayPower(S)<86&&B.displayPower(S)>79,'display power interpolates '+B.displayPower(S));
ok(ticks>=5,'ticks fire '+ticks);
ok(B.stepHack(S,0.3,{})==='step'&&!S.hack&&S.power===80&&S.checked.leftDesk,'completes after channel');
ok(S.hackFlash>0,'completion flash');
// cancel by move and by block, nothing lost
ok(B.startHack(S,'locker')==='start','breaker starts');
B.stepHack(S,1,{});ok(B.stepHack(S,0.1,{moveMag:0.9})==='cancel'&&!S.hack&&S.power===80&&!S.checked.locker,'move cancels');
ok(B.startHack(S,'locker')==='start','restart after cancel');
ok(B.stepHack(S,0.1,{blocking:true})==='cancel'&&S.power===80,'block cancels');
ok(B.stepHack(S,0.1,{moveMag:0.3})===null,'small drift no hack');
// full sequence through channels, both Runners
['runnerM','runnerF'].forEach(r=>{
  let G=B.newState(r);
  ['leftDesk','locker','crate','rightDesk','wallTerm'].forEach(id=>{
    ok(B.startHack(G,id)==='start',r+' start '+id);
    let res;for(let t=0;t<4&&G.hack;t+=0.1)res=B.stepHack(G,0.1,{});
    ok(res==='step'||res==='complete',r+' done '+id+' '+res);});
  ok(G.complete&&G.power===0,r+' complete');});
// screens: surge then progressive dim; PG brightens on reroute
S=B.newState('runnerM');B.startHack(S,'leftDesk');
const left=B.SCREENS.find(x=>x.id==='left1'),pg=B.SCREENS.find(x=>x.id==='right1');
S.hack.prog=0.05;ok(B.screenBrightness(left,S)>1.2,'surge');
S.hack.prog=0.5;const mid=B.screenBrightness(left,S);
S.hack.prog=0.95;ok(B.screenBrightness(left,S)<mid&&B.screenBrightness(left,S)<0.2,'progressive dim');
S=B.newState('runnerM');['leftDesk','locker','crate'].forEach(id=>B.useStation(S,id));
B.startHack(S,'rightDesk');S.hack.prog=0.8;
ok(B.screenBrightness(pg,S)>1.4,'PG brightens reroute');
// wiring: sounds, phone %, ring/stream, reduced motion, version
const b6=fs.readFileSync(__dirname+'/../js/board6.js','utf8');
const sfx=fs.readFileSync(__dirname+'/../js/settings-sfx.js','utf8');
const hud=fs.readFileSync(__dirname+'/../js/capability-hud.js','utf8');
['hackStart','hackTick','hackClunk','hackDone','deny'].forEach(k=>
  ok(b6.includes("sfx('"+k+"')")||sfx.includes(k+':'),'sound '+k));
['hackStart:','hackTick:','hackClunk:'].forEach(k=>ok(sfx.includes(k),'sfx def '+k));
ok(b6.includes('hackPct')&&hud.includes('os-hackbar')&&hud.includes('HACKING '),'phone %');
ok(b6.includes('drawHackFx')&&b6.includes('progress ring')&&b6.includes('code stream'),'ring+stream');
ok(b6.includes('reducedMotion')&&b6.includes('no particles'),'reduced motion');
ok(!/sprites\.hack/.test(b6),'no bad hack pose swap');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
ok(ver.includes("'v367'"),'version v367');
const admin=fs.readFileSync(__dirname+'/../admin.html','utf8');
ok(admin.includes('js/version.js?v=367')&&admin.includes('js/admin.js?v=367'),'admin queries v367');
console.log('v367-board6-hack-animations',n+'/'+n);
