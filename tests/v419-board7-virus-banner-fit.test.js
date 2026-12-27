/* v419 — Board 7 virus banner fit (D.L. report 27 Dec: "virus
   information is cut off — the bottom of screen. There are text
   cut off").
   Root cause measured on v418 (Playwright, real frames):
   (1) drawVirusBanner centered the banner on the FULL canvas
       width while the opaque panel drawer overlays the right
       min(340px,40vw): SE attack text ran to x=576 with the
       visible wall ending at x=400 (176px of text hidden);
       Ultra to x=700 vs 575. Same flaw in the SHE'S OUT banner
       (v417 frame: Luna's line cut at the drawer edge).
   (2) In zoom, the banner's bottom edge sat 14px UNDER the DOM
       zoom action bar at every size (offset 54 forgot the
       banner's own 22px height) — text's lower half covered.
   This suite runs the REAL draw functions in a vm with a
   recording canvas stub (monospace advance 0.6em, the metric
   the headless-Chromium harness verified against) and asserts
   every banner line + box stays inside the visible wall and
   clear of the bottom bar / zoom bar, warning + attack, at
   SE / Ultra / desktop, panel open + closed, wall + zoom. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
let fails = 0;
function ck(name, cond, extra) {
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' | ' + extra : ''));
  if (!cond) fails++;
}
const src = fs.readFileSync(path.join(__dirname, '../js/board7.js'), 'utf8');

/* ---------- pins: the fix + the preserved v417 copy ---------- */
ck('visW helper exists (visible-wall width)', src.includes('function visW(r)'));
ck('virus banner fits against visW', src.includes("var vw=visW(r),maxW=vw-16"));
ck('virus banner bottom-anchored clear of zoom bar', src.includes('state.zoom?46+6:8'));
ck('one-line warning copy preserved whole', src.includes('PURGE READY ('));
ck('one-line attack copy preserved whole', src.includes('VIRUS IN YOUR SYSTEMS — HALF POWER — PURGE ('));
ck('two-line attack form keeps the exact words', src.includes("'VIRUS IN YOUR SYSTEMS — HALF POWER','PURGE ('"));
ck('old full-width centering gone from virus banner', !src.includes("by=r.height-B7_BAR_H-(state.zoom?54:30)"));
ck('beat banner also fits against visW', (src.match(/visW\(r\)/g) || []).length >= 2);
ck('version is v419', fs.readFileSync(path.join(__dirname, '../js/version.js'), 'utf8').includes("'v419'"));

/* ---------- run the real draw functions ---------- */
let panelW = 0;
const panelStub = { get offsetWidth() { return panelW; } };
const docStub = {
  addEventListener() {}, getElementById(id) { return id === 'b7Panel' ? panelStub : null; },
  createElement() { return { style: {}, getContext() { return null; } }; },
  querySelectorAll() { return []; }, body: { classList: { add() {}, remove() {} } }
};
function makeCtx() {
  const calls = { text: [], rects: [] };
  let font = 'bold 12px monospace';
  const ctx = {
    calls,
    set font(f) { font = f; }, get font() { return font; },
    measureText(t) { const fs = parseInt((font.match(/(\d+)px/) || [0, 12])[1], 10); return { width: t.length * fs * 0.6 }; },
    fillText(t, x, y) { const fs = parseInt((font.match(/(\d+)px/) || [0, 12])[1], 10); calls.text.push({ t, x, y, fs, w: t.length * fs * 0.6 }); },
    beginPath() {}, rect(x, y, w, h) { calls.rects.push({ x, y, w, h }); },
    fill() {}, stroke() {}, fillRect() {}, save() {}, restore() {},
    set fillStyle(v) {}, set strokeStyle(v) {}, set lineWidth(v) {}, set textAlign(v) {}, set globalAlpha(v) {}
  };
  return ctx;
}
const hook = ';g.__hook={drawVirusBanner:drawVirusBanner,drawBeatBanner:drawBeatBanner,' +
  'setState:function(s){state=s;},setCtx:function(c){ctx=c;},' +
  'setPanelOpen:function(v){panelOpen=v;}};})(typeof window';
const hooked = src.replace('})(typeof window', hook);
ck('hook injected', hooked !== src);
const sandbox = {
  console, setTimeout, clearTimeout, setInterval, clearInterval,
  document: docStub,
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  matchMedia() { return { matches: false }; },
  addEventListener() {}, devicePixelRatio: 1, innerWidth: 915, innerHeight: 412
};
sandbox.window = sandbox; sandbox.self = sandbox;
vm.createContext(sandbox);
vm.runInContext(hooked, sandbox);
const H = sandbox.__hook;
ck('hook live', !!H && typeof H.drawVirusBanner === 'function');

