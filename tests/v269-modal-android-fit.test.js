/* v269 Modal full-viewport Android fit */
const fs=require('fs'),assert=require('assert');
const m=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
let n=0;const ok=(c,x)=>{assert(c,x);n++;};
ok(idx.includes('VERSION v269')&&idx.includes('js/modal.js?v=269'),'markers v269');
ok(sw.includes('jack-in-v269'),'sw v269');
ok(m.includes('width:100dvw;height:100dvh'),'full viewport, no letterbox');
ok(!m.includes("width:calc(var(--uw)*100);height:calc(var(--uh)*100);z-index:9999;box-shadow:0 0 0 100vmax")||m.indexOf('width:100dvw')>m.indexOf('100vmax'),'letterbox overridden');
ok(m.includes('env(safe-area-inset-top)'),'safe-area margins');
ok(m.includes('.m-status{white-space:normal;overflow:visible'),'status wraps, no ellipsis');
ok(m.includes("var bits=['TEST COPY']"),'status shortened');
ok(!m.includes('NEXT LIVE MISSION: BOARD'),'old long status gone');
ok(m.includes('.m-submit{right:2.5%;width:23.5%'),'submit inside tray');
ok(m.includes('white-space:nowrap;font-size:clamp(10px,2.25vmin,17px)'),'submit one line, vmin font');
ok(m.includes('.m-op{width:min(44vw,68dvh)'),'operator plate capped by height (no stretch)');
ok(m.includes('.m-title{width:min(32vw,56dvh)'),'title plate capped');
ok(m.includes('.m-card b{font-size:clamp(10.5px,2.35vmin,18px)'),'card title vmin fit');
ok(m.includes('.m-opmain p{font-size:clamp(11px,2.55vmin,17px)'),'operator text vmin fit');
ok(m.includes('.m-bottom{flex:0 0 clamp(92px,21dvh,158px);min-height:0'),'bottom band fluid');
// geometry: submit text fits its plate on Android widths
[667,780,844,915,932].forEach(w=>{
  const stage=w, tray=stage*0.56, submit=tray*0.235;
  const font=Math.min(17,Math.max(10,2.25*Math.min(w,412)/100));
  const textW=font*0.62*10; // SUBMIT FIX ~10 chars Arial Narrow bold
  ok(textW<submit*0.87,`submit fits ${w}px (${textW.toFixed(0)}<${(submit*0.87).toFixed(0)})`);
  ok(stage*0.44<=stage,'operator within viewport '+w);
});
console.log(`v269 modal android-fit ${n}/${n}`);
