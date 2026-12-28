/* FIGHT CONTROLS — the ONE fighting-board control surface
   (v430, D.L.: "For fighting boards, we should not be creating
   new button controls. Same system for all fighting boards
   which start at board 4.").
   Boards 4/5/arena run js/dev-fight.js, whose controls are
   fused with its action engine (doAction / U.touch / Wire Fu
   press semantics). What every fighting board shares — and
   what this module owns for boards built outside dev-fight —
   is the same system dev-fight implements:
   - the diamond (v314 positions; v431 LOCK #7 config): KICK
     top, TAP left, GRAB right, BLOCK bottom (hold) — plus the
     board's context action (HACK Board 4 / JUMP Board 5 /
     BURST arena / USE Board 6) as an overlay in the bottom
     cell, shown only while it is needed and never remappable;
     df- DOM + CSS classes;
   - the remap: XtrixFightButtonMap.apply(acts) — the same
     js/button-map.js code path dev-fight calls, so a BUTTON
     MAP — FIGHTING remap made anywhere is the same remap here;
   - button bindings lifted from dev-fight: taps fire on
     pointerdown, a following click inside 600ms is deduped,
     holds track every pointer until the last one lifts;
   - the floating MOVE joystick (the v380 anti-stall build:
     latest point per frame, capture loss never releases,
     window tracking + touch fallback, stale-id takeover,
     deadzone rescaled) — one implementation, copied from the
     code dev-fight and Board 6 both used to fork;
   - gamepad: NO private polling here or in the board —
     js/gamepad.js (XtrixGamepad) polls the pad for every board
     and routes fight actions to keys (Board 6 included:
     punch KeyJ, kick KeyK, grab KeyL, A = KeyE Use, block
     ShiftLeft, pause KeyP, stick/dpad = arrows), exactly as
     it drives Boards 4/5. A board only listens to keys.
   Migrating dev-fight's inline copies onto this module is a
   separate, carefully-tested step (flagged to Cliff/D.L. in
   BRUNO_GROQ_NOTES v430) — until then this file is the single
   source for the surface, and Board 6 carries no private
   control code at all. */
