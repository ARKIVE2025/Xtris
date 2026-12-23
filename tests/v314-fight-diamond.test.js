"use strict";
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('css/main.css','utf8'),
 df=fs.readFileSync('js/dev-fight.js','utf8'),set=fs.readFileSync('js/settings-sfx.js','utf8'),
 ver=fs.readFileSync('js/version.js','utf8'),src=fs.readFileSync('js/button-map.js','utf8');
let n=0;function ok(c,m){assert(c,m);n++;console.log('ok',n,m);}
let saved={},store={};
const sandbox={console,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
 JackSave:{getSetting:k=>saved[k]||null,setSetting:(k,v)=>{saved[k]=v;}}};
sandbox.window=sandbox;vm.createContext(sandbox);vm.runInContext(src,sandbox);
const F=sandbox.XtrixFightButtonMap,BM=sandbox.XtrixButtonMap;
ok(F&&BM,'both maps exported');
ok(JSON.stringify(F.getMap())===JSON.stringify(F.DEFAULTS),'default KICK top PUNCH left GRAB right context bottom');
let m=F.swap(F.DEFAULTS,'punch','bottom');
ok(m.bottom==='punch'&&m.left==='context','swap PUNCH bottom, context left');
ok(new Set(Object.values(m)).size===4,'no duplicates');
ok(new Set(Object.values(F.norm({top:'kick',left:'kick',right:'bogus'}))).size===4,'norm repairs');
for(const name of Object.keys(F.PRESETS))
  ok(new Set(Object.values(F.PRESETS[name])).size===4,'preset '+name+' unique');
F.setMap(m);
ok(saved.fightButtonMap&&saved.fightButtonMap.bottom==='punch','saved JackSave fightButtonMap');
ok(JSON.parse(store['xtrix-fightButtonMap']).bottom==='punch','saved localStorage');
ok(BM.getMap().bottom==='run','side-scroller map independent');
F.reset();ok(F.getMap().top==='kick','reset default');
function el(a){return{attrs:{'data-fight-diamond':a},style:{},
 getAttribute(k){return this.attrs[k];},setAttribute(k,v){this.attrs[k]=v;}};}
const els=['kick','punch','grab','context'].map(el);
sandbox.document={querySelectorAll:q=>q.includes('fight')?els:[],getElementById:()=>null};
F.setMap(m);
ok(els[1].style.gridArea==='bottom'&&els[3].style.gridArea==='left','apply moves action+label');
F.reset();
ok(ver.includes("'v314'"),'version.js v314 only source');
ok(html.includes('js/button-map.js?v=314')&&html.includes('css/main.css?v=314'),'changed asset queries v314');
ok(df.includes("data-fight-diamond")&&df.includes("'kick','top'")&&df.includes("'punch','left'")&&df.includes("'grab','right'")&&df.includes("'context','bottom'"),'diamond wiring');
ok(df.includes('df-shoulders')&&df.includes('scrambleBtn')&&df.includes('bindTap(scrambleBtn'),'shoulder pills + scramble separate');
ok(df.includes("rooftop?jumpBtn:contextBtn"),'Board5 JUMP / Board4-arena context bottom');
ok(!df.includes("else doAction('decoy')"),'context no longer doubles as scramble');
ok(set.includes('id="xsFightButtonMap"')&&set.includes('XtrixFightButtonMap.reset'),'settings fight map + reset');
ok(src.includes('BUTTON MAP — FIGHTING')&&src.includes('data-fbm-action')&&src.includes('data-fbm-pos'),'fight remap UI');
ok(css.includes('.df-diamond')&&css.includes('grid-template-areas:". top ." "left . right" ". bottom ."'),'diamond CSS');
ok(css.includes('.df-board4 .df-diamond')&&css.includes('max-height:520px'),'board4 + short-phone sizes');
console.log(n+'/'+n+' passed');
