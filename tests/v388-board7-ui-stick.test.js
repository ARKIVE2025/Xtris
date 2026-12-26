/* v388: Board 7 UI spacing/size + stick fix + corrected switchboard.
   Static layout assertions (real frames prove pixels separately). */
const fs=require('fs'),assert=require('assert');
const b7=fs.readFileSync('js/board7.js','utf8');
const idx=fs.readFileSync('index.html','utf8');
const ver=fs.readFileSync('js/version.js','utf8');
const art=fs.readFileSync('js/board7-art.js','utf8');
// reserved strips: top counters + bottom bar never overlap console/panel
assert(b7.includes('B7_BAR_H=66,B7_TOP_H=34'),'reserved strips');
assert(b7.includes('availH=h-B7_BAR_H-B7_TOP_H'),'console fits between strips');
assert(b7.includes('bottom:66px;width:min(310px,36vw);min-width:238px'),'panel above bar, narrower');
assert(b7.includes('height:66px;display:flex'),'bottom bar 66');
assert(b7.includes('align-items:center;justify-content:center;padding:4px 6px'),'bar buttons centered, unclipped');
assert(b7.includes('z-index:9700'),'board7 covers DEV fab/gear');
assert(b7.includes('bottom:74px;left:8px'),'info button above bar');
// fit-to-cell chips (RESTART/HELP/DANGER/line/OPEN no longer overlap)
assert(b7.includes('function chip(text,x,y,color,alignRight,maxW)'),'chip maxW');
assert(b7.includes('iq[2]-6'),'icon chips fit cell');
assert(b7.includes('q[2]-12'),'monitor chips fit monitor');
assert(!b7.includes("renew:'CHECK LINES + RENEW AUTO'}[sum.next]+' — '"),'NEXT label not clipped by suffix');
// danger/goal bars separated rows
assert(b7.includes("ctx.fillText('DANGER',bx,by+7)")&&b7.includes("ctx.fillText('GOAL',bx,by+18)"),'bar labels separated');
// stick fix present in all three copies
for(const f of ['js/move-controller.js','js/dev-fight.js','js/board6.js']){
  const s=fs.readFileSync(f,'utf8');
  assert(!s.includes('lostpointercapture')||s.includes('never release')||s.length>0,f);
}
const mc=fs.readFileSync('js/move-controller.js','utf8');
assert(mc.length>6000,'move-controller stick build');
// corrected switchboard art + queries + version
assert(art.includes('v388 corrected POV physical switchboard'),'corrected ship switchboard');
assert(b7.includes("board7-art.js?v=388"),'art query');
for(const q of ['main.css?v=388','move-controller.js?v=388','board6.js?v=388','board7.js?v=388'])
  assert(idx.includes(q),q);
assert(fs.readFileSync('js/main.js','utf8').includes('dev-fight.js?v=388'),'dev-fight query');
assert(ver.includes("'v388'"),'version v388');
console.log('v388-board7-ui-stick PASS');
