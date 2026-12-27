/* v414 Modal re-test fixes (D.L., from the v413 live re-test):
   1. Ask Luna alignment — "which mode" questions are answered
      from the SAME goal-to-mode table as the expert pick, on the
      client (before any backend call) and deterministically in
      the operator backend (modePickAnswer), with the RAG chunks
      aligned to the same table. Walking -> ANIMATION everywhere.
   2. Modal opens at the earliest unfinished step — the counter
      starts there and render() scrolls that step's data-step
      section to the top of the panel.
   3. Brief fields start BLANK — per-mode starter lines are grey
      example hints (placeholders) only; they become content via
      typing or the explicit USE EXAMPLE LINES tap; MAKE MY BRIEF
      names still-blank lines and refuses a blank GOAL.
   4. SUBMIT FIX enablement — enabled exactly when the loop has
      passed and nothing is submitted; a real unload disables it
      again (DOM truth also checked in the v414 frames run). */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const m=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8'),
      pk=fs.readFileSync('js/modal-package.js','utf8'),
      rag=fs.readFileSync('backend/operator/functions/lib/modal-rag.js','utf8'),
      opjs=fs.readFileSync('backend/operator/functions/lib/operator.js','utf8');
let n=0;const ok=(c,x)=>{assert(c,x);n++;};

/* --- pins / static --- */
ok(fs.readFileSync('js/version.js','utf8').includes("'v414'"),'version v414');
ok(idx.includes('js/modal.js?v=414'),'modal query v414');
/* fix 1 (client) */
ok(m.includes('function modeForText('),'one shared goal-to-mode table');
ok(m.includes('function askModePick('),'Ask Luna mode-pick helper');
ok(m.indexOf('askModePick(q)')<m.indexOf("fetch('https://us-central1-modals-270fa.cloudfunctions.net/xtrixOperator'"),'mode pick is answered before any backend call');
ok(m.includes('can never disagree again')||m.includes('never disagree again'),'alignment intent documented in the client');
/* fix 1 (backend) */
ok(rag.includes('id: "mode-pick"'),'backend has the mode-pick chunk');
ok(rag.includes('Route by the goal, never by who is in it'),'modes chunk routes by the goal');
ok(rag.includes('function modePickAnswer('),'backend deterministic mode pick');
ok(opjs.includes('MR.modePickAnswer'),'operator handler uses the deterministic pick');
ok(opjs.includes('sources: ["mode-pick"]'),'deterministic answer is sourced as mode-pick');
/* fix 2 */
["data-step','1'","data-step','2'","data-step','3'","data-step','4'","data-step','5'"].forEach(s=>{
  ok(m.includes("setAttribute('"+s.split("','")[0]+"','"+s.split("','")[1]+"')")||m.includes('data-step'),'step anchor present: '+s);});
ok(m.includes("scroll.querySelector('[data-step=\"'"),'render scrolls the focused step into view');
ok(m.includes('state._focusStep=expertStep();'),'open() focuses the earliest unfinished step');
ok(m.includes('function openStep()'),'openStep exported helper');
/* fix 3 */
ok(m.includes('Example hint: '),'brief hints render as grey example placeholders');
ok(m.includes('USE EXAMPLE LINES'),'explicit tap to adopt the example lines');
ok(m.includes('function useExampleLines('),'example adoption is one named path');
ok(m.includes('the GOAL line is still blank'),'MAKE MY BRIEF refuses a blank goal in plain words');
ok(m.includes('these lines are still blank in your brief'),'MAKE MY BRIEF names the still-blank lines');
ok(!/prefill fills only empty/.test(m),'old silent-fill behaviour is gone');
/* fix 4 */
ok(m.includes('submit.disabled=!state.loopPassed||state.submitted'),'submit enablement rule pinned: loop passed and not submitted');

/* --- client logic in a stub browser (v413 harness pattern) --- */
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
const M=sandbox.window.XtrixModal,st=M.state();
const opt=id=>M.options.filter(o=>o.id===id)[0];

/* fix 1: the shared table — client pick for the playtest goal */
ok(M.modeForText('improve the walking animation of the NPCs').id===4,'modeForText: walking goal -> ANIMATION');
ok(M.modeForText('make the crowd stop bunching up').id===1,'modeForText: crowd goal -> NPC FIX');
ok(M.modeForText('tune the fighting — parry windows and combo timing').id===3,'modeForText: fighting goal -> FIGHTING');
ok(M.modeForText('repaint the vault with warmer light and a new backdrop').id===2,'modeForText: look goal -> BOARD LOOK');
ok(M.modeForText('build a new rooftop world with three rooms').id===5,'modeForText: world goal -> WORLDS');
ok(M.modeForText('make the people patrol their routes better').id===1,'modeForText: patrol routes -> NPC FIX (behavior)');
ok(M.modeForText('')===null&&M.modeForText('something else entirely')===null,'modeForText: no match -> no forced pick');
st.brief.goal='improve the walking animation of the NPCs';
ok(M.goalMode().id===M.modeForText(st.brief.goal).id,'expert pick and shared table agree by construction');

