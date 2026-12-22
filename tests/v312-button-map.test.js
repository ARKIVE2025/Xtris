"use strict";
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('css/main.css','utf8'),
 b3=fs.readFileSync('js/board3.js','utf8'),ill=fs.readFileSync('js/board2-illusion.js','utf8'),
 set=fs.readFileSync('js/settings-sfx.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),
 src=fs.readFileSync('js/button-map.js','utf8');
let n=0;function ok(c,m){assert(c,m);n++;console.log('ok',n,m);}
/* pure logic + persistence */
let saved=null,store={};
const sandbox={console,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
 JackSave:{getSetting:()=>saved,setSetting:(k,v)=>{saved=v;}}};
sandbox.window=sandbox;vm.createContext(sandbox);vm.runInContext(src,sandbox);
const BM=sandbox.XtrixButtonMap;
ok(JSON.stringify(BM.getMap())===JSON.stringify(BM.DEFAULTS),'default SEARCH top HIDE left THROW right RUN bottom');
let m=BM.swap(BM.DEFAULTS,'run','top');
ok(m.top==='run'&&m.bottom==='search','swap RUN to top, SEARCH to bottom');
ok(new Set(Object.values(m)).size===4,'no duplicate action');
ok(new Set(Object.values(BM.norm({top:'run',left:'run',right:'bogus'}))).size===4,'norm repairs duplicates/invalid');
for(const name of Object.keys(BM.PRESETS))
 ok(new Set(Object.values(BM.PRESETS[name])).size===4,'preset '+name+' unique');
BM.setMap(m);
ok(saved&&saved.top==='run','saved JackSave settings');
ok(JSON.parse(store['xtrix-buttonMap']).top==='run','saved localStorage');
BM.reset();ok(BM.getMap().bottom==='run','reset default');
/* apply moves button (label+binding) to position */
function el(a){return{attrs:{'data-diamond':a},style:{},
 getAttribute(k){return this.attrs[k];},setAttribute(k,v){this.attrs[k]=v;}};}
const els=['search','hide','throw','run'].map(el);
sandbox.document={querySelectorAll:()=>els,getElementById:()=>null};
BM.setMap(m);
ok(els[3].style.gridArea==='top'&&els[0].style.gridArea==='bottom','apply grid-area follows action');
BM.reset();
/* wiring */
ok(html.includes('js/button-map.js?v=312')&&html.includes('VERSION v312')&&sw.includes('jack-in-v312'),'v312 markers');
ok((html.match(/data-diamond=/g)||[]).length===4,'Board1 four diamond buttons');
ok((b3.match(/data-diamond=/g)||[]).length===4&&b3.includes('tc-cluster tc-actions'),'Board3 diamond');
ok((ill.match(/data-diamond/g)||[]).length>=4&&ill.includes('tc-cluster tc-actions'),'illusion diamond');
ok(set.includes('id="xsButtonMap"')&&set.includes('XtrixButtonMap.reset'),'settings UI + reset hook');
ok(src.includes('data-bm-action')&&src.includes('data-bm-pos')&&src.includes('RESET DEFAULT'),'tap action then position, presets/reset UI');
ok(css.includes('grid-template-areas:". top ." "left . right" ". bottom ."'),'generic diamond areas');
ok(html.includes('id="moveJoy"')&&!src.includes('moveJoy'),'movement untouched');
console.log(n+'/'+n+' passed');
