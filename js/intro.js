/* XTRIX — original theatrical intro. Short, skippable, never traps play.
   v227/v234 entry flow (D.L. phone bug): plays ONCE, only after the company
   splash and the passcode gate are gone; either skip lands on the start
   page (code already entered) or the gate (never entered) — a skip tap
   must never click through to PLAY and start the game. */
"use strict";
window.XtrixIntro=(function(){
  if(window.__xtrixIntroStarted)return window.__xtrixIntroStarted;
  var box=document.getElementById('bootLoader');
  var api={finish:function(){},duration:0,waiting:true};
  window.__xtrixIntroStarted=api;
  if(!box){api.waiting=false;return api;}
  /* SW-update reload already showed the logo once: go straight to the
     start page instead of replaying splash+intro (gate still applies
     upstream if the code was never entered). */
  try{
    if(sessionStorage.getItem('xtrix-skip-entry')==='1'){
      sessionStorage.removeItem('xtrix-skip-entry');
      if(box.parentNode)box.parentNode.removeChild(box);
      api.waiting=false;api.skippedEntry=true;return api;
    }
  }catch(e){}
  var canvas=document.getElementById('introRain'), trace=document.getElementById('bootPct'), bar=document.getElementById('bootBar');
  var reduced=false;
  try{reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
  var duration=reduced?900:3400, started=0, done=false, begun=false, raf=0, timers=[];
  api.duration=duration;
  function later(fn,ms){timers.push(setTimeout(fn,ms));}
  function phase(name,text){box.classList.add(name);if(text&&trace)trace.textContent=text;}
  function finish(){
    if(done)return; done=true;
    timers.forEach(clearTimeout);
    if(raf)cancelAnimationFrame(raf);
    if(bar)bar.style.width='100%';
    box.removeEventListener('pointerdown',skip);
    /* v234 (D.L.): keep click swallow until box removed - removing
       it in finish() let the skip tap's click fall through to a
       board button underneath (Board 3 started). Also arm the
       entry guard so no board button accepts that tap. */
    if(window.__xtrixGuardEntry)window.__xtrixGuardEntry(900);
    window.removeEventListener('keydown',skipKey,true);
    /* .done fades opacity only; the overlay keeps intercepting taps
       until removed, so the skip tap's click cannot land on PLAY. */
    box.classList.add('done');
    try{window.scrollTo(0,0);}catch(e){}
    setTimeout(function(){if(box.parentNode)box.parentNode.removeChild(box);},420);
  }
  api.finish=finish;
  function swallow(e){e.stopPropagation();e.preventDefault();}
  function skip(e){
    if(done||!begun)return;
    e.stopPropagation();e.preventDefault();
    finish();
  }
  function skipKey(e){
    if(done||!begun)return;
    e.preventDefault(); /* no stopPropagation: music keydown still runs; preventDefault stops Enter/Space activating PLAY */
    finish();
  }
  box.addEventListener('pointerdown',skip);
  box.addEventListener('click',swallow,true);
  window.addEventListener('keydown',skipKey,true);

  function begin(){
    if(begun||done)return; begun=true; api.waiting=false;
    started=Date.now();
    if(reduced){
      phase('signal','SIGNAL FOUND'); phase('logo'); phase('title'); phase('jack','LINK READY');
    }else{
      later(function(){phase('signal','SIGNAL FOUND');},180);
      later(function(){if(trace)trace.textContent='RUN · LEARN · EARN WRITE ACCESS';},760);
      later(function(){phase('logo');},900);
      later(function(){phase('title','STEALTH · ACTION · SURVIVAL');},1500);
      later(function(){phase('jack','LINK READY');},2250);
    }
    later(finish,duration);
    later(finish,4600); /* hard safety exit */
    (function progress(){
      if(done)return;
      var p=Math.min(100,Math.round((Date.now()-started)/duration*100));
      if(bar)bar.style.width=p+'%';
      if(p<100)setTimeout(progress,60);
    })();
    if(!reduced&&canvas&&canvas.getContext){
      var ctx=canvas.getContext('2d'), cols=[], glyphs='01<>/\\|+=*#XTRIX';
      function size(){
        canvas.width=Math.max(320,window.innerWidth||320);
        canvas.height=Math.max(320,window.innerHeight||320);
        cols=[];
        for(var x=0;x<canvas.width;x+=18)cols.push({x:x,y:Math.random()*canvas.height,v:2+Math.random()*4});
        ctx.fillStyle='#000';ctx.fillRect(0,0,canvas.width,canvas.height);
      }
      size();
      (function rain(){
        if(done)return;
        ctx.fillStyle='rgba(0,0,0,.13)';ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.font='14px "Share Tech Mono",monospace';
        cols.forEach(function(c){
          ctx.fillStyle=Math.random()>.92?'#d6ffe0':'#1f9d4d';
          ctx.fillText(glyphs[Math.floor(Math.random()*glyphs.length)],c.x,c.y);
          c.y+=c.v*3;
          if(c.y>canvas.height+30){c.y=-20;c.v=2+Math.random()*4;}
        });
        raf=requestAnimationFrame(rain);
      })();
    }
  }
  /* One sequence, in order: company splash -> passcode gate (only if
     code never entered) -> this intro -> start page. Poll instead of
     re-injecting this script (the old waiter could replay the intro). */
  var waited=0;
  (function waitEntry(){
    if(done)return;
    var splash=document.getElementById('companySplash');
    var gate=document.getElementById('xtrixGate');
    if(!splash&&!gate){begin();return;}
    waited+=100;
    /* Splash has its own hard exit; v325 Informatius video runs
       ~10s behind the logo, so only drop a stuck splash past 24s
       rather than trap. The gate waits for the player, no cap. */
    if(splash&&waited>=24000&&splash.parentNode)splash.parentNode.removeChild(splash);
    setTimeout(waitEntry,100);
  })();
  return api;
})();
