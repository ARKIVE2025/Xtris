/* v263 Modal HUD layout matched to D.L. example image.
   Layout rules + preserved modal function. Run: node tests/v263-modal-hud.test.js */
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const modal = fs.readFileSync(path.join(root, "js/modal.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; } else { fail++; console.log("FAIL", name); } }

// Compact Operator HUD like the example: portrait cell + integrated waveform strip
ok("operator panel compact width", modal.includes("width:min(47vw,540px)"));
ok("portrait face cell", modal.includes(".m-face{position:relative;flex:0 0 68px"));
ok("waveform strip inside face", modal.includes("m-wavebars") && modal.includes("face.appendChild(wave)"));
ok("no boxed waveform image", !modal.includes("m-waveimg"));
ok("readable white sans text", modal.includes("Segoe UI") && modal.includes("color:#fff"));
ok("no monospace shell", !modal.includes("font-family:monospace"));

// MODAL title is a sleek pill, never a stretched slab
ok("top row does not stretch", modal.includes("align-items:flex-start") && !modal.includes("align-items:stretch;justify-content:space-between;flex-wrap:wrap"));
ok("title pill align-self", modal.includes(".m-title{align-self:flex-start"));
ok("long title shrinks", modal.includes(".m-title.long"));
ok("LOOP/EXIT clear buttons", modal.includes("m-actions") && modal.includes("'LOOP ▸'") && modal.includes("'EXIT'"));

// All five cards fully visible in one landscape row, art fills card
ok("five-column card grid", modal.includes("grid-template-columns:repeat(5,1fr)"));
ok("cards flex to viewport", modal.includes(".m-cards{display:grid") && modal.includes("flex:1 1 auto;min-height:0"));
ok("card art absolute fill", modal.includes(".m-card .m-art{position:absolute;inset:0"));
ok("shell fits viewport no scroll", modal.includes("overflow:hidden") && modal.includes("display:flex;flex-direction:column"));
ok("root opens as flex", modal.includes("root.style.display='flex'"));

// Entry terminal + OPEN MODAL fully on screen
ok("entry column", modal.includes(".m-entry{flex:1 1 auto;min-height:0"));
ok("terminal height capped to viewport", modal.includes("max-height:min(52vh,calc(100dvh - 216px))"));

// Bottom loop + fragments share one compact band
ok("bottom band", modal.includes(".m-bottom{display:flex") && modal.includes("flex:0 0 21vh"));

// Function preserved: options 1-5, dev lock, loop proof, submit pending, sandbox
["NPC FIX", "BOARD LOOK", "FIGHTING MECHANICS", "ANIMATION", "CREATE NEW WORLDS"].forEach(n =>
  ok("option " + n, modal.includes(n)));
ok("option5 dev only", modal.includes("devOnly:true") && modal.includes("DEVELOPER ONLY"));
ok("submit gated on loop", modal.includes("submit.disabled=!state.loopPassed||state.submitted"));
ok("pending local only", modal.includes("xtrix-modal-submissions-v1") && modal.includes("status:'PENDING'"));
ok("sandbox banner", modal.includes("TEST COPY — LIVE GAME UNTOUCHED"));
ok("art lazy on open", modal.includes("js/modal-art.js?v=263") && modal.includes("loadArt"));
ok("locks untouched note", modal.includes("Lock #1/#2"));

// Version markers together
ok("index modal v263", index.includes("js/modal.js?v=263"));
ok("index version v263", index.includes("VERSION v263") && index.includes('id="titleVersion">v263'));
ok("sw cache v263", sw.includes("jack-in-v263"));
ok("no v262 markers", !modal.includes("v262") && !sw.includes("v262"));

console.log(`v263 modal HUD: ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
