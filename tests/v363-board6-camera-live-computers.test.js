/* v363 Board 6 camera pan + live computers (D.L. direction). */
const fs=require('fs'),path=require('path');
const L=require('../js/board6.js');
let pass=0,fail=0;
function ok(c,n){if(c)pass++;else{fail++;console.log('FAIL',n);}}
const src=fs.readFileSync(path.join(__dirname,'../js/board6.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8');
[[667,375,'SE'],[915,412,'Ultra']].forEach(([W,H,name])=>{
  const lay=L.layout(W,H);
  ok(lay.fullBleed&&lay.panX>20&&lay.panY>20,name+' zoom past cover, room can pan');
  /* full image reachable: corners of pan range show all edges */
  const nw=L.layout(W,H,{x:0,y:0}),se=L.layout(W,H,{x:-lay.panX,y:-lay.panY});
  ok(nw.ox===0&&nw.oy===0,name+' top-left edge reachable');
  ok(Math.abs(se.ox+se.drawW-W)<0.01&&Math.abs(se.oy+se.drawH-H)<0.01,
     name+' bottom-right edge reachable');
  /* camera follows Runner to stations/doors, keeps him in frame */
  [...L.STATIONS,...L.DOORS].forEach(t=>{
    const cam=L.cameraTarget(W,H,t);
    const q=L.toScreen(L.layout(W,H,cam),t.x,t.y);
    ok(q.x>25&&q.x<W-25&&q.y>35&&q.y<H-5,name+' camera frames '+t.id);});
  /* spawn view centred-ish, no void */
  const c0=L.cameraTarget(W,H,{x:7.6,y:5.6});
  ok(c0.x<=-0&&c0.x>=-lay.panX&&c0.y<=0&&c0.y>=-lay.panY,name+' spawn camera clamped');
  /* smooth step moves partway, reduced motion snaps */
  const cam={x:0,y:0};
  L.stepCamera(cam,W,H,{x:15,y:8.7},0.016,false);
  ok(cam.x<0&&cam.x>-lay.panX,name+' smooth pan partway');
  L.stepCamera(cam,W,H,{x:15,y:8.7},0.016,true);
  ok(Math.abs(cam.x+lay.panX)<0.01,name+' reduced motion snaps to edge');
});
/* live screens aligned on image, sequence offline, PG stays lit */
ok(L.SCREENS.length>=12,'computer screens mapped');
L.SCREENS.forEach(sc=>{
  ok(sc.pts.every(pt=>pt[0]>0&&pt[0]<1&&pt[1]>0&&pt[1]<1),'screen in image '+sc.id);
  const b0=L.screenBrightness(sc,{step:0});
  const b5=L.screenBrightness(sc,{step:5});
  if(sc.step===0)ok(b0===1&&b5===1,'PG screen stays lit '+sc.id);
  else ok(b0===1&&b5<0.1,'screen goes offline '+sc.id);});
[1,2,3,5].forEach(step=>{
  const gone=L.SCREENS.filter(sc=>sc.step===step);
  ok(gone.length>0,'step '+step+' takes screens offline');
  ok(gone.every(sc=>L.screenBrightness(sc,{step:step-1})>0.4&&
     L.screenBrightness(sc,{step})<0.1),'step '+step+' dim timing');});
ok(src.includes('drawScreens(c,lay)'),'screens drawn in camera space');
ok(src.includes('scrolling code/data bars'),'scrolling code');
ok(src.includes('blinking status light'),'blinking lights');
ok(src.includes('prefers-reduced-motion'),'reduced motion respected');
ok(src.includes('stepCamera(camera,wrap.clientWidth'),'camera follows in step');
/* preserved v362 */
ok(src.includes('XtrixBoard6Art')&&src.includes('setBoardInfo'),'image + phone GRID kept');
ok(src.includes('df-diamond')&&src.includes('pause-menu'),'controls/pause kept');
ok(!L.labelVisible(),'no words on board kept');
const S=L.newState('runnerF');
L.STATIONS.forEach(st=>L.useStation(S,st.id));
ok(S.complete&&S.power===0,'sequence still completes');
const vnum=(ver.match(/'(v\d+)'/)||[])[1];
ok(vnum==='v363','version v363');
ok(idx.includes('board6.js?v=363')&&idx.includes('board6-art.js?v=363'),'index queries v363');
console.log(`v363-board6-camera-live-computers ${pass}/${pass+fail}`);
process.exit(fail?1:0);
