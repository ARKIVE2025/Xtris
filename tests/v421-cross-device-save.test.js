/* v421 cross-device cloud save (D.L. Dec 27: "ensure when a
   person is jacked in, they can play from cross device").
   1. Backend: getCloudSave/syncCloudSave behind the auth gate,
      own-uid doc only; lib sanitize strips identity, caps size;
      lib merge = union/recency/first-claim rules.
   2. Client: js/cloudsave.js pure build/clean/merge/apply agree
      with the server merge on identical inputs.
   3. Two-device scenario: device A clears Board 1 + frees 3,
      device B (stale) clears Board 3 — merged keeps BOTH clears
      (core mergeSave, client + server) and the max totals +
      unioned device-local state (cloud merge).
   4. Capabilities either/or is never union-granted: first claim
      wins per board slot; a dependent Board 3 claim on the losing
      choice is dropped. claimedAt stamps land in capabilities.js.
   5. Fresh-device restore from the account copy; guest path
      inert; offline shows WILL SYNC and recovers to SAVED. */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const idx=fs.readFileSync('index.html','utf8'),
      sw=fs.readFileSync('sw.js','utf8'),
      cs=fs.readFileSync('js/cloudsave.js','utf8'),
      cap=fs.readFileSync('js/capabilities.js','utf8'),
      fr=fs.readFileSync('js/freed.js','utf8'),
      lib=fs.readFileSync('backend/functions/lib.js','utf8'),
      bidx=fs.readFileSync('backend/functions/index.js','utf8');
let n=0;const ok=(c,x)=>{assert(c,x);n++;};

/* --- pins / static --- */
ok(fs.readFileSync('js/version.js','utf8').includes("'v421'"),'version v421');
ok(idx.includes('js/cloudsave.js?v=421'),'cloudsave.js loaded v421');
ok(idx.includes('js/capabilities.js?v=421'),'capabilities query v421');
ok(idx.includes('js/freed.js?v=421'),'freed query v421');
ok(idx.indexOf('js/freed.js')<idx.indexOf('js/cloudsave.js'),'cloudsave loads after freed');
ok(sw.includes("'js/cloudsave.js'"),'cloudsave in SW precache');
ok(fs.existsSync('docs/CLOUD_SAVE.md'),'docs/CLOUD_SAVE.md exists');
ok(fs.readFileSync('docs/CLOUD_SAVE.md','utf8').includes('firebase deploy --only functions:xtrixFreed'),
  'doc carries the redeploy note');

/* --- backend actions: auth-gated, own doc --- */
ok(bidx.includes('getCloudSave'),'backend exposes getCloudSave');
ok(bidx.includes('syncCloudSave'),'backend exposes syncCloudSave');
ok(bidx.indexOf('getCloudSave')>bidx.indexOf('sign_in_required'),
  'getCloudSave sits behind the auth gate');
ok(bidx.indexOf('syncCloudSave')>bidx.indexOf('sign_in_required'),
  'syncCloudSave sits behind the auth gate');
ok(bidx.includes('L.mergeCloudSave(data&&data.cloudSave,incoming)'),
  'sync merges with the stored copy server-side');
ok(bidx.includes('cloud_save_too_large'),'sync enforces the size cap');
ok(lib.includes('function sanitizeCloudSave('),'lib sanitizes the cloud save');
ok(lib.includes('function mergeCloudSave('),'lib merges the cloud save');

const L=require('../backend/functions/lib.js');

/* --- sanitize: identity stripped, caps enforced --- */
let dirty={uid:'PLAYER_B',email:'b@example.com',evil:'x',
  capabilities:{claimed:{1:'throwPlus'},claimedAt:{1:111},updatedAt:1000},
  story:{freed:7},chair:{done:['files','files','bad id!','terminal']}};
let clean=L.sanitizeCloudSave(dirty);
ok(!('uid' in clean)&&!('email' in clean)&&!('evil' in clean),
  'sanitize strips identity + unknown fields');
ok(JSON.stringify(clean).indexOf('PLAYER_B')<0,'no foreign uid survives anywhere');
ok(clean.chair.done.join(',')==='files,terminal','chair done deduped + validated');
ok(clean.capabilities.claimed[1]==='throwPlus','valid claim kept');
let badCaps=L.sanitizeCloudSave({capabilities:{claimed:{1:'flow',3:'throwPlus'},claimedAt:{3:5}}});
ok(!badCaps.capabilities.claimed[1],'non-pool claim dropped');
ok(badCaps.capabilities.claimed[3]==='throwPlus','pool claim kept');
let dup=L.sanitizeCloudSave({capabilities:{claimed:{1:'throwPlus',3:'throwPlus'}}});
ok(dup.capabilities.claimed[1]==='throwPlus'&&!dup.capabilities.claimed[3],
  'same ability cannot be claimed from two boards');
