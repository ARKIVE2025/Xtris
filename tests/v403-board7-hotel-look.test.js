const fs=require('fs'),assert=require('assert');
const b=fs.readFileSync('js/board7.js','utf8'),
 v=fs.readFileSync('js/version.js','utf8'),
 ix=fs.readFileSync('index.html','utf8');
assert(v.includes("'v403'")&&ix.includes('board7.js?v=403'));
/* Hotel CODE view uses its real camera/world scene, not generic
   fixed-fraction monitor boxes (the Board-1 look D.L. caught). */
assert(b.includes('function drawHotelCodeScene('));
assert(b.includes('drawHotelCodeScene(q,t,b,LV,TH'));
assert(!b.includes('drawCodeScene(1,q,t)'));
/* Screenshot design: arches, rain, sconces, chandeliers, counter,
   rotary phones, GUESTs, objective/Operator, real props. */
['ARCHED rain window','rain streaks running down the glass',
 'warm sconce on the pier','teal chandeliers over the lobby',
 'LONG lobby counter','GUEST over the actual wandering guests',
 'real grates / terminals / cameras / drones',
 'maintenance door + end phone at their real x',
 'MAINTENANCE DOOR','two of them in this hotel']
 .forEach(s=>assert(b.includes(s),s));
assert(b.includes('LV.grates.forEach')&&b.includes('LV.cams.forEach'));
assert(b.includes('SX(LV.doorX)')&&b.includes('SX(LV.phoneX)'));
/* Non-CODE lobby no longer draws Board 1 office glass/skyline. */
assert(b.includes('not Board 1 office glass with a code skyline'));
console.log('v403 hotel-look PASS');
