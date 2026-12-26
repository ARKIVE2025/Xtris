/* v400: Board 7 monitor number != board number (Board 2 omitted,
   player is on the ship). Separate screen/board fields + labels. */
'use strict';
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const B=require(path.join(root,'js/board7.js'));
let n=0;function ok(c,m){n++;if(!c){console.error('FAIL',m);process.exit(1);}}
const want=[['office',1,1,'BOARD 1 · OFFICE'],['hotel',2,3,'BOARD 3 · HOTEL'],
 ['vault',3,4,'BOARD 4 · VAULT'],['roof',4,5,'BOARD 5 · ROOF'],
 ['grid',5,6,'BOARD 6 · GRID ROOM'],['modal',6,null,'MODAL WORLD']];
want.forEach(function(w,i){const m=B.MONITORS[i];
  ok(m.id===w[0]&&m.screen===w[1]&&m.board===w[2],w[0]+' screen/board fields');
  ok(B.monitorLabel(i)===w[3],w[0]+' label '+B.monitorLabel(i));});
ok(B.MONITORS.every(m=>m.board!==2),'no Board 2 monitor');
const src=fs.readFileSync(path.join(root,'js/board7.js'),'utf8');
ok(!/\(i\+1\)\+' · '\+MONITORS/.test(src),'no position-derived monitor label');
ok(!/\(state\.focus\+1\)\+' · '\+MONITORS/.test(src),'no position-derived picked label');
ok(!src.includes("'2 · HOTEL'")&&!src.includes('CAM 02'),'old Hotel labels gone');
ok(src.includes('BOARD 3 IS THE HOTEL'),'how-to names Board 3');
ok(src.includes('Hotel screen (Board 3)'),'glossary names Board 3');
ok(fs.readFileSync(path.join(root,'js/version.js'),'utf8').includes("'v400'"),'version v400');
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('js/board7.js?v=400'),'board7 query v400');
console.log('v400-board7-labels PASS ('+n+' checks)');