const BAR = 56, ZOOMBAR_TOP_OFF = 56 + 46; /* zoom bar top = H-102 */
function run(label, W, Hp, pw, stage, zoom) {
  panelW = pw; H.setPanelOpen(pw > 0);
  const ctx = makeCtx(); H.setCtx(ctx);
  H.setState({ virus: { stage, left: 9, next: 0 }, zoom: zoom ? 1 : 0, focus: 0 });
  H.drawVirusBanner({ width: W, height: Hp });
  const visR = pw > 0 ? W - pw : W;
  const box = ctx.calls.rects[ctx.calls.rects.length - 1];
  ck(label + ': banner drawn', !!box && ctx.calls.text.length >= 1);
  if (!box) return;
  const bad = ctx.calls.text.filter(c => c.x - c.w / 2 < -0.5 || c.x + c.w / 2 > visR + 0.5);
  ck(label + ': every text line inside the visible wall', bad.length === 0,
    bad.map(c => c.t.slice(0, 24) + '@' + (c.x + c.w / 2).toFixed(0) + '>' + visR).join(';'));
  ck(label + ': banner box inside the visible wall', box.x >= -0.5 && box.x + box.w <= visR + 0.5,
    'box=[' + box.x.toFixed(0) + ',' + (box.x + box.w).toFixed(0) + '] visR=' + visR);
  const clearBot = zoom ? Hp - ZOOMBAR_TOP_OFF : Hp - BAR;
  ck(label + ': banner bottom clear of ' + (zoom ? 'zoom bar' : 'bottom bar'),
    box.y + box.h <= clearBot + 0.5, 'bot=' + (box.y + box.h).toFixed(0) + ' limit=' + clearBot);
  const lowText = ctx.calls.text.filter(c => c.y + c.fs * 0.25 > clearBot + 0.5);
  ck(label + ': text descenders clear of the bar', lowText.length === 0);
}
run('SE warning wall panel-open', 667, 375, 267, 1, 0);
run('SE attack wall panel-open', 667, 375, 267, 2, 0);
run('SE attack wall panel-closed', 667, 375, 0, 2, 0);
run('SE attack zoom', 667, 375, 0, 2, 1);
run('SE warning zoom panel-open', 667, 375, 267, 1, 1);
run('Ultra warning wall panel-open', 915, 412, 340, 1, 0);
run('Ultra attack wall panel-open', 915, 412, 340, 2, 0);
run('Ultra attack zoom', 915, 412, 0, 2, 1);
run('Desktop attack wall panel-open', 1280, 720, 340, 2, 0);
run('Desktop attack wall panel-closed', 1280, 720, 0, 2, 0);
run('Desktop warning zoom', 1280, 720, 0, 1, 1);

/* ---------- the SHE'S OUT banner: same root cause ---------- */
function runBeat(label, W, Hp, pw) {
  panelW = pw; H.setPanelOpen(pw > 0);
  const ctx = makeCtx(); H.setCtx(ctx);
  H.setState({ beat: { left: 3 }, zoom: 0, focus: 0,
    lastFreed: { name: 'Amara', milestone: true, total: 60, toGo: 10, next: 70,
      reaction: 'My hands are shaking. I made it. Thank you.',
      luna: '60 FREED, Operator. A round number — and it is yours. Amara was the one who crossed the line.' } });
  H.drawBeatBanner({ width: W, height: Hp });
  const visR = pw > 0 ? W - pw : W;
  const box = ctx.calls.rects[ctx.calls.rects.length - 1];
  ck(label + ': beat banner drawn', !!box && ctx.calls.text.length >= 4);
  if (!box) return;
  const bad = ctx.calls.text.filter(c => c.x - c.w / 2 < -0.5 || c.x + c.w / 2 > visR + 0.5);
  ck(label + ': every beat line inside the visible wall', bad.length === 0,
    bad.map(c => c.t.slice(0, 24) + '@' + (c.x + c.w / 2).toFixed(0) + '>' + visR).join(';'));
  ck(label + ': beat box inside the visible wall', box.x + box.w <= visR + 0.5,
    'boxR=' + (box.x + box.w).toFixed(0) + ' visR=' + visR);
  const joined = ctx.calls.text.map(c => c.t).join(' ');
  ck(label + ': no word dropped by wrapping', joined.includes('crossed') && joined.includes('Amara') && joined.includes('shaking'));
}
runBeat('SE beat panel-open', 667, 375, 267);
runBeat('Ultra beat panel-open', 915, 412, 340);
runBeat('Desktop beat panel-closed', 1280, 720, 0);

console.log(fails ? ('\n' + fails + ' FAILURES') : '\nALL PASS');
process.exit(fails ? 1 : 0);
