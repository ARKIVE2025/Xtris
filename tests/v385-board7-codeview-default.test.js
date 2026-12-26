const fs=require('fs'),assert=require('assert');
const B=require('../js/board7.js');
const src=fs.readFileSync(__dirname+'/../js/board7.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
assert(ver.includes("XTRIX_VERSION='v385'"));
// fresh / reset default ON
assert.strictEqual(B.fresh().codeVision,true,'fresh code view on');
assert.strictEqual(B.fresh().codeViewV385,true);
// v384 clear-default save migrates ON once
let m=B.sanitize({codeVision:false,uiSimple:true});
assert.strictEqual(m.codeVision,true,'v384 save migrates on');
assert.strictEqual(m.codeViewV385,true);
// pre-v384 saves also migrate on
assert.strictEqual(B.sanitize({codeVision:false}).codeVision,true);
assert.strictEqual(B.sanitize({}).codeVision,true);
assert.strictEqual(B.sanitize(null).codeVision,true);
// explicit toggle-off after v385 persists (flag present)
let off=B.sanitize({codeVision:false,codeViewV385:true,uiSimple:true});
assert.strictEqual(off.codeVision,false,'toggle-off respected');
assert.strictEqual(B.sanitize(off).codeVision,false,'toggle-off survives re-save');
let on=B.sanitize({codeVision:true,codeViewV385:true});
assert.strictEqual(on.codeVision,true);
// toggle handler stamps the flag so choice persists
assert(src.includes('state.codeViewV385=true;save();renderPanel();'),'toggle stamps flag');
// readability: lighter rain, backed bars/chips
assert(src.includes("rgba(0,6,3,.86)"),'lighter code backdrop');
assert(src.includes('w/34'),'sparser rain columns');
assert(src.includes('0.55:Math.max(0.10'),'dimmer glyphs');
assert(src.includes("rgba(0,0,0,.85)"),'DANGER/GOAL bar backing');
assert(src.includes("rgba(1,10,6,.90)"),'chip backing');
console.log('v385 code view default PASS');
