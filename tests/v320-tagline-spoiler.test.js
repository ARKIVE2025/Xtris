// v320: player-facing marketing must not spoil the developer ending.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL', name); } }
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const manifest = fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');
const readmeTop = fs.readFileSync(path.join(root, 'README.md'), 'utf8').split('\n').slice(0, 12).join('\n');
const version = fs.readFileSync(path.join(root, 'js/version.js'), 'utf8');
const spoiler = /become a (Freed )?developer|finish as a developer|become Freed/i;
ok(!spoiler.test(index), 'index no developer spoiler');
ok(!spoiler.test(manifest), 'manifest no developer spoiler');
ok(!spoiler.test(readmeTop), 'readme top no developer spoiler');
ok(index.includes('Five boards. Real skills. One way out.'), 'index mystery line');
ok(index.includes('WHAT IS THE XTRIX?'), 'mystery kept');
ok(index.includes('RUN · LEARN · EARN WRITE ACCESS'), 'write access kept');
ok(version.includes("'v320'"), 'version v320');
console.log(`v320-tagline-spoiler ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
