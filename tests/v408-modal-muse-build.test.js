/* v408 Modal Muse-build (D.L. via Cliff, answers aad155f):
   Phase 1 BUILD BRIEF first (goal/controls/assets/rules/locks/
   test proof) + Luna Lock-check; Phase 2 package-only Muse
   connection (brief out, package back in; no tokens, no code) with
   KINDS board/feature/mechanic added to the EXISTING v1 format;
   Phase 3 proof gate on SUBMIT; Phase 4 generic mechanic preview
   (Bullet Time = one bounded-data example) in the fighting copy;
   Phase 5 Worlds playtested in Modal before submit; Phase 6
   builder credit on the game CREDITS page. Locks win, developers
   only, Admin review the only ship path, approval never auto. */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const m=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8'),
      pk=fs.readFileSync('js/modal-package.js','utf8'),
      cr=fs.readFileSync('js/credits.js','utf8'),
      lib=fs.readFileSync('backend/functions/lib.js','utf8'),
      rag=fs.readFileSync('backend/operator/functions/lib/modal-rag.js','utf8');
let n=0;const ok=(c,x)=>{assert(c,x);n++;};

/* --- pins / static --- */
ok(fs.readFileSync('js/version.js','utf8').includes("'v408'"),'version v408');
ok(idx.includes('js/modal.js?v=408'),'modal query v408');
ok(idx.includes('js/modal-package.js?v=408'),'package query v408');
ok(idx.includes('js/credits.js?v=408'),'credits query v408');
ok(idx.includes('id="creditsBtn"'),'credits button on start screen');
ok(fs.readFileSync('sw.js','utf8').includes("'js/credits.js'"),'credits in SW precache');
ok(pk.includes("var KINDS=['board','feature','mechanic']"),'package kinds in existing format');
ok(pk.includes("SCHEMA='xtrix.modal.board',VERSION=1"),'schema/version unchanged — upgrade, not new schema');
ok(m.includes('BUILD BRIEF — FIRST, BEFORE ANY PACKAGE'),'brief panel first in dev flow');
ok(m.includes('COPY BRIEF FOR YOUR MUSE'),'brief export out');
ok(m.includes('IMPORT PACKAGE JSON (FROM YOUR MUSE)'),'package import back in');
ok(m.includes('NO game keys, NO Admin or backend tokens'),'package-only connection stated in Modal');
ok(m.includes('LOCK CHECK:'),'Luna lock-checks the brief');
ok(m.includes('PROOF — SHOW IT WORKS'),'proof section in dev panel');
ok(m.includes('proof gate'),'proof gate in submitFix');
ok(m.includes('SUBMIT IS SHUT — proof gate'),'submit refuses without proof, Luna explains');
ok(m.includes('playtested=true'),'passed mode-5 loop marks the playtest (Phase 5)');
ok(m.includes('BULLET TIME PREVIEW — WORLD AT '),'bullet-time previews in the fighting copy (Phase 4)');
ok(m.includes('game credits page'),'credit lands on credits page, said in Modal');
ok(cr.includes('FREED BUILDERS — MODAL BUILDS THAT SHIPPED'),'credits page lists shipped builders');
ok(cr.includes("x.status==='shipped'"),'credit only when shipped, not merely approved');
ok(cr.includes('Donyell Ford'),'credits page core credit');
ok(lib.includes('MODAL_KINDS=["board","feature","mechanic"]'),'backend mirrors kinds');
ok(lib.includes('"bullet-time"'),'backend mirrors bullet-time');
ok(lib.includes('proof_required'),'backend proof gate error');
ok(rag.includes('"muse-build"')&&rag.includes('"bullet-time"'),'Ask Luna RAG knows the build system + bullet time');

/* --- package API logic --- */
const sb={console};sb.window=sb;vm.createContext(sb);
vm.runInContext(pk,sb);
const P=sb.window.XtrixModalPackage;
ok(P&&P.KINDS.length===3,'package api exposes kinds');

function boardPkg(){var p=P.sample();p.creator.name='TEST BUILDER';return p;}
let v=P.validate(boardPkg());
ok(v.ok,'board sample (named) still valid: '+v.errors.join(' '));
ok(v.package.kind==='board','default kind is board');
ok(v.package.proof.playtested===false&&v.package.proof.before==='' ,'proof record defaults empty');

/* feature kind rides on its brief — no fragments, no board census */
let f=P.normalize(boardPkg());f.kind='feature';f.fragments=[];f.board.npcs=0;
f.brief={goal:'Add a photo mode to the ship hub for players',controls:'Press P to open, arrows to frame',assets:'none',rules:'Pauses the game, no score change',locks:'none',proof:'Playtest on the ship: open, frame, close'};
v=P.validate(f);ok(v.ok,'feature kind valid on brief alone: '+v.errors.join(' '));
let f2=JSON.parse(JSON.stringify(f));f2.brief.goal='';
v=P.validate(f2);ok(!v.ok&&v.errors.some(e=>/GOAL/.test(e)),'feature without goal refused, names GOAL');

