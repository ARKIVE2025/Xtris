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
    {art:'07-hide-code',runner:true,line:"Hide. Throw a decoy. CODE shows the system \u2014 but Trace rises.",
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
    '#comicTap{position:absolute;right:18px;bottom:calc(14px + env(safe-area-inset-bottom));color:#9db8a3;'+
    'font-size:.65rem;letter-spacing:.22em}'+
    '#comicSkip{position:absolute;z-index:2;right:calc(118px + env(safe-area-inset-right,0px));top:calc(12px + env(safe-area-inset-top));'+
    'font-family:inherit;font-size:.72rem;letter-spacing:.22em;color:#e8f5ea;background:rgba(0,0,0,.65);'+
    'border:1px solid rgba(70,255,122,.55);padding:10px 16px;cursor:pointer}'+
    '#comicDots{position:absolute;z-index:2;left:16px;top:calc(16px + env(safe-area-inset-top));display:flex;gap:5px}'+
    '#comicDots i{width:18px;height:3px;background:rgba(232,245,234,.28)}'+
    '#comicDots i.on{background:#46ff7a}'+
    '@media (prefers-reduced-motion:no-preference){#comicIntro img{animation:comicIn .35s ease}'+
    '@keyframes comicIn{from{opacity:.25}to{opacity:1}}}';
  var box,img,lineEl,hintEl,dots,tapEl,idx=0,done=null,loading=null,active=false;
  function runnerKey(){
    var id=window.XtrixCharacters&&XtrixCharacters.runnerId&&XtrixCharacters.runnerId();
    return id==='runnerF'?'female':'male';
  }
  function artKey(p){return p.runner?p.art+'-'+runnerKey():p.art;}
  function loadArt(){
    if(window.XtrixComicArt)return Promise.resolve(true);
    if(loading)return loading;
    loading=new Promise(function(res){
      var s=document.createElement('script');s.src='js/comic-art.js?v=207';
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
    box.innerHTML='<img alt="" /><div id="comicDots"></div>'+
      '<button type="button" id="comicSkip">SKIP \u25b8\u25b8</button>'+
      '<div id="comicBar"><div id="comicFrom">\u260e OPERATOR</div>'+
      '<div id="comicLine"></div><div id="comicHint"></div></div>'+
      '<div id="comicTap">TAP \u25b8</div>';
    document.body.appendChild(box);
    img=box.querySelector('img');lineEl=box.querySelector('#comicLine');
    hintEl=box.querySelector('#comicHint');dots=box.querySelector('#comicDots');
    tapEl=box.querySelector('#comicTap');
    PANELS.forEach(function(){dots.appendChild(document.createElement('i'));});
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
  function show(i){
    idx=i;var p=PANELS[i];
    img.src=window.XtrixComicArt[artKey(p)]||'';
    lineEl.textContent=p.line;if(window.XtrixOpVoice)XtrixOpVoice.speak('comic'+(i+1),{urgent:true});hintEl.textContent=p.hint||'';
    tapEl.textContent=i===PANELS.length-1?'TAP \u2014 JACK IN \u25b8':'TAP \u25b8';
    for(var d=0;d<dots.children.length;d++)
      dots.children[d].className=d<=i?'on':'';
    /* decode the next panel while this one is being read */
    if(PANELS[i+1]){var n=new Image();n.src=window.XtrixComicArt[artKey(PANELS[i+1])]||'';}
  }
  function advance(){
    if(!active)return;
    if(idx>=PANELS.length-1){finish();return;}
    show(idx+1);
  }
  function finish(){
    if(!active)return;
    active=false;if(window.XtrixOpVoice)XtrixOpVoice.stop();box.classList.remove('open');
    var cb=done;done=null;if(cb)cb();
  }
  /* cb runs when the briefing ends (final tap, SKIP, Esc) or at once if the
     art cannot load. Returns a promise only for tests. */
  function play(cb){
    return loadArt().then(function(ok){
      if(!ok||!window.XtrixComicArt){if(cb)cb();return false;}
      build();done=cb;active=true;box.classList.add('open');show(0);
      return true;
    });
  }
  return {play:play,panels:PANELS,artKey:artKey,
    _state:function(){return {active:active,idx:idx};}};
})();
