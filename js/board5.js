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
     lines:['OPERATOR: The change is uploaded. Now we go home.',
            'The ship turns for PG — Pleasant Grove. The place the freed built, deep under the noise.',
            'OPERATOR: Rest while we travel. The Chair still has work for you.']},
    {k:'ON THE SHIP',img:'ship',
     lines:['OPERATOR: When we dock, sit in the Chair. I will load the fighting style — Xtrix Arts — and you will watch it work.',
            'Then a lesson. Then we jack straight back in — somebody is trapped on a roof, and the signal is fading.']}];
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
    if(lessonPending()&&!devActive())return {ready:false,lesson:true,
      label:'FINISH A CHAIR LESSON FIRST',
      sub:'Files, Terminal or Code — then straight to the roof.'};
    return {ready:true,
      label:'JACK IN — ROOFTOP RESCUE',
      sub:'Five roofs: wave, jump, repeat. Final jump to the phone.'};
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
  function roof(n){
    n=Math.max(1,Math.min(5,n||1));
    var load=root.XtrixBoard4&&XtrixBoard4.load?
      XtrixBoard4.load():Promise.resolve(!!root.XtrixDevFight);
    load.then(function(ok){
      if(ok&&root.XtrixDevFight&&XtrixDevFight.openRooftop)
        XtrixDevFight.openRooftop({roofWave:n,
          onWin:function(){jump(n);}});
    });
    return true;
  }
  function rooftop(){
    var door=chairDoor();
    if(!door||!door.ready)return false;
    var enter=function(){roof(1);};
    if(root.XtrixJackInTransition)root.XtrixJackInTransition(enter,{fast:true});
    else enter();
    return true;
  }
  function jumpFrames(){
    var art=root.XTRIX_BOARD5_ART||{};
    var id=root.XtrixCharacters&&XtrixCharacters.runnerId?
      XtrixCharacters.runnerId():'runnerM';
    if(art.jump&&!Array.isArray(art.jump))
      return art.jump[id]||art.jump.runnerM||[];
    return art.jump||[];
  }
  /* THE JUMP (v182, D.L.): parallax city moves under him and the
     player is involved - hold BELIEVE to charge, release in the
     green to launch, then steer (tap/hold left-right halves or
     arrow keys) against wind gusts onto the moving landing ring.
     Miss the ring = ledge grab, climb back, try again. No death. */
  function jump(roofNo){
    roofNo=Math.max(1,Math.min(5,roofNo||5));
    var finalJump=roofNo>=5;
    var art=root.XTRIX_BOARD5_ART||{};
    var frames=jumpFrames();
    var o=overlay();o.style.justifyContent='flex-start';o.style.padding='0';
    var stage=el('div','');
    stage.style.cssText='position:relative;width:100%;height:100%;overflow:hidden;background:#04140c';
    /* parallax layers: far roof art 0.35, mid skyline 0.65,
       foreground parapet 1.25 - all slide as he jumps over */
    var far=null,mid=null,fore=null;
    if(art.roof){far=doc.createElement('img');far.alt='';
      far.src=art.roof;
      far.style.cssText='position:absolute;top:0;left:-30%;width:170%;height:100%;object-fit:cover;opacity:.85;will-change:transform';
      stage.appendChild(far);}
    mid=el('div','');
    mid.style.cssText='position:absolute;left:-40%;bottom:18%;width:190%;height:46%;will-change:transform;pointer-events:none';
    for(var bi=0;bi<14;bi++){var bld=el('div','');
      var bh=26+((bi*37)%52);
      bld.style.cssText='position:absolute;bottom:0;left:'+(bi*7.4)+
        '%;width:5.6%;height:'+bh+'%;background:rgba(3,18,12,.88);'+
        'border-top:2px solid rgba(70,255,122,.35);'+
        'box-shadow:inset 0 0 0 1px rgba(55,224,255,.12)';
      mid.appendChild(bld);}
    stage.appendChild(mid);
    fore=el('div','');
    fore.style.cssText='position:absolute;left:-50%;bottom:0;width:210%;height:15%;'+
      'background:linear-gradient(180deg,rgba(6,32,20,.96),#020805);'+
      'border-top:3px solid rgba(70,255,122,.55);will-change:transform;pointer-events:none';
    stage.appendChild(fore);
    var title=el('p','','THE JUMP '+roofNo+' / 5'+(finalJump?' — FINAL':''));
    title.style.cssText='position:absolute;top:18px;left:0;right:0;letter-spacing:.4em;'+
      'color:#d6ffe0;font:700 22px "Share Tech Mono",monospace;text-shadow:0 2px 12px #000;margin:0;z-index:5';
    stage.appendChild(title);
    var line=el('p','',finalJump?
      'OPERATOR: Last gap. The phone is ringing across it. Hold BELIEVE, release in the green — steer onto the ring. Mind the wind.':
      'OPERATOR: Roof '+(roofNo+1)+' is across. Hold BELIEVE, release in the green — steer onto the ring. Mind the wind.');
    line.style.cssText='position:absolute;top:56px;left:8%;right:8%;font-size:18px;'+
      'text-shadow:0 2px 10px #000;margin:0;z-index:5';
    stage.appendChild(line);
    var ring=el('div','');
    ring.style.cssText='position:absolute;bottom:13.5%;width:110px;height:30px;'+
      'border:3px solid #ffd24a;border-radius:50%;transform:translateX(-50%);'+
      'box-shadow:0 0 22px rgba(255,210,74,.75),inset 0 0 18px rgba(255,210,74,.35);z-index:3';
    ring.appendChild(el('span','','LAND'));
    ring.firstChild.style.cssText='position:absolute;top:-24px;left:0;right:0;'+
      'text-align:center;color:#ffd24a;font:700 13px "Share Tech Mono",monospace;letter-spacing:.3em';
    stage.appendChild(ring);
    var windEl=el('p','','');
    windEl.style.cssText='position:absolute;top:104px;left:0;right:0;text-align:center;'+
      'color:#37e0ff;font:700 15px "Share Tech Mono",monospace;letter-spacing:.24em;'+
      'text-shadow:0 2px 10px #000;margin:0;z-index:5';
    stage.appendChild(windEl);
    var spr=doc.createElement('img');spr.alt='Runner jump';
    if(frames[0])spr.src=frames[0];
    spr.style.cssText='position:absolute;left:12%;bottom:16%;height:34vh;z-index:4;'+
      'filter:drop-shadow(0 10px 18px rgba(0,0,0,.7))';
    stage.appendChild(spr);
    var meter=el('div','');
    meter.style.cssText='position:absolute;left:50%;transform:translateX(-50%);'+
      'bottom:13%;width:min(420px,70vw);height:14px;border:1px solid rgba(70,255,122,.7);'+
      'background:linear-gradient(90deg,rgba(255,90,70,.55) 0 45%,rgba(70,255,122,.75) 45% 88%,rgba(255,210,74,.8) 88% 100%);z-index:5';
    var fill=el('i','');fill.style.cssText='display:block;height:100%;width:0;background:rgba(0,0,0,.62);border-right:3px solid #fff';
    meter.appendChild(fill);stage.appendChild(meter);
    var hold=btn('HOLD — BELIEVE',function(){});
    hold.style.cssText+=';position:absolute;left:50%;transform:translateX(-50%);bottom:4%;z-index:6';
    stage.appendChild(hold);
    var steerL=btn('◀ STEER',function(){}),steerR=btn('STEER ▶',function(){});
    steerL.style.cssText+=';position:absolute;left:4%;bottom:4%;z-index:6;display:none';
    steerR.style.cssText+=';position:absolute;right:4%;bottom:4%;z-index:6;display:none';
    stage.appendChild(steerL);stage.appendChild(steerR);
    o.appendChild(stage);
    var charge=0,holding=false,done=false,raf=0,last=0,attempts=0;
    var ringX=74,wind=0,steer=0,keys={};
    function placeRing(t){
      ringX=74+Math.sin(t*.9)*9; /* the ring drifts - aim, don't memorise */
      ring.style.left=ringX+'%';
    }
    function parallax(t){
      if(far)far.style.transform='translateX('+(-t*9)+'%)';
      mid.style.transform='translateX('+(-t*17)+'%)';
      fore.style.transform='translateX('+(-t*30)+'%)';
    }
    placeRing(0);parallax(0);
    function tick(ts){
      if(done)return;
      var dt=Math.min(.05,(ts-last)/1000||.016);last=ts;
      if(holding)charge=Math.min(1,charge+dt/1.15);
      fill.style.width=(charge*100)+'%';
      placeRing(ts/1000);
      if(charge>=1){leap();return;}
      raf=root.requestAnimationFrame(tick);
    }
    function leap(){
      if(done)return;done=true;
      if(raf)root.cancelAnimationFrame(raf);
      hold.style.display='none';meter.style.display='none';
      steerL.style.display='';steerR.style.display='';
      attempts++;
      wind=(attempts%2?1:-1)*(0.55+attempts*.12); /* gusts alternate, grow */
      windEl.textContent=wind>0?'WIND ▶▶ PUSHING RIGHT':'◀◀ WIND PUSHING LEFT';
      line.textContent='OPERATOR: There it is. Steer — land on the ring.';
      var power=charge; /* release timing = distance */
      var x=12,vx=26+power*30,vy=52,t0=null,prev=0;
      function anim(ts){
        if(!t0){t0=ts;prev=ts;}
        var dt=Math.min(.04,(ts-prev)/1000||.016);prev=ts;
        var t=(ts-t0)/1000;
        var dir=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+steer;
        vx+= (wind*7+dir*30)*dt;
        x+=vx*dt;
        var air=Math.min(1,t/1.9);
        var y=16+Math.sin(air*Math.PI)*34;
        spr.style.left=x+'%';spr.style.bottom=y+'%';
        spr.style.height=(34-Math.sin(air*Math.PI)*6)+'vh';
        parallax(air);
        placeRing(ts/1000);
        if(frames.length){
          var f=air<.18?1:air<.82?2:3;
          if(frames[f]&&spr.src!==frames[f])spr.src=frames[f];
        }
        if(air<1){root.requestAnimationFrame(anim);return;}
        if(Math.abs(x-ringX)<=6.5)land();
        else ledge(x);
      }
      root.requestAnimationFrame(anim);
    }
    function ledge(x){
      windEl.textContent='';
      line.textContent='OPERATOR: Ledge. I have you — climb back. '+
        (x<ringX?'More power, or steer right.':'Ease off, or steer left.');
      steerL.style.display='none';steerR.style.display='none';
      setTimeout(function(){
        done=false;charge=0;fill.style.width='0';
        spr.style.left='12%';spr.style.bottom='16%';spr.style.height='34vh';
        if(frames[0])spr.src=frames[0];
        parallax(0);placeRing(performance.now()/1000);
        hold.style.display='';meter.style.display='';
        last=0;raf=root.requestAnimationFrame(tick);
      },1400);
    }
    function land(){
      windEl.textContent='';
      steerL.style.display='none';steerR.style.display='none';
      if(!finalJump){
        line.textContent='OPERATOR: Landed. Roof '+(roofNo+1)+' — they know you are coming. Fight.';
        var next=btn('ROOF '+(roofNo+1)+' — WAVE '+(roofNo+1)+' \u25b8',function(){
          o.remove();roof(roofNo+1);});
        next.style.cssText+=';position:absolute;left:50%;transform:translateX(-50%);bottom:4%;z-index:6';
        stage.appendChild(next);return;
      }
      line.textContent='OPERATOR: You made it. The phone is ringing. Bring them home to PG.';
      if(root.JackSave&&JackSave.completeBoard)JackSave.completeBoard(5);
      if(root.XtrixStory&&XtrixStory.freePeople)XtrixStory.freePeople(1,5);
      if(!devActive())try{root.localStorage.removeItem('xtrix-pg-choice');
        root.localStorage.removeItem('xtrix-pg-lesson');}catch(e){}
      var end=btn('BOARD 5 COMPLETE — RETURN ▸',function(){
        o.remove();
        if(root.refreshBoard5Gate)root.refreshBoard5Gate();
      });
      end.style.cssText+=';position:absolute;left:50%;transform:translateX(-50%);bottom:4%;z-index:6';
      stage.appendChild(end);
    }
    function onKey(e){
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        keys[e.key]=e.type==='keydown';e.preventDefault();}
    }
    doc.addEventListener('keydown',onKey);
    doc.addEventListener('keyup',onKey);
    [[steerL,-1],[steerR,1]].forEach(function(pair){
      pair[0].addEventListener('pointerdown',function(e){
        e.preventDefault();steer=pair[1];});
      ['pointerup','pointerleave','pointercancel'].forEach(function(ev){
        pair[0].addEventListener(ev,function(){if(steer===pair[1])steer=0;});});
    });
    hold.addEventListener('pointerdown',function(e){
      e.preventDefault();holding=true;last=0;
      raf=root.requestAnimationFrame(tick);});
    hold.addEventListener('pointerup',function(){
      holding=false;
      if(charge>=.45)leap();
      else line.textContent='OPERATOR: Not yet. Steady. Hold it, and mean it — release in the green.';
    });
    hold.addEventListener('pointerleave',function(){holding=false;});
    raf=root.requestAnimationFrame(tick);
    return true;
  }
  root.XtrixBoard5={unlocked:unlocked,start:start,rooftop:rooftop,roof:roof,
    chairDoor:chairDoor,lessonPending:lessonPending,jump:jump,jumpFrames:jumpFrames,PANELS:PANELS,DEMO:DEMO};
})(typeof window!=="undefined"?window:globalThis);
