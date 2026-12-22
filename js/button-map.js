/* XTRIX v312 — remappable gamepad diamond (D.L. Dec 22, Xbox-style).
   Side-scroller boards (1/3/illusion) action buttons only:
   SEARCH/HACK, HIDE, THROW, RUN swap diamond positions.
   MOVE joystick untouched. Buttons keep their IDs/bindings/labels;
   only grid-area moves, so action follows the label. Swap-only =
   no duplicate action can ever be assigned. */
"use strict";
(function(root){
  var ACTIONS=['search','hide','throw','run'];
  var LABELS={search:'SEARCH/HACK',hide:'HIDE',throw:'THROW',run:'RUN'};
  var POSITIONS=['top','left','right','bottom'];
  var DEFAULTS={top:'search',left:'hide',right:'throw',bottom:'run'};
  var PRESETS={
    'DEFAULT':{top:'search',left:'hide',right:'throw',bottom:'run'},
    'RUN RIGHT':{top:'throw',left:'hide',right:'run',bottom:'search'},
    'STEALTH':{top:'search',left:'run',right:'throw',bottom:'hide'}
  };
  function norm(m){
    var out={},used={};
    POSITIONS.forEach(function(p){
      var a=m&&m[p];
      if(ACTIONS.indexOf(a)>=0&&!used[a]){out[p]=a;used[a]=1;}
    });
    var missing=ACTIONS.filter(function(a){return !used[a];});
    POSITIONS.forEach(function(p){if(!out[p])out[p]=missing.shift();});
    return out;
  }
  function swap(m,action,pos){
    var out=norm(m);if(ACTIONS.indexOf(action)<0||POSITIONS.indexOf(pos)<0)return out;
    var cur=POSITIONS.filter(function(p){return out[p]===action;})[0];
    var other=out[pos];out[pos]=action;out[cur]=other;return out;
  }
  var map=norm(null),selected=null;
  function load(){
    try{
      var v=root.JackSave&&JackSave.getSetting?JackSave.getSetting('buttonMap'):null;
      if(!v&&root.localStorage)v=JSON.parse(localStorage.getItem('xtrix-buttonMap')||'null');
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
      if(pos){els[i].style.gridArea=pos;els[i].setAttribute('data-diamond-pos',pos);}
    }
  }
  function setMap(m){map=norm(m);save();apply();paint();return Object.assign({},map);}
  /* ---------- settings UI ---------- */
  function paint(){
    var doc=root.document;if(!doc)return;
    var box=doc.getElementById('xsButtonMap');if(!box)return;
    var sig=JSON.stringify(map)+'|'+selected;if(box.getAttribute('data-bm-sig')===sig)return;box.setAttribute('data-bm-sig',sig);
    var html='<div class="xs-bm-title">🎮 BUTTON MAP — SIDE-SCROLLER</div>'+
      '<p class="xs-note">Tap an action, then tap a diamond position to swap. Movement stays as-is.</p><div class="xs-bm-actions">';
    ACTIONS.forEach(function(a){
      html+='<button type="button" class="xs-bm-chip'+(selected===a?' sel':'')+'" data-bm-action="'+a+'" aria-pressed="'+(selected===a)+'">'+LABELS[a]+'</button>';
    });
    html+='</div><div class="xs-bm-diamond" role="group" aria-label="Diamond positions">';
    POSITIONS.forEach(function(p){
      html+='<button type="button" class="xs-bm-pos xs-bm-'+p+'" data-bm-pos="'+p+'" aria-label="'+p+' position: '+LABELS[map[p]]+'"><small>'+p.toUpperCase()+'</small>'+LABELS[map[p]]+'</button>';
    });
    html+='</div><div class="xs-bm-presets">';
    Object.keys(PRESETS).forEach(function(name){
      html+='<button type="button" class="xs-bm-chip" data-bm-preset="'+name+'">'+name+'</button>';
    });
    html+='<button type="button" class="xs-bm-chip" data-bm-reset="1">RESET DEFAULT</button></div>'+
      '<p class="xs-note" id="xsBmMsg" aria-live="polite">'+(selected?('Now tap a position for '+LABELS[selected]+'.'):'Saved on this device/account settings.')+'</p>';
    box.innerHTML=html;
    box.querySelectorAll('[data-bm-action]').forEach(function(b){
      b.addEventListener('click',function(){selected=b.getAttribute('data-bm-action');paint();});});
    box.querySelectorAll('[data-bm-pos]').forEach(function(b){
      b.addEventListener('click',function(){
        if(!selected){selected=map[b.getAttribute('data-bm-pos')];paint();return;}
        setMap(swap(map,selected,b.getAttribute('data-bm-pos')));selected=null;paint();});});
    box.querySelectorAll('[data-bm-preset]').forEach(function(b){
      b.addEventListener('click',function(){selected=null;setMap(PRESETS[b.getAttribute('data-bm-preset')]);});});
    box.querySelectorAll('[data-bm-reset]').forEach(function(b){
      b.addEventListener('click',function(){selected=null;setMap(DEFAULTS);});});
  }
  load();
  if(root.document){
    var boot=function(){apply();paint();
      if(root.MutationObserver&&root.document.body){
        new MutationObserver(function(muts){
          for(var i=0;i<muts.length;i++)if(muts[i].addedNodes.length){apply();paint();break;}
        }).observe(root.document.body,{childList:true,subtree:true});
      }};
    if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',boot);
    else boot();
  }
  root.XtrixButtonMap={ACTIONS:ACTIONS,POSITIONS:POSITIONS,LABELS:LABELS,DEFAULTS:DEFAULTS,
    PRESETS:PRESETS,norm:norm,swap:swap,apply:apply,paint:paint,
    getMap:function(){return Object.assign({},map);},
    setMap:setMap,reset:function(){selected=null;return setMap(DEFAULTS);}};
})(typeof window!=='undefined'?window:globalThis);
