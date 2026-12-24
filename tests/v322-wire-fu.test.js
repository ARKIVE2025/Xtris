"use strict";
/* v322 Wire Fu Option A: rig removed, 1.5s hang, select
   target, charge damage, recharge cooldown + visible meter.
   Static assertions over the shipped text. */
const fs=require("fs"),assert=require("assert");
const df=fs.readFileSync("js/dev-fight.js","utf8");
const ver=fs.readFileSync("js/version.js","utf8");
const main=fs.readFileSync("js/main.js","utf8");
const dev=fs.readFileSync("js/devtools.js","utf8");
const doc=fs.readFileSync("docs/XTRIX_WIRE_FU.md","utf8");
let n=0;function ok(c,m){assert(c,m);n++;console.log("ok",n,m);}
ok(ver.includes("g.XTRIX_VERSION='v322';"),"version v322 single source");
ok(main.includes("'js/dev-fight.js?v=322'")&&
   dev.includes("'js/dev-fight.js?v=322'"),"dev-fight queries v322");
ok(!df.includes("drawAnchor"),"no anchor rig drawn");
ok(!df.includes("wireAnchorX"),"no anchor state");
ok(!/twin (harness )?wires/.test(df),"no twin wires");
ok(df.includes("hang:1.5"),"hang 1.5s");
ok(df.includes("cost:100"),"full-meter gate");
ok(df.includes("regen:100/6"),"~6s recharge");
ok(df.includes("baseDmg:18")&&df.includes("fullDmg:28"),
  "charge 18 to 28");
ok(df.includes("knockdownAt:1.2"),"knockdown from 1.2s");
ok(df.includes("antiAirAt:1.0")&&df.includes("antiAirHitAt:1.38"),
  "anti-air tell/hit");
ok(df.includes("enemySlow:.6"),"enemies 60% in hang");
ok(df.includes("function wireCandidates"),"candidates");
ok(df.includes("function cycleWireTarget"),"cycle select");
ok(df.includes("function selectWireTarget"),"tap select");
ok(df.includes("name==='wireSelect'"),"wireSelect action");
ok(df.includes("cycleWireTarget(S,1)")&&
   df.includes("cycleWireTarget(S,-1)"),"stick cycles both ways");
ok(df.includes("WIRE FU READY")&&df.includes("RECHARGE "),
  "visible meter label");
ok(df.includes("wireRechargeLeft(p).toFixed(1)"),
  "button countdown");
ok(df.includes("TARGET \\u25b8 "), "hang button shows target+dmg");
ok(df.includes("p.wireStamina=0"),"use empties meter");
ok(df.includes("!p.wireFu&&p.mode!=='air'&&p.z<=0"),
  "recharge grounded only");
ok(df.includes("wireMiss"),"missed dive landing lag");
ok(df.includes("Math.min(32,ch.dmg"),"counter cap 32");
ok(df.includes("WIRE FU IS ARENA TEST ONLY"),
  "Boards 4/5 still refuse");
ok(doc.includes("Option A")&&doc.includes("~6s"),
  "doc updated");
console.log("v322-wire-fu "+n+"/"+n);
