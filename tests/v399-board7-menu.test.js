const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');
let n=0;function ck(name,cond){n++;assert(cond,name);}

/* ---------- version / wiring ---------- */
ck('version v399',ver.includes("XTRIX_VERSION='v399'"));
ck('index board7 query v399',idx.includes('js/board7.js?v=399'));

/* ---------- bar gains PANEL + MENU ---------- */
ck('bar builder lists 5 buttons in order',
  src.includes("['b7NextBtn','b7AnswerBtn','b7HackBtn','b7PanelBtn','b7MenuBtn']"));
ck('PANEL/MENU labeled',src.includes("id==='b7PanelBtn'?'PANEL':id==='b7MenuBtn'?'MENU':''"));
ck('PANEL/MENU get small class',
  src.includes("(id==='b7PanelBtn'||id==='b7MenuBtn')?' small':''"));
ck('small CSS flex .7 / 12px',src.includes('.b7-bar .b7-btn.small{flex:.7;font-size:12px}'));
ck('NEXT/HACK handlers unchanged',
  src.includes('bar.children[2].onclick=doHack')&&src.includes('bar.children[0].onclick=doNext'));
ck('PANEL bar button toggles panelOpen + renderPanel',
  src.includes('bar.children[3].onclick=function(){panelOpen=!panelOpen;renderPanel();};'));
ck('MENU bar button toggles sheet via syncMenu',
  src.includes('bar.children[4].onclick=function(){menuOpen=!menuOpen;syncMenu();};'));

/* ---------- menu sheet ---------- */
ck('menu element built',src.includes("menu.id='b7Menu'"));
ck('menu CSS: bottom 66, right anchored, width cap',
  src.includes('.b7-menu{position:absolute;right:6px;bottom:66px;width:min(320px,92vw);display:none')&&
  src.includes('.b7-menu.open{display:flex}'));
ck('menu code button id',src.includes("mcb.id='b7MenuCodeBtn'"));
ck('menu sound button id',src.includes("msb.id='b7MenuSoundBtn'"));
ck('code handler: flip + codeViewV385 + save (verbatim from old panel)',
  src.includes("mcb.onclick=function(){state.codeVision=!state.codeVision;")&&
  src.includes('state.codeViewV385=true;save();syncMenu();renderPanel();};'));
ck('sound handler: localStorage + ring stop (verbatim from old panel)',
  src.includes("g.localStorage.setItem('xtrix-board7-sound',soundOn?'1':'0')")&&
  src.includes("if(!soundOn&&g.XtrixPhoneRing)g.XtrixPhoneRing.stop('board7');"));

/* ---------- single source: syncMenu ---------- */
ck('syncMenu writes both labels',
  src.includes("cb.textContent='CODE VIEW: '+(state.codeVision?'ON':'OFF')")&&
  src.includes("sb.textContent='SOUND (phone ring): '+(soundOn?'ON':'OFF')"));
ck('syncMenu sets open class from menuOpen',
  src.includes("m.className='b7-menu'+(menuOpen?' open':'');"));
ck('renderPanel calls syncMenu',src.includes('syncBar();syncMenu();'));
ck('livePanelTick calls syncMenu',
  /function livePanelTick\(\)\{\n  var p=document\.getElementById\('b7Panel'\);if\(!p\|\|!state\)return;\n  syncMenu\(\);/.test(src));
ck('canvas tap closes menu',
  src.includes('if(menuOpen){menuOpen=false;syncMenu();}'));

/* ---------- old panel home retired ---------- */
ck('panel CODE VIEW button gone',!src.includes('CODE VIEW (shapes in code)'));
ck('panel SOUND button gone',!src.includes("var sob=el('button','b7-btn','SOUND (phone ring): '"));
ck('pointer line in panel',
  src.includes("hp.appendChild(el('div','b7-report','CODE VIEW + SOUND live in MENU (bottom bar).'));"));
ck('exactly one codeVision flip in the file',
  (src.match(/state\.codeVision=!state\.codeVision/g)||[]).length===1);
ck('exactly one soundOn flip in the file',
  (src.match(/soundOn=!soundOn/g)||[]).length===1);

/* ---------- preserved behavior ---------- */
ck('CODE VIEW on by default in fresh state',src.includes('codeVision:true,codeViewV385:true'));
ck('v385 migration intact',
  src.includes('s.codeVision=raw.codeViewV385===true?raw.codeVision===true:true;'));
ck('v394 code-view tap rule intact',
  src.includes('if(ringI>=0&&!state.codeVision)')&&src.includes('if(fq&&!state.codeVision)'));

console.log('v399 board7 menu PASS ('+n+' checks)');
