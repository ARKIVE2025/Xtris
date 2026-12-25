/* v349 Board 1 controller options in Settings (D.L. Dec 25).
   Exact screenshot default: LT/LB Code Vision, RT Dash,
   RB/B Trace scrambler, Y Hide, X Run (hold),
   A Search / hack (hold), Stick/D-pad Move, View Back,
   Menu Pause. Touch diamond Hide top, Run left,
   Trace scrambler right, Search/hack bottom. */
"use strict";
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
let pass=0,fail=0;
function ok(name,cond){if(cond){pass++;console.log('ok -',name);}
  else{fail++;console.log('FAIL -',name);}}

const pad=require(path.join(root,'js/gamepad.js'));
require(path.join(root,'js/button-map.js'));
const bm=globalThis.XtrixButtonMap;

/* defaults: picture, rows and gameplay agree */
ok('Y (top) is HIDE',pad.sideActionForButton(3)==='hide');
ok('X (left) is RUN',pad.sideActionForButton(2)==='run');
ok('B (right) is TRACE SCRAMBLER',pad.sideActionForButton(1)==='throw');
ok('A (bottom) is SEARCH',pad.sideActionForButton(0)==='search');
ok('search button is A',pad.sideButtonForAction('search')===0);
ok('run button is X',pad.sideButtonForAction('run')===2);
ok('touch default matches pad',JSON.stringify(bm.DEFAULTS)===JSON.stringify(pad.SIDE_DEFAULT_MAP));
ok('shoulders are not diamond actions',pad.sideActionForButton(4)===null&&pad.sideActionForButton(5)===null);
ok('search holds KeyE',pad.sideKey('search')==='KeyE');
ok('hide taps KeyH',pad.sideKey('hide')==='KeyH');
ok('throw taps KeyF',pad.sideKey('throw')==='KeyF');
ok('run holds Shift',pad.sideKey('run')==='ShiftLeft');
ok('board1/board3 are side boards',pad.isSideBoard('board1')&&pad.isSideBoard('board3')&&!pad.isSideBoard('board4')&&!pad.isSideBoard('arena'));

/* MAP rows shown in Settings */
const rows=JSON.stringify(pad.MAP.board1.rows);
ok('MAP stick move',rows.includes('Stick / D-pad')&&rows.includes('"Move"'));
ok('MAP LT/LB code',rows.includes('LT / LB')&&rows.includes('Code Vision'));
ok('MAP RT dash',rows.includes('RT')&&rows.includes('Dash'));
ok('MAP RB/B trace',rows.includes('RB / B')&&rows.includes('Trace scrambler'));
ok('MAP Y hide',rows.includes('"Y","Hide"'));
ok('MAP X run hold',rows.includes('X (hold)')&&rows.includes('"Run"'));
ok('MAP A search hold',rows.includes('A (hold)')&&rows.includes('Search / hack'));
ok('MAP view/menu',rows.includes('View')&&rows.includes('Back')&&rows.includes('Menu')&&rows.includes('Pause'));
ok('MAP no fight actions board1',!/(Punch|Kick|Grab|Block)/.test(rows));
ok('MAP board3 same layout',JSON.stringify(pad.MAP.board3.rows).includes('LT / LB'));

/* remapped diamond: pad follows position, swap-only */
const swapped=bm.swap(bm.DEFAULTS,'search','top');
ok('swap search to top',swapped.top==='search'&&swapped.bottom==='hide');
ok('Y now searches',pad.sideActionForButton(3,swapped)==='search');
ok('A now hides',pad.sideActionForButton(0,swapped)==='hide');
ok('run/throw unmoved',pad.sideActionForButton(2,swapped)==='run'&&pad.sideActionForButton(1,swapped)==='throw');
ok('norm repairs duplicates',Object.values(pad.normSideMap({top:'search',left:'search'})).sort().join()===['hide','run','search','throw'].join());

/* side remap must not remap global fighting bindings */
let remaps=[];
globalThis.XtrixGamepad={remap:(a,b)=>{remaps.push([a,b]);}};
bm.setMap(swapped);
ok('side setMap does not touch pad bindings',remaps.length===0);
ok('touch map saved swapped',bm.getMap().top==='search');
bm.reset();
ok('side reset restores diamond',bm.getMap().top==='hide'&&bm.getMap().left==='run'&&bm.getMap().right==='throw'&&bm.getMap().bottom==='search');
ok('side reset still no pad remap',remaps.length===0);
/* pad-action remap moves fighting diamond only, not Board 1 */
const fightBefore=JSON.stringify(globalThis.XtrixFightButtonMap.getMap());
bm.syncFromPad('punch',1); /* punch -> B (right) */
ok('fight punch moved right',globalThis.XtrixFightButtonMap.getMap().right==='punch');
ok('board1 diamond untouched by fight remap',bm.getMap().top==='hide'&&bm.getMap().right==='throw');
globalThis.XtrixFightButtonMap.reset();
ok('fight reset restores',JSON.stringify(globalThis.XtrixFightButtonMap.getMap())===fightBefore);

/* source wiring: settings rows, frame routing, reset, howto */
const gp=fs.readFileSync(path.join(root,'js/gamepad.js'),'utf8');
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const st=fs.readFileSync(path.join(root,'js/settings-sfx.js'),'utf8');
const ver=fs.readFileSync(path.join(root,'js/version.js'),'utf8');
ok('board1 rows are side actions',gp.includes("key:'side:'+a")&&gp.includes('SIDE_LABELS[a]'));
ok('board1 rows include code/dash/back/pause',gp.includes("['code','CODE VISION']"));
ok('assign side moves diamond',gp.includes('XtrixButtonMap.setMap(XtrixButtonMap.swap('));
ok('frame routes face by position',gp.includes('sideActionForButton(btn,smap)'));
ok('frame X run only, RB trace, LT/LB code',gp.includes("setKey('ShiftLeft',!!held.run)")&&!gp.includes('held.run||s.acts.block')&&gp.includes("tap('KeyF')")&&gp.includes('s.acts.block&&!was.acts.block'));
ok('old A-search routing gone',!gp.includes("setKey('KeyE',s.acts.confirm&&(!fight"));
ok('resetDefaults resets pad+diamonds',gp.includes('resetDefaults=function')&&gp.includes('XtrixFightButtonMap.reset()'));
ok('settings reset uses resetDefaults',st.includes('XtrixGamepad.resetDefaults()'));
ok('howto board1 layout correct',idx.includes('<b>LT/LB</b> Code Vision')&&idx.includes('<b>RB/B</b> Trace scrambler')&&idx.includes('<b>Y</b> Hide')&&idx.includes('<b>X</b> Run (hold)')&&idx.includes('<b>A</b> Search / hack (hold)'));
ok('howto old layout gone',!idx.includes('hold to search &amp; hack, <b>X</b> punch / scramble'));
ok('asset queries v349',idx.includes('js/gamepad.js?v=349')&&idx.includes('js/button-map.js?v=349')&&idx.includes('js/settings-sfx.js?v=349'));
ok('version v349',ver.includes("'v349'"));
const bms=fs.readFileSync(path.join(root,'js/button-map.js'),'utf8');
ok('one-time v349 default rollout',bms.includes("xtrix-buttonMapDefault')!=='v349-board1'"));
ok('code row shows LT / LB',gp.includes("r[0]==='code'?(' / '+BTN_LABEL[settings.bindings.block])"));
ok('movement arrows untouched',gp.includes("setKey('ArrowLeft',s.dir.left)")&&gp.includes("setKey('ArrowRight',s.dir.right)"));

console.log(pass+'/'+(pass+fail));
process.exit(fail?1:0);
