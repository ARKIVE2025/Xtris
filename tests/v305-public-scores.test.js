/* v305: guest public high-score list (D.L.: guest scores also public;
   entry = gamertag/GUEST, highest board completed, BOARD x LEVEL y, score) */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];const T=(n,c)=>{c?pass++:fail.push(n);};

/* save progress */
global.window=global;global.localStorage={_:{},getItem(k){return this._[k]||null;},
  setItem(k,v){this._[k]=v;},removeItem(k){delete this._[k];}};
global.Event=class{constructor(t){this.type=t;}};global.dispatchEvent=()=>{};
eval(fs.readFileSync(path.join(R,'js/save.js'),'utf8'));
const S=window.JackSave;
S.replace({unlocked:[1,2,3],best:{},boards:{},scores:{},flags:{},settings:{}});
T('progress Board1 level from unlocked',S.data().progress.board===1&&S.data().progress.level===3&&S.data().progress.highestCompleted===0);
S.completeBoard(1);S.recordBoardScore(1,300,1234);
T('Board1 done -> highest 1, current Board2 L1',S.data().progress.highestCompleted===1&&S.data().progress.board===2&&S.data().progress.level===1);
S.recordProgress(3,2);
T('recordProgress Board3 Level2',S.data().progress.board===3&&S.data().progress.level===2);
S.recordProgress(2,4);
T('progress never rewinds',S.data().progress.board===3&&S.data().progress.level===2);
[2,3,4,5].forEach(n=>S.completeBoard(n));
T('all boards progress B5 L5 highest5',S.data().progress.board===5&&S.data().progress.level===5&&S.data().progress.highestCompleted===5);

/* backend lib */
const L=require(path.join(R,'backend/functions/lib.js'));
let v=L.sanitizePublicScore({save:{boards:{1:true,2:true},scores:{1:{time:300,score:1234},2:{time:200,score:900}},
  progress:{board:3,level:2},profile:{gamertag:'4ord',showGamertag:false,updatedAt:1}}});
T('guest entry GUEST when opt-out',v.value.name==='GUEST');
T('entry highest completed 2',v.value.highestCompleted===2);
T('entry BOARD3 LEVEL2',v.value.board===3&&v.value.level===2);
T('entry best score + per-board',v.value.topScore===1234&&v.value.scores['2'].score===900&&v.value.completed.join() ==='1,2');
v=L.sanitizePublicScore({save:{boards:{1:true},scores:{1:{time:300,score:10}},
  profile:{gamertag:'4ord',showGamertag:true,updatedAt:1}}});
T('gamertag shown only opt-in',v.value.name==='4ord');
T('no progress rejected',L.sanitizePublicScore({save:{}}).error==='no_progress');
T('invalid gamertag -> GUEST',L.sanitizePublicScore({save:{boards:{1:true},
  profile:{gamertag:'<b>x</b>',showGamertag:true}}}).value.name==='GUEST');
T('score capped',L.sanitizePublicScore({save:{boards:{1:true},scores:{1:{time:1,score:99999999}}}}).value.topScore===100000);
T('player id validation',L.validPlayerId('a'.repeat(20))&&!L.validPlayerId('short')&&!L.validPlayerId('bad id with spaces!!'));
/* dedupe: resubmit lower score keeps best, one merged entry */
const e1=L.mergePublicEntry(null,{name:'GUEST',highestCompleted:1,board:2,level:1,topScore:1234,
  scores:{1:{time:300,score:1234}},completed:[1]},1000);
const e2=L.mergePublicEntry(e1,{name:'GUEST',highestCompleted:1,board:2,level:3,topScore:500,
  scores:{1:{time:400,score:500}},completed:[1]},2000);
T('dedupe best score kept',e2.topScore===1234&&e2.scores['1'].time===300);
T('dedupe progress furthest',e2.board===2&&e2.level===3&&e2.highestCompleted===1);
/* signed merge: guest row + account submit, opt-out hides tag */
const e3=L.mergePublicEntry({...e2,name:'4ord'},{name:'GUEST',highestCompleted:2,board:3,level:2,
  topScore:900,scores:{2:{time:200,score:900}},completed:[1,2]},3000);
T('signed merge union boards/scores',e3.completed.join()==='1,2'&&e3.topScore===1234&&e3.highestCompleted===2&&e3.board===3&&e3.level===2);
T('opt-out returns to GUEST',e3.name==='GUEST');
const sorted=L.sortPublicEntries([
  {name:'A',board:2,level:1,highestCompleted:1,topScore:9999,updatedAt:1},
  {name:'B',board:3,level:2,highestCompleted:2,topScore:10,updatedAt:2},
  {name:'C',board:3,level:2,highestCompleted:2,topScore:50,updatedAt:3}]);
