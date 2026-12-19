/* XTRIX capabilities - one earned choice, never a questionnaire
   (D.L., Dec 14 2026: "This is not a questionnaire... unlock one
   of the abilities for completing the board 1" / "User should be
   able to choose").

   HIDE, CODE VISION and basic THROW are starting tools. The two
   new capabilities are THROW+ (the full 4.5s trap, still needs
   150px) and POINT-BLANK (the basic decoy works at any distance,
   pass-by included, but no trap). Completing Board 1 earns ONE,
   chosen in the Chair; completing Board 3 earns the other. Both
   together trap at any distance. FASTER RUN (D.L. Dec 18): plain
   unlock - learn it in the Chair after Board 3, like XTRIX ARTS
   after Board 4. Sprint never beats the Agent (296 vs his 297):
   walk 198, sprint heat grace 3.0s, heat rate 5.5.

   State is LOCAL to this device, on purpose. The cloud save
   (js/freed.js client merge and the deployed backend sanitizer)
   carries only unlocked/best/boards/settings, so an ability field
   in jackin-save-v1 would be stripped on a cloud round trip, and
   a union merge of two devices that chose differently could grant
   both. Boards still sync, so a new device with boards[1] can
   claim the one Board 1 choice there - never both from Board 1. */
"use strict";
(function(root){
  var KEY='xtrix-capabilities-v1';
  var POOL=['throwPlus','pointBlank'];
  var NAMES={throwPlus:'THROW+',pointBlank:'POINT-BLANK',faster:'FASTER RUN',flow:'XTRIX ARTS'};
  /* Every capability, always shown (D.L. Dec 18 2026): locked ones
     stay visible with their unlock condition so the player knows
     what is coming. Internal id 'flow' is kept for save compat;
     its display name is XTRIX ARTS, the approved fighting style. */
  var ALL=[
    {id:'throw',no:'LVL 1',name:'THROW',unlock:'YOURS FROM LEVEL 1'},
    {id:'throwPlus',no:'LVL 2',name:'THROW+',unlock:'CHAIR · CHOOSE AFTER BOARD 1 OR BOARD 3'},
    {id:'pointBlank',no:'LVL 3',name:'POINT-BLANK',unlock:'CHAIR · CHOOSE AFTER BOARD 1 OR BOARD 3'},
    {id:'faster',no:'LVL 4',name:'FASTER RUN',unlock:'CHAIR · LEARN AFTER BOARD 3'},
    {id:'flow',no:'LVL 5',name:'XTRIX ARTS',unlock:'CHAIR · LEARN AFTER BOARD 4'}];
  function storageOf(s){return s||root.localStorage;}
  function fresh(){return {v:1,throwPlus:false,pointBlank:false,faster:false,flow:false,claimed:{}};}
  function clean(d){
    var p=fresh();if(!d||typeof d!=='object')return p;
    POOL.forEach(function(id){p[id]=d[id]===true;});p.faster=d.faster===true;p.flow=d.flow===true;
    if(d.claimed&&typeof d.claimed==='object')[1,3].forEach(function(b){
      var id=d.claimed[b]||d.claimed[String(b)];
      if(POOL.indexOf(id)>=0&&p.claimed[1]!==id&&p.claimed[3]!==id){
        p.claimed[b]=id;p[id]=true; /* a claimed reward is owned */
      }});
    /* Owned but unrecorded (hand-edited or partial save) still
       counts as claimed, in board order - never a second reward. */
    POOL.forEach(function(id){
      if(p[id]&&p.claimed[1]!==id&&p.claimed[3]!==id)
        p.claimed[!p.claimed[1]?1:3]=id;});
    return p;
  }
  function persist(p,storage){
    p=clean(p);
    try{
      var s=storageOf(storage);
      s.setItem(KEY,JSON.stringify(p));
      /* Legacy key kept in step for any older reader; this file is
         the source of truth once KEY exists. */
      if(p.pointBlank)s.setItem('xtrix-cap-pointblank','1');
    }catch(e){}
    return p;
  }
  /* First load after the questionnaire: whatever a save already
     earned is kept and its reward marked claimed, so nobody is
     taken back and nobody can mint a second copy. The migrated
     state is written at once, which also freezes it - finishing
     the Capability chair later can never re-read 'build' done as
     THROW+ ownership. */
  function migrate(storage){
    var s=storageOf(storage),p=fresh(),build=false,pb=false;
    try{
      var cp=JSON.parse(s.getItem('xtrix-board2-v1')||'{}');
      build=!!(cp.done&&cp.done.indexOf('build')>=0);
      pb=s.getItem('xtrix-cap-pointblank')==='1';
    }catch(e){}
    if(build&&pb){p.throwPlus=true;p.pointBlank=true;
      p.claimed={1:'throwPlus',3:'pointBlank'};}
    else if(build){p.throwPlus=true;p.claimed={1:'throwPlus'};}
    else if(pb){p.pointBlank=true;p.claimed={1:'pointBlank'};}
    return persist(p,storage);
  }
  function load(storage){
    try{
      var raw=storageOf(storage).getItem(KEY);
      if(raw==null)return migrate(storage);
      return clean(JSON.parse(raw));
    }catch(e){return fresh();}
  }
  function boardsOf(boards){
    if(boards)return {1:boards[1]===true,3:boards[3]===true,4:boards[4]===true};
    var done=function(n){
      try{return !!(root.JackSave&&JackSave.boardDone&&JackSave.boardDone(n));}
      catch(e){return false;}};
    return {1:done(1),3:done(3),4:done(4)};
  }
  /* One read for the Chair, the boards and the tests. A reward is
     available only from a real boards[] completion: old best[4]
     opens the Chair door but mints nothing, replays write the same
     boolean, and developer dives no longer write boards[1] at all
     (js/main.js). */
  function devTest(storage){
    return !storage&&root.XtrixDevTest&&root.XtrixDevTest.active()?root.XtrixDevTest:null;}
  function status(boards,storage){
    var d=devTest(storage),ov=d?d.capability():null;
    var p=ov?clean(Object.assign({v:1},ov)):load(storage),b=boardsOf(boards);
    var missing=POOL.filter(function(id){return !p[id];});
    return {throwPlus:p.throwPlus,pointBlank:p.pointBlank,faster:p.faster,flow:p.flow,
      canClaimFaster:!!(b[3]&&!p.faster),
      canClaimFlow:!!(b[4]&&!p.flow),
      claimed:{1:p.claimed[1]||null,3:p.claimed[3]||null},
      boards:b,missing:missing,
      canChoose:!!(b[1]&&!p.claimed[1]&&missing.length===2),
      canClaimBoard3:!!(b[3]&&p.claimed[1]&&!p.claimed[3]&&missing.length===1),
      board3Ability:b[3]&&p.claimed[1]&&!p.claimed[3]&&missing.length===1?missing[0]:null};
  }
  function choose(id,boards,storage){
    var st=status(boards,storage);
    if(!st.canChoose||POOL.indexOf(id)<0)return null;
    var d=devTest(storage),ov=d?d.capability():null;
    var p=ov?clean(Object.assign({v:1},ov)):load(storage);p[id]=true;p.claimed[1]=id;
    if(d)d.noteCapability(p);else persist(p,storage);
    return status(boards,storage);
  }
  function claimBoard3(boards,storage){
    var st=status(boards,storage);
    if(!st.canClaimBoard3)return null;
    var d=devTest(storage),ov=d?d.capability():null;
    var p=ov?clean(Object.assign({v:1},ov)):load(storage);
    p[st.board3Ability]=true;p.claimed[3]=st.board3Ability;
    if(d)d.noteCapability(p);else persist(p,storage);
    return status(boards,storage);
  }
  /* XTRIX ARTS (FLOW, D.L. Dec 17/18): earned after Board 4, learned in the
     Chair. Separate from the Board1/3 choice pool. */
  function claimFlow(boards,storage){
    var st=status(boards,storage);
    if(!st.canClaimFlow)return null;
    var d=devTest(storage),ov=d?d.capability():null;
    var p=ov?clean(Object.assign({v:1},ov)):load(storage);p.flow=true;
    if(d)d.noteCapability(p);else persist(p,storage);
    return status(boards,storage);
  }
  /* FASTER RUN (D.L. Dec 18): earned after Board 3, learned in
     the Chair. Separate from the Board1/3 decoy choice pool, so
     claiming it never mints or blocks the other decoy. */
  function claimFaster(boards,storage){
    var st=status(boards,storage);
    if(!st.canClaimFaster)return null;
    var d=devTest(storage),ov=d?d.capability():null;
    var p=ov?clean(Object.assign({v:1},ov)):load(storage);p.faster=true;
    if(d)d.noteCapability(p);else persist(p,storage);
    return status(boards,storage);
  }
  function has(id,storage){
    var d=devTest(storage),ov=d?d.capability():null;
    return (ov?ov[id]:load(storage)[id])===true;}
  var api={KEY:KEY,POOL:POOL,NAMES:NAMES,ALL:ALL,fresh:fresh,clean:clean,load:load,
    status:status,choose:choose,claimBoard3:claimBoard3,claimFaster:claimFaster,claimFlow:claimFlow,has:has};
  root.XtrixCapabilities=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
