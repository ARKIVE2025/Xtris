/* v428 — CREDITS dead-click fix (Luna, D.L. report 2026-12-27:
   "When credits is clicked, nothing happens").
   Root cause: js/credits.js (v408) built its overlay under the id
   'xtrixCredits' — but index.html's sound-attribution FOOTER has
   carried that exact id since v148. open() rendered the credits page
   INTO the footer (in-flow at the page bottom, and the footer's
   inline styles beat the overlay stylesheet), so the click changed
   nothing the player could see. Fix: the overlay owns a unique id,
   'xtrixCreditsPage'. The footer keeps its v148 id (pinned by
   tests/dev-fight.test.js). Browser click-through proof:
   workspace/proactivity/credits-fix/proof-v428.py (16/16, SE+Ultra). */
const fs = require('fs'), path = require('path');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const cr = fs.readFileSync(path.join(__dirname, '../js/credits.js'), 'utf8');
const idx = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const ver = fs.readFileSync(path.join(__dirname, '../js/version.js'), 'utf8');

/* the collision is gone, in both directions */
const crCode = cr.replace(/\/\*[\s\S]*?\*\//g, ''); // comments may name the old id; code may not
ok(!/xtrixCredits(?![A-Za-z])/.test(crCode.replace(/xtrixCreditsPage/g, '')), 'credits.js code never uses the bare footer id');
ok(cr.includes("getElementById('xtrixCreditsPage')"), 'open() looks up its own overlay id');
ok(cr.includes("root.id='xtrixCreditsPage'"), 'open() creates the overlay under its own id');
ok((cr.match(/#xtrixCreditsPage/g) || []).length >= 10, 'overlay CSS scoped to the new id');
ok(idx.includes('id="xtrixCredits"'), 'footer keeps its v148 id');
ok(idx.includes('Guilherme Silveira Miotto'), 'footer attribution text intact');
ok(idx.includes('id="creditsBtn"'), 'CREDITS button still on the start screen');

/* the overlay can only be the fixed full-screen page now */
ok(cr.includes('#xtrixCreditsPage{position:fixed;inset:0;z-index:10000'), 'overlay CSS is fixed full-screen');
ok(!idx.includes('id="xtrixCreditsPage"'), 'no static element competes for the overlay id');

/* behavior contract, unchanged by the fix */
ok(cr.includes('Donyell Ford'), 'game credits name Donyell Ford');
ok(cr.includes('FREED BUILDERS — MODAL BUILDS THAT SHIPPED'), 'shipped builders section present');
ok(cr.includes('No Freed builds have shipped yet'), 'honest empty state present');
ok(cr.includes('XtrixShipped.fetchBuilds'), 'credits read the shipped channel (v416)');
ok(cr.includes(".catch(function(){cb([]);})"), 'channel failure degrades to the empty state, never throws');
ok(cr.includes("b.addEventListener('click',open)"), 'button wired to open()');

ok(ver.includes("XTRIX_VERSION='v428'"), 'version v428');
console.log(`v428 credits fix: ${n - f}/${n} PASS`);
process.exit(f ? 1 : 0);
