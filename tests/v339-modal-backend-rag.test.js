const fs=require('fs'),assert=require('assert');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
const L=require('../backend/functions/lib.js');
const pkg={schema:'xtrix.modal.board',version:1,title:'TEST BOARD',
  creator:{name:'Tester'},board:{type:'fight',theme:'vault',length:3000,
  floors:1,objective:'escape',exit:'phone',npcs:0,enforcers:4,agent:true,
  props:['desk'],notes:'Route notes long enough here.'},
  fragments:['SHELL','LAYOUT','OBJECTIVE','EXIT'],
  /* v408 proof gate: submissions also need playtest or
     before/after proof — fixture updated to the v408 shape. */
  proof:{creatorCompleted:true,playtested:true},rights:{original:true}};
ok(L.validateModalPackage(pkg).value.id==='test-board','server validates');
ok(L.validateModalPackage({...pkg,proof:{creatorCompleted:false}}).error==='loop_proof_required','loop proof required');
ok(L.validateModalPackage({...pkg,board:{...pkg.board,notes:'<script>x</script> long enough notes'}}).error==='unsafe_package','html refused');
ok(L.MODAL_STATUSES.includes('needs-changes'),'needs-changes');
ok(L.modalSubmissionView({id:'a',status:'pending',package:pkg},true).creatorName==='Tester','view');
const idx=fs.readFileSync('backend/functions/index.js','utf8');
for(const a of ['submitModalPackage','listModalSubmissions','reviewModalSubmission','xtrixModalSubmissions'])
  ok(idx.includes(a),'backend '+a);
const MR=require('../backend/operator/functions/lib/modal-rag.js');
ok(MR.CHUNKS.length>=10,'rag chunks');
ok(MR.retrieve('agent scatter lock')[0].id==='locks','retrieve locks');
ok(MR.retrieve('package enforcers invalid').some(c=>c.id==='package'),'retrieve package');
const v=MR.validateModalHelp({kind:'modalHelp',question:'Why invalid?',
  state:{mode:'5 CREATE NEW WORLDS',step:4,fragments:['SHELL'],
  validation:['Missing fragment: EXIT.']}});
ok(v.ok,'help validates');
ok(!MR.validateModalHelp({kind:'modalHelp',question:'mail a@b.com'}).ok,'email refused');
const built=MR.modalPrompt(v.value);
ok(built.system.includes('Retrieved knowledge'),'rag prompt');
ok(built.user.includes('Missing fragment'),'state in prompt');
ok(built.chunkIds.length>=1&&built.chunkIds.length<=4,'top chunks');
ok(MR.validateModalReply('Load EXIT, then tap LOOP.')!==null,'reply ok');
ok(MR.validateModalReply('see https://x.com')===null,'url refused');
const op=fs.readFileSync('backend/operator/functions/lib/operator.js','utf8');
ok(op.includes('modalHelp')&&op.includes('modal-rag'),'operator wired');
const modal=fs.readFileSync('js/modal.js','utf8');
ok(modal.includes('ASK LUNA'),'ask ui');
ok(modal.includes("kind:'modalHelp'"),'help call');
ok(modal.includes("backendApi('submitModalPackage'"),'submit backend');
const admin=fs.readFileSync('js/admin.js','utf8');
ok(admin.includes('modalHTML')&&admin.includes('PLAY LOOP'),'admin preview');
ok(admin.includes('needs-changes'),'needs changes');
ok(fs.readFileSync('admin.html','utf8').includes('adminModalList'),'admin section');
ok(fs.readFileSync('js/version.js','utf8').includes("'v339'"),'version');
ok(fs.readFileSync('index.html','utf8').includes('js/modal.js?v=339'),'modal query');
ok(fs.readFileSync('admin.html','utf8').includes('js/admin.js?v=339'),'admin query');
console.log('v339-modal-backend-rag '+n+'/'+n);
