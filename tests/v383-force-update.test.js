const fs=require('fs'),assert=require('assert');
const U=require(__dirname+'/../js/update.js');
const src=fs.readFileSync(__dirname+'/../js/update.js','utf8');
const lock=fs.readFileSync(__dirname+'/../docs/LOCK_LIST.md','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
assert(ver.includes("XTRIX_VERSION='v383'"));
// first tap mid-board: warn/wait, no reload
assert.strictEqual(U.decideTap({activeBoard:true}),'wait');
assert.strictEqual(U.decideTap({activeBoard:true,forceArmed:false}),'wait');
// second tap: force now
assert.strictEqual(U.decideTap({activeBoard:true,forceArmed:true}),'force');
// title/intro: normal apply, armed or not
assert.strictEqual(U.decideTap({activeBoard:false}),'apply');
assert.strictEqual(U.decideTap({activeBoard:false,forceArmed:true}),'apply');
assert.strictEqual(U.decideTap({}),'apply');
// automatic update still never interrupts mid-game/intro
const D=o=>U.decide(Object.assign({current:'v382',guard:null,
  phase:'entry',safe:false,returnedToTitle:false},o));
assert.strictEqual(D({live:'v383'}),'apply');
assert.strictEqual(D({live:'v383',phase:'play',safe:false}),'banner');
assert.strictEqual(D({live:'v383',phase:'play',safe:true}),'banner');
assert.strictEqual(D({live:'v383',guard:'v383'}),'banner');
assert.strictEqual(D({live:null}),'proceed');
// banner wording + 8s disarm + saves kept
assert(src.includes('FINISH THIS BOARD FIRST'));
assert(src.includes('TAP AGAIN TO FORCE UPDATE NOW (run may restart, saves kept)'));
assert(src.includes('forceArmed=true'));
assert(src.includes('},8000);'));
assert(!/localStorage\.(clear|removeItem)/.test(src),'saves/auth untouched');
assert(src.includes("k.indexOf('jack-in-')===0"),'old game caches only');
assert(src.includes('guardSet(live)'),'one guarded reload');
// Lock #6 wording carries the player-chosen exception
assert(lock.includes('Player-chosen force (v383'));
assert(lock.includes('Automatic update never'));
console.log('v383 force update PASS');
