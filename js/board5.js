/* BOARD 5 — RETURN TO PG + ROOFTOP RESCUE (v178, D.L. Dec 18;
   v179 jump frames match the selected coat Runner).
   After Board 4: story travel back to PG (Pleasant Grove) on the
   Ship. Skills are demonstrated like any other skill while the
   ship travels - Xtrix Arts is loaded, not revealed. The player
   chooses the next unlock back at Board 2 (the Chair), then jacks
   back in on a rescue mission: rooftop, 5 waves of enforcers,
   then the impossible jump is the getaway.
   Original lines/art only. */
"use strict";
(function(root){
  var doc=root.document;
  var PANELS=[
    {k:'ACT 5 — RETURN TO PG',img:'ship',
     lines:['OPERATOR: Developer access held. Now we go home.',
            'The ship turns for PG — Pleasant Grove. The place the freed built, deep under the noise.',
            'OPERATOR: Rest while we travel. The Chair still has work for you.']},
    {k:'ON THE SHIP — SKILLS LOADED',img:'ship',demo:true,
     lines:['OPERATOR: Same as always. I load a skill, you watch it work, then you choose.',
            'No ceremony. A tool is a tool — what matters is the hand that uses it.']},
    {k:'BOARD 2 — THE CHAIR',img:'ship',
     lines:['OPERATOR: Choose your next unlock. One choice, like every return.',
            'Then we jack back in. Somebody is trapped on a roof, and the signal is fading.']}];
  var DEMO=[
    ['THROW','Noise pulls them away.'],
    ['FASTER RUN','Faster walk. Heat builds slower. Never faster than him.'],
    ['XTRIX ARTS','Parry. Break structure. Takedown.']];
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
  function chairDoor(){
    if(!unlocked())return null;
    var snap=null;
    try{snap=JSON.parse(root.localStorage.getItem('xtrix-pg-choice')||'null');}catch(e){}
    var ready=!claimable()||(snap!=null&&ownedCount()>snap);
    return {ready:ready,
      label:ready?'JACK IN — ROOFTOP RESCUE':
        'CHOOSE YOUR NEXT UNLOCK FIRST',
      sub:ready?'A trapped Runner. Five waves. Then the jump.':
        'Open CAPABILITY, learn one skill, then jack in.'};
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
      if(p.demo){
        var row=el('div','');
        row.style.cssText='display:flex;gap:10px;flex-wrap:wrap;justify-content:center';
        DEMO.forEach(function(d,di){
          var c=el('div','');
          c.style.cssText='border:1px solid rgba(70,255,122,.5);background:rgba(0,24,12,.85);'+
            'padding:12px 16px;min-width:170px;opacity:.25;transition:opacity .5s';
          c.innerHTML='<b style="letter-spacing:.14em;color:#9dffbe"></b>'+
            '<p style="margin:6px 0 0;font-size:14px"></p>'+
            '<small style="color:#46ff7a">DEMONSTRATED ✓</small>';
          c.querySelector('b').textContent=d[0];
          c.querySelector('p').textContent=d[1];
          row.appendChild(c);
          setTimeout(function(){c.style.opacity='1';},350*(di+1));
        });
        o.appendChild(row);
      }
      o.appendChild(btn(i<PANELS.length-1?'CONTINUE ▸':'TO THE CHAIR ▸',
        function(){
          i++;
          if(i<PANELS.length){show();return;}
          o.remove();
          try{root.localStorage.setItem('xtrix-pg-choice',
            JSON.stringify(ownedCount()));}catch(e){}
          if(root.XtrixBoard2&&XtrixBoard2.returnToChair)
            XtrixBoard2.returnToChair(4);
          else if(root.XtrixBoard2&&XtrixBoard2.open)
            XtrixBoard2.open('Choose your next unlock. Then the roof.',true);
        }));
    }
    show();return true;
  }
  function rooftop(){
    var door=chairDoor();
    if(!door||!door.ready)return false;
    var enter=function(){
      var load=root.XtrixBoard4&&XtrixBoard4.load?
        XtrixBoard4.load():Promise.resolve(!!root.XtrixDevFight);
      load.then(function(ok){
        if(ok&&root.XtrixDevFight&&XtrixDevFight.openRooftop)
          XtrixDevFight.openRooftop({onWin:jump});
      });
    };
    if(root.XtrixJackInTransition)root.XtrixJackInTransition(enter,{fast:true});
    else enter();
    return true;
  }
  /* THE JUMP: waves done, signal free, no phone on this roof.
     Hold BELIEVE to steady, release to jump the gap. Sprite frames
     coil -> launch -> flight -> landing roll across to the next
     roof, where the phone rings. */
  function jumpFrames(){
    var art=root.XTRIX_BOARD5_ART||{};
    var id=root.XtrixCharacters&&XtrixCharacters.runnerId?
      XtrixCharacters.runnerId():'runnerM';
    if(art.jump&&!Array.isArray(art.jump))
      return art.jump[id]||art.jump.runnerM||[];
    return art.jump||[];
  }
  function jump(){
    var art=root.XTRIX_BOARD5_ART||{};
    var frames=jumpFrames();
    var o=overlay();o.style.justifyContent='flex-start';o.style.padding='0';
    var stage=el('div','');
    stage.style.cssText='position:relative;width:100%;height:100%;overflow:hidden;background:#04140c';
    if(art.roof){var bg=doc.createElement('img');bg.alt='';
      bg.src=art.roof;
      bg.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.92';
      stage.appendChild(bg);}
    var title=el('p','','THE JUMP');
    title.style.cssText='position:absolute;top:18px;left:0;right:0;letter-spacing:.4em;'+
      'color:#d6ffe0;font:700 22px "Share Tech Mono",monospace;text-shadow:0 2px 12px #000;margin:0';
    stage.appendChild(title);
    var line=el('p','','OPERATOR: No phone on this roof. The next one is across. Do not think about the distance.');
    line.style.cssText='position:absolute;top:56px;left:8%;right:8%;font-size:18px;'+
      'text-shadow:0 2px 10px #000;margin:0';
    stage.appendChild(line);
    var spr=doc.createElement('img');spr.alt='Runner jump';
    if(frames[0])spr.src=frames[0];
    spr.style.cssText='position:absolute;left:12%;bottom:16%;height:34vh;'+
      'filter:drop-shadow(0 10px 18px rgba(0,0,0,.7))';
    stage.appendChild(spr);
    var meter=el('div','');
    meter.style.cssText='position:absolute;left:50%;transform:translateX(-50%);'+
      'bottom:13%;width:min(420px,70vw);height:12px;border:1px solid rgba(70,255,122,.7);'+
      'background:rgba(0,0,0,.55)';
    var fill=el('i','');fill.style.cssText='display:block;height:100%;width:0;background:#46ff7a';
    meter.appendChild(fill);stage.appendChild(meter);
    var hold=btn('HOLD — BELIEVE',function(){});
    hold.style.cssText+=';position:absolute;left:50%;transform:translateX(-50%);bottom:4%';
    stage.appendChild(hold);
    o.appendChild(stage);
    var charge=0,holding=false,done=false,raf=0,last=0;
    function tick(ts){
      if(done)return;
      var dt=Math.min(.05,(ts-last)/1000||.016);last=ts;
      if(holding)charge=Math.min(1,charge+dt/1.1);
      fill.style.width=(charge*100)+'%';
      if(charge>=1){leap();return;}
      raf=root.requestAnimationFrame(tick);
    }
    function leap(){
      if(done)return;done=true;
      if(raf)root.cancelAnimationFrame(raf);
      hold.remove();meter.remove();
      line.textContent='OPERATOR: There it is. Go.';
      var t0=null;
      function anim(ts){
        if(!t0)t0=ts;
        var t=Math.min(1,(ts-t0)/1900);
        var x=12+t*62, y=16+Math.sin(t*Math.PI)*34;
        spr.style.left=x+'%';spr.style.bottom=y+'%';
        spr.style.height=(34-Math.sin(t*Math.PI)*6)+'vh';
        if(frames.length){
          var f=t<.18?1:t<.82?2:3;
          if(frames[f]&&spr.src!==frames[f])spr.src=frames[f];
        }
        if(t<1){root.requestAnimationFrame(anim);return;}
        land();
      }
      root.requestAnimationFrame(anim);
    }
    function land(){
      line.textContent='OPERATOR: You made it. The phone is ringing. Bring them home to PG.';
      if(root.JackSave&&JackSave.completeBoard)JackSave.completeBoard(5);
      if(root.XtrixStory&&XtrixStory.freePeople)XtrixStory.freePeople(1,5);
      try{root.localStorage.removeItem('xtrix-pg-choice');}catch(e){}
      var end=btn('BOARD 5 COMPLETE — RETURN ▸',function(){
        o.remove();
        if(root.refreshBoard5Gate)root.refreshBoard5Gate();
      });
      end.style.cssText+=';position:absolute;left:50%;transform:translateX(-50%);bottom:4%';
      stage.appendChild(end);
    }
    hold.addEventListener('pointerdown',function(e){
      e.preventDefault();holding=true;last=0;
      raf=root.requestAnimationFrame(tick);});
    hold.addEventListener('pointerup',function(){
      holding=false;
      if(charge>=.55)leap();
      else line.textContent='OPERATOR: Not yet. Steady. Hold it, and mean it.';
    });
    hold.addEventListener('pointerleave',function(){holding=false;});
    return true;
  }
  root.XtrixBoard5={unlocked:unlocked,start:start,rooftop:rooftop,
    chairDoor:chairDoor,jump:jump,jumpFrames:jumpFrames,PANELS:PANELS,DEMO:DEMO};
})(typeof window!=="undefined"?window:globalThis);
