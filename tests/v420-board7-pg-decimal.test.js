/* v420 Board 7 — PG power "has not moved" fix (D.L. report
   27 Dec). Root cause: pgEnergy rounded to an INTEGER, so the
   sqrt curve's low-count steps (51 freed = 7.141%, 52 = 7.211%,
   53 = 7.280%) all displayed "7%" — frees invisible, while each
   LOST took a visible full −1%. Fix: pgEnergy carries ONE
   DECIMAL (curve + anchors untouched), chip + GOALS read
   "PG 7.3% · SYS 92.7%" via fmtPg, the SHE'S OUT beat gains
   "PG 7.3% ▲", a LOST logs "PG ▼ — the System took that one.",
   and the counters chip flashes ▲/▼ the moment PG changes. */
const fs=require('fs');
const path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../js/board7.js'),'utf8');
const P=require('../js/board7.js');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}
function st(freed,lost){var s=P.fresh();s.totalFreed=freed;s.totalLost=lost||0;return s;}
function near(a,b){return Math.abs(a-b)<0.051;}

/* ---- version ---- */
ck('version is v420', fs.readFileSync(path.join(__dirname, '../js/version.js'), 'utf8').includes("'v420'"));
ck('index serves board7 v420', fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').includes('js/board7.js?v=420'));

/* ---- the root-cause numbers, exactly ---- */
ck('51 freed = 7.1 (was 7)', near(P.pgEnergy(st(51)),7.1));
ck('52 freed = 7.2 (was 7)', near(P.pgEnergy(st(52)),7.2));
ck('53 freed = 7.3 (was 7)', near(P.pgEnergy(st(53)),7.3));
ck('fmtPg renders the playtest counts', P.fmtPg(P.pgEnergy(st(51)))==='7.1'&&
  P.fmtPg(P.pgEnergy(st(52)))==='7.2'&&P.fmtPg(P.pgEnergy(st(53)))==='7.3');
ck('SYS renders one decimal too', P.fmtPg(P.systemStrength(st(53)))==='92.7');

/* ---- displayed strings differ: freed 51->53, lost 0->2 ---- */
{var a='PG '+P.fmtPg(P.pgEnergy(st(51)))+'% · SYS '+P.fmtPg(P.systemStrength(st(51)))+'%';
 var b='PG '+P.fmtPg(P.pgEnergy(st(52)))+'% · SYS '+P.fmtPg(P.systemStrength(st(52)))+'%';
 var c='PG '+P.fmtPg(P.pgEnergy(st(53)))+'% · SYS '+P.fmtPg(P.systemStrength(st(53)))+'%';
 ck('display string moves on EVERY free 51->52->53', a!==b&&b!==c&&a!==c);
 ck('display string is the specified form', c==='PG 7.3% · SYS 92.7%');}
{var l0='PG '+P.fmtPg(P.pgEnergy(st(53,0)))+'%';
 var l1='PG '+P.fmtPg(P.pgEnergy(st(53,1)))+'%';
 var l2='PG '+P.fmtPg(P.pgEnergy(st(53,2)))+'%';
 ck('display string moves on EVERY lost 0->1->2', l0!==l1&&l1!==l2);
 ck('each lost still takes exactly its 1% (decimal arithmetic)',
   near(P.pgEnergy(st(53,0))-P.pgEnergy(st(53,1)),1)&&
   near(P.pgEnergy(st(53,1))-P.pgEnergy(st(53,2)),1));}

/* ---- curve + anchors untouched (integer-rounded anchors exact) ---- */
ck('anchor 555 -> 24 (23.6 at one decimal)', Math.round(P.pgEnergy(st(555)))===24&&near(P.pgEnergy(st(555)),23.6));
ck('anchor 2,500 -> 50.0 exact', P.pgEnergy(st(2500))===50);
ck('anchor 5,000 -> 71 (70.7 at one decimal)', Math.round(P.pgEnergy(st(5000)))===71&&near(P.pgEnergy(st(5000)),70.7));
ck('anchor 10,000 -> 100 exact', P.pgEnergy(st(10000))===100);
ck('0 freed -> 0.0, SYS 100.0', P.pgEnergy(st(0))===0&&P.systemStrength(st(0))===100);
ck('SYS is always 100 - PG', near(P.systemStrength(st(1234))+P.pgEnergy(st(1234)),100));

/* ---- LOST penalty cap intact ---- */
ck('penalty caps at +30 (lost 30 == lost 45)', P.pgEnergy(st(10000,30))===P.pgEnergy(st(10000,45))&&
  P.lostPenalty(st(0,45))===30);
ck('PG never goes negative under the cap', P.pgEnergy(st(0,30))===0);

/* ---- consumers: energyFx still sane on a decimal PG ---- */
{var fx=P.energyFx(st(53));
 ck('energyFx carries the decimal pg + system', near(fx.pg,7.3)&&near(fx.system,92.7));
 ck('energyFx bonuses stay whole numbers', Number.isInteger(fx.dataBonus)&&
   Number.isInteger(fx.goalBonus)&&Number.isInteger(fx.traceSlow)&&
   Number.isInteger(fx.workerBonus));}

/* ---- the beat carries PG + its delta ---- */
{var s=P.fresh();s.totalFreed=52;s.monitors=1;
 P.answerRing; /* (ring path covered by v417; use noteFreed via extract path below) */
 s.totalFreed=53;s.freed=53;
 var lf=P.noteFreed(s,0,'phone');
 ck('lastFreed stores the new PG', isFinite(lf.pg)&&near(lf.pg,7.3));
 ck('lastFreed stores the delta of THIS free (+0.1)', near(lf.pgDelta,0.1));
 ck('beat banner draws the PG line', src.includes("'PG '+fmtPg(lf.pg)+'% ▲'"));
 ck('panel beat block draws the PG line', src.includes("'PG ENERGY '+fmtPg(lf2.pg)+'% ▲'"));}

/* ---- a LOST lands on PG in the log ---- */
{var s=P.fresh();s.totalFreed=53;s.monitors=1;
 var before=s.log?s.log.length:0;
 P.personLost(s,0,'missed',[]);
 var lines=(s.log||[]).slice(before).map(function(e){return typeof e==='string'?e:(e.text||e.msg||JSON.stringify(e));}).join('\n');
 ck('lost logs the PG-down line', /PG 6\.3% ▼ — the System took that one\./.test(lines)||
   src.includes("'PG '+fmtPg(pgEnergy(s))+'% ▼ — the System took that one.'"));
 ck('lost log line is built from fmtPg', src.includes("'PG '+fmtPg(pgEnergy(s))+'% ▼ — the System took that one.'"));}

/* ---- display wiring: chip + GOALS use fmtPg, flash exists ---- */
ck('chip reads PG/SYS via fmtPg', src.includes("'PG our power '+fmtPg(pgNowV420)+'% · SYS enemy '+fmtPg(systemStrength(state))+'%'"));
ck('chip flash tracks PG changes', src.includes('pgChipLast')&&src.includes('pgChipFlashT')&&
  src.includes("pgChipDir>0?' ▲':' ▼'"));
ck('GOALS summary reads via fmtPg', src.includes("'PG '+fmtPg(fx.pg)+'% · SYS '+fmtPg(fx.system)+'%"));
ck('GOALS body reads via fmtPg', src.includes("'PG ENERGY '+fmtPg(fx.pg)+'%")&&
  src.includes("'XTRIX SYSTEM '+fmtPg(fx.system)+'%"));
ck('energyNote reads via fmtPg', src.includes("'PG ENERGY '+fmtPg(pg)+'% — Xtrix System down to '+fmtPg(100-pg)+'%.'"));
ck('fmtPg exported', typeof P.fmtPg==='function'&&P.fmtPg(7.25)==='7.3'&&P.fmtPg(50)==='50.0');

/* ---- the integer round is gone from pgEnergy ---- */
ck('pgEnergy no longer integer-rounds', !/function pgEnergy\(s\)\{var base=Math\.min\(100,Math\.round\(100\*/.test(src));

console.log(fails?('FAILURES: '+fails):'ALL PASS');
process.exit(fails?1:0);