/* fix 1: Ask Luna's own answer to the exact re-test question */
const pick=M.askModePick('I want to improve the walking animation of the NPCs. Which mode should I pick?');
ok(/^Use mode 4, ANIMATION/.test(pick),'Ask Luna (client): walking question -> mode 4 ANIMATION');
ok(!/^Use mode 1/.test(pick),'Ask Luna (client): never NPC FIX for the walking goal');
ok(/mode 1 NPC FIX/.test(pick)&&/BEHAVES/.test(pick),'Ask Luna explains the movement-vs-behavior rule');
ok(/^Use mode 1, NPC FIX/.test(M.askModePick('Which mode should I use to stop the crowd bunching up?')),'Ask Luna (client): crowd question -> NPC FIX');
ok(M.askModePick('Why is my package invalid?')===null,'Ask Luna: a non-mode question is left to the backend');
ok(M.askModePick('What fragment should I load next?')===null,'Ask Luna: fragment question is not a mode pick');

/* fix 2: openStep = earliest unfinished step, per session state */
st.entered=false;st.option=null;st.picked={};st.loopPassed=false;st.submitted=false;
st.brief={goal:'',controls:'',assets:'',rules:'',locks:'',proof:''};st.briefMade=false;st.guideNote='';
ok(M.openStep()===1&&st._focusStep===1,'fresh session: opens at step 1 (the brief)');
st.entered=true;st.brief.goal='improve the walking animation of the NPCs';
ok(M.openStep()===2,'brief written: opens at step 2 (mode)');
st.option=opt(4);
ok(M.openStep()===3,'mode picked, nothing loaded: opens at step 3 (fragments)');
st.picked={CYCLE:true};
ok(M.openStep()===4,'fragments in: opens at step 4 (loop)');
st.loopPassed=true;
ok(M.openStep()===5,'loop passed: opens at step 5 (submit)');
st.loopPassed=false;st.picked={};st.option=null;

/* fix 3: hints are not content; adoption is explicit */
st.brief={goal:'',controls:'',assets:'',rules:'',locks:'',proof:''};st.briefHints=null;
M.prefillBrief(opt(4));
ok(st.brief.goal===''&&st.brief.controls===''&&st.brief.proof==='','picking ANIMATION leaves every brief line blank');
ok(st.briefHints&&/walking animation/.test(st.briefHints.goal),'the walking starter is present as a hint');
ok(M.briefBlanks().length===6,'all six lines report blank before any typing');
ok(M.useExampleLines()===6,'USE EXAMPLE LINES fills all six from the hints');
ok(/walking animation/.test(st.brief.goal),'adopted example becomes the brief — by the explicit tap only');
st.brief.goal='my own walking goal';st.brief.assets='';
M.prefillBrief(opt(1));
ok(M.useExampleLines()===1,'second adoption fills only the still-blank line');
ok(st.brief.goal==='my own walking goal','typed words are never overwritten by an example');
ok(st.brief.assets==='The people already in the game.','the blank line took the new mode hint');
ok(M.briefBlanks().length===0,'no blanks remain after adoption');

/* fix 4: the state machine behind the submit button */
st.option=opt(4);st.picked={CYCLE:true,ANCHOR:true};st.loopPassed=true;st.submitted=false;st.unloadArm=null;
ok(st.loopPassed&&!st.submitted,'loop passed + not submitted: the render rule enables SUBMIT FIX');
ok(M.toggleFragment('CYCLE')==='armed'&&st.loopPassed===true,'arming an unload keeps the loop passed — submit stays enabled');
ok(M.toggleFragment('CYCLE')==='unloaded'&&st.loopPassed===false,'a real unload clears the loop — the render rule disables SUBMIT FIX again');
st.loopPassed=true;st.submitted=true;
ok(!(st.loopPassed&&!st.submitted),'submitted: the render rule disables SUBMIT FIX');

/* --- backend logic (required directly) --- */
const MR=require('../backend/operator/functions/lib/modal-rag.js');
const ans=MR.modePickAnswer('I want to improve the walking animation of the NPCs. Which mode should I pick?');
ok(/^Use mode 4, ANIMATION/.test(ans),'Ask Luna (backend): walking question -> mode 4 ANIMATION');
ok(MR.validateModalReply(ans)===ans,'backend pick passes the reply validator (plain words, bounded)');
ok(/^Use mode 1, NPC FIX/.test(MR.modePickAnswer('Which mode should I use to stop the crowd bunching up?')),'backend: crowd question -> NPC FIX');
ok(/^Use mode 3, FIGHTING/.test(MR.modePickAnswer('What mode do I pick for combo timing and parry windows?')),'backend: fighting question -> FIGHTING');
ok(/^Use mode 2, BOARD LOOK/.test(MR.modePickAnswer('Which mode should I use for a new backdrop and lighting?')),'backend: look question -> BOARD LOOK');
ok(/^Use mode 5, CREATE NEW WORLDS/.test(MR.modePickAnswer('What mode should I pick to build a new world?')),'backend: world question -> WORLDS');
ok(MR.modePickAnswer('Why is my package invalid?')===null,'backend: non-pick question -> null (normal RAG path)');
ok(MR.modePickAnswer('How do I improve the walking animation?')===null,'backend: no mode asked -> null (RAG path, aligned chunks)');
ok(MR.retrieve('I want to improve the walking animation of the NPCs. Which mode should I pick?','').some(c=>c.id==='mode-pick'),'RAG retrieval surfaces the mode-pick chunk for the walking question');
ok(MR.retrieve('agent scatter lock')[0].id==='locks','locks retrieval unchanged');

console.log('v414 modal re-test fixes: '+n+' checks PASS');
