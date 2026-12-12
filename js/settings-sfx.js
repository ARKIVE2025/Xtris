/* XTRIX — settings + sound effects plug-in (prepared, not yet live).
   No audio assets: every effect is synthesized with WebAudio, so the
   shell stays thin and offline play keeps working.
   Hooks in by observing the HUD the game already writes (#gameMsg,
   #phoneHud, #endStatus) — game.js needs no changes.
   Settings persist through JackSave when present. */
"use strict";
(function(){
  var save=window.JackSave||null;
  function get(k,d){try{var v=save?save.getSetting(k):JSON.parse(localStorage.getItem('xtrix-'+k));return v==null?d:v;}catch(e){return d;}}
  function set(k,v){try{if(save)save.setSetting(k,v);else localStorage.setItem('xtrix-'+k,JSON.stringify(v));}catch(e){}}
  var sfxOn=get('sfx',true)!==false;
  var vibOn=get('vibration',true)!==false;
  var liveOperatorOn=get('liveOperator',true)!==false;

  /* ---------- synth ---------- */
  var ctx=null,master=null;
  function audio(){
    if(!sfxOn)return null;
    try{
      if(!ctx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
        ctx=new AC();master=ctx.createGain();master.gain.value=0.5;master.connect(ctx.destination);}
      if(ctx.state==='suspended')ctx.resume();
      return ctx;
    }catch(e){return null;}
  }
  function tone(freq,dur,type,vol,when,slideTo){
    var c=audio();if(!c)return;
    var t=c.currentTime+(when||0),o=c.createOscillator(),g=c.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(freq,t);
    if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(vol||0.18,t+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.05);
  }
  function noise(dur,vol,when,filterFreq){
    var c=audio();if(!c)return;
    var t=c.currentTime+(when||0),len=Math.max(1,c.sampleRate*dur);
    var buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
    for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
    var src=c.createBufferSource();src.buffer=buf;
    var f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=filterFreq||1200;
    var g=c.createGain();g.gain.value=vol||0.12;
    src.connect(f);f.connect(g);g.connect(master);src.start(t);
  }
  function buzz(pattern){if(vibOn&&navigator.vibrate)try{navigator.vibrate(pattern);}catch(e){}}

  var FX={
    click:function(){tone(880,0.06,'square',0.05);},
    jackin:function(){tone(160,0.55,'sawtooth',0.10,0,1240);noise(0.4,0.05,0.05,2400);},
    success:function(){[660,880,1320].forEach(function(f,i){tone(f,0.16,'sine',0.16,i*0.09);});},
    hack:function(){[440,660,990,1320].forEach(function(f,i){tone(f,0.10,'square',0.07,i*0.06);});},
    warn:function(){tone(520,0.14,'square',0.10);tone(520,0.14,'square',0.10,0.18);buzz(60);},
    agent:function(){tone(196,0.5,'sawtooth',0.20,0,98);tone(185,0.5,'sawtooth',0.16,0.02,92);buzz([90,40,90]);},
    caught:function(){tone(140,0.9,'sawtooth',0.24,0,40);noise(0.5,0.16,0,300);buzz(300);},
    phone:function(){[0,0.22].forEach(function(w){tone(1244,0.16,'sine',0.10,w);tone(1568,0.16,'sine',0.07,w);});},
    throwFx:function(){noise(0.22,0.10,0,900);},
    hide:function(){tone(320,0.18,'sine',0.10,0,180);},
    code:function(){[1568,2093,2637].forEach(function(f,i){tone(f,0.22,'sine',0.06,i*0.05);});},
    deny:function(){tone(220,0.16,'square',0.08,0,180);}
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
    else if(/HACKED|TRACE CUT|SECURITY DOWN|ACCESS/.test(t))FX.hack();
    else if(/✓|ELEVATOR/.test(t))FX.success();
    else if(/CODE VISION/.test(t)&&!/RECHARG/.test(t))FX.code();
    else if(/HIDDEN/.test(t))FX.hide();
    else if(/NOISE/.test(t))FX.throwFx();
    else if(/NO |NOTHING|EMPTY|RECHARGING/.test(t))FX.deny();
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
    if(b.hasAttribute('data-jackin'))FX.jackin();
    else if(b.id==='tT')FX.throwFx();
    else if(b.id==='tH')FX.hide();
    else if(b.id==='tC')FX.code();
    else if(!/^(tL|tR|tSpr|tS)$/.test(b.id))FX.click();
  },true);

  /* ---------- settings UI ---------- */
  var style=document.createElement('style');
  style.textContent=
    '#xtrixSettingsBtn{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:calc(env(safe-area-inset-right,0px) + 60px);z-index:9999;width:42px;height:42px;border-radius:50%;border:1px solid rgba(0,255,140,.65);background:rgba(0,12,6,.72);color:#00ff8c;font-size:19px;line-height:1;cursor:pointer}'+
    '#xtrixSettings{position:fixed;top:calc(env(safe-area-inset-top,0px) + 60px);right:calc(env(safe-area-inset-right,0px) + 10px);z-index:9999;width:min(260px,84vw);background:rgba(2,14,7,.96);border:1px solid rgba(70,255,122,.5);color:#d6ffe0;padding:14px;font-family:"Share Tech Mono",monospace}'+
    '#xtrixSettings h3{margin:0 0 10px;font-size:.8rem;letter-spacing:.24em;color:#46ff7a}'+
    '#xtrixSettings label{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-top:1px solid rgba(70,255,122,.18);font-size:.82rem;letter-spacing:.08em;cursor:pointer}'+
    '#xtrixSettings input{width:22px;height:22px;accent-color:#46ff7a}'+
    '#xtrixSettings .hidden{display:none}';
  document.head.appendChild(style);

  var btn=document.createElement('button');
  btn.id='xtrixSettingsBtn';btn.type='button';btn.textContent='⚙';
  btn.setAttribute('aria-label','Settings');btn.setAttribute('aria-expanded','false');

  var panel=document.createElement('div');
  panel.id='xtrixSettings';panel.className='hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Settings');
  panel.innerHTML='<h3>SETTINGS</h3>'+
    '<label>MUSIC <input type="checkbox" id="xsMusic"></label>'+
    '<label>SOUND FX <input type="checkbox" id="xsSfx"></label>'+
    '<label>VIBRATION <input type="checkbox" id="xsVib"></label>'+
    '<label>LIVE OPERATOR <input type="checkbox" id="xsLiveOperator"></label>';

  function mount(){
    if(!document.body)return;
    document.body.appendChild(btn);document.body.appendChild(panel);
    var musicBox=panel.querySelector('#xsMusic'),sfxBox=panel.querySelector('#xsSfx'),vibBox=panel.querySelector('#xsVib'),liveBox=panel.querySelector('#xsLiveOperator');
    sfxBox.checked=sfxOn;vibBox.checked=vibOn;liveBox.checked=liveOperatorOn;
    function syncMusic(){
      var muted=false;try{muted=localStorage.getItem('jackin-music-muted')==='1';}catch(e){}
      musicBox.checked=!muted;
    }
    syncMusic();
    btn.addEventListener('click',function(e){
      e.stopPropagation();syncMusic();
      var open=panel.classList.toggle('hidden')===false;
      btn.setAttribute('aria-expanded',open?'true':'false');
    });
    document.addEventListener('pointerdown',function(e){
      if(!panel.classList.contains('hidden')&&!panel.contains(e.target)&&e.target!==btn){
        panel.classList.add('hidden');btn.setAttribute('aria-expanded','false');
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
      sfxOn=sfxBox.checked;set('sfx',sfxOn);if(sfxOn)FX.success();
    });
    vibBox.addEventListener('change',function(){
      vibOn=vibBox.checked;set('vibration',vibOn);if(vibOn)buzz(40);
    });
    liveBox.addEventListener('change',function(){
      liveOperatorOn=liveBox.checked;set('liveOperator',liveOperatorOn);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);
  else mount();

  window.XtrixSfx={play:function(name){if(FX[name])FX[name]();},
    setSfx:function(v){sfxOn=!!v;set('sfx',sfxOn);}};
})();
