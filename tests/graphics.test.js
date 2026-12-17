"use strict";
/* v132 graphics overhaul: visual layer only. Guards that the FX layer
   can never block input, touch game state, or drift from the version. */
const fs = require("fs");
const root = __dirname + "/..";
const css = fs.readFileSync(root + "/css/graphics.css", "utf8");
const fx = fs.readFileSync(root + "/js/graphics-fx.js", "utf8");
const index = fs.readFileSync(root + "/index.html", "utf8");
const sw = fs.readFileSync(root + "/sw.js", "utf8");
let pass = 0, fail = 0;
function t(name, cond) { if (cond) pass++; else { fail++; console.log("FAIL", name); } }

t("graphics css linked last", index.indexOf("css/graphics.css?v=132") > index.indexOf("css/board3.css"));
t("graphics fx script loaded", index.includes("js/graphics-fx.js?v=132"));
t("version v132 in index", index.includes("VERSION v132") && index.includes(">v132<"));
t("sw cache v132", sw.includes("jack-in-v132"));
t("sw precaches graphics", sw.includes("css/graphics.css") && sw.includes("js/graphics-fx.js"));
t("fx canvas cannot block input", /\.xtrix-fx\{[^}]*pointer-events:none/.test(css));
t("lighting overlays cannot block input",
  (css.match(/pointer-events:none/g) || []).length >= 4);
t("every gameplay canvas graded",
  ["#game", ".b3-run", ".b2i-canvas", ".df-canvas"].every(s => css.includes(s)));
t("reduced motion disables fx", css.includes("prefers-reduced-motion") && fx.includes("prefers-reduced-motion"));
t("fx pauses when tab hidden", fx.includes("document.hidden"));
t("fx reads no game state", !/Xtrix(Game|Runner|Board|Capabilities|Save)/.test(fx));
t("fx writes no storage", !/localStorage|sessionStorage/.test(fx));
t("fx adds no input listeners", !/addEventListener\("(click|touch|pointer|key)/.test(fx));
t("no layout size changes in graphics css",
  !/(^|[;{])\s*(width|height|top|left|right|bottom|margin|padding)\s*:/m.test(
    css.replace(/\.xtrix-fx\{[^}]*\}/, "").replace(/::(before|after)\{[^}]*\}/g, "")));
console.log(pass + "/" + (pass + fail) + " graphics");
process.exit(fail ? 1 : 0);
