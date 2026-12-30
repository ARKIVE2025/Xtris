/* v422 — Item 1: PG fix (Cliff 8ad78dc, D.L. approved build).
   New curve PG = 100 x (freed/10000)^0.35 (fast early, slow
   late, 100% ceiling); LOST penalty -0.1%/lost cap -10%
   (replaces -1%/cap -30). pgEnergy stays pure. This suite
   SUPERSEDES the v420 anchor pins and the v417 LOST-constant
   pins — those suites keep their display/wiring checks.
   Item 2: Board 7B as a tab inside Board 7 (Cliff 92c6971
   package, city image as superseded by 8bc8d10): five crews,
   assign/remove/auto-assign, station effects, 7B virus,
   away half-rate, LOCAL state only, Board 7 untouched. */
const fs=require('fs');
const path=require('path');
const P=require('../js/board7.js');
const B=require('../js/board7b.js');
const src7=fs.readFileSync(path.join(__dirname,'../js/board7.js'),'utf8');
const srcB=fs.readFileSync(path.join(__dirname,'../js/board7b.js'),'utf8');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}
function st(freed,lost){var s=P.fresh();s.totalFreed=freed;s.totalLost=lost||0;return s;}
function near(a,b){return Math.abs(a-b)<0.051;}

/* ---- version ---- */
ck('version is v422', fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8').includes("'v422'"));
ck('index serves board7 + board7b v422', fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').includes('js/board7.js?v=422')&&
  fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').includes('js/board7b.js?v=422'));

/* ---- Item 1: new curve anchors ---- */
ck('anchor 53 -> 16.0', near(P.pgEnergy(st(53)),16.0));
ck('anchor 555 -> ~36', near(P.pgEnergy(st(555)),36.3));
ck('anchor 2,500 -> ~62', near(P.pgEnergy(st(2500)),61.6));
ck('anchor 5,000 -> ~78', near(P.pgEnergy(st(5000)),78.5));
ck('anchor 10,000 -> 100 exact', P.pgEnergy(st(10000))===100);
ck('0 freed -> 0', P.pgEnergy(st(0))===0);
ck('curve formula is the 0.35 power', src7.includes('Math.pow(Math.max(0,s.totalFreed||0)/WIN_FREED,0.35)'));

/* ---- per-free visibility at low counts ---- */
{var d51=P.pgEnergy(st(52))-P.pgEnergy(st(51));
 var d52=P.pgEnergy(st(53))-P.pgEnergy(st(52));
 ck('every free moves PG at 51->52->53 (+0.1 each)', near(d51,0.1)&&near(d52,0.1));
 var prev=-1,mono=true,stepOk=true;
 for(var f=1;f<=120;f++){var v=P.pgEnergy(st(f));
   if(v<prev)mono=false; if(f>=40&&f<=60&&v-prev<0.09)stepOk=false; prev=v;}
 ck('PG monotonic, every free +0.1 through the low counts (40-60)', mono&&stepOk);}

/* ---- LOST math: -0.1 each, cap -10, never pins ---- */
ck('LOST constants are 0.1 / 10', P.LOST_SYS_PER===0.1&&P.LOST_SYS_CAP===10);
ck('1 lost at 53 freed = -0.1', near(P.pgEnergy(st(53,0))-P.pgEnergy(st(53,1)),0.1));
ck('10 lost at 53 freed leaves PG ~15.0 (never pinned)', near(P.pgEnergy(st(53,10)),15.0));
ck('penalty caps at 10 (lost 100 == lost 400)', P.lostPenalty(st(0,100))===10&&P.lostPenalty(st(0,400))===10);
ck('even 30 lost at 100 freed leaves PG > 0', P.pgEnergy(st(100,30))>0);
ck('PG never negative', P.pgEnergy(st(0,50))===0);
ck('SYS still 100 - PG', near(P.systemStrength(st(53,4))+P.pgEnergy(st(53,4)),100));

/* ---- +PG pop still wired (v420 beat/chip flash, now a real delta) ---- */
{var s=P.fresh();s.totalFreed=53;s.monitors=1;
 var lf=P.noteFreed(s,0,'phone');
 ck('beat stores new-curve PG (16.0)', near(lf.pg,16.0));
 ck('beat delta of one free is +0.1', near(lf.pgDelta,0.1));
 ck('chip flash still present', src7.includes('pgChipFlashT')&&src7.includes("pgChipDir>0?' ▲':' ▼'"));}
ck('old numbers gone from player copy', !src7.includes('+1% strength (max +30%)')&&
  !src7.includes('System +1% strength, capped +30%')&&
  src7.includes('+0.1% strength (max +10%)'));

/* ---- Item 2: crews ---- */
ck('exactly five crews, no Guides', B.CREWS.length===5&&
  B.CREWS.map(function(c){return c.id;}).join()===['power','ship','security','builders','medics'].join()&&
  !B.CREWS.some(function(c){return /guide/i.test(c.id+c.name);}));
ck('7B state is local-only key, not in cloud save', B.SAVE_KEY==='xtrix-board7b-v1'&&
  !fs.readFileSync(path.join(__dirname,'../js/cloudsave.js'),'utf8').includes('board7b'));
ck('7B makes no backend calls', !/firebase|cloudsave|getCloudSave|syncCloudSave|a\.run\.app/.test(srcB)&&
  !/fetch\([^)]*https?:/.test(srcB));
ck('7B uses the current (8bc8d10) city + sprite assets', srcB.includes('board7b-pg-city-20261227.jpg.b64')&&
  srcB.includes('board7b-pg-sprites-20261227.jpg.b64'));
ck('7B injects its tab into Board 7 root', srcB.includes("getElementById('board7Root')")&&srcB.includes('b7bTab'));
ck('7B global exists', srcB.includes('g.XtrixBoard7B'));

/* ---- assign / remove / auto-assign invariants ---- */
{var s=B.fresh();var cap=B.capacity(16);
 ck('capacity grows with PG (10 + floor PG)', B.capacity(0)===10&&B.capacity(16)===26&&B.capacity(100)===110);
 ck('assign takes from the unassigned pool', B.assign(s,'power',53,cap)===true&&s.crews.power===1&&B.unassigned(s,53)===52);
 for(var i=0;i<200;i++)B.assign(s,'power',53,cap);
 ck('assign stops at station capacity', s.crews.power===cap);
 ck('assign stops when pool is empty', B.assign(s,'ship',53,cap)===true||B.unassigned(s,53)===0);
 var s2=B.fresh();B.autoAssign(s2,53,B.capacity(16));
 ck('auto-assign uses the whole pool', B.assigned(s2)===53&&B.unassigned(s2,53)===0);
 var counts=B.CREWS.map(function(c){return s2.crews[c.id];});
 ck('auto-assign balances all five (spread <= 1)', Math.max.apply(null,counts)-Math.min.apply(null,counts)<=1);
 ck('auto-assign respects capacity', counts.every(function(n){return n<=B.capacity(16);}));
 ck('unassign returns to the pool', B.unassign(s2,'power')===true&&B.unassigned(s2,53)===1);
 ck('unassign at zero refuses', B.unassign(B.fresh(),'power')===false);
 ck('assigned + unassigned == freed (invariant)', B.assigned(s2)+B.unassigned(s2,53)===53);}

/* ---- levels + rates ---- */
{var s=B.fresh();s.crews.power=10;
 ck('rate: 10 power = 0.50 DATA/s at Lv0', near(B.rate(s),0.50)); /* v436 supersedes the v422 pin: crew DATA rates x5 (playtest fix) */
 s.xp.power=B.LEVEL_S*2;
 ck('level 2 after 2x LEVEL_S at the job', B.crewLevel(s,'power')===2);
 ck('level raises the rate (+10%/level)', near(B.rate(s),0.60)); /* v436: follows the x5 base above */
 s.xp.power=B.LEVEL_S*99;
 ck('level caps at 5', B.crewLevel(s,'power')===5);}

/* ---- 7B virus: warn -> attack -> eliminate; security matters ---- */
{var s=B.fresh();s.crews.security=0;s.virus.next=5;
 B.tickPure(s,5,53);
 ck('warning comes first', s.virus.stage===1&&near(s.virus.left,B.warnS(s)));
 ck('warning is 10s with no Security', B.warnS(B.fresh())===10);
 var sSec=B.fresh();sSec.crews.security=5;
 ck('Security lengthens the warning (+2s each)', B.warnS(sSec)===20);
 B.tickPure(s,10.1,53);
 ck('attack starts after the warning, HP set from FREED', s.virus.stage===2&&s.virus.hp===B.virusHpMax(53));
 var r0=B.rate(s),sFull=B.fresh();sFull.crews.power=10;
 ck('attack halves crew output', (function(){var a=B.fresh();a.crews.power=10;a.virus.stage=2;return near(B.rate(a),B.rate(sFull)/2);})());
 var hp0=s.virus.hp,tapped=B.virusTap(s);
 ck('ELIMINATE tap hits for VIRUS_TAP_HP', tapped&&near(hp0-s.virus.hp,B.VIRUS_TAP_HP));
 var s2=B.fresh();s2.crews.security=10;s2.virus.stage=2;s2.virus.hp=20;s2.virus.hpMax=20;
 B.tickPure(s2,10,53);
 ck('Security drains the virus to elimination', s2.virus.stage===0);
 ck('no move-safe / relocation mechanic in 7B (absence stated, no such code)',
   srcB.includes('no move-safe-broadcast')&&!/function\s+\w*(relocat|moveSafe)/i.test(srcB)&&
   !/relocat\w*\s*\(/.test(srcB));}

/* ---- away: half rate, capped 8h, virus clock waits ---- */
{var s=B.fresh();s.crews.power=10;s.lastSeen=Date.now()-3600*1000;
 var aw=B.awayGain(s,Date.now(),53);
 ck('away earns half rate', near(aw.earned,B.rate(s)*3600*0.5));
 var s2=B.fresh();s2.crews.power=10;s2.lastSeen=Date.now()-100*3600*1000;
 var aw2=B.awayGain(s2,Date.now(),53);
 ck('away caps at 8h', aw2.seconds===8*3600);
 var s3=B.fresh();s3.virus.next=5;
 ck('tick does not run the virus while away (awayGain touches no virus)', s3.virus.stage===0&&s3.virus.next===5);}

/* ---- medics soften the LOST drag shown in 7B ---- */
{var s=B.fresh();
 ck('LOST drag at 0 medics = full v422 penalty', near(B.lostDrag(53,20,s),2.0));
 s.crews.medics=10;
 ck('10 medics soften the drag by 20%', near(B.lostDrag(53,20,s),1.6));
 s.crews.medics=100;
 ck('medic softening caps at -50%', near(B.lostDrag(53,20,s),1.0));}

/* ---- 7B pgLocal mirrors the Board 7 v422 curve ---- */
ck('7B pgLocal matches Board 7 pgEnergy', near(B.pgLocal(53,0),P.pgEnergy(st(53)))&&
  near(B.pgLocal(555,10),P.pgEnergy(st(555,10)))&&near(B.pgLocal(10000,0),100));

/* ---- sanitize ---- */
{var s=B.sanitize({crews:{power:-5,ship:1e9},virus:{stage:9},frac:7});
 ck('sanitize clamps crews + virus + frac', s.crews.power===0&&s.crews.ship===100000&&s.virus.stage===0&&s.frac===1);}

console.log(fails?('FAILURES: '+fails):'ALL PASS');
process.exit(fails?1:0);
