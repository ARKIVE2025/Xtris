/* v362 Board 6 from D.L.'s image: identical full-screen room,
   words in Xtrix OS phone, game UI controls, one Runner. */
const fs=require('fs'),path=require('path');
const L=require('../js/board6.js');
let pass=0,fail=0;
function ok(c,n){if(c)pass++;else{fail++;console.log('FAIL',n);}}
const src=fs.readFileSync(path.join(__dirname,'../js/board6.js'),'utf8');
const art=fs.readFileSync(path.join(__dirname,'../js/board6-art.js'),'utf8');
const hud=fs.readFileSync(path.join(__dirname,'../js/capability-hud.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'../css/main.css'),'utf8');
/* identical image art embedded, fills screen both phones */
ok(art.includes('data:image/webp;base64'),'room image embedded');
ok(art.length>150000,'room image is the real picture, not a sketch');
[[667,375,'SE'],[915,412,'Ultra']].forEach(([W,H,name])=>{
  const lay=L.layout(W,H);
  ok(lay.fullBleed&&lay.drawW>=W&&lay.drawH>=H,name+' board fills screen');
  L.STATIONS.forEach(st=>{const q=L.toScreen(lay,st.x,st.y);
    ok(q.x>30&&q.x<W-30&&q.y>40&&q.y<H-10,name+' station in frame '+st.id);});
  L.DOORS.forEach(d=>{const q=L.toScreen(lay,d.x,d.y);
    ok(q.x>30&&q.x<W-10&&q.y>40&&q.y<H,name+' door in frame '+d.id);});
});
ok(src.includes('XtrixBoard6Art'),'draws D.L. image');
ok(src.includes('OCCLUDERS'),'depth slices behind desks');
/* no words on board, words in phone */
ok(!L.labelVisible(),'no station labels on board');
ok(!src.includes("el('div','b6-title'")&&!src.includes('b6-msg')&&
   !src.includes('b6-prompt'),'no title/message/prompt boxes on board');
ok(src.includes('setBoardInfo'),'board words pushed to phone');
ok(hud.includes("'.xtrix-board6'"),'phone present in Board 6');
ok(hud.includes("btn('board','GRID')"),'phone GRID screen');
ok(hud.includes('os-board-obj')&&hud.includes('os-steps'),'phone objective + checklist');
ok(css.includes('.os-board'),'phone board styles');
/* UI matches entire game */
ok(src.includes("el('div','df-controls b6-controls')"),'df controls');
ok(src.includes("el('div','df-joyzone')"),'floating MOVE joystick');
ok(src.includes("el('div','df-diamond')"),'fight diamond');
ok(src.includes("df-act df-shoulder','BLOCK'"),'BLOCK shoulder');
ok(src.includes('data-fight-diamond'),'remappable diamond');
ok(src.includes("el('div','df-hud b6-hud')"),'df HUD pills');
ok(src.includes('pause-menu'),'pause menu');
/* one existing Runner, no NPCs/minimap */
const S=L.newState('runnerM'),F=L.newState('runnerF');
ok(S.runner==='runnerM'&&F.runner==='runnerF','both existing Runners selectable');
ok(S.foes.length===0,'no NPCs');
ok(!src.includes('minimap')&&!src.includes('Minimap'),'no minimap');
ok(src.includes('XtrixRunnerSprites'),'existing Runner sprites only');
/* fully playable: BFS reachability spawn -> stations + doors */
function blocked(x,y){if(!L.inFloor(x,y))return true;
  return L.SOLIDS.some(s=>x>s.x-0.28&&x<s.x+s.w+0.28&&y>s.y-0.28&&y<s.y+s.h+0.28);}
const seen=new Set(['7.6,5.6']),q=[[7.6,5.6]];
while(q.length){const [x,y]=q.shift();
  for(const [dx,dy] of [[.2,0],[-.2,0],[0,.2],[0,-.2]]){
    const nx=+(x+dx).toFixed(1),ny=+(y+dy).toFixed(1),k=nx+','+ny;
    if(seen.has(k)||blocked(nx,ny))continue;seen.add(k);q.push([nx,ny]);}}
function reach(tx,ty){let best=1e9;for(const k of seen){
  const [x,y]=k.split(',').map(Number);
  best=Math.min(best,Math.hypot(x-tx,y-ty));}return best;}
L.STATIONS.forEach(st=>ok(reach(st.x,st.y)<0.45,'reachable '+st.id));
L.DOORS.forEach(d=>ok(reach(d.x,d.y)<0.45,'reachable door '+d.id));
/* sequence + wrong order + completion both Runners */
for(const id of ['runnerM','runnerF']){
  const st=L.newState(id);
  ok(L.useStation(st,'wallTerm')==='wrong-order'&&st.power===100,id+' wrong order refused');
  L.STATIONS.forEach(s2=>L.useStation(st,s2.id));
  ok(st.complete&&st.power===0,id+' grid cut 100->0');}
/* USE nearest wins at east door vs wall terminal */
ok(L.nearestInteract({x:14.4,y:5.1}).kind==='door','door wins when nearest');
ok(L.nearestInteract({x:13.55,y:5.15}).kind==='station','station wins when nearest');
/* fight combo still works */
const c=L.newState('runnerM');
ok(L.playerTap(c,{x:1,y:0})==='tap1','tap1');
c.player.attackT=0;ok(L.playerTap(c,{x:1,y:0})==='tap2','tap2');
c.player.attackT=0;ok(L.playerKick(c,{x:1,y:0})==='finisher','TAP TAP KICK finisher');
/* wiring */
const vnum=(ver.match(/'(v\d+)'/)||[])[1];
ok(/^v\d+$/.test(vnum),'version present '+vnum);
ok(idx.includes('board6.js?v='+vnum.slice(1))&&idx.includes('board6-art.js?v='+vnum.slice(1)),'index queries current version');
ok(sw.includes("'js/board6-art.js','js/board6.js'"),'sw precaches art + board');
console.log(`v362-board6-image-phone ${pass}/${pass+fail}`);
process.exit(fail?1:0);
