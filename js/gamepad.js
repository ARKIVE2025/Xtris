/* XTRIX Xbox / standard gamepad support (D.L. Dec 19 2026).
   Polls the Gamepad API and translates to the game's existing
   keyboard input, so every board keeps its own rules: Board 1 +
   illusion stay left/right only (their handlers ignore up/down),
   Board 3/fight boards keep lanes. Menus: dpad/stick moves focus,
   A confirms, B/Back goes back, Start pauses.
   Xbox layout: left stick/dpad move · A jump/interact/hack (hold)
   X punch/scramble · Y kick/hide · B grab-takedown/code vision
   LB block/run (hold) · RB scramble/burst · LT code vision
   RT dash · Start pause · Back back. Pure map exported for tests. */
"use strict";
(function(root){
  var DEAD=0.35;
  /* button index -> action name (standard mapping) */
  var BUTTONS={0:'confirm',1:'grab',2:'punch',3:'kick',4:'block',
    5:'scramble',6:'code',7:'dash',8:'back',9:'pause'};
  function axisDir(x,y){
    return {left:x<-DEAD,right:x>DEAD,up:y<-DEAD,down:y>DEAD};
  }
  function padState(pad){
    if(!pad)return null;
    var b=function(i){var v=pad.buttons&&pad.buttons[i];
      return !!(v&&(v.pressed||v.value>0.4));};
    var d=axisDir(pad.axes&&pad.axes[0]||0,pad.axes&&pad.axes[1]||0);
    if(b(14))d.left=true;if(b(15))d.right=true;
    if(b(12))d.up=true;if(b(13))d.down=true;
    var acts={};
    for(var i in BUTTONS)acts[BUTTONS[i]]=b(Number(i));
    return {dir:d,acts:acts};
  }
  root.XtrixGamepad={BUTTONS:BUTTONS,axisDir:axisDir,padState:padState,DEAD:DEAD};
  if(typeof module!=='undefined'&&module.exports)module.exports=root.XtrixGamepad;
  var doc=root.document;
  if(!doc||!root.navigator||!root.navigator.getGamepads)return;

  function key(code,down){
    var e;
    try{e=new root.KeyboardEvent(down?'keydown':'keyup',
      {code:code,key:code,bubbles:true,cancelable:true});}
    catch(err){e=doc.createEvent('Event');
      e.initEvent(down?'keydown':'keyup',true,true);e.code=code;}
    doc.dispatchEvent(e);
  }
  function fightOpen(){
    var els=doc.querySelectorAll('.df-board4,.df-roof,.df-arena,.dev-fight');
    for(var i=0;i<els.length;i++)
      if(els[i].offsetParent!==null||els[i].getClientRects().length)return els[i];
    return null;
  }
  function runningOpen(){
    var o=doc.getElementById('overlay');
    return !!(o&&o.classList.contains('open'));
  }
  function board3Open(){
    var els=doc.querySelectorAll('#board3');
    for(var i=0;i<els.length;i++)
      if(!els[i].classList.contains('hidden')&&els[i].getClientRects().length)return true;
    return false;
  }
  function inGame(){return !!(fightOpen()||runningOpen()||board3Open());}
  function visible(el){
    return el&&!el.disabled&&el.getClientRects&&el.getClientRects().length&&
      root.getComputedStyle(el).visibility!=='hidden';
  }
  function focusables(){
    var els=doc.querySelectorAll('button,a[href],input,select,[tabindex]');
    var out=[];
    for(var i=0;i<els.length;i++)if(visible(els[i]))out.push(els[i]);
    return out;
  }
  function navFocus(dx,dy){
    var list=focusables();if(!list.length)return;
    var cur=doc.activeElement,idx=list.indexOf(cur);
    if(idx<0){list[0].focus();return;}
    var r=cur.getBoundingClientRect(),best=null,bestScore=1e18;
    list.forEach(function(el){
      if(el===cur)return;
      var q=el.getBoundingClientRect();
      var vx=(q.left+q.width/2)-(r.left+r.width/2);
      var vy=(q.top+q.height/2)-(r.top+r.height/2);
      if(dx&&Math.sign(vx)!==dx)return;
      if(dy&&Math.sign(vy)!==dy)return;
      var score=Math.abs(dx?vx:vy)+2*Math.abs(dx?vy:vx);
      if(score<bestScore){bestScore=score;best=el;}
    });
    if(best)best.focus();
    else{var n=list[(idx+(dx+dy>0?1:-1)+list.length)%list.length];n.focus();}
  }
  function backAction(){
    key('Escape',true);key('Escape',false);
  }
  var prev=null,heldKeys={},navCooldown=0;
  function setKey(code,on){
    if(!!heldKeys[code]===on)return;
    heldKeys[code]=on;key(code,on);
  }
  function tap(code){key(code,true);key(code,false);}
  function dash(dir){
    /* Double-tap the held direction: fight boards dash on it,
       running boards dash via controls/board3 double-tap. */
    var code=dir.left?'ArrowLeft':dir.right?'ArrowRight':
      dir.up?'ArrowUp':dir.down?'ArrowDown':'ArrowRight';
    setKey(code,false);
    tap(code);
    setTimeout(function(){key(code,true);key(code,false);},60);
  }
  function frame(){
    root.requestAnimationFrame(frame);
    var pads=root.navigator.getGamepads(),pad=null;
    for(var i=0;i<pads.length;i++)if(pads[i]&&pads[i].connected){pad=pads[i];break;}
    if(!pad){if(prev){for(var c in heldKeys)setKey(c,false);prev=null;}return;}
    var s=padState(pad),game=inGame(),fight=!!fightOpen();
    var was=prev||{dir:{},acts:{}};
    if(game){
      setKey('ArrowLeft',s.dir.left);setKey('ArrowRight',s.dir.right);
      setKey('ArrowUp',s.dir.up);setKey('ArrowDown',s.dir.down);
      /* A: jump on roof/arena, hold hack Board 4, hold search running */
      var roof=!!doc.querySelector('.df-roof');
      if(s.acts.confirm&&!was.acts.confirm&&fight&&!doc.querySelector('.df-board4'))tap('Space');
      setKey('KeyE',s.acts.confirm&&(!fight||!!doc.querySelector('.df-board4')));
      if(s.acts.punch&&!was.acts.punch)tap(fight?'KeyJ':'KeyF');
      if(s.acts.kick&&!was.acts.kick)tap(fight?'KeyK':'KeyH');
      if(s.acts.grab&&!was.acts.grab)tap(fight?'KeyL':'KeyC');
      setKey('ShiftLeft',s.acts.block); /* block in fight, run elsewhere */
      if(s.acts.scramble&&!was.acts.scramble)
        tap(fight?(doc.querySelector('.df-board4')?'KeyT':'KeyF'):'KeyF');
      if(s.acts.code&&!was.acts.code&&!fight)tap('KeyC');
      if(s.acts.dash&&!was.acts.dash)dash(s.dir);
    }else{
      for(var c2 in heldKeys)setKey(c2,false);
      var now=Date.now();
      if(now>navCooldown){
        var dx=s.dir.right?1:s.dir.left?-1:0;
        var dy=s.dir.down?1:s.dir.up?-1:0;
        if(dx||dy){navFocus(dx,dy);navCooldown=now+220;}
      }
      if(s.acts.confirm&&!was.acts.confirm){
        var a=doc.activeElement;
        if(a&&visible(a)&&/BUTTON|A|INPUT|SELECT/.test(a.tagName))a.click();
        else navFocus(0,1);
      }
      if((s.acts.grab&&!was.acts.grab)||(s.acts.back&&!was.acts.back))backAction();
    }
    if(s.acts.pause&&!was.acts.pause)tap('KeyP');
    if(game&&s.acts.back&&!was.acts.back)backAction();
    prev=s;
  }
  root.addEventListener('gamepadconnected',function(){
    var el=doc.getElementById('padStatus');
    if(el)el.textContent='🎮 Controller connected — left stick moves, A confirms, Start pauses.';
  });
  root.requestAnimationFrame(frame);
})(typeof window!=='undefined'?window:globalThis);
