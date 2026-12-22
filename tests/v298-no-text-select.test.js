"use strict";
/* v298 D.L.: touching word buttons/areas brings up Google
   (Android text selection sheet). Game-wide no-select guard,
   real text fields keep selection. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const css=read('css/main.css'),idx=read('index.html'),sw=read('sw.js');

/* CSS guard in main + critical inline (covers board CSS/dynamic UI) */
for(const [name,src] of [['css',css],['index',idx]]){
  ok(/body \*:not\(input\):not\(textarea\):not\(select\)/.test(src),name+' global no-select selector');
  ok(/-webkit-user-select:none!important;user-select:none!important/.test(src),name+' user-select none');
  ok(/-webkit-touch-callout:none!important/.test(src),name+' touch-callout none');
  ok(/-webkit-tap-highlight-color:transparent/.test(src),name+' tap highlight transparent');
  ok(/button,\[role="button"\]\{touch-action:manipulation\}/.test(src),name+' buttons touch-action manipulation');
  ok(/canvas\{touch-action:none\}/.test(src),name+' canvas touch-action none');
  ok(/input,textarea,select,\[contenteditable="true"\]\{[^}]*user-select:text!important/.test(src),name+' input exception select text');
}
ok(!/\.freed-terminal[^{]*\{[^}]*user-select:text/.test(css),'freed terminal no longer selectable text');
ok(idx.indexOf('xtrix-no-select')<idx.indexOf('xtrix-start-fit'),'guard loads before start-fit/board UI');

/* handlers: contextmenu/selectstart/dragstart blocked except editable */
const m=idx.match(/<script id="xtrix-no-select-js">([\s\S]*?)<\/script>/);
ok(!!m,'guard script present');
const handlers={};
const sandbox={document:{
  addEventListener:(ev,fn,capture)=>{handlers[ev]={fn,capture};},
  querySelectorAll:()=>[]
}};
vm.runInNewContext(m[1],sandbox);
for(const ev of ['contextmenu','selectstart','dragstart']){
  ok(handlers[ev]&&handlers[ev].capture===true,ev+' capture handler');
  let prevented=false;
  handlers[ev].fn({target:{closest:()=>null},preventDefault:()=>{prevented=true;}});
  ok(prevented,ev+' prevented on word button');
  prevented=false;
  handlers[ev].fn({target:{closest:s=>/input/.test(s)?{}:null},preventDefault:()=>{prevented=true;}});
  ok(!prevented,ev+' allowed in passcode/text field');
}

/* button semantics + inputs still present */
const buttons=idx.match(/<button[^>]*>/g)||[];
ok(buttons.length>20&&buttons.every(b=>/type="button"/.test(b)),'all static buttons type=button ('+buttons.length+')');
ok(/id="xtrixGateCode" type="password"/.test(idx),'passcode input intact');
ok(/id="xtrixEarlyEmail" type="email"/.test(idx),'email input intact');

/* v297 phone size preserved + markers */
ok(/width:clamp\(154px,16vw,196px\)/.test(css),'v297 compact phone width kept');
ok(/VERSION v298/.test(idx)&&/titleVersion">v298/.test(idx),'version markers v298');
ok(/jack-in-v298/.test(sw),'SW cache v298');
ok(/css\/main\.css\?v=298/.test(idx),'main.css query v298');

console.log(`v298-no-text-select ${n-f}/${n}`);
process.exit(f?1:0);
