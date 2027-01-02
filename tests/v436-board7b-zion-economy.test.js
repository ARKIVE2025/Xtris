/* v436 — Board 7B Zion big world (phase 1) + Board 7 economy/pacing.
   D.L. directed: 7 Zion districts (PG = Zion; the boards are the
   Matrix), citizens + Governing, crew rates x5, NPC ~34px, camera/
   minimap/CITY; Board 7: economy scaling on EXTRACT + screen-open
   prices only (repair stays 10), first-free pacing, P2 batch. */
'use strict';
const fs = require('fs');
const B = require('../js/board7b.js');
const P = require('../js/board7.js');
let fails = 0;
function ck(name, cond) { if (!cond) { fails++; console.log('FAIL', name); } }
function near(a, b) { return Math.abs(a - b) < 1e-9; }

/* ---- districts: the Zion table ---- */
ck('7 districts + spare cell', B.DISTRICTS.length === 8);
ck('ids stable', B.DISTRICTS.map(d => d.id).join(',') === 'home,quarters,bays,engineering,yards,defense,hall,spare');
ck('names are Zion functions', B.DISTRICTS[1].name === 'THE QUARTERS' && B.DISTRICTS[6].name === 'THE GOVERNING HALL');
ck('unlocks per D.L. design', [0, 100, 300, 750, 2000, 4000, 7500].every((u, i) => B.DISTRICTS[i].unlock === u));
ck('home open at 0', B.districtOpen(B.districtById('home'), 0) === true);
ck('quarters locked at 99, open at 100', !B.districtOpen(B.districtById('quarters'), 99) && B.districtOpen(B.districtById('quarters'), 100));
ck('hall open at 7500', B.districtOpen(B.districtById('hall'), 7500) === true && !B.districtOpen(B.districtById('hall'), 7499));
ck('spare stays fogged in district list logic', B.districtById('spare').id === 'spare' && B.openDistricts(99999).every(d => d.id !== 'spare'));
ck('nextDistrict walks the table', B.nextDistrict(0).id === 'quarters' && B.nextDistrict(8000) === null);

/* ---- NPC scale + reps (big world) ---- */
ck('NPC height ~34px on all levels', B.levelH(132) === 34 && B.levelH(224) === 35 && B.levelH(306) === 36);
ck('repCount: 1 per 4, cap 14', B.repCount(4) === 1 && B.repCount(40) === 10 && B.repCount(1000) === 14 && B.repCount(0) === 0);

/* ---- crew rates x5 (RANK math untouched) ---- */
{ const s = B.fresh(); s.crews.power = 10;
  ck('power rate x5: 10 crew = 0.50/s', near(B.rate(s), 0.50)); }
ck('rank thresholds untouched', B.RANKS[0].at === 0 && B.RANKS[B.RANKS.length - 1].name === 'General' && B.RANKS[B.RANKS.length - 1].at === 1100);

/* ---- citizens + Governing ---- */
{ const s = B.fresh();
  ck('citizens = freed - assigned - gov', B.citizens(s, 53) === 53);
  s.crews.power = 10;
  ck('citizens shrink as crews fill', B.citizens(s, 53) === 43);
  s.gov = 1;
  ck('citizens account for governing members', B.citizens(s, 7600) === 7600 - 10 - 1);
  const s2 = B.fresh(); s2.gov = 99;
  const s2s = B.sanitize(s2);
  ck('sanitize preserves gov as a bounded count (pool clamp is reconcile)', s2s.gov === 99);
  B.reconcile(s2s, 10, B.capacity(16));
  ck('reconcile clamps gov to the freed pool', s2s.gov === 10);
  const s3 = B.fresh(); B.autoAssign(s3, 30);
  ck('autoAssign never assigns citizens twice', B.assigned(s3) + B.citizens(s3, 30) === 30);
  const srcB = require('fs').readFileSync(__dirname + '/../js/board7b.js', 'utf8');
  ck('Governing UI is Hall-gated', srcB.includes("districtOpen(districtById('hall'),t.freed)") && srcB.includes('+ JOIN GOVERNING'));
}

