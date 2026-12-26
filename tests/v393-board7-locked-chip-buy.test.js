/* v393 Board 7: the locked monitor's OPEN chip was a dead tap.
   It now runs the SAME buy path as the panel BUY HELP button
   (buyNextMonitor -> buyMonitor): shown cost == charged cost,
   one tap = one attempt, exact refusal when unaffordable.
   Real headless UI clicks verified separately (Playwright):
   VAULT chip at 5,000 -> monitors 3, data 3,800, exact success
   message; second tap picks, no double charge; VAULT chip at
   100 -> exact refusal, nothing charged; panel OPEN HOTEL at
   4,400 -> data 4,250. */
const fs=require('fs');
const path=require('path');
const P=require('../js/board7.js');
const src=fs.readFileSync(path.join(__dirname,'../js/board7.js'),'utf8');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}
function freshSim(){const s=P.sanitize(null);P.ensureSwitch(s);return s;}

/* chip rect replicates the drawn chip geometry */
ck('lockedChipRect mirrors chip draw position',
  /function lockedChipRect\(i\)\{var q=rectPx\(MON_RECT\[i\]\)/.test(src)&&
  src.includes("return[q[0]+6,q[1]+q[3]/2-10,w,20];}"));
ck('chip hit test pads by HIT_PAD (v389 tap padding)',
  /function lockedChipHit\(px,py,i\)\{var r=lockedChipRect\(i\);[\s\S]{0,140}HIT_PAD/.test(src));

/* one shared buy path */
ck('buyNextMonitor is the shared path (buyMonitor inside)',
  /function buyNextMonitor\(fromChip\)\{[\s\S]{0,400}buyMonitor\(state\)/.test(src));
ck('panel button calls buyNextMonitor',
  src.includes("mb.onclick=function(){buyNextMonitor(false);};"));
ck('canvas tap on next locked chip calls buyNextMonitor(true)',
  /lockedChipHit\(px,py,state\.monitors\)\)\{\s*buyNextMonitor\(true\);return;\}/.test(src));
ck('chip check only for the NEXT locked monitor (no out-of-order buys)',
  src.includes('state.monitors<6&&lockedChipHit(px,py,state.monitors)'));
ck('success pop + exact cost in shared path',
  src.includes("text:'OPEN: '+nm+' −'+fmt(mc)+' DATA'")&&
  src.includes("'New screen open: '+nm+'. It cost exactly '+fmtExact(mc)+' DATA."));
ck('chip refusal pop states exact need',
  src.includes("text:'NEED '+fmtExact(mc)+' DATA'"));
ck('refusal names item, exact cost, exact balance',
  src.includes("'Not enough DATA: OPEN '+nm+' costs exactly '+fmtExact(mc)+' DATA. Your balance is '+fmtExact(state.data)+' DATA.'"));

/* buyMonitor semantics the chip inherits: exact single charge */
{const s=freshSim();s.data=5000;s.monitors=2;
 ck('VAULT price single source 1200',P.monitorPrice(s)===1200);
 ck('one buy succeeds',P.buyMonitor(s)===true&&s.monitors===3&&s.data===3800);
 const s2=freshSim();s2.data=100;s2.monitors=2;
 ck('unaffordable buy charges nothing',P.buyMonitor(s2)===false&&s2.data===100&&s2.monitors===2);}

/* locked tap elsewhere still picks/explains (unchanged branch kept) */
ck('non-chip locked tap still explains + points at exact cost',
  src.includes("'Locked screen. OPEN '+MONITORS[i].name+' costs exactly '"));

console.log(fails?('FAILURES: '+fails):'ALL PASS');
process.exit(fails?1:0);
