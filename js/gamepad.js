/* XTRIX Xbox / standard gamepad support (D.L. Dec 19 2026).
   Polls the Gamepad API and translates to the game's existing
   keyboard input, so every board keeps its own rules: Board 1 +
   illusion stay left/right only (their handlers ignore up/down),
   Board 3/fight boards keep lanes. Menus: dpad/stick moves focus,
   A confirms, B/Back goes back, Start pauses.
   Xbox layout: left stick/dpad move · A jump/interact/hack (hold)
   X punch/scramble · Y kick/hide · B grab-takedown/code vision
   LB block/run (hold) · RB scramble/burst (arena: Wire Fu) · LT code vision everywhere
   RT dash · Start pause · Back back. Pure map exported for tests. */
"use strict";
(function(root){
  var DEAD=0.35;
  var DEFAULTS={deadzone:0.35,trigger:0.4,vibration:true};
  function clamp(v,lo,hi){v=Number(v);if(!isFinite(v))return lo;
    return Math.max(lo,Math.min(hi,v));}
  function normSettings(o){o=o||{};return {
    deadzone:clamp(o.deadzone==null?DEFAULTS.deadzone:o.deadzone,0.15,0.5),
    trigger:clamp(o.trigger==null?DEFAULTS.trigger:o.trigger,0.1,0.9),
    vibration:o.vibration!==false};}
  var settings=normSettings(null);
  try{var raw=root.localStorage&&root.localStorage.getItem('xtrixPadSettings');
    if(raw)settings=normSettings(JSON.parse(raw));}catch(e){}
  function saveSettings(){try{root.localStorage.setItem(
    'xtrixPadSettings',JSON.stringify(settings));}catch(e){}}
  function setSettings(o){settings=normSettings(Object.assign({},settings,o));
    saveSettings();return settings;}
  /* Per-board button map shown on the CONTROLLER screen. */
  var MAP={
    menus:{label:'MENUS',rows:[['Stick / D-pad','Move focus'],['A','Confirm'],
      ['B / View','Back'],['Menu','Pause'],['LT','Code Vision (in game)']]},
    board1:{label:'BOARD 1',rows:[['Stick / D-pad','Move left/right only'],
      ['A (hold)','Search / hack / interact'],['X / RB','Trace scrambler'],
      ['Y','Hide'],['B / LT','Code Vision'],['LB (hold)','Run'],
      ['RT','Dash'],['Menu','Pause']]},
    board3:{label:'BOARD 3',rows:[['Stick / D-pad','Move + lanes'],
      ['A (hold)','Search / hack'],['X / RB','Trace scrambler'],['Y','Hide'],
      ['B / LT','Code Vision'],['LB (hold)','Run'],['RT','Dash'],['Menu','Pause']]},
    board4:{label:'BOARD 4',rows:[['Stick / D-pad','Move + lanes'],
      ['A (hold)','Hack terminal'],['X','Punch'],['Y','Kick'],
      ['B','Grab / takedown'],['LB (hold)','Block'],['RB','Scramble'],
      ['LT','Code Vision'],['RT','Dash'],['Menu','Pause']]},
    board5:{label:'BOARD 5',rows:[['Stick / D-pad','Move + lanes'],['A','Jump'],
      ['X','Punch'],['Y','Kick'],['B','Grab / takedown'],['LB (hold)','Block'],
      ['RB','Burst'],['LT','Code Vision'],['RT','Dash'],['Menu','Pause']]},
    arena:{label:'ARENA',rows:[['Stick / D-pad','Move + lanes'],['A','Jump'],
      ['X','Punch'],['Y','Kick'],['B','Grab / takedown'],['LB (hold)','Block'],
      ['RB','Wire Fu vault'],['LT','Code Vision'],['RT','Dash'],['Menu','Pause']]}
  };
  /* Pure routing: board + pad action -> keyboard code sent. */
  function route(board,action){
    if(action==='code')return 'KeyC';
    if(action==='scramble'){
      if(board==='arena')return 'KeyG';
      if(board==='board4')return 'KeyT';
      return 'KeyF';}
    if(action==='punch')return (board==='board4'||board==='board5'||board==='arena')?'KeyJ':'KeyF';
    if(action==='kick')return (board==='board4'||board==='board5'||board==='arena')?'KeyK':'KeyH';
    if(action==='grab')return (board==='board4'||board==='board5'||board==='arena')?'KeyL':'KeyC';
    return null;
  }
  /* button index -> action name (standard mapping) */
  var BUTTONS={0:'confirm',1:'grab',2:'punch',3:'kick',4:'block',
    5:'scramble',6:'code',7:'dash',8:'back',9:'pause'};
  function axisDir(x,y,dead){dead=dead==null?settings.deadzone:dead;
    return {left:x<-dead,right:x>dead,up:y<-dead,down:y>dead};
  }
  function padState(pad,opts){
    if(!pad)return null;
    var st=normSettings(Object.assign({},settings,opts||{}));
    var b=function(i){var v=pad.buttons&&pad.buttons[i];
      return !!(v&&(v.pressed||v.value>st.trigger));};
    var d=axisDir(pad.axes&&pad.axes[0]||0,pad.axes&&pad.axes[1]||0,st.deadzone);
    if(b(14))d.left=true;if(b(15))d.right=true;
    if(b(12))d.up=true;if(b(13))d.down=true;
    var acts={};
    for(var i in BUTTONS)acts[BUTTONS[i]]=b(Number(i));
    return {dir:d,acts:acts};
  }
  root.XtrixGamepad={BUTTONS:BUTTONS,axisDir:axisDir,padState:padState,DEAD:DEAD,MAP:MAP,route:route,DEFAULTS:DEFAULTS,normSettings:normSettings,getSettings:function(){return Object.assign({},settings);},setSettings:setSettings};
  if(typeof module!=='undefined'&&module.exports)module.exports=root.XtrixGamepad;
  var doc=root.document;
  if(!doc)return;
  var hasPad=!!(root.navigator&&root.navigator.getGamepads);

  function key(code,down){
    var e;
    try{e=new root.KeyboardEvent(down?'keydown':'keyup',
      {code:code,key:code,bubbles:true,cancelable:true});}
    catch(err){e=doc.createEvent('Event');
      e.initEvent(down?'keydown':'keyup',true,true);e.code=code;}
    doc.dispatchEvent(e);
  }
  function fightOpen(){
    var els=doc.querySelectorAll('.df-board4,.df-roof,.df-arena,.dev-fight');
    for(var i=0;i<els.length;i++)
      if(els[i].offsetParent!==null||els[i].getClientRects().length)return els[i];
    return null;
  }
  function runningOpen(){
    var o=doc.getElementById('overlay');
    return !!(o&&o.classList.contains('open'));
  }
  function board3Open(){
    var els=doc.querySelectorAll('#board3');
    for(var i=0;i<els.length;i++)
      if(!els[i].classList.contains('hidden')&&els[i].getClientRects().length)return true;
    return false;
  }
  function inGame(){return !!(fightOpen()||runningOpen()||board3Open());}
  function visible(el){
    return el&&!el.disabled&&el.getClientRects&&el.getClientRects().length&&
      root.getComputedStyle(el).visibility!=='hidden';
  }
  function focusables(){
    var els=doc.querySelectorAll('button,a[href],input,select,[tabindex]');
    var out=[];
    for(var i=0;i<els.length;i++)if(visible(els[i]))out.push(els[i]);
    return out;
  }
  function navFocus(dx,dy){
    var list=focusables();if(!list.length)return;
    var cur=doc.activeElement,idx=list.indexOf(cur);
    if(idx<0){list[0].focus();return;}
    var r=cur.getBoundingClientRect(),best=null,bestScore=1e18;
    list.forEach(function(el){
      if(el===cur)return;
      var q=el.getBoundingClientRect();
      var vx=(q.left+q.width/2)-(r.left+r.width/2);
      var vy=(q.top+q.height/2)-(r.top+r.height/2);
      if(dx&&Math.sign(vx)!==dx)return;
      if(dy&&Math.sign(vy)!==dy)return;
      var score=Math.abs(dx?vx:vy)+2*Math.abs(dx?vy:vx);
      if(score<bestScore){bestScore=score;best=el;}
    });
    if(best)best.focus();
    else{var n=list[(idx+(dx+dy>0?1:-1)+list.length)%list.length];n.focus();}
  }
  function backAction(){
    key('Escape',true);key('Escape',false);
  }
  function boardId(){
    if(doc.querySelector('.df-arena'))return 'arena';
    if(doc.querySelector('.df-board4'))return 'board4';
    if(doc.querySelector('.df-roof'))return 'board5';
    if(fightOpen())return 'arena';
    if(board3Open())return 'board3';
    if(runningOpen())return 'board1';
    return 'menus';
  }
  function pulse(pad){
    if(!settings.vibration)return;
    try{if(pad&&pad.vibrationActuator&&pad.vibrationActuator.playEffect)
      pad.vibrationActuator.playEffect('dual-rumble',
        {duration:90,strongMagnitude:0.55,weakMagnitude:0.35});
    else if(root.navigator.vibrate)root.navigator.vibrate(60);}catch(e){}
  }
  var prev=null,heldKeys={},navCooldown=0;
  function setKey(code,on){
    if(!!heldKeys[code]===on)return;
    heldKeys[code]=on;key(code,on);
  }
  function tap(code){key(code,true);key(code,false);}
  function dash(dir){
    /* Double-tap the held direction: fight boards dash on it,
       running boards dash via controls/board3 double-tap. */
    var code=dir.left?'ArrowLeft':dir.right?'ArrowRight':
      dir.up?'ArrowUp':dir.down?'ArrowDown':'ArrowRight';
    setKey(code,false);
    tap(code);
    setTimeout(function(){key(code,true);key(code,false);},60);
  }
  function frame(){
    root.requestAnimationFrame(frame);
    var pads=root.navigator.getGamepads(),pad=null;
    for(var i=0;i<pads.length;i++)if(pads[i]&&pads[i].connected){pad=pads[i];break;}
    if(!pad){if(prev){for(var c in heldKeys)setKey(c,false);prev=null;}return;}
    var s=padState(pad),game=inGame(),fight=!!fightOpen();
    if(mapOpen()){
      highlight(pad);
      var wasM=prev||{dir:{},acts:{}};
      var nowM=Date.now();
      if(nowM>navCooldown){
        var dxm=s.dir.right?1:s.dir.left?-1:0;
        var dym=s.dir.down?1:s.dir.up?-1:0;
        if(dxm||dym){navFocus(dxm,dym);navCooldown=nowM+220;}
      }
      if(s.acts.confirm&&!wasM.acts.confirm){
        var am=doc.activeElement;
        if(am&&visible(am)&&/BUTTON|A|INPUT|SELECT/.test(am.tagName))am.click();
      }
      if((s.acts.grab&&!wasM.acts.grab)||(s.acts.back&&!wasM.acts.back))closeMap();
      prev=s;return;
    }
    var was=prev||{dir:{},acts:{}};
    if(game){
      setKey('ArrowLeft',s.dir.left);setKey('ArrowRight',s.dir.right);
      setKey('ArrowUp',s.dir.up);setKey('ArrowDown',s.dir.down);
      /* A: jump on roof/arena, hold hack Board 4, hold search running */
      var roof=!!doc.querySelector('.df-roof');
      if(s.acts.confirm&&!was.acts.confirm&&fight&&!doc.querySelector('.df-board4'))tap('Space');
      setKey('KeyE',s.acts.confirm&&(!fight||!!doc.querySelector('.df-board4')));
      var bid=boardId();
      if(s.acts.punch&&!was.acts.punch)tap(route(bid,'punch'));
      if(s.acts.kick&&!was.acts.kick)tap(route(bid,'kick'));
      if(s.acts.grab&&!was.acts.grab)tap(route(bid,'grab'));
      setKey('ShiftLeft',s.acts.block); /* block in fight, run elsewhere */
      if(s.acts.scramble&&!was.acts.scramble){tap(route(bid,'scramble'));pulse(pad);}
      if(s.acts.code&&!was.acts.code)tap(route(bid,'code')); /* LT everywhere */
      if(s.acts.dash&&!was.acts.dash)dash(s.dir);
    }else{
      for(var c2 in heldKeys)setKey(c2,false);
      var now=Date.now();
      if(now>navCooldown){
        var dx=s.dir.right?1:s.dir.left?-1:0;
        var dy=s.dir.down?1:s.dir.up?-1:0;
        if(dx||dy){navFocus(dx,dy);navCooldown=now+220;}
      }
      if(s.acts.confirm&&!was.acts.confirm){
        var a=doc.activeElement;
        if(a&&visible(a)&&/BUTTON|A|INPUT|SELECT/.test(a.tagName))a.click();
        else navFocus(0,1);
      }
      if((s.acts.grab&&!was.acts.grab)||(s.acts.back&&!was.acts.back))backAction();
    }
    if(s.acts.pause&&!was.acts.pause)tap('KeyP');
    if(game&&s.acts.back&&!was.acts.back)backAction();
    prev=s;
  }

  /* CONTROLLER button-map screen: board tabs, live press highlight,
     deadzone/trigger/vibration settings. Code-drawn, no art. */
  var mapEl=null,mapTab='board1';
  var BTN_LABEL={0:'A',1:'B',2:'X',3:'Y',4:'LB',5:'RB',6:'LT',7:'RT',
    8:'VIEW',9:'MENU',12:'▲',13:'▼',14:'◀',15:'▶'};
  function mapOpen(){return !!(mapEl&&!mapEl.classList.contains('hidden'));}
  function buildMap(){
    if(mapEl)return mapEl;
    var st=doc.createElement('style');
    st.textContent='#padMap{position:fixed;inset:0;z-index:900;overflow-y:auto;'+
    'background:rgba(1,10,6,.96);color:#d6ffe0;font-family:inherit;'+
    'padding:calc(10px + env(safe-area-inset-top)) 14px 18px;box-sizing:border-box}'+
    '#padMap.hidden{display:none}#padMap h2{margin:0;font-size:5vmin;letter-spacing:.08em}'+
    '#padMap .pm-status{color:#19d3ff;font-size:3.2vmin;margin:2px 0 8px}'+
    '#padMap .pm-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}'+
    '#padMap button{background:#062015;color:#d6ffe0;border:1px solid #2bff6a;'+
    'border-radius:8px;padding:8px 12px;font-size:3.4vmin;cursor:pointer}'+
    '#padMap button.on{background:#2bff6a;color:#02140a;font-weight:700}'+
    '#padMap button:focus{outline:2px solid #19d3ff}'+
    '#padMap .pm-grid{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:start}'+
    '@media(max-width:640px){#padMap .pm-grid{grid-template-columns:1fr}}'+
    '#padMap .pm-rows{font-size:3.6vmin;line-height:1.55}'+
    '#padMap .pm-rows b{color:#2bff6a}'+
    '#padMap .pm-pad{position:relative;width:min(62vmin,340px);aspect-ratio:1.55;'+
    'border:2px solid #19d3ff;border-radius:46% 46% 38% 38%/60% 60% 34% 34%;'+
    'background:radial-gradient(ellipse at 50% 40%,#0a2a1a,#03130b)}'+
    '#padMap .pm-btn{position:absolute;transform:translate(-50%,-50%);'+
    'min-width:9vmin;padding:4px 6px;border-radius:999px;font-size:3vmin;text-align:center}'+
    '#padMap .pm-btn.lit{background:#19d3ff;color:#02140a;font-weight:800;'+
    'box-shadow:0 0 18px #19d3ff}'+
    '#padMap .pm-set{display:flex;flex-wrap:wrap;gap:14px;align-items:center;'+
    'margin-top:14px;font-size:3.6vmin}#padMap input[type=range]{width:34vmin}'+
    '#padMap .pm-close{margin-top:14px}';
    doc.head.appendChild(st);
    mapEl=doc.createElement('div');mapEl.id='padMap';mapEl.className='hidden';
    mapEl.setAttribute('role','dialog');mapEl.setAttribute('aria-label','Xbox controller button map');
    var pos={6:[16,8],7:[84,8],4:[16,24],5:[84,24],14:[24,52],15:[38,52],
      12:[31,38],13:[31,66],8:[44,42],9:[56,42],3:[78,34],2:[66,48],
      1:[90,48],0:[78,62]};
    var btns=Object.keys(pos).map(function(i){
      return '<button type="button" class="pm-btn" data-btn="'+i+'" style="left:'+
        pos[i][0]+'%;top:'+pos[i][1]+'%">'+BTN_LABEL[i]+'</button>';}).join('');
    var tabs=Object.keys(MAP).map(function(k){
      return '<button type="button" data-tab="'+k+'">'+MAP[k].label+'</button>';}).join('');
    mapEl.innerHTML='<h2>XBOX CONTROLLER</h2>'+
      '<div class="pm-status" id="pmStatus">Press any button to connect</div>'+
      '<div class="pm-tabs">'+tabs+'</div>'+
      '<div class="pm-grid"><div class="pm-rows" id="pmRows"></div>'+
      '<div class="pm-pad">'+btns+'</div>'+
      '<div class="pm-rows" id="pmLive">Press a button — it lights up here.</div></div>'+
      '<div class="pm-set"><label>Deadzone <input id="pmDead" type="range" min="0.15" max="0.5" step="0.01"> <span id="pmDeadV"></span></label>'+
      '<label>Trigger <input id="pmTrig" type="range" min="0.1" max="0.9" step="0.05"> <span id="pmTrigV"></span></label>'+
      '<button type="button" id="pmVib"></button>'+
      '<button type="button" id="pmReset">Reset defaults</button></div>'+
      '<button type="button" class="pm-close" id="pmClose">✕ CLOSE (B)</button>';
    doc.body.appendChild(mapEl);
    mapEl.querySelectorAll('[data-tab]').forEach(function(b){
      b.addEventListener('click',function(){mapTab=b.getAttribute('data-tab');paintMap();});});
    doc.getElementById('pmClose').addEventListener('click',closeMap);
    var dead=doc.getElementById('pmDead'),trig=doc.getElementById('pmTrig');
    dead.addEventListener('input',function(){setSettings({deadzone:Number(dead.value)});paintMap();});
    trig.addEventListener('input',function(){setSettings({trigger:Number(trig.value)});paintMap();});
    doc.getElementById('pmVib').addEventListener('click',function(){
      setSettings({vibration:!settings.vibration});paintMap();});
    doc.getElementById('pmReset').addEventListener('click',function(){
      setSettings(DEFAULTS);paintMap();});
    return mapEl;
  }
  function paintMap(){
    if(!mapEl)return;
    mapEl.querySelectorAll('[data-tab]').forEach(function(b){
      b.classList.toggle('on',b.getAttribute('data-tab')===mapTab);});
    doc.getElementById('pmRows').innerHTML=MAP[mapTab].rows.map(function(r){
      return '<div><b>'+r[0]+'</b> — '+r[1]+'</div>';}).join('');
    var dead=doc.getElementById('pmDead'),trig=doc.getElementById('pmTrig');
    dead.value=settings.deadzone;trig.value=settings.trigger;
    doc.getElementById('pmDeadV').textContent=settings.deadzone.toFixed(2);
    doc.getElementById('pmTrigV').textContent=settings.trigger.toFixed(2);
    doc.getElementById('pmVib').textContent='Vibration '+(settings.vibration?'ON':'OFF');
  }
  function openMap(){buildMap();mapTab=boardId()==='menus'?'board1':boardId();
    mapEl.classList.remove('hidden');paintMap();
    var c=doc.getElementById('pmClose');if(c)c.focus();}
  function closeMap(){if(mapEl)mapEl.classList.add('hidden');}
  root.XtrixGamepad.openMap=openMap;root.XtrixGamepad.closeMap=closeMap;
  function highlight(pad){
    if(!mapOpen())return;
    var stEl=doc.getElementById('pmStatus');
    if(stEl)stEl.textContent=pad?('● Connected: '+pad.id):'Press any button to connect';
    var live=[];
    mapEl.querySelectorAll('.pm-btn').forEach(function(el){
      var i=Number(el.getAttribute('data-btn')),v=pad&&pad.buttons[i];
      var on=!!(v&&(v.pressed||v.value>settings.trigger));
      el.classList.toggle('lit',on);
      if(on)live.push(BTN_LABEL[i]);});
    var lv=doc.getElementById('pmLive');
    if(lv)lv.textContent=live.length?('Pressed: '+live.join(' + ')):
      'Press a button — it lights up here.';
  }
  doc.addEventListener('click',function(e){
    if(e.target&&e.target.closest&&e.target.closest('[data-padmap]'))openMap();});
  root.addEventListener('gamepadconnected',function(){
    var el=doc.getElementById('padStatus');
    if(el)el.textContent='🎮 Controller connected — left stick moves, A confirms, Start pauses.';
  });
  if(hasPad&&root.requestAnimationFrame)root.requestAnimationFrame(frame);
})(typeof window!=='undefined'?window:globalThis);
