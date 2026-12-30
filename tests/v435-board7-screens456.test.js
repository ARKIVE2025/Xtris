'use strict';
const assert=require('assert');const B=require('../js/board7.js');
let n=0;function ok(c,m){assert(c,m);n++;console.log('ok -',m);}
function run(s,secs){for(let t=0;t<secs;t+=0.25){s.trace=s.trace.map(()=>10);s.switch.screens.forEach(w=>{w.lines[0].state='running';w.lines[0].health=100;});B.tick(s,0.25);}}
function ready(s,i){s.monitors=6;s.focus=i;
  s.switch.screens[i].lines[0].state='running';s.switch.screens[i].lines[0].health=100;s.auto.autoHack=false;s.auto.screens.forEach(a=>a.on=false);s.switch.screens.forEach(w=>w.autoOn=false);}
// Roof: relay -> 5 roofs -> phone
let s=B.fresh();ready(s,3);s.b5.faultRate=0;run(s,55);
ok(s.b5.signal,'roof signal picked up');
ok(s.b5.phase==='waitPhone','roof reaches transmit phone: '+s.b5.phase+' roof '+s.b5.roof);
ok(s.npc[3].goal===4&&s.npc[3].prog>=0.99,'roof npc at phone');
ok(B.ringOf(s,3).left>0,'roof phone rings on running line');
let before=s.totalFreed;B.answerRing(s,3,false,null);
ok(s.totalFreed===before+1&&s.b5.roof===0,'roof answer frees + resets');
// Roof faults block + repair
s=B.fresh();ready(s,3);s.data=100;s.b5.faultRate=0;s.b5.relay=true;run(s,10);
ok(B.b5Block(s)&&B.b5Block(s).kind==='relay','relay fault blocks');
let d0=s.data;ok(B.b5Repair(s,'relay').ok&&s.data===d0-10,'relay repair costs 10');
s.b5.storm=true;ok(B.b5Block(s).kind==='storm','storm fault listed');
// Grid: stations in order, enforcers enter, grid 0, phone
s=B.fresh();ready(s,4);s.b6.faultRate=0;run(s,100);
ok(s.b6.station===5&&s.b6.grid===0,'grid cut to 0: station '+s.b6.station);
ok(s.b6.phase==='waitPhone','grid reaches phone');
ok(s.b6.enf.length>0,'enforcers entered');
ok(B.ringOf(s,4).left>0,'grid phone rings');
// Grid Agent unbeatable hide
s=B.fresh();ready(s,4);s.b6.faultRate=0;s.trace[4]=80;B.tick(s,0.25);
ok(s.b6.agent&&s.b6.phase==='hide','trace high brings Agent, she hides');
run(s,20);ok(!s.b6.agent,'agent leaves after hide/cool');
// Grid fault repair
s.data=50;s.b6.offline=true;d0=s.data;ok(B.b6Repair(s,'offline').ok&&s.data===d0-10,'station repair 10');
// Modal: stages to submit, phone
s=B.fresh();ready(s,5);s.modal.faultRate=0;run(s,55);
ok(s.modal.stage===5&&s.modal.phase==='waitPhone','modal submits: stage '+s.modal.stage);
ok(s.modal.shipped===1,'modal shipped count');
ok(B.ringOf(s,5).left>0,'modal phone rings');
// Modal fault blocks stage
s=B.fresh();ready(s,5);s.data=100;s.modal.faultRate=0;s.modal.stage=1;s.modal.link=true;
run(s,10);ok(s.modal.prog===0&&B.modalBlock(s).kind==='link','muse link fault blocks build');
d0=s.data;ok(B.modalRepair(s,'link').ok&&s.data===d0-10,'link repair 10');
// advanceNpc feeds sims, never skips
s=B.fresh();ready(s,4);s.b6.phase='hack';B.advanceNpc(s,4,0.4,null);
ok(s.b6.prog>0&&s.b6.station===0,'help feeds hack, no skip');
// sanitize restores sims + taught
s=B.fresh();s.b5.roof=3;s.b6.station=2;s.modal.stage=4;s.b5Taught=true;
let s2=B.sanitize(JSON.parse(JSON.stringify(s)));
ok(s2.b5.roof===3&&s2.b6.station===2&&s2.modal.stage===4&&s2.b5Taught,'sanitize restores sims');
// labels/design
ok(B.monitorLabel(3)==='BOARD 5 · ROOF'&&B.monitorLabel(4)==='BOARD 6 · GRID ROOM'&&B.monitorLabel(5)==='MODAL WORLD','labels correct');
ok(B.SCREEN_TASKS[5][1]==='CONNECT THEIR MUSE','modal tasks build language');
console.log(n+' PASS');
