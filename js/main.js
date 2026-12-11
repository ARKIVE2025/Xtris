/* Jack In — dive flow, boot loader, service worker */
"use strict";

  function endDive(ok,title,text){
    clearTimers();stopRain();stopGame();clearInput();
    document.querySelector('.overlay .inner').classList.remove('game-mode');
    phaseSeat.classList.add('hidden');phaseIn.classList.add('hidden');phaseEnd.classList.remove('hidden');
    document.getElementById('endStatus').textContent=ok?'OUT':'DISCONNECTED';
    document.getElementById('endStatus').style.color=ok?'var(--green)':'var(--red)';
    document.getElementById('endTitle').textContent=title;
    document.getElementById('endText').textContent=text||'';
  }
  function retryGame(){
    clearTimers();stopRain();stopGame();clearInput();
    phaseSeat.classList.add('hidden');phaseEnd.classList.add('hidden');phaseIn.classList.remove('hidden');
    document.querySelector('.overlay .inner').classList.add('game-mode');
    canvas.style.display='none';
    startGame();
  }
  function openJackIn(){
    try{var de=document.documentElement,rf=de.requestFullscreen||de.webkitRequestFullscreen;if(rf&&!document.fullscreenElement){var fp=rf.call(de);if(fp&&fp.catch)fp.catch(function(){});}}catch(e){}
    try{if(screen.orientation&&screen.orientation.lock){var pr=screen.orientation.lock('landscape');if(pr&&pr.catch)pr.catch(function(){});}}catch(e){}
    overlay.classList.add('open');document.body.style.overflow='hidden';
    document.querySelector('.overlay .inner').classList.remove('game-mode');
    phaseSeat.classList.remove('hidden');phaseIn.classList.add('hidden');phaseEnd.classList.add('hidden');
    canvas.style.display='';startRain();seatBar.style.width='0%';seatPct.textContent='0%';
    var steps=[
      [0,'SIT BACK','Jacking in…','',8],
      [1100,'','…','',38],
      [2300,'','Dropping…','',72],
      [3500,'LINK','In.','',100]
    ];
    steps.forEach(function(s){
      later(function(){seatStatus.textContent=s[1];seatTitle.textContent=s[2];seatText.textContent=s[3];seatBar.style.width=s[4]+'%';seatPct.textContent=s[4]+'%';},s[0]);
    });
    later(function(){
      phaseSeat.classList.add('hidden');phaseIn.classList.remove('hidden');
      document.querySelector('.overlay .inner').classList.add('game-mode');
      stopRain();canvas.style.display='none';
      startGame();
    },4300);
  }
  function closeOverlay(){try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();}catch(e){}clearTimers();stopRain();stopGame();clearInput();document.querySelector('.overlay .inner').classList.remove('game-mode');overlay.classList.remove('open');document.body.style.overflow='';}
  var jackBtns=document.querySelectorAll('[data-jackin]');
  for(var j=0;j<jackBtns.length;j++)jackBtns[j].addEventListener('click',openJackIn);
  document.getElementById('abortBtn').addEventListener('click',closeOverlay);
  document.getElementById('panicBtn').addEventListener('click',function(){endDive(false,'Disconnected.','');});
  document.getElementById('againBtn').addEventListener('click',retryGame);
  var rsB=document.getElementById('restartBtn');if(rsB)rsB.addEventListener('click',retryGame);
  document.getElementById('closeBtn').addEventListener('click',closeOverlay);
  document.addEventListener('keydown',function(e){
    if(!overlay.classList.contains('open'))return;
    if(e.key==='Escape')closeOverlay();
    else if(e.code==='KeyR'&&!e.repeat&&(gameRunning||!phaseEnd.classList.contains('hidden')))retryGame();
  });

/* --- boot loader progress --- */
(function(){
  var bar=document.getElementById('bootBar'),pct=document.getElementById('bootPct'),box=document.getElementById('bootLoader');
  if(!box)return;
  var p=0,done=false;
  var iv=setInterval(function(){ if(p<88){p+=Math.max(1,Math.round((88-p)*0.14));paint();} },110);
  function paint(){ if(bar)bar.style.width=p+'%'; if(pct)pct.textContent='ESTABLISHING LINK\u2026 '+p+'%'; }
  function finish(){ if(done)return; done=true; clearInterval(iv); p=100; paint();
    setTimeout(function(){ box.classList.add('done'); setTimeout(function(){ if(box.parentNode)box.parentNode.removeChild(box); },520); },180); }
  if(document.readyState==='complete')finish();
  else window.addEventListener('load',finish);
  setTimeout(finish,6000); /* never trap the player behind the loader */
  paint();
})();
/* --- PWA service worker --- */
if('serviceWorker' in navigator){
  window.addEventListener('load',function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
}
