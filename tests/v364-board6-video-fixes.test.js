const fs=require('fs'),path=require('path');const L=require('../js/board6.js');
let pass=0,fail=0;const ok=(c,n)=>{c?pass++:(fail++,console.log('FAIL',n))};
const src=fs.readFileSync(path.join(__dirname,'../js/board6.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'../css/main.css'),'utf8');
const hud=fs.readFileSync(path.join(__dirname,'../js/capability-hud.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8');
[[667,375,'SE'],[915,412,'Ultra'],[780,360,'video']].forEach(([W,H,name])=>{
 const lay=L.layout(W,H);
 ok(lay.contained&&lay.drawW<=W+0.5&&lay.drawH<=H+0.5&&lay.ox>=-0.5&&lay.oy>=-0.5,name+' whole image contained');
 ok(lay.panX===0&&lay.panY===0,name+' no camera crop/pan');
 [...L.DOORS,...L.STATIONS].forEach(o=>{const q=L.toScreen(lay,o.x,o.y);
  ok(q.x>20&&q.x<W-20&&q.y>30&&q.y<H-5,name+' visible '+o.id);});
 ok(Math.abs(L.playerHeight(lay.drawH)/lay.drawH-0.245)<1e-9,name+' player height ratio');
});
ok(src.includes("c.filter='blur(14px)"),'cover backdrop fills screen');
/* constant scale every pose both runners: ay differs, scale must not */
[228,224,220,153,129,210].forEach(ay=>ok(L.poseScale(100,{ay})===100/228,'constant pose scale ay '+ay));
ok(!src.includes('sprites.hack'),'no blue hack pose object');
ok(src.includes('sprites.idle'),'USE uses existing idle Runner');
/* collision: cannot walk through desk/locker/core/right desk */
[[2.2,3.4],[4.2,1.7],[7.5,1.4],[12.6,3.2],[3.9,6.6]].forEach(([x,y])=>{
 const p={x,y};L.collide(p,0.28);
 ok(!L.SOLIDS.some(s=>p.x>s.x&&p.x<s.x+s.w&&p.y>s.y&&p.y<s.y+s.h),'pushed out solid '+x+','+y);});
/* BFS reachability stations+doors */
function blocked(x,y){return !L.inFloor(x,y)||L.SOLIDS.some(s=>x>s.x-0.28&&x<s.x+s.w+0.28&&y>s.y-0.28&&y<s.y+s.h+0.28);}
const seen=new Set(['7.6,5.6']),q=[[7.6,5.6]];
while(q.length){const [x,y]=q.shift();for(const [dx,dy] of [[.2,0],[-.2,0],[0,.2],[0,-.2]]){
 const nx=+(x+dx).toFixed(1),ny=+(y+dy).toFixed(1),k=nx+','+ny;
 if(seen.has(k)||blocked(nx,ny))continue;seen.add(k);q.push([nx,ny]);}}
const reach=(tx,ty)=>Math.min(...[...seen].map(k=>{const [x,y]=k.split(',').map(Number);return Math.hypot(x-tx,y-ty);}));
[...L.STATIONS,...L.DOORS].forEach(o=>ok(reach(o.x,o.y)<0.45,'reachable '+o.id));
/* sequence both runners */
for(const id of ['runnerM','runnerF']){const S=L.newState(id);
 L.STATIONS.forEach(st=>L.useStation(S,st.id));ok(S.complete&&S.power===0,id+' sequence');}
ok(hud.includes('peekUntil=0'),'phone peek does not cover buttons');
ok(css.includes('.xtrix-board6 .df-controls{padding-right:calc(42px'),'BLOCK clear of phone tab');
ok(css.includes('.xtrix-board6 .df-joybase')&&css.includes('opacity:.92'),'MOVE joystick visible');
ok(css.includes('#capHud.os-open{right:'),'phone open on screen');
ok(ver.includes("'v364'")&&idx.includes('board6.js?v=364'),'version v364 wiring');
console.log(`v364-board6-video-fixes ${pass}/${pass+fail}`);process.exit(fail?1:0);
