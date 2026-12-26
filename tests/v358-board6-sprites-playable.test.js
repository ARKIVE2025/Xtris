/* v358 Board 6 sprites + player + layout, fully playable loop. */
const fs=require('fs'),path=require('path');
const L=require('../js/board6.js');
let pass=0,fail=0;
function ok(c,n){if(c)pass++;else{fail++;console.log('FAIL',n);}}
const src=fs.readFileSync(path.join(__dirname,'../js/board6.js'),'utf8');
const spr=fs.readFileSync(path.join(__dirname,'../js/board6-sprites.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8');
const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
/* layout: concept positions + 3 doors */
ok(L.ROOM.w===13&&L.ROOM.h===9,'room 13x9');
ok(L.DOORS.map(d=>d.id).join()=== 'north,east,southeast','3 doors north/east/southeast');
ok(L.DOORS[0].y===0&&L.DOORS[1].x===L.ROOM.w&&L.DOORS[2].y>7,'door positions aligned');
const st=id=>L.STATIONS.find(s=>s.id===id);
ok(st('leftDesk').x<4&&st('leftDesk').y<2,'left terminal NW');
ok(st('locker').y<1.2&&st('locker').x>4&&st('locker').x<5.5,'locker north');
ok(st('crate').y>6.5&&st('crate').x<4,'crate SW');
ok(st('rightDesk').x>8&&st('rightDesk').y>5.5,'right terminal SE');
ok(st('wallTerm').x>11&&st('wallTerm').y>3&&st('wallTerm').y<4.5,'wall terminal east');
ok(L.PROPS.length>=10&&L.PROPS.every(p=>p.sprite&&p.drawW>0),'sprite props defined');
['desk','server','core','crate','wallTerm','door','plant','water'].forEach(n=>{
  ok(spr.includes('"'+n+'"')&&spr.includes('data:image/webp;base64,'),'sprite '+n);
  ok(L.PROPS.some(p=>p.sprite===n)||n==='door','prop used '+n);});
/* player: existing locked Runners only, no generated sheets */
ok(src.includes('XtrixRunnerSprites')&&src.includes('XtrixMotion'),'existing Runner sprites drawn');
ok(!/new-character|runnerM.*board6-sprites/i.test(src),'no generated Runner sheet');
ok(src.includes('runnerPose')&&src.includes("sprites.hack")&&src.includes("sprites.crouch"),'idle/walk/hack/block poses');
ok(src.includes('depth')&&src.includes('drawPlayer'),'depth-sorted player+props');
ok(!/minimap/i.test(src.replace(/no top-right minimap/i,'')),'no minimap');
/* reachability: BFS from spawn to every station + door, no dead ends */
function reachable(tx,ty){
  const step=0.25,seen=new Set(),q=[[5.6,4.4]];
  const key=(x,y)=>Math.round(x/step)+','+Math.round(y/step);
  seen.add(key(5.6,4.4));
  while(q.length){const [x,y]=q.shift();
    if(Math.hypot(x-tx,y-ty)<0.9)return true;
    for(const [dx,dy] of [[step,0],[-step,0],[0,step],[0,-step],[step,step],[step,-step],[-step,step],[-step,-step]]){
      const p={x:x+dx,y:y+dy};const ox=p.x,oy=p.y;L.collide(p,0.34);
      if(Math.abs(p.x-ox)>0.01||Math.abs(p.y-oy)>0.01)continue;
      const k=key(p.x,p.y);if(!seen.has(k)){seen.add(k);q.push([p.x,p.y]);}}}
  return false;}
L.STATIONS.forEach(s=>ok(reachable(s.x,s.y),'reachable '+s.id));
L.DOORS.forEach(d=>ok(reachable(Math.min(d.x,12.4),Math.max(d.y,0.6)),'reachable door '+d.id));
/* collision keeps player in room + out of props */
let p={x:2.5,y:0.8};L.collide(p,0.34);
ok(p.y>1.2,'desk collision pushes out');
p={x:-5,y:99};L.collide(p,0.34);
ok(p.x>=0.45&&p.y<=L.ROOM.h-0.45,'room bounds');
/* full loop both Runners: sequence, doors feedback, fight buttons */
['runnerM','runnerF'].forEach(id=>{
  let S=L.newState(id);
  ok(S.runner===id&&S.foes.length===0,id+' no NPCs');
  ok(L.nearestStation(S.player)===null,id+' spawn clear');
  ['leftDesk','locker','crate','rightDesk','wallTerm'].forEach(sid=>{
    const s=st(sid);S.player.x=s.x;S.player.y=s.y+0.8;
    ok(L.nearestStation(S.player).id===sid,id+' near '+sid);
    L.useStation(S,sid);});
  ok(S.complete&&S.power===0,id+' grid down');
  S.player.x=6.05;S.player.y=0.7;
  ok(L.nearestDoor(S.player).id==='north',id+' north door prompt');
  let F=L.newState(id);
  ok(L.playerTap(F,{x:1,y:0})==='tap1',id+' TAP');
  F.player.attackT=0;ok(L.playerTap(F,{x:1,y:0})==='tap2',id+' TAP TAP');
  F.player.attackT=0;ok(L.playerKick(F,{x:1,y:0})==='finisher',id+' TAP TAP KICK');
  F.player.attackT=0;ok(L.playerGrab(F,{x:-1,y:0})==='grab',id+' GRAB');
  ok(/TAP TAP TAP/.test(L.comboPrompt(F)),id+' combo prompt');
  ok(src.includes("mkBtn('USE'")&&src.includes("mkBtn('BLOCK'"),id+' buttons present');});
ok(src.includes('pollPad')&&src.includes('padBlock'),'gamepad playable');
ok(src.includes('comboPrompt(S)'),'combo prompt shown in UI');
ok(idx.includes('board6-sprites.js?v=358')&&/board6\.js\?v=\d+/.test(idx),'index wiring board6');
ok(/'v\d+'/.test(ver),'version single source present');
ok(sw.includes('js/board6-sprites.js'),'SW precaches sprites');
console.log(`v358-board6-sprites-playable ${pass}/${pass+fail}`);
process.exit(fail?1:0);
