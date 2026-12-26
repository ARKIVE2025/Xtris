/* v407 addendum — the Board 7 Luna feed asset is the REBUILT cut.
   D.L. approved the rebuilt PG operator loop (conduit-fixed cables, no
   cloth/streak, endless-scroll monitors) and directed it replace the
   earlier frozen/PG cuts as the served asset. This test pins the shipped
   base64 to that exact encode: 640x360, 24fps, 10.04s, silent, produced
   from luna-board7-operator-loop-pg-rebuilt.mp4 (1280x720 source).
   If the asset is ever re-encoded on purpose, update the two pins below
   from the new encode's ffprobe/sha256 — never loosen them to fit. */
const fs = require('fs');
const crypto = require('crypto');
let fails = 0;
function assert(c, m) { if (!c) { console.error('FAIL:', m); fails++; } }

const EXPECT_BYTES = 130339;
const EXPECT_SHA256 = '7ceed08b57555c8a815c738c0ff8b256345d105c92e27e5bf3ca157d5c5b16f6';
const OLD_CUT_BYTES = 165250; /* the superseded v405/v406 feed encode */

const raw = fs.readFileSync('assets/board7-luna-feed.mp4.b64', 'utf8');
const mp4 = Buffer.from(raw, 'base64');

assert(mp4.slice(4, 8).toString() === 'ftyp', 'feed asset is a real MP4');
assert(mp4.length === EXPECT_BYTES,
  'feed asset is the rebuilt encode (' + mp4.length + ' bytes, expected ' + EXPECT_BYTES + ')');
assert(mp4.length !== OLD_CUT_BYTES, 'the old cut is NOT the served asset');
const sha = crypto.createHash('sha256').update(mp4).digest('hex');
assert(sha === EXPECT_SHA256, 'feed asset sha256 matches the rebuilt 640x360 encode');

/* mvhd duration: ~10.04s loop */
const mv = mp4.indexOf('mvhd');
assert(mv > 0, 'mvhd present');
const timescale = mp4.readUInt32BE(mv + 16);
const durationUnits = mp4.readUInt32BE(mv + 20);
const seconds = durationUnits / timescale;
assert(seconds > 9.9 && seconds < 10.2, 'feed loop duration ~10.04s (got ' + seconds.toFixed(2) + ')');

/* tkhd dimensions: 640x360 */
const tk = mp4.indexOf('tkhd');
assert(tk > 0, 'tkhd present');
const tkSize = mp4.readUInt32BE(tk - 4);
const w = mp4.readUInt32BE(tk - 4 + tkSize - 8) >> 16;
const h = mp4.readUInt32BE(tk - 4 + tkSize - 4) >> 16;
assert(w === 640 && h === 360, 'feed encode is 640x360 (got ' + w + 'x' + h + ')');

/* no audio track in the shipped encode (silent feed) */
assert(mp4.indexOf('soun') === -1 && mp4.indexOf('mp4a') === -1, 'feed encode is silent (no audio track)');

if (fails) { console.error(fails + ' FAIL'); process.exit(1); }
console.log('v407 luna-feed-rebuilt PASS');