T('sort progress then score',sorted.map(x=>x.name).join()==='C,B,A');
const view=L.publicEntryView({...e3,uid:'secret',email:'x@y.z'},true);
T('view strips private data',!('uid' in view)&&!('email' in view)&&view.mine===true);
T('scores grant no Freed',!L.effectiveFreed({freed:false,save:{boards:{1:true}}},false));
const bm=L.mergeSave({boards:{1:true},progress:{board:2,level:1,highestCompleted:1}},
  {boards:{1:true,2:true},progress:{board:3,level:2,highestCompleted:2}});
T('cloud merge best progress',bm.progress.board===3&&bm.progress.level===2&&bm.progress.highestCompleted===2);

/* client helpers + pending queue */
global.document={readyState:'complete',addEventListener(){},getElementById(){return null;},
  querySelector(){return null;},createElement(){return{style:{},setAttribute(){},classList:{toggle(){},add(){},remove(){}}};},body:null};
global.addEventListener=()=>{};
localStorage.setItem('xtrix-board2-v1',JSON.stringify({done:['files','terminal']}));
localStorage.setItem('xtrix-board3-lines',JSON.stringify([1]));
eval(fs.readFileSync(path.join(R,'js/freed.js'),'utf8'));
const F=window.XtrixFreed;
let p=F.deriveProgress({boards:{1:true},scores:{1:{time:1,score:5}},unlocked:[1],progress:{board:2,level:1,highestCompleted:1}});
T('derive Board2 level from Chair done',p.board===2&&p.level===3&&p.highestCompleted===1);
p=F.deriveProgress({boards:{1:true,2:true},scores:{},unlocked:[1],progress:{board:3,level:1,highestCompleted:2}});
T('derive Board3 level from lines',p.board===3&&p.level===2);
const payload=F.publicPayloadFor({boards:{1:true,2:true},scores:{1:{time:300,score:1234}},
  best:{},unlocked:[1],profile:{gamertag:'4ord',showGamertag:false,updatedAt:1},
  progress:{board:3,level:2,highestCompleted:2}});
T('payload stable guest id',/^[A-Za-z0-9_-]{16,64}$/.test(payload.playerId)&&payload.playerId===F.guestId());
T('payload progress BOARD3 LEVEL2',payload.save.progress.board===3&&payload.save.progress.level===2);
let html=F.publicScoresHTML([{name:'GUEST',highestCompleted:2,board:3,level:2,topScore:1234,
  scores:{1:{time:300,score:1234}},completed:[1,2],mine:true}],'saved');
T('list row guest/highest/board-level/score',/GUEST/.test(html)&&/HIGHEST COMPLETED <b>BOARD 2<\/b>/.test(html)&&
  /BOARD <b>3<\/b> · LEVEL <b>2<\/b>/.test(html)&&/1234/.test(html)&&/\(you\)/.test(html));
html=F.publicScoresHTML([],'pending');
T('pending shown, not claimed saved',/PENDING/.test(html)&&!/posted/.test(html));
const merged=F.mergeSave({unlocked:[1],best:{},boards:{1:true},scores:{1:{time:1,score:5}},
  profile:{gamertag:'',showGamertag:false,updatedAt:0},progress:{board:2,level:1,highestCompleted:1},settings:{}},
  {unlocked:[1],best:{},boards:{1:true,2:true},scores:{},profile:{gamertag:'',showGamertag:false,updatedAt:0},
   progress:{board:3,level:2,highestCompleted:2},settings:{}});
T('client sign-in merge best progress',merged.progress.board===3&&merged.progress.level===2&&merged.progress.highestCompleted===2);

/* wiring/markers/backend actions */
const freedSrc=fs.readFileSync(path.join(R,'js/freed.js'),'utf8');
const idxSrc=fs.readFileSync(path.join(R,'backend/functions/index.js'),'utf8');
T('guest submit on win',/submitPublicScore\(true\)/.test(freedSrc)&&/Guest score posted to the public/.test(freedSrc));
T('backend guest actions pre-auth',idxSrc.indexOf('listPublicScores')<idxSrc.indexOf('sign_in_required'));
T('backend guest row merges into account',/guestRef/.test(idxSrc)&&/tx\.delete\(guestRef\)/.test(idxSrc));
T('backend rate caps',/5000/.test(idxSrc)&&/count>=60/.test(idxSrc));
T('pending queue persisted',/xtrix-public-score-pending/.test(freedSrc));
T('markers v305',/VERSION v305/.test(fs.readFileSync(path.join(R,'index.html'),'utf8'))&&
  /jack-in-v305/.test(fs.readFileSync(path.join(R,'sw.js'),'utf8'))&&
  /js\/freed\.js\?v=305/.test(fs.readFileSync(path.join(R,'index.html'),'utf8')));

console.log(pass+' passed, '+fail.length+' failed');
fail.forEach(f=>console.log('FAIL',f));
process.exit(fail.length?1:0);
