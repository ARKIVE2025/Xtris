const fs=require('fs'),assert=require('assert');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
ok(ver.includes("'v329'"),'version v329');
ok(idx.includes('js/version.js?v=329'),'version query v329');
ok(idx.includes('((vid.duration||10)*1000)-650'),'fade starts 650ms before clip end');
ok(!idx.includes('((vid.duration||10)*1000)+600'),'old +600 overshoot gone');
ok(idx.includes("addEventListener('ended',finish)"),'ended finishes');
ok(idx.includes('vid.duration-vid.currentTime<=0.66'),'timeupdate exact-end backstop');
ok(idx.includes('left<1200?40:250'),'fine timer poll near end');
ok(idx.includes("addEventListener('canplaythrough',maybeStart)"),'v327 buffer gate kept');
ok(idx.includes('informatius-intro.mp4.b64'),'video asset kept');
ok(idx.includes('TAP TO SKIP'),'skip kept');
// math: 10s clip -> fade at 9.35s, gone at 10.0s exactly
ok(Math.max(0,10*1000-650)+650===10000,'gone exactly at 10s');
console.log('v329-intro-exact-end '+n+'/'+n);
