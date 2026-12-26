/* v368 Board 7 idle monitor sandbox — pure logic + wiring gates. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const B=require(path.join(root,'js/board7.js'));
const L=require(path.join(root,'backend/functions/lib.js'));
let pass=0,fail=0;
function ok(c,name){if(c){pass++;}else{fail++;console.log('FAIL',name);}}
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

/* economy */
let s=B.fresh();
ok(s.monitors===1&&s.data===0,'starts 1 monitor, 0 data');
ok(B.manualHack(s)>=1&&s.data>=1,'manual hack earns');
s.data=1000;ok(B.buyGen(s,'phone')&&s.gens.phone===1,'buy phone lines');
ok(B.dps(s)>0,'dps positive after generator');
ok(!B.buyGen(s,'modal'),'cannot afford modal worlds yet');
s.data=10000;ok(B.buyMonitor(s)&&s.monitors===2,'unlock monitor 2');
/* tick: seen=earned events, freed over time */
s.gens.terminal=5;let evs=[];
for(let i=0;i<200;i++)evs=evs.concat(B.tick(s,1));
ok(evs.some(e=>e.type==='data'),'hack cycles pop DATA events');
ok(s.totalFreed>0&&evs.some(e=>e.type==='freed'),'people freed over time');
/* trace -> caught -> static */
let s2=B.fresh();s2.trace[0]=99.9;let caught=false;
for(let i=0;i<10&&!caught;i++)caught=B.tick(s2,1).some(e=>e.type==='caught');
ok(caught&&s2.staticS[0]>0,'trace 100 = caught + static reboot');
/* emergency */
let s3=B.fresh();s3.data=500;s3.trace[0]=80;
ok(B.emergency(s3,'scramble')&&s3.trace[0]===30,'scramble cuts trace');
ok(B.emergency(s3,'cut')&&s3.trace[0]===0&&s3.staticS[0]===10,'cut feed');
ok(B.emergency(s3,'extract')&&s3.totalFreed===1,'extract frees one');
/* prestige */
let s4=B.fresh();s4.freed=40;s4.totalFreed=40;s4.data=999;
ok(B.prestigeGain(s4)===2,'prestige gain from freed');
ok(B.prestige(s4)&&s4.writeAccess===2&&s4.data===0&&s4.totalFreed===40,
  'prestige resets run, keeps total freed');
ok(B.mult(s4)===1.5,'write access multiplier');
/* offline cap */
let s5=B.fresh();s5.gens.terminal=10;s5.lastSeen=0;
const rep=B.offline(s5,100*3600*1000);
ok(rep&&rep.cappedS===B.OFFLINE_CAP_S&&rep.data>0,'offline capped 8h, earns');
ok(B.offline(B.fresh(),Date.now())===null,'no report for short absence');
/* 10,000 test win (v409: goal corrected from 555 to 10,000) */
let s6=B.fresh();s6.totalFreed=9999;s6.data=2000000; /* v409: extract cost is 100 + totalFreed*10 DATA */
B.emergency(s6,'extract');ok(s6.win555===true,'10,000 = test win flag');
/* sanitize bounds */
const san=B.sanitize({data:-5,monitors:99,gens:{phone:1e9},totalFreed:10000});
ok(san.data===0&&san.monitors===6&&san.gens.phone===999&&san.win555,'sanitize clamps');
/* backend validation */
const now=Date.now();
let v=L.sanitizeBoard7(null,{data:10,totalData:10,totalFreed:0,monitors:1,gens:{}},now);
ok(v.value&&v.value.serverAt===now,'backend stamps server time');
const prev=v.value;
v=L.sanitizeBoard7(prev,{data:1e9,totalData:1e9,totalFreed:0,monitors:1,gens:{}},now+1000);
ok(v.error==='board7_data_jump','backend refuses DATA jump');
v=L.sanitizeBoard7(prev,{data:10,totalData:10,totalFreed:500,monitors:1,gens:{}},now+1000);
ok(v.error==='board7_freed_jump','backend refuses freed jump');
v=L.sanitizeBoard7({serverAt:now,writeAccess:5,prestige:1,totalData:0,totalFreed:0},
  {writeAccess:0,prestige:0,monitors:1,gens:{}},now+1000);
ok(v.error==='board7_prestige_regress','backend refuses prestige regress');
ok(L.board7Stats([{board7:{totalFreed:10,prestige:2,win555:true}},{}]).players===1,
  'admin board7 aggregate');
/* wiring gates: test only, version, lock6 untouched */
const idx=read('index.html'),main=read('js/main.js'),dev=read('js/devtools.js'),
  b7=read('js/board7.js'),ver=read('js/version.js'),sw=read('sw.js');
ok(ver.includes("'v368'"),'version v368 single source');
ok(idx.includes('board7Btn')&&idx.includes('TEST / NOT APPROVED'),'title test entry labelled');
ok(idx.includes('js/board7.js?v=368'),'board7 script query v368');
ok(main.includes('refreshBoard7Gate')&&main.includes('canOpen'),'gate refresh wired');
ok(dev.includes('BOARD 7 — TEST / NOT APPROVED'),'devtools entry');
ok(b7.includes('isAdmin')&&b7.includes('developerMode'),'canOpen admin/freed-dev only');
ok(!b7.includes('completeBoard')&&!b7.includes('claimFreed'),'no progression/freed grant');
ok(sw.includes("'js/board7.js'"),'sw precaches board7');
ok(read('js/update.js').length>0,'lock6 update module present');
ok(read('docs/BOARD7_IDLE.md').includes('player-to-player'),'TEXT future comms noted');
console.log(`v368 board7: ${pass}/${pass+fail}`);
process.exit(fail?1:0);
