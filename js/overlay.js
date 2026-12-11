/* Jack In — jack-in overlay + code rain */
"use strict";
  var overlay=document.getElementById('overlay'),canvas=document.getElementById('rain'),ctx=canvas.getContext('2d');
  var phaseSeat=document.getElementById('phaseSeat'),phaseIn=document.getElementById('phaseIn'),phaseEnd=document.getElementById('phaseEnd');
  var seatBar=document.getElementById('seatBar'),seatPct=document.getElementById('seatPct'),seatStatus=document.getElementById('seatStatus'),seatTitle=document.getElementById('seatTitle'),seatText=document.getElementById('seatText');
  var timers=[],rafId=null,drops=[],W=0,H=0,traceTimer=null;
  function later(fn,ms){timers.push(setTimeout(fn,ms));}
  function clearTimers(){for(var i=0;i<timers.length;i++)clearTimeout(timers[i]);timers=[];if(traceTimer){clearInterval(traceTimer);traceTimer=null;}}
  function startRain(){
    W=canvas.width=window.innerWidth;H=canvas.height=window.innerHeight;drops=[];
    var cols=Math.floor(W/18);
    for(var i=0;i<cols;i++)drops.push({x:i*18,y:Math.random()*H,s:6+Math.random()*14});
    cancelAnimationFrame(rafId);
    (function draw(){
      ctx.fillStyle='rgba(0,0,0,0.12)';ctx.fillRect(0,0,W,H);
      ctx.font='15px monospace';ctx.fillStyle='#46ff7a';
      var chars='アイウエオカキクケコサシスセソ0123456789Z*+=<>|';
      for(var i=0;i<drops.length;i++){var d=drops[i];ctx.fillText(chars[Math.floor(Math.random()*chars.length)],d.x,d.y);d.y+=d.s;if(d.y>H){d.y=-20;d.s=6+Math.random()*14;}}
      rafId=requestAnimationFrame(draw);
    })();
  }
  function stopRain(){cancelAnimationFrame(rafId);}

  /* ===== LEVEL 1 — 2D office game (sprites drawn on canvas) ===== */
