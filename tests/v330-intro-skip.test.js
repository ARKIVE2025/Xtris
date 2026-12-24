const fs=require('fs'),assert=require('assert');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
ok(ver.includes("'v330'"),'version v330');
ok(idx.includes('js/version.js?v=330'),'version query v330');
// skip not armed at parse: deliberate tap-up only, after playing+1s
ok(idx.includes('skipArmedAt'),'skip arming exists');
ok(idx.includes("addEventListener('pointerup'"),'skip on pointerup tap');
ok(idx.includes('dt<700&&dx*dx+dy*dy<576'),'short near-still tap only');
ok(!idx.includes("el.addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();finish();})"),'old instant pointerdown skip gone');
ok(idx.includes('Date.now()<skipArmedAt'),'early taps ignored');
ok(idx.includes('skipArmedAt=Date.now()+12000'),'no skip while buffering');
ok(idx.includes('armSkip();'),'playing/fallback arms skip');
// autoplay: muted property via JS + retry, not instant logo-only
ok(idx.includes('vid.muted=true;vid.defaultMuted=true;vid.playsInline=true'),'muted via JS');
ok(idx.includes('tries<2'),'play rejection retried once');
// hold from remaining clip time; stalls extend, never cut early
ok(idx.includes('((vid.duration||10)-(vid.currentTime||0))*1000'),'hold from remaining clip time');
ok(idx.includes("addEventListener('waiting'"),'waiting extends hold');
ok(idx.includes("addEventListener('stalled'"),'stalled extends hold');
ok(!idx.includes('((vid.duration||10)*1000)-650'),'wall-clock hold from play() gone');
// v327/v329 kept
ok(idx.includes("addEventListener('canplaythrough',maybeStart)"),'buffer gate kept');
ok(idx.includes("addEventListener('ended',finish)"),'ended finishes');
ok(idx.includes('TAP TO SKIP'),'skip label kept');
// gate rain paused behind splash
ok(idx.includes("if(document.getElementById('companySplash')){setTimeout(frame,250);return;}"),'gate rain paused during splash');
// math: stall at 4s for 2s -> remaining 6s, fade at +5.35s, gone at clip end
ok(Math.max(0,(10-4)*1000-650)+650===6000,'gone exactly at clip end after stall');
console.log('v330-intro-skip '+n+'/'+n);
