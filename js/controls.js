/* Jack In — keyboard + touch controls */
"use strict";
  document.addEventListener('keydown',function(e){
    /* typing in the elevator terminal (or any field) is not gameplay */
    if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;
    if(!overlay.classList.contains('open'))return;
    if(window.JackPause&&JackPause.paused)return;
    keys[e.code]=true;
    if(gameRunning){
      if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space'].indexOf(e.code)>=0)e.preventDefault();
      /* Board 1 left/right only: Up/Down/W/S do not move; H hides. */
      /* Double-tap left/right dashes (Board 1 horizontal only);
         gamepad RT sends the same double-tap. */
      if(!e.repeat&&(e.code==='ArrowLeft'||e.code==='ArrowRight'||
          e.code==='KeyA'||e.code==='KeyD')){
        var dir=(e.code==='ArrowLeft'||e.code==='KeyA')?-1:1,nowD=Date.now();
        if(window.__lastDashTap&&window.__lastDashTap.dir===dir&&
           nowD-window.__lastDashTap.t<300&&P&&!P.hidden&&!transition)
          withEngine(function(S){E.dashPlayer(S,dir,0);});
        window.__lastDashTap={dir:dir,t:nowD};
      }
      if(e.code==='KeyH'&&!e.repeat)toggleHide();
      if(e.code==='KeyF'&&!e.repeat)throwDecoy();
      if((e.code==='KeyC'||e.code==='KeyV')&&!e.repeat)toggleCodeVision();
    }
  });
  document.addEventListener('keyup',function(e){keys[e.code]=false;});
  overlay.addEventListener('contextmenu',function(e){e.preventDefault();});
  overlay.addEventListener('selectstart',function(e){e.preventDefault();});
  var holdPointers={};
  function clearInput(){
    keys={};touch.l=touch.r=touch.s=touch.spr=false;touch.jx=touch.jy=0;if(window.__mcJoy)window.__mcJoy.clear();holdPointers={};
    var held=document.querySelectorAll('.touch-controls button.held');
    for(var i=0;i<held.length;i++)held[i].classList.remove('held');
  }
  window.addEventListener('blur',clearInput);
  document.addEventListener('visibilitychange',function(){if(document.hidden)clearInput();});
  function bindHold(id,prop){
    var el=document.getElementById(id);if(!el)return;
    function on(e){e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(err){}
      (holdPointers[prop]||(holdPointers[prop]={}))[e.pointerId]=true;
      touch[prop]=true;el.classList.add('held');}
    function off(e){var m=holdPointers[prop];if(m&&e&&e.pointerId!=null)delete m[e.pointerId];
      if(m&&Object.keys(m).length)return; /* another finger still holds it */
      touch[prop]=false;el.classList.remove('held');}
    el.addEventListener('pointerdown',on);
    el.addEventListener('pointerup',off);
    el.addEventListener('pointercancel',off);
    el.addEventListener('lostpointercapture',off);
  }
  bindHold('tS','s');bindHold('tSpr','spr');
  /* Shared fight joystick (js/move-controller.js) replaces ◀ ▶ */
  (function(){var z=document.getElementById('moveJoy');
    if(z&&window.XtrixMove)window.__mcJoy=XtrixMove.attach(z,{
      onVector:function(x,y){touch.jx=x;touch.jy=y;},
      onDash:function(x,y){if(gameRunning&&P&&!P.hidden&&!transition)
        if(x)withEngine(function(S){E.dashPlayer(S,x,0);});}});})();
  function bindTap(el,fn){
    if(!el)return;
    var lastDown=0;
    /* v351 (D.L. phone): one tap must land. touchstart fallback for
       Android shells that drop pointer events (same fix as Settings
       v319), deduped so touchstart+pointerdown+click = ONE toggle,
       never a double-toggle back out. Press feedback via .held. */
    function go(e){if(e)e.preventDefault();
      var now=Date.now();if(now-lastDown<350)return;lastDown=now;
      el.classList.add('held');setTimeout(function(){el.classList.remove('held');},180);
      fn();}
    el.addEventListener('pointerdown',go);
    el.addEventListener('touchstart',go,{passive:false});
    /* suppress only the click that immediately follows the press —
       a later keyboard Enter/Space click must still fire */
    el.addEventListener('click',function(){if(Date.now()-lastDown<600)return;go();});
  }
  bindTap(document.getElementById('tH'),toggleHide);
  bindTap(document.getElementById('tT'),throwDecoy);
  bindTap(document.getElementById('tC'),toggleCodeVision);
