/* v402 Modal teaching pass (D.L. directed after the blind playtest):
   honest loop requirements that can FAIL with Luna explaining why,
   plain-words teaching at every step, session persist/resume,
   two-tap confirms on mode switch + EXIT, submit summary, full
   chip labels, bigger loop floor, developer-only entry labels. */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const m=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8'),
      cap=fs.readFileSync('js/capability-hud.js','utf8');
let n=0;const ok=(c,x)=>{assert(c,x);n++;};

/* --- pins / static --- */
ok(fs.readFileSync('js/version.js','utf8').includes("'v402'"),'version v402');
ok(idx.includes('js/modal.js?v=402'),'modal query v402');
ok(idx.includes('js/capability-hud.js?v=402'),'capability query v402');
ok(idx.includes('OPEN MODAL — DEVELOPER ONLY'),'start list entry labelled developer only');
ok(cap.includes('OPEN MODAL — DEVELOPER ONLY'),'phone OS entry labelled developer only');
ok(m.includes('DEVELOPER TOOL — for Freed developers and admins only'),'entry screen dev label');
ok(m.includes('var REQUIREMENTS='),'per-mode loop requirements exist');
ok(!m.includes('state.loopPassed=picked.length>0'),'old any-fragment pass rule gone');
ok(m.includes('LOOP FAILED — and that is the loop doing its job'),'Luna narrates loop failure');
ok(m.includes('a fragment is one fix piece'),'fragment defined in plain words');
ok(m.includes('TEST COPY — a copy of the live game'),'TEST COPY defined in plain words');
ok(m.includes('CLEAR ')&&m.includes('= BOARDS YOU HAVE FINISHED'),'CLEAR explained in status line');
ok(m.includes('SUBMIT SUMMARY — '),'submit summary rendered');
ok(m.includes('sends this to the review queue'),'summary says what submit sends + to whom');
ok(m.includes("SESSION_KEY='xtrix-modal-session-v1'"),'session persisted');
ok(m.includes('Welcome back — I saved your place'),'resume greeted by Luna');
ok(m.includes('would clear your current work first'),'mode switch consequence narrated');
ok(m.includes('TAP AGAIN TO SWITCH — CLEARS YOUR CURRENT WORK'),'mode card armed label');
ok(m.includes("state.confirmExit?'SURE?':'EXIT'"),'EXIT two-tap confirm');
ok(m.includes('Nothing is submitted by exiting'),'exit consequence narrated');
ok(m.includes('m-chipstate'),'chip load state label');
ok(m.includes("state.picked[f]?'LOADED ✓':'TAP TO LOAD'"),'chip state text');
ok(m.includes('min-height:clamp(150px,34dvh,250px)'),'loop floor enlarged');
ok(m.includes('.m-actions{gap:8px}'),'LOOP spaced from EXIT');
ok(m.includes('loopCheck:loopCheck'),'loopCheck exported');

