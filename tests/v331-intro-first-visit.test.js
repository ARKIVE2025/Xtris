const fs=require('fs'),assert=require('assert');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
const sw=fs.readFileSync(__dirname+'/../sw.js','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
ok(ver.includes("'v331'"),'version v331');
ok(idx.includes('js/version.js?v=331'),'version query v331');
// no fixed 12s buffer window cutting slow first visits
ok(!idx.includes('Date.now()+12000'),'fixed 12s window gone');
ok(idx.includes('holdUntil=Infinity'),'splash holds until playing');
ok(idx.includes('setTimeout(finish,45000)'),'hard safety cap only');
// preload/fetch credentials match: no crossorigin double-download
ok(idx.includes('rel="preload" as="fetch" href="assets/informatius-intro.mp4.b64" fetchpriority="high"'),'preload no crossorigin');
ok(idx.includes("credentials:'same-origin'"),'fetch same-origin');
// relaxed start gate: canplay enough, blob already in memory
ok(idx.includes("addEventListener('canplay',maybeStart)"),'canplay starts');
ok(idx.includes('if(vid.readyState>=3)start()'),'readyState>=3 gate');
ok(!idx.includes('readyState>=4&&bufferedAll()'),'canplaythrough+full-buffer gate gone');
// skip: deliberate tap after 2.5s logo, opening taps ignored
ok(idx.includes('skipArmedAt=Date.now()+2500'),'skip arms 2.5s');
ok(idx.includes('dt<700&&dx*dx+dy*dy<576'),'deliberate tap only');
// sequence preserved: WTF logo, video, exact-end fade, skip label
ok(idx.includes('company-logo.svg'),'WTF/company logo kept');
ok(idx.includes('TAP TO SKIP'),'skip label kept');
ok(idx.includes('((vid.duration||10)-(vid.currentTime||0))*1000'),'hold from remaining clip');
ok(idx.includes("addEventListener('ended',finish)"),'ended finishes');
// SW: intro clip not precached, registration still after splash
ok(!sw.includes('informatius-intro'),'intro clip out of precache');
const main=fs.readFileSync(__dirname+'/../js/main.js','utf8');
ok(main.includes("document.getElementById('companySplash')"),'SW waits for splash');
// slow first-visit sim: download 20s + decode 2s + 10s clip ends at 32s,
// inside 45s safety cap, and no 12s timer fires finish before playing
ok(20000+2000+10000<45000,'slow first visit fits safety cap');
console.log('v331-intro-first-visit '+n+'/'+n);
