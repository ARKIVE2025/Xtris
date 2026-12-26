/* v361 Board 6 P1: room art/scale/labels/doors. */
const fs=require('fs'),path=require('path');
const L=require('../js/board6.js');
let pass=0,fail=0;
function ok(c,n){if(c)pass++;else{fail++;console.log('FAIL',n);}}
const src=fs.readFileSync(path.join(__dirname,'../js/board6.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8');
/* scale table vs player 1.7 tiles */
ok(L.visibleHeightTiles('door',L.DOOR_DRAW_W)>L.PLAYER_H_TILES,'door taller than Runner');
L.PROPS.forEach(pr=>{
  const h=L.visibleHeightTiles(pr.sprite,pr.drawW);
  ok(h<=L.PLAYER_H_TILES*1.1,'prop not oversized '+pr.sprite+' '+h.toFixed(2));
  ok(h>=L.PLAYER_H_TILES*0.5,'prop not undersized '+pr.sprite+' '+h.toFixed(2));});
/* locker relabelled to match cabinet sprite */
ok(!L.STATIONS.some(s=>s.label==='LOCKER'),'no LOCKER label on server sprite');
ok(L.STATIONS[1].label==='BREAKER CABINET','breaker cabinet label');
/* labels only next/near/done */
const S=L.newState('runnerM');
ok(L.labelVisible(S,L.STATIONS[0],false),'next station labelled');
ok(!L.labelVisible(S,L.STATIONS[2],false),'later station unlabelled');
ok(L.labelVisible(S,L.STATIONS[2],true),'near station labelled');
S.checked.crate=true;
ok(L.labelVisible(S,L.STATIONS[2],false),'done station labelled');
/* rings in front of props (south of station point) */
L.STATIONS.forEach(st=>ok(st.ring.y>st.y,'ring in front '+st.id));
/* shipped floor/wall sprites drawn, solid walls, parapet last */
ok(src.includes("propImg('floor')"),'floor sprite drawn');
ok(src.includes('solid code walls'),'solid concept walls');
ok(src.includes('thickness cap'),'solid wall cap');
ok(src.indexOf('front parapets last')>src.indexOf('depth-sorted props'),'parapet occludes feet');
ok(src.includes('depthOf(pr.x+pr.w,pr.y+pr.h)'),'one depth rule props');
ok(src.includes("pr.station?1:0.8"),'non-station props dimmer');
ok(src.includes('DOOR_DRAW_W'),'doors use scale table');
/* geometry: door labels + station labels inside both phones */
function P(lay,gx,gy,z){return{x:lay.ox+(gx-gy)*lay.tw/2,
  y:lay.oy+(gx+gy)*lay.th/2-(z||0)*lay.th};}
[[667,375,'SE'],[915,412,'Ultra']].forEach(([W,H,name])=>{
  const lay=L.layout(W,H);
  L.STATIONS.forEach(st=>{const q=P(lay,st.x,st.y,st.labelZ);
    ok(q.y>34&&q.x>40&&q.x<W-40,name+' station label inside '+st.id+' '+q.x.toFixed(0)+','+q.y.toFixed(0));});
  L.DOORS.forEach(dr=>{
    const cx=dr.side==='north'?dr.x+0.55:12.95;
    const gy=dr.side==='north'?0.06:dr.y+0.1;
    const q=P(lay,cx,gy,4.05);
    ok(q.y>34&&q.x>40&&q.x<lay.cluster.x+40,name+' door label inside '+dr.id+' '+q.x.toFixed(0)+','+q.y.toFixed(0));});
  ok(lay.wallTop>=48&&lay.floorBottom<=H-4,name+' room still fits P0');
});
const vnum=(ver.match(/'(v\d+)'/)||[])[1];
ok(vnum==='v361','version v361');
ok(idx.includes('board6.js?v=361'),'index board6 query v361');
console.log(`v361-board6-p1-room ${pass}/${pass+fail}`);
process.exit(fail?1:0);
