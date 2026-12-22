"use strict";
/* v297 D.L.: compact Nokia sliding sidebar phone. Hidden off
   right edge (tab only, Board 3 unblocked), slides out fitted
   below HUD/above buttons, screen + CAP/TEXT/MODAL/SET push
   buttons, no bottom half/numbers, readable spaced type. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const hud=read('js/capability-hud.js'),css=read('css/main.css'),
  idx=read('index.html'),sw=read('sw.js');
const H=require(R+'js/capability-hud.js');

/* capability accuracy: starting owned, unlocked != owned */
let st=H.chipStates({});
ok(st[0].id==='codeVision'&&st[0].state==='owned'&&st[0].note==='STARTING','CODE VISION first, starting owned');
ok(st.find(c=>c.id==='throwPlus').state==='locked','unselected THROW+ not owned');
st=H.chipStates({canChoose:true});
ok(st.find(c=>c.id==='throwPlus').state==='unlocked'&&
   st.find(c=>c.id==='throwPlus').note==='SHIP','unlocked = select at ship, not owned');
st=H.chipStates({throwPlus:true,unlocked:{faster:true,flow:true}});
ok(st.find(c=>c.id==='throwPlus').state==='owned','selected THROW+ owned');
ok(st.find(c=>c.id==='faster').note==='SHIP'&&st.find(c=>c.id==='flow').note==='SHIP','B3/B4 unlocks ship-select');
ok(H.text('Operator test')&&H.inbox().unread===1,'text inbox + unread badge');

/* hidden / slide / peek / retract behaviour wired */
ok(/translateX\(calc\(100% - 30px\)\)/.test(css),'closed: phone off right edge, 30px tab only');
ok(/#capHud\.os-open\{transform:translateX\(0\)\}/.test(css),'open: entire phone slides out');
ok(/#capHud\.os-peek\{transform:translateX\(58%\)\}/.test(css),'alert peek partial slide');
ok(/peekUntil=Date\.now\(\)\+3000/.test(hud),'peek auto-retracts 3s');
ok(/Date\.now\(\)-lastTouch>9000/.test(hud),'idle auto-retract 9s');
ok(/x-swipeX>56/.test(hud),'swipe right hides');
ok(/act==='close'\|\|act==='tab'/.test(hud),'tab/close hides');
ok(/os-tab/.test(hud)&&/os-tab-dot/.test(hud),'slim tab + status dot');
ok(!/TAP TO OPEN|os-mini-screen/.test(hud+css),'old blocking CAP box gone');

/* fit inside window, compact, no bottom half */
ok(/#capHud\{[^}]*top:clamp\(58px,13dvh,72px\)/.test(css),'below HUD/Trace bar');
ok(/54dvh/.test(css),'short landscape height fits above action buttons');
ok(/width:clamp\(154px,16vw,196px\)/.test(css)&&/height:clamp\(218px,52dvh,292px\)/.test(css),'compact ~16vw x ~52dvh sidebar, not 284px');
ok(/#capHud\.os-open \.os-tab/.test(css)&&/display:none/.test(css),'tab hidden while open');
ok(/grid-template-columns:repeat\(2,1fr\)/.test(css),'push buttons 2x2 readable at narrow width');
ok(/os-pushrow/.test(hud)&&/CAP/.test(hud)&&/MODAL/.test(hud),'push-button row CAP/TEXT/MODAL/SET');
ok(!/os-rail/.test(hud),'no bottom keypad half / old rail');
ok(/AFTER BOARD 5|After Board 5/.test(hud),'Modal locked After Board 5');
ok(/setScreen/.test(hud)&&/OPEN SETTINGS/.test(hud),'SET screen inside phone');
ok(/comicIntro\.open/.test(hud)&&/xtrixModal/.test(hud),'hidden comic/story/Modal');
ok(/#phaseIn','#board3','#xtrixDevFight','.b2-illusion'/.test(hud),'boards only, Chair/ship hidden');

/* readable + properly spaced (D.L. addendum) */
ok(/\.os-push\{[^}]*min-height:38px/.test(css),'push buttons 38px tappable 2x2');
ok(/\.os-push\{[^}]*font-size:12px/.test(css),'push labels readable 12px');
ok(/\.os-pushrow\{[^}]*gap:6px/.test(css),'push buttons spaced');
ok(/\.os-row\{[^}]*min-height:46px/.test(css),'capability rows 46px spaced');
ok(/\.os-row b\{[^}]*font-size:13px/.test(css),'capability names 13px');
ok(/\.os-rows\{[^}]*gap:7px[^}]*overflow-y:auto/.test(css),'rows scroll, never shrink/crowd');
ok(/\.os-bubble\{[^}]*font-size:13px[^}]*line-height:1\.45/.test(css),'Operator text 13px/1.45');
ok(/\.os-detail p\{[^}]*font-size:13px/.test(css),'detail text 13px');
ok(/\.os-top b\{font-size:13px/.test(css),'screen title 13px');

/* markers */
ok(/VERSION v297/.test(idx)&&/capability-hud\.js\?v=297/.test(idx),'index v297 markers');
ok(/jack-in-v297/.test(sw),'SW cache v297');
console.log('v297-sliding-phone '+(n-f)+'/'+n);
process.exit(f?1:0);
