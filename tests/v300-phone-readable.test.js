"use strict";
/* v300 D.L.: cannot see CAP/TEXT, screen blank/small.
   Root: compact device + 2x2 buttons + stacked header +
   wrapped foot starved os-rows to ~0px. Enlarge in-window,
   screen majority, big type. Functional tap simulation. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..')+'/';const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const css=read('css/main.css'),idx=read('index.html'),sw=read('sw.js');
ok(/width:clamp\(232px,27vw,308px\)/.test(css),'device wider');
ok(/height:clamp\(292px,74dvh,392px\)/.test(css),'device taller in window');
ok(/grid-template-columns:repeat\(4,1fr\)/.test(css),'push buttons one row');
ok(/\.os-brand\{display:none/.test(css)&&/\.os-speaker\{display:none/.test(css),'brand/speaker space returned to screen');
ok(/\.os-row b\{[^}]*font-size:15px/.test(css),'CAP rows 15px');
ok(/min-height:54px/.test(css),'CAP rows 54px');
ok(/\.os-bubble\{[^}]*font-size:15px/s.test(css),'TEXT bubbles 15px');
ok(/\.os-top\{[^}]*grid-template-columns:auto minmax\(0,1fr\) auto/s.test(css),'header one line');
ok(/user-select:none/.test(css),'no-text-select kept');
ok(/VERSION v300/.test(idx)&&/main\.css\?v=300/.test(idx)&&/capability-hud\.js\?v=300/.test(idx),'v300 markers');
ok(/jack-in-v300/.test(sw),'SW v300');
/* screen majority math at 915x412 landscape phone */
const devH=Math.min(392,Math.max(292,.74*412)),devW=Math.min(308,Math.max(232,.27*915));
const screenH=devH-15-44-5, mainH=screenH-20-33-7;
ok(devW>=232&&devH>=292,'device '+Math.round(devW)+'x'+Math.round(devH));
ok(screenH/devH>.68,'screen majority '+Math.round(screenH/devH*100)+'%');
ok(mainH>54*2+8,'at least 2 CAP rows visible immediately, main '+Math.round(mainH)+'px');
/* functional: fake DOM, simulate tab + CAP/TEXT/MODAL/SET/close taps */
let clickFn=null;
const phone={id:'',className:'',innerHTML:'',attrs:{},
 classList:{add(){},remove(){},contains(){return false}},
 setAttribute(k,v){this.attrs[k]=v},addEventListener(t,fn){if(t==='click')clickFn=fn},
 querySelector(){return null}};
const surface={classList:{contains(){return false}},getBoundingClientRect(){return{width:900,height:400}}};
const sandbox={console,setInterval(){},module:{exports:{}},
 document:{readyState:'complete',body:{appendChild(){}},
  createElement(){return phone},getElementById(){return null},
  querySelector(s){return s==='#phaseIn'?surface:null},
  querySelectorAll(){return[]},addEventListener(){}},
 getComputedStyle(){return{display:'block',visibility:'visible'}},
 XtrixCapabilities:{status(){return{}}}};
sandbox.window=sandbox;vm.createContext(sandbox);
vm.runInContext(read('js/capability-hud.js'),sandbox);
const tap=act=>clickFn({target:{closest(){return{getAttribute(k){return k==='data-os'?act:null}}}}});
ok(/os-mini/.test(phone.className),'starts hidden tab');
tap('tab');ok(/os-open/.test(phone.className),'tab opens');
ok(/CODE VISION/.test(phone.innerHTML)&&/STARTING/.test(phone.innerHTML),'CAP visible immediately');
ok(/data-os="text"/.test(phone.innerHTML)&&/data-os="modal"/.test(phone.innerHTML),'push buttons present');
sandbox.XtrixCapabilityHud.text('Lines humming. Maintenance room.');
tap('text');ok(/Lines humming/.test(phone.innerHTML),'TEXT message visible');
tap('modal');ok(/LOCKED — After Board 5/.test(phone.innerHTML),'MODAL screen');
tap('set');ok(/OPEN SETTINGS/.test(phone.innerHTML),'SET screen');
tap('cap');ok(/CODE VISION/.test(phone.innerHTML),'back to CAP');
tap('close');ok(/os-mini/.test(phone.className),'close hides');
console.log('v300-phone-readable '+(n-f)+'/'+n);process.exit(f?1:0);
