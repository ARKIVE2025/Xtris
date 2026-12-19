/* Jack In — looping music (plug-in).
   Main track: assets/cybermatrix.mp3.b64.
   Boards 3 + 4 track (credit: jsmaff):
   assets/xtrix-board34.mp3.b64.part1-4 (split text, so it
   pushes via snapshot; joined + decoded to a blob URL).
   Both tracks lazy-load on first gesture / board entry only,
   decode once, and keep their own playback position.
   Mute (localStorage), Settings toggle, Operator voice duck
   (op-voice sets #bgMusic volume directly) and hidden-tab
   pause/resume are preserved across track switches. */
"use strict";
(function(){
  var music=document.getElementById('bgMusic');
  var btn=document.getElementById('musicToggle');
  if(!music||!btn)return;
  var TRACKS={
    main:['assets/cybermatrix.mp3.b64'],
    board34:['assets/xtrix-board34.mp3.b64.part1',
             'assets/xtrix-board34.mp3.b64.part2',
             'assets/xtrix-board34.mp3.b64.part3',
             'assets/xtrix-board34.mp3.b64.part4']
  };
  var muted=false,wasPlaying=false,gestured=false;
  var current=null,urls={},loading={},positions={};
  try{muted=localStorage.getItem('jackin-music-muted')==='1';}catch(e){}
  music.volume=0.65;
  music.loop=true;

  function board34Active(){
    if(window.XTRIX_BOARD===3)return true;
    var b3=document.getElementById('board3');
    if(b3&&!b3.classList.contains('hidden'))return true;
    return !!document.querySelector('.df-board4');
  }
  function wantedTrack(){return board34Active()?'board34':'main';}

  function load(name){
    if(urls[name])return Promise.resolve(urls[name]);
    if(loading[name])return loading[name];
    loading[name]=Promise.all(TRACKS[name].map(function(src){
      return fetch(src).then(function(r){
        if(!r.ok)throw new Error(src);
        return r.text();
      });
    })).then(function(parts){
      var bin=atob(parts.join('').replace(/\s/g,''));
      var bytes=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      urls[name]=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
      return urls[name];
    }).catch(function(){loading[name]=null;return null;});
    return loading[name];
  }

  function render(){
    var on=!music.paused;
    btn.classList.toggle('off',muted||!on);
    btn.setAttribute('aria-pressed',on?'true':'false');
  }
  function play(){
    if(muted||document.hidden)return;
    var name=wantedTrack();
    if(current!==name){switchTo(name);return;}
    if(!urls[name]){load(name).then(function(u){if(u&&current===name)play();});return;}
    var p=music.play();
    if(p&&p.catch)p.catch(function(){});
  }
  function switchTo(name){
    var wasOn=!music.paused||(gestured&&!muted);
    if(current)positions[current]=music.currentTime||0;
    current=name;
    if(!wasOn)return; /* muted/paused: load lazily on play */
    load(name).then(function(u){
      if(!u||current!==name)return;
      if(music.src!==u)music.src=u;
      try{music.currentTime=positions[name]||0;}catch(e){}
      if(wasOn&&!muted&&!document.hidden)play();
      render();
    });
  }
  function checkBoard(){
    var name=wantedTrack();
    if(name!==current&&(gestured||!music.paused))switchTo(name);
    else if(!current)current=name;
  }

  function firstTap(e){
    if(e.target&&e.target.closest&&e.target.closest('#musicToggle'))return;
    gestured=true;
    checkBoard();
    play();
  }
  document.addEventListener('pointerdown',firstTap);
  document.addEventListener('keydown',function(){gestured=true;checkBoard();play();});
  btn.addEventListener('click',function(e){
    e.stopPropagation();
    gestured=true;
    if(music.paused){
      muted=false;
      try{localStorage.setItem('jackin-music-muted','0');}catch(err){}
      checkBoard();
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

  /* Board entry/exit: Board 3 toggles #board3.hidden (and
     XTRIX_BOARD), Board 4 adds/removes .df-board4. Watch the
     DOM, with a slow poll as backstop. No board code touched. */
  if(window.MutationObserver){
    new MutationObserver(checkBoard).observe(document.body,{
      childList:true,subtree:true,attributes:true,attributeFilter:['class']
    });
  }
  setInterval(checkBoard,700);
  current=wantedTrack();
  render();

  window.XtrixMusic={
    current:function(){return current;},
    check:checkBoard,
    _tracks:TRACKS
  };
})();
