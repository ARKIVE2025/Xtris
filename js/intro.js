/* XTRIX — original theatrical intro. Short, skippable, never traps play. */
"use strict";
window.XtrixIntro=(function(){
  var splash=document.getElementById('companySplash');
  if(splash&&!window.__xtrixIntroWaited){
    window.__xtrixIntroWaited=true;
    var waited=0,iv=setInterval(function(){
      waited+=100;
      if(!document.getElementById('companySplash')||waited>=3600){
        clearInterval(iv);
        var sc=document.createElement('script');sc.src='js/intro.js?v=164';
        document.head.appendChild(sc);
      }
    },100);
    return {finish:function(){},duration:0,waiting:true};
  }
  var box=document.getElementById('bootLoader');
  if(!box)return false;
  var canvas=document.getElementById('introRain'), trace=document.getElementById('bootPct'), bar=document.getElementById('bootBar');
  var reduced=false;
  try{reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
  var duration=reduced?900:3400, started=Date.now(), done=false, raf=0, timers=[];
  function later(fn,ms){timers.push(setTimeout(fn,ms));}
  function phase(name,text){box.classList.add(name);if(text&&trace)trace.textContent=text;}
  function finish(){
    if(done)return; done=true;
    timers.forEach(clearTimeout);
    if(raf)cancelAnimationFrame(raf);
    if(bar)bar.style.width='100%';
    box.classList.add('done');
    try{window.scrollTo(0,0);}catch(e){}
    setTimeout(function(){if(box.parentNode)box.parentNode.removeChild(box);},420);
  }
  function skip(e){
    if(done)return;
    /* Do not preventDefault: the existing first-tap music listener should still run. */
    finish();
  }
  box.addEventListener('pointerdown',skip);
  window.addEventListener('keydown',skip);

  if(reduced){
    phase('signal','SIGNAL FOUND'); phase('logo'); phase('title'); phase('jack','LINK READY');
  }else{
    later(function(){phase('signal','SIGNAL FOUND');},180);
    later(function(){if(trace)trace.textContent='HE KNOWS YOU ARE INSIDE';},760);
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
  return {finish:finish,duration:duration};
})();
