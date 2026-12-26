/* v360 Board 6 P0 fit + HUD: whole room inside both phones,
   controls clear of doors/stations, one objective surface. */
const fs=require('fs'),path=require('path');
const L=require('../js/board6.js');
let pass=0,fail=0;
function ok(c,n){if(c)pass++;else{fail++;console.log('FAIL',n);}}
const src=fs.readFileSync(path.join(__dirname,'../js/board6.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8');
function P(lay,gx,gy){return{x:lay.ox+(gx-gy)*lay.tw/2,y:lay.oy+(gx+gy)*lay.th/2};}
function inRect(q,r,pad){return q.x>r.x-(pad||0)&&q.x<r.x+r.w+(pad||0)&&
  q.y>r.y-(pad||0)&&q.y<r.y+r.h+(pad||0);}
[[667,375,'SE'],[915,412,'Ultra']].forEach(([W,H,name])=>{
  const lay=L.layout(W,H);
  ok(lay.wallTop>=48,name+' wall top below HUD band: '+lay.wallTop.toFixed(1));
  ok(lay.floorBottom<=H-4,name+' floor bottom inside: '+lay.floorBottom.toFixed(1));
  ok(lay.left>=4&&lay.right<=W-4,name+' room sides inside');
  ok(lay.right<lay.cluster.x,name+' room clear of button cluster');
  /* objectives not under cluster or joystick */
  const east=P(lay,12.88,2.2),se=P(lay,12.88,8.1),
        wall=P(lay,11.2,3.35),crate=P(lay,3,7),right=P(lay,9.75,6.35);
  [['east door',east],['se door',se],['wall terminal',wall],
   ['right terminal',right]].forEach(([n,q])=>
    ok(!inRect(q,lay.cluster,6),name+' '+n+' clear of cluster'));
  ok(!inRect(crate,lay.joy,6),name+' crate clear of joystick');
  /* station + door labels inside viewport (label anchors) */
  L.STATIONS.forEach(st=>{const q=P(lay,st.x,st.y);
    ok(q.y-lay.th*2.15>40&&q.x>30&&q.x<W-30,name+' label inside '+st.id);});
  ok(lay.tw>38,name+' tile size readable '+lay.tw.toFixed(1));
});
/* one objective surface: title panel only, prompt context/combo */
ok(src.includes("title.textContent='BOARD 6"),'objective in title panel');
ok(!src.includes('prompt.textContent=objective'),'prompt does not repeat objective');
ok(src.includes('var fighting='),'combo line only while fighting matters');
ok(src.includes('msgUntil'),'feedback toast auto-hides');
ok(src.includes("right:calc(env(safe-area-inset-right,0px) + 72px)"),
  'EXIT clear of settings gear');
ok(src.includes("devFab.classList.add('hidden')"),'DEV fab hidden in Board 6');
ok(src.includes('safe-area-inset'),'safe-area insets on HUD/controls');
const vnum=(ver.match(/'(v\d+)'/)||[])[1];
ok(idx.includes('board6.js?v='+vnum.slice(1)),'index board6 query matches version');
ok(!!vnum,'version single source '+vnum);
console.log(`v360-board6-p0-fit-hud ${pass}/${pass+fail}`);
process.exit(fail?1:0);
