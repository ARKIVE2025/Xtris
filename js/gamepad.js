/* XTRIX Xbox / standard gamepad support (D.L. Dec 19 2026).
   Polls the Gamepad API and translates to the game's existing
   keyboard input, so every board keeps its own rules: Board 1 +
   illusion stay left/right only (their handlers ignore up/down),
   Board 3 left/right only too; fight boards keep lanes. Menus: dpad/stick moves focus,
   A confirms, B/Back goes back, Start pauses.
   Xbox layout: left stick/dpad move. Fighting: A jump/hack,
   X punch, Y kick, B grab-takedown, LB block, RB scramble/burst
   (arena: Wire Fu). Board 1/3/illusion face buttons match the
   on-screen diamond position (v349, D.L. screenshot default):
   Y top Hide, X left Run (hold), B right Trace scrambler,
   A bottom Search / hack (hold); LT/LB Code Vision, RB also
   Trace scrambler, RT Dash, Menu Pause,
   View back. Pure map exported for tests. */
"use strict";
(function(root){
  var DEAD=0.35;
  var DEFAULTS={deadzone:0.35,trigger:0.4,vibration:true};
  /* Remappable actions -> default standard-mapping button index.
     Tap an action on the CONTROLLER screen, press a pad button:
     bindings swap on conflict, save locally, reset restores. */
  var ACTIONS=[['confirm','Confirm / Jump / Hack'],['punch','Punch / Scrambler'],
    ['kick','Kick / Hide'],['grab','Grab / Code Vision'],['block','Block / Run'],
    ['scramble','Scramble / Wire Fu'],['code','Code Vision'],['dash','Dash'],
    ['back','Back'],['pause','Pause']];
  var DEFAULT_BINDINGS={confirm:0,grab:1,punch:2,kick:3,block:4,scramble:5,
    code:6,dash:7,back:8,pause:9};
  function normBindings(o){o=o||{};var out={},used={};
    ACTIONS.forEach(function(a){var v=o[a[0]];
      if(typeof v!=='number'||v<0||v>9||used[v])v=DEFAULT_BINDINGS[a[0]];
      if(used[v]){for(var i=0;i<10;i++)if(!used[i]){v=i;break;}}
      out[a[0]]=v;used[v]=1;});return out;}
  function clamp(v,lo,hi){v=Number(v);if(!isFinite(v))return lo;
    return Math.max(lo,Math.min(hi,v));}
  function normSettings(o){o=o||{};return {
    deadzone:clamp(o.deadzone==null?DEFAULTS.deadzone:o.deadzone,0.15,0.5),
    trigger:clamp(o.trigger==null?DEFAULTS.trigger:o.trigger,0.1,0.9),
    vibration:o.vibration!==false,bindings:normBindings(o.bindings)};}
  var settings=normSettings(null);
  try{var raw=root.localStorage&&root.localStorage.getItem('xtrixPadSettings');
    if(raw)settings=normSettings(JSON.parse(raw));}catch(e){}
  function saveSettings(){try{root.localStorage.setItem(
    'xtrixPadSettings',JSON.stringify(settings));}catch(e){}}
  function setSettings(o){settings=normSettings(Object.assign({},settings,o));
    saveSettings();return settings;}
  function remap(action,btn){btn=Number(btn);
    if(!DEFAULT_BINDINGS.hasOwnProperty(action)||!(btn>=0&&btn<=9))return null;
    var b=Object.assign({},settings.bindings),old=b[action];
    ACTIONS.forEach(function(a){if(b[a[0]]===btn)b[a[0]]=old;});
    b[action]=btn;setSettings({bindings:b});return settings.bindings;}
  /* Per-board button map shown on the CONTROLLER screen. */
  var MAP={
    menus:{label:'MENUS',rows:[['Stick / D-pad','Move focus'],['A','Confirm'],
      ['B / View','Back'],['Menu','Pause'],['LT','Code Vision (in game)']]},
    board1:{label:'BOARD 1',rows:[['Stick / D-pad','Move'],
      ['LT / LB','Code Vision'],['RT','Dash'],
      ['RB / B','Trace scrambler'],['Y','Hide'],
      ['X (hold)','Run'],['A (hold)','Search / hack'],
      ['View','Back'],['Menu','Pause']]},
    board3:{label:'BOARD 3',rows:[['Stick / D-pad','Move'],
      ['LT / LB','Code Vision'],['RT','Dash'],
      ['RB / B','Trace scrambler'],['Y','Hide'],
      ['X (hold)','Run'],['A (hold)','Enter / hack'],
      ['View','Back'],['Menu','Pause']]},
    board4:{label:'BOARD 4',rows:[['Stick / D-pad','Move + lanes'],
      ['A (hold)','Hack terminal'],['X','Punch'],['Y','Kick'],
      ['B','Grab / takedown'],['LB (hold)','Block'],['RB','Scramble'],
      ['LT','Code Vision'],['RT','Dash'],['Menu','Pause']]},
    board5:{label:'BOARD 5',rows:[['Stick / D-pad','Move + lanes'],['A','Jump'],
      ['X','Punch'],['Y','Kick'],['B','Grab / takedown'],['LB (hold)','Block'],
      ['RB','Burst'],['LT','Code Vision'],['RT','Dash'],['Menu','Pause']]},
    board6:{label:'BOARD 6',rows:[['Stick / D-pad','Move (isometric)'],
      ['A','Use station / door'],['X','Tap (combo)'],['Y','Kick / finisher'],
      ['B','Grab / takedown'],['LB (hold)','Block / counter'],
      ['Menu','Pause']]},
    arena:{label:'ARENA',rows:[['Stick / D-pad','Move + lanes'],['A','Jump'],
      ['X','Punch'],['Y','Kick'],['B','Grab / takedown'],['LB (hold)','Block'],
      ['RB','Wire Fu / select target'],['LT','Code Vision'],['RT','Dash'],['Menu','Pause']]}
  };
  /* Pure routing: board + pad action -> keyboard code sent. */
  function route(board,action){
    if(action==='code')return 'KeyC';
    if(action==='scramble'){
      if(board==='arena')return 'KeyG';
      if(board==='board4')return 'KeyT';
      return 'KeyF';}
    if(action==='punch')return (board==='board4'||board==='board5'||board==='board6'||board==='arena')?'KeyJ':'KeyF';
    if(action==='kick')return (board==='board4'||board==='board5'||board==='board6'||board==='arena')?'KeyK':'KeyH';
    if(action==='grab')return (board==='board4'||board==='board5'||board==='board6'||board==='arena')?'KeyL':'KeyC';
    return null;
  }
  /* v349 Board 1 controller options (D.L.: not correct in
     Settings). D.L. screenshot default: LT/LB Code Vision,
     RT Dash, RB/B Trace scrambler, Y Hide, X Run (hold),
     A Search / hack (hold), Stick/D-pad Move, View Back,
     Menu Pause. Fix: on Board 1/3/
     illusion the physical face button acts as the diamond
     position it sits in (Y top, X left, B right, A bottom),
     reading the saved touch map, exactly like fighting Xbox
     parity. Remapping the diamond moves the pad action with
     it; fighting/menu bindings are never touched by it. */
  var SIDE_ACTIONS=['search','hide','throw','run'];
  var SIDE_LABELS={search:'SEARCH/HACK',hide:'HIDE',throw:'TRACE SCRAMBLER',run:'RUN'};
  var SIDE_POSITIONS=['top','left','right','bottom'];
  var SIDE_DEFAULT_MAP={top:'hide',left:'run',right:'throw',bottom:'search'};
  var BTN_POS={0:'bottom',1:'right',2:'left',3:'top'};
  var POS_BTN={bottom:0,right:1,left:2,top:3};
  function normSideMap(m){var out={},used={};
    SIDE_POSITIONS.forEach(function(pos){var a=m&&m[pos];
      if(SIDE_ACTIONS.indexOf(a)>=0&&!used[a]){out[pos]=a;used[a]=1;}});
    SIDE_POSITIONS.forEach(function(pos){if(!out[pos]&&!used[SIDE_DEFAULT_MAP[pos]]){out[pos]=SIDE_DEFAULT_MAP[pos];used[SIDE_DEFAULT_MAP[pos]]=1;}});
    var missing=SIDE_ACTIONS.filter(function(a){return !used[a];});
    SIDE_POSITIONS.forEach(function(pos){if(!out[pos])out[pos]=missing.shift();});
    return out;}
  function sideMap(){
    try{if(root.XtrixButtonMap&&XtrixButtonMap.getMap)
      return normSideMap(XtrixButtonMap.getMap());}catch(e){}
    return normSideMap(null);}
  function sideActionForButton(btn,map){var pos=BTN_POS[btn];
    return pos?normSideMap(map||sideMap())[pos]:null;}
  function sideButtonForAction(action,map){var m=normSideMap(map||sideMap());
    for(var i=0;i<SIDE_POSITIONS.length;i++)
      if(m[SIDE_POSITIONS[i]]===action)return POS_BTN[SIDE_POSITIONS[i]];
    return null;}
  function sideKey(action){return {search:'KeyE',hide:'KeyH',
    throw:'KeyF',run:'ShiftLeft'}[action]||null;}
  function isSideBoard(board){return board==='board1'||board==='board3';}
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
    var acts={},bind=st.bindings;
    ACTIONS.forEach(function(a){acts[a[0]]=b(bind[a[0]]);});
    return {dir:d,acts:acts};
  }
  root.XtrixGamepad={BUTTONS:BUTTONS,SIDE_ACTIONS:SIDE_ACTIONS,SIDE_LABELS:SIDE_LABELS,SIDE_DEFAULT_MAP:SIDE_DEFAULT_MAP,BTN_POS:BTN_POS,POS_BTN:POS_BTN,normSideMap:normSideMap,sideMap:sideMap,sideActionForButton:sideActionForButton,sideButtonForAction:sideButtonForAction,sideKey:sideKey,isSideBoard:isSideBoard,axisDir:axisDir,padState:padState,DEAD:DEAD,MAP:MAP,route:route,DEFAULTS:DEFAULTS,normSettings:normSettings,getSettings:function(){return Object.assign({},settings);},setSettings:setSettings,ACTIONS:ACTIONS,DEFAULT_BINDINGS:DEFAULT_BINDINGS,normBindings:normBindings,remap:remap,getBindings:function(){return Object.assign({},settings.bindings);}};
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
  function inGame(){return !!(fightOpen()||runningOpen()||board3Open()||doc.querySelector('.xtrix-board6'));} /* v355 Board 6 */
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
    if(doc.querySelector('.xtrix-board6'))return 'board6';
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
  var prev=null,heldKeys={},navCooldown=0,prevFace={};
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
      if(listening){
        for(var bi=0;bi<=9;bi++){var bv=pad.buttons[bi];
          var bon=!!(bv&&(bv.pressed||bv.value>settings.trigger));
          if(bon&&!prevRaw[bi]){padMsg=assignListening(bi)||padMsg;paintMap();break;}}
        prevRaw=rawButtons(pad);prev=s;return;}
      prevRaw=rawButtons(pad);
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
      var bid=boardId();
      if(isSideBoard(bid)&&!fight){
        /* v349: face button = diamond position on Board 1/3.
           Default Y top Hide, X left Run hold, B right Trace
           scrambler, A bottom Search/hack hold (or wherever
           the saved diamond puts them). LT/LB Code Vision,
           RB Trace scrambler — shoulders follow bindings. */
        var smap=sideMap(),raw=rawButtons(pad),held={};
        [0,1,2,3].forEach(function(btn){
          var act=sideActionForButton(btn,smap);
          if(raw[btn])held[act]=true;
          if(raw[btn]&&!prevFace[btn]&&(act==='hide'||act==='throw'))
            tap(sideKey(act));});
        prevFace=raw;
        setKey('KeyE',!!held.search);
        setKey('ShiftLeft',!!held.run);
        if(s.acts.scramble&&!was.acts.scramble){tap('KeyF');pulse(pad);}
        if((s.acts.code&&!was.acts.code)||(s.acts.block&&!was.acts.block))tap('KeyC');
        if(s.acts.dash&&!was.acts.dash)dash(s.dir);
      }else{
        prevFace={};
        /* A: jump on roof/arena, hold hack Board 4 */
        if(s.acts.confirm&&!was.acts.confirm&&fight&&!doc.querySelector('.df-board4'))tap('Space');
        setKey('KeyE',s.acts.confirm&&!!doc.querySelector('.df-board4,.xtrix-board6')); /* v355: A = Use on Board 6 */
        if(s.acts.punch&&!was.acts.punch)tap(route(bid,'punch'));
        if(s.acts.kick&&!was.acts.kick)tap(route(bid,'kick'));
        if(s.acts.grab&&!was.acts.grab)tap(route(bid,'grab'));
        setKey('ShiftLeft',s.acts.block); /* block in fight */
        if(s.acts.scramble&&!was.acts.scramble){tap(route(bid,'scramble'));pulse(pad);}
        if(s.acts.code&&!was.acts.code)tap(route(bid,'code')); /* LT everywhere */
        if(s.acts.dash&&!was.acts.dash)dash(s.dir);
      }
    }else{
      prevFace={};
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

  /* CONTROLLER screen: standard Xbox pad drawn in SVG, leader
     lines to callout labels per board tab, live press highlight,
     tap-an-action remap (press pad button, swaps, saves),
     deadzone/trigger/vibration settings. No art assets. */
  var mapEl=null,mapTab='board1',listening=null,prevRaw={},padMsg='';
  var BTN_LABEL={0:'A',1:'B',2:'X',3:'Y',4:'LB',5:'RB',6:'LT',7:'RT',
    8:'VIEW',9:'MENU',12:'▲',13:'▼',14:'◀',15:'▶'};
  /* What each action does on each board (callout text). */
  var ACTION_TEXT={
    menus:{confirm:'Confirm',grab:'Back',punch:'—',kick:'—',block:'—',
      scramble:'—',code:'Code Vision (in game)',dash:'—',back:'Back',pause:'Pause'},
    board1:{confirm:'Search / hack (hold)',grab:'Trace scrambler',punch:'Run (hold)',
      kick:'Hide',block:'Code Vision',scramble:'Trace scrambler',code:'Code Vision',
      dash:'Dash',back:'Back',pause:'Pause'},
    board3:{confirm:'Enter / hack (hold)',grab:'Trace scrambler',punch:'Run (hold)',
      kick:'Hide',block:'Code Vision',scramble:'Trace scrambler',code:'Code Vision',
      dash:'Dash',back:'Back',pause:'Pause'},
    board4:{confirm:'Hack terminal (hold)',grab:'Grab / takedown',punch:'Punch',
      kick:'Kick',block:'Block (hold)',scramble:'Scramble',code:'Code Vision',
      dash:'Dash',back:'Back',pause:'Pause'},
    board5:{confirm:'Jump',grab:'Grab / takedown',punch:'Punch',kick:'Kick',
      block:'Block (hold)',scramble:'Burst',code:'Code Vision',dash:'Dash',
      back:'Back',pause:'Pause'},
    board6:{confirm:'Use station / door',grab:'Grab / takedown',punch:'Tap (combo)',kick:'Kick / finisher',
      block:'Block / counter (hold)',scramble:'—',code:'—',
      dash:'—',back:'Back',pause:'Pause'},
    arena:{confirm:'Jump',grab:'Grab / takedown',punch:'Punch',kick:'Kick',
      block:'Block (hold)',scramble:'Wire Fu / select target',code:'Code Vision',
      dash:'Dash',back:'Back',pause:'Pause'}};
  function rawButtons(pad){var o={};for(var i=0;i<=15;i++){var v=pad&&pad.buttons[i];
    o[i]=!!(v&&(v.pressed||v.value>settings.trigger));}return o;}
  function mapOpen(){return !!(mapEl&&!mapEl.classList.contains('hidden'));}
  /* Standard Xbox pad, viewBox 1000x520. Callouts left/right with
     leader lines ending on the physical button. */
  function padSvg(){
    var call=function(btn,x,y,anchor,pts){
      return '<g class="pm-call"><polyline points="'+pts+'"/>'+
      '<circle class="pm-dot" cx="'+pts.split(' ').pop().split(',')[0]+
      '" cy="'+pts.split(' ').pop().split(',')[1]+'" r="4"/>'+
      '<text id="pmCall'+btn+'" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'"></text></g>';};
    return '<svg id="pmSvg" viewBox="0 0 1000 520" role="img" '+
    'aria-label="Standard Xbox controller diagram">'+
    /* triggers + bumpers */
    '<rect class="pm-shape" data-btn="6" x="338" y="38" width="92" height="42" rx="14"/>'+
    '<rect class="pm-shape" data-btn="7" x="570" y="38" width="92" height="42" rx="14"/>'+
    '<text class="pm-cap" x="384" y="65">LT</text><text class="pm-cap" x="616" y="65">RT</text>'+
    '<rect class="pm-shape" data-btn="4" x="330" y="86" width="104" height="30" rx="14"/>'+
    '<rect class="pm-shape" data-btn="5" x="566" y="86" width="104" height="30" rx="14"/>'+
    '<text class="pm-cap" x="382" y="107">LB</text><text class="pm-cap" x="618" y="107">RB</text>'+
    /* body with grips */
    '<path class="pm-body" d="M322 128 Q322 92 384 92 L616 92 Q678 92 678 128 '+
    'L718 322 Q728 388 676 388 Q646 388 616 346 L588 308 L412 308 L384 346 '+
    'Q354 388 324 388 Q272 388 282 322 Z"/>'+
    /* left stick, d-pad, right stick */
     '<circle class="pm-shape pm-stick" data-btn="16" cx="398" cy="186" r="44"/><circle class="pm-stickin" cx="398" cy="186" r="29"/>'+
    '<path class="pm-shape" data-btn="12" d="M448 238 h28 v28 h28 v28 h-28 v28 h-28 v-28 h-28 v-28 h28 Z"/>'+
     '<circle class="pm-shape pm-stick" data-btn="17" cx="542" cy="288" r="36"/><circle class="pm-stickin" cx="542" cy="288" r="23"/>'+
    /* view / xbox / menu / share */
    '<circle class="pm-shape" data-btn="8" cx="462" cy="158" r="15"/>'+
    '<circle class="pm-xbox" cx="500" cy="140" r="21"/><text class="pm-cap" x="500" y="147">X</text>'+
    '<circle class="pm-shape" data-btn="9" cx="538" cy="158" r="15"/>'+
    '<circle class="pm-share" cx="500" cy="196" r="12"/>'+
    /* ABXY diamond */
    '<circle class="pm-shape pm-y" data-btn="3" cx="628" cy="158" r="27"/><text class="pm-cap" x="628" y="165">Y</text>'+
    '<circle class="pm-shape pm-x" data-btn="2" cx="578" cy="208" r="27"/><text class="pm-cap" x="578" y="215">X</text>'+
    '<circle class="pm-shape pm-b" data-btn="1" cx="678" cy="208" r="27"/><text class="pm-cap" x="678" y="215">B</text>'+
    '<circle class="pm-shape pm-a" data-btn="0" cx="628" cy="258" r="27"/><text class="pm-cap" x="628" y="265">A</text>'+
    /* leader-line callouts: left LT/LB/stick/view, right RT/RB/Y/X/B/A/menu */
    call(6,252,58,'end','262,52 336,56')+
    call(4,252,118,'end','262,112 328,104')+
    '<g class="pm-call"><polyline points="262,190 352,190"/><circle class="pm-dot" cx="352" cy="190" r="4"/>'+
    '<text x="252" y="196" text-anchor="end">Stick / D-pad — Move'+
    '</text></g>'+
    call(8,252,262,'end','262,256 446,168')+
    call(7,748,58,'start','738,52 664,56')+
    call(5,748,118,'start','738,112 672,104')+
    call(9,748,178,'start','738,172 556,162')+
    call(3,748,238,'start','738,232 658,166')+
    call(2,748,298,'start','738,292 608,212')+
    call(1,748,358,'start','738,352 704,216')+
    call(0,748,418,'start','738,412 652,268')+
    '</svg>';
  }
  /* v349: one assign path for picture tap + real pad press.
     Board 1/3 rows listen as 'side:<action>' and move the
     diamond action to that face position (saved + applied to
     touch and pad together, fighting bindings untouched).
     Other rows are pad actions and remap/swap as before. */
  function assignListening(btn){
    if(!listening)return null;
    if(listening.indexOf('side:')===0){
      var act=listening.slice(5),pos=BTN_POS[btn];
      if(!pos)return 'Board 1 diamond actions go on A/B/X/Y — tap a face button.';
      if(root.XtrixButtonMap&&XtrixButtonMap.setMap&&XtrixButtonMap.swap){
        XtrixButtonMap.setMap(XtrixButtonMap.swap(
          XtrixButtonMap.getMap(),act,pos));}
      listening=null;
      return '\u2713 SAVED: '+SIDE_LABELS[act]+' is now '+
        BTN_LABEL[btn]+' ('+pos.toUpperCase()+' of diamond) — touch + controller together.';
    }
    var meta=ACTIONS.filter(function(x){return x[0]===listening;})[0];
    var la=listening;remap(la,btn);listening=null;
    return '\u2713 SAVED: '+(meta?meta[1]:la)+' is now '+(BTN_LABEL[btn]||btn)+
      (root.XtrixButtonMap&&XtrixButtonMap.syncFromPad?
        ' '+XtrixButtonMap.syncFromPad(la,btn):'');
  }
  function buildMap(){
    if(mapEl)return mapEl;
    var st=doc.createElement('style');
    st.textContent='#padMap{position:fixed;inset:0;z-index:10001;overflow-y:auto;'+
    'background:rgba(1,10,6,.97);color:#d6ffe0;font-family:inherit;'+
    'padding:calc(8px + env(safe-area-inset-top)) 12px 16px;box-sizing:border-box}'+
    '#padMap.hidden{display:none}#padMap h2{margin:0;font-size:4.6vmin;letter-spacing:.08em}'+
    '#padMap .pm-status{color:#19d3ff;font-size:3vmin;margin:2px 0 6px}'+
    '#padMap .pm-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:4px}'+
    '#padMap .pm-shape{cursor:pointer;touch-action:none}'+
    '#padMap button{min-height:56px;background:#062015;color:#d6ffe0;border:1px solid #2bff6a;'+
    'border-radius:8px;padding:10px 12px;font-size:3.4vmin;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}'+
    '#padMap button.on{background:#2bff6a;color:#02140a;font-weight:700}'+
    '#padMap button:focus{outline:2px solid #19d3ff}'+
    '#padMap #pmSvg{width:100%;max-height:52vh;display:block}'+
    '#padMap .pm-body{fill:#0a2417;stroke:#19d3ff;stroke-width:2.5}'+
    '#padMap .pm-shape{fill:#10351f;stroke:#2bff6a;stroke-width:2}'+
    '#padMap .pm-shape.lit{fill:#19d3ff;stroke:#fff;filter:drop-shadow(0 0 9px #19d3ff)}'+
    '#padMap .pm-a{stroke:#2bff6a}#padMap .pm-b{stroke:#ff5a5a}'+
    '#padMap .pm-x{stroke:#4aa8ff}#padMap .pm-y{stroke:#ffd24a}'+
    '#padMap .pm-stick{fill:#071a10;stroke:#2bff6a;stroke-width:2}'+
    '#padMap .pm-stickin{fill:#123d24;stroke:#19d3ff}'+
    '#padMap .pm-xbox{fill:#0d3;stroke:#fff;stroke-width:2}'+
    '#padMap .pm-share{fill:#10351f;stroke:#2bff6a}'+
    '#padMap .pm-cap{fill:#eafff0;font-size:19px;font-weight:700;text-anchor:middle;pointer-events:none}'+
    '#padMap .pm-call polyline{fill:none;stroke:#19d3ff;stroke-width:2}'+
    '#padMap .pm-call text{fill:#d6ffe0;font-size:23px;font-weight:600}'+
    '#padMap .pm-dot{fill:#19d3ff}'+
    '#padMap .pm-live{font-size:3.2vmin;color:#19d3ff;min-height:4vmin}'+
    '#padMap .pm-remap{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px;margin-top:6px}'+
    '#padMap .pm-remap button{text-align:left}'+
    '#padMap .pm-remap button.listening{background:#19d3ff;color:#02140a;font-weight:800}'+
    '#padMap .pm-remap b{color:#2bff6a}#padMap .pm-remap button.listening b{color:#02140a}'+
    '#padMap .pm-set{display:flex;flex-wrap:wrap;gap:12px;align-items:center;'+
    'margin-top:12px;font-size:3.4vmin}#padMap input[type=range]{width:30vmin}'+
    '#padMap .pm-close{margin-top:12px}';
    doc.head.appendChild(st);
    mapEl=doc.createElement('div');mapEl.id='padMap';mapEl.className='hidden';
    mapEl.setAttribute('role','dialog');mapEl.setAttribute('aria-label','Xbox controller button map and remap');
    var tabs=Object.keys(MAP).map(function(k){
      return '<button type="button" data-tab="'+k+'">'+MAP[k].label+'</button>';}).join('');
    var remapBtns=''; /* v349: rows painted per board tab */
    mapEl.innerHTML='<h2>XBOX CONTROLLER</h2>'+
      '<div class="pm-status" id="pmStatus">Press any button to connect</div>'+
      '<div class="pm-tabs">'+tabs+'</div>'+padSvg()+
      '<div class="pm-live" id="pmLive">Press a button — it lights up on the pad.</div>'+
      '<div class="pm-live" id="pmStep">STEP 1 — tap an action below. STEP 2 — tap a button on the pad picture (or press it on a real controller). No controller needed to set this up. Conflicts swap. Saved on this device.</div>'+
      '<div class="pm-remap" id="pmRemap">'+remapBtns+'</div>'+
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
      listening=null;
      /* v349: reset means every layout back to the shown
         defaults — touch diamonds and pad together, pad
         defaults written last so sync cannot leave a mix. */
      try{if(root.XtrixButtonMap)XtrixButtonMap.reset();}catch(e){}
      try{if(root.XtrixFightButtonMap)XtrixFightButtonMap.reset();}catch(e){}
      setSettings(Object.assign({},DEFAULTS,{bindings:Object.assign({},DEFAULT_BINDINGS)}));
      padMsg='\u2713 SAVED: defaults restored — Board 1 LT/LB Code Vision, RT Dash, RB/B Trace scrambler, Y Hide, X Run, A Search / hack.';
      paintMap();});
    /* v317 (D.L. phone): same Android scroll-takeover as BUTTON
       MAP — overlay buttons were click-only inside a scrollable
       screen, so taps never landed and nothing lit. Activate on
       pointerdown (touch-action:none in style), dedupe click. */
    var lastTap={};
    function mapBtnTap(e){
      var b=e.target&&e.target.closest?e.target.closest('button'):null;
      if(!b)return;
      e.stopPropagation();e.preventDefault();
      var k=b.getAttribute('data-remap')||b.getAttribute('data-tab')||b.id;
      if(Date.now()-(lastTap[k]||0)<700)return;
      lastTap[k]=Date.now();b.click();
    }
    mapEl.addEventListener('pointerdown',mapBtnTap);
    mapEl.addEventListener('touchstart',mapBtnTap,{passive:false});
    mapEl.addEventListener('click',function(e){
      var b=e.target&&e.target.closest?e.target.closest('button'):null;
      if(!b)return;
      var k=b.getAttribute('data-remap')||b.getAttribute('data-tab')||b.id;
      /* pointerdown already clicked it; swallow only the real
         trailing click, which arrives as a second trusted click */
      if(e.detail>0&&Date.now()-(lastTap[k]||0)<700){
        e.stopPropagation();e.preventDefault();}
    },true);
    /* v319 (D.L. phone): the pad picture itself is tappable.
       Before, configuring required pressing a physical controller
       while listening, and tapping the diagram did nothing / never
       lit — on the phone alone it could not be configured at all.
       Tap a shape: it lights; if an action is listening (buttons
       0-9) it assigns/swaps + saves; otherwise it names the
       action currently on that button. */
    function shapeTap(e){
      var s=e.target&&e.target.closest?e.target.closest('.pm-shape'):null;
      if(!s)return;
      e.stopPropagation();if(e.preventDefault)e.preventDefault();
      var btn=Number(s.getAttribute('data-btn'));
      if(shapeTap._b===btn&&Date.now()-(shapeTap._t||0)<700)return;
      shapeTap._b=btn;shapeTap._t=Date.now();
      mapEl.querySelectorAll('.pm-shape').forEach(function(el){
        el.classList.toggle('lit',el===s);});
      var lv=doc.getElementById('pmLive');
      if(listening&&btn>=0&&btn<=9){
        padMsg=assignListening(btn)||padMsg;
        paintMap();
        if(lv)lv.textContent=padMsg;
        s.classList.add('lit');
      }else if(listening){
        if(lv)lv.textContent='That part cannot be remapped — tap A/B/X/Y, LB/RB, LT/RT, VIEW or MENU.';
      }else{
        var act=actionForButton(btn);
        var meta2=act?ACTIONS.filter(function(x){return x[0]===act;})[0]:null;
        var sideAct=isSideBoard(mapTab)?sideActionForButton(btn):null;
        if(lv)lv.textContent=(BTN_LABEL[btn]||'Stick / D-pad')+
          (sideAct?(' = '+SIDE_LABELS[sideAct]+' on '+MAP[mapTab].label+
                    ' ('+BTN_POS[btn].toUpperCase()+' of diamond). STEP 1 — tap an action below to move it.')
          :meta2?(' = '+ACTION_TEXT[mapTab][act]+'. STEP 1 — tap an action below to move it.')
                :' — movement, fixed. STEP 1 — tap an action below.');
      }
    }
    mapEl.addEventListener('pointerdown',shapeTap);
    mapEl.addEventListener('touchstart',shapeTap,{passive:false});
    return mapEl;
  }
  function actionForButton(btn){
    for(var i=0;i<ACTIONS.length;i++)
      if(settings.bindings[ACTIONS[i][0]]===btn)return ACTIONS[i][0];
    return null;}
  function paintMap(){
    if(!mapEl)return;
    mapEl.querySelectorAll('[data-tab]').forEach(function(b){
      b.classList.toggle('on',b.getAttribute('data-tab')===mapTab);});
    /* Callouts follow current bindings: label = action now on
       that physical button, described for this board. */
    [0,1,2,3,4,5,6,7,8,9].forEach(function(btn){
      var t=doc.getElementById('pmCall'+btn);if(!t)return;
      /* v349: Board 1/3 face callouts read the saved diamond,
         so picture, rows and gameplay always agree. */
      var sideAct=isSideBoard(mapTab)?sideActionForButton(btn):null;
      if(sideAct){t.textContent=BTN_LABEL[btn]+' — '+
        (sideAct==='search'?(mapTab==='board3'?'Enter / hack (hold)':'Search / hack (hold)')
        :sideAct==='run'?'Run (hold)':sideAct==='hide'?'Hide':'Trace scrambler');return;}
      var act=actionForButton(btn);
      t.textContent=BTN_LABEL[btn]+' — '+(act?ACTION_TEXT[mapTab][act]:'—');});
    /* v349: remap rows are the selected board's real actions.
       Board 1/3 used to list Punch/Kick/Grab/Block here, which
       do not exist on that board. */
    var remapBox=doc.getElementById('pmRemap');
    if(remapBox){
      var rows=[];
      if(isSideBoard(mapTab)){
        SIDE_ACTIONS.forEach(function(a){
          var btn=sideButtonForAction(a);
          var extra=a==='throw'?(' / '+BTN_LABEL[settings.bindings.scramble]):'';
          rows.push({key:'side:'+a,label:SIDE_LABELS[a]+
            (a==='search'?' (hold)':a==='run'?' (hold)':''),
            btn:BTN_LABEL[btn]+extra+' · '+BTN_POS[btn].toUpperCase()});});
        [['code','CODE VISION'],['dash','DASH'],['back','BACK'],['pause','PAUSE']]
          .forEach(function(r){rows.push({key:r[0],label:r[1],
            btn:BTN_LABEL[settings.bindings[r[0]]]+
              (r[0]==='code'?(' / '+BTN_LABEL[settings.bindings.block]):'')});});
      }else{
        ACTIONS.forEach(function(a){rows.push({key:a[0],label:a[1],
          btn:BTN_LABEL[settings.bindings[a[0]]]});});
      }
      remapBox.innerHTML=rows.map(function(r){
        var on=listening===r.key;
        return '<button type="button" data-remap="'+r.key+'"'+
          (on?' class="listening"':'')+'>'+(on?
          ('STEP 2 — tap a button on the pad picture for <b>'+r.label+'</b>… (tap here to cancel)'):
          (r.label+' — <b>'+r.btn+'</b> · tap to change'))+'</button>';}).join('');
      remapBox.querySelectorAll('[data-remap]').forEach(function(b){
        b.addEventListener('click',function(){
          var a=b.getAttribute('data-remap');
          listening=(listening===a)?null:a;paintMap();});});
    }
    var dead=doc.getElementById('pmDead'),trig=doc.getElementById('pmTrig');
    dead.value=settings.deadzone;trig.value=settings.trigger;
    doc.getElementById('pmDeadV').textContent=settings.deadzone.toFixed(2);
    doc.getElementById('pmTrigV').textContent=settings.trigger.toFixed(2);
    doc.getElementById('pmVib').textContent='Vibration '+(settings.vibration?'ON':'OFF');
  }
  function openMap(){buildMap();mapTab=boardId()==='menus'?'board1':boardId();
    listening=null;mapEl.classList.remove('hidden');paintMap();
    var c=doc.getElementById('pmClose');if(c)c.focus();}
  function closeMap(){listening=null;if(mapEl)mapEl.classList.add('hidden');}
  root.XtrixGamepad.ACTION_TEXT=ACTION_TEXT;
  root.XtrixGamepad.resetDefaults=function(){
    try{if(root.XtrixButtonMap)XtrixButtonMap.reset();}catch(e){}
    try{if(root.XtrixFightButtonMap)XtrixFightButtonMap.reset();}catch(e){}
    setSettings(Object.assign({},DEFAULTS,{bindings:Object.assign({},DEFAULT_BINDINGS)}));
    if(mapEl)paintMap();};
  root.XtrixGamepad.openMap=openMap;root.XtrixGamepad.closeMap=closeMap;
  root.XtrixGamepad.isOpen=mapOpen;
  function highlight(pad){
    if(!mapOpen())return;
    var stEl=doc.getElementById('pmStatus');
    if(stEl)stEl.textContent=pad?('● Connected: '+pad.id):'Press any button to connect';
    var live=[];
    mapEl.querySelectorAll('.pm-shape').forEach(function(el){
      var i=Number(el.getAttribute('data-btn')),v=pad&&pad.buttons[i];
      var on=!!(v&&(v.pressed||v.value>settings.trigger));
      if(pad&&i===12)on=[12,13,14,15].some(function(d){
        var dv=pad.buttons[d];return !!(dv&&(dv.pressed||dv.value>settings.trigger));});
      if(pad&&(i===16||i===17)){var ax=i===16?0:2;
        on=Math.abs(pad.axes[ax]||0)>settings.deadzone||
           Math.abs(pad.axes[ax+1]||0)>settings.deadzone;}
      el.classList.toggle('lit',on);
      if(on)live.push(BTN_LABEL[i]||(i===16?'L-STICK':i===17?'R-STICK':'D-PAD'));});
    var lv=doc.getElementById('pmLive');
    if(lv&&(live.length||!mapEl.querySelector('.pm-shape.lit')))
      lv.textContent=listening?'STEP 2 — tap a button on the pad picture, or press it on a real controller…':
      (live.length?('Pressed: '+live.join(' + ')):(padMsg||
      'Tap a button on the pad picture — it lights up.'));
  }
  var padOpenFired=0;
  function padOpenGo(e){
    if(!(e.target&&e.target.closest&&e.target.closest('[data-padmap]')))return;
    if(Date.now()-padOpenFired<700)return;padOpenFired=Date.now();
    openMap();
  }
  /* v319: CONTROLLER OPTIONS sits in the scrollable Settings
     panel; click-only could be eaten by Android scroll takeover. */
  doc.addEventListener('pointerdown',padOpenGo);
  doc.addEventListener('touchstart',padOpenGo,{passive:true});
  doc.addEventListener('click',padOpenGo);
  root.addEventListener('gamepadconnected',function(){
    var el=doc.getElementById('padStatus');
    if(el)el.textContent='🎮 Controller connected — left stick moves, A confirms, Start pauses.';
  });
  if(hasPad&&root.requestAnimationFrame)root.requestAnimationFrame(frame);
})(typeof window!=='undefined'?window:globalThis);
