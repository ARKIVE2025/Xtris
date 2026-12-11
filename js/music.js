/* Jack In — CYBERMATRIX looping music (plug-in).
   Track lives in assets/cybermatrix.mp3.b64 (text, so it pushes via snapshot);
   decoded to a blob URL on first load. */
"use strict";
(function(){
  var music=document.getElementById('bgMusic');
  var btn=document.getElementById('musicToggle');
  if(!music||!btn)return;
  var muted=false, wasPlaying=false, ready=false, wantPlay=false;
  try{muted=localStorage.getItem('jackin-music-muted')==='1';}catch(e){}
  music.volume=0.65;
  fetch('assets/cybermatrix.mp3.b64').then(function(r){return r.text();}).then(function(b64){
    var bin=atob(b64.replace(/\s/g,''));
    var bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    music.src=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
    ready=true;
    if(wantPlay)play();
  }).catch(function(){});
  function render(){
    var on=!music.paused;
    btn.classList.toggle('off',muted||!on);
    btn.setAttribute('aria-pressed',on?'true':'false');
  }
  function play(){
    if(muted)return;
    if(!ready){wantPlay=true;return;}
    var p=music.play();
    if(p&&p.catch)p.catch(function(){});
  }
  function firstTap(e){
    if(e.target&&e.target.closest&&e.target.closest('#musicToggle'))return;
    play();
  }
  document.addEventListener('pointerdown',firstTap);
  document.addEventListener('keydown',function(){play();});
  btn.addEventListener('click',function(e){
    e.stopPropagation();
    if(music.paused){
      muted=false;
      try{localStorage.setItem('jackin-music-muted','0');}catch(err){}
      play();
    }else{
      muted=true;
      music.pause();
      try{localStorage.setItem('jackin-music-muted','1');}catch(err){}
    }
    render();
  });
  music.addEventListener('play',render);
  music.addEventListener('pause',render);
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){wasPlaying=!music.paused;if(wasPlaying)music.pause();}
    else if(wasPlaying){wasPlaying=false;play();}
  });
  render();
})();
