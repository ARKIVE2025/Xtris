"use strict";
/* v315: Android remap taps. Settings panel is scrollable; a tap
   with finger drift used to become a panel scroll and the click
   never fired, so BUTTON MAP could not be changed while playing.
   Simulate pointerdown/pointerup with NO click (Android-cancelled),
   a scroll drag, the deduped trailing click, and keyboard click. */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const src=fs.readFileSync('js/button-map.js','utf8'),
 css=fs.readFileSync('css/main.css','utf8'),
 html=fs.readFileSync('index.html','utf8'),
 ver=fs.readFileSync('js/version.js','utf8');
let n=0;function ok(c,m){assert(c,m);n++;console.log('ok',n,m);}

function btn(attrs){
  return {attrs:attrs,listeners:{},
    getAttribute(k){return k in this.attrs?this.attrs[k]:null;},
    setAttribute(k,v){this.attrs[k]=v;},
    addEventListener(t,f){(this.listeners[t]=this.listeners[t]||[]).push(f);},
    fire(t,x,y){const e={clientX:x||0,clientY:y||0,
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
function tap(b,attr,val,drift){
  const el=find(b,attr,val);assert(el,'button '+attr+'='+val);
  el.fire('pointerdown',100,100);
  el.fire('pointerup',100+(drift||0),100); /* no click: Android cancelled it */
  return el;
}

ok(F.getMap().left==='punch'&&BM.getMap().top==='search','defaults painted');
/* Fighting: tap PUNCH chip, tap BOTTOM position, pointerup only */
tap(fight,'data-fbm-action','punch',6);
ok(fight.innerHTML.includes('Now tap a position for PUNCH'),'action selected on pointerup, no click needed');
const posBtn=tap(fight,'data-fbm-pos','bottom',6);
ok(F.getMap().bottom==='punch'&&F.getMap().left==='context','fighting swap on pointerup tap');
ok(saved.fightButtonMap.bottom==='punch'&&JSON.parse(store['xtrix-fightButtonMap']).bottom==='punch','swap saved settings + localStorage');
/* Trailing click on the same (now replaced) element must not swap back */
posBtn.fire('click',106,100);
ok(F.getMap().bottom==='punch','trailing click deduped, no double swap');
/* Scroll drag over a chip changes nothing */
tap(fight,'data-fbm-action','kick',60);
ok(!fight.innerHTML.includes('Now tap a position'),'scroll drag does not select');
ok(F.getMap().top==='kick','scroll drag leaves map unchanged');
/* Keyboard/mouse click path still works (preset) */
find(fight,'data-fbm-preset','KICK RIGHT').fire('click',0,0);
ok(F.getMap().right==='kick','preset via plain click');
/* Side-scroller map: same Android tap path */
tap(side,'data-bm-action','search',5);
tap(side,'data-bm-pos','bottom',5);
ok(BM.getMap().bottom==='search'&&BM.getMap().top==='run','side-scroller swap on pointerup tap');
ok(F.getMap().right==='kick','fighting map independent');
/* Reset via pointerup */
tap(side,'data-bm-reset','1',0);
ok(BM.getMap().top==='search','reset on pointerup tap');

ok(src.includes("addEventListener('pointerup'")&&src.includes('pointercancel'),'pointerup + cancel handling in source');
ok(css.includes('.xs-bm-chip,#xtrixSettings .xs-bm-pos{touch-action:manipulation'),'touch-action manipulation on remap buttons');
ok(ver.includes("'v315'"),'version.js v315 single source');
ok(html.includes('js/button-map.js?v=315')&&html.includes('css/main.css?v=315')&&html.includes('js/version.js?v=315'),'changed asset queries v315');
console.log(n+'/'+n+' passed');
