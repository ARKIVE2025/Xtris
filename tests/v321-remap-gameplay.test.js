"use strict";
/* v321: D.L. remap change worked in settings but did not
   translate to gameplay — UI did not change, button inactive.
   Prove: settings swap RUN->TOP moves the actual board button
   (label+binding), tapping it on the board fires RUN, the
   swapped SEARCH at bottom fires SEARCH, nothing disabled,
   Xbox pad remap moves touch diamond and vice versa, reload
   persistence beats stale cloud JackSave settings. */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const src=fs.readFileSync('js/button-map.js','utf8'),
 pad=fs.readFileSync('js/gamepad.js','utf8'),
 b3=fs.readFileSync('js/board3.js','utf8'),
 ill=fs.readFileSync('js/board2-illusion.js','utf8'),
 html=fs.readFileSync('index.html','utf8'),
 ver=fs.readFileSync('js/version.js','utf8');
let n=0;function ok(c,m){assert(c,m);n++;console.log('ok',n,m);}
function btn(attrs){return{attrs,listeners:{},style:{},disabled:true,
 getAttribute(k){return k in this.attrs?this.attrs[k]:null;},
 setAttribute(k,v){this.attrs[k]=v;},
 removeAttribute(k){delete this.attrs[k];},
 addEventListener(t,f){(this.listeners[t]=this.listeners[t]||[]).push(f);},
 fire(t){const e={stopPropagation(){},preventDefault(){},pointerId:1};
  (this.listeners[t]||[]).forEach(f=>f(e));}};}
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
/* board diamond like Board1/3/illusion: element = action+label */
const boardEls=['search','hide','throw','run'].map(a=>{
 const b=btn({'data-diamond':a});b.textContent=a.toUpperCase();return b;});
const fightEls=['kick','punch','grab','context'].map(a=>{
 const b=btn({'data-fight-diamond':a});b.textContent=a.toUpperCase();return b;});
/* board bindings bound once to elements (controls.js style) */
const fired={};
boardEls.forEach(b=>b.addEventListener('pointerdown',
 ()=>{fired[b.attrs['data-diamond']]=(fired[b.attrs['data-diamond']]||0)+1;}));
const side=box(),fight=box();
let saved={},store={},padRemaps=[];
const listeners={};
const sandbox={console,
 localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
 JackSave:{getSetting:k=>saved[k]||null,setSetting:(k,v)=>{saved[k]=v;}},
 XtrixGamepad:{remap:(a,b)=>padRemaps.push([a,b])},
 addEventListener:(t,f)=>{(listeners[t]=listeners[t]||[]).push(f);},
 document:{readyState:'complete',body:{},
  getElementById:id=>id==='xsButtonMap'?side:id==='xsFightButtonMap'?fight:null,
  querySelectorAll:sel=>sel==='[data-diamond]'?boardEls:
   sel==='[data-fight-diamond]'?fightEls:[]}};
sandbox.window=sandbox;vm.createContext(sandbox);vm.runInContext(src,sandbox);
const BM=sandbox.XtrixButtonMap;
const find=(b,a,v)=>b.buttons.filter(x=>x.attrs[a]===v)[0];
const el=a=>boardEls.filter(x=>x.attrs['data-diamond']===a)[0];
ok(el('run').style.gridArea==='bottom'&&el('run').disabled===false,
 'boot apply: RUN bottom, live');
/* D.L. flow: Settings tap RUN, tap TOP, enter board, tap top */
find(side,'data-bm-action','run').fire('pointerdown');
find(side,'data-bm-pos','top').fire('pointerdown');
ok(BM.getMap().top==='run'&&BM.getMap().bottom==='search','settings swap saved');
ok(el('run').style.gridArea==='top'&&el('run').attrs['data-diamond-pos']==='top',
 'gameplay UI changed: RUN button now TOP');
ok(el('search').style.gridArea==='bottom','SEARCH swapped to BOTTOM');
ok(boardEls.every(b=>b.disabled===false&&b.style.pointerEvents==='auto'),
 'no inactive/disabled diamond button');
el('run').fire('pointerdown');
ok(fired.run===1&&!fired.search,'tap TOP button on board fires RUN');
el('search').fire('pointerdown');
ok(fired.search===1,'tap BOTTOM button fires SEARCH');
ok(new Set(boardEls.map(b=>b.style.gridArea)).size===4,'no duplicate position');
ok(padRemaps.some(r=>r[0]==='block'&&r[1]===3),
 'touch RUN->TOP syncs Xbox Block/Run to Y');
/* Xbox pad remap translates to touch diamond */
BM.reset();padRemaps=[];
const msg=BM.syncFromPad('block',1); /* Block/Run -> B (right) */
ok(BM.getMap().right==='run'&&el('run').style.gridArea==='right',
 'pad Block/Run->B moves touch RUN RIGHT');
ok(/RUN now RIGHT/.test(msg),'pad screen message says touch updated');
el('run').fire('pointerdown');ok(fired.run===2,'moved RUN still fires on board');
ok(/Pad-only/.test(BM.syncFromPad('block',4))&&BM.getMap().right==='run',
 'shoulder assign: pad-only, touch stays live');
/* fighting pad sync */
BM.syncFromPad('punch',0);
ok(fightEls.filter(x=>x.attrs['data-fight-diamond']==='punch')[0]
 .style.gridArea==='bottom','pad Punch->A moves fighting PUNCH BOTTOM');
/* reload persistence: stale cloud JackSave must not revert */
saved.buttonMap={top:'search',left:'hide',right:'throw',bottom:'run'};
store['xtrix-buttonMap']=JSON.stringify(BM.getMap());
const sb2={console,localStorage:sandbox.localStorage,
 JackSave:sandbox.JackSave,document:sandbox.document,
 addEventListener:()=>{}};
sb2.window=sb2;vm.createContext(sb2);vm.runInContext(src,sb2);
ok(sb2.XtrixButtonMap.getMap().right==='run',
 'reload: device map wins over stale cloud settings');
ok(listeners['xtrix-save']&&listeners['xtrix-save'].length===1,
 'cloud save event re-applies layout');
/* source guards */
ok(b3.includes('XtrixButtonMap.apply(wrap)'),'Board3 applies remap on entry');
ok(ill.includes('XtrixButtonMap.apply(wrap)'),'illusion applies remap on entry');
ok(pad.includes('syncFromPad(la,bi)')&&pad.includes('syncFromPad(la2,btn)'),
 'pad physical+diagram remap sync to touch');
ok(ver.includes("'v321'")&&html.includes('js/button-map.js?v=321')&&
 html.includes('js/gamepad.js?v=321')&&html.includes('js/board3.js?v=321')&&
 html.includes('js/board2-illusion.js?v=321')&&
 html.includes('js/version.js?v=321'),'v321 markers/queries');
ok(html.includes('id="moveJoy"')&&!src.includes('moveJoy'),'movement untouched');
console.log(n+'/'+n+' passed');
