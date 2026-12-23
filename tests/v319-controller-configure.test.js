"use strict";
/* v319: control pad still not configurable on D.L. phone.
   Xbox screen required pressing a PHYSICAL controller while
   listening; tapping the pad picture did nothing and never lit,
   so phone-only setup was impossible. CONTROLLER OPTIONS / gear
   were click-only inside scroll panel. Fix: diagram shapes
   tappable (light + assign/swap/save), pointerdown+touchstart
   everywhere with dedupe, STEP 1/2 + SAVED text, bigger targets.
   Simulate touchstart ONLY and pointerdown+touchstart pairs. */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const src=fs.readFileSync('js/button-map.js','utf8'),
 css=fs.readFileSync('css/main.css','utf8'),
 pad=fs.readFileSync('js/gamepad.js','utf8'),
 set=fs.readFileSync('js/settings-sfx.js','utf8'),
 html=fs.readFileSync('index.html','utf8'),
 ver=fs.readFileSync('js/version.js','utf8');
let n=0;function ok(c,m){assert(c,m);n++;console.log('ok',n,m);}
function btn(attrs){return{attrs,listeners:{},
 getAttribute(k){return k in this.attrs?this.attrs[k]:null;},
 setAttribute(k,v){this.attrs[k]=v;},
 addEventListener(t,f){(this.listeners[t]=this.listeners[t]||[]).push(f);},
 fire(t){const e={stopPropagation(){},preventDefault(){}};
  (this.listeners[t]||[]).forEach(f=>f(e));return e;}};}
function box(){const b={attrs:{},buttons:[],_html:'',
 getAttribute(k){return k in this.attrs?this.attrs[k]:null;},
 setAttribute(k,v){this.attrs[k]=v;},
 querySelectorAll(sel){const a=sel.replace(/[\[\]]/g,'');
  return this.buttons.filter(x=>a in x.attrs);}};
 Object.defineProperty(b,'innerHTML',{get(){return this._html;},
  set(h){this._html=h;this.buttons=[];
   const re=/data-(bm-action|bm-pos|bm-preset|bm-reset|fbm-action|fbm-pos|fbm-preset|fbm-reset)="([^"]*)"/g;
   let m;while((m=re.exec(h))){const a={};a['data-'+m[1]]=m[2];this.buttons.push(btn(a));}}});
 return b;}
const side=box(),fight=box();let saved={},store={};
const sandbox={console,
 localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
 JackSave:{getSetting:k=>saved[k]||null,setSetting:(k,v)=>{saved[k]=v;}},
 document:{readyState:'complete',body:{},
  getElementById:id=>id==='xsButtonMap'?side:id==='xsFightButtonMap'?fight:null,
  querySelectorAll:()=>[]}};
sandbox.window=sandbox;vm.createContext(sandbox);vm.runInContext(src,sandbox);
const BM=sandbox.XtrixButtonMap,F=sandbox.XtrixFightButtonMap;
const find=(b,a,v)=>b.buttons.filter(x=>x.attrs[a]===v)[0];
ok(side.innerHTML.includes('STEP 1 — tap an action'),'step 1 text shown');
/* touchstart ONLY (no pointer events at all) */
find(side,'data-bm-action','run').fire('touchstart');
ok(side.innerHTML.includes('xs-bm-chip sel" data-bm-action="run"'),'RUN lights on touchstart only');
ok(side.innerHTML.includes('STEP 2 — tap a diamond position for RUN'),'step 2 text');
/* pointerdown+touchstart pair on position = one swap only */
const top=find(side,'data-bm-pos','top');top.fire('pointerdown');top.fire('touchstart');top.fire('click');
ok(BM.getMap().top==='run'&&BM.getMap().bottom==='search','pair tap swaps once');
ok(side.innerHTML.includes('✓ SAVED: RUN is now TOP'),'saved confirmation shown');
ok(saved.buttonMap.top==='run'&&JSON.parse(store['xtrix-buttonMap']).top==='run','saved settings+local');
/* preset/reset touchstart */
find(side,'data-bm-preset','STEALTH').fire('touchstart');
ok(BM.getMap().bottom==='hide'&&side.innerHTML.includes('✓ SAVED: STEALTH preset'),'preset touchstart+saved');
find(side,'data-bm-reset','1').fire('touchstart');
ok(BM.getMap().bottom==='run','reset touchstart');
/* fighting independent */
find(fight,'data-fbm-action','punch').fire('touchstart');
find(fight,'data-fbm-pos','bottom').fire('touchstart');
ok(F.getMap().bottom==='punch'&&fight.innerHTML.includes('✓ SAVED: PUNCH is now BOTTOM'),'fighting touchstart swap+saved');
/* Xbox remap logic (diagram tap path calls remap) */
delete require.cache[require.resolve('../js/gamepad.js')];
const GP=require('../js/gamepad.js');
ok(GP.getBindings().confirm===0&&GP.getBindings().grab===1,'pad defaults');
GP.remap('confirm',1);
ok(GP.getBindings().confirm===1&&GP.getBindings().grab===0,'diagram assign swaps conflict');
GP.remap('confirm',16);
ok(GP.getBindings().confirm===1,'stick/dpad index refused');
/* source guards */
ok(src.includes("addEventListener('touchstart',go"),'button map touchstart fallback');
ok(pad.includes("mapEl.addEventListener('touchstart',shapeTap"),'diagram shape touchstart');
ok(pad.includes("closest('.pm-shape')")&&pad.includes("remap(listening,btn)"),'diagram tap assigns listening action');
ok(pad.includes('No controller needed'),'step text says no controller needed');
ok(pad.includes("doc.addEventListener('pointerdown',padOpenGo)"),'controller options opens on pointerdown');
ok(set.includes("btn.addEventListener('pointerdown',gearGo)"),'gear opens on pointerdown');
ok(set.includes('width:min(340px,94vw)')&&set.includes('min-height:56px;touch-action:none'),'panel wider, big no-scroll-steal buttons');
ok(css.includes('.xs-bm-chip{flex:1 1 42%;min-height:56px'),'chips 56px');
ok(css.includes('.xs-bm-pos{min-height:72px'),'diamond positions 72px');
ok(ver.includes("'v319'"),'version v319');
ok(html.includes('js/button-map.js?v=319')&&html.includes('js/gamepad.js?v=319')&&
 html.includes('js/settings-sfx.js?v=319')&&html.includes('css/main.css?v=319')&&
 html.includes('js/version.js?v=319'),'asset queries v319');
console.log(n+'/'+n+' passed');
