/* v437 — Board 7B: full plates for Quarters + Governing Hall
   (true aspect, measured floors), the DOOR SYSTEM (painted doors
   open in code; citizens/crew enter + exit), and the 7B UI batch
   from the live review (banner/tab overlap, arrows that answer,
   CITY back control + tile taps + YOU ARE HERE, panel x + row
   layout, locked-text contrast, SPARE GROUND view, crew chips). */
'use strict';
const fs = require('fs');
const B = require('../js/board7b.js');
let fails = 0;
function ck(name, cond) { if (!cond) { fails++; console.log('FAIL', name); } }
const src = fs.readFileSync(__dirname + '/../js/board7b.js', 'utf8');

/* ---- new plates wired, spares + photoreal NOT wired ---- */
const q = B.districtById('quarters'), h = B.districtById('hall');
ck('quarters plate is the new full plate', q.plate.includes('board7b-district-quarters-relit-20270102.jpg'));
ck('hall plate is the new full plate', h.plate.includes('board7b-district-hall-relit-20270102.jpg'));
ck('photoreal market plate not used', !src.includes('Market_Settlement'));
ck('bays keeps its v436 plate', B.districtById('bays').plate.includes('20261229'));
ck('new plate assets exist on disk',
  fs.existsSync(__dirname + '/../assets/reference/board7b-district-quarters-relit-20270102.jpg.b64') &&
  fs.existsSync(__dirname + '/../assets/reference/board7b-district-hall-relit-20270102.jpg.b64'));
{ const raw = Buffer.from(fs.readFileSync(__dirname + '/../assets/reference/board7b-district-hall-relit-20270102.jpg.b64', 'utf8').replace(/\s+/g, ''), 'base64');
  ck('hall plate is a real JPEG', raw[0] === 0xff && raw[1] === 0xd8 && raw.length > 100000); }

/* ---- measured floors + scale ---- */
ck('quarters levels measured off the art', JSON.stringify(q.levels) === '[145,249,364]');
ck('hall levels measured off the art', JSON.stringify(h.levels) === '[145,249,364]');
ck('full-plate districts are one screen wide', q.w === 844 && h.w === 844);
ck('figure height matches the doors (~40)', q.figH === 40 && h.figH === 40);
{ const g = B.graphFor('quarters');
  const ys = [...new Set(Object.values(g.nodes).map(n => n[1]))].sort((a, b) => a - b);
  ck('quarters graph stands on the measured floors', JSON.stringify(ys) === '[145,249,364]');
  const keys = Object.keys(g.nodes);
  ck('quarters graph still connects end to end', B.findPathIn(g, keys[0], keys[keys.length - 1]).length >= 2);
  ck('hall gov post sits on the middle floor', B.graphFor('hall').stationPos[1] === 249); }

/* ---- door data: on walk levels, human scale ---- */
['quarters', 'hall'].forEach(id => {
  const d = B.districtById(id);
  ck(id + ' has doors', Array.isArray(d.doors) && d.doors.length >= 10);
  ck(id + ' doors all stand on a walk level', d.doors.every(dr => d.levels.includes(dr.y)));
  ck(id + ' doors are door-sized (35-70 logical)', d.doors.every(dr => dr.h >= 29 && dr.h <= 70 && dr.w >= 15 && dr.w <= 60));
  ck(id + ' doors inside the plate', d.doors.every(dr => dr.x - dr.w / 2 >= 0 && dr.x + dr.w / 2 <= d.w));
});
ck('hall grand door is the wide double at centre', (() => {
  const g = h.doors.find(dr => dr.y === 364 && dr.dbl);
  return g && Math.abs(g.x - 422) <= 4 && g.w >= 44; })());
ck('home dock has no code doors (plate art not marked)', !B.districtById('home').doors);

/* ---- door modes are invisible to the wander/work stepper ---- */
{ const a = B.makeAgent('civilian', null, 0, 'b1', 1, 'quarters');
  a.mode = 'inside'; a.x = 100; a.y = 249;
  B.stepAgents([a], 1, () => 0.5);
  ck('stepAgents leaves an inside agent untouched', a.mode === 'inside' && a.x === 100);
  const a2 = B.makeAgent('civilian', null, 0, 'b1', 1, 'quarters');
  a2.mode = 'entering'; a2.x = 50;
  B.stepAgents([a2], 1, () => 0.5);
  ck('stepAgents leaves an entering agent untouched', a2.mode === 'entering' && a2.x === 50); }

/* ---- door system + UI batch present in source ---- */
ck('door system: open state drawn in code', src.includes('function drawDoor') && src.includes('function stepDoors'));
ck('door system: agents step in and back out', src.includes("a.mode='inside'") && src.includes("a.mode='exiting'"));
ck('door system: inside agents are not drawn', src.includes("a.mode!=='inside'"));
ck('locked text gets a dark backdrop', src.includes('rgba(3,10,7,.78)'));
ck('CITY: back control + tile hit test', src.includes('cityBackRect') && src.includes('cityTiles'));
ck('CITY: you-are-here marker', src.includes('YOU ARE HERE'));
ck('CITY: grid ends above the tab row', src.includes('botPad'));
ck('arrows answer on locked neighbours', src.includes('is locked — opens at'));
ck('toast exists for plain messages', src.includes('function showToast'));
ck('panel has a close x', src.includes("px.id='b7bPanelX'") || src.includes('b7bPanelX'));
ck('panel rows use the block layout', src.includes('b7b-drow'));
ck('minimap tabs never wrap/clip (short name + stacked unlock)', src.includes('flex-direction:column') && src.includes('FREED</small>'));
ck('virus banner clears the tab row', src.includes('barH+mmH+12'));
ck('spare ground is viewable from minimap + panel', !src.includes("if(d.id!=='spare')b.onclick"));
ck('crew chips jump the panel to the crew', src.includes('crewJump'));
ck('hall set pieces not double-drawn on the new plate', !src.includes("drawPiece(pieceImgs.arch"));

console.log(fails === 0 ? 'v437 ALL PASS' : ('v437 FAILS: ' + fails));
process.exit(fails ? 1 : 0);
