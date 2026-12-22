"use strict";
/* v296 D.L.: compact Nokia sliding sidebar phone. Hidden off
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
ok(/#capHud\{[^}]*top:72px/.test(css),'below HUD/Trace bar');
ok(/height:min\(320px,calc\(100dvh - 150px\)\)/.test(css),'height fits above action buttons');
ok(/width:min\(284px,38vw\)/.test(css),'compact sidebar width, readable');
ok(/os-pushrow/.test(hud)&&/CAP/.test(hud)&&/MODAL/.test(hud),'push-button row CAP/TEXT/MODAL/SET');
ok(!/os-rail/.test(hud),'no bottom keypad half / old rail');
ok(/AFTER BOARD 5|After Board 5/.test(hud),'Modal locked After Board 5');
ok(/setScreen/.test(hud)&&/OPEN SETTINGS/.test(hud),'SET screen inside phone');
ok(/comicIntro\.open/.test(hud)&&/xtrixModal/.test(hud),'hidden comic/story/Modal');
ok(/#phaseIn','#board3','#xtrixDevFight','.b2-illusion'/.test(hud),'boards only, Chair/ship hidden');

/* readable + properly spaced (D.L. addendum) */
ok(/\.os-push\{[^}]*min-height:50px/.test(css),'push buttons 50px tappable');
ok(/\.os-push\{[^}]*font-size:13px/.test(css),'push labels readable 13px');
ok(/\.os-pushrow\{[^}]*gap:8px/.test(css),'push buttons spaced');
ok(/\.os-row\{[^}]*min-height:54px/.test(css),'capability rows 54px spaced');
ok(/\.os-row b\{[^}]*font-size:15px/.test(css),'capability names 15px');
ok(/\.os-rows\{[^}]*gap:9px[^}]*overflow-y:auto/.test(css),'rows scroll, never shrink/crowd');
ok(/\.os-bubble\{[^}]*font-size:15px[^}]*line-height:1\.5/.test(css),'Operator text 15px/1.5');
ok(/\.os-detail p\{[^}]*font-size:15px/.test(css),'detail text 15px');
ok(/\.os-top b\{font-size:16px/.test(css),'screen title 16px');

/* markers */
ok(/VERSION v296/.test(idx)&&/capability-hud\.js\?v=296/.test(idx),'index v296 markers');
ok(/jack-in-v296/.test(sw),'SW cache v296');
console.log('v296-sliding-phone '+(n-f)+'/'+n);
process.exit(f?1:0);
