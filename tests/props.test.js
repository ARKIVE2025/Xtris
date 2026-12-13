/* XTRIX prop sprites: node tests/props.test.js */
"use strict";
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..')+'/';let pass=0;const fail=[];
function ok(c,n){c?pass++:fail.push(n)}
const sb={window:{}};vm.createContext(sb);
vm.runInContext(fs.readFileSync(R+'js/prop-sprites.js','utf8'),sb);
const P=sb.window.XtrixPropSprites;
const names=['terminalActive','terminalHacked','cameraCeiling','phoneEscapeOff','phoneEscapeOn','phoneRinging','elevatorClosed','elevatorOpen','hideDoorOffice','hideDoorSecurity','hideDoorServers','hideDoorLobby','decoy'];
ok(Object.keys(P).length===13,'13 sprites');
names.forEach(n=>{
  const b=Buffer.from((P[n].src||'').split(',')[1]||'','base64');
  ok(b.slice(1,4).toString()==='PNG'&&b.length>4000,n+' real PNG');
});
const g=fs.readFileSync(R+'js/game.js','utf8');
names.forEach(n=>ok(g.includes("'"+n+"'")||g.includes(n),n+' wired'));
ok(g.includes('drawPropSprite')&&g.includes('img._failed'),'fallback guard');
ok(g.includes("gx.fillRect(hx-36"),'code door fallback kept');
ok(g.includes('drawCodeField'),'CODE nodes kept');
ok(fs.readFileSync(R+'sw.js','utf8').includes('prop-sprites.js'),'SW caches sprites');
ok(fs.readFileSync(R+'index.html','utf8').includes('prop-sprites.js'),'index loads sprites');
console.log('props: '+pass+' passed, '+fail.length+' failed');fail.forEach(f=>console.log('FAIL',f));
process.exit(fail.length?1:0);
