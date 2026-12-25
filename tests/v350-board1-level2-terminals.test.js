/* v350 Board 1 Level 2: hack 4 terminals instead of 3 (D.L.,
   Dec 25, 2026). Level 2 already placed 4 terminals; all 4 are
   now required. Level 1/3/4 objectives unchanged. */
"use strict";
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
let pass=0,fail=0;
function ok(name,cond){if(cond){pass++;console.log('ok -',name);}
  else{fail++;console.log('FAIL -',name);}}
const ctx={};vm.createContext(ctx);
[1,2,3,4].forEach(function(n){
  vm.runInContext(fs.readFileSync(path.join(root,'levels/level'+n+'.js'),'utf8'),ctx);});
const L1=ctx.LEVEL1,L2=ctx.LEVEL2,L3=ctx.LEVEL3,L4=ctx.LEVEL4;
const game=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const version=fs.readFileSync(path.join(root,'js/version.js'),'utf8');

/* the change */
ok('L2 objective is hack',L2.objective==='hack');
ok('L2 requires 4 hacks',L2.requiredHacks===4);
ok('L2 places exactly 4 terminals',L2.terminals.length===4);
ok('required equals placed (all must be hacked)',
  L2.requiredHacks===L2.terminals.length);
ok('L2 find text says 4',L2.findText==='⚡ HACK 4 TERMINALS');
ok('L2 done text to elevator',/SECURITY DOWN/.test(L2.doneText)&&/ELEVATOR/.test(L2.doneText));

/* objective gate: 3 is not enough anymore, 4 completes */
function done(hacks){return hacks>=(L2.requiredHacks||1);}
ok('0 hacks not done',!done(0));
ok('3 hacks NOT done (old count)',!done(3));
ok('4 hacks done',done(4));
ok('engine gate reads requiredHacks',
  game.includes("LV.objective==='hack')return hacks>=(LV.requiredHacks||1)"));
ok('HUD counter need reads requiredHacks',
  game.includes("var need=LV.objective==='hack'?(LV.requiredHacks||1):terms.length"));
ok('each hack increments count + total (score/save path)',
  game.includes('term.hacked=true;hacks++;totalHacks++;'));

/* all 4 reachable on the floor run start -> elevator */
const xs=L2.terminals.map(function(t){return t.x;});
ok('terminals sorted left to right',
  xs.every(function(x,i){return i===0||x>xs[i-1];}));
ok('terminals between start and elevator',
  xs.every(function(x){return x>L2.startX&&x<L2.elevatorX;}));
ok('terminals inside world',xs.every(function(x){return x>0&&x<L2.world;}));
ok('terminal spacing walkable (>=400 apart)',
  xs.every(function(x,i){return i===0||x-xs[i-1]>=400;}));
const hideX=L2.hides.map(function(h){return h.x;});
ok('no terminal sits on a hide door',
  xs.every(function(x){return hideX.indexOf(x)<0;}));
const spotX=L2.spots.map(function(s){return s.x;});
ok('no terminal sits on a search spot',
  xs.every(function(x){return spotX.indexOf(x)<0;}));

/* other floors unchanged */
ok('L1 still keycard search',L1.objective==='search'&&L1.item==='KEYCARD'&&!L1.requiredHacks);
ok('L3 still drive search',L3.objective==='search'&&L3.item==='DRIVE'&&!L3.requiredHacks);
ok('L4 still escape',L4.objective==='escape'&&!L4.requiredHacks);
ok('L1/L3/L4 terminal counts unchanged',
  L1.terminals.length===4&&L3.terminals.length===4&&L4.terminals.length===3);

/* player-facing text + version wiring */
ok('how-to says hack 4 (both places)',
  (index.match(/hack 4 terminals/g)||[]).length===2);
ok('no stale hack 3 text',!/hack 3 terminals|HACK 3/.test(index));
ok('level2 cache query v350',index.includes('levels/level2.js?v=350'));
ok('version v350',version.includes("XTRIX_VERSION='v350'"));

console.log(pass+'/'+(pass+fail)+' passed');
process.exit(fail?1:0);
