const fs=require('fs'),assert=require('assert');
const idx=fs.readFileSync('index.html','utf8');
const ver=fs.readFileSync('js/version.js','utf8');
const logo=fs.readFileSync('assets/xtrix-logo.svg','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
// version single source
ok(ver.includes("'v328'"),'version v328');
ok(idx.includes('js/version.js?v=328'),'version query v328');
ok(idx.includes('data-xtrix-version="label"'),'intro version label preserved');
// approved mark: hexagon + centered line to phone within
ok(logo.includes('<polygon points="120,10 205,59 205,181 120,230 35,181 35,59"'),'six-sided hexagon kept');
ok(logo.includes('M120 24 V86'),'centered vertical line from top node');
ok(logo.includes('M120 94 V128')&&logo.includes('stroke-dasharray'),'dashed line continues to phone');
ok(logo.includes('<rect x="99" y="132" width="42" height="66" rx="8"'),'phone within hexagon');
ok(logo.includes('a34 34')&&logo.includes('a48 48'),'ring arcs around phone');
// no doors / no X emblem / no square
ok(!/M72 68 L168 172|M168 68 L72 172/.test(logo),'old X emblem gone');
ok(!/door/i.test(logo.replace(/No doors[^>]*>/,'')),'no doors in mark');
ok(!logo.includes('width="240" height="240"'),'no square frame in svg');
// intro graphic only: bigger + borderless, skip/video/dev preserved
ok(idx.includes('.intro-logo{width:min(34vh,168px)'),'intro logo readable size');
ok(idx.includes('border:0!important;box-shadow:none!important'),'no square border on intro logo');
ok(idx.includes('width:min(30vh,118px)'),'landscape phone logo size');
ok(idx.includes('<img class="intro-logo" src="assets/xtrix-logo.svg"'),'intro uses new mark');
ok(idx.includes('alt="XTRIX logo — hexagon, centered line to a ringing phone"'),'title alt updated');
ok(idx.includes('TAP TO SKIP'),'skip preserved');
ok(idx.includes('assets/informatius-intro.mp4.b64'),'Luna intro video preserved');
ok(idx.includes('companySplash'),'company/WTF splash preserved');
ok(idx.includes('RUN · LEARN · EARN WRITE ACCESS'),'tagline preserved');
console.log('v328-intro-logo '+n+'/'+n);
