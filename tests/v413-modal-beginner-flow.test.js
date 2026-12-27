/* v413 Modal beginner-flow pass (D.L., from Luna's naive-user
   playtest on v411 — the tester wanted to improve NPC walking):
   1. BUILD BRIEF is a real form at Step 1 in the flow (plain-words
      fields, prefilled per mode, MAKE MY BRIEF via briefText())
      + a labelled IMPORT PACKAGE control (paste/file) with Luna's
      plain-words verdict.
   2. The expert pick follows the stated GOAL (walking/animation
      → ANIMATION) and never contradicts it.
   3. Per-mode PROOF text (contact/hurt/kneel/getup = FIGHTING;
      Animation = feet planted, clean loop, no skating).
   4. Steps: 1 brief, 2 mode, 3 fragments, 4 loop, 5 submit —
      every counted step visible and doable in order.
   5. Fragment chips arm-to-unload (first tap arms, second
      unloads; first tap on an unloaded chip loads instantly).
   6. No hard-coded stale version in Modal player-facing text —
      the live XTRIX_VERSION is read instead. */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const m=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8'),
      pk=fs.readFileSync('js/modal-package.js','utf8');
let n=0;const ok=(c,x)=>{assert(c,x);n++;};

/* --- pins / static --- */
ok(fs.readFileSync('js/version.js','utf8').includes("'v413'"),'version v413');
ok(idx.includes('js/modal.js?v=413'),'modal query v413');
ok(m.includes('STEP 1 — BUILD BRIEF: SAY WHAT YOU WANT'),'brief form heading in the flow (fix 1)');
ok(m.includes('MAKE MY BRIEF'),'MAKE MY BRIEF action (fix 1)');
ok(m.includes('data-brief-field'),'brief form fields are real inputs (fix 1)');
ok(m.includes('briefText(bp)'),'MAKE MY BRIEF produces the brief via briefText() (fix 1)');
ok(m.includes('IMPORT PACKAGE — THE PACKAGE YOUR MUSE MADE'),'import control labelled in the flow (fix 1)');
ok(m.includes('xtrixModalImportText'),'import paste box (fix 1)');
ok(m.includes('xtrixModalImportFile'),'import file picker (fix 1)');
ok(m.includes('NOT IMPORTED — '),'import refusal is plain words (fix 1)');
ok(m.includes('IMPORTED ✓ — '),'import success is plain words (fix 1)');
ok(m.includes('function importPackageText('),'one import path for paste + file (fix 1)');
ok(m.includes('function goalMode()'),'goal-aware pick exists (fix 2)');
ok(m.includes('for your goal, my expert pick is: '),'MAKE MY BRIEF note names the goal pick too (fix 2)');
ok(m.includes('BRIEF_PREFILL'),'brief prefilled per mode (fix 1)');
ok(m.includes('feet planted with no skating or sliding'),'animation proof text (fix 3)');
ok(m.includes('contact, hurt, kneel and getup all match player scale'),'fighting proof text kept — in fighting (fix 3)');
ok(!m.includes('Cycle copy beside Runner reference. Proof: contact, hurt, kneel'),'animation diag no longer wears the fighting proof (fix 3)');
ok(m.includes('Step 1 of 5 — WRITE YOUR BRIEF'),'step 1 is the brief (fix 4)');
ok(m.includes('function briefReady()'),'brief readiness gates step 2 (fix 4)');
ok(m.includes('TAP AGAIN TO UNLOAD'),'armed chip says so (fix 5)');
ok(m.includes('function toggleFragment('),'chip toggle is one named path (fix 5)');
ok(m.includes("state.picked[f]?'LOADED ✓':'TAP TO LOAD'"),'chip base state text preserved (fix 5)');
ok(m.includes('never drop a loaded piece on a single tap'),'Luna explains the arm (fix 5)');
ok(!m.includes('BUILD system (v408)'),'no hard-coded stale version in Modal text (fix 6)');
ok(m.includes('window.XTRIX_VERSION'),'live version read for player-facing text (fix 6)');
['goalMode:goalMode','briefReady:briefReady','importPackage:importPackageText','toggleFragment:toggleFragment','modeProof:PROOF','flowPanel:flowPanel'].forEach(s=>{
  ok(m.includes(s),'exported: '+s);});

