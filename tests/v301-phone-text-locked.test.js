"use strict";
/* v301 D.L.: Operator text is what the Operator says - it does
   not belong duplicated in the XTRIX OS phone. TEXT spot stays
   locked/reserved for a future replacement. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const cap=read('js/capability-hud.js'),phone=read('js/phone.js'),
  idx=read('index.html'),sw=read('sw.js');

/* functional: locked inbox refuses Operator lines */
delete global.document;
const hud=require(R+'js/capability-hud.js');
ok(hud.text('He is here.')===null,'receiveText refused');
ok(hud.text('')===null,'empty refused');
const box=hud.inbox();
ok(box.thread.length===0&&box.unread===0&&box.banner===null,'no thread/unread/banner');
hud.openThread();
ok(hud.isOpen()===true,'TEXT spot still opens (locked screen)');
ok(hud.inbox().unread===0,'opening locked spot no unread');

/* locked placeholder, spot kept, no bubbles */
ok(/TEXT spot LOCKED\/reserved/.test(cap),'locked documented');
ok(/<b>TEXT<\/b>/.test(cap)&&/LOCKED/.test(cap)&&/Reserved/.test(cap),'locked placeholder screen');
ok(!/os-bubble/.test(cap),'no message bubbles');
ok(!/No texts yet/.test(cap),'no empty-thread copy');
ok(/btn\('text','TEXT'\)/.test(cap),'TEXT push-button spot kept, no badge');
ok(!/inbox\.unread\+\+/.test(cap)&&!/inbox\.thread\.push/.test(cap),'nothing stored');

/* Operator HUD keeps the line, urgent jumps its own queue */
ok(!/XtrixCapabilityHud\.text/.test(phone),'phone.js never routes to capability phone');
ok(/queue=\[msg\];showing=null;next\(\)/.test(phone),'urgent on Operator HUD queue');
ok(/phoneBody/.test(phone)&&/OPERATOR/.test(phone),'Operator HUD still paints line');

/* markers together, v287 icon unmixed */
ok(idx.includes('VERSION v301')&&idx.includes('>v301<'),'version displays v301');
ok(idx.includes('js/capability-hud.js?v=301'),'capability-hud query v301');
ok(idx.includes('js/phone.js?v=301'),'phone query v301');
ok(sw.includes("jack-in-v301"),'SW cache v301');
ok(!idx.includes('v287')&&!sw.includes('v287'),'v287 icon held unmixed');

console.log('v301-phone-text-locked '+(n-f)+'/'+n);
process.exit(f?1:0);
