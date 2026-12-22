"use strict";
/* v299 D.L. v298 screenshot: phone header XTRIX OS/TRACE and
   CAP foot clipped right at compact width. Header stacks,
   every screen wraps inside padding, no horizontal clipping. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const css=read('css/main.css'),idx=read('index.html'),sw=read('sw.js'),hud=read('js/capability-hud.js');
const block=sel=>{const m=css.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\{([^}]*)\\}'));return m?m[1]:''};
/* header stacks, no nowrap clipping */
ok(/display:grid/.test(block('.os-top')),'header grid stacks');
ok(/grid-template-columns:minmax\(0,1fr\) auto/.test(block('.os-top')),'header title column can shrink');
ok(/grid-row:2/.test(block('.os-top span')),'TRACE on second line');
ok(!/nowrap/.test(block('.os-top b')+block('.os-top span')),'header no nowrap');
ok(/overflow-wrap:anywhere/.test(block('.os-top b')),'title wraps inside padding');
/* every screen wraps inside device */
for(const sel of ['.os-screen','.os-main','.os-rows','.os-row','.os-foot','.os-detail','.os-thread','.os-bubble','.os-modal','.os-modal p','.os-detail p'])
  ok(/min-width:0|max-width:100%|width:100%/.test(block(sel)),sel+' bounded width');
for(const sel of ['.os-rows','.os-detail','.os-thread','.os-modal'])
  ok(/overflow-x:hidden/.test(block(sel)),sel+' no horizontal overflow');
for(const sel of ['.os-row b','.os-foot','.os-detail p','.os-bubble','.os-modal p','.os-push'])
  ok(/overflow-wrap:anywhere/.test(block(sel)),sel+' text wraps');
ok(/max-width:46%/.test(block('.os-pill')),'pills wrap, never push row out');
ok(/box-sizing:border-box/.test(block('.os-row')),'rows include padding in width');
ok(/white-space:normal/.test(block('.os-big-btn')),'big buttons wrap label');
/* compact size/buttons/hidden tab/no-select kept */
ok(/width:clamp\(154px,16vw,196px\)/.test(css),'compact width kept');
ok(/grid-template-columns:repeat\(2,1fr\)/.test(css),'2x2 push buttons kept');
ok(/#capHud\.os-open \.os-tab/.test(css),'tab hidden open kept');
ok(/user-select:none/.test(css)&&/-webkit-touch-callout:none/.test(css),'v298 no-text-select kept');
ok(/THROW base/.test(hud)&&/TRACE /.test(hud),'header/foot content unchanged');
ok(/VERSION v299/.test(idx)&&/main\.css\?v=299/.test(idx),'index v299 markers');
ok(/jack-in-v299/.test(sw),'SW cache v299');
console.log('v299-phone-clip '+(n-f)+'/'+n);
process.exit(f?1:0);