"use strict";
(function(root){
  var doc=root.document;
  function el(tag,cls,text){var e=doc.createElement(tag);
    if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  /* dev-fight bindTap, verbatim semantics */
  function bindTap(b,fn){
    var lastDown=0;
    b.addEventListener('pointerdown',function(e){
      if(e&&e.preventDefault)e.preventDefault();
      lastDown=Date.now();fn();});
    b.addEventListener('click',function(){
      if(Date.now()-lastDown<600)return;fn();});}
  /* dev-fight bindHold, verbatim semantics: a hold survives
     another finger lifting; off only when every pointer is up */
  function bindHold(b,onChange){
    var pointers={};
    function on(e){if(e&&e.preventDefault)e.preventDefault();
      try{b.setPointerCapture(e.pointerId);}catch(err){}
      pointers[e&&e.pointerId]=true;
      onChange(true);b.classList.add('held');}
    function off(e){
      if(e&&e.pointerId!=null)delete pointers[e.pointerId];
      if(Object.keys(pointers).length)return;
      onChange(false);b.classList.remove('held');}
    b.addEventListener('pointerdown',on);
    b.addEventListener('pointerup',off);
    b.addEventListener('pointercancel',off);
    b.addEventListener('lostpointercapture',off);
    return {release:function(){pointers={};onChange(false);
      b.classList.remove('held');}};}
  function diamondBtn(label,action,area,fn){
    var b=el('button','df-act df-main df-diamond-btn',label);
    b.type='button';b.setAttribute('data-fight-diamond',action);
    b.style.gridArea=area;bindTap(b,fn);return b;}
  /* Build the whole fighting surface inside wrap.
     opts: {onKick,onPunch,onGrab,onContext,onBlock(bool),
            contextLabel} — returns handles the board drives. */
  function build(wrap,opts){
    var joyZone=el('div','df-joyzone');
    joyZone.style.display='block';
    joyZone.setAttribute('aria-label','Move - drag left thumb');
    var joyBase=el('div','df-joybase'),joyKnob=el('div','df-joyknob');
    var joyLabel=el('span','df-joylabel','MOVE');
    joyBase.appendChild(joyKnob);joyZone.appendChild(joyBase);
    joyZone.appendChild(joyLabel);wrap.appendChild(joyZone);
    var controls=el('div','df-controls');
    controls.style.display='flex';
    var acts=el('div','df-acts');
    var diamond=el('div','df-diamond');
    var kick=diamondBtn('KICK','kick','top',opts.onKick);
    var punch=diamondBtn('TAP','punch','left',opts.onPunch);
    var grab=diamondBtn('GRAB','grab','right',opts.onGrab);
    /* v431 LOCK #7: BLOCK is the diamond's bottom button (hold),
       low with the diamond — no shoulder pill. The context
       action is an overlay in the same bottom cell: no remap
       attribute, hidden until the board shows it (Board 6 shows
       USE only while a station/door is in range). */
    var blockBtn=el('button','df-act df-main df-diamond-btn','BLOCK');
    blockBtn.type='button';
    blockBtn.setAttribute('data-fight-diamond','block');
    blockBtn.style.gridArea='bottom';
    var hold=bindHold(blockBtn,function(on){opts.onBlock(on);});
    var context=el('button',
      'df-act df-main df-diamond-btn df-context-overlay',
      opts.contextLabel||'USE');
    context.type='button';context.style.gridArea='bottom';
    context.style.display='none';bindTap(context,opts.onContext);
    diamond.appendChild(kick);diamond.appendChild(punch);
    diamond.appendChild(grab);diamond.appendChild(blockBtn);
    diamond.appendChild(context);
    acts.appendChild(diamond);
    /* THE shared remap path — the identical call dev-fight
       makes (js/dev-fight.js open(): XtrixFightButtonMap.apply) */
    if(root.XtrixFightButtonMap&&XtrixFightButtonMap.apply)
      XtrixFightButtonMap.apply(acts);
    controls.appendChild(acts);wrap.appendChild(controls);
    return {joyZone:joyZone,joyBase:joyBase,joyKnob:joyKnob,
      controls:controls,blockBtn:blockBtn,blockHold:hold,
      buttons:{kick:kick,punch:punch,grab:grab,block:blockBtn,
        context:context}};}
  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  /* The v380 floating joystick, one shared implementation.
     onMove(x,y) receives the rescaled vector; detach() removes
     every listener (board close). */
  function attachJoystick(zone,base,knob,wrap,onMove){
    var joyId=null,joyCx=84,joyCy=0,joyPending=null,joyRaf=0,
      joyLastSeen=0,joyPointerAt=0,joyRect=null;
    function joyPlace(x,y){
      var r=wrap.getBoundingClientRect();joyRect=r;
      joyCx=clamp(x,r.left+58,r.left+Math.max(58,r.width*0.42-20));
      joyCy=clamp(y,r.top+r.height*0.42,r.top+r.height-58);
      /* v433: base is positioned inside the joy ZONE (lower-left
         58% of the wrap), so left/top must be zone-relative —
         dev-fight subtracts the zone rect; without it the base
         sat a zone-height too low, off the bottom of the phone
         (D.L. Dec 28 video: joystick invisible until touched) */
      var zr=zone.getBoundingClientRect();
      base.style.left=(joyCx-zr.left)+'px';
      base.style.top=(joyCy-zr.top)+'px';
      base.style.bottom='auto';base.style.transform='translate(-50%,-50%)';}
    function joyVectorAt(dx,dy){
      var m=Math.hypot(dx,dy),max=46,dead=max*0.16;
      var km=Math.min(max,m),kx=m?dx/m*km:0,ky=m?dy/m*km:0;
      knob.style.transform='translate(calc(-50% + '+kx+'px),calc(-50% + '+ky+'px))';
      if(!(m>dead)){onMove(0,0);return;}
      var mag=Math.min(1,(m-dead)/(max-dead));
      onMove(dx/m*mag,dy/m*mag);}
    function joyFlush(){
      joyRaf=0;
      if(joyId===null||!joyPending)return;
      var r=wrap.getBoundingClientRect();
      if(joyRect){joyCx+=r.left-joyRect.left;joyCy+=r.top-joyRect.top;
        var zr=zone.getBoundingClientRect();
        base.style.left=(joyCx-zr.left)+'px';
        base.style.top=(joyCy-zr.top)+'px';}
      joyRect=r;
      var pt=joyPending;joyPending=null;
      joyVectorAt(pt.x-joyCx,pt.y-joyCy);}
    function joySchedule(){
      if(joyRaf)return;
      joyRaf=root.requestAnimationFrame?root.requestAnimationFrame(joyFlush)
        :(joyFlush(),0);}
    function joyDown(e){
      var now=Date.now();
      if(joyId!==null&&now-joyLastSeen<1200)return;
      joyId=e.pointerId;joyLastSeen=now;joyPending=null;
      joyPlace(e.clientX,e.clientY);
      base.classList.add('active');
      if(typeof e.pointerId==='number'){joyPointerAt=now;
        try{zone.setPointerCapture(e.pointerId);}catch(err){}}
      joyVectorAt(e.clientX-joyCx,e.clientY-joyCy);
      if(e.preventDefault)e.preventDefault();}
    function joyMove(e){
      if(e.pointerId!==joyId)return;
      if(e.preventDefault)e.preventDefault();
      var pt=e;
      try{var co=e.getCoalescedEvents&&e.getCoalescedEvents();
        if(co&&co.length)pt=co[co.length-1];}catch(err){}
      joyLastSeen=Date.now();
      joyPending={x:pt.clientX,y:pt.clientY};joySchedule();}
    function joyEnd(e){if(e.pointerId!==joyId)return;joyId=null;
      joyPending=null;onMove(0,0);knob.style.transform='';
      base.classList.remove('active');
      /* v433: base returns to its CSS home so the MOVE stick is
         always visible at rest, not stranded where the thumb
         last lifted (D.L. Dec 28 video) */
      base.style.left='';base.style.top='';base.style.bottom='';
      base.style.transform='';}
    function joyLost(e){if(e.pointerId===joyId){
      try{zone.setPointerCapture(e.pointerId);}catch(err){}}}
    function joyTouch(e){
      var ts=e.changedTouches||[];
      for(var i=0;i<ts.length;i++)
        if(joyId===null||'t'+ts[i].identifier===joyId)return ts[i];
      return null;}
    function joyTDown(e){
      if(joyId!==null||Date.now()-joyPointerAt<700)return;
      var t=joyTouch(e);if(!t)return;
      joyDown({pointerId:'t'+t.identifier,clientX:t.clientX,
        clientY:t.clientY,preventDefault:function(){e.preventDefault();}});}
    function joyTMove(e){var t=joyTouch(e);
      if(!t||joyId!=='t'+t.identifier)return;
      joyMove({pointerId:joyId,clientX:t.clientX,clientY:t.clientY,
        preventDefault:function(){e.preventDefault();}});}
    function joyTUp(e){var t=joyTouch(e);
      if(!t||joyId!=='t'+t.identifier)return;
      joyEnd({pointerId:joyId,preventDefault:function(){e.preventDefault();}});}
    zone.addEventListener('pointerdown',joyDown);
    zone.addEventListener('pointermove',joyMove);
    zone.addEventListener('pointerup',joyEnd);
    zone.addEventListener('pointercancel',joyEnd);
    zone.addEventListener('lostpointercapture',joyLost);
    zone.addEventListener('touchstart',joyTDown,{passive:false});
    zone.addEventListener('touchmove',joyTMove,{passive:false});
    zone.addEventListener('touchend',joyTUp,{passive:false});
    zone.addEventListener('touchcancel',joyTUp,{passive:false});
    if(root.addEventListener){
      root.addEventListener('pointermove',joyMove);
      root.addEventListener('pointerup',joyEnd);
      root.addEventListener('pointercancel',joyEnd);}
    return {detach:function(){
      if(root.removeEventListener){
        root.removeEventListener('pointermove',joyMove);
        root.removeEventListener('pointerup',joyEnd);
        root.removeEventListener('pointercancel',joyEnd);}
      joyId=null;joyPending=null;onMove(0,0);}};}
  var api={build:build,bindTap:bindTap,bindHold:bindHold,
    attachJoystick:attachJoystick};
  root.XtrixFightControls=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:this);
