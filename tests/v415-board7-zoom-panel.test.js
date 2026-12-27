/* v415 Board 7 zoom action row + minimal panel (D.L.):
   C) In zoom the player could watch the Runner in trouble but
      not act on THAT screen. A compact action row (REPAIR when a
      fault is active, SCRAMBLE, CUT FEED, EXTRACT — costs on the
      buttons) now works on the focused screen from zoom, in a
      band the ONE shared zoomRect reserves, so the Runner, the
      fault tags and the phone all live above it (draw + tips +
      taps share the rect, the v404 rule).
   D) The panel is a short list of tappable section headers, each
      with a one-line state summary; sections start collapsed
      except ASSIST (the picked screen's immediate actions). The
      lines block moved into a section. Nothing was removed. */
const fs=require('fs');
const path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../js/board7.js'),'utf8');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}

/* ---- C: one shared zoom rect, band reserved ---- */
ck('B7_ZOOMBAR_H defined',src.includes('var B7_ZOOMBAR_H=46;'));
ck('zoomRect reserves the band for sims',
  src.includes('return[0,54,w,h-54-B7_BAR_H-B7_ZOOMBAR_H-16];'));
ck('zoomRect reserves the band for generic screens',
  src.includes('return[0,0,w,h-B7_BAR_H-B7_ZOOMBAR_H];'));
ck('zoomPhoneRect IS zoomRect (draw/tap can never drift)',
  src.includes('function zoomPhoneRect(w,h){return zoomRect(w,h);}'));
ck('no stale hard-coded zoom window left',
  !src.includes('[0,54,r.width,r.height-54-B7_BAR_H]'));
ck('sim draw uses zoomRect',src.includes('var zq=zoomRect(r.width,r.height); /* v415: shared zoom window (action band reserved) */'));
ck('generic phone draws in zoomRect',src.includes('drawPhone(state.focus,zoomRect(r.width,r.height),t,true);'));
ck('zoom HACK line drawn in both zoom branches',
  (src.match(/drawHackLine\(/g)||[]).length>=3); /* def + 2 calls */

/* ---- C: the row itself ---- */
ck('zoom bar element built',src.includes("zbar.id='b7ZoomBar'"));
ck('four zoom buttons built',
  ['b7ZoomRepair','b7ZoomScramble','b7ZoomCut','b7ZoomExtract'].every(function(id){
    return src.includes("'"+id+"'");}));
ck('buttons wired to the focused-screen actions',
  src.includes('zbar.children[0].onclick=doZoomRepair;')&&
  src.includes("doZoomEmergency('scramble')")&&
  src.includes("doZoomEmergency('cut')")&&
  src.includes("doZoomEmergency('extract')"));
ck('syncZoomBar runs in the frame loop',src.includes('syncActions();syncBar();syncZoomBar();'));
ck('row only opens in zoom',src.includes("zb.className='b7-zoombar'+(open?' open':'');"));
ck('REPAIR hidden without an active fault',
  src.includes("rb.style.display=f?'':'none'; /* REPAIR shows only with an active fault */"));
ck('zoomFault covers sims + generic lines',
  src.includes('if(i===0)return b1Block(state);')&&
  src.includes('if(i===1)return b3Block(state);')&&
  src.includes('if(i===2)return b4Block(state);')&&
  src.includes("return (sum.weak+sum.broken)>0?{kind:'line'}:null;}"));
ck('costs ride on the buttons',
  src.includes("'REPAIR · 10 DATA'")&&src.includes("'SCRAMBLE · '+SCRAMBLE_COST+' DATA'")&&
  src.includes("'EXTRACT · '+fmt(xc)+' DATA'"));
ck('every zoom button carries a data-tip',
  (src.match(/setAttribute\('data-tip'/g)||[]).length>=4);
ck('zoom actions never touch panelOpen',
  !/function doZoom(Repair|Emergency)[\s\S]{0,900}?panelOpen\s*=/.test(src));
ck('moments row stacks above the band',
  src.includes("'.b7-root.zbopen .b7-actions{bottom:102px}'"));

/* ---- D: minimal panel ---- */
ck('sec() takes a summary and renders it in the header',
  src.includes('function sec(p,id,title,summary)')&&src.includes("el('span','b7-sec-s',summary)"));
ck('default-open section is ASSIST',
  src.includes("var B7_DEFAULT_OPEN_SEC='assist';")&&
  src.includes("openSecs[id]=(id===B7_DEFAULT_OPEN_SEC);"));
ck('every section call passes a summary',
  ["sec(p,'help','HELP + WORDS','HOW TO PLAY",
   "sec(p,'goals','GOALS + ENERGY','PG '+fx.pg",
   "sec(p,'hack','HACK — BY HAND',",
   "sec(p,'lines','PHONE LINES — '+monitorLabel(state.focus),",
   "'NEXT does these for you — or tap a step by hand'",
   ",asSum);",
   "sec(p,'workers','AUTO HELP — WORKERS + LINES + AUTO-HACK',",
   "sec(p,'shop','BUY HELP WITH DATA',state.monitors+'/6 screens open · cheapest help '",
   "sec(p,'quick','QUICK ACTIONS + SCREEN','danger '",
   "sec(p,'log','EVENT HISTORY',state.log.length?"].every(function(t){
    return src.includes(t);}));
ck('lines block lives inside its section now',
  src.includes("var ln=sec(p,'lines','PHONE LINES — '")&&
  src.includes("ln.appendChild(el('div','b7-cap','LINES FOR PICKED SCREEN:"));
ck('extracts line moved into the manual section',
  src.includes("ms.appendChild(liveEl('div','b7-log','Extracted on this screen:"));
ck('summaries are stateful (goals / lines / quick)',
  src.includes("'PG '+fx.pg+'% · SYS '+fx.system+'%")&&
  src.includes("'☎ '+lineSummaryLabel(sum)")&&
  src.includes("'danger '+Math.round(state.trace[state.focus])+'%"));
ck('panel signature tracks cooldown + danger for the summaries',
  src.includes('Math.ceil((s.hackCd||[])[s.focus]||0),Math.round(s.trace[s.focus])'));
/* nothing removed: the previously reachable actions still exist */
ck('all panel actions still present',
  ['HOW TO PLAY','CHECK LINES + RENEW AUTO','START OVER FOR BONUS','ZOOM PICKED SCREEN',
   'RESET SAVE','EVENT HISTORY','BUY HELP WITH DATA','AUTO HELP — WORKERS + LINES + AUTO-HACK',
   'QUICK ACTIONS + SCREEN','HELP + WORDS','GOALS + ENERGY'].every(function(t){
    return src.includes(t);}));

console.log(fails?('v415 board7 zoom+panel: '+fails+' FAIL'):('v415 board7 zoom+panel: ALL PASS'));
process.exit(fails?1:0);
