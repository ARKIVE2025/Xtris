/* XTRIX shared fight movement controller (D.L., Dec 19 2026):
   ONE floating joystick for the entire game — the fight boards'
   controller (analog drag, up/down lanes, flick/double-tap dash)
   on Boards 1/3/illusion too, replacing left/right-only buttons.
   Board 4/5/arena keep their built-in copy in js/dev-fight.js;
   this module mirrors its gesture read (dashGesture/joyVector)
   so feel matches. Pure helpers exported for tests. */
"use strict";
(function(root){
  var JOY={radius:52,dead:0.16};
  function joyVector(dx,dy,radius){
    radius=radius||JOY.radius;
    var m=Math.hypot(dx,dy),dead=radius*JOY.dead;
    if(!(m>dead))return {x:0,y:0,mag:0};
    /* v380: rescale past the deadzone (like fight boards) so the
       stick eases in from 0 instead of jumping/stalling at the
       deadzone edge; full tilt still reaches exactly 1. */
    var cl=Math.min(1,(m-dead)/(radius-dead));
    return {x:dx/m*cl,y:dy/m*cl,mag:cl};
  }
  /* Flick dash: fast, mostly one axis; slow walk-drag never dashes.
     samples: [{x,y,t}] from drag start to release/move. */
  function dashGesture(samples){
    if(!samples||samples.length<2)return null;
    var a=samples[0],b=samples[samples.length-1];
    var dx=b.x-a.x,dy=b.y-a.y,dt=Math.max(1,b.t-a.t);
    var dist=Math.hypot(dx,dy);
    if(dist<34||dt>260||dist/dt<0.42)return null;
    if(Math.abs(dx)>=Math.abs(dy)*1.6)return {x:dx>0?1:-1,y:0};
    if(Math.abs(dy)>=Math.abs(dx)*1.6)return {x:0,y:dy>0?1:-1};
    return null;
  }
  var cssDone=false;
  function css(doc){
    if(cssDone||!doc||!doc.createElement)return;cssDone=true;
    var s=doc.createElement('style');
    s.textContent=
    '.mc-joyzone{position:relative;width:150px;height:150px;touch-action:none;'+
    '-webkit-user-select:none;user-select:none;flex:0 0 auto}'+
    '.mc-joybase{position:absolute;left:50%;top:50%;width:104px;height:104px;pointer-events:none;'+
    'transform:translate(-50%,-50%);border-radius:50%;'+
    'border:2px solid rgba(70,255,122,.55);background:rgba(4,18,10,.42)}'+
    '.mc-joybase.active{border-color:rgba(70,255,122,.95)}'+
    '.mc-joyknob{position:absolute;left:50%;top:50%;width:46px;height:46px;pointer-events:none;will-change:transform;'+
    'transform:translate(-50%,-50%);border-radius:50%;'+
    'background:rgba(70,255,122,.28);border:2px solid rgba(157,255,190,.8)}'+
    '.mc-joylabel{position:absolute;left:50%;bottom:2px;transform:translateX(-50%);pointer-events:none;'+
    'font:10px monospace;letter-spacing:.18em;color:rgba(214,255,224,.75)}';
    (doc.head||doc.body).appendChild(s);
  }
  /* attach(zone, {onVector(x,y), onDash(x,y)}) -> {clear(),destroy()}
     Double-tap a direction (two quick taps offset that way) also
     dashes, matching the arena; accidental guards: tap must land
     >18px off centre, second within 300ms, same direction. */
  function attach(zone,opts){
    opts=opts||{};
    var doc=zone&&zone.ownerDocument;css(doc);
    zone.classList.add('mc-joyzone');
    zone.setAttribute('aria-label','Move - drag left thumb, flick to dash');
    var base=doc.createElement('div');base.className='mc-joybase';
    var knob=doc.createElement('div');knob.className='mc-joyknob';
    base.appendChild(knob);zone.appendChild(base);
    var label=doc.createElement('span');label.className='mc-joylabel';
    label.textContent='MOVE';zone.appendChild(label);
    var id=null,cx=0,cy=0,samples=[],lastTap=null,dashFired=false;
    var pending=null,rafId=0,lastSeen=0,lastPointerAt=0,win=doc&&doc.defaultView;
    function centre(){
      var r=zone.getBoundingClientRect();
      return {x:r.left+r.width/2,y:r.top+r.height/2};}
    function setKnob(dx,dy){
      var m=Math.hypot(dx,dy),max=JOY.radius;
      if(m>max){dx*=max/m;dy*=max/m;}
      knob.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';}
    function emit(dx,dy){
      var v=joyVector(dx,dy);
      if(opts.onVector)opts.onVector(v.x,v.y,v.mag);}
    /* v380 anti-stall: pointermove can fire far faster than the
       frame rate on Android. Store only the latest point and paint/
       emit once per animation frame; centre is re-read then too, so
       layout shifts (banner/phone/resize) never leave a stale centre
       dragging against the thumb. */
    function flush(){
      rafId=0;
      if(id===null||!pending)return;
      var c=centre();cx=c.x;cy=c.y;
      var dx=pending.x-cx,dy=pending.y-cy;pending=null;
      setKnob(dx,dy);emit(dx,dy);}
    function schedule(){
      if(rafId)return;
      var raf=(win&&win.requestAnimationFrame)||root.requestAnimationFrame;
      if(raf)rafId=raf(flush);else flush();}
    function pushSample(x,y){
      samples.push({x:x,y:y,t:Date.now()});
      /* keep the gesture origin + recent tail, never grow unbounded */
      if(samples.length>24)samples=[samples[0]].concat(samples.slice(-23));}
    function down(e){
      var now=Date.now();
      /* stale-id takeover: an up/cancel lost by the shell must not
         wedge the stick until reload; a fresh press re-arms it. */
      if(id!==null&&now-lastSeen<1200)return;
      if(e.preventDefault)e.preventDefault();
      if(e.pointerId!=null){lastPointerAt=now;
        try{zone.setPointerCapture(e.pointerId);}catch(err){}}
      id=e.pointerId;lastSeen=now;pending=null;
      var c=centre();cx=c.x;cy=c.y;
      samples=[{x:e.clientX,y:e.clientY,t:now}];dashFired=false;
      base.classList.add('active');
      var dx=e.clientX-cx,dy=e.clientY-cy;
      /* double-tap dash */
      var dir=null;
      if(Math.hypot(dx,dy)>18)
        dir=Math.abs(dx)>=Math.abs(dy)?{x:dx>0?1:-1,y:0}:{x:0,y:dy>0?1:-1};
      if(dir&&lastTap&&now-lastTap.t<300&&
         lastTap.dir.x===dir.x&&lastTap.dir.y===dir.y){
        if(opts.onDash)opts.onDash(dir.x,dir.y);
        dashFired=true;lastTap=null;
      }else if(dir)lastTap={dir:dir,t:now};
      setKnob(dx,dy);emit(dx,dy);
    }
    function move(e){
      if(e.pointerId!==id)return;
      if(e.preventDefault)e.preventDefault();
      /* latest coalesced point wins; older queued points are the
         visible lag/stall on high-rate touch screens */
      var pt=e;
      try{var co=e.getCoalescedEvents&&e.getCoalescedEvents();
        if(co&&co.length)pt=co[co.length-1];}catch(err){}
      lastSeen=Date.now();
      pushSample(pt.clientX,pt.clientY);
      if(!dashFired){
        var g=dashGesture(samples);
        if(g){if(opts.onDash)opts.onDash(g.x,g.y);dashFired=true;}
      }
      pending={x:pt.clientX,y:pt.clientY};schedule();
    }
    function up(e){
      if(e.pointerId!==id)return;
      if(e.preventDefault)e.preventDefault();
      id=null;samples=[];pending=null;base.classList.remove('active');
      knob.style.transform='translate(-50%,-50%)';
      if(opts.onVector)opts.onVector(0,0,0);
    }
    /* v380: lostpointercapture alone never releases the stick.
       Android can drop capture mid-drag (reflow, second finger,
       shell gesture); the finger is still down and window-level
       move/up below keep tracking it until a real up/cancel. */
    function lost(e){if(e.pointerId===id){
      try{zone.setPointerCapture(e.pointerId);}catch(err){}}}
    /* Touch fallback for shells that drop pointer events (v351
       pattern), deduped against a live/recent pointer press. */
    function touchPoint(e){
      var ts=e.changedTouches||[];
      for(var i=0;i<ts.length;i++)
        if(id===null||'t'+ts[i].identifier===id)return ts[i];
      return null;}
    function tDown(e){
      if(id!==null||Date.now()-lastPointerAt<700)return;
      var t=touchPoint(e);if(!t)return;
      down({pointerId:'t'+t.identifier,clientX:t.clientX,
        clientY:t.clientY,preventDefault:function(){e.preventDefault();}});}
    function tMove(e){var t=touchPoint(e);if(!t||id!=='t'+t.identifier)return;
      move({pointerId:id,clientX:t.clientX,clientY:t.clientY,
        preventDefault:function(){e.preventDefault();}});}
    function tUp(e){var t=touchPoint(e);if(!t||id!=='t'+t.identifier)return;
      up({pointerId:id,preventDefault:function(){e.preventDefault();}});}
    zone.addEventListener('pointerdown',down);
    zone.addEventListener('pointermove',move);
    zone.addEventListener('pointerup',up);
    zone.addEventListener('pointercancel',up);
    zone.addEventListener('lostpointercapture',lost);
    zone.addEventListener('touchstart',tDown,{passive:false});
    zone.addEventListener('touchmove',tMove,{passive:false});
    zone.addEventListener('touchend',tUp,{passive:false});
    zone.addEventListener('touchcancel',tUp,{passive:false});
    /* capture-failure safety net: keep tracking on window */
    if(win&&win.addEventListener){
      win.addEventListener('pointermove',move);
      win.addEventListener('pointerup',up);
      win.addEventListener('pointercancel',up);}
    return {
      clear:function(){id=null;samples=[];lastTap=null;pending=null;
        base.classList.remove('active');
        knob.style.transform='translate(-50%,-50%)';
        if(opts.onVector)opts.onVector(0,0,0);},
      destroy:function(){
        zone.removeEventListener('pointerdown',down);
        zone.removeEventListener('pointermove',move);
        zone.removeEventListener('pointerup',up);
        zone.removeEventListener('pointercancel',up);
        zone.removeEventListener('lostpointercapture',lost);
        zone.removeEventListener('touchstart',tDown);
        zone.removeEventListener('touchmove',tMove);
        zone.removeEventListener('touchend',tUp);
        zone.removeEventListener('touchcancel',tUp);
        if(win&&win.removeEventListener){
          win.removeEventListener('pointermove',move);
          win.removeEventListener('pointerup',up);
          win.removeEventListener('pointercancel',up);}
        if(base.parentNode)base.parentNode.removeChild(base);
        if(label.parentNode)label.parentNode.removeChild(label);}
    };
  }
  root.XtrixMove={attach:attach,joyVector:joyVector,
    dashGesture:dashGesture,JOY:JOY};
  if(typeof module!=='undefined'&&module.exports)
    module.exports=root.XtrixMove;
})(typeof window!=='undefined'?window:globalThis);
