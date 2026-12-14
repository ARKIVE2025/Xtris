/* Board 2 Groq mission wording: wording only, answers in code,
   Capability scripted, fallback never repeats recent wording. */
"use strict";
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const Live=require('../js/board2-live');
const B2=require('../js/board2');
const Back=require('../backend/operator/functions/lib/board2-questions');
let n=0,f=0;const T=(m,c)=>{n++;if(!c){f++;console.log('FAIL',m)}};
function store(){const d={};return {getItem:k=>d[k]||null,setItem:(k,v)=>{d[k]=v;},d};}
const noFetch=async()=>{throw new Error('offline');};

(async()=>{
  /* client/backend id parity: 16 graded, no Capability, no color/action */
  const clientIds=Object.values(Live.IDS).flatMap(o=>Object.values(o)).sort();
  const backIds=Object.values(Back.PROGRAMS).flat().map(s=>s.id).sort();
  T('16 ids, client = backend',clientIds.length===16&&clientIds.join()===backIds.join());
  T('Capability absent',!Live.IDS.build&&Live.begin('build')===null);
  T('color and action absent',!Live.IDS.code[4]&&!Live.IDS.code[6]);
  T('every step has scripted alternates',clientIds.every(id=>(Live.ALTERNATES[id]||[]).length>=2));

  /* offline: playable, mission wording, no exact recent repeat */
  const st=store(),seen=[];
  for(let run=0;run<3;run++){
    const s=Live.begin('terminal',{fresh:true,storage:st,fetch:noFetch,
      endpoint:'https://example.invalid/op',random:()=>0});
    await s.promise;
    seen.push(Live.question(s,0,B2.level('terminal').steps[0].q));
  }
  T('offline fallback works',seen.every(q=>typeof q==='string'&&q.endsWith('?')));
  T('no exact repeat across runs',new Set(seen).size===3);
  T('hashes only stored',!Object.values(st.d).join('').includes('corridor'));

  /* live reply: accepted for unshown steps, typed payload only */
  let payload=null;
  const s2=Live.begin('files',{fresh:true,storage:store(),
    endpoint:'https://example.invalid/op',random:()=>0.5,
    fetch:async(url,opts)=>{payload=JSON.parse(opts.body);
      return {ok:true,json:async()=>({questions:{
        'files-1':'The manifest is hidden in this archive and the signal is fading. Which door do you open?',
        'files-2':'<b>bad code</b> manifest?',
        'nope':'Unknown step should never pass here?'}})};}});
  await s2.promise;
  T('payload is kind/program/nonce only',
    Object.keys(payload).sort().join()==='kind,nonce,program'&&payload.program==='files');
  T('live mission wording used',Live.question(s2,0,'original?').includes('signal is fading'));
  T('bad live wording falls back',!Live.question(s2,1,B2.level('files').steps[1].q).includes('<b>'));
  T('shown step never swaps',Live.question(s2,0,'other?').includes('signal is fading'));

  /* choices: shuffled once, stable, answers and sequence intact */
  const s3=Live.begin('terminal',{fresh:true,storage:store(),fetch:noFetch,
    endpoint:'https://example.invalid/op',random:(()=>{let i=0;return ()=>[0.9,0.1,0.7,0.3][i++%4];})()});
  const step=B2.level('terminal').steps[5];
  const a=Live.options(s3,5,step),b=Live.options(s3,5,step);
  T('shuffle stable through rerenders',a.join('|')===b.join('|'));
  T('same choices, nothing invented',a.slice().sort().join()===step.options.slice().sort().join());
  T('sequence answer unchanged',B2.validate('terminal',5,step.sequence).ok);
  const color=B2.level('code').steps[4];
  const s4=Live.begin('code',{fresh:true,storage:store(),fetch:noFetch,endpoint:'https://example.invalid/op'});
  T('color choices untouched',Live.options(s4,4,color).join()===color.options.join());

  /* wiring: never waits, Chair lock and save untouched */
  const js=fs.readFileSync(path.join(R,'js/board2.js'),'utf8');
  T('started at program start',js.includes('XtrixBoard2Live.begin(id)'));
  T('prefetch chosen lesson',js.includes('XtrixBoard2Live.prefetch(v.choice)'));
  T('one-lesson lock kept',js.includes('LOCKED THIS VISIT')&&js.includes('ALWAYS OPEN'));
  T('teach/hint/validate still code-owned',js.includes('st.teach')&&js.includes('validate(session.id'));
  console.log('board2-live '+(n-f)+'/'+n);process.exit(f?1:0);
})();
