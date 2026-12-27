/* v270 Modal Luna expert guide */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const m=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
let n=0;const ok=(c,x)=>{assert(c,x);n++;};
ok(idx.includes('VERSION v270')&&idx.includes('js/modal.js?v=270'),'markers v270');
ok(sw.includes('jack-in-v270'),'sw v270');
ok(m.includes('Luna is the Modal expert'),'expert role documented');
ok(m.includes('diagnosis first, fragment advice second'),'expert order');
[1,2,3,4,5].forEach(id=>ok(m.includes('    '+id+':{watch:'),'expert watch option '+id));
['SIZE','PATROL','SCATTER','NO CLONES','BACKDROP','PROPS','LIGHTING','COLOR','TELL','ANSWER','COMBO','ROLE','CYCLE','ARC','TIMING','ANCHOR','SHELL','LAYOUT','OBJECTIVE','EXIT'].forEach(f=>ok(m.includes("'"+f+"':"),'fragment advice '+f));
ok(m.includes("chip.title=fragmentAdvice(f)"),'chip expert tooltip');
ok(m.includes('Luna expert check'),'loop expert check');
ok(m.includes("'STEP '+expertStep()+'/5'"),'status step');
// Run logic in a stub browser
const store={};let done=[];
const sandbox={console,setInterval:()=>0,setTimeout,requestAnimationFrame:()=>0,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
 document:{readyState:'complete',getElementById:()=>null,addEventListener:()=>{},createElement:()=>({style:{},classList:{toggle:()=>{}},appendChild:()=>{},setAttribute:()=>{}}),head:{appendChild:()=>{}},body:{appendChild:()=>{}}}};
sandbox.window=sandbox;sandbox.window.XtrixFreed={isAdmin:()=>true,developerMode:()=>false};
sandbox.window.JackSave={data:()=>({}),boardDone:n=>done.includes(n)};
vm.createContext(sandbox);vm.runInContext(m,sandbox);
const M=sandbox.window.XtrixModal,st=M.state();
ok(M.expertStep()===1&&/Modal expert/.test(M.guideLine())&&/Step 1/.test(M.guideLine()),'step1 open guide');
st.entered=true;st.briefMade=true;ok(M.expertStep()===2&&/expert pick/.test(M.guideLine())&&/1 NPC FIX/.test(M.guideLine()),'step2 recommendation by progress (v413: step 1 is the brief, marked made)');
st.option=M.options[0];ok(M.expertStep()===3&&/Step 3/.test(M.guideLine())&&/SIZE/.test(M.guideLine()),'step3 diagnosis + first fragment');
ok(/Luna expert check/.test(M.expertCheck())&&/Agent pass/.test(M.expertCheck()),'expert check watch');
st.picked={SIZE:true};ok(M.expertStep()===4&&/Step 4/.test(M.guideLine())&&/PATROL/.test(M.guideLine())&&/LOOP/.test(M.guideLine()),'step4 fragment tip + loop');
st.loopPassed=true;ok(M.expertStep()===5&&/SUBMIT FIX/.test(M.guideLine()),'step5 submit');
st.submitted=true;ok(/Step 5 done/.test(M.guideLine())&&/Nothing ships/.test(M.guideLine()),'submitted guide');
ok(/STEP 5\/5/.test(M.statusLine()),'status step 5');
done=[1,2,3,4];st.entered=true;st.option=null;st.picked={};st.loopPassed=false;st.submitted=false;
ok(/3 FIGHTING MECHANICS/.test(M.guideLine()),'recommendation advances with progress');
console.log(`v270 modal luna-expert ${n}/${n}`);
