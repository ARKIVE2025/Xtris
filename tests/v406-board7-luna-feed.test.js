const fs=require('fs'),assert=require('assert');
const b=fs.readFileSync('js/board7.js','utf8'),
 v=fs.readFileSync('js/version.js','utf8'),
 ix=fs.readFileSync('index.html','utf8'),
 sw=fs.readFileSync('sw.js','utf8'),
 art=fs.readFileSync('js/board7-art.js','utf8');
assert(v.includes("'v406'")&&ix.includes('board7.js?v=406'));
assert(b.includes("sc.src='js/board7-art.js?v=405'"));

/* Luna window geometry: inner glass inside the console's right column,
   within the pictured Luna frame, tap rect (LUNA_RECT) untouched. */
assert(b.includes('var LUNA_WIN=[1365,117,1635,383]'));
assert(b.includes('var LUNA_RECT=[1392,92,1642,392]'));

/* Feed asset: base64 MP4 text asset, lazy-fetched only from Board 7
   open, decoded to a blob URL. NOT in the SW precache, art pack not
   precached either. */
assert(b.includes("fetch('assets/board7-luna-feed.mp4.b64?v=405')"));
assert(b.includes('URL.createObjectURL(new Blob([bytes],{type:\'video/mp4\'}))'));
assert(b.includes('loadArt();loadLunaFeed();'));
assert(!sw.includes('board7-luna-feed'), 'feed must not be precached');
assert(!sw.includes('board7-art'), 'art pack must not be precached');
const raw=fs.readFileSync('assets/board7-luna-feed.mp4.b64','utf8');
assert(raw.length>100000&&raw.length<400000,'feed b64 size sane');
const mp4=Buffer.from(raw,'base64');
assert(mp4.slice(4,8).toString()==='ftyp','decoded asset is a real MP4');

/* Video element contract: muted, loop, playsinline (autoplay-safe). */
assert(b.includes("v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;"));
assert(b.includes("v.setAttribute('playsinline','');"));

/* Layer order in frame(): console graphic first, Luna window after it,
   wall view only (zoom replaces the console). Inside drawLunaWindow the
   video/still is drawn BEFORE the scanline/glass overlay pass. */
const ci=b.indexOf('ctx.drawImage(bg,layout.x,layout.y,layout.w,layout.h);');
const li=b.indexOf('if(!state.zoom)drawLunaWindow();');
assert(ci>0&&li>ci,'feed drawn after console, wall view only');
const dw=b.slice(b.indexOf('function drawLunaWindow()'),b.indexOf('var spriteCache={};'));
assert(dw.indexOf('ctx.drawImage(lunaVid')>0);
assert(dw.indexOf('ctx.drawImage(lunaVid')<dw.indexOf('scanlines over the feed'),
  'scanline/glass overlay passes over the video frame');
assert(dw.includes("chip('● LIVE'"),'LIVE tag on top when the feed is playing');

/* Fallback: still Luna portrait in the window on any failure path. */
assert(dw.includes("artImg('luna')"),'still portrait fallback drawn in window');
assert(b.includes("lunaVidState='failed'"),'error paths mark feed failed');
assert(b.includes("if(reducedMotion){lunaVidState='still';return;}"),
  'reduced-motion keeps the still portrait');

/* Pause on close and on hidden tab; resume via canplay/open. */
assert(b.includes('function close(){lunaFeedPause();'));
assert(b.includes("document.addEventListener('visibilitychange'"));
assert(b.includes('if(document.hidden)lunaFeedPause();else lunaFeedPlay();'));

/* v406 merge: the v404 phone-tap fix must survive alongside the feed. */
assert(b.includes('v404 ringing phone answers by direct tap in BOTH views'));

/* Console art: valid pack, console entry present (cut-out verified
   out-of-band: alpha 0 inside the Luna glass, 255 at bezel/monitors). */
const pack=JSON.parse(art.match(/window\.XtrixBoard7Art=(\{.*\});?\s*$/s)[1]);
assert(pack.console&&pack.console.startsWith('data:image/webp;base64,'));
assert(pack.luna&&pack.luna.startsWith('data:image/webp;base64,'));

/* Test hook exposes feed state + window, attrs readable. */
assert(b.includes('_lunaFeed:function()'));
console.log('v406 board7 luna-feed PASS');
