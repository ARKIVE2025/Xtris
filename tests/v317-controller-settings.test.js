"use strict";
/* v317: controller settings tap fix. D.L. phone: could not change
   configuration, buttons not lighting up. Root: Settings panel
   touch-action:pan-y + buttons touch-action:manipulation (which
   still allows pan-y) let Android claim the tap as a panel scroll
   -> pointercancel, pointerup/click never fired. Fix: buttons
   touch-action:none + activate on pointerdown, selected chip and
   diamond targets light bright. Same for Xbox CONTROLLER screen.
   Simulate pointerdown ONLY (no pointerup/click ever arrives). */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const src=fs.readFileSync('js/button-map.js','utf8'),
 css=fs.readFileSync('css/main.css','utf8'),
 pad=fs.readFileSync('js/gamepad.js','utf8'),
 html=fs.readFileSync('index.html','utf8'),
 ver=fs.readFileSync('js/version.js','utf8');
let n=0;function ok(c,m){assert(c,m);n++;console.log('ok',n,m);}
function btn(attrs){
  return {attrs:attrs,listeners:{},
    getAttribute(k){return k in this.attrs?this.attrs[k]:null;},
    setAttribute(k,v){this.attrs[k]=v;},
    addEventListener(t,f){(this.listeners[t]=this.listeners[t]||[]).push(f);},
    fire(t){const e={clientX:100,clientY:100,
      stopPropagation(){this.stopped=true;},preventDefault(){this.prevented=true;}};
      (this.listeners[t]||[]).forEach(f=>f(e));return e;}};
}
function box(){
  const b={attrs:{},buttons:[],_html:'',
    getAttribute(k){return k in this.attrs?this.attrs[k]:null;},
    setAttribute(k,v){this.attrs[k]=v;},
    querySelectorAll(sel){
      const attr=sel.replace(/[\[\]]/g,'');
      return this.buttons.filter(x=>attr in x.attrs);}};
  Object.defineProperty(b,'innerHTML',{get(){return this._html;},
    set(h){this._html=h;this.buttons=[];
      const re=/data-(bm-action|bm-pos|bm-preset|bm-reset|fbm-action|fbm-pos|fbm-preset|fbm-reset)="([^"]*)"/g;
      let m;while((m=re.exec(h))){const a={};a['data-'+m[1]]=m[2];this.buttons.push(btn(a));}}});
  return b;
}
const side=box(),fight=box();
let saved={},store={};
const sandbox={console,
  localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
  JackSave:{getSetting:k=>saved[k]||null,setSetting:(k,v)=>{saved[k]=v;}},
  document:{readyState:'complete',body:{},
    getElementById:id=>id==='xsButtonMap'?side:id==='xsFightButtonMap'?fight:null,
    querySelectorAll:()=>[]}};
sandbox.window=sandbox;vm.createContext(sandbox);vm.runInContext(src,sandbox);
const BM=sandbox.XtrixButtonMap,F=sandbox.XtrixFightButtonMap;
function find(b,attr,val){return b.buttons.filter(x=>x.attrs[attr]===val)[0];}
function press(b,attr,val){ /* pointerdown only: Android ate the rest */
  const el=find(b,attr,val);assert(el,'button '+attr+'='+val);
  el.fire('pointerdown');return el;
}
ok(BM.getMap().top==='search'&&F.getMap().left==='punch','defaults painted');
/* Side-scroller: press RUN chip -> lights + targets glow, no click */
press(side,'data-bm-action','run');
ok(side.innerHTML.includes('xs-bm-chip sel" data-bm-action="run"'),'RUN chip lights on pointerdown');
ok(side.innerHTML.includes('target selpos" data-bm-pos="bottom"'),'RUN current position lights selpos');
ok((side.innerHTML.match(/xs-bm-pos[^"]*target/g)||[]).length===4,'all 4 diamond targets glow');
ok(side.innerHTML.includes('Now tap a position for RUN'),'prompt shows selected action');
/* Press TOP position -> swap + save, pointerdown only */
const posBtn=press(side,'data-bm-pos','top');
ok(BM.getMap().top==='run'&&BM.getMap().bottom==='search','swap on pointerdown');
ok(saved.buttonMap.top==='run'&&JSON.parse(store['xtrix-buttonMap']).top==='run','swap saved settings + localStorage');
ok(!side.innerHTML.includes('selpos'),'selection clears after swap');
/* Trailing click on replaced element must not swap back */
posBtn.fire('click');
ok(BM.getMap().top==='run','trailing click deduped');
/* Preset + reset on pointerdown */
press(side,'data-bm-preset','STEALTH');
ok(BM.getMap().bottom==='hide','preset on pointerdown');
press(side,'data-bm-reset','1');
ok(BM.getMap().top==='search'&&BM.getMap().bottom==='run','reset on pointerdown');
/* Fighting map same path, independent */
press(fight,'data-fbm-action','punch');
ok(fight.innerHTML.includes('xs-bm-chip sel" data-fbm-action="punch"'),'PUNCH chip lights');
press(fight,'data-fbm-pos','bottom');
ok(F.getMap().bottom==='punch'&&F.getMap().left==='context','fighting swap on pointerdown');
ok(saved.fightButtonMap.bottom==='punch','fighting swap saved');
ok(BM.getMap().top==='search','side-scroller map independent');
/* Keyboard/mouse plain click still works */
find(side,'data-bm-action','hide').fire('click');
ok(side.innerHTML.includes('Now tap a position for HIDE'),'plain click selects');
/* Source/CSS guards */
ok(src.includes("addEventListener('pointerdown',go)"),'activates on pointerdown');
ok(!src.includes("addEventListener('pointerup'"),'no pointerup dependence');
ok(css.includes('.xs-bm-pos{touch-action:none'),'buttons touch-action:none, scroll cannot eat tap');
ok(css.includes('.xs-bm-chip.sel{background:#46ff7a'),'selected chip bright fill');
ok(css.includes('.xs-bm-pos.selpos{background:#37e0ff'),'current position bright fill');
ok(pad.includes("mapEl.addEventListener('pointerdown'"),'Xbox screen activates on pointerdown');
ok(pad.includes('touch-action:none'),'Xbox screen buttons touch-action:none');
ok(pad.includes('data-btn="16"')&&pad.includes('data-btn="17"'),'sticks light on diagram');
ok(ver.includes("'v317'"),'version.js v317 single source');
ok(html.includes('js/button-map.js?v=317')&&html.includes('css/main.css?v=317')&&
   html.includes('js/gamepad.js?v=317')&&html.includes('js/version.js?v=317'),'changed asset queries v317');
console.log(n+'/'+n+' passed');
