/* v411 Board 7 bigger UI + sliding side panel (D.L. screenshot:
   extra screen space, panel sliding from the side). */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
let pass=0,fail=0;
function ok(cond,label){if(cond){pass++;}else{fail++;console.log('FAIL',label);}}
const b7=read('js/board7.js'),idx=read('index.html'),ver=read('js/version.js');
ok(ver.includes("XTRIX_VERSION='v411'"),'version v411');
ok(idx.includes('js/board7.js?v=411'),'index board7 query v411');
/* drawer: overlay, slides from right, no display none toggle */
ok(b7.includes('transform:translateX(105%)'),'panel parked off-screen right');
ok(b7.includes('.b7-panel.open{transform:translateX(0)'),'panel slides in from side');
ok(b7.includes('transition:transform .28s ease'),'panel slide transition');
ok(b7.includes('prefers-reduced-motion:reduce')&&b7.includes('.b7-panel{transition:none}'),'reduced motion: no slide');
ok(!b7.includes("border-left:1px solid rgba(70,255,122,.55);display:none"),'panel no longer display:none');
ok(b7.includes('pointer-events:none')&&b7.includes('pointer-events:auto'),'closed drawer cannot eat taps');
/* layout: no reserved panel width anywhere */
ok(!b7.includes('panelOpen?panelW()'),'no layout path reserves panel width');
ok(b7.includes('var availW=w-8'),'console uses full width');
/* content-rect fit: bigger, nothing pictured cut */
ok(b7.includes('var B7_VIEW=[0,48,IMG_W,862]'),'console content rect');
const IMG_W=1672,IMG_H=941,BAR=56,TOP=30,VIEW=[0,48,IMG_W,862];
function layout(w,h){const availW=w-8,availH=h-BAR-TOP;
  const vw=VIEW[2]-VIEW[0],vh=VIEW[3]-VIEW[1];
  const s=Math.min(availW/vw,availH/vh);
  return{x:4+Math.max(0,(availW-vw*s)/2)-VIEW[0]*s,
    y:TOP+Math.max(0,(availH-vh*s)/2)-VIEW[1]*s,s};}
function oldS(w,h,panel){return Math.min((w-(panel?310:0)-8)/IMG_W,(h-66-34)/IMG_H);}
[[915,412],[667,375],[1024,472]].forEach(([w,h])=>{
  const L=layout(w,h);
  ok(L.s>oldS(w,h,false)*1.1,w+'x'+h+' console >10% bigger than v410 closed ('+L.s.toFixed(3)+' vs '+oldS(w,h,false).toFixed(3)+')');
  ok(L.s>oldS(w,h,true)*1.1,w+'x'+h+' console >10% bigger than v410 panel-open');
  /* pictured rects stay inside the strip between counters and bar */
  const monTop=L.y+67*L.s,monBot=L.y+834*L.s,iconBot=L.y+814*L.s,lunaTop=L.y+92*L.s;
  ok(monTop>=TOP-0.5&&monBot<=h-BAR+0.5,w+'x'+h+' monitor rows inside strip');
  ok(iconBot<=h-BAR+0.5&&lunaTop>=TOP,w+'x'+h+' icons/Luna inside strip');
  ok(L.x+35*L.s>=0&&L.x+1642*L.s<=w+0.5,w+'x'+h+' console width fits screen');
});
/* zoom full width + drawer slides away */
/* v415 pin update (directed): the zoom window is now the shared
   zoomRect — still full width (x=0, w) with the drawer sliding
   away; only the height also reserves the zoom action band. */
ok(b7.includes('function zoomRect(w,h)')&&
   b7.includes('return[0,54,w,h-54-B7_BAR_H-B7_ZOOMBAR_H-16];'),'zoom full width');
ok(b7.includes("panelOpen=false;panelMsg='Zoomed '"),'zoom closes drawer');
/* console draw clipped to strip */
ok(b7.includes('ctx.rect(0,B7_TOP_H,r.width,r.height-B7_TOP_H-B7_BAR_H);ctx.clip()'),'console clipped to strip');
/* preserved: labels, gate, sprites, CODE exception */
ok(b7.includes('BOARD 3')||b7.includes('monitorLabel'),'board labels preserved');
ok(b7.includes("sc.src='js/board7-sprites.js?v=410'"),'v410 sprite pack load preserved');
console.log('v411-board7-bigui: '+pass+' PASS, '+fail+' FAIL');
process.exit(fail?1:0);
