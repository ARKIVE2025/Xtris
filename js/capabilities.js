/* XTRIX capabilities - one earned choice, never a questionnaire
   (D.L., Dec 14 2026: "This is not a questionnaire... unlock one
   of the abilities for completing the board 1" / "User should be
   able to choose").

   CODE VISION is the only capability given at start (D.L. Dec 21 2026), shown in demonstration and listed STARTING OWNED. HIDE and basic THROW are tools, not capabilities. The two
   new capabilities are THROW+ (the full 4.5s trap, still needs
   150px) and POINT-BLANK (the basic decoy works at any distance,
   pass-by included, but no trap). Completing Board 1 earns ONE,
   chosen in the Chair; completing Board 3 unlocks selecting the
   other. Both together trap at any distance. FASTER RUN (D.L.
   Dec 18): learn it in the Chair after Board 3, like XTRIX ARTS
   after Board 4. Sprint never beats the Agent (296 vs his 297):
   walk 198, sprint heat grace 3.0s, heat rate 5.5.

   D.L. Dec 20 2026: "No capabilities are auto provided. Must be
   selected. User can always go to ship and select a capability
   based on what is unlocked per board." Unlocked != owned: a
   board completion only makes a capability selectable at the
   ship/Chair; ownership requires the player's explicit selection
   (choose / TAKE+CONFIRM / LEARN tap), recorded in claimed[] for
   the decoy pool and selected{} for FASTER RUN / XTRIX ARTS.

   State is LOCAL to this device, on purpose. The cloud save
   (js/freed.js client merge and the deployed backend sanitizer)
   carries only unlocked/best/boards/settings, so an ability field
   in jackin-save-v1 would be stripped on a cloud round trip, and
   a union merge of two devices that chose differently could grant
   both. Boards still sync, so a new device with boards[1] can
   claim the one Board 1 choice there - never both from Board 1.

   v421 (D.L. Dec 27: cross-device play): capabilities now ride
   the account cloud save (js/cloudsave.js), but NOT by union
   merge. Claims carry claimedAt stamps (stamped above, kept by
   clean()); the cloud merge decides each board slot on its own —
   the FIRST claim wins, a tie or missing stamps goes to the
   choice already on the account — so two devices that chose
   differently still can never hold both from one board. FASTER
   RUN / XTRIX ARTS are learn-once booleans and merge by union.
   See docs/CLOUD_SAVE.md. */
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
    {id:'codeVision',no:'LVL 1',name:'CODE VISION',unlock:'STARTING OWNED'},
    {id:'throw',no:'TOOL',name:'THROW',unlock:'TOOL · YOURS FROM LEVEL 1'},
    {id:'throwPlus',no:'LVL 2',name:'THROW+',unlock:'CHAIR · CHOOSE AFTER BOARD 1 OR BOARD 3'},
    {id:'pointBlank',no:'LVL 3',name:'POINT-BLANK',unlock:'CHAIR · CHOOSE AFTER BOARD 1 OR BOARD 3'},
    {id:'faster',no:'LVL 4',name:'FASTER RUN',unlock:'CHAIR · LEARN AFTER BOARD 3'},
    {id:'flow',no:'LVL 5',name:'XTRIX ARTS',unlock:'CHAIR · LEARN AFTER BOARD 4'}];
  function storageOf(s){return s||root.localStorage;}
  /* wireFu field kept only so v346 saves parse; v347 removed
     Wire Fu jumping/capability - arena Wire Fu needs no claim. */
  function fresh(){return {v:2,throwPlus:false,pointBlank:false,faster:false,flow:false,wireFu:false,claimed:{},selected:{},claimedAt:{}};}
  function clean(d){
    var p=fresh();if(!d||typeof d!=='object')return p;
    /* Decoy pool: claimed[board] IS the selection record. Owned
       without a matching claimed record was never selected (the
       old migration fabricated THROW+ from Chair 'build' done,
       and clean() used to legitimize unrecorded ownership) - it
       is stripped, and stays selectable at the ship. A claimed
       record is a real selection, so it owns. */
    if(d.claimed&&typeof d.claimed==='object')[1,3].forEach(function(b){
      var id=d.claimed[b]||d.claimed[String(b)];
      if(POOL.indexOf(id)>=0&&p.claimed[1]!==id&&p.claimed[3]!==id){
        p.claimed[b]=id;p[id]=true;p.selected[id]=true;
        /* v421: claim timestamps survive clean() for claims that
           survive — the cross-device cloud save (js/cloudsave.js)
           uses them to decide which device's either/or choice was
           FIRST when two devices chose differently. */
        var t=d.claimedAt&&(d.claimedAt[b]||d.claimedAt[String(b)]);
        if(isFinite(t)&&t>0)p.claimedAt[b]=+t;
      }});
    /* FASTER RUN / XTRIX ARTS: selected{} is the record from
       v274. A pre-v274 owned flag is ambiguous (LEARN tap vs the
       old auto-claims) - grandfather it as selected rather than
       strip a legitimately learned capability. New grants only
       happen through claimFaster/claimFlow explicit selection. */
    ['faster','flow','wireFu'].forEach(function(id){
      var sel=d.selected&&d.selected[id]===true;
      if(sel||(d.v!==2&&d[id]===true)){p[id]=true;p.selected[id]=true;}
    });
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
      else if(s.removeItem)s.removeItem('xtrix-cap-pointblank');
    }catch(e){}
    return p;
  }
  /* Legacy migration (no xtrix-capabilities-v1 yet): Chair
     'build' done is a LESSON record, not a capability selection -
     it grants nothing (root cause of auto THROW+: build done was
     read as THROW+ owned+claimed). Only the legacy point-blank
     key, which was only ever set by owning POINT-BLANK, carries
     over as a selection. Everything else stays selectable at
     the ship based on boards completed. */
  function migrate(storage){
    var s=storageOf(storage),p=fresh(),pb=false;
    try{pb=s.getItem('xtrix-cap-pointblank')==='1';}catch(e){}
    if(pb){p.pointBlank=true;p.claimed={1:'pointBlank'};
      p.selected={pointBlank:true};}
    return persist(p,storage);
  }
  function load(storage){
    try{
      var raw=storageOf(storage).getItem(KEY);
      if(raw==null)return migrate(storage);
      var parsed=JSON.parse(raw),cleaned=clean(parsed);
      /* Freeze a strip (unselected ownership removed) so no
         later reader resurrects it. */
      if(JSON.stringify(cleaned)!==JSON.stringify(parsed))
        return persist(cleaned,storage);
      return cleaned;
    }catch(e){return fresh();}
  }
  function boardsOf(boards){
    if(boards)return {1:boards[1]===true,3:boards[3]===true,4:boards[4]===true,5:boards[5]===true};
    var done=function(n){
      try{return !!(root.JackSave&&JackSave.boardDone&&JackSave.boardDone(n));}
      catch(e){return false;}};
    return {1:done(1),3:done(3),4:done(4),5:done(5)};
  }
  /* One read for the Chair, the boards and the tests. A reward is
     available only from a real boards[] completion: old best[4]
     opens the Chair door but mints nothing, replays write the same
     boolean, and developer dives no longer write boards[1] at all
     (js/main.js). */
  function devTest(storage){
    return !storage&&root.XtrixDevTest&&root.XtrixDevTest.active&&root.XtrixDevTest.active()?root.XtrixDevTest:null;}
  function status(boards,storage){
    var d=devTest(storage),ov=d?d.capability():null;
    var p=ov?clean(Object.assign({v:2},ov)):load(storage),b=boardsOf(boards);
    var missing=POOL.filter(function(id){return !p[id];});
    return {codeVision:true,throwPlus:p.throwPlus,pointBlank:p.pointBlank,faster:p.faster,flow:p.flow,wireFu:p.wireFu,
      selected:Object.assign({},p.selected),
      unlocked:{throwPlus:!!(b[1]||b[3]),pointBlank:!!(b[1]||b[3]),
        faster:!!b[3],flow:!!b[4]},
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
    var p=ov?clean(Object.assign({v:2},ov)):load(storage);p[id]=true;p.claimed[1]=id;p.selected[id]=true;
    if(!p.claimedAt)p.claimedAt={};if(!p.claimedAt[1])p.claimedAt[1]=Date.now();
    if(d)d.noteCapability(p);else persist(p,storage);
    return status(boards,storage);
  }
  function claimBoard3(boards,storage){
    var st=status(boards,storage);
    if(!st.canClaimBoard3)return null;
    var d=devTest(storage),ov=d?d.capability():null;
    var p=ov?clean(Object.assign({v:1},ov)):load(storage);
    p[st.board3Ability]=true;p.claimed[3]=st.board3Ability;p.selected[st.board3Ability]=true;
    if(!p.claimedAt)p.claimedAt={};if(!p.claimedAt[3])p.claimedAt[3]=Date.now();
    if(d)d.noteCapability(p);else persist(p,storage);
    return status(boards,storage);
  }
  /* XTRIX ARTS (FLOW, D.L. Dec 17/18): unlocked after Board 4,
     owned only when the player explicitly selects LEARN in the
     Chair. Never auto-claimed by demo/board entry. */
  function claimFlow(boards,storage){
    var st=status(boards,storage);
    if(!st.canClaimFlow)return null;
    var d=devTest(storage),ov=d?d.capability():null;
    var p=ov?clean(Object.assign({v:2},ov)):load(storage);p.flow=true;p.selected.flow=true;
    if(d)d.noteCapability(p);else persist(p,storage);
    return status(boards,storage);
  }
  /* FASTER RUN (D.L. Dec 18): unlocked after Board 3, owned only
     on explicit LEARN selection in the Chair. */
  function claimFaster(boards,storage){
    var st=status(boards,storage);
    if(!st.canClaimFaster)return null;
    var d=devTest(storage),ov=d?d.capability():null;
    var p=ov?clean(Object.assign({v:2},ov)):load(storage);p.faster=true;p.selected.faster=true;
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
