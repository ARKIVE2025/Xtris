/* v414 Board 7: canvas taps must NEVER open the side panel
   (D.L.: "Clicking screens and phone sometimes opens the panel —
   and it should not"). Root cause: the canvas pointerup handler
   and its canvas helpers carried panelOpen=true side effects on
   ordinary gameplay taps — answering the ringing phone by tapping
   it, repairing a fault tag, tapping a locked screen, the OPEN
   chip buy (buyNextMonitor opened it for both callers), and the
   can't-afford icon paths — plus a deliberate Luna-window tap
   that toggled the drawer. "Sometimes" = only taps hitting those
   paths opened it, which read as random. The panel now opens
   ONLY from its explicit controls: the PANEL bar button, the
   how-to GOT IT entry, and the designed open-by-default start.
   Real-DOM tap proof lives in the v414 frames run
   (workspace/proactivity/board7-panel-taps/: 48/48 checks,
   SE + Ultra). */
const fs=require('fs');
const path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../js/board7.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}

/* index serves the fixed file */
ck('index board7 query v414',idx.includes('js/board7.js?v=414'));

/* the whole canvas tap handler (pointerup on canvas) contains
   no panelOpen assignment at all — no tap path can open it */
const tapStart=src.indexOf("canvas.addEventListener('pointerup'");
const tapEnd=src.indexOf('document.body.appendChild(rootEl);',tapStart);
const tapHandler=src.slice(tapStart,tapEnd);
ck('tap handler found',tapStart>0&&tapEnd>tapStart);
ck('canvas tap handler never OPENS the panel (no =true, no toggle)',
  !/panelOpen\s*=\s*true/.test(tapHandler)&&!/panelOpen\s*!/.test(tapHandler));
ck('phone tap still answers (tapPhone call kept)',tapHandler.includes('tapPhone(state,spots[si][0],null)'));
ck('fault tap still repairs (b1/b3/b4Repair calls kept)',
  tapHandler.includes('b1Repair(state,fsp.kind,fsp.idx)')&&
  tapHandler.includes('b3Repair(state,fsp.kind,fsp.idx)')&&
  tapHandler.includes('b4Repair(state,fsp.kind,fsp.idx)'));
ck('pick preserved (first tap picks)',tapHandler.includes("panelMsg='Picked '+monitorLabel(i)"));
ck('second tap on the picked screen still zooms',tapHandler.includes('if(wasPicked){state.zoom=true;'));
ck('zoom still closes the drawer (panelOpen=false on zoom)',tapHandler.includes('panelOpen=false;panelMsg=\'Zoomed '));
ck('tap in zoom still goes back',tapHandler.includes('if(state.zoom){state.zoom=false;return;}'));
ck('HACK core tap still hacks',tapHandler.includes('if(hitPad(px,py,HACK_RECT,10)){doHack();return;}'));

/* the Luna window is a feed, not a toggle — branch gone, tip fixed */
ck('Luna tap-to-toggle branch removed',!src.includes('if(hitPad(px,py,LUNA_RECT,10)){panelOpen=!panelOpen'));
ck('Luna tooltip no longer advertises tap-to-open',!src.includes('tap to open her panel'));
ck('Luna tooltip says the window is not a button',src.includes('This window is not a button: her panel opens from the PANEL button below.'));

/* locked-screen tap: message kept, panel side effect gone,
   wording now points at the PANEL button */
ck('locked tap message points at PANEL + Buy help',
  src.includes("Tap PANEL below and use Buy help to open it."));
ck('locked tap no longer sets panelOpen',
  !src.includes("DATA. Buy it in Buy help below.';panelOpen=true"));

/* buyNextMonitor: only the panel-button caller may keep/open
   the drawer; the canvas OPEN-chip caller (fromChip) may not */
const bnm=src.slice(src.indexOf('function buyNextMonitor'),src.indexOf('function buyNextMonitor')+1400);
ck('buyNextMonitor gates the panel on !fromChip',bnm.includes('if(!fromChip)panelOpen=true;renderPanel();'));

/* iconTap: can't-afford paths pop NEED — no panel side effects */
const it=src.slice(src.indexOf('function iconTap'),src.indexOf('function iconTap')+1500);
ck('iconTap contains no panelOpen=true',!it.includes('panelOpen=true'));
ck('iconTap still pops the NEED amounts',
  it.includes("text:'NEED 25 DATA'")&&it.includes("text:'NEED 10 FREED'"));

/* the designed openers survive, exactly these */
ck('PANEL bar button still toggles the drawer',
  src.includes('bar.children[3].onclick=function(){panelOpen=!panelOpen;renderPanel();};'));
ck('how-to GOT IT still opens the panel (designed entry)',
  src.includes("got.onclick=function(){state.seenHowTo=true;panelOpen=true;"));
ck('open-by-default start kept (v380 onboarding)',
  src.includes("panelOpen=true;build(); /* v380 panel open by default */"));
ck('first-ring teach still opens once (a game event, not a tap)',
  src.includes('if(!state.ringTaught){state.ringTaught=true;panelOpen=true;'));

/* every remaining panelOpen=true in the file is accounted for:
   initial default, GOT IT, buyNextMonitor panel path, ring
   teach, open-by-default — five code sites, plus the one
   mention in this build's header comment describing the bug */
const sites=(src.match(/panelOpen=true/g)||[]).length;
ck('exactly the five designed panelOpen=true sites remain (+1 header mention)',sites===6);
const toggles=(src.match(/panelOpen=!panelOpen/g)||[]).length;
ck('the PANEL button is the only panelOpen toggle',toggles===1);

console.log(fails?('v414 board7 panel taps: '+fails+' FAIL'):('v414 board7 panel taps: ALL PASS'));
process.exit(fails?1:0);
