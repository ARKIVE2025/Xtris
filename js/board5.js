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
  function legacyJump(roofNo){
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
  /* v187 Option A integrated run-jump (Cliff spec, D.L. approved):
     ONE test roof first - the roof 1 -> roof 2 gap. Run-up speed
     carries into the jump; real gap, gravity, coyote/buffer,
     short hop, capped air steer, landing roll, ledge retry.
     Roofs 2-5 keep the old jump until D.L. phone verdict. */
  var RUN_JUMP={gap:180,edgeX:760,nextX:940,topY:500,spawnX:180,
    checkpointX:500,runStart:245,runMax:340,runBuild:95,
    jumpVel:800,gravity:1750,fallGravity:2363,coyote:.12,buffer:.15,
    airSteer:300,airCap:360,shortHopVel:360};
  function simulateJump(vx){
    var x=0,y=0,vy=-RUN_JUMP.jumpVel,t=0,peak=0,dt=1/240;
    while(t<3){vy+=(vy<0?RUN_JUMP.gravity:RUN_JUMP.fallGravity)*dt;
      x+=vx*dt;y+=vy*dt;t+=dt;if(y<peak)peak=y;
      if(y>=0&&t>.1)break;}
    return {range:Math.round(x),airtime:+t.toFixed(2),
      height:Math.round(-peak)};
  }
  var rooftopSpritesPromise=null;
  function loadRooftopSprites(){
    if(root.XTRIX_ROOFTOP_SPRITES)return Promise.resolve(root.XTRIX_ROOFTOP_SPRITES);
    if(rooftopSpritesPromise)return rooftopSpritesPromise;
    rooftopSpritesPromise=new Promise(function(resolve){
      var s=doc.createElement('script');
      s.src='assets/rooftop-sprites/sprites-data.js?v=187';
      s.onload=function(){resolve(root.XTRIX_ROOFTOP_SPRITES||null);};
      s.onerror=function(){resolve(null);};
      doc.head.appendChild(s);
    });
    return rooftopSpritesPromise;
  }
  function integratedJump(){
    var o=overlay();o.style.justifyContent='flex-start';o.style.padding='0';
    var stage=el('div','');
    stage.style.cssText='position:relative;width:100%;height:100%;overflow:hidden;background:#03120b';
    var cv=doc.createElement('canvas');cv.width=1280;cv.height=720;
    cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
    stage.appendChild(cv);
    var title=el('p','','THE JUMP 1 / 5 — TEST ROOF');
    title.style.cssText='position:absolute;top:14px;left:0;right:0;letter-spacing:.34em;color:#d6ffe0;font:700 21px "Share Tech Mono",monospace;text-shadow:0 2px 12px #000;margin:0;z-index:5;text-align:center';
    stage.appendChild(title);
    var line=el('p','','OPERATOR: Run. Build speed, hit the edge, jump. Believe it on the run — not standing still.');
    line.style.cssText='position:absolute;top:48px;left:8%;right:8%;font-size:18px;text-shadow:0 2px 10px #000;margin:0;z-index:5;text-align:center';
    stage.appendChild(line);
    function ctl(text,css){var b=btn(text,function(){});
      b.style.cssText+=';position:absolute;z-index:6;touch-action:none;user-select:none;-webkit-user-select:none;'+css;
      stage.appendChild(b);return b;}
    var leftBtn=ctl('◀','left:3%;bottom:4%;width:84px;height:84px;border-radius:50%;padding:0');
    var rightBtn=ctl('RUN ▶','left:calc(3% + 100px);bottom:4%;width:104px;height:84px;border-radius:50%;padding:0');
    var jumpBtn=ctl('JUMP','right:4%;bottom:4%;width:118px;height:118px;border-radius:50%;padding:0;font-size:22px;background:#0a4d24');
    var exitBtn=ctl('EXIT','left:3%;top:14px;min-height:40px;padding:8px 14px');
    o.appendChild(stage);
    var g=cv.getContext('2d');
    var imgs={},sprites=null;
    loadRooftopSprites().then(function(data){
      sprites=data||{};
      Object.keys(sprites).forEach(function(k){
        var im=new Image();im.src=sprites[k];imgs[k]=im;});
    });
    var runnerId=(root.XtrixCharacters&&XtrixCharacters.runnerId)?
      XtrixCharacters.runnerId():'runnerM';
    var sex=runnerId==='runnerF'?'f':'m';
    var P={x:RUN_JUMP.spawnX,y:RUN_JUMP.topY,vx:0,vy:0,ground:true,
      coyote:0,buffer:0,roll:0,ledge:0,face:1,attempts:1,done:false};
    var input={left:false,right:false,jump:false};
    var cam=0,raf=0,last=0,closed=false;
    function cleanup(){closed=true;if(raf)root.cancelAnimationFrame(raf);
      doc.removeEventListener('keydown',onKey);
      doc.removeEventListener('keyup',onKey);o.remove();}
    exitBtn.addEventListener('click',cleanup);
    function pressJump(){P.buffer=RUN_JUMP.buffer;input.jump=true;}
    function releaseJump(){input.jump=false;
      if(!P.ground&&P.vy<-RUN_JUMP.shortHopVel)P.vy=-RUN_JUMP.shortHopVel;}
    function bindHold(b,on,off){
      b.addEventListener('pointerdown',function(e){e.preventDefault();
        try{b.setPointerCapture(e.pointerId);}catch(err){}on();});
      ['pointerup','pointercancel','pointerleave'].forEach(function(ev){
        b.addEventListener(ev,function(e){e.preventDefault();off();});});
    }
    bindHold(leftBtn,function(){input.left=true;},function(){input.left=false;});
    bindHold(rightBtn,function(){input.right=true;},function(){input.right=false;});
    bindHold(jumpBtn,pressJump,releaseJump);
    function onKey(e){
      var down=e.type==='keydown';
      if(e.key==='ArrowRight'||e.key==='d'||e.key==='D'){input.right=down;e.preventDefault();}
      else if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A'){input.left=down;e.preventDefault();}
      else if(e.key===' '||e.key==='ArrowUp'||e.key==='w'||e.key==='W'){
        e.preventDefault();if(down&&!e.repeat)pressJump();if(!down)releaseJump();}
    }
    doc.addEventListener('keydown',onKey);
    doc.addEventListener('keyup',onKey);
    function reset(checkpoint){
      P.x=checkpoint?RUN_JUMP.checkpointX:RUN_JUMP.spawnX;
      P.y=RUN_JUMP.topY;P.vx=0;P.vy=0;P.ground=true;P.roll=0;P.ledge=0;
      line.textContent='OPERATOR: Ledge. I have you — back to the run-up. More speed this time.';
    }
    function step(dt){
      if(P.done)return;
      if(P.ledge>0){P.ledge-=dt;if(P.ledge<=0)reset(true);return;}
      if(P.buffer>0)P.buffer-=dt;
      if(P.coyote>0)P.coyote-=dt;
      var dir=(input.right?1:0)-(input.left?1:0);
      if(P.ground){
        if(dir>0){P.face=1;
          if(P.vx<RUN_JUMP.runStart)P.vx=Math.min(RUN_JUMP.runStart,P.vx+900*dt);
          else P.vx=Math.min(RUN_JUMP.runMax,P.vx+RUN_JUMP.runBuild*dt);}
        else if(dir<0){P.face=-1;P.vx=Math.max(-RUN_JUMP.runStart,P.vx-900*dt);}
        else{P.vx-=P.vx*Math.min(1,8*dt);if(Math.abs(P.vx)<4)P.vx=0;}
        if(P.roll>0){P.roll-=dt;P.vx*=Math.max(0,1-2.2*dt);}
      }else if(dir){
        P.vx=Math.max(-RUN_JUMP.airCap,Math.min(RUN_JUMP.airCap,
          P.vx+dir*RUN_JUMP.airSteer*dt));P.face=dir;
      }
      if(P.buffer>0&&(P.ground||P.coyote>0)){
        P.vy=-RUN_JUMP.jumpVel;P.ground=false;P.coyote=0;P.buffer=0;P.roll=0;
        line.textContent='OPERATOR: There — carry it across.';
      }
      var wasGround=P.ground;
      P.x+=P.vx*dt;
      if(P.x<40){P.x=40;P.vx=Math.max(0,P.vx);}
      if(!P.ground){
        P.vy+=(P.vy<0?RUN_JUMP.gravity:RUN_JUMP.fallGravity)*dt;
        P.y+=P.vy*dt;
        if(P.vy>=0&&P.y>=RUN_JUMP.topY&&
           (P.x<=RUN_JUMP.edgeX||P.x>=RUN_JUMP.nextX)){
          P.y=RUN_JUMP.topY;P.vy=0;P.ground=true;
          if(P.x>=RUN_JUMP.nextX&&!P.done){
            P.done=true;P.roll=.45;
            line.textContent='OPERATOR: Landed. Roof 2 — they know you are coming. Fight.';
            var next=btn('ROOF 2 — WAVE 2 ▸',function(){cleanup();roof(2);});
            next.style.cssText+=';position:absolute;left:50%;transform:translateX(-50%);bottom:5%;z-index:7';
            stage.appendChild(next);
          }
        }else if(P.y>RUN_JUMP.topY+150){
          P.ledge=.8;P.attempts++;
          P.x=Math.min(P.x,RUN_JUMP.nextX-18);P.y=RUN_JUMP.topY+118;P.vx=0;P.vy=0;
        }
      }else{
        P.y=RUN_JUMP.topY;
        if(P.x>RUN_JUMP.edgeX&&P.x<RUN_JUMP.nextX){
          P.ground=false;P.vy=0;if(wasGround)P.coyote=RUN_JUMP.coyote;
        }
      }
      var desired=Math.max(0,Math.min(720,P.x-420));
      cam+=(desired-cam)*Math.min(1,7*dt);
    }
    function drawImg(key,x,yBottom,h,flip){
      var im=imgs[key];
      if(!im||!im.complete||!im.naturalWidth)return false;
      var w=h*im.naturalWidth/im.naturalHeight;
      g.save();g.translate(x-cam,yBottom);
      if(flip)g.scale(-1,1);
      g.drawImage(im,-w/2,-h,w,h);g.restore();return true;
    }
    function roofBlock(x0,x1){
      /* facade + slab; sprite first, code fallback keeps edges readable */
      g.fillStyle='#062015';g.fillRect(x0-cam,RUN_JUMP.topY,x1-x0,220);
      for(var wx=x0+36;wx<x1-30;wx+=74)for(var wy=0;wy<3;wy++){
        g.fillStyle=(wx+wy)%3?'rgba(55,224,255,.20)':'rgba(255,210,74,.28)';
        g.fillRect(wx-cam,RUN_JUMP.topY+52+wy*52,34,26);}
      var drew=false;
      for(var sx=x0+110;sx<x1;sx+=220)
        drew=drawImg('roof-slab-mid',sx,RUN_JUMP.topY+34,96)||drew;
      if(!drew){g.fillStyle='#123a28';
        g.fillRect(x0-cam,RUN_JUMP.topY-14,x1-x0,34);}
      g.fillStyle='rgba(70,255,122,.85)';
      g.fillRect(x0-cam,RUN_JUMP.topY-3,x1-x0,4);
    }
    function draw(){
      var grad=g.createLinearGradient(0,0,0,720);
      grad.addColorStop(0,'#041a10');grad.addColorStop(.65,'#07271a');
      grad.addColorStop(1,'#020805');g.fillStyle=grad;g.fillRect(0,0,1280,720);
      var far=imgs['skyline-far'],mid=imgs['skyline-mid'];
      if(far&&far.complete&&far.naturalWidth)
        g.drawImage(far,-cam*.18,120,1600,393);
      if(mid&&mid.complete&&mid.naturalWidth)
        g.drawImage(mid,-cam*.42,300,1600,244);
      drawImg('roof-water-tower',330,RUN_JUMP.topY-6,210);
      drawImg('roof-antenna',1500,RUN_JUMP.topY-6,240);
      roofBlock(-80,RUN_JUMP.edgeX);
      roofBlock(RUN_JUMP.nextX,2020);
      drawImg('roof-slab-right-edge',RUN_JUMP.edgeX-42,RUN_JUMP.topY+34,104);
      drawImg('roof-slab-left-edge',RUN_JUMP.nextX+42,RUN_JUMP.topY+34,104);
      drawImg('roof-parapet',360,RUN_JUMP.topY-2,54);
      drawImg('roof-parapet',1320,RUN_JUMP.topY-2,54);
      drawImg('roof-ac-unit',250,RUN_JUMP.topY-2,92);
      drawImg('roof-vent',560,RUN_JUMP.topY-2,72);
      drawImg('roof-crates',1180,RUN_JUMP.topY-2,84);
      drawImg('roof-skylight',1450,RUN_JUMP.topY-2,62);
      /* gap edge highlights must read at phone scale */
      g.fillStyle='#ffd24a';
      g.fillRect(RUN_JUMP.edgeX-cam-4,RUN_JUMP.topY-8,8,54);
      g.fillRect(RUN_JUMP.nextX-cam-4,RUN_JUMP.topY-8,8,54);
      g.fillStyle='rgba(255,210,74,.9)';g.font='700 17px "Share Tech Mono",monospace';
      g.textAlign='center';
      g.fillText('GAP '+RUN_JUMP.gap,(RUN_JUMP.edgeX+RUN_JUMP.nextX)/2-cam,RUN_JUMP.topY+76);
      var pose=P.ledge>0?'ledge-grab':P.roll>0?'landing-roll':
        !P.ground?(P.vy<0?'flight':'fall'):'takeoff';
      if(!drawImg('runner-'+sex+'-'+pose,P.x,P.y,228,P.face<0)){
        g.fillStyle='#0b0f0c';g.strokeStyle='#46ff7a';g.lineWidth=3;
        g.beginPath();g.ellipse(P.x-cam,P.y-104,34,104,0,0,Math.PI*2);
        g.fill();g.stroke();
      }
      g.fillStyle='rgba(214,255,224,.92)';
      g.font='700 18px "Share Tech Mono",monospace';g.textAlign='left';
      g.fillText('SPEED '+Math.round(Math.abs(P.vx))+' / '+RUN_JUMP.runMax+
        '   ATTEMPT '+P.attempts,28,112);
      if(P.ground&&P.x>RUN_JUMP.edgeX-260&&P.x<RUN_JUMP.edgeX)
        {g.fillStyle='#ffd24a';g.textAlign='center';
         g.fillText('JUMP AT THE EDGE',RUN_JUMP.edgeX-cam,RUN_JUMP.topY-150);}
    }
    function frame(ts){
      if(closed)return;
      var dt=Math.min(.033,last?(ts-last)/1000:.016);last=ts;
      var sub=Math.max(1,Math.ceil(dt/(1/120)));
      for(var i=0;i<sub;i++)step(dt/sub);
      draw();raf=root.requestAnimationFrame(frame);
    }
    raf=root.requestAnimationFrame(frame);
    return true;
  }
  function jump(roofNo){
    roofNo=Math.max(1,Math.min(5,roofNo||5));
    if(roofNo===1)return integratedJump();
    return legacyJump(roofNo);
  }
  root.XtrixBoard5={unlocked:unlocked,start:start,rooftop:rooftop,roof:roof,
    chairDoor:chairDoor,lessonPending:lessonPending,jump:jump,integratedJump:integratedJump,RUN_JUMP:RUN_JUMP,simulateJump:simulateJump,jumpFrames:jumpFrames,PANELS:PANELS,DEMO:DEMO};
})(typeof window!=="undefined"?window:globalThis);
