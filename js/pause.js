/* Jack In — pause menu plug-in.
   Halts the game loop (agent, trace, cameras, timers) via the gate in
   gameLoop; lastT resets each paused frame so resume has no dt jump. */
"use strict";
window.JackPause=(function(){
  var paused=false;
  function menu(){return document.getElementById('pauseMenu');}
  function canPause(){
    return typeof gameRunning!=='undefined'&&gameRunning&&
      !document.getElementById('phaseIn').classList.contains('hidden');
  }
  function pause(){
    if(paused||!canPause())return;
    paused=true;
    if(typeof clearInput==='function')clearInput();
    var m=menu();if(m)m.classList.remove('hidden');
  }
  function resume(){
    if(!paused)return;
    paused=false;
    if(typeof clearInput==='function')clearInput();
    var m=menu();if(m)m.classList.add('hidden');
  }
  function toggle(){paused?resume():pause();}
  function wire(){
    var pb=document.getElementById('pauseBtn');
    if(pb)pb.addEventListener('click',toggle);
    var r=document.getElementById('pauseResume');
    if(r)r.addEventListener('click',resume);
    var rs=document.getElementById('pauseRestart');
    if(rs)rs.addEventListener('click',function(){resume();if(typeof retryGame==='function')retryGame();});
    var q=document.getElementById('pauseQuit');
    if(q)q.addEventListener('click',function(){resume();if(typeof closeOverlay==='function')closeOverlay();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);
  else wire();
  document.addEventListener('visibilitychange',function(){
    if(document.hidden)pause();
  });
  return {get paused(){return paused;},pause:pause,resume:resume,toggle:toggle};
})();
