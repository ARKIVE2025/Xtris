/* Jack In — looping music (plug-in).
   Main track: assets/cybermatrix.mp3.b64.
   Boards 4 + 5 track (credit: jsmaff):
   assets/xtrix-board34.mp3.b64.part1-4 (split text, so it
   pushes via snapshot; joined + decoded to a blob URL).
   Board 7 track (D.L. supplied "Trinity Dreams", v418):
   assets/xtrix-board7.mp3.b64.part1-3, same split/joined
   scheme; lazy-loads on Board 7 entry (body.b7-open),
   never precached, so non-Board-7 players never fetch it.
   Main track decodes at load (as before v202) so the first
   tap can play inside the gesture (iOS blocks async play);
   Board 4+5 track lazy-loads on board entry. Decode once,
   keep per-track position. v203: play() must assign the
   decoded blob to music.src - v202 loaded it but never set
   src on the first track, so play() hit an empty element.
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
             'assets/xtrix-board34.mp3.b64.part4'],
    board7:['assets/xtrix-board7.mp3.b64.part1',
            'assets/xtrix-board7.mp3.b64.part2',
            'assets/xtrix-board7.mp3.b64.part3']
  };
  var muted=false,wasPlaying=false,gestured=false;
  /* v229 tone: tracks were loudness-mismatched at one volume
     (main -38 LUFS thin/bright, board34 -19 LUFS full), so
     Board 1 stealth had near-silent music under loud voice.
     Main asset re-mastered darker/louder; per-track profile
     matches levels. Stealth main plays slow/dark (rate .94,
     pitch follows), Trace>=75 lifts rate/volume (chase). */
  var PROFILE={main:{volume:0.65,rate:0.94},board34:{volume:0.34,rate:1},
    /* v418: Trinity Dreams measured -14.7 LUFS (hot), so a
       lower profile volume matches the other tracks. */
    board7:{volume:0.30,rate:1}};
  var ducked=false;
  function baseVolume(){return PROFILE[current||'main'].volume;}
  function traceHigh(){var el=document.getElementById('tracePct');
    return el&&parseInt(el.textContent,10)>=75;}
  function applyTone(){
    var p=PROFILE[current||'main'];
    var hot=current==='main'&&traceHigh();
    try{music.preservesPitch=false;music.mozPreservesPitch=false;
      music.webkitPreservesPitch=false;}catch(e){}
    music.playbackRate=hot?1.0:p.rate;
    if(!ducked)music.volume=hot?0.8:p.volume;
  }
  var current=null,urls={},loading={},positions={};
  try{muted=localStorage.getItem('jackin-music-muted')==='1';}catch(e){}
  music.loop=true;

  function nextTrackActive(){
    /* New track: Board 4 (.df-board4) and Board 5 rooftop
       (.df-roof) only (D.L. 19 Dec). Board 3 keeps the
       main track, same as menu/Boards 1-2. */
    return !!document.querySelector('.df-board4,.df-roof');
  }
  function wantedTrack(){
    /* v418: Board 7 (Operator Console, body.b7-open) gets
       its own track; closing it returns to main/board34.
       The class MutationObserver below already watches
       class changes, so entry/exit switch with no poll lag. */
    if(document.body&&document.body.classList.contains('b7-open'))return 'board7';
    return nextTrackActive()?'board34':'main';
  }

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
  function ensureSrc(name){
    var u=urls[name];
    if(u&&music.src!==u){
      music.src=u;
      try{music.currentTime=positions[name]||0;}catch(e){}
    }
    return !!u;
  }
  function play(){
    if(muted||document.hidden)return;
    var name=wantedTrack();
    if(current!==name){switchTo(name);return;}
    if(!ensureSrc(name)){
      load(name).then(function(u){
        if(u&&current===name&&gestured&&!muted&&!document.hidden)play();
      });
      return;
    }
    var p=music.play();
    if(p&&p.catch)p.catch(function(){render();});
    render();
  }
  function switchTo(name){
    var wasOn=!music.paused||(gestured&&!muted);
    if(current)positions[current]=music.currentTime||0;
    current=name;applyTone();
    if(!wasOn)return; /* muted/paused: load lazily on play */
    load(name).then(function(u){
      if(!u||current!==name)return;
      ensureSrc(name);
      if(wasOn&&!muted&&!document.hidden)play();
      render();
    });
  }
  function checkBoard(){
    applyTone(); /* chase lift follows Trace on the poll */
    var name=wantedTrack();
    if(name!==current&&(gestured||!music.paused))switchTo(name);
    else if(!current)current=name;
    /* v205: Board 5 opens after the jack-in transition +
       async lazy load, so the switch play() lands outside
       the tap gesture and iOS can reject it, leaving the
       roof silent (Board 4 entry is closer to the tap).
       Poll/tap retry: if we should be playing and aren't,
       play again - the next poll or tap recovers. */
    else if(gestured&&!muted&&!document.hidden&&music.paused&&urls[name])play();
  }

  function firstTap(e){
    if(e.target&&e.target.closest&&e.target.closest('#musicToggle'))return;
    gestured=true;
    checkBoard();
    play();
  }
  document.addEventListener('pointerdown',firstTap,true); /* capture: fight controls can't swallow the retry tap */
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

  /* Board entry/exit: Board 4 adds/removes .df-board4,
     Board 5 adds/removes .df-roof; Board 3 stays on main.
     Watch the DOM, slow poll backstop. No board code touched. */
  if(window.MutationObserver){
    new MutationObserver(checkBoard).observe(document.body,{
      childList:true,subtree:true,attributes:true,attributeFilter:['class']
    });
  }
  setInterval(checkBoard,700);
  current=wantedTrack();applyTone();
  /* Decode + assign the starting track now (no autoplay):
     first tap then plays synchronously in the gesture. */
  load(current).then(function(){ensureSrc(current);render();});
  /* v205: decode the Boards 4/5 track up front too, so
     entering Board 5 switches src synchronously instead of
     fetch-then-play outside the gesture. v418: Board 7's
     track is NOT preloaded for everyone (TEST-only board,
     2.4MB of b64); it lazy-loads on entry and the poll/tap
     retry in checkBoard recovers play if iOS rejects the
     first async play(). */
  if(current!=='board7')load(current==='board34'?'main':'board34');
  render();

  window.XtrixMusic={
    current:function(){return current;},
    check:checkBoard,
    play:play,
    _state:function(){return{current:current,src:music.src||'',paused:music.paused,muted:muted,gestured:gestured,loaded:Object.keys(urls)};},
    _tracks:TRACKS,baseVolume:baseVolume,
    _setDucked:function(on){ducked=!!on;if(!ducked)applyTone();},
    _profile:PROFILE,_applyTone:applyTone
  };
})();
