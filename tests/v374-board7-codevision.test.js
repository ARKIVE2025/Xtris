const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const P=require(__dirname+'/../js/board7.js');
assert.strictEqual(P.fresh().codeVision,true,'CODE vision default on');
assert.strictEqual(P.sanitize({codeVision:false}).codeVision,false);
assert.strictEqual(P.sanitize({}).codeVision,true);
assert.ok(src.includes('drawCodeVision(q,t,i)'),'all monitors');
assert.ok((src.match(/drawCodeVision\(/g)||[]).length>=5,'locked+open+zoom');
assert.ok(src.includes('CODE VISION:'),'panel toggle');
assert.ok(src.includes('SCREEN1_MOMENTS'),'moments kept');
let s=P.fresh();['spot','clear','scramble','phone','extract'].forEach(a=>assert.ok(P.screen1Assist(s,a).ok,a));
console.log('v374 codevision 8/8');
// silhouettes only, no actual players/sprites, no game buttons on CODE screens
assert.ok(src.includes("SIL_COLOR={runner:'#1fd4f2',npc:'#2ee66b',agent:'#ff4a3d'}"),'cyan/green/red silhouettes');
assert.ok((src.match(/drawSilhouette\(/g)||[]).length>=7,'silhouettes all screens + screen1');
assert.ok(src.includes('drawMaskArt')&&src.includes('drawMaskSprite'),'exact sprite alpha masks');
assert.ok(src.includes("globalCompositeOperation='source-in'"),'mask tint source-in');
assert.ok(src.includes('SIL_COLOR.runner')&&src.includes('SIL_COLOR.npc')&&src.includes('SIL_COLOR.agent'),'cyan/green/red exact masks');
assert.ok(src.includes('XtrixRunnerSprites')&&src.includes('XtrixAgentSprites'),'existing game sprite frames');
assert.ok(src.includes('open=state.zoom&&state.focus===0&&!state.codeVision'),'no action buttons on CODE screens');
assert.ok(src.includes("if(!state.codeVision)chip((m.moment+1)"),'no moment chip on CODE');
assert.ok(src.includes("rgba(0,6,3,.985)"),'world darkened to code only');
console.log('v374 silhouettes/no-buttons ok');
assert.ok(src.includes('drawCodeProps'),'each screen represented board props');
['office: desks','switchboard hotel: doors','server vault: racks','rooftop: skyline','cut the grid: power core','modal: simulation room']
 .forEach(k=>assert.ok(src.includes(k),k));
console.log('v374 per-board silhouette scenes ok');
