/* BOARD 5 — RETURN TO PG + ROOFTOP RESCUE (v178, D.L. Dec 18;
   v180 jump frames match the selected coat Runner; v180 flow
   corrections). After Board 4: story travel back to PG (Pleasant
   Grove) on the Ship. No developer access is granted here or on
   Board 4 - that comes only at the end of the whole game, not yet
   determined. No button to the Chair: the system moves on by
   itself to the demonstration phase in Board 2, where XTRIX ARTS
   - and only Xtrix Arts - is demonstrated (no decoy holograms,
   no Throw, no Faster Run demo) and loaded. After the
   demonstration the player must do another Chair lesson (Files,
   Terminal or Code); finishing it jacks them straight into the
   rescue - rooftop, 5 waves of enforcers, then the impossible
   jump - with no extra button or gate.
   Original lines/art only. */
"use strict";
(function(root){
  var doc=root.document;
  var PANELS=[
    {k:'ACT 5 — RETURN TO PG',img:'ship',
     lines:["OPERATOR: Pleasant Grove's counting on this. Roof to roof, don't look down.",
            'You escaped the office, learned in the Chair, hid the signal through the switchboard, and hacked the lines. Board 4 showed you the truth: Xtrix rations PG\'s power.',
            'The PG power-route signal is trapped in a rooftop relay. Carry it across the roofs to the ringing phone and transmit it to the ship.']},
    {k:'ON THE SHIP',img:'ship',
     lines:['OPERATOR: When we dock, sit in the Chair. I will load the fighting style — Xtrix Arts — and you will watch it work.',
            'Then a lesson. Then we jack straight back in — Xtrix will send enforcers to stop the transmission. Do not let them take the signal.']}];
  /* Only Xtrix Arts is demonstrated, and only after Board 4.
     Throw is not demonstrated; Faster Run needs no demonstration. */
  var DEMO=[['XTRIX ARTS','Parry. Break structure. Takedown.']];
  function devActive(){
    return !!(root.XtrixDevTest&&root.XtrixDevTest.active&&
      root.XtrixDevTest.active());}
  function unlocked(){
    var dev=root.XtrixDevTest&&root.XtrixDevTest.active&&
      root.XtrixDevTest.active()?root.XtrixDevTest:null;
    if(dev&&dev.boardDone&&dev.boardDone(4)!=null)return !!dev.boardDone(4);
    return !!(root.JackSave&&JackSave.boardDone&&JackSave.boardDone(4));
  }
  function ownedCount(){
    if(!root.XtrixCapabilities)return 0;
    var st=XtrixCapabilities.status();
    return ['throwPlus','pointBlank','faster','flow']
      .filter(function(id){return st[id];}).length;
  }
  function claimable(){
    if(!root.XtrixCapabilities)return false;
    var st=XtrixCapabilities.status();
    return !!(st.canClaimFlow||st.canClaimFaster||st.canChoose||
      st.canClaimBoard3);
  }
  /* Chair door state: after the PG story, one new unlock must be
     chosen in the Chair before the rooftop jack-in. Snapshot taken
     when the story ends; door opens when the count grows, or when
     nothing is left to claim. */
  function lessonPending(){
    try{return root.localStorage.getItem('xtrix-pg-lesson')==='pending';}
    catch(e){return false;}
  }
  function chairDoor(){
    if(!unlocked())return null;
    var snap=null;
    try{snap=JSON.parse(root.localStorage.getItem('xtrix-pg-choice')||'null');}catch(e){}
    /* v191: story/demo/lesson are Board 4 completion, never a
       Board 5 gate. Clicking Board 5 starts roof gameplay. */
    return {ready:true,
      label:'JACK IN — CARRY THE SIGNAL',
      sub:'Five roofs: carry the PG power-route signal to the phone.'};
  }
  function el(tag,cls,text){var e=doc.createElement(tag);
    if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function overlay(){var o=el('div','xtrix-board5');
    o.setAttribute('role','dialog');
    o.style.cssText='position:fixed;inset:0;z-index:60;background:#020805;'+
      'display:flex;flex-direction:column;align-items:center;justify-content:center;'+
      'gap:12px;padding:16px;text-align:center;color:#d6ffe0;'+
      'font-family:Rajdhani,system-ui,sans-serif;overflow:auto';
    doc.body.appendChild(o);return o;}
  function btn(text,fn){var b=el('button','',text);b.type='button';
    b.style.cssText='min-height:48px;padding:12px 26px;background:#062b16;'+
      'color:#9dffbe;border:1px solid rgba(70,255,122,.7);border-radius:8px;'+
      'font:700 17px Rajdhani,system-ui,sans-serif;letter-spacing:.08em;cursor:pointer';
    b.addEventListener('click',fn);return b;}
  function start(){
    if(!unlocked())return false;
    if(!devActive()&&root.XtrixFreed&&XtrixFreed.requireSignIn&&
       !XtrixFreed.requireSignIn('BOARD 5 — RETURN TO PG'))return false;
    var art=root.XTRIX_BOARD5_ART||{};
    var o=overlay(),i=0;
    function show(){
      var p=PANELS[i];o.innerHTML='';
      var k=el('p','',p.k);
      k.style.cssText='letter-spacing:.3em;color:#46ff7a;font:700 13px "Share Tech Mono",monospace;margin:0';
      o.appendChild(k);
      if(art[p.img]){var im=doc.createElement('img');im.alt='The ship traveling to PG';
        im.src=art[p.img];
        im.style.cssText='max-width:min(94vw,860px);max-height:52vh;object-fit:cover;'+
          'border:1px solid rgba(70,255,122,.4);border-radius:6px';
        o.appendChild(im);}
      p.lines.forEach(function(l){var t=el('p','',l);
        t.style.cssText='margin:0;max-width:720px;font-size:18px;line-height:1.45';
        o.appendChild(t);});
      if(i<PANELS.length-1){
        o.appendChild(btn('CONTINUE ▸',function(){i++;show();}));
      }else{
        /* No button to the Chair (D.L. Dec 18): the system moves
           to the next phase - the Xtrix Arts demonstration in
           Board 2 - by itself. */
        var wait=el('p','','THE CHAIR IS LOADING THE DEMONSTRATION…');
        wait.style.cssText='letter-spacing:.24em;color:#46ff7a;'+
          'font:700 13px "Share Tech Mono",monospace;margin:0';
        o.appendChild(wait);
        var reduced=false;
        try{reduced=!!(root.matchMedia&&
          root.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){}
        setTimeout(function(){
          o.remove();
          if(!devActive())try{root.localStorage.setItem('xtrix-pg-choice',
            JSON.stringify(ownedCount()));}catch(e){}
          if(root.XtrixBoard2&&XtrixBoard2.artsDemonstration)
            XtrixBoard2.artsDemonstration();
          else if(root.XtrixBoard2&&XtrixBoard2.returnToChair)
            XtrixBoard2.returnToChair(4);
        },reduced?700:2800);
      }
    }
    show();return true;
  }
  /* v183 D.L.: wave -> jump -> next roof, across 5 roofs.
     Clear roof n's wave, jump the gap to roof n+1, repeat;
     the final jump lands at the ringing phone. Fresh fight
     each roof (heal between roofs by landing). */
  /* v188 (D.L.): one continuous board - wave, run, jump, next
     roof fight, all in the same board with no break/screen
     between. onWin fires only at the phone after the final
     gap. */
  function level2Unlocked(){
    return !!(root.JackSave&&JackSave.boardDone&&JackSave.boardDone(5));}
  function wireFuOwned(){
    return !!(root.XtrixCapabilities&&XtrixCapabilities.has&&
      XtrixCapabilities.has('wireFu'));}
  function complete(info){
    info=info||{};var level=info.level===2?2:1;
    if(root.JackSave&&JackSave.completeBoard)JackSave.completeBoard(5);
    /* score: hits/knockdowns, time + ledge attempts cost;
       Level 2 pays more. Board score keeps best (save.js). */
    if(root.JackSave&&JackSave.recordBoardScore&&info.time>0){
      var score=Math.max(100,Math.round(
        (level===2?1500:1000)+(info.hits||0)*10+
        (info.knockdowns||0)*40-info.time*2-
        Math.max(0,(info.attempts||1)-1)*60));
      JackSave.recordBoardScore(5,info.time,score);}
    if(root.JackSave&&JackSave.recordProgress)
      JackSave.recordProgress(5,level===2?2:1);
    if(!devActive())try{root.localStorage.setItem(
      'xtrix-board5-level',String(level));}catch(e){}
    if(root.XtrixStory&&XtrixStory.freePeople)XtrixStory.freePeople(1,5);
    if(!devActive())try{root.localStorage.removeItem('xtrix-pg-choice');
      root.localStorage.removeItem('xtrix-pg-lesson');}catch(e){}
    if(root.refreshBoard5Gate)root.refreshBoard5Gate();
  }
  function roof(n,runPhase,level){
    n=Math.max(1,Math.min(5,n||1));level=level===2?2:1;
    var load=root.XtrixBoard4&&XtrixBoard4.load?
      XtrixBoard4.load():Promise.resolve(!!root.XtrixDevFight);
    load.then(function(ok){
      var opened=false;
      try{opened=!!(ok&&root.XtrixDevFight&&XtrixDevFight.openRooftop&&
        XtrixDevFight.openRooftop({roofWave:n,runPhase:!!runPhase,
          roofLevel:level,wireFu:wireFuOwned(),onWin:complete}));}catch(e){opened=false;}
      if(opened){
        /* v205: don't rely on DOM watch alone for music */
        if(root.XtrixMusic&&XtrixMusic.check)XtrixMusic.check();
      }else if(root.document){
        var b=root.document.getElementById('board5Btn');
        if(b)b.innerHTML='BOARD 5 — CARRY THE SIGNAL<small>Could not load — tap to retry</small>';
      }
    });
    return true;
  }
  /* v346: after Level 1, Board 5 offers Level 2 (same board,
     longer Wire Fu gaps). Wire Fu must be SELECTED first -
     unlocked != owned, entry never auto-grants. */
  function levelSelect(){
    var o=overlay();
    var k=el('p','','BOARD 5 — CARRY THE SIGNAL');
    k.style.cssText='letter-spacing:.3em;color:#46ff7a;font:700 13px "Share Tech Mono",monospace;margin:0';
    o.appendChild(k);
    var t=el('p','','Signal transmitted. Level 2: the same roofs, wider gaps no normal jump can cross. Wire Fu hang + dive carries you across.');
    t.style.cssText='margin:0;max-width:640px;font-size:18px;line-height:1.45';
    o.appendChild(t);
    if(!wireFuOwned()){
      o.appendChild(btn('SELECT WIRE FU AT THE SHIP',function(){
        if(root.XtrixCapabilities&&XtrixCapabilities.claimWireFu)
          XtrixCapabilities.claimWireFu();
        o.remove();levelSelect();}));
    }else{
      o.appendChild(btn('LEVEL 2 — WIRE FU GAPS ▸',function(){
        o.remove();enterRoof(2);}));
    }
    o.appendChild(btn('LEVEL 1 — CARRY THE SIGNAL',function(){
      o.remove();enterRoof(1);}));
    o.appendChild(btn('BACK',function(){o.remove();}));
    return true;}
  function enterRoof(level){
    var enter=function(){roof(1,false,level);};
    if(root.XtrixJackInTransition)root.XtrixJackInTransition(enter,{fast:true});
    else enter();return true;}
  function rooftop(){
    /* Guest gate (D.L. Dec 19): Board 5 needs Google sign-in,
       progress preserved; admin dev-test presets bypass. */
    if(!devActive()&&root.XtrixFreed&&XtrixFreed.requireSignIn&&
       !XtrixFreed.requireSignIn('BOARD 5 — CARRY THE SIGNAL'))return false;
    /* No auto capability (D.L. Dec 20): Board 4 unlocks XTRIX
       ARTS, the player selects it at the ship/Chair. Entering
       Board 5 grants nothing and never gates the roof. */
    var door=chairDoor();
    if(!door||!door.ready)return false;
    if(level2Unlocked()&&!devActive())return levelSelect();
    return enterRoof(1);
  }
  function jumpFrames(){
    var art=root.XTRIX_BOARD5_ART||{};
    var id=root.XtrixCharacters&&XtrixCharacters.runnerId?
      XtrixCharacters.runnerId():'runnerM';
    if(art.jump&&!Array.isArray(art.jump))
      return art.jump[id]||art.jump.runnerM||[];
    return art.jump||[];
  }
  /* THE JUMPS (v188, D.L. + Cliff Option A verdict wire all 5):
     integrated in the one continuous rooftop board - run-up
     speed carries in, real gaps 180/220/260/300/340, gravity,
     coyote/buffer, landing straight into the next wave, final
     gap to the ringing phone. No HOLD-BELIEVE overlay, no
     break after a wave. Physics live in dev-fight ROOF. */
  var RUN_JUMP={gaps:[180,220,260,300,340],runStart:245,runMax:340,
    runBuild:95,jumpVel:800,gravity:1750,fallGravity:2363,
    coyote:.12,buffer:.15,ledgeTol:36};
  function simulateJump(vx){
    var x=0,y=0,vy=-RUN_JUMP.jumpVel,t=0,peak=0,dt=1/240;
    while(t<3){vy+=(vy<0?RUN_JUMP.gravity:RUN_JUMP.fallGravity)*dt;
      x+=vx*dt;y+=vy*dt;t+=dt;if(y<peak)peak=y;
      if(y>=0&&t>.1)break;}
    return {range:Math.round(x),airtime:+t.toFixed(2),
      height:Math.round(-peak)};
  }
  /* DEV jump entries land in the same continuous board, wave
     already clear, running at the gap - never a separate
     jump screen. */
  function jump(roofNo){
    roofNo=Math.max(1,Math.min(5,roofNo||5));
    return roof(roofNo,true);
  }
  root.XtrixBoard5={unlocked:unlocked,start:start,rooftop:rooftop,roof:roof,
    levelSelect:levelSelect,level2Unlocked:level2Unlocked,wireFuOwned:wireFuOwned,enterRoof:enterRoof,
    chairDoor:chairDoor,lessonPending:lessonPending,jump:jump,complete:complete,RUN_JUMP:RUN_JUMP,simulateJump:simulateJump,jumpFrames:jumpFrames,PANELS:PANELS,DEMO:DEMO};
})(typeof window!=="undefined"?window:globalThis);
