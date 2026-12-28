/* XTRIX v312/v314/v315/v317/v321/v349 — remappable gamepad diamonds (D.L. Dec 22, Xbox-style).
   Side-scroller (1/3/illusion): SEARCH/HACK, HIDE, THROW, RUN.
   Fighting (v431, LOCK #7 — D.L. Dec 27, supersedes the v314
   bottom slot): KICK top, TAP left, GRAB right, BLOCK bottom.
   HACK (Board 4) / JUMP (Board 5) / BURST (arena) / USE
   (Board 6) are NOT diamond actions: each appears in the bottom
   slot only while it is needed, over the BLOCK button.
   SCRAMBLE/WIRE FU stay fixed shoulder pills (RB side).
   The punch action id stays 'punch'; its label is TAP (the
   combo strike). Saved v314-era maps with a 'context' action
   normalize cleanly: context drops out, BLOCK fills its slot.
   MOVE joystick untouched. Buttons keep their IDs/bindings/labels;
   only grid-area moves, so action follows the label. Swap-only =
   no duplicate action can ever be assigned. */
"use strict";
(function(root){
  var ACTIONS=['search','hide','throw','run'];
  var LABELS={search:'SEARCH/HACK',hide:'HIDE',throw:'THROW',run:'RUN'};
  var POSITIONS=['top','left','right','bottom'];
  var DEFAULTS={top:'hide',left:'run',right:'throw',bottom:'search'};
  var PRESETS={
    'DEFAULT':{top:'hide',left:'run',right:'throw',bottom:'search'},
    'RUN RIGHT':{top:'throw',left:'hide',right:'run',bottom:'search'},
    'STEALTH':{top:'search',left:'run',right:'throw',bottom:'hide'}
  };
  var F_ACTIONS=['kick','punch','grab','block'];
  var F_LABELS={kick:'KICK',punch:'TAP',grab:'GRAB',block:'BLOCK'};
  var F_DEFAULTS={top:'kick',left:'punch',right:'grab',bottom:'block'};
  var F_PRESETS={
    'DEFAULT':{top:'kick',left:'punch',right:'grab',bottom:'block'},
    'TAP BOTTOM':{top:'kick',left:'grab',right:'block',bottom:'punch'},
    'KICK RIGHT':{top:'punch',left:'grab',right:'kick',bottom:'block'}
  };
  function norm(m){
    var out={},used={};
    POSITIONS.forEach(function(p){
      var a=m&&m[p];
      if(ACTIONS.indexOf(a)>=0&&!used[a]){out[p]=a;used[a]=1;}
    });
    POSITIONS.forEach(function(p){if(!out[p]&&!used[DEFAULTS[p]]){out[p]=DEFAULTS[p];used[DEFAULTS[p]]=1;}});
    var missing=ACTIONS.filter(function(a){return !used[a];});
    POSITIONS.forEach(function(p){if(!out[p])out[p]=missing.shift();});
    return out;
  }
  function swap(m,action,pos){
    var out=norm(m);if(ACTIONS.indexOf(action)<0||POSITIONS.indexOf(pos)<0)return out;
    var cur=POSITIONS.filter(function(p){return out[p]===action;})[0];
    var other=out[pos];out[pos]=action;out[cur]=other;return out;
  }
  function normFor(actions,m){
    var out={},used={};
    POSITIONS.forEach(function(p){var a=m&&m[p];
      if(actions.indexOf(a)>=0&&!used[a]){out[p]=a;used[a]=1;}});
    var missing=actions.filter(function(a){return !used[a];});
    POSITIONS.forEach(function(p){if(!out[p])out[p]=missing.shift();});
    return out;
  }
  function swapFor(actions,m,action,pos){
    var out=normFor(actions,m);
    if(actions.indexOf(action)<0||POSITIONS.indexOf(pos)<0)return out;
    var cur=POSITIONS.filter(function(p){return out[p]===action;})[0];
    var other=out[pos];out[pos]=action;out[cur]=other;return out;
  }
  var map=norm(null),selected=null,lastMsg='';
  function load(){
    try{
      /* v349 one-time default rollout (D.L. screenshot): devices
         with an older saved diamond get the exact new default
         once; later remaps are preserved by the marker. */
      if(root.localStorage&&
         root.localStorage.getItem('xtrix-buttonMapDefault')!=='v349-board1'){
        map=norm(DEFAULTS);save();
        root.localStorage.setItem('xtrix-buttonMapDefault','v349-board1');
        return map;
      }
      /* v321: device copy wins. Cloud sync replace() can persist
         a stale/absent buttonMap into JackSave; reading that first
         reverted D.L.'s change on reload (UI never changed). */
      var v=root.localStorage?JSON.parse(localStorage.getItem('xtrix-buttonMap')||'null'):null;
      if(!v&&root.JackSave&&JackSave.getSetting)v=JackSave.getSetting('buttonMap');
      map=norm(v);
    }catch(e){map=norm(null);}
    return map;
  }
  function save(){
    try{if(root.JackSave&&JackSave.setSetting)JackSave.setSetting('buttonMap',map);}catch(e){}
    try{if(root.localStorage)localStorage.setItem('xtrix-buttonMap',JSON.stringify(map));}catch(e){}
  }
  function apply(scope){
    var doc=root.document;if(!doc)return;
    var els=(scope||doc).querySelectorAll? (scope||doc).querySelectorAll('[data-diamond]'):[];
    for(var i=0;i<els.length;i++){
      var a=els[i].getAttribute('data-diamond');
      var pos=POSITIONS.filter(function(p){return map[p]===a;})[0];
      if(pos){els[i].style.gridArea=pos;els[i].setAttribute('data-diamond-pos',pos);
        /* v321: remapped button must stay live in gameplay */
        els[i].disabled=false;els[i].removeAttribute&&els[i].removeAttribute('aria-disabled');
        if(els[i].style)els[i].style.pointerEvents='auto';}
    }
  }
  /* v321: Xbox pad <-> touch diamond translation (D.L.: change
     worked in settings but did not translate to gameplay, UI did
     not change, button inactive). Diamond position = Xbox face
     button: A bottom, B right, X left, Y top. Side actions map
     to pad actions search=confirm, hide=kick, throw=punch,
     run=block; fighting context=confirm, punch/kick/grab same.
     Only actions whose position changed sync, so the differing
     side-scroller/Xbox defaults survive until D.L. moves one. */
  var POS_BTN={bottom:0,right:1,left:2,top:3};
  var BTN_POS={0:'bottom',1:'right',2:'left',3:'top'};
  var SIDE_PAD={search:'confirm',hide:'kick',throw:'punch',run:'block'};
  var FIGHT_PAD={context:'confirm',punch:'punch',kick:'kick',grab:'grab'};
  var syncing=false;
  function syncToPad(padMap,oldMap,newMap){
    if(syncing||!root.XtrixGamepad||!XtrixGamepad.remap)return;
    syncing=true;
    try{POSITIONS.forEach(function(p){
      var a=newMap[p];
      if(oldMap[p]!==a&&padMap[a])XtrixGamepad.remap(padMap[a],POS_BTN[p]);});}
    finally{syncing=false;}
  }
  function setMap(m){map=norm(m);save();apply();paint();
    /* v349: no syncToPad for the side-scroller. Board 1/3 pad
       face buttons read this diamond by position (Y top, X
       left, B right, A bottom in gamepad.js), so the pad
       follows automatically. The old sync remapped global
       confirm/kick/punch/block, which broke fighting parity
       (context/punch swapped) whenever Board 1 was remapped. */
    return Object.assign({},map);}
  var fmap=normFor(F_ACTIONS,null),fselected=null,flastMsg='';
  function fload(){
    try{
      var v=root.localStorage?JSON.parse(localStorage.getItem('xtrix-fightButtonMap')||'null'):null;
      if(!v&&root.JackSave&&JackSave.getSetting)v=JackSave.getSetting('fightButtonMap');
      fmap=normFor(F_ACTIONS,v);
    }catch(e){fmap=normFor(F_ACTIONS,null);}
    return fmap;
  }
  function fsave(){
    try{if(root.JackSave&&JackSave.setSetting)JackSave.setSetting('fightButtonMap',fmap);}catch(e){}
    try{if(root.localStorage)localStorage.setItem('xtrix-fightButtonMap',JSON.stringify(fmap));}catch(e){}
  }
  function fapply(scope){
    var doc=root.document;if(!doc)return;
    var els=(scope||doc).querySelectorAll?(scope||doc).querySelectorAll('[data-fight-diamond]'):[];
    for(var i=0;i<els.length;i++){
      var a=els[i].getAttribute('data-fight-diamond');
      var pos=POSITIONS.filter(function(p){return fmap[p]===a;})[0];
      if(pos){els[i].style.gridArea=pos;els[i].setAttribute('data-fight-diamond-pos',pos);
        els[i].disabled=false;els[i].removeAttribute&&els[i].removeAttribute('aria-disabled');
        if(els[i].style)els[i].style.pointerEvents='auto';}
    }
  }
  function fsetMap(m){var old=fmap;fmap=normFor(F_ACTIONS,m);fsave();fapply();paint();
    syncToPad(FIGHT_PAD,old,fmap);return Object.assign({},fmap);}
  /* Pad remap -> touch: move the matching on-screen button to
     that face-button position (swap), save + apply immediately,
     so entering a board shows the new layout and the button at
     that spot is the live action. Shoulder/trigger/view/menu
     have no diamond spot: touch layout stays, said plainly. */
  function syncFromPad(padAction,btn){
    var pos=BTN_POS[btn],msgs=[];
    if(!pos)return 'Pad-only button — on-screen diamond unchanged, its buttons stay live.';
    if(syncing)return '';
    syncing=true;
    try{
      /* v349: pad-action remap moves the fighting diamond only.
         Board 1/3 actions are remapped as Board 1 rows in
         CONTROLLER OPTIONS (side:<action>), never as a side
         effect of remapping Punch/Kick/Grab for fighting. */
      Object.keys(FIGHT_PAD).forEach(function(a){
        if(FIGHT_PAD[a]===padAction&&fmap[pos]!==a){
          fmap=swapFor(F_ACTIONS,fmap,a,pos);fsave();fapply();
          flastMsg='\u2713 SAVED: '+F_LABELS[a]+' is now '+pos.toUpperCase();
          msgs.push(F_LABELS[a]+' now '+pos.toUpperCase()+' (fighting)');}});
      paint();
    }finally{syncing=false;}
    return msgs.length?('Touch diamond updated: '+msgs.join('; ')+'.'):'';
  }
  /* ---------- settings UI ---------- */
  /* v315 Android fix (D.L.): remap buttons listened for click
     only. Inside the scrollable Settings panel on Android
     Chrome, a tap with any finger drift is taken over as a
     panel scroll (pointercancel) and the click never fires,
     so the configuration could not be changed while playing.
     Fire on pointerup for a short, near-still tap instead,
     stop the tap leaking to game/outside-close handlers, and
     keep click as the keyboard/mouse path with dedupe so one
     tap can never swap twice. A real scroll drag (>18px or
     held) still scrolls the panel and changes nothing. */
  function bindTap(el,fn){
    var fired=0;
    function go(e){
      if(e&&e.stopPropagation)e.stopPropagation();
      if(Date.now()-fired<700)return;
      fired=Date.now();
      if(e&&e.preventDefault)e.preventDefault();
      fn();
    }
    /* v317 (D.L. phone): fire on pointerdown, not pointerup.
       The Settings panel is touch-action:pan-y and the buttons
       were touch-action:manipulation (= pan-x pan-y), so Android
       still claimed the tap as a panel scroll, fired
       pointercancel, and neither pointerup nor click arrived:
       nothing lit up, configuration never changed. Buttons are
       now touch-action:none (css) and activate on the press
       itself, so the selection lights instantly. Trailing
       pointerup/click are deduped; keyboard click still works. */
    el.addEventListener('pointerdown',go);
    /* v319: touchstart fallback — some Android WebViews/PWA shells
       drop pointer events inside scroll panels; dedupe in go()
       stops touchstart+pointerdown double-firing one tap. */
    el.addEventListener('touchstart',go,{passive:false});
    el.addEventListener('click',go);
  }
  function paintFightOnly(doc){
    var fbox=doc.getElementById('xsFightButtonMap');
    if(fbox){
      var fsig=JSON.stringify(fmap)+'|'+fselected+'|'+flastMsg;
      if(fbox.getAttribute('data-bm-sig')!==fsig){
        fbox.setAttribute('data-bm-sig',fsig);
        var fh='<div class="xs-bm-title">🥊 BUTTON MAP — FIGHTING</div>'+
          '<p class="xs-note xs-bm-step">'+(fselected?('STEP 2 — tap a diamond position for '+F_LABELS[fselected]):'STEP 1 — tap an action')+'</p><p class="xs-note">Boards 4/5/6 + arena — one shared fighting system (Lock #7). HACK / JUMP / USE appear in the bottom slot only when needed; SCRAMBLE / WIRE FU stay on the shoulder pills.</p><div class="xs-bm-actions">';
        F_ACTIONS.forEach(function(a){
          fh+='<button type="button" class="xs-bm-chip'+(fselected===a?' sel':'')+'" data-fbm-action="'+a+'" aria-pressed="'+(fselected===a)+'">'+F_LABELS[a]+'</button>';
        });
        fh+='</div><div class="xs-bm-diamond" role="group" aria-label="Fighting diamond positions">';
        POSITIONS.forEach(function(p){
          fh+='<button type="button" class="xs-bm-pos xs-bm-'+p+(fselected?' target':'')+(fselected&&fmap[p]===fselected?' selpos':'')+'" data-fbm-pos="'+p+'" aria-label="'+p+' position: '+F_LABELS[fmap[p]]+'"><small>'+p.toUpperCase()+'</small>'+F_LABELS[fmap[p]]+'</button>';
        });
        fh+='</div><div class="xs-bm-presets">';
        Object.keys(F_PRESETS).forEach(function(name){
          fh+='<button type="button" class="xs-bm-chip" data-fbm-preset="'+name+'">'+name+'</button>';
        });
        fh+='<button type="button" class="xs-bm-chip" data-fbm-reset="1">RESET DEFAULT</button></div>'+
          '<p class="xs-note" aria-live="polite">'+(fselected?('Now tap a position for '+F_LABELS[fselected]+'.'):(flastMsg||'Saved on this device/account settings. Touch map only — Xbox pad map is separate.'))+'</p>';
        fbox.innerHTML=fh;
        fbox.querySelectorAll('[data-fbm-action]').forEach(function(b){
          bindTap(b,function(){fselected=b.getAttribute('data-fbm-action');paint();});});
        fbox.querySelectorAll('[data-fbm-pos]').forEach(function(b){
          bindTap(b,function(){
            if(!fselected){fselected=fmap[b.getAttribute('data-fbm-pos')];paint();return;}
            var fp=b.getAttribute('data-fbm-pos');fsetMap(swapFor(F_ACTIONS,fmap,fselected,fp));flastMsg='✓ SAVED: '+F_LABELS[fselected]+' is now '+fp.toUpperCase();fselected=null;paint();});});
        fbox.querySelectorAll('[data-fbm-preset]').forEach(function(b){
          bindTap(b,function(){fselected=null;fsetMap(F_PRESETS[b.getAttribute('data-fbm-preset')]);flastMsg='✓ SAVED: '+b.getAttribute('data-fbm-preset')+' preset';paint();});});
        fbox.querySelectorAll('[data-fbm-reset]').forEach(function(b){
          bindTap(b,function(){fselected=null;fsetMap(F_DEFAULTS);flastMsg='✓ SAVED: fighting defaults restored';paint();});});
      }
    }
  }
  function paint(){
    var doc=root.document;if(!doc)return;
    var box=doc.getElementById('xsButtonMap');if(!box){paintFightOnly(doc);return;}
    var sig=JSON.stringify(map)+'|'+selected+'|'+lastMsg;if(box.getAttribute('data-bm-sig')===sig){paintFightOnly(doc);return;}box.setAttribute('data-bm-sig',sig);
    var html='<div class="xs-bm-title">🎮 BUTTON MAP — SIDE-SCROLLER</div>'+
      '<p class="xs-note xs-bm-step">'+(selected?('STEP 2 — tap a diamond position for '+LABELS[selected]):'STEP 1 — tap an action')+'</p><p class="xs-note">Movement stays as-is.</p><div class="xs-bm-actions">';
    ACTIONS.forEach(function(a){
      html+='<button type="button" class="xs-bm-chip'+(selected===a?' sel':'')+'" data-bm-action="'+a+'" aria-pressed="'+(selected===a)+'">'+LABELS[a]+'</button>';
    });
    html+='</div><div class="xs-bm-diamond" role="group" aria-label="Diamond positions">';
    POSITIONS.forEach(function(p){
      html+='<button type="button" class="xs-bm-pos xs-bm-'+p+(selected?' target':'')+(selected&&map[p]===selected?' selpos':'')+'" data-bm-pos="'+p+'" aria-label="'+p+' position: '+LABELS[map[p]]+'"><small>'+p.toUpperCase()+'</small>'+LABELS[map[p]]+'</button>';
    });
    html+='</div><div class="xs-bm-presets">';
    Object.keys(PRESETS).forEach(function(name){
      html+='<button type="button" class="xs-bm-chip" data-bm-preset="'+name+'">'+name+'</button>';
    });
    html+='<button type="button" class="xs-bm-chip" data-bm-reset="1">RESET DEFAULT</button></div>'+
      '<p class="xs-note" id="xsBmMsg" aria-live="polite">'+(selected?('Now tap a position for '+LABELS[selected]+'.'):(lastMsg||'Saved on this device/account settings.'))+'</p>';
    box.innerHTML=html;
    box.querySelectorAll('[data-bm-action]').forEach(function(b){
      bindTap(b,function(){selected=b.getAttribute('data-bm-action');paint();});});
    box.querySelectorAll('[data-bm-pos]').forEach(function(b){
      bindTap(b,function(){
        if(!selected){selected=map[b.getAttribute('data-bm-pos')];paint();return;}
        var bp=b.getAttribute('data-bm-pos');setMap(swap(map,selected,bp));lastMsg='✓ SAVED: '+LABELS[selected]+' is now '+bp.toUpperCase();selected=null;paint();});});
    box.querySelectorAll('[data-bm-preset]').forEach(function(b){
      bindTap(b,function(){selected=null;setMap(PRESETS[b.getAttribute('data-bm-preset')]);lastMsg='✓ SAVED: '+b.getAttribute('data-bm-preset')+' preset';paint();});});
    box.querySelectorAll('[data-bm-reset]').forEach(function(b){
      bindTap(b,function(){selected=null;setMap(DEFAULTS);lastMsg='✓ SAVED: defaults restored';paint();});});
    paintFightOnly(doc);
  }
  load();fload();
  if(root.document){
    var boot=function(){apply();fapply();paint();
      if(root.MutationObserver&&root.document.body){
        new MutationObserver(function(muts){
          for(var i=0;i<muts.length;i++)if(muts[i].addedNodes.length){apply();fapply();paint();break;}
        }).observe(root.document.body,{childList:true,subtree:true});
      }};
    if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',boot);
    else boot();
    /* v321: cloud merge/replace persists + fires xtrix-save; reload
       the device map and re-apply so a board already open (or the
       next one entered) always shows the saved layout, live. */
    if(root.addEventListener)root.addEventListener('xtrix-save',function(){
      load();fload();apply();fapply();paint();});
  }
  root.XtrixButtonMap={ACTIONS:ACTIONS,POSITIONS:POSITIONS,LABELS:LABELS,DEFAULTS:DEFAULTS,
    PRESETS:PRESETS,norm:norm,swap:swap,apply:apply,paint:paint,
    getMap:function(){return Object.assign({},map);},
    setMap:setMap,syncFromPad:syncFromPad,reset:function(){selected=null;return setMap(DEFAULTS);}};
  root.XtrixFightButtonMap={ACTIONS:F_ACTIONS,POSITIONS:POSITIONS,LABELS:F_LABELS,
    DEFAULTS:F_DEFAULTS,PRESETS:F_PRESETS,
    norm:function(m){return normFor(F_ACTIONS,m);},
    swap:function(m,a,p){return swapFor(F_ACTIONS,m,a,p);},
    apply:fapply,paint:paint,
    getMap:function(){return Object.assign({},fmap);},
    setMap:fsetMap,reset:function(){fselected=null;return fsetMap(F_DEFAULTS);}};
})(typeof window!=='undefined'?window:globalThis);
