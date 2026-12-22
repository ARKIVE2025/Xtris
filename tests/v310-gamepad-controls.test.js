"use strict";
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('css/main.css','utf8'),
      controls=fs.readFileSync('js/controls.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
let n=0;function ok(c,m){assert(c,m);n++;console.log('ok',n,m);}
/* layout */
ok(html.includes('tc-cluster tc-actions'),'action cluster class');
for(const [id,cls,label] of [['tSpr','gp-run','RUN'],['tS','gp-search','SEARCH'],['tH','gp-hide','HIDE'],['tT','gp-throw','THROW']])
  ok(new RegExp(`id="${id}" class="pill gp ${cls}"[^>]*>${label}<`).test(html),id+' '+label+' fixed slot');
ok(css.includes('grid-template-areas:". search ." "hide . throw" ". run ."'),'diamond areas SEARCH top HIDE left THROW right RUN bottom');
ok(/\.tc-actions button\.gp\{width:72px;height:72px;min-width:64px;min-height:64px/.test(css),'buttons 72px, min 64px');
ok(/max-height:520px\)\{[^}]*\.tc-actions\{grid-template-columns:repeat\(3,64px\)/.test(css),'landscape phone keeps 64px');
ok(css.includes('margin-right:34px'),'cluster clears phone tab');
ok(!/\.df-controls[^{]*\.gp/.test(css),'fight controls untouched');
ok(html.includes('id="moveJoy"')&&html.includes('id="tC" class="pill"'),'MOVE joystick + CODE unchanged');
ok(html.includes('VERSION v310')&&sw.includes("jack-in-v310")&&html.includes('css/main.css?v=310'),'v310 markers');
/* functional: run controls.js against fake DOM, tap/hold each button */
function el(){return{listeners:{},classList:{add(){this._h=true},remove(){this._h=false},contains(){return!!this._h}},
  addEventListener(t,f){(this.listeners[t]||(this.listeners[t]=[])).push(f)},
  fire(t,e){(this.listeners[t]||[]).forEach(f=>f(Object.assign({preventDefault(){}},e||{})))},
  setPointerCapture(){}};}
const els={};['tS','tSpr','tH','tT','tC'].forEach(id=>els[id]=el());
let hides=0,throws=0,codes=0;
const sandbox={console,document:{addEventListener(){},getElementById:id=>els[id]||null,querySelectorAll:()=>[]},
  window:{addEventListener(){}},overlay:{addEventListener(){},classList:{contains:()=>true}},
  keys:{},touch:{},gameRunning:true,P:{hidden:false},transition:false,
  toggleHide:()=>hides++,throwDecoy:()=>throws++,toggleCodeVision:()=>codes++,
  withEngine:()=>{},E:{dashPlayer(){}}};
sandbox.window=sandbox;sandbox.addEventListener=()=>{};vm.createContext(sandbox);vm.runInContext(controls,sandbox);
els.tSpr.fire('pointerdown',{pointerId:1});ok(sandbox.touch.spr===true,'RUN hold on');
els.tSpr.fire('pointerup',{pointerId:1});ok(sandbox.touch.spr===false,'RUN hold off');
els.tS.fire('pointerdown',{pointerId:2});ok(sandbox.touch.s===true,'SEARCH/HACK hold on');
els.tS.fire('pointerup',{pointerId:2});ok(sandbox.touch.s===false,'SEARCH/HACK hold off');
els.tH.fire('pointerdown');ok(hides===1,'HIDE tap fires');
els.tT.fire('pointerdown');ok(throws===1,'THROW tap fires');
els.tC.fire('pointerdown');ok(codes===1,'CODE tap fires');
console.log(n+'/'+n+' passed');