/* --- logic in a stub browser (v270 harness pattern) --- */
const store={};let done=[1];
const sandbox={console,setInterval:()=>0,setTimeout,requestAnimationFrame:()=>0,
  localStorage:{getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
  document:{readyState:'complete',getElementById:()=>null,addEventListener:()=>{},createElement:()=>({style:{},classList:{toggle:()=>{}},appendChild:()=>{},setAttribute:()=>{}}),head:{appendChild:()=>{}},body:{appendChild:()=>{}}}};
sandbox.window=sandbox;
sandbox.window.XtrixFreed={isAdmin:()=>true,developerMode:()=>false};
sandbox.window.JackSave={data:()=>({}),boardDone:x=>done.includes(x)};
vm.createContext(sandbox);vm.runInContext(m,sandbox);
const M=sandbox.window.XtrixModal,st=M.state();
const opt=id=>M.options.filter(o=>o.id===id)[0];

/* honest loop: fighting needs the TELL+ANSWER pair */
st.option=null;st.picked={};
ok(M.loopCheck().ok===false,'loop fails with no mode');
st.option=opt(3);
let c=M.loopCheck();ok(!c.ok&&c.missing.join()=='TELL,ANSWER','fighting empty fails, names both missing');
st.picked={TELL:true};c=M.loopCheck();ok(!c.ok&&c.missing.join()=='ANSWER','TELL alone fails — the playtest case');
st.picked={COMBO:true};ok(!M.loopCheck().ok,'COMBO alone fails');
st.picked={TELL:true,ANSWER:true};ok(M.loopCheck().ok===true,'TELL+ANSWER passes');
/* NPC FIX: needs SIZE+SCATTER, and NO CLONES is the seeded fault */
st.option=opt(1);st.picked={SIZE:true};
c=M.loopCheck();ok(!c.ok&&c.missing.join()=='SCATTER','npc SIZE alone fails');
st.picked={SIZE:true,SCATTER:true};ok(M.loopCheck().ok,'npc SIZE+SCATTER passes');
st.picked={SIZE:true,SCATTER:true,'NO CLONES':true};
c=M.loopCheck();ok(!c.ok&&c.bad.join()=='NO CLONES','loading the fault fragment fails');
/* BOARD LOOK + ANIMATION equivalents */
st.option=opt(2);st.picked={BACKDROP:true};ok(!M.loopCheck().ok,'look BACKDROP alone fails');
st.picked={BACKDROP:true,LIGHTING:true};ok(M.loopCheck().ok,'look pair passes');
st.option=opt(4);st.picked={CYCLE:true};ok(!M.loopCheck().ok,'anim CYCLE alone fails');
st.picked={CYCLE:true,ANCHOR:true};ok(M.loopCheck().ok,'anim pair passes');
/* requirements are stated up front */
ok(/TELL/.test(M.loopRequirement(opt(3)).text)&&/ANSWER/.test(M.loopRequirement(opt(3)).text),'fighting requirement stated');
ok(/NO CLONES is the fault/.test(M.loopRequirement(opt(1)).text),'npc fault named up front');

/* consistent steps: 1 open, 2 mode, 3 fragments, 4 loop, 5 submit
   (v413 renumber, D.L.: 1 = the brief — see v413 suite. The two
   step pins below were updated for that directed change.) */
st.option=null;st.picked={};st.entered=false;st.loopPassed=false;st.submitted=false;st.guideNote='';
ok(M.expertStep()===1&&/TEST COPY/.test(M.guideLine())&&/Step 1 of 5/.test(M.guideLine()),'step1 open + TEST COPY taught');
st.entered=true;ok(M.expertStep()===1&&/Step 1 of 5/.test(M.guideLine())&&/WRITE YOUR BRIEF/.test(M.guideLine()),'step1 is the brief now (v413)');
st.briefMade=true;ok(M.expertStep()===2&&/Step 2 of 5/.test(M.guideLine()),'step2 pick a mode (brief made)');
st.option=opt(3);ok(M.expertStep()===3&&/a fragment is one fix piece/.test(M.guideLine())&&/loop will check/.test(M.guideLine()),'step3 fragments + requirement taught');
st.picked={TELL:true};ok(M.expertStep()===4&&/Step 4 of 5/.test(M.guideLine())&&/costs nothing/.test(M.guideLine()),'step4 run the loop (one fragment still step 4, not a pass)');
st.picked={TELL:true,ANSWER:true,COMBO:true,ROLE:true};ok(M.expertStep()===4,'step stays 4 with four fragments — steps are stages, not counts');
st.loopPassed=true;ok(M.expertStep()===5&&/summary below the cards/.test(M.guideLine())&&/review queue/.test(M.guideLine()),'step5 submit + summary + destination taught');
st.submitted=true;ok(/Step 5 of 5/.test(M.guideLine())&&/review queue/.test(M.guideLine()),'submitted line names the queue');
ok(/TEST COPY = A COPY OF THE LIVE GAME/.test(M.statusLine()),'status teaches TEST COPY');
ok(/CLEAR 1 = BOARDS YOU HAVE FINISHED/.test(M.statusLine()),'status teaches CLEAR');

/* session persist + resume */
st.submitted=false;st.loopPassed=true;st.option=opt(3);st.picked={TELL:true,ANSWER:true};
M.saveSession();
ok(!!store['xtrix-modal-session-v1'],'session written');
const saved=JSON.parse(store['xtrix-modal-session-v1']);
ok(saved.option===3&&saved.picked.TELL&&saved.loopPassed===true,'session holds mode/fragments/loop result');
st.option=null;st.picked={};st.loopPassed=false;st.guideNote='';
ok(M.restoreSession()===true,'restore finds the session');
ok(st.option&&st.option.id===3&&st.picked.TELL&&st.picked.ANSWER&&st.loopPassed===true,'session restored in full');
ok(/Welcome back/.test(M.guideLine())&&/nothing was lost/.test(M.guideLine()),'Luna announces the resume');
st.submitted=true;M.saveSession();
ok(!store['xtrix-modal-session-v1'],'submitted session cleared — no stale resume');

/* --- v402 plain-words layer (D.L.): no unexplained jargon --- */
ok(m.includes('WORDS — WHAT THE WORDS MEAN'),'WORDS panel toggle exists');
ok(m.includes('FIX PIECES (FRAGMENTS)'),'fragment tray is plain-first');
ok(m.includes('TEST RUN (LOOP) FLOOR'),'loop floor is plain-first');
ok(m.includes('the list a reviewer checks in the Admin console'),'review queue explained in summary');
ok(m.includes('people who build the game'),'developer defined at step 1');
ok(m.includes('NPC means a person in the game who is not you'),'NPC defined first-use');
ok(m.includes('ANCHOR means where a character stands'),'anchor defined first-use');
ok(m.includes('ARC means the path a move travels'),'arc defined first-use');
ok(m.includes('a new board wrapped up as data'),'package defined plainly');
['NPC','Runner','Loop','Fragment','Test copy','Modal','Anchor','Arc','Model','Developer','Review queue','Submit','Mode','Clear','Package','Agent'].forEach(t=>{
  const g=M.glossary.filter(x=>x[0]===t)[0];
  ok(g&&g[1].length>10,'glossary defines '+t);
});
ok(/person in the game/.test(M.glossary.filter(x=>x[0]==='NPC')[0][1]),'glossary NPC is plain');
ok(/3D figure/.test(M.glossary.filter(x=>x[0]==='Model')[0][1]),'glossary Model is plain');
ok(/test run/.test(M.glossary.filter(x=>x[0]==='Loop')[0][1]),'glossary Loop is plain');
M.options.forEach(o=>{ok(!!M.modePlain[o.id],'mode '+o.id+' has a plain name');o.frags.forEach(f=>ok(!!M.fragPlain[f],'fragment '+f+' has a plain name'));});
ok(M.modePlain[1]==='Fix the people in the game','NPC FIX plain name');
ok(M.fragPlain['ARC']==='the path a move travels','ARC plain name');
ok(M.fragPlain['ANCHOR']==='where the feet stand','ANCHOR plain name');
/* Luna's live lines carry the plain companion the first time a term lands */
st.option=null;st.picked={};st.entered=false;st.loopPassed=false;st.submitted=false;st.guideNote='';
ok(/developers — people who build the game/.test(M.guideLine()),'step1 line defines developer');
st.entered=true;st.option=opt(1);
ok(/NPC means a person in the game/.test(M.guideLine())&&/Runner is your character/.test(M.guideLine()),'step3 NPC line defines NPC + Runner');
st.option=opt(4);st.picked={};
ok(/ANCHOR means where a character stands/.test(M.guideLine()),'step3 animation line defines anchor');
st.option=opt(3);st.picked={TELL:true};
ok(/loop \(a test run/.test(M.guideLine()),'step4 line defines loop as test run');

console.log('v402-modal-teaching '+n+'/'+n+' PASS');
