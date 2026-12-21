/* XTRIX — Operator cellphone HUD.
   Scripted placeholder lines, triggered by real game state. The game
   never stops for a message.

   GROQ-READY, NOT GROQ: every line comes from lineFor(event, ctx).
   A later backend can replace/augment that one function with a live
   model call (ctx already carries floor, Trace, objective, Runner)
   and fall back to these scripted lines offline. No API calls, no
   keys, and nothing here controls gameplay — words only. */
"use strict";
window.JackPhone=(function(){
  var queue=[],showing=null,timer=null,lastKey='',lastAt=0;
  var LINES={
    diveStart:function(){return "Alright, I'm in. Look like you belong up there, yeah? Code's already moving ahead of you.";},
    adviceDecoy:function(){return "Scramble him. Mess up his lock and slip past.";},
    adviceHide:function(){return 'Hide. Let him pass. Breathe quiet.';},
    adviceHeat:function(){return 'Ease off the sprint. Heat is cooking your Trace — walk a breath.';},
    adviceTerminal:function(){return "Terminal'll cool your Trace. Worth the stop.";},
    advicePhone:function(){return "Phone's ringing, that's us. Run — I'll keep talking you through it.";},
    floor:function(c){return 'Floor '+c.floorNo+'. '+c.floorName+'. Watch the people, not the walls.';},
    upload:function(c){return 'Hold still in the car. Uploading floor plan… done. Code vision topped up.';},
    trace50:function(){return "You're getting noticed. Slow it down, blend in.";},
    trace75:function(){return "Okay, that's not good — something's off near you. Out of sight, quick.";},
    trace100:function(){return "Move. Now. Don't look back.";},
    camera:function(){return "Camera's got you. Step out of that cone for me.";},
    glitch:function(){return 'Wait — did you feel that? Something just changed in there. Keep walking.';},
    agent:function(){return "He's here. Don't be a hero — phone, now.";},
    objective:function(c){return c.objective==='hack'?
      'Security is blind. Elevator, far right.':'Got it. Elevator, far right. Do not get touched.';},
    hacked:function(){return "Got it. See? We're good at this. Keep moving.";},
    escape:function(){return "Ow. Okay. Shake it off, you're back a floor. Again.";},
    lobby:function(){return "He's between you and the door. Scramble, dash, don't stop.";},
    codeLow:function(){return "You're fading on me. Stay low, find cover, let it settle.";},
    throwUpgrade:function(){return 'Capability yours. The Chair does not give both — watch what the one you chose does out there.';},
    caught:function(){return "Ow. Okay. Shake it off, you're back a floor. Again.";}
  };
  function lineFor(event,ctx){
    var f=LINES[event];return f?f(ctx||{}):null;
  }
  function el(){return document.getElementById('phoneHud');}
  function paint(){
    var box=el();if(!box)return;
    if(!showing){box.classList.add('hidden');return;}
    var from=document.getElementById('phoneFrom'),body=document.getElementById('phoneBody');
    if(from)from.textContent='OPERATOR'+(showing.ctx&&showing.ctx.trace!=null?' · TRACE '+Math.floor(showing.ctx.trace)+'%':'');
    if(body)body.textContent=showing.text;
    box.classList.remove('hidden');
    if(window.OperatorHud)OperatorHud.pulse(box);
  }
  function next(){
    showing=queue.shift()||null;paint();
    if(timer){clearTimeout(timer);timer=null;}
    if(showing)timer=setTimeout(next,5600);
  }
  /* urgent jumps the queue; same event is not repeated back-to-back;
     the queue is capped so messages never lag behind the action */
  function send(event,ctx,urgent){
    var text=lineFor(event,ctx);if(!text)return null;
    return enqueue(event,text,ctx,urgent);
  }
  /* Live Operator plug-in: same queue/dedupe rules, supplied text.
     Words only; urgent still jumps the queue. */
  function sendText(event,text,ctx,urgent){
    if(!text)return null;
    return enqueue(event,text,ctx,urgent);
  }
  function enqueue(event,text,ctx,urgent){
    var now=Date.now();
    if(event===lastKey&&now-lastAt<8000&&!urgent)return null;
    lastKey=event;lastAt=now;
    var msg={event:event,text:text,ctx:ctx||{}};
    /* v256 D.L. voice scope: boards are text-only HUD. Operator
       voice stays in the elevator and the ship; no clip fires,
       no music ducking for speech on board gameplay. */
    if(urgent){
      /* v277: immediate Operator info = text on capability phone.
         Normal lines stay on separate Modal Operator HUD. */
      queue=[];showing=null;paint();
      if(window.XtrixCapabilityHud&&XtrixCapabilityHud.text){
        XtrixCapabilityHud.text(text);return msg;}
      queue.push(msg);next();return msg;}
    if(queue.length>=2)queue.shift();
    queue.push(msg);
    if(!showing)next();
    return msg;
  }
  function dismiss(){if(window.XtrixOpVoice)XtrixOpVoice.stop();next();}
  /* HOW TO PLAY through the Operator (D.L., 2026-12-13). A static,
     scripted briefing in index.html — no live-model/API call, no
     host or item locations. The button is on the game screen from
     the first floor (and in the pause menu); opening it pauses the
     game loop through JackPause, so the Agent, Trace, cameras and
     every dt timer hold still, and the phone message timer is held
     too. Closing returns exactly where you were: straight back into
     play, or back to the pause menu if you opened it from there. */
  var howtoOpen=false,howtoWasPaused=false,howtoOpener=null;
  function openHowto(opener){
    if(howtoOpen)return true;
    if(typeof gameRunning==='undefined'||!gameRunning)return false;
    var box=document.getElementById('howtoBrief');if(!box)return false;
    howtoWasPaused=!!(window.JackPause&&window.JackPause.paused);
    if(!howtoWasPaused&&window.JackPause)window.JackPause.pause();
    if(!(window.JackPause&&window.JackPause.paused))return false; /* never read under a live Agent */
    if(timer){clearTimeout(timer);timer=null;}
    howtoOpen=true;howtoOpener=opener||document.getElementById('howtoBtn');
    var cue=document.getElementById('howtoBtn');
    if(cue)cue.classList.remove('howto-cue'); /* seen it: the button stays, the pulse goes */
    var pm=document.getElementById('pauseMenu');
    if(pm)pm.classList.add('hidden'); /* one dialog at a time */
    box.classList.remove('hidden');
    var close=document.getElementById('howtoClose');
    if(close&&close.focus)close.focus();
    return true;
  }
  function closeHowto(){
    if(!howtoOpen)return;if(window.XtrixOpVoice)XtrixOpVoice.stop();
    howtoOpen=false;
    var box=document.getElementById('howtoBrief');
    if(box)box.classList.add('hidden');
    if(showing&&!timer)timer=setTimeout(next,5600);
    if(howtoWasPaused){var pm=document.getElementById('pauseMenu');
      if(pm)pm.classList.remove('hidden');}
    else if(window.JackPause)window.JackPause.resume();
    if(howtoOpener&&howtoOpener.focus)howtoOpener.focus();
    howtoOpener=null;
  }
  function reset(){queue=[];showing=null;lastKey='';lastAt=0;
    if(timer){clearTimeout(timer);timer=null;}paint();}
  function wire(){
    var b=el();
    if(b&&window.OperatorHud&&!b.children.length)
      b.innerHTML=OperatorHud.html('','', 'phoneFrom','phoneBody');if(b)b.addEventListener('pointerdown',function(e){e.preventDefault();dismiss();});
    [['howtoBtn'],['pauseHowto']].forEach(function(x){
      var btn=document.getElementById(x[0]);
      if(btn)btn.addEventListener('click',function(){openHowto(btn);});
    });
    var close=document.getElementById('howtoClose');
    if(close)close.addEventListener('click',closeHowto);
    var box=document.getElementById('howtoBrief');
    if(box)box.addEventListener('click',function(e){if(e.target===box)closeHowto();});
    /* Capture, so Esc/P/R under the briefing can never resume or
       restart the game behind it. Tab and the close button still work. */
    document.addEventListener('keydown',function(e){
      if(!howtoOpen)return;
      if(e.key==='Tab')return;
      if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.id==='howtoClose')return;
      e.preventDefault();e.stopPropagation();
      if(e.key==='Escape'||e.code==='KeyP'||e.code==='KeyH')closeHowto();
    },true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);
  else wire();
  return {send:send,sendText:sendText,dismiss:dismiss,reset:reset,lineFor:lineFor,lines:LINES,
    current:function(){return showing;},queued:function(){return queue.length;},
    openHowto:openHowto,closeHowto:closeHowto,howtoOpen:function(){return howtoOpen;}};
})();
