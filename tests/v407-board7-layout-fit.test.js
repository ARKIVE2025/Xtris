const fs=require('fs'),assert=require('assert');
const b=fs.readFileSync('js/board7.js','utf8'),
 v=fs.readFileSync('js/version.js','utf8'),
 ix=fs.readFileSync('index.html','utf8'),
 sw=fs.readFileSync('sw.js','utf8'),
 art=fs.readFileSync('js/board7-art.js','utf8');
assert(v.includes("'v407'")&&ix.includes('board7.js?v=407'));
assert(b.includes("sc.src='js/board7-art.js?v=407'"));

/* ============ PRIORITY #1: Luna feed alignment ============
   ONE source of truth: LUNA_GLASS_ART in the console art's own
   pixels. The art cut-out is punched at exactly this rect (alpha
   measured out-of-band with PIL at build time: transparent bounds
   x 1321-1575, y 100-364, chamfer corners opaque outside the
   octagon, bezel opaque on all four sides). The draw rect is
   DERIVED from it — there is no second hand-typed window rect. */
assert(b.includes('var LUNA_GLASS_ART=[1321,100,1576,365]'),
  'canonical glass rect present');
assert(b.includes('var LUNA_CHAMFER=18'),'glass chamfer shared by punch + clip');
assert(b.includes('function lunaWin()'),'derived window function');
assert(b.includes('LUNA_GLASS_ART[0]/aw*IMG_W')&&
       b.includes('LUNA_GLASS_ART[2]/aw*IMG_W'),
  'draw rect derived from the art rect through the IMG transform');
assert(!b.includes('var LUNA_WIN=['),'old hand-typed LUNA_WIN rect is gone');
assert(!b.includes('[1306,112')||b.includes('was punched at [1306,112,1564,366]'),
  'old punch numbers survive only as history in the fix comment');
assert(art.includes('LUNA_GLASS_ART=[1321,100,1576,365]'),
  'art pack header records the same canonical rect');
/* derived IMG-unit glass: [1380.3, 104.6, 1646.7, 381.6] */
const gw=[1321/1600*1672,100/900*941,1576/1600*1672,365/900*941];
assert(Math.abs(gw[0]-1380.3)<0.5&&Math.abs(gw[1]-104.6)<0.5&&
       Math.abs(gw[2]-1646.7)<0.5&&Math.abs(gw[3]-381.6)<0.5,'derivation math');
/* the console webp really carries an alpha channel (VP8X + alpha flag) */
const pack=JSON.parse(art.match(/window\.XtrixBoard7Art=(\{.*\});?\s*$/s)[1]);
const cbuf=Buffer.from(pack.console.split(',')[1],'base64');
assert(cbuf.slice(0,4).toString()==='RIFF'&&cbuf.slice(8,12).toString()==='WEBP');
assert(cbuf.slice(12,16).toString()==='VP8X'&&(cbuf[20]&0x10)!==0,
  'console webp has an alpha channel for the cut-out');
/* octagon clip shared by feed + still + shadow stroke */
assert(b.includes('function lunaGlassPath(q)'),'octagon path builder');
const dw=b.slice(b.indexOf('function drawLunaWindow()'),b.indexOf('var spriteCache={};'));
assert(dw.includes('lunaGlassPath(q);ctx.clip();'),'feed clipped to the glass octagon');
assert(dw.includes('rectPx(lunaWin())'),'feed drawn into the derived rect');
assert(dw.includes('lunaGlassPath(q);ctx.stroke();'),'shadow line follows the octagon, not a rect');
/* LIVE tag anchored inner bottom-left of the glass */
assert(dw.includes("chip('● LIVE',q[0]+8,q[1]+q[3]-27"),'LIVE tag anchored to glass inner bottom-left');
/* focal: face + hands (taller glass, y bias 0.15) */
assert(dw.includes('(vh-sh)*0.15'),'focal bias keeps hands inside the taller glass');
/* feed contract preserved from v405/v406 */
assert(b.includes("fetch('assets/board7-luna-feed.mp4.b64?v=405')"));
assert(b.includes('URL.createObjectURL(new Blob([bytes],{type:\'video/mp4\'}))'));
assert(b.includes('loadArt();loadLunaFeed();'));
assert(!sw.includes('board7-luna-feed')&&!sw.includes('board7-art'),
  'feed + art stay out of the SW precache');
const raw=fs.readFileSync('assets/board7-luna-feed.mp4.b64','utf8');
const mp4=Buffer.from(raw,'base64');
assert(mp4.slice(4,8).toString()==='ftyp','feed asset is a real MP4');
assert(b.includes("v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;"));
assert(dw.indexOf('ctx.drawImage(lunaVid')>0&&
       dw.indexOf('ctx.drawImage(lunaVid')<dw.indexOf('glass + scanlines over the feed'),
  'scanline/glass overlay still passes over the video frame');
assert(dw.includes("artImg('luna')"),'still portrait fallback kept');
assert(b.includes("if(reducedMotion){lunaVidState='still';return;}"));
assert(b.includes('function close(){document.body.classList.remove(\'b7-open\');lunaFeedPause();'),
  'close pauses feed + restores gear');
