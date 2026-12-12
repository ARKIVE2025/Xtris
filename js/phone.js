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
    diveStart:function(c){return c.runner==='runnerF'?
      'Link is clean. Floor plan uploading — CODE vision is yours. C, or the CODE button.':
      'You are in. Uploading the floor plan. CODE vision loaded — C, or the CODE button.';},
    floor:function(c){return 'Floor '+c.floorNo+'. '+c.floorName+'. Watch the people, not the walls.';},
    upload:function(c){return 'Hold still in the car. Uploading floor plan… done. Code vision topped up.';},
    trace50:function(){return 'Trace is climbing. They know a signal is in the building.';},
    trace75:function(){return 'Trace high. He can take anyone now. Break line of sight.';},
    trace100:function(){return 'FOUND. Hide, decoy, or run. Do not stop to read this.';},
    camera:function(){return 'Camera has you. Move out of the cone.';},
    glitch:function(){return '— that one. He is coming through. MOVE.';},
    agent:function(){return 'Agent on the floor. Escape phone is far left if you need out.';},
    objective:function(c){return c.objective==='hack'?
      'Security is blind. Elevator, far right.':'Got it. Elevator, far right. Do not get touched.';},
    hacked:function(){return 'Terminal burned. Trace cut. Keep going.';},
    escape:function(){return 'Got you. Back up a floor. Breathe, then go again.';},
    lobby:function(){return 'Phone is ringing. That is the only real door. RUN.';},
    codeLow:function(){return 'Code vision drained. It recharges — your eyes until then.';},
    caught:function(){return 'Signal lost —';}
  };
  function lineFor(event,ctx){
    var f=LINES[event];return f?f(ctx||{}):null;
  }
  function el(){return document.getElementById('phoneHud');}
  function paint(){
    var box=el();if(!box)return;
    if(!showing){box.classList.add('hidden');return;}
    var from=document.getElementById('phoneFrom'),body=document.getElementById('phoneBody');
    if(from)from.textContent='☎ OPERATOR'+(showing.ctx&&showing.ctx.trace!=null?' · TRACE '+Math.floor(showing.ctx.trace)+'%':'');
    if(body)body.textContent=showing.text;
    box.classList.remove('hidden');
  }
  function next(){
    showing=queue.shift()||null;paint();
    if(timer){clearTimeout(timer);timer=null;}
    if(showing)timer=setTimeout(next,3600);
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
    if(urgent){queue=[];showing=null;queue.push(msg);next();return msg;}
    if(queue.length>=2)queue.shift();
    queue.push(msg);
    if(!showing)next();
    return msg;
  }
  function dismiss(){next();}
  function reset(){queue=[];showing=null;lastKey='';lastAt=0;
    if(timer){clearTimeout(timer);timer=null;}paint();}
  function wire(){var b=el();if(b)b.addEventListener('pointerdown',function(e){e.preventDefault();dismiss();});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);
  else wire();
  return {send:send,sendText:sendText,dismiss:dismiss,reset:reset,lineFor:lineFor,lines:LINES,
    current:function(){return showing;},queued:function(){return queue.length;}};
})();