/* --- logic in a stub browser (v402 harness pattern) --- */
const store={};let done=[];
const sandbox={console,setInterval:()=>0,setTimeout,requestAnimationFrame:()=>0,
  localStorage:{getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
  document:{readyState:'complete',getElementById:()=>null,addEventListener:()=>{},createElement:()=>({style:{},classList:{toggle:()=>{}},appendChild:()=>{},setAttribute:()=>{}}),head:{appendChild:()=>{}},body:{appendChild:()=>{}}}};
sandbox.window=sandbox;
sandbox.window.XtrixFreed={isAdmin:()=>true,developerMode:()=>false};
sandbox.window.JackSave={data:()=>({}),boardDone:x=>done.includes(x)};
vm.createContext(sandbox);
vm.runInContext(pk,sandbox);
vm.runInContext(m,sandbox);
const M=sandbox.window.XtrixModal,st=M.state(),P=sandbox.window.XtrixModalPackage;
const opt=id=>M.options.filter(o=>o.id===id)[0];
ok(!!P,'package api loaded for the flow');

/* fix 4: steps start at 1 = the brief, and only advance on work */
st.option=null;st.picked={};st.entered=false;st.loopPassed=false;st.submitted=false;st.guideNote='';
st.brief={goal:'',controls:'',assets:'',rules:'',locks:'',proof:''};st.briefMade=false;
ok(M.expertStep()===1&&/Step 1 of 5/.test(M.guideLine())&&/WRITE YOUR BRIEF/.test(M.guideLine()),'before entry: step 1 is the brief');
st.entered=true;
ok(M.expertStep()===1&&/Step 1 of 5 — WRITE YOUR BRIEF/.test(M.guideLine()),'entered with no brief: still step 1 — never opens at step 2');
ok(/MAKE MY BRIEF/.test(M.guideLine()),'step 1 line names the doable action');

/* fix 2: the playtest goal lands on ANIMATION, never FIGHTING */
st.brief.goal='improve the walking animation of the NPCs';
ok(M.briefReady()===true,'a written goal makes the brief ready');
ok(M.expertStep()===2,'brief written: step 2');
ok(M.goalMode()&&M.goalMode().id===4,'walking goal → ANIMATION');
let line=M.guideLine();
ok(/expert pick is: 4 ANIMATION/.test(line),'Luna names ANIMATION as the expert pick for the walking goal');
ok(!/expert pick is: 3/.test(line),'Luna never picks FIGHTING for a walking goal');
done=[1,2,3,4];
ok(M.recommendedMode(M.progress()).id===4,'goal beats progress: even a finished-game progress pick cannot override the goal');
done=[];
/* goal mapping across the modes */
st.brief.goal='make the crowd stop bunching up';ok(M.goalMode().id===1,'crowd goal → NPC FIX');
st.brief.goal='tune the fighting — parry windows and combo timing';ok(M.goalMode().id===3,'fighting goal → FIGHTING MECHANICS');
st.brief.goal='repaint the vault with warmer light and a new backdrop';ok(M.goalMode().id===2,'look goal → BOARD LOOK');
st.brief.goal='build a new rooftop world with three rooms';ok(M.goalMode().id===5,'world goal → CREATE NEW WORLDS');
st.brief.goal='make the people patrol their routes better';ok(M.goalMode().id===1,'people goal → NPC FIX');
st.brief.goal='something else entirely';ok(M.goalMode()===null,'unmatched goal → no forced pick');
st.brief.goal='';ok(M.goalMode()===null,'no goal → no goal pick');
ok(M.recommendedMode(M.progress()).id===1,'no goal: progress fallback intact');

/* steps continue in order through submit */
st.option=opt(4);ok(M.expertStep()===3,'mode picked: step 3');
st.picked={CYCLE:true};ok(M.expertStep()===4,'a fragment loaded: step 4');
st.loopPassed=true;ok(M.expertStep()===5,'loop passed: step 5');
st.loopPassed=false;st.picked={};

/* fix 3: per-mode proof text, matched to the mode */
[1,2,3,4,5].forEach(id=>ok(typeof M.modeProof[id]==='string'&&M.modeProof[id].length>20,'mode '+id+' has its own proof text'));
ok(/feet planted/.test(M.modeProof[4])&&/no skating or sliding/.test(M.modeProof[4])&&!/kneel/.test(M.modeProof[4]),'animation proof is feet/cycle/no-skating — no fighting text');
ok(/kneel and getup/.test(M.modeProof[3])&&/player scale/.test(M.modeProof[3]),'contact/hurt/kneel/getup scale text lives in FIGHTING');
ok(M.proofText(opt(4))===M.modeProof[4],'proofText reads the mode map');
st.option=opt(4);
ok(/Proof for this mode: feet planted/.test(M.expertCheck())&&!/kneel and getup all match/.test(M.expertCheck()),'expert check reads the ANIMATION proof on the loop floor');
st.option=opt(3);
ok(/kneel and getup all match player scale/.test(M.expertCheck()),'expert check reads the FIGHTING proof for fighting');

/* fix 1 prefill — SUPERSEDED by v414 fix 3 (directed pin update,
   noted in CHANGE_NOTES v414): picking a mode no longer fills
   the brief at all. It sets the mode's starter lines as example
   HINTS; the brief stays exactly what the builder typed. */
st.brief={goal:'',controls:'',assets:'',rules:'',locks:'',proof:''};st.briefHints=null;
M.prefillBrief(opt(4));
ok(st.brief.goal===''&&st.brief.proof===''&&st.briefHints&&/walking animation/.test(st.briefHints.goal)&&/feet planted/.test(st.briefHints.proof),'v414: animation starter is a hint — the brief itself stays blank');
st.brief.goal='my own goal text';st.brief.assets='';
M.prefillBrief(opt(1));
ok(st.brief.goal==='my own goal text','v414: a written line is never overwritten');
ok(st.brief.assets===''&&/people already in the game/.test(st.briefHints.assets),'v414: hints swap to the new mode; blanks stay blank');

/* fix 1: import verdict in plain words, both ways */
st.brief={goal:'',controls:'',assets:'',rules:'',locks:'',proof:''};st.briefMade=false;
let bad=M.importPackage('not json at all');
ok(bad.ok===false&&/NOT IMPORTED/.test(bad.msg)&&/not valid JSON/i.test(bad.msg),'garbage refused in plain words');
let bad2=M.importPackage('{"schema":"nope","version":1}');
ok(bad2.ok===false&&/NOT IMPORTED/.test(bad2.msg),'wrong schema refused in plain words');
let gp=P.sample();gp.creator.name='TEST BUILDER';gp.kind='feature';gp.fragments=[];
gp.brief={goal:'Improve the walking animation of the NPCs in the game',controls:'No new controls',assets:'none',rules:'Feet planted, no sliding',locks:'Lock #3',proof:'Loop beside the Runner'};
let good=M.importPackage(JSON.stringify(gp));
ok(good.ok===true&&/IMPORTED ✓/.test(good.msg),'valid package imported, verdict in plain words');
ok(st.pkg&&st.pkg.kind==='feature','imported package stored');
ok(st.briefMade===true,'import marks the brief made — the brief came home');
ok(st.brief.goal===gp.brief.goal,'brief seeded from the imported package');

/* fix 5: arm-to-unload state machine */
st.option=opt(4);st.picked={CYCLE:true};st.loopPassed=true;st.unloadArm=null;st.submitted=false;
ok(M.toggleFragment('CYCLE')==='armed','first tap on a LOADED chip only arms');
ok(st.picked.CYCLE===true&&st.unloadArm==='CYCLE','armed: still loaded, chip named');
ok(st.loopPassed===true,'arming changes nothing — loop result untouched');
ok(M.toggleFragment('CYCLE')==='unloaded','second tap unloads');
ok(st.picked.CYCLE!==true&&st.unloadArm===null,'unloaded and disarmed');
ok(st.loopPassed===false,'a real unload resets the loop, as before');
ok(M.toggleFragment('CYCLE')==='loaded','first tap on an unloaded chip loads instantly');
ok(st.picked.CYCLE===true,'loaded');
ok(M.toggleFragment('ANCHOR')==='loaded','another unloaded chip loads instantly too');

/* glossary covers the new word */
const gi=M.glossary.filter(x=>x[0]==='Import')[0];
ok(gi&&/bring a finished package/.test(gi[1]),'glossary defines Import in plain words');

/* the brief survives exit (session), like the rest of the work */
st.option=null;st.picked={};st.loopPassed=false;st.submitted=false;st.guideNote='';
st.briefMade=true;st.brief.goal='improve the walking animation of the NPCs';
M.saveSession();
ok(!!store['xtrix-modal-session-v1'],'brief session written');
st.brief={goal:'',controls:'',assets:'',rules:'',locks:'',proof:''};st.briefMade=false;st.entered=false;
ok(M.restoreSession()===true,'brief-only session restores');
ok(st.brief.goal==='improve the walking animation of the NPCs'&&st.briefMade===true&&st.entered===true,'brief restored in full');

console.log('v413 modal beginner-flow: '+n+' checks PASS');