assert(b.includes('_lunaFeed:function()')&&b.includes('glass:LUNA_GLASS_ART'),
  'test hook exposes feed state + canonical glass');

/* ============ panel fit ============ */
assert(b.includes('.b7-phead{position:sticky'),'panel header is sticky');
assert(b.includes('▼ SCROLL FOR MORE ▼'),'scroll cue present');
assert(b.includes('b7-scrollcue')&&b.includes('p.scrollTop+p.clientHeight>=p.scrollHeight-8'),
  'scroll cue hides at the true bottom');
assert(b.includes('.b7-panel::-webkit-scrollbar{width:8px}'),'visible panel scrollbar');
assert(b.includes("var head=el('div','b7-phead');"),'renderPanel wraps title+GOAL in the sticky head');
assert(b.includes("sec(p,'goals','GOALS + ENERGY')"),'GOALS title shortened');
assert(!b.includes('GOALS + ENERGY (PG = our power'),'old wrapping GOALS title gone');
assert(b.includes("'GOOD (60%+): can ring the phone.'")&&
       b.includes("'BROKEN (under 30%): cannot ring.'"),
  'LINES paragraph split into short lines');

/* ============ gear + info button ============ */
assert(b.includes('body.b7-open #xtrixSettingsBtn{display:none!important}'),
  'game gear hidden while Board 7 is open');
assert(b.includes("document.body.classList.add('b7-open')"),'start marks b7-open');
assert(b.includes("bar.appendChild(infoBtn);infoBtn.className='b7-info inbar';"),
  '(i) button docked into the bar, off the BOARD 5 tile');
assert(b.includes('.b7-info.inbar{position:static'),'in-bar (i) styling');

/* ============ bottom bar fit ============ */
assert(b.includes('.b7-bar .next{flex:1.45}'),'NEXT gets the widest flex');
assert(b.includes('nb.style.fontSize='),'NEXT font steps down before wrapping');
assert(b.includes("guide:'GUIDE ONWARD'"),'short GUIDE label in the bar');
assert(b.includes("'NEXT: '+{find:'FIND A LINE',test:'TEST THE LINE',"),
  'detail map kept for the panel message');
assert(b.includes('GUIDE PERSON ONWARD (no ring yet)'),
  'v387 honest GUIDE wording kept as the detail');
assert(b.includes("'NEXT: FIX '+(blk.idx===0?'L2':'L3')+' SERVER · '"),
  'short Board 1 repair label; spot lives in detail');
assert(b.includes("'☎ NO RINGING PHONE'"),'idle ANSWER label unchanged');

/* ============ monitor tile fit ============ */
assert(b.includes("var dlab='DANGER '+Math.round(state.trace[i])+'%'"),
  'DANGER bar carries its % value');
assert(b.includes("glab='GOAL '+Math.round(goalFrac*100)+'%'"),
  'GOAL bar carries its % value');
assert(b.includes("dlab=Math.round(state.trace[i])+'%';glab=Math.round(goalFrac*100)+'%'"),
  'narrow tiles fall back to value-only labels, never value-less bars');
assert(b.includes('Math.round(q[2]*0.88)-phr-27'),
  'wall bars stop left of the phone button');
assert((b.match(/bcx=Math\.max\(x\+bw3\/2\+3/g)||[]).length===2,
  'off-floor badges clamped inside the tile on both sims');
assert(b.includes('seenPop'),'duplicate pops collapse per monitor');
assert(b.includes('bcx2=Math.max(x+bw2/2+4'),'goal badge clamps inside its tile');
assert((b.match(/q\[1\]\+19\+Math\.max\(11,Math\.min\(16,Math\.round\(26\*layout\.s\)\)\)/g)||[]).length===2,
  'FUZZY + line chips hang below the nameplate at every scale');

/* ============ HACK tile + icon cells ============ */
assert(!b.includes("chip('HACK +DATA'"),
  'no chip covering the baked HACK word');
assert(b.includes("var costs=['⚠ 25','MENU'"),'gear cell labeled MENU');
assert(b.includes("menuOpen=!menuOpen;syncMenu(); /* v407: gear = MENU"),
  'gear cell opens MENU, no longer a duplicate PANEL');
assert(b.includes("['Gear','Open MENU — CODE VIEW + SOUND live there.']"),
  'glossary matches the gear’s new job');

/* ============ zoom reachability ============ */
assert(b.includes('var wasPicked=state.focus===i;state.focus=i;'),
  'second tap on the picked screen is detected');
assert(b.includes("if(wasPicked){state.zoom=true;"),'second tap zooms');
assert(b.includes('Tap it again to zoom in.'),'pick message teaches the zoom tap');

/* ============ preserved systems ============ */
assert(b.includes('v404 ringing phone answers by direct tap in BOTH views'),
  'v404 phone tap preserved');
assert(b.includes('zoomPhoneRect'),'v404 shared zoom phone rect preserved');
assert(b.includes("var LUNA_RECT=[1392,92,1642,392]"),'Luna tap rect untouched');
console.log('v407 board7 layout-fit PASS');
