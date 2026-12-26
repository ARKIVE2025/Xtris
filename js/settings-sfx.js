/* XTRIX — settings + sound effects plug-in.
   Effects are synthesized with WebAudio, plus one sampled fight
   impact (v148): cropped 1.705-2.040s from "FGHTImpt_Punch Sounds
   Strong" by Guilherme Silveira Miotto, Leonardo Felix Costa and
   Gabriel Reynaud Barbosa Reis / posdesigndesom, Freesound 847838,
   CC BY 4.0. Credit also at the bottom of index.html. The crop is
   embedded below so offline play keeps working.
   Hooks in by observing the HUD the game already writes (#gameMsg,
   #phoneHud, #endStatus) — game.js needs no changes.
   Settings persist through JackSave when present. */
"use strict";
(function(){
  var save=window.JackSave||null;
  function get(k,d){try{var v=save?save.getSetting(k):JSON.parse(localStorage.getItem('xtrix-'+k));return v==null?d:v;}catch(e){return d;}}
  function set(k,v){try{if(save)save.setSetting(k,v);else localStorage.setItem('xtrix-'+k,JSON.stringify(v));}catch(e){}}
  var sfxOn=get('sfx',true)!==false;
  var phoneRingOn=get('phoneRing',true)!==false; /* v395 D.L.: real ringing, own mute */
  var vibOn=get('vibration',true)!==false;
  var liveOperatorOn=get('liveOperator',true)!==false;
  var opVoiceOn=get('operatorVoice',true)!==false;
  var joystickOn=get('joystick',true)!==false;

  /* ---------- synth v2: layered, filtered, space ----------
     Modern sound design, still zero audio files: sub + body + air
     layers, filter sweeps, stereo width, feedback delay + generated
     impulse reverb, soft compression so nothing clips harsh. */
  var ctx=null,master=null,verb=null,delaySend=null;
  function audio(){
    if(!sfxOn)return null;
    try{
      if(!ctx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
        ctx=new AC();
        var comp=ctx.createDynamicsCompressor();
        comp.threshold.value=-18;comp.knee.value=18;comp.ratio.value=6;
        comp.attack.value=0.003;comp.release.value=0.18;
        master=ctx.createGain();master.gain.value=0.85;
        master.connect(comp);comp.connect(ctx.destination);
        /* generated impulse reverb: 1.6s decaying stereo noise */
        verb=ctx.createConvolver();
        var len=Math.floor(ctx.sampleRate*1.6),imp=ctx.createBuffer(2,len,ctx.sampleRate);
        for(var ch=0;ch<2;ch++){var d=imp.getChannelData(ch);
          for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
        verb.buffer=imp;
        var verbGain=ctx.createGain();verbGain.gain.value=0.32;
        verb.connect(verbGain);verbGain.connect(master);
        /* dotted feedback delay for UI/code sparkle */
        delaySend=ctx.createDelay(1);delaySend.delayTime.value=0.16;
        var fb=ctx.createGain();fb.gain.value=0.34;
        var dFilt=ctx.createBiquadFilter();dFilt.type='lowpass';dFilt.frequency.value=3200;
        var dGain=ctx.createGain();dGain.gain.value=0.22;
        delaySend.connect(dFilt);dFilt.connect(fb);fb.connect(delaySend);
        dFilt.connect(dGain);dGain.connect(master);dGain.connect(verb);
      }
      if(ctx.state==='suspended')ctx.resume();
      return ctx;
    }catch(e){return null;}
  }
  function out(pan,wet,echo){
    var c=ctx,g=c.createGain(),dest=g;
    if(c.createStereoPanner){var p=c.createStereoPanner();p.pan.value=pan||0;g.connect(p);dest=p;}
    dest.connect(master);
    if(wet){var w=c.createGain();w.gain.value=wet;dest.connect(w);w.connect(verb);}
    if(echo){var e=c.createGain();e.gain.value=echo;dest.connect(e);e.connect(delaySend);}
    return g;
  }
  function tone(freq,dur,type,vol,when,slideTo,opt){
    var c=audio();if(!c)return;opt=opt||{};
    var t=c.currentTime+(when||0),o=c.createOscillator(),g=c.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(freq,t);
    if(slideTo)o.frequency.exponentialRampToValueAtTime(Math.max(20,slideTo),t+dur);
    if(opt.detune)o.detune.value=opt.detune;
    var peak=vol||0.18,atk=opt.attack||0.008;
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(peak,t+atk);
    if(opt.sustain)g.gain.exponentialRampToValueAtTime(peak*opt.sustain,t+dur*0.55);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    var head=o;
    if(opt.filter){var f=c.createBiquadFilter();f.type=opt.filterType||'lowpass';
      f.frequency.setValueAtTime(opt.filter,t);
      if(opt.filterTo)f.frequency.exponentialRampToValueAtTime(opt.filterTo,t+dur);
      f.Q.value=opt.q||0.8;o.connect(f);head=f;}
    head.connect(g);g.connect(out(opt.pan,opt.wet,opt.echo));
    o.start(t);o.stop(t+dur+0.08);
  }
  function noise(dur,vol,when,filterFreq,opt){
    var c=audio();if(!c)return;opt=opt||{};
    var t=c.currentTime+(when||0),len=Math.max(1,Math.floor(c.sampleRate*dur));
    var buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
    for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
    var src=c.createBufferSource();src.buffer=buf;src.loop=true;
    var f=c.createBiquadFilter();f.type=opt.filterType||'bandpass';
    f.frequency.setValueAtTime(filterFreq||1200,t);
    if(opt.filterTo)f.frequency.exponentialRampToValueAtTime(opt.filterTo,t+dur);
    f.Q.value=opt.q||0.9;
    var g=c.createGain(),peak=vol||0.12;
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(peak,t+(opt.attack||0.01));
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    src.connect(f);f.connect(g);g.connect(out(opt.pan,opt.wet,opt.echo));
    src.start(t);src.stop(t+dur+0.05);
  }
  /* Sampled punch impact: decoded lazily on fight open (never at
     page start), 0.335s mono MP3, peak-safe. Kick reuses the crop
     at 0.76 rate through a lowpass - lower, heavier, longer. */
  var PUNCH_B64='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';
  var punchBuf=null,punchLoading=false;
  function loadPunch(){
    var c=audio();if(!c||punchBuf||punchLoading)return;
    punchLoading=true;
    try{
      var bin=atob(PUNCH_B64),bytes=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      var done=function(buf){punchBuf=buf;punchLoading=false;};
      var fail=function(){punchLoading=false;};
      var p=c.decodeAudioData(bytes.buffer,done,fail);
      if(p&&p.catch)p.catch(fail);
    }catch(e){punchLoading=false;}
  }
  function punchSample(kick){
    var c=audio();if(!c)return;
    if(!punchBuf){loadPunch();FX.deny();return;}
    var src=c.createBufferSource();src.buffer=punchBuf;
    src.playbackRate.value=kick?0.76:1.03;
    var f=c.createBiquadFilter();f.type='lowpass';
    f.frequency.value=kick?1700:5200;
    var g=c.createGain();g.gain.value=kick?0.9:0.72;
    src.connect(f);f.connect(g);g.connect(out(0,0.08,0));
    src.start();
  }
  function buzz(pattern){if(vibOn&&navigator.vibrate)try{navigator.vibrate(pattern);}catch(e){}}


  /* ---------- v395: REAL phone ringing (D.L.) ----------
     A classic dual-bell telephone ring, synthesized so it works
     offline with no audio file: two resonant bells struck
     alternately ~20x/sec (complementary amplitude modulation of
     bell partials + band-passed clapper noise), in real ring
     cadence — 1.7s ring, 1.3s silence, repeat — for as long as
     a phone is actually ringing. Sources are named (board1,
     board3, board4, board5, board7) so overlapping phones share
     one ring and it stops the moment the last one is answered /
     left / paused. Muted by SOUND FX off, the PHONE RING
     setting, Board 7's own SOUND toggle, or a hidden tab. */
  var ringSources={},ringTimer=0,ringNext=0,ringNodes=[];
  function ringWanted(){return sfxOn&&phoneRingOn&&
    Object.keys(ringSources).length>0&&!document.hidden;}
  function ringStopNodes(){
    ringNodes.splice(0).forEach(function(n){
      try{if(n.stop)n.stop();}catch(e){}
      try{n.disconnect();}catch(e){}});}
  function ringPause(){
    if(ringTimer){clearInterval(ringTimer);ringTimer=0;}
    ringStopNodes();}
  function ringBurst(at,dur){
    var c=audio();if(!c)return;
    var bus=c.createGain();bus.gain.value=0.9;
    bus.connect(out(0,0.16,0));ringNodes.push(bus);
    /* bell partials: [freq, vol, bell 0/1] */
    [[1244,0.105,0],[1866,0.062,0],[2489,0.034,0],
     [1046,0.095,1],[1568,0.058,1],[2093,0.032,1]].forEach(function(pt){
      var o=c.createOscillator();o.type='sine';o.frequency.value=pt[0];
      var g=c.createGain();
      /* 20Hz clapper: bell A loud while bell B is quiet, swapping */
      var lfo=c.createOscillator();lfo.type='square';lfo.frequency.value=20;
      var depth=c.createGain();depth.gain.value=pt[1]*0.48;
      if(pt[2])depth.gain.value=-depth.gain.value;
      g.gain.setValueAtTime(pt[1]*0.52,at);
      lfo.connect(depth);depth.connect(g.gain);
      var env=c.createGain();
      env.gain.setValueAtTime(0.0001,at);
      env.gain.exponentialRampToValueAtTime(1,at+0.012);
      env.gain.setValueAtTime(1,at+Math.max(0.02,dur-0.05));
      env.gain.exponentialRampToValueAtTime(0.0001,at+dur);
      o.connect(g);g.connect(env);env.connect(bus);
      o.start(at);o.stop(at+dur+0.05);
      lfo.start(at);lfo.stop(at+dur+0.05);
      ringNodes.push(o,lfo,g,env,depth);});
    /* clapper / mechanism noise through a bell-body bandpass */
    var len=Math.max(1,Math.floor(c.sampleRate*dur));
    var buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
    for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
    var src=c.createBufferSource();src.buffer=buf;
    var f=c.createBiquadFilter();f.type='bandpass';
    f.frequency.value=2700;f.Q.value=2.2;
    var ng=c.createGain();
    var nlfo=c.createOscillator();nlfo.type='square';nlfo.frequency.value=20;
    var ndepth=c.createGain();ndepth.gain.value=0.016;
    ng.gain.setValueAtTime(0.017,at);
    nlfo.connect(ndepth);ndepth.connect(ng.gain);
    src.connect(f);f.connect(ng);ng.connect(bus);
    src.start(at);src.stop(at+dur+0.05);
    nlfo.start(at);nlfo.stop(at+dur+0.05);
    ringNodes.push(src,nlfo,f,ng,ndepth);
  }
  function ringEnsure(){
    if(!ringWanted()){ringPause();return;}
    var c=audio();if(!c)return;
    if(ringTimer)return;
    ringNext=c.currentTime+0.02;
    var tick=function(){
      if(!ringWanted()){ringPause();return;}
      var cc=audio();if(!cc){ringPause();return;}
      if(ringNext<cc.currentTime)ringNext=cc.currentTime+0.02;
      while(ringNext<cc.currentTime+0.35){
        ringBurst(ringNext,1.7);ringNext+=3.0; /* ring + silence */
      }
      if(ringNodes.length>240)ringNodes=ringNodes.slice(-120);
    };
    tick();ringTimer=setInterval(tick,200);
  }
  var PhoneRing={
    start:function(src){if(src)ringSources[src]=1;ringEnsure();},
    stop:function(src){if(src)delete ringSources[src];
      if(!Object.keys(ringSources).length)ringPause();},
    stopAll:function(){ringSources={};ringPause();},
    setEnabled:function(v){phoneRingOn=!!v;set('phoneRing',phoneRingOn);
      if(phoneRingOn)ringEnsure();else ringPause();},
    enabled:function(){return phoneRingOn;},
    _state:function(){return{sources:Object.keys(ringSources),
      playing:!!ringTimer,enabled:phoneRingOn,sfxOn:sfxOn};}
  };
  window.XtrixPhoneRing=PhoneRing;
  document.addEventListener('visibilitychange',function(){
    if(document.hidden)ringPause();else ringEnsure();});

  var FX={
    click:function(){ /* soft glass tap */
      tone(1320,0.09,'sine',0.07,0,880,{wet:0.25,echo:0.3});
      noise(0.03,0.025,0,5200,{filterType:'highpass'});},
    jackin:function(){ /* rising carrier + sub swell + data rain */
      tone(55,0.9,'sine',0.22,0,110,{sustain:0.7,wet:0.2});
      tone(220,0.8,'sawtooth',0.06,0,1760,{filter:500,filterTo:5200,q:2,wet:0.35});
      tone(440,0.8,'sawtooth',0.035,0.02,3520,{filter:800,filterTo:7200,q:2,pan:0.25,wet:0.35});
      noise(0.7,0.05,0.05,900,{filterTo:6400,attack:0.25,wet:0.4});
      [1568,2093,2637,3136].forEach(function(f,i){
        tone(f,0.3,'sine',0.05,0.42+i*0.07,null,{pan:-0.4+i*0.27,wet:0.6,echo:0.5});});},
    success:function(){ /* warm major lift, not a beep arpeggio */
      [523.25,659.25,783.99,1046.5].forEach(function(f,i){
        tone(f,0.42,'triangle',0.13,i*0.075,null,{pan:-0.3+i*0.2,wet:0.55,echo:0.35,sustain:0.5});
        tone(f*2,0.25,'sine',0.035,i*0.075,null,{wet:0.6});});
      tone(130.8,0.5,'sine',0.14,0,null,{sustain:0.6,wet:0.3});},
    hackDone:function(){ /* v290 HACK COMPLETE — move on:
         fast data burst, access chord, final high confirm ping.
         Digital/bright so it cannot be mistaken for search. */
      for(var i=0;i<6;i++)noise(0.03,0.055,i*0.045,2800+i*650,{q:3.5,pan:-0.35+i*0.14,echo:0.25});
      [523.25,659.25,783.99].forEach(function(f,i){
        tone(f,0.46,'triangle',0.12,0.28,null,{pan:-0.25+i*0.25,wet:0.5,echo:0.35,sustain:0.55});});
      tone(1568,0.34,'sine',0.09,0.46,null,{pan:0.3,wet:0.65,echo:0.5,sustain:0.5});
      tone(130.8,0.55,'sine',0.17,0.28,null,{sustain:0.6,wet:0.25});
      buzz([35,30,70]);},
    hack:function(){FX.hackDone();},
    hackStart:function(){ /* v367 Board 6 channel start */
      tone(220,0.35,'sawtooth',0.05,0,880,{filter:600,filterTo:3600,q:2,wet:0.35});
      noise(0.18,0.04,0.02,1800,{filterTo:5200,q:2,echo:0.3});
      buzz(25);},
    hackTick:function(){ /* v367 working tick, rises with progress feel */
      noise(0.025,0.035,0,3400,{q:4,echo:0.2});
      tone(1174.7,0.07,'sine',0.035,0,null,{wet:0.4,echo:0.3});},
    hackClunk:function(){ /* v367 breaker / main contacts drop */
      tone(82,0.4,'sine',0.3,0,41,{sustain:0.5,wet:0.3});
      noise(0.12,0.16,0,520,{filterType:'lowpass',q:0.8});
      noise(0.04,0.08,0.05,2600,{q:3,wet:0.4});
      buzz([60,30,90]);},
    searchDone:function(){ /* v290 SEARCH COMPLETE / FOUND — move on:
         physical latch + warm pickup lift, no digital burst. */
      noise(0.07,0.09,0,650,{filterType:'lowpass',q:0.8});
      noise(0.025,0.06,0.07,3400,{q:4,pan:0.25,wet:0.35});
      tone(659.25,0.34,'triangle',0.14,0.1,null,{pan:-0.18,wet:0.45,sustain:0.55});
      tone(987.77,0.48,'triangle',0.15,0.24,null,{pan:0.18,wet:0.55,echo:0.3,sustain:0.6});
      tone(1975.5,0.28,'sine',0.04,0.24,null,{pan:0.18,wet:0.65});
      buzz(55);},
    searchEmpty:function(){ /* v290 SEARCH COMPLETE / EMPTY — move on:
         soft descending double-thock, clearly not found/hacked. */
      tone(392,0.2,'triangle',0.11,0,null,{pan:-0.15,wet:0.3,sustain:0.45});
      tone(293.66,0.34,'triangle',0.12,0.17,null,{pan:0.15,wet:0.35,sustain:0.5});
      noise(0.05,0.045,0.17,520,{filterType:'lowpass'});
      buzz(30);},
    warn:function(){ /* two soft sonar pings, wide */
      [0,0.24].forEach(function(w,i){
        tone(987.77,0.32,'sine',0.11,w,null,{pan:i?0.45:-0.45,wet:0.7,echo:0.4});
        tone(1975.5,0.18,'sine',0.03,w,null,{pan:i?0.45:-0.45,wet:0.7});});
      buzz(50);},
    agent:function(){ /* detuned brass-like dread swell + sub */
      tone(49,1.1,'sine',0.3,0,41.2,{sustain:0.8,wet:0.3});
      [98,103.8,146.8].forEach(function(f,i){
        tone(f,1.0,'sawtooth',0.07,i*0.03,f*0.94,
          {filter:380,filterTo:1500,q:1.4,attack:0.14,pan:-0.35+i*0.35,wet:0.55,sustain:0.7});});
      noise(0.9,0.035,0,240,{filterType:'lowpass',attack:0.2,wet:0.4});
      buzz([90,40,90]);},
    caught:function(){ /* impact: sub drop, metal tear, air out */
      tone(120,1.0,'sine',0.34,0,32,{sustain:0.5,wet:0.35});
      noise(0.55,0.2,0,3400,{filterTo:180,q:0.7,wet:0.5});
      [311,466,622].forEach(function(f,i){
        tone(f,0.7,'square',0.045,0.02,f*0.5,{filter:2600,filterTo:400,pan:-0.4+i*0.4,wet:0.6});});
      noise(0.8,0.06,0.25,700,{filterTo:160,attack:0.15,wet:0.6});
      buzz(300);},
    phone:function(){ /* v395: one real bell-ring burst; a looping
         ringing phone (PhoneRing) already covers it, no double */
      if(ringTimer||!phoneRingOn)return;
      var c=audio();if(c)ringBurst(c.currentTime+0.02,1.7);},
    throwFx:function(){ /* whoosh with a body */
      noise(0.32,0.11,0,500,{filterTo:2800,q:1.6,attack:0.06,pan:-0.3,wet:0.3});
      tone(300,0.22,'sine',0.05,0,140,{pan:0.2});},
    hide:function(){ /* door seal: soft thud + latch */
      tone(90,0.28,'sine',0.2,0,55,{wet:0.25});
      noise(0.09,0.07,0.02,420,{filterType:'lowpass'});
      noise(0.03,0.05,0.13,3400,{q:4,pan:0.3,wet:0.4});},
    code:function(){ /* glass rain arpeggio */
      [1318.5,1568,1975.5,2637,3136].forEach(function(f,i){
        tone(f,0.4,'sine',0.055,i*0.06,null,{pan:-0.5+i*0.25,wet:0.75,echo:0.55});});
      tone(329.6,0.6,'triangle',0.07,0,null,{wet:0.5,sustain:0.5});},
    punchHit:function(){punchSample(false);},
    kickHit:function(){punchSample(true);},
    deny:function(){ /* muted low thock, not a buzzer */
      tone(174.6,0.2,'triangle',0.13,0,130.8,{wet:0.3});
      noise(0.05,0.04,0,900,{filterType:'lowpass'});}
  };

  /* ---------- game event hooks (observe, never edit game.js) ---------- */
  var lastMsg='',lastAt=0;
  function onMsg(text){
    if(!text||text===lastMsg&&Date.now()-lastAt<600)return;
    lastMsg=text;lastAt=Date.now();
    var t=text.toUpperCase();
    if(/CAUGHT/.test(t))FX.caught();
    else if(/AGENT|FOUND/.test(t))FX.agent();
    else if(/⚠|CAM/.test(t))FX.warn();
    else if(/HACKED|TRACE CUT|SECURITY DOWN|✓ → ELEVATOR|^EMPTY$/.test(t))return; /* v290 direct completion cue already fired */
    else if(/ACCESS/.test(t))FX.hackDone();
    else if(/✓|ELEVATOR/.test(t))FX.success();
    else if(/CODE VISION/.test(t)&&!/RECHARG/.test(t))FX.code();
    else if(/HIDDEN/.test(t))FX.hide();
    else if(/NOISE/.test(t))FX.throwFx();
    else if(/NO |NOTHING|RECHARGING/.test(t))FX.deny();
  }
  function observe(id,fn){
    var el=document.getElementById(id);if(!el||!window.MutationObserver)return;
    new MutationObserver(function(){fn(el);}).observe(el,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['class']});
  }
  observe('gameMsg',function(el){onMsg(el.textContent.trim());});
  var phoneWasHidden=true;
  observe('phoneHud',function(el){
    var hidden=el.classList.contains('hidden');
    if(phoneWasHidden&&!hidden)FX.phone();
    phoneWasHidden=hidden;
  });
  document.addEventListener('pointerdown',function(e){
    var b=e.target&&e.target.closest?e.target.closest('button'):null;
    if(!b)return;
    /* v149 (D.L.): no button-press sounds during gameplay.
       Touch controls (Boards 1/3 + illusion: move/run/search/
       CODE/HIDE/THROW), fight controls (Board 4 pad + actions),
       and in-game HUD pause/restart/exit are silent on press.
       Event sounds still fire from game messages (NOISE/HIDDEN/
       CODE VISION), landed punch/kick impacts unchanged, and
       menu buttons keep the click. */
    if(b.closest&&b.closest('.touch-controls,.df-controls'))return;
    if(/^(pauseBtn|b3PauseBtn|b3RestartBtn|b3ExitBtn)$/.test(b.id))return;
    if(b.hasAttribute('data-jackin'))FX.jackin();
    else FX.click();
  },true);

  /* ---------- settings UI ---------- */
  var style=document.createElement('style');
  style.textContent=
    '#xtrixSettingsBtn{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:calc(env(safe-area-inset-right,0px) + 10px);z-index:9999;width:52px;height:52px;touch-action:none;border-radius:50%;border:1px solid rgba(0,255,140,.65);background:rgba(0,12,6,.72);color:#00ff8c;font-size:19px;line-height:1;cursor:pointer}'+
    '#xtrixSettings{position:fixed;top:calc(env(safe-area-inset-top,0px) + 60px);right:calc(env(safe-area-inset-right,0px) + 10px);z-index:9999;width:min(340px,94vw);max-height:calc(100dvh - 84px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:rgba(2,14,7,.96);border:1px solid rgba(70,255,122,.5);color:#d6ffe0;padding:14px;font-family:"Share Tech Mono",monospace}'+
    '#xtrixSettings h3{margin:0 0 10px;font-size:.8rem;letter-spacing:.24em;color:#46ff7a}'+
    '#xtrixSettings label{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-top:1px solid rgba(70,255,122,.18);font-size:.82rem;letter-spacing:.08em;cursor:pointer}'+
    '#xtrixSettings input{width:22px;height:22px;accent-color:#46ff7a}'+
    '#xtrixSettings .hidden{display:none}'+
    '#xtrixSettings .xs-btn{display:block;width:100%;min-height:56px;touch-action:none;margin-top:10px;padding:10px;background:none;border:1px solid rgba(70,255,122,.5);color:#d6ffe0;font-family:inherit;font-size:.8rem;letter-spacing:.1em;cursor:pointer}'+
    '#xtrixSettings .xs-danger{border-color:rgba(255,90,80,.7);color:#ffb3ab}'+
    '#xtrixSettings .xs-note{font-size:.75rem;line-height:1.5;opacity:.85;margin:10px 0 0}';
  document.head.appendChild(style);

  var btn=document.createElement('button');
  btn.id='xtrixSettingsBtn';btn.type='button';btn.textContent='⚙';
  btn.setAttribute('aria-label','Settings');btn.setAttribute('aria-expanded','false');
  var fsBtn=document.createElement('button');
  fsBtn.id='xtrixFsBtn';fsBtn.type='button';fsBtn.textContent='⛶';
  fsBtn.setAttribute('aria-label','Toggle fullscreen');
  fsBtn.style.cssText='display:flex;justify-content:space-between;align-items:center;width:100%;min-height:44px;padding:10px 0;border:0;border-top:1px solid rgba(70,255,122,.18);background:none;color:#d6ffe0;font-family:inherit;font-size:.82rem;letter-spacing:.08em;cursor:pointer;text-align:left';fsBtn.innerHTML='<span>FULLSCREEN</span><span aria-hidden="true">⛶</span>';
  fsBtn.addEventListener('click',function(){
    var el=document.documentElement;
    if(document.fullscreenElement||document.webkitFullscreenElement){
      (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    }else if(el.requestFullscreen||el.webkitRequestFullscreen){
      var r=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);
      if(r&&r.catch)r.catch(function(){fsNote();});
    }else{fsNote();}
  });
  function fsNote(){
    var n=document.createElement('div');
    n.textContent='⛶ For true fullscreen on iPhone: Share → Add to Home Screen, then open XTRIX from there.';
    n.style.cssText='position:fixed;top:64px;right:10px;z-index:9999;max-width:260px;background:rgba(2,14,7,.96);border:1px solid rgba(70,255,122,.5);color:#d6ffe0;padding:10px 12px;font-family:monospace;font-size:.8rem';
    document.body.appendChild(n);setTimeout(function(){n.remove();},4200);
  }
  document.addEventListener('fullscreenchange',function(){
    fsBtn.innerHTML='<span>FULLSCREEN</span><span aria-hidden="true">'+(document.fullscreenElement?'✕':'⛶')+'</span>';
    fsBtn.setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen');
  });

  var panel=document.createElement('div');
  panel.id='xtrixSettings';panel.className='hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Settings');
  panel.innerHTML='<h3>SETTINGS</h3>'+
    '<label>MUSIC <input type="checkbox" id="xsMusic"></label>'+
    '<label>SOUND FX <input type="checkbox" id="xsSfx"></label>'+
    '<label>PHONE RING <input type="checkbox" id="xsPhoneRing"></label>'+
    '<label>VIBRATION <input type="checkbox" id="xsVib"></label>'+
    '<label>LIVE OPERATOR <input type="checkbox" id="xsLiveOperator"></label>'+
    '<label>OPERATOR VOICE (ELEVATOR + SHIP / ACT 2) <input type="checkbox" id="xsOpVoice"></label>'+
    '<label>JOYSTICK <input type="checkbox" id="xsJoystick"></label>'+
     '<button type="button" class="xs-btn" data-padmap>🎮 CONTROLLER OPTIONS</button>'+'<div id="xsButtonMap"></div><div id="xsFightButtonMap"></div>'+
    '<button type="button" class="xs-btn" id="xsResetSettings">RESET SETTINGS</button>'+
    '<button type="button" class="xs-btn xs-danger" id="xsWipe">WIPE DATA — START FRESH</button>'+
    '<div id="xsWipeConfirm" class="hidden"><p class="xs-note">This is irreversible. All played data, progress, scores and capabilities on this device are wiped and you start fresh (basic THROW, boards locked). Signed-in cloud progress is overwritten by the wipe and will not come back. Your entered code stays, so you land on the selection screen.</p>'+
    '<button type="button" class="xs-btn xs-danger" id="xsWipeYes">CONFIRM WIPE</button>'+
    '<button type="button" class="xs-btn" id="xsWipeNo">CANCEL</button></div>'+
    '<p class="xs-note" id="xsMsg"></p>';

  function mount(){
    if(!document.body)return;
    document.body.appendChild(btn);document.body.appendChild(panel);panel.appendChild(fsBtn);
    var musicBox=panel.querySelector('#xsMusic'),sfxBox=panel.querySelector('#xsSfx'),ringBox=panel.querySelector('#xsPhoneRing'),vibBox=panel.querySelector('#xsVib'),liveBox=panel.querySelector('#xsLiveOperator'),voiceBox=panel.querySelector('#xsOpVoice'),joyBox=panel.querySelector('#xsJoystick');
    sfxBox.checked=sfxOn;ringBox.checked=phoneRingOn;vibBox.checked=vibOn;liveBox.checked=liveOperatorOn;voiceBox.checked=opVoiceOn;joyBox.checked=joystickOn;
    function syncMusic(){
      var muted=false;try{muted=localStorage.getItem('jackin-music-muted')==='1';}catch(e){}
      musicBox.checked=!muted;
    }
    syncMusic();
    function setOpen(open){
      panel.classList.toggle('hidden',!open);
      btn.setAttribute('aria-expanded',open?'true':'false');
      /* v235 scroll fix: panel scrolls itself, page behind locked */
      document.body.style.overflow=open?'hidden':'';
      if(open)panel.scrollTop=0;
    }
    var gearFired=0;
    function gearGo(e){
      if(e&&e.stopPropagation)e.stopPropagation();
      if(Date.now()-gearFired<700)return;gearFired=Date.now();
      if(e&&e.preventDefault)e.preventDefault();
      syncMusic();setOpen(panel.classList.contains('hidden'));
    }
    /* v319: press itself opens Settings; click-only could be eaten
       by Android scroll takeover before it ever fired. */
    btn.addEventListener('pointerdown',gearGo);
    btn.addEventListener('touchstart',gearGo,{passive:false});
    btn.addEventListener('click',gearGo);
    document.addEventListener('pointerdown',function(e){
      if(!panel.classList.contains('hidden')&&!panel.contains(e.target)&&e.target!==btn){
        setOpen(false);
      }
    });
    musicBox.addEventListener('change',function(){
      var toggle=document.getElementById('musicToggle');
      var muted=false;try{muted=localStorage.getItem('jackin-music-muted')==='1';}catch(e){}
      /* reuse the existing music toggle so there is one source of truth */
      if(toggle&&musicBox.checked===muted)toggle.click();
      set('music',musicBox.checked);
    });
    sfxBox.addEventListener('change',function(){
      sfxOn=sfxBox.checked;set('sfx',sfxOn);
      if(sfxOn){FX.success();ringEnsure();}else ringPause();
    });
    ringBox.addEventListener('change',function(){
      PhoneRing.setEnabled(ringBox.checked);
      if(ringBox.checked)FX.phone(); /* hear what you just turned on */
    });
    vibBox.addEventListener('change',function(){
      vibOn=vibBox.checked;set('vibration',vibOn);if(vibOn)buzz(40);
    });
    liveBox.addEventListener('change',function(){
      liveOperatorOn=liveBox.checked;set('liveOperator',liveOperatorOn);
    });
    voiceBox.addEventListener('change',function(){
      opVoiceOn=voiceBox.checked;set('operatorVoice',opVoiceOn);
      if(!opVoiceOn&&window.XtrixOpVoice)XtrixOpVoice.stop();
    });
    joyBox.addEventListener('change',function(){
      joystickOn=joyBox.checked;set('joystick',joystickOn);
      try{window.dispatchEvent(new CustomEvent('xtrix-joystick'));}catch(e){}
    });
    var msg=panel.querySelector('#xsMsg');
    panel.querySelector('#xsResetSettings').addEventListener('click',function(){
      if(save&&save.resetSettings)save.resetSettings();
      sfxOn=phoneRingOn=vibOn=liveOperatorOn=opVoiceOn=joystickOn=true;
      sfxBox.checked=ringBox.checked=vibBox.checked=liveBox.checked=voiceBox.checked=joyBox.checked=true;
      try{localStorage.removeItem('jackin-music-muted');}catch(e){}
      syncMusic();
      try{window.dispatchEvent(new CustomEvent('xtrix-joystick'));}catch(e){}
      /* v349: pad bindings reset with the diamonds, or Settings
         could show defaults while the controller stayed custom */
      if(window.XtrixGamepad&&XtrixGamepad.resetDefaults)XtrixGamepad.resetDefaults();
      else{if(window.XtrixButtonMap)XtrixButtonMap.reset();
      if(window.XtrixFightButtonMap)XtrixFightButtonMap.reset();}
      if(msg)msg.textContent='Settings reset to defaults.';
    });
    var wipeBox=panel.querySelector('#xsWipeConfirm');
    panel.querySelector('#xsWipe').addEventListener('click',function(){
      wipeBox.classList.remove('hidden');
      wipeBox.scrollIntoView({block:'nearest'});
    });
    panel.querySelector('#xsWipeNo').addEventListener('click',function(){
      wipeBox.classList.add('hidden');});
    panel.querySelector('#xsWipeYes').addEventListener('click',function(){
      if(msg)msg.textContent='Wiping…';
      /* keep entered code (xtrix-gate) so fresh start lands on
         selection; everything else played/settings goes */
      try{Object.keys(localStorage).forEach(function(k){
        if(/^(xtrix-|jackin-)/.test(k)&&k!=='xtrix-gate')
          localStorage.removeItem(k);});}catch(e){}
      try{Object.keys(sessionStorage).forEach(function(k){
        if(/^xtrix-/.test(k)&&k!=='xtrix-gate')
          sessionStorage.removeItem(k);});
        sessionStorage.setItem('xtrix-skip-entry','1');}catch(e){}
      if(save&&save.reset)save.reset(); /* fresh + wipedAt tombstone */
      var done=function(){window.location.reload();};
      /* signed-in: push tombstone to cloud before reload so sync
         cannot resurrect; cap wait so offline never traps */
      if(window.XtrixFreed&&XtrixFreed.isSignedIn&&XtrixFreed.isSignedIn()&&
         XtrixFreed.syncSave){
        var raced=false;
        var go=function(){if(!raced){raced=true;done();}};
        try{XtrixFreed.syncSave().then(go,go);}catch(e){go();}
        setTimeout(go,3000);
      }else done();
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);
  else mount();

  window.XtrixSfx={play:function(name){if(FX[name])FX[name]();},
    preloadFight:function(){loadPunch();},
    buzz:function(p){buzz(p);},joystickOn:function(){return joystickOn;},
    setSfx:function(v){sfxOn=!!v;set('sfx',sfxOn);if(sfxOn)ringEnsure();else ringPause();},phoneRing:PhoneRing};
})();