let bigState={};for(let i=0;i<2000;i++)bigState['k'+i]='x'.repeat(300);
let big={board7:{state:bigState,updatedAt:5}};
ok(L.sanitizeCloudSave(big).board7.state===null,'oversize Board 7 block dropped, save survives');
let huge={board7:{state:{data:1},updatedAt:5},
  capabilities:{claimed:{1:'throwPlus'},claimedAt:{1:1},updatedAt:1}};
ok(JSON.stringify(L.sanitizeCloudSave(huge)).length<=L.CLOUD_MAX_JSON,'sanitized payload under the cap');

/* --- server merge: the two-device scenario (cloud sections) --- */
function payload(over){
  return Object.assign({v:1,wipedAt:0,
    capabilities:{v:2,throwPlus:false,pointBlank:false,faster:false,flow:false,wireFu:false,
      claimed:{},selected:{},claimedAt:{},updatedAt:0},
    buttons:{side:{top:'hide',left:'run',right:'throw',bottom:'search'},
      fight:{top:'kick',left:'punch',right:'grab',bottom:'context'},
      pad:{deadzone:0.35,trigger:0.4,vibration:true,
        bindings:{confirm:0,grab:1,punch:2,kick:3,block:4,scramble:5,code:6,dash:7,back:8,pause:9}},
      updatedAt:0},
    chair:{done:[]},board3:{lines:[]},story:{freed:0},
    board7:{state:null,updatedAt:0},
    settings:{operatorVoice:true,musicMuted:false,board7Sound:true,updatedAt:0},
    marks:{capDemo:false,artsDemo:false,act3Story:false,illusion:false}},over||{});
}
/* Device A: claimed THROW+ first (t=1000), Chair files done,
   freed 3, buttons edited t=500, Board 7 state t=500. */
let devA=payload({
  capabilities:{v:2,throwPlus:true,pointBlank:false,faster:false,flow:false,wireFu:false,
    claimed:{1:'throwPlus'},selected:{throwPlus:true},claimedAt:{1:1000},updatedAt:1000},
  chair:{done:['files']},story:{freed:3},
  buttons:{side:{top:'search',left:'run',right:'throw',bottom:'hide'},
    fight:{top:'kick',left:'punch',right:'grab',bottom:'context'},
    pad:{deadzone:0.35,trigger:0.4,vibration:true,
      bindings:{confirm:0,grab:1,punch:2,kick:3,block:4,scramble:5,code:6,dash:7,back:8,pause:9}},
    updatedAt:500},
  board7:{state:{data:42,totalFreed:3},updatedAt:500}});
/* Device B (stale): chose POINT-BLANK later (t=2000), Chair
   terminal done, freed 5, buttons edited t=900, Board 7 older. */
let devB=payload({
  capabilities:{v:2,throwPlus:false,pointBlank:true,faster:true,flow:false,wireFu:false,
    claimed:{1:'pointBlank'},selected:{pointBlank:true,faster:true},claimedAt:{1:2000},updatedAt:2000},
  chair:{done:['terminal']},story:{freed:5},
  buttons:{side:{top:'hide',left:'run',right:'throw',bottom:'search'},
    fight:{top:'punch',left:'grab',right:'kick',bottom:'context'},
    pad:{deadzone:0.35,trigger:0.4,vibration:true,
      bindings:{confirm:0,grab:1,punch:2,kick:3,block:4,scramble:5,code:6,dash:7,back:8,pause:9}},
    updatedAt:900},
  board7:{state:{data:9,totalFreed:1},updatedAt:400}});
let mAB=L.mergeCloudSave(devA,devB);
ok(mAB.capabilities.claimed[1]==='throwPlus','first Board 1 claim wins (A t=1000 < B t=2000)');
ok(mAB.capabilities.throwPlus===true&&mAB.capabilities.pointBlank===false,
  'either/or NOT union-granted: only the first choice is owned');
