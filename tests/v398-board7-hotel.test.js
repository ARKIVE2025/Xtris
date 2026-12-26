/* v398: Hotel board inside Board 7, same method as Board 1
   in Screen 1. Pure sim + source wiring checks.  */
const fs=require('fs'),path=require('path');
const P=require(path.join(__dirname,'..','js','board7.js'));
const src=fs.readFileSync(path.join(__dirname,'..','js','board7.js'),'utf8');
const b3src=fs.readFileSync(path.join(__dirname,'..','js','board3.js'),'utf8');
let pass=0,fail=0;
function ok(c,m){if(c){pass++;console.log('PASS',m);}else{fail++;console.log('FAIL',m);}}
function hotelState(){const s=P.fresh();s.monitors=2;s.data=99999;
  P.ensureSwitch(s);
  s.switch.screens[1].lines.forEach(L=>{L.state='running';L.health=90;});
  return s;}
function runToRing(s,cap){let t=0;
  while(t<cap&&!(s.npc[1].goal>=4&&s.npc[1].prog>=0.99)){
    P.tick(s,0.1);t+=0.1;
    const blk=P.b3Block(s);if(blk)P.b3Repair(s,blk.kind,blk.idx);}
  return t;}

/* real Board 3 data parity */
ok(P.B3_FLOORS.map(f=>f.need).join(',')==='6,8,10,8','patch needs 6/8/10/8 = board3 FLOORS');
ok(P.B3_FLOORS.every(f=>f.dests.length===f.need),'dests match need every floor');
ok(P.B3_WORLD===3900&&P.B3_FLOORS[0].doorX===2350&&P.B3_FLOORS[3].phoneX===3790,
  'world/door/phone from B3_LAYOUTS');
ok(b3src.includes('doorX:2350')&&b3src.includes('need:10'),'board3 source parity anchors');
ok(P.B3_FLOORS[3].cams.length===0&&P.B3_FLOORS[3].drones.length===3,
  'roof drones, no cameras');
ok(P.b3DetectorWord(1)==='CAMERA'&&P.b3DetectorWord(4)==='DRONE','detector words');

/* unaided (operator repairs faults) run reaches ringing phone */
{const s=hotelState();const t=runToRing(s,400);
 ok(s.b3.floor===4&&s.b3.phase==='waitPhone','run reaches F4 escape phone t='+t.toFixed(0));
 ok(s.b3.patched.every(Boolean),'all 4 floors patched, lines persist');
 ok(s.npc[1].goal===4&&s.npc[1].prog>=0.99,'npc[1] driven by sim (seen=earned)');
 ok(P.ringOf(s,1).left>0,'phone rings on running line');
 const before=s.totalFreed,r=P.answerRing(s,1,false,null);
 ok(r.ok&&s.totalFreed===before+1,'answer extracts, FREED +1');
 ok(s.b3.floor===1&&s.b3.runs===1&&!s.b3.patched.some(Boolean),
   'next run starts fresh F1');}

/* cable down stalls patching; outside help cannot push it */
{const s=hotelState();s.b3.phase='patch';s.b3.x=P.B3_FLOORS[0].doorX/P.B3_WORLD;
 s.b3.cable={health:0,down:true};s.b3.faultRate=0;
 const idx=s.b3.patchIdx;P.b3Tick(s,1,[]);
 ok(s.b3.blocked==='cable'&&s.b3.patchIdx===idx,'cable down stalls patch');
 P.advanceNpc(s,1,1,[]);ok(s.b3.objProg===0,'outside help cannot patch dead exchange');
 ok(P.b3Block(s)&&P.b3Block(s).kind==='cable','NEXT names cable fault');
 const d0=s.data,r=P.b3Repair(s,'cable',0);
 ok(r.ok&&s.data===d0-P.B3_FAULT_COST&&!s.b3.cable.down,'repair cables costs 10 DATA');
 P.b3Tick(s,1.3,[]);ok(s.b3.patchIdx===idx+1,'patching resumes after repair');}

/* door jam blocks; detector pins + danger; repairs clear */
{const s=hotelState();s.b3.faultRate=0;
 s.b3.x=P.B3_FLOORS[0].doorX/P.B3_WORLD;s.b3.doors[0]=true;
 P.b3Tick(s,0.1,[]);ok(s.b3.blocked==='door'&&s.b3.phase==='goDoor','jammed door blocks');
 ok(P.b3Repair(s,'door',0).ok,'unjam door');
 P.b3Tick(s,0.1,[]);ok(s.b3.phase==='patch','enters maintenance door after unjam');
 s.b3.detector=true;const tr=s.trace[1];P.b3Tick(s,1,[]);
 ok(s.b3.blocked==='detector'&&s.b3.hiding&&s.trace[1]>tr,
   'detector pins her in grate, danger climbs');
 ok(P.b3Repair(s,'detector',0).ok&&!s.b3.detector,'reset detector');}

/* broken line = no ring at final phone */
{const s=hotelState();s.b3.floor=4;s.b3.phase='waitPhone';
 s.b3.patched=[true,true,true,true];
 s.switch.screens[1].lines.forEach(L=>{L.state='broken';L.health=10;});
 P.b3Tick(s,0.1,[]);
 ok(s.b3.blocked==='line','no running line = PHONE DEAD');
 ok(P.ringOf(s,1).left===0,'phone does not ring on broken lines');}

/* camera view math */
{const s=hotelState();s.b3.x=0;ok(P.b3CamX(s.b3)===0,'camera clamps left');
 s.b3.x=1;ok(P.b3CamX(s.b3)===P.B3_WORLD-P.B1_VW,'camera clamps right');
 const v=P.b3View(s);ok(v.viewW===960&&v.groundFrac===374/420,'960 camera, real ground');}

/* save migration + sanitize */
{const old=P.sanitize({monitors:2,data:500});
 ok(old.b3&&old.b3.floor===1,'pre-v398 save gets fresh Hotel sim');
 const s=hotelState();s.b3.floor=3;s.b3.patched=[true,true,false,false];
 const back=P.sanitize(JSON.parse(JSON.stringify(s)));
 ok(back.b3.floor===3&&back.b3.patched[1]===true,'hotel sim saves/restores');
 const bad=P.sanitize({b3:{floor:99,x:'x',patched:'no',cable:null}});
 ok(bad.b3.floor===4&&Array.isArray(bad.b3.patched),'corrupt hotel state sanitized');}

/* prestige resets sim, keeps teach flag */
{const s=hotelState();s.freed=40;s.b3Taught=true;s.b3.floor=3;
 ok(P.prestige(s)&&s.b3.floor===1&&s.b3Taught===true,'prestige resets hotel, keeps teach');}

/* source wiring: draw/zoom/NEXT/panel/teach/glossary, CODE silhouettes */
['drawHotel(q,t,false)','drawHotel(zq,t,true)','state.focus>2', /* v409: Vault zoom also has no moment buttons (was >1) */
 'HOTEL — SHE PLAYS IT ALONE','This is the Hotel. She plays it alone.',
 'SCREEN 2 IS THE HOTEL','Patch cables (Screen 2)','b3FaultSpots(fq)',
 "drawCodeVision(q,t,1)","'runner'"].forEach(tok=>
  ok(src.includes(tok),'wiring: '+tok));
ok(!src.includes('drawActors(1'),'hotel not generic actors scene');

console.log('\nv398 hotel: '+pass+' PASS, '+fail+' FAIL');
process.exit(fail?1:0);
