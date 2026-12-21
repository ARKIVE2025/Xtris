/* XTRIX — comic intro (D.L. approved Dec 12, 2026).
   The Operator speaks to the new player while the signal is still locking
   in: mission and instructions before they are fully in. 9 panels, tap to
   advance, clear SKIP, final panel drops straight into Floor 14 gameplay.
   Panels showing the Runner use the selected male/female art. Art lives in
   js/comic-art.js and is lazy-loaded on PLAY, never on page load. If the art
   fails to load, play() calls back immediately — never trap the player. */
"use strict";
window.XtrixComic=(function(){
  var PANELS=[
    {art:'01-operator',line:"Easy. I am your Operator. I stay outside — and I watch every board you enter."},
    {art:'02-chair',runner:true,line:"I read the code around you and talk you out. When my phone rings, listen."},
    {art:'03-manifest',line:"Meridian has the manifest. Names. Locations. People we already freed."},
    {art:'04-four-floors',line:"Four floors down. Keycard. Security. Drive. Then run.",
     hint:"KEYCARD \u2192 HACK 3 TERMINALS \u2192 TAKE THE DRIVE \u2192 RINGING PHONE"},
    {art:'05-search-hack',runner:true,line:"At a glowing spot, hold. Don't tap. Let the bar fill.",
     hint:"HOLD SEARCH / HACK"},
    {art:'06-agent-host',line:"One of them isn't a person anymore. Watch who they're facing."},
    {art:'07-hide-code',runner:true,line:"Hide. Throw the trace scrambler \u2014 it breaks his lock. CODE shows the system, but Trace rises.",
     hint:"HIDE \u00b7 THROW \u00b7 CODE"},
    {art:'08-phones',line:"Escape phone sends you back up. The ringing phone gets you out."},
    {art:'09-fully-in',runner:true,line:"Don't let him touch you. You're in. Find the keycard.",
     hint:"FIND KEYCARD"}
  ];
  var CSS=
    '#comicIntro{position:fixed;inset:0;z-index:60;background:#000;display:none;'+
    'font-family:"Share Tech Mono",monospace;-webkit-tap-highlight-color:transparent;cursor:pointer;user-select:none}'+
    '#comicIntro.open{display:block}'+
    '#comicIntro img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 30%}'+
    '#comicBar{position:absolute;left:0;right:0;bottom:0;padding:14px 18px calc(14px + env(safe-area-inset-bottom));'+
    'background:linear-gradient(transparent,rgba(0,0,0,.92) 30%);color:#e8f5ea}'+
    '#comicFrom{color:#46ff7a;font-size:.68rem;letter-spacing:.28em;margin-bottom:5px}'+
    '#comicLine{font-size:clamp(1rem,3.4vmin,1.35rem);line-height:1.35;max-width:56ch}'+
    '#comicHint{color:#ffb340;font-size:clamp(.7rem,2.2vmin,.85rem);letter-spacing:.18em;margin-top:7px;min-height:1em}'+
    '#comicLoad{display:none;height:6px;background:rgba(232,245,234,.18);margin-top:14px;max-width:420px}'+'#comicLoad i{display:block;height:100%;width:0;background:#46ff7a;transition:width 1.5s linear}'+'#comicTap{position:absolute;right:18px;bottom:calc(14px + env(safe-area-inset-bottom));color:#9db8a3;'+
    'font-size:.65rem;letter-spacing:.22em}'+
    '#comicSkip{position:absolute;z-index:2;right:calc(118px + env(safe-area-inset-right,0px));top:calc(12px + env(safe-area-inset-top));'+
    'font-family:inherit;font-size:.72rem;letter-spacing:.22em;color:#e8f5ea;background:rgba(0,0,0,.65);'+
    'border:1px solid rgba(70,255,122,.55);padding:10px 16px;cursor:pointer}'+
    '#comicDots{position:absolute;z-index:2;left:16px;top:calc(16px + env(safe-area-inset-top));display:flex;gap:5px}'+
    '#comicDots i{width:18px;height:3px;background:rgba(232,245,234,.28)}'+
    '#comicDots i.on{background:#46ff7a}'+
    '@media (prefers-reduced-motion:no-preference){#comicIntro img{animation:comicIn .35s ease}'+
    '@keyframes comicIn{from{opacity:.25}to{opacity:1}}}';
  /* ACT 3 story strip (D.L. Dec 19 2026): Board 3 start is story,
     not instructions - comic panels, then XTRIX LOADING, no level
     hints anywhere in it. Art already on the page (story/board3). */
  var ACT3=[
    {src:function(){return window.XTRIX_STORY_ART&&XTRIX_STORY_ART.t23;},voice:'story23',
     line:"You know the Chair now. You know the code."},
    {src:function(){return window.XTRIX_BOARD3_ART&&XTRIX_BOARD3_ART.lobby;},
     line:"The hotel lines are down. People inside are cut off \u2014 every call a person, waiting."},
    {src:function(){return window.XTRIX_BOARD3_ART&&XTRIX_BOARD3_ART.run1;},
     line:"Behind every maintenance door, a switchboard. The lines remember where they belong."},
    {src:function(){return window.XTRIX_BOARD3_ART&&XTRIX_BOARD3_ART.board;},
     line:"Patch them through, floor by floor, in order. Every line you fix frees someone."},
    {src:function(){return window.XTRIX_BOARD3_ART&&XTRIX_BOARD3_ART.run4;},
     line:"Two signals, Runner. Two of them in this hotel, closing from opposite sides. I will keep the line open."},
    {loading:true,line:"XTRIX LOADING"}
  ];
  var box,img,lineEl,hintEl,dots,tapEl,loadEl,idx=0,done=null,loading=null,active=false,panels=PANELS,loadTimer=null;
  function runnerKey(){
    var id=window.XtrixCharacters&&XtrixCharacters.runnerId&&XtrixCharacters.runnerId();
    return id==='runnerF'?'female':'male';
  }
  function artKey(p){return p.runner?p.art+'-'+runnerKey():p.art;}
  function loadArt(){
    if(window.XtrixComicArt)return Promise.resolve(true);
    if(loading)return loading;
    loading=new Promise(function(res){
      var s=document.createElement('script');s.src='js/comic-art.js?v=220';
      s.onload=function(){res(!!window.XtrixComicArt);};
      s.onerror=function(){loading=null;res(false);};
      document.head.appendChild(s);
    });
    return loading;
  }
  function build(){
    if(box)return;
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    box=document.createElement('div');box.id='comicIntro';
    box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
    box.setAttribute('aria-label','Operator briefing. Tap to continue.');
    /* v275: Modal Operator HUD (portrait + waveform) here too. */
    box.innerHTML='<img alt="" /><div id="comicDots"></div>'+
      '<button type="button" id="comicSkip">SKIP \u25b8\u25b8</button>'+
      '<div id="comicBar" class="op-hud">'+(window.OperatorHud?OperatorHud.html('','', 'comicFrom','comicLine'):
        '<div id="comicFrom">OPERATOR</div><div id="comicLine"></div>')+'</div>'+
      '<div id="comicTap">TAP \u25b8</div>';
    var _main=box.querySelector('.op-hud-main')||box.querySelector('#comicBar');
    _main.insertAdjacentHTML('beforeend','<div id="comicHint"></div><div id="comicLoad"><i></i></div>');
    document.body.appendChild(box);
    img=box.querySelector('img');lineEl=box.querySelector('#comicLine');
    hintEl=box.querySelector('#comicHint');dots=box.querySelector('#comicDots');loadEl=box.querySelector('#comicLoad');
    tapEl=box.querySelector('#comicTap');
    for(var k=0;k<9;k++)dots.appendChild(document.createElement('i'));
    box.addEventListener('click',function(){advance();});
    box.querySelector('#comicSkip').addEventListener('click',function(e){
      e.stopPropagation();finish();
    });
    document.addEventListener('keydown',function(e){
      if(!active)return;
      if(e.key==='Escape'){e.stopPropagation();finish();}
      else if(e.key===' '||e.key==='Enter'||e.key==='ArrowRight'){e.preventDefault();advance();}
    },true);
  }
  function panelSrc(p){
    if(p.src)return p.src()||'';
    return (window.XtrixComicArt&&window.XtrixComicArt[artKey(p)])||'';}
  function show(i){
    idx=i;var p=panels[i];
    img.src=p.loading?(window.XTRIX_BOARD3_ART&&XTRIX_BOARD3_ART.lobby)||'':panelSrc(p);
    img.style.opacity=p.loading?'.35':'';
    lineEl.textContent=p.line;
    /* v256: comic/board-entry beats are text-only. */
    hintEl.textContent=p.hint||'';
    loadEl.style.display=p.loading?'block':'none';
    if(p.loading){var bar=loadEl.querySelector('i');bar.style.width='0';
      requestAnimationFrame(function(){bar.style.width='100%';});
      loadTimer=setTimeout(finish,1700);}
    tapEl.textContent=p.loading?'ACT 3 \u2014 THE SWITCHBOARD':
      i===panels.length-1?'TAP \u2014 JACK IN \u25b8':'TAP \u25b8';
    for(var d=0;d<dots.children.length;d++){
      dots.children[d].style.display=d<panels.length?'':'none';
      dots.children[d].className=d<=i?'on':'';}
    if(panels[i+1]&&!panels[i+1].loading){var n=new Image();n.src=panelSrc(panels[i+1]);}
  }
  function advance(){
    if(!active)return;
    if(idx>=panels.length-1){finish();return;}
    show(idx+1);
  }
  function finish(){
    if(!active)return;
    active=false;if(loadTimer){clearTimeout(loadTimer);loadTimer=null;}if(window.XtrixOpVoice)XtrixOpVoice.stop();box.classList.remove('open');
    var cb=done;done=null;if(cb)cb();
  }
  /* cb runs when the briefing ends (final tap, SKIP, Esc) or at once if the
     art cannot load. Returns a promise only for tests. */
  function play(cb){
    return loadArt().then(function(ok){
      if(!ok||!window.XtrixComicArt){if(cb)cb();return false;}
      build();panels=PANELS;done=cb;active=true;box.classList.add('open');show(0);
      return true;
    });
  }
  /* Act 3 strip: story panels + XTRIX LOADING, no hints. Art is
     already loaded with the page; missing art still shows lines. */
  function playAct3(cb){
    build();panels=ACT3;done=cb;active=true;box.classList.add('open');show(0);
    return Promise.resolve(true);
  }
  return {play:play,playAct3:playAct3,panels:PANELS,act3:ACT3,artKey:artKey,
    _state:function(){return {active:active,idx:idx};}};
})();