ok(mAB.capabilities.faster===true,'learn-once capabilities union (FASTER RUN kept)');
ok(mAB.chair.done.join(',')==='files,terminal','Chair lessons union');
ok(mAB.story.freed===5,'PEOPLE FREED takes the max');
ok(mAB.buttons.fight.top==='punch','buttons: most recent block wins (B t=900)');
ok(mAB.board7.state.data===42,'Board 7: most recent block wins (A t=500 > B t=400)');
/* Reverse the claim order: B claimed earlier -> B wins. */
let devB2=JSON.parse(JSON.stringify(devB));devB2.capabilities.claimedAt={1:500};
let mAB2=L.mergeCloudSave(devA,devB2);
ok(mAB2.capabilities.claimed[1]==='pointBlank'&&mAB2.capabilities.pointBlank===true,
  'earlier claim wins regardless of which device holds the account copy');
/* No stamps anywhere -> the account (stored) copy wins the tie. */
let devA3=JSON.parse(JSON.stringify(devA));delete devA3.capabilities.claimedAt;
let devB3=JSON.parse(JSON.stringify(devB));delete devB3.capabilities.claimedAt;
ok(L.mergeCloudSave(devA3,devB3).capabilities.claimed[1]==='throwPlus',
  'unstamped conflict resolves to the account copy (converges, no flip-flop)');
/* Dependent Board 3 claim on the losing Board 1 choice drops. */
let devB4=JSON.parse(JSON.stringify(devB));
devB4.capabilities.claimed={1:'pointBlank',3:'throwPlus'};
devB4.capabilities.claimedAt={1:2000,3:3000};
let mAB4=L.mergeCloudSave(devA,devB4);
ok(mAB4.capabilities.claimed[1]==='throwPlus'&&!mAB4.capabilities.claimed[3],
  'Board 3 claim repeating the winning Board 1 choice is dropped');
/* Wipe tombstone wins outright, both directions. */
let wiped=payload({wipedAt:99999});
ok(L.mergeCloudSave(devA,wiped).story.freed===0,'newer wipe (challenger) wins outright');
ok(L.mergeCloudSave(wiped,devA).story.freed===0,'newer wipe (stored) wins outright');

/* --- core save scenario: A clears Board 1, B clears Board 3 --- */
let coreA={unlocked:[1,2],best:{},scores:{1:{time:100,score:500}},boards:{1:true},
  flags:{},profile:{gamertag:'',showGamertag:false,updatedAt:0},
  progress:{board:2,level:1,highestCompleted:1},settings:{},wipedAt:0};
let coreB={unlocked:[1],best:{},scores:{3:{time:200,score:700}},boards:{3:true},
  flags:{},profile:{gamertag:'',showGamertag:false,updatedAt:0},
  progress:{board:3,level:2,highestCompleted:3},settings:{},wipedAt:0};
let coreM=L.mergeSave(coreA,coreB);
ok(coreM.boards['1']===true&&coreM.boards['3']===true,
  'core merge: both board clears survive (server)');
ok(coreM.scores['1'].score===500&&coreM.scores['3'].score===700,
  'core merge: both board scores survive (server)');

/* --- client module in a vm: fake devices --- */
function makeStorage(){
  const map={};
  return {map,getItem:k=>(k in map?map[k]:null),
    setItem:(k,v)=>{map[k]=String(v);},removeItem:k=>{delete map[k];}};
}
function makeDevice(opts){
  opts=opts||{};
  const storage=makeStorage();
  let clock=opts.clock||100000;
  const sandbox={console,setTimeout,clearTimeout,
    setInterval:()=>0,clearInterval:()=>{},
    Date:{now:()=>clock},localStorage:storage,
    document:{readyState:'complete',visibilityState:'visible',
      addEventListener:()=>{}},
    addEventListener:()=>{},
    JackSave:{data:()=>({settings:{},wipedAt:0}),
      setSetting:(k,v)=>{sandbox._settings[k]=v;},_settings:{}}};
  sandbox.window=sandbox;sandbox.globalThis=sandbox;
  if(opts.freed)sandbox.XtrixFreed=opts.freed;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('js/capabilities.js','utf8'),sandbox);
  vm.runInContext(fs.readFileSync('js/cloudsave.js','utf8'),sandbox);
  return {sandbox,storage,CS:sandbox.XtrixCloudSave,Caps:sandbox.XtrixCapabilities,
    setClock:t=>{clock=t;}};
}
/* Device A plays: chooses THROW+ in the Chair (real claim path),
   custom side diamond, Chair files done, story freed 3, B7 state. */
