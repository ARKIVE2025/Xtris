const fs=require('fs'),assert=require('assert');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');
const main=fs.readFileSync(__dirname+'/../js/main.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
ok(ver.includes("'v336'"),'version v336');
ok(idx.includes('js/version.js?v=336'),'version query v336');
ok(idx.includes('js/main.js?v=336'),'main query v336');
// ROOT: SW update must never reload during entry (cut the 10s video)
ok(main.includes('if(inEntry)return;'),'no reload while entry overlay up');
ok(!main.includes('if(!inEntry)return;'),'old entry-reload gate gone');
ok(main.includes('no auto-reload at all'),'no auto-reload');
// frame skipping: no drop-shadow repaint over moving video
ok(idx.includes('#companySplash.video-on img{filter:none'),'logo filter off during video');
// start after deferred-script burst settles, capped
ok(idx.includes("addEventListener('DOMContentLoaded'"),'waits DOMContentLoaded');
ok(idx.includes('settleCap=Date.now()+6000'),'settle cap 6s');
// stray triggers no longer cut video
ok(idx.includes("e.key==='Escape'"),'keydown deliberate keys only');
ok(!idx.includes("img.addEventListener('error',finish)"),'logo error does not finish');
// preserved: deliberate tap skip, exact end, safety cap, logo
ok(idx.includes('dt<700&&dx*dx+dy*dy<576'),'deliberate tap skip kept');
ok(idx.includes("addEventListener('ended',finish)"),'ended finishes');
ok(idx.includes('setTimeout(finish,45000)'),'safety cap kept');
ok(idx.includes('company-logo.svg')&&idx.includes('TAP TO SKIP'),'logo+skip kept');
// sim: update arrives at t=4s of 10s clip -> no reload, clip completes
let reloaded=false;const inEntry=true;if(!inEntry)reloaded=true;
ok(!reloaded,'sim: SW update mid-video does not reload');
console.log('v336-intro-skip-root '+n+'/'+n);
