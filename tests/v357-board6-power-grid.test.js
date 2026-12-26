/* v357 Board 6 goal: cut power from the System, shut down grid. */
const fs=require('fs'),path=require('path');
const L=require('../js/board6.js');
let pass=0,fail=0;
function ok(c,n){if(c){pass++;}else{fail++;console.log('FAIL',n);}}
const src=fs.readFileSync(path.join(__dirname,'../js/board6.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8');
let S=L.newState('runnerM');
ok(S.power===100&&S.step===0&&!S.complete,'starts grid 100');
ok(S.foes.length===0,'no NPCs');
ok(/PG has the route/.test(S.message),'story connects Board 5 PG route');
ok(L.objective(S).includes('ISOLATE THE FEED'),'objective first step');
ok(L.useStation(S,'wallTerm')==='wrong-order'&&S.power===100,'cut main first refused');
ok(/LEFT TERMINAL first/.test(S.message),'wrong order names next');
const seq=[['leftDesk',80],['locker',60],['crate',40],['rightDesk',20],['wallTerm',0]];
seq.forEach(([id,pw],i)=>{
  ok(L.nextStation(S).id===id,'next is '+id);
  const r=L.useStation(S,id);
  ok(S.power===pw,'power '+pw+' after '+id);
  ok(S.step===i+1,'step '+(i+1));
  if(i<4)ok(r==='step'&&!S.complete,'not complete at '+id);
});
ok(S.complete&&S.won,'completion at 0');
ok(/SYSTEM GRID IS DOWN/.test(S.message)&&/PG HAS POWER/.test(S.message),'payoff');
ok(/Doors stay locked/.test(S.message),'doors locked payoff');
ok(L.objective(S).includes('GRID DOWN'),'objective complete');
ok(L.useStation(S,'leftDesk')==='complete'&&S.power===0,'post-complete stable');
let S2=L.newState('runnerF');
L.useStation(S2,'leftDesk');
ok(L.useStation(S2,'leftDesk')==='done'&&S2.power===80,'repeat done no double drop');
ok(L.DOORS.length===3,'three doors');
ok(!/minimap/i.test(src.replace(/no top-right minimap/i,'')),'no minimap code');
ok(src.includes('lights dim as grid power drops'),'dimming');
ok(src.includes("BOARD 6 — CUT THE GRID"),'title');
ok(/board6\.js\?v=\d+/.test(idx)&&idx.includes('BOARD 6 — CUT THE GRID'),'index wiring');
ok(/'v\d+'/.test(ver),'version single source');
console.log(`v357-board6-power-grid ${pass}/${pass+fail}`);
process.exit(fail?1:0);
