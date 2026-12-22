/* v304: Board 1 Meridian in score list + optional gamertag */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];
const T=(n,c)=>{c?pass++:fail.push(n);};

/* --- save.js harness --- */
global.window=global;global.localStorage={_:{},getItem(k){return this._[k]||null;},
  setItem(k,v){this._[k]=v;},removeItem(k){delete this._[k];}};
global.Event=class{constructor(t){this.type=t;}};
global.dispatchEvent=()=>{};
delete require.cache[require.resolve(path.join(R,'js/save.js'))];
eval(fs.readFileSync(path.join(R,'js/save.js'),'utf8'));
const S=window.JackSave;
/* D.L. existing save: boards[1] done, legacy floor best[4] */
S.replace({unlocked:[1,2],best:{4:{time:300,score:1234}},boards:{1:true},flags:{},settings:{}});
T('legacy Meridian score derived',S.data().scores[1]&&S.data().scores[1].score===1234);
S.recordBoardScore(1,280,1500);
T('recordBoardScore board-keyed best',S.data().scores[1].score===1500&&S.data().scores[1].time===280);
T('gamertag default private',S.data().profile.showGamertag===false);
let p=S.setGamertag('4ord',true);
T('gamertag opt-in',p.gamertag==='4ord'&&p.showGamertag===true&&p.updatedAt>0);
p=S.setGamertag('4ord',false);
T('gamertag opt-out private',p.showGamertag===false);
T('gamertag invalid cleared',S.setGamertag('<script>',true).gamertag==='');
T('reload persists scores+profile',(()=>{const raw=localStorage.getItem('jackin-save-v1');
  const d=JSON.parse(raw);return d.scores[1].score===1500&&'profile'in d;})());

/* --- freed.js pure helpers --- */
global.document={readyState:'complete',addEventListener(){},getElementById(){return null;},
  querySelector(){return null;},createElement(){return{style:{},setAttribute(){},classList:{toggle(){},add(){},remove(){}}};},body:null};
global.addEventListener=()=>{};
eval(fs.readFileSync(path.join(R,'js/freed.js'),'utf8'));
const F=window.XtrixFreed;
const save={best:{4:{time:300,score:1234}},boards:{1:true},scores:{1:{time:300,score:1234}},
  profile:{gamertag:'4ord',showGamertag:false,updatedAt:5}};
let html=F.playerScoresHTML(save);
T('list shows Meridian cleared+score',/BOARD 1 · MERIDIAN OFFICE/.test(html)&&/CLEARED/.test(html)&&/1234/.test(html));
T('private gamertag not shown',!/4ord/.test(html));
html=F.playerScoresHTML({...save,profile:{gamertag:'4ord',showGamertag:true,updatedAt:6}});
T('opted-in gamertag shown with scores',/YOUR SCORES — 4ord/.test(html));
T('uncleared boards listed',/BOARD 5 · ROOFTOP/.test(html)&&/no clear tracked yet/.test(html));
/* sign-in/cloud merge: local Board1 + gamertag survive empty cloud */
const merged=F.mergeSave({unlocked:[1],best:{4:{time:300,score:1234}},boards:{1:true},
  scores:{1:{time:300,score:1234}},profile:{gamertag:'4ord',showGamertag:true,updatedAt:10},settings:{}},
  {unlocked:[1],best:{},boards:{},settings:{}});
T('sign-in merge keeps Meridian',merged.boards[1]===true&&merged.scores[1].score===1234);
T('sign-in merge keeps gamertag opt-in',merged.profile.gamertag==='4ord'&&merged.profile.showGamertag===true);
const merged2=F.mergeSave({unlocked:[1],best:{},boards:{},profile:{gamertag:'',showGamertag:false,updatedAt:0},settings:{}},
  {unlocked:[1],best:{},boards:{1:true},scores:{1:{time:290,score:1400}},
   profile:{gamertag:'4ord',showGamertag:true,updatedAt:10},settings:{}});
T('cloud merge restores Meridian+gamertag',merged2.scores[1].score===1400&&merged2.profile.gamertag==='4ord');
T('Board1+gamertag not Freed',!F.effectiveFreed(true,merged,false));
T('all boards still Freed gate',F.effectiveFreed(true,{boards:{1:true,2:true,3:true,4:true,5:true}},false));
T('gamertag UI opt-in copy',/SHOW MY GAMERTAG WITH MY COMPLETED LEVELS/.test(F.gamertagHTML()));

/* --- backend lib --- */
const L=require(path.join(R,'backend/functions/lib.js'));
const bs=L.sanitizeSave({boards:{1:true},best:{4:{time:300,score:1234}},
  profile:{gamertag:'4ord',showGamertag:true,updatedAt:10}});
T('backend legacy Meridian derived',bs.scores['1'].score===1234);
T('backend gamertag opt-in kept',bs.profile.gamertag==='4ord'&&bs.profile.showGamertag===true);
T('backend gamertag default private',L.sanitizeSave({profile:{gamertag:'4ord'}}).profile.showGamertag===false);
const bm=L.mergeSave({},{boards:{1:true},scores:{1:{time:300,score:1234}},
  profile:{gamertag:'4ord',showGamertag:true,updatedAt:10}});
T('backend merge keeps score+gamertag',bm.scores['1'].score===1234&&bm.profile.showGamertag===true);
T('backend Board1 not freed',!L.effectiveFreed({freed:true,save:bm},false));

/* wiring + markers */
const mainSrc=fs.readFileSync(path.join(R,'js/main.js'),'utf8');
T('main records board score on full clear',/recordBoardScore\(1,elapsed,runScore\)/.test(mainSrc));
T('markers v304',/VERSION v304/.test(fs.readFileSync(path.join(R,'index.html'),'utf8'))&&
  /jack-in-v304/.test(fs.readFileSync(path.join(R,'sw.js'),'utf8'))&&
  /js\/freed\.js\?v=304/.test(fs.readFileSync(path.join(R,'index.html'),'utf8')));

console.log(pass+' passed, '+fail.length+' failed');
fail.forEach(f=>console.log('FAIL',f));
process.exit(fail.length?1:0);
