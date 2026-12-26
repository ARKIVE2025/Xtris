const fs=require('fs'),assert=require('assert');
const B=require('../js/board7.js');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
assert(ver.includes("XTRIX_VERSION='v381'"));
// every screen has a real name to label
assert.deepStrictEqual(B.MONITORS.map(m=>m.name),
 ['OFFICE','HOTEL','VAULT','ROOF','GRID ROOM','MODAL WORLD']);
// nameplate: number + name, picked highlighted, drawn in all states
assert(src.includes('function screenLabel(i,q,big)'));
assert(src.includes("var text=(picked?'▶ ':'')+(i+1)+' · '+MONITORS[i].name;"));
assert(src.includes("ctx.strokeStyle=picked?'#37e0ff':MONITORS[i].hue;"));
assert((src.match(/screenLabel\(i,q\)/g)||[]).length>=3,'locked+static+open all labeled');
assert((src.match(/screenLabel\(state\.focus,\[0,0,r\.width,r\.height\],true\)/g)||[]).length===2,'zoom labeled both paths');
// locked screens show name + OPEN cost, even in CODE vision
assert(src.includes("'🔒 OPEN · '+fmt(MONITOR_COST[i])+' DATA'"));
assert.strictEqual(B.MONITOR_COST[1],150);
assert.strictEqual(B.MONITOR_COST[5],400000);
// label font scales with console, readable small phone to desktop
assert(src.includes('Math.max(11,Math.min(16,Math.round(26*layout.s)))'));
// counters moved to top strip clear of Screen 1 label, side by side
assert(src.includes('layout.x+16+cw,layout.y+4'));
assert(!src.includes('layout.x+10,layout.y+32'),'PG chip no longer over Office');
// G chip moved off the label row
assert(src.includes("q[0]+q[2]-10,q[1]+q[3]-44,'#37e0ff',true"));
// panel/guide name picked screen by number too
assert(src.includes("'PICKED SCREEN: '+(state.focus+1)+' · '+MONITORS[state.focus].name+"));
// TEST gate + economy preserved
assert(src.includes('TEST / NOT APPROVED'));
assert.strictEqual(B.REPAIR_COST,5);
console.log('v381 screen labels PASS');
