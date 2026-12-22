/* Jack In — save system plug-in.
   localStorage, versioned key, corrupt-data tolerant.
   Stores unlocked levels, best time/score per level, settings stub. */
"use strict";
window.JackSave=(function(){
  var KEY='jackin-save-v1';
  function defaults(){return {v:1,unlocked:[1],best:{},scores:{},boards:{},flags:{},profile:{gamertag:'',showGamertag:false,updatedAt:0},progress:{board:1,level:1,highestCompleted:0},settings:{music:true},wipedAt:0};}
  /* Completed boards (Act gate): only true flags, sane ids. */
  function cleanBoards(b){
    var out={};
    if(b&&typeof b==='object')Object.keys(b).forEach(function(k){
      var n=Number(k);if(Number.isInteger(n)&&n>=1&&n<=20&&b[k]===true)out[n]=true;});
    return out;
  }
  function cleanBest(b){
    var out={};
    if(b&&typeof b==='object')Object.keys(b).forEach(function(k){
      var n=Number(k),v=b[k];
      if(Number.isInteger(n)&&n>=1&&n<=20&&v&&typeof v==='object'&&
        isFinite(v.time)&&v.time>0&&isFinite(v.score)&&v.score>=0)
        out[n]={time:+v.time,score:+v.score};});
    return out;
  }
  /* One-time flags (e.g. elevator feedback asked once, D.L. Dec 18):
     only true flags, sane names, survive cloud merge. */
  /* Board scores (v304): keyed by BOARD 1-5. Legacy best{} is
     keyed by Board 1 FLOOR (recordWin(lvl)), so a Meridian clear
     landed in best[4] and never showed on the Board 1 row. Derive
     scores[1] for already-cleared saves from the floor bests. */
  function cleanScores(d){
    var out={},sc=d&&d.scores;
    if(sc&&typeof sc==='object')Object.keys(sc).forEach(function(k){
      var n=Number(k),v=sc[k];
      if(Number.isInteger(n)&&n>=1&&n<=5&&v&&typeof v==='object'&&
        isFinite(v.time)&&v.time>0&&isFinite(v.score)&&v.score>=0)
        out[n]={time:+v.time,score:+v.score};});
    var boards=cleanBoards(d&&d.boards),best=cleanBest(d&&d.best);
    if(boards[1]&&!out[1]){
      var cand=[best[4],best[3],best[2],best[1]].filter(Boolean);
      if(cand.length)out[1]={time:Math.min.apply(null,cand.map(function(b){return b.time;})),
        score:Math.max.apply(null,cand.map(function(b){return b.score;}))};}
    return out;
  }
  /* Gamertag (v304): optional, private by default. Shown with
     completed levels + score only when showGamertag is opted in. */
  function cleanProfile(p){
    var name=(p&&typeof p.gamertag==='string')?p.gamertag.replace(/\s+/g,' ').trim().slice(0,24):'';
    if(!/^[A-Za-z0-9 _-]{2,24}$/.test(name))name='';
    return {gamertag:name,showGamertag:!!(p&&p.showGamertag===true&&name),
      updatedAt:isFinite(p&&p.updatedAt)?Math.max(0,+p.updatedAt):0};
  }
  /* Progress (v305): highest board completed + current/highest
     level reached in the board being played (BOARD 3 - LEVEL 2).
     Monotonic: merges keep the furthest progress, never rewind. */
  function cleanProgress(d){
    var boards=cleanBoards(d&&d.boards),scores=cleanScores(d||{}),highest=0;
    [1,2,3,4,5].forEach(function(n){if(boards[n]||scores[n])highest=Math.max(highest,n);});
    var cur=1;while(cur<=5&&(boards[cur]||scores[cur]))cur++;
    if(cur>5)cur=5;
    var lvl=1;
    if(cur===1){var un=cleanUnlocked(d&&d.unlocked);lvl=Math.max.apply(null,un);}
    if(highest===5){cur=5;lvl=5;}
    var p=(d&&d.progress&&typeof d.progress==='object')?d.progress:{};
    var pb=Number(p.board),pl=Number(p.level),ph=Number(p.highestCompleted);
    if(Number.isInteger(ph))highest=Math.max(highest,Math.min(5,Math.max(0,ph)));
    if(Number.isInteger(pb)&&pb>=1&&pb<=5&&Number.isInteger(pl)&&pl>=1){
      pl=Math.min(9,pl);
      if(pb>cur||(pb===cur&&pl>lvl)){cur=pb;lvl=pl;}}
    if(highest===5){cur=5;lvl=Math.max(lvl,5);}
    return {board:cur,level:lvl,highestCompleted:highest};
  }
  function cleanFlags(f){
    var out={};
    if(f&&typeof f==='object')Object.keys(f).forEach(function(k){
      if(/^[a-zA-Z0-9_-]{1,48}$/.test(k)&&f[k]===true)out[k]=true;});
    return out;
  }
  function cleanUnlocked(u){
    var out=[];
    if(Array.isArray(u))u.forEach(function(n){
      if(Number.isInteger(n)&&n>=1&&n<=4&&out.indexOf(n)<0)out.push(n);});
    if(out.indexOf(1)<0)out.push(1);
    return out;
  }
  function load(){
    try{
      var raw=localStorage.getItem(KEY);
      if(!raw)return defaults();
      var d=JSON.parse(raw);
      if(!d||typeof d!=='object')return defaults();
      var out=defaults();
      out.unlocked=cleanUnlocked(d.unlocked);
      out.best=cleanBest(d.best);
      out.scores=cleanScores(d);
      out.profile=cleanProfile(d.profile);
    out.progress=cleanProgress(d);
    out.boards=cleanBoards(d.boards);
    out.flags=cleanFlags(d.flags);
      if(d.settings&&typeof d.settings==='object')out.settings=Object.assign(out.settings,d.settings);
      out.wipedAt=isFinite(d.wipedAt)?+d.wipedAt:0;
      return out;
    }catch(e){return defaults();}
  }
  var data=load();
  function dev(){return window.XtrixDevTest&&XtrixDevTest.active()?window.XtrixDevTest:null;}
  function persist(){
    try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){}
    /* Freed/cloud sync listens; guests have no listener cost beyond this. */
    try{window.dispatchEvent(new Event('xtrix-save'));}catch(e){}
  }
  /* Replace with an already-merged save (cloud + local). Same shape
     checks as load(), so a bad cloud doc can never break the game. */
  function replace(d){
    if(!d||typeof d!=='object')return data;
    var out=defaults();
    out.unlocked=cleanUnlocked(d.unlocked);
    out.best=cleanBest(d.best);
    out.scores=cleanScores(d);
    out.profile=cleanProfile(d.profile);
    out.progress=cleanProgress(d);
    out.boards=cleanBoards(d.boards);
    out.flags=cleanFlags(d.flags);
    if(d.settings&&typeof d.settings==='object')out.settings=Object.assign(out.settings,d.settings);
    out.wipedAt=isFinite(d.wipedAt)?+d.wipedAt:0;
    data=out;persist();return data;
  }
  function isUnlocked(id){return !!dev()||data.unlocked.indexOf(id)>=0;}
  function best(id){return data.best[id]||null;}
  /* Record a win. Returns {newBest, unlockedNext} for the result screen. */
  function recordWin(id,seconds,score){
    if(dev())return {newBest:false,unlockedNext:false,best:{time:seconds,score:score}};
    var prev=data.best[id],newBest=false;
    if(!prev||seconds<prev.time||score>prev.score){
      data.best[id]={
        time:prev?Math.min(prev.time,seconds):seconds,
        score:prev?Math.max(prev.score,score):score
      };
      newBest=!prev||seconds<prev.time;
    }
    var unlockedNext=false;
    if(id<4&&!isUnlocked(id+1)){data.unlocked.push(id+1);unlockedNext=true;}
    updateProgress(1,Math.max.apply(null,data.unlocked));
    persist();
    return {newBest:newBest,unlockedNext:unlockedNext,best:data.best[id]};
  }
  function recordBoardScore(id,seconds,score){
    if(dev())return null;
    id=Number(id);if(!(id>=1&&id<=5)||!isFinite(seconds)||seconds<=0||!isFinite(score))return null;
    if(!data.scores)data.scores={};
    var prev=data.scores[id];
    data.scores[id]={time:prev?Math.min(prev.time,seconds):seconds,
      score:prev?Math.max(prev.score,score):score};
    persist();return data.scores[id];
  }
  function setGamertag(name,show){
    var p=cleanProfile({gamertag:name,showGamertag:!!show,updatedAt:Date.now()});
    data.profile=p;persist();return p;
  }
  function updateProgress(board,level){
    var cur=data.progress||{board:1,level:1,highestCompleted:0};
    board=Math.min(5,Math.max(1,Number(board)||1));level=Math.min(9,Math.max(1,Number(level)||1));
    if(board>cur.board||(board===cur.board&&level>cur.level)){cur.board=board;cur.level=level;}
    data.progress=cur;return cur;
  }
  function recordProgress(board,level){
    if(dev())return null;
    var before=JSON.stringify(data.progress);updateProgress(board,level);
    if(JSON.stringify(data.progress)!==before)persist();
    return data.progress;
  }
  function completeBoard(id,forceReal){
    /* forceReal: a real clear reached through the DEV entry with
       no test preset (Board 4, v147) still earns progression. */
    var d=forceReal?null:dev();if(d){d.noteBoardDone(id,data.boards);return;}
    if(!data.boards)data.boards={};data.boards[id]=true;
    if(!data.progress)data.progress={board:1,level:1,highestCompleted:0};
    data.progress.highestCompleted=Math.max(data.progress.highestCompleted||0,Number(id)||0);
    if(Number(id)>=5)updateProgress(5,5);
    else if(data.progress.board<=Number(id))updateProgress(Number(id)+1,1);
    persist();}
  function boardDone(id){
    var d=dev(),o=d?d.boardDone(id):null;
    return o==null?!!(data.boards&&data.boards[id]):o;}
  function unlock(id){if(dev())return;
    if(id<=4&&data.unlocked.indexOf(id)<0){data.unlocked.push(id);persist();}}
  function flag(k){return !!(data.flags&&data.flags[k]);}
  function setFlag(k){if(dev())return;if(!data.flags)data.flags={};
    if(data.flags[k])return;data.flags[k]=true;persist();}
  function getSetting(k){return data.settings[k];}
  function setSetting(k,v){data.settings[k]=v;persist();}
  /* v235 (D.L.): wipe played data, start fresh. wipedAt is a
     tombstone: cloud merge must not resurrect pre-wipe progress. */
  function reset(){data=defaults();data.wipedAt=Date.now();persist();}
  function resetSettings(){data.settings={music:true};persist();}
  function fmtTime(s){
    if(s==null||!isFinite(s)||s<0)return '--:--';
    var m=Math.floor(s/60),r=Math.floor(s%60);
    return m+':'+(r<10?'0':'')+r;
  }
  return {data:function(){return data;},isUnlocked:isUnlocked,best:best,
    recordWin:recordWin,recordBoardScore:recordBoardScore,setGamertag:setGamertag,cleanScores:cleanScores,cleanProfile:cleanProfile,cleanProgress:cleanProgress,recordProgress:recordProgress,progress:function(){return data.progress;},unlock:unlock,completeBoard:completeBoard,boardDone:boardDone,getSetting:getSetting,setSetting:setSetting,
    reset:reset,resetSettings:resetSettings,replace:replace,fmtTime:fmtTime,flag:flag,setFlag:setFlag};
})();