/* mechanic kind needs a mechanic; bullet-time is bounded data */
let mp=P.normalize(boardPkg());mp.kind='mechanic';mp.fragments=[];
mp.brief={goal:'Add bullet time to developer boards',controls:'Hold B to slow the world',assets:'none',rules:'World slows, player stays full speed',locks:'none',proof:'Preview in the fighting copy at 50%'};
v=P.validate(mp);ok(!v.ok&&v.errors.some(e=>/mechanic/i.test(e)),'mechanic kind without a mechanic refused');
mp.mechanics=[P.bulletTime()];v=P.validate(mp);
ok(v.ok,'mechanic kind with bullet-time valid: '+v.errors.join(' '));
let bt=v.package.mechanics.filter(x=>x.id==='bullet-time')[0];
ok(bt&&bt.trigger==='manual'&&bt.slowPct===50&&bt.durationMs===2000&&bt.cooldownMs===6000,'bullet-time defaults bounded');
let raw=JSON.parse(JSON.stringify(mp));raw.mechanics[0].slowPct=999;raw.mechanics[0].durationMs=1;raw.mechanics[0].cooldownMs=999999;
v=P.validate(raw);bt=v.package.mechanics.filter(x=>x.id==='bullet-time')[0];
ok(bt.slowPct===90&&bt.durationMs===500&&bt.cooldownMs===30000,'bullet-time values clamped to bounds');
raw.mechanics[0].trigger='whenever';
v=P.validate(raw);ok(!v.ok&&v.errors.some(e=>/trigger/i.test(e)),'bad bullet-time trigger refused');
raw=JSON.parse(JSON.stringify(mp));raw.mechanics=[{id:'jetpack'}];
v=P.validate(raw);ok(!v.ok&&v.errors.some(e=>/Unknown mechanic/.test(e)),'unknown mechanic still refused');
raw=JSON.parse(JSON.stringify(mp));raw.brief.rules='see https://example.com/x';
v=P.validate(raw);ok(!v.ok,'URLs still refused anywhere, brief included');

/* proof gate logic */
let pp=boardPkg();
ok(P.proofReady(pp)===false,'no proof: not ready');
pp.proof.creatorCompleted=true;
ok(P.proofReady(pp)===false,'loop completion alone is not proof');
pp.proof.playtested=true;
ok(P.proofReady(pp)===true,'completion + playtest is proof');
pp.proof.playtested=false;pp.proof.before='No slow motion anywhere';pp.proof.after='Hold B and the world crawls';
ok(P.proofReady(pp)===true,'completion + before/after notes is proof');

/* brief export: one file out — checklist, rules, template, no keys */
let bt2=P.briefText(mp);
['GOAL','CONTROLS','ASSETS','RULES','LOCKS','TEST PROOF','package-only','no tokens','credits page','bullet-time'].forEach(function(w){
  ok(bt2.toLowerCase().includes(w.toLowerCase()),'brief carries: '+w);});
ok(bt2.includes('"kind": "mechanic"'),'brief template carries the filled package');

/* Luna lock warnings in plain words */
let lw=P.lockWarnings({brief:{goal:'Let players kill the Agent fast',rules:'',locks:'',proof:''},board:{},mechanics:[]});
ok(lw.some(w=>/Agent can never be killed/.test(w)),'agent-kill brief warned in plain words');
lw=P.lockWarnings(mp);
ok(!lw.some(w=>/Agent can never be killed/.test(w)),'clean brief gets no agent warning');

/* --- backend mirror logic --- */
const L=require('../backend/functions/lib.js');
function backPkg(mut){var p=JSON.parse(JSON.stringify(P.validate(boardPkg()).package));if(mut)mut(p);return p;}
let bv=L.validateModalPackage(backPkg());
ok(bv.error==='proof_required'||bv.error==='loop_proof_required','backend: board without proof refused ('+(bv.error||'ok')+')');
bv=L.validateModalPackage(backPkg(p=>{p.proof.creatorCompleted=true;p.proof.playtested=true;}));
ok(!bv.error&&bv.value.kind==='board','backend: board with playtest proof passes');
bv=L.validateModalPackage(backPkg(p=>{p.kind='feature';p.fragments=[];p.board.npcs=0;
  p.brief={goal:'Add a photo mode to the ship hub',controls:'Press P to open',assets:'none',rules:'Pauses the game',locks:'none',proof:'Playtest on the ship'};
  p.proof.creatorCompleted=true;p.proof.before='No photo mode';p.proof.after='Photo mode opens and closes';}));
ok(!bv.error&&bv.value.kind==='feature','backend: feature kind with before/after proof passes: '+(bv.error||''));
bv=L.validateModalPackage(backPkg(p=>{p.kind='mechanic';
  p.brief={goal:'Add bullet time to developer boards',controls:'Hold B',assets:'none',rules:'World slows only',locks:'none',proof:'Fighting copy preview'};
  p.mechanics=[{id:'bullet-time',trigger:'on-hack',slowPct:40,durationMs:1500,cooldownMs:5000}];
  p.proof.creatorCompleted=true;p.proof.playtested=true;}));
ok(!bv.error&&bv.value.mechanics[0].id==='bullet-time','backend: bullet-time mechanic passes with proof');
bv=L.validateModalPackage(backPkg(p=>{p.kind='mechanic';
  p.brief={goal:'Add bullet time to developer boards',controls:'Hold B',assets:'none',rules:'World slows only',locks:'none',proof:'Fighting copy preview'};
  p.mechanics=[];p.proof.creatorCompleted=true;p.proof.playtested=true;}));
ok(bv.error==='mechanic_required','backend: mechanic kind without a mechanic refused');

console.log('v408 modal muse-build: '+n+' checks PASS');