let A=makeDevice({clock:100000});
let st=A.Caps.choose('throwPlus',{1:true});
ok(st&&st.throwPlus===true,'device A claim path works');
let storedCaps=JSON.parse(A.storage.getItem('xtrix-capabilities-v1'));
ok(storedCaps.claimedAt&&storedCaps.claimedAt[1]>0,'choose() stamps claimedAt[1]');
A.storage.setItem('xtrix-buttonMap',JSON.stringify({top:'search',left:'run',right:'throw',bottom:'hide'}));
A.storage.setItem('xtrix-board2-v1',JSON.stringify({v:1,done:['files'],signal:null,cleared:false,powerDone:false}));
A.storage.setItem('xtrix-story',JSON.stringify({freed:3}));
A.storage.setItem('xtrix-board7-test-v1',JSON.stringify({data:42,totalFreed:3,monitors:2}));
let pA=A.CS.buildLocal(A.storage);
ok(pA.capabilities.claimed[1]==='throwPlus','build A carries the claim');
ok(pA.story.freed===3&&pA.board7.state.data===42,'build A carries story + Board 7');
/* Device B (stale, later clock): Chair terminal, freed 5. */
let B=makeDevice({clock:200000});
B.storage.setItem('xtrix-board2-v1',JSON.stringify({v:1,done:['terminal'],signal:null,cleared:false,powerDone:false}));
B.storage.setItem('xtrix-story',JSON.stringify({freed:5}));
let pB=B.CS.buildLocal(B.storage);
let merged=A.CS.merge(pA,pB); /* account copy = A, challenger = B */
ok(merged.chair.done.join(',')==='files,terminal','client merge: Chair union');
ok(merged.story.freed===5,'client merge: freed max');
ok(merged.capabilities.claimed[1]==='throwPlus','client merge: A claim survives');
/* Client merge must agree with the server merge on same inputs. */
let serverMerged=L.mergeCloudSave(pA,pB);
ok(JSON.stringify(serverMerged)===JSON.stringify(merged),
  'client and server merges agree exactly');
/* Apply the merge on B: B converges to the account state. */
B.CS.applyLocal(merged,B.storage);
let pB2=B.CS.buildLocal(B.storage);
ok(pB2.capabilities.claimed[1]==='throwPlus','apply on B restores the account claim');
ok(pB2.chair.done.join(',')==='files,terminal','apply on B unions Chair lessons');
ok(pB2.story.freed===5,'apply on B keeps B\u2019s higher freed count');
ok(pB2.board7.state&&pB2.board7.state.data===42,'apply on B restores Board 7 state');
/* Fresh device C: nothing local, account copy restores fully. */
let C=makeDevice({clock:300000});
C.CS.applyLocal(merged,C.storage);
let pC=C.CS.buildLocal(C.storage);
ok(pC.capabilities.claimed[1]==='throwPlus'&&pC.story.freed===5&&
   pC.chair.done.length===2&&pC.board7.state.data===42,
  'fresh device restores fully from the account copy');
/* Board 3 claim path stamps claimedAt[3]. */
let D=makeDevice({clock:100000});
D.Caps.choose('pointBlank',{1:true});
let stD=D.Caps.claimBoard3({1:true,3:true});
ok(stD&&stD.claimed[3]==='throwPlus','Board 3 claim grants the other pool ability');
let storedD=JSON.parse(D.storage.getItem('xtrix-capabilities-v1'));
ok(storedD.claimedAt[3]>0,'claimBoard3() stamps claimedAt[3]');

/* --- guest path: no XtrixFreed -> inert --- */
let G=makeDevice({});
ok(G.CS.status()==='off'&&G.CS.statusLine()==='','guest: sync engine inert, no status line');
G.CS.kick();ok(G.CS.status()==='off','guest: kick is a no-op');

/* --- offline -> saved, through the real pull/push path --- */
(async function(){
  let failSync=true;
  const fakeFreed={isSignedIn:()=>true,
    backendApi:(action)=>action==='getCloudSave'
      ?Promise.resolve({cloudSave:null})
      :failSync?Promise.reject(new Error('offline'))
               :Promise.resolve({cloudSave:null,serverAt:Date.now()})};
  let E=makeDevice({clock:100000,freed:fakeFreed});
  E.storage.setItem('xtrix-story',JSON.stringify({freed:9}));
  await E.CS._pull();
  ok(E.CS.status()==='offline','unreachable backend -> OFFLINE status');
  ok(E.CS.statusLine()==='OFFLINE — WILL SYNC WHEN ONLINE','offline line is plain');
  failSync=false;
  await E.CS._push(E.CS.buildLocal(E.storage));
  ok(E.CS.status()==='saved','recovery -> SAVED status');
  ok(E.CS.statusLine().indexOf('SAVED TO YOUR ACCOUNT ✓')===0,'saved line is plain');
  console.log('v421 cross-device save: '+n+' checks passed (async engine included)');
})().catch(e=>{console.error(e);process.exit(1);});
