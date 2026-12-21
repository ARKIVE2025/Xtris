/* XTRIX player capability HUD (v275, D.L. Dec 20 2026):
   "We need a player capability hud while playing."
   Compact strip while playing every board: owned selected
   capabilities bright, unlocked-but-unselected dim with
   SELECT AT SHIP (unlocked != owned, v274 - nothing here
   grants anything), locked sealed with its board, decoy
   count/state read from the board's own HUD. Pointer-events
   none, top-center clear of Operator HUD (top-left), Trace
   (top-right) and touch controls (bottom corners). */
"use strict";
(function(root){
  var DEFS=[
    {id:'throw',label:'THROW',icon:'◉'},
    {id:'throwPlus',label:'THROW+',icon:'◎'},
    {id:'pointBlank',label:'POINT-BLANK',icon:'✦'},
    {id:'faster',label:'FASTER RUN',icon:'»'},
    {id:'flow',label:'XTRIX ARTS',icon:'☯'}];
  /* Pure state read (tests): owned only from explicit selection
     records in XtrixCapabilities.status; pool member is
     selectable only when a choice is actually open. */
  function chipStates(st){
    st=st||{};
    return DEFS.map(function(d){
      if(d.id==='throw')return {id:d.id,label:d.label,icon:d.icon,state:'owned',note:'BASE'};
      if(st[d.id])return {id:d.id,label:d.label,icon:d.icon,state:'owned',note:'SELECTED'};
      var selectable=false;
      if(d.id==='throwPlus'||d.id==='pointBlank')
        selectable=!!(st.canChoose||(st.canClaimBoard3&&st.board3Ability===d.id));
      else selectable=!!(st.unlocked&&st.unlocked[d.id]);
      if(selectable)return {id:d.id,label:d.label,icon:d.icon,state:'unlocked',note:'SELECT AT SHIP'};
      var board=(d.id==='faster')?'BOARD 3':(d.id==='flow')?'BOARD 4':
        (st.boards&&st.boards[1])?'BOARD 3':'BOARD 1';
      return {id:d.id,label:d.label,icon:d.icon,state:'locked',note:board};
    });
  }
  function parseDecoys(text){
    if(!text)return null;
    var m=String(text).match(/◉\s*(\d+)/)||String(text).match(/SCRAMBLE\s*×\s*(\d+)/);
    return m?parseInt(m[1],10):null;
  }
  var api={DEFS:DEFS,chipStates:chipStates,parseDecoys:parseDecoys};
  root.XtrixCapabilityHud=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(!root.document)return;
  var doc=root.document,strip=null,lastHtml='';
  var SURFACES=['#phaseIn','#board3','.xtrix-board5','#xtrixDevFight','.b2-illusion'];
  function playing(){
    return SURFACES.some(function(sel){
      var e=doc.querySelector(sel);
      return e&&!e.classList.contains('hidden')&&e.offsetParent!==null;});
  }
  function decoyCount(){
    var els=doc.querySelectorAll('#objList,.b3-objList,.b2i-objList,.df-acts');
    for(var i=0;i<els.length;i++){
      if(els[i].offsetParent===null)continue;
      var n=parseDecoys(els[i].textContent);
      if(n!=null)return n;
    }
    return null;
  }
  function render(){
    if(!strip){
      strip=doc.createElement('div');strip.id='capHud';
      strip.setAttribute('aria-label','Your capabilities');
      doc.body.appendChild(strip);
    }
    if(!playing()){strip.classList.add('hidden');lastHtml='';return;}
    var st=root.XtrixCapabilities?root.XtrixCapabilities.status():{};
    var chips=chipStates(st).map(function(c){
      return '<span class="cap-chip cap-'+c.state+'" title="'+c.label+' — '+c.note+'">'+
        '<b>'+c.icon+' '+c.label+'</b><small>'+c.note+'</small></span>';}).join('');
    var n=decoyCount();
    if(n!=null)chips+='<span class="cap-chip cap-decoy'+(n<=0?' cap-empty':'')+'">'+
      '<b>◉ DECOY ×'+n+'</b><small>'+(n>0?'READY':'EMPTY')+'</small></span>';
    if(chips!==lastHtml){strip.innerHTML=chips;lastHtml=chips;}
    strip.classList.remove('hidden');
  }
  function start(){render();setInterval(render,400);}
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start);
  else start();
  api.render=render;
})(typeof window!=='undefined'?window:globalThis);