/* ---- annex capacity: +25 for the annex crew once open ---- */
{ const s = B.fresh();
  const base = B.capFor(s, 'medics', 16, 99);
  ck('no annex bonus while Quarters locked', base === B.capacity(16) + B.rankFor(s, 99).capacityBonus);
  const open = B.capFor(s, 'medics', 16, 100);
  ck('annex adds exactly +25', open === B.capFor(s, 'medics', 16, 99) + 25);
  ck('non-annex crew gets no bonus from Quarters', B.capFor(s, 'power', 16, 100) === B.capacity(16) + B.rankFor(s, 100).capacityBonus);
}

/* ---- per-district path graphs: citizens can cross a district ---- */
{ const g = B.graphFor('quarters');
  const keys = Object.keys(g.nodes);
  const path = B.findPathIn(g, keys[0], keys[keys.length - 1]);
  ck('quarters graph connects end to end', !!path && path.length >= 2);
  const home = B.graphFor('home');
  ck('home graph is Cliff\'s world (844 wide)', home.w === 844);
  /* v437 pin update: Quarters + Hall got full plates at true
     aspect — their worlds are one screen wide (844); the sliced
     districts keep the big world (1800). */
  ck('district graphs: full-plate districts 844 wide, sliced stay 1800', g.w === 844 && B.graphFor('hall').w === 844 && B.graphFor('bays').w === 1800);
}

/* ---- Board 7 economy scaling (v436 formula) ---- */
{ const s = P.fresh();
  ck('scale 1x at 0 freed', P.priceScale(s) === 1);
  ck('monitor 2 costs base 150 at 0 freed', P.monitorPrice(s) === 150);
  ck('extract costs 100 at 0 freed', P.extractCost(s) === 100);
  s.totalFreed = 2500;
  ck('scale 2x at 2500 freed', P.priceScale(s) === 2);
  ck('extract at 2500 = (100+25000) x2 rounded', P.extractCost(s) === 50200);
  s.totalFreed = 9000;
  ck('scale capped 3x at 5000+', P.priceScale(s) === 3);
  const s2 = P.fresh(); s2.monitors = 2;
  ck('displayCost: next monitor shows scaled price', P.displayCost(s2, 2) === P.monitorPrice(s2));
  ck('displayCost: later monitors show base', P.displayCost(s2, 4) === 60000);
  ck('fault repair still 10 DATA (Cliff standard)', P.B1_FAULT_COST === 10 && P.B4_FAULT_COST === 10);
}

/* ---- SCRAMBLE low-danger guard ---- */
{ const s = P.fresh(); s.focus = 0; s.data = 1000; s.trace[0] = 5;
  ck('scramble refused at danger 5', P.emergency(s, 'scramble') === false);
  ck('no charge on refusal', s.data === 1000);
  ck('reason recorded for the UI', typeof s._emgReason === 'string' && s._emgReason.indexOf('already low') >= 0);
  s.trace[0] = 80;
  ck('scramble works at danger 80', P.emergency(s, 'scramble') === true && s.trace[0] === 30 && s.data === 975);
}

/* ---- EXTRACT gets its own Luna lines ---- */
{ const s = P.fresh(); s.data = 100000;
  ck('extract frees', P.emergency(s, 'extract') === true && s.lastFreed && s.lastFreed.how === 'extract');
  ck('extract Luna line is the extract pool', /Pulled|Emergency lift|reached in/.test(s.lastFreed.luna));
}

/* ---- first-free pacing hooks present in source ---- */
{ const src = fs.readFileSync(__dirname + '/../js/board7.js', 'utf8');
  ck('first-free danger softening wired', src.includes('?0.45:1'));
  ck('scripted first contact wired + disclosed', src.includes('first caller is closer than the board shows'));
  ck('faultRate softening wired', src.includes('faultRate>0.45'));
  const srcB = fs.readFileSync(__dirname + '/../js/board7b.js', 'utf8');
  ck('7B art lazy (no precache list touched)', !fs.readFileSync(__dirname + '/../sw.js', 'utf8').includes('board7b-district'));
  ck('district plates referenced', srcB.includes('board7b-district-quarters-relit-20270102.jpg')); /* v437: full plates */
}

console.log(fails === 0 ? 'ALL PASS' : 'FAILURES: ' + fails);
process.exit(fails ? 1 : 0);
